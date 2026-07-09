// Firebase Functions v2 এবং Admin SDK ইমপোর্ট করা
import { onDocumentCreated, onDocumentUpdated } from "firebase-functions/v2/firestore";
import * as logger from "firebase-functions/logger";
import * as admin from "firebase-admin";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import { FieldValue, Timestamp } from "firebase-admin/firestore";

// Firebase Admin SDK চালু করা
admin.initializeApp();
const db = admin.firestore();

/**
 * Helper Function: অ্যাক্টিভ রেফারেলের সংখ্যার উপর ভিত্তি করে টিয়ার স্ট্রিং রিটার্ন করে।
 */
function getTierString(activeRefs: number): string {
    if (activeRefs === 1) return "Tier 1";
    if (activeRefs === 2) return "Tier 2";
    if (activeRefs === 3) return "Tier 3";
    if (activeRefs >= 4) return "Tier 3+";
    return "Tier 0"; // 0 othoba onno kono sonkhyar jonno
}

/**
 * Cloud Function (v2): Feedback তৈরি হলে ভোট গণনা করে এবং ইউজারকে ফ্ল্যাগ করে।
 * *** (নতুন লজিক যোগ করা হয়েছে) ***
 */
export const aggregatefeedback = onDocumentCreated("alerts/{alertId}/feedback/{userId}", async (event) => {

    // 1. Event থেকে ডেটা বের করা
    const snapshot = event.data;
    if (!snapshot) {
        logger.error("No data associated with the feedback event!");
        return;
    }
    const feedbackData = snapshot.data();
    const alertId = event.params.alertId;
    const voterId = event.params.userId; // <-- 'userId'-কে 'voterId' নাম দিলাম বোঝার সুবিধার জন্য
    const voteType = feedbackData?.vote;

    if (!voteType) {
        logger.warn(`Vote type missing in feedback data for alert ${alertId}, user ${voterId}.`);
        return;
    }

    logger.info(`New feedback [${voteType}] on alert [${alertId}] by user [${voterId}]`, { structuredData: true });

    // 2. মূল ডকুমেন্টগুলির রেফারেন্স
    const alertRef = db.collection("alerts").doc(alertId);
    const voterRef = db.collection("users").doc(voterId); // <-- নতুন: ভোটদাতার রেফারেন্স

    try {
        // 3. Firestore Transaction ব্যবহার করে ভোট গণনা
        await db.runTransaction(async (transaction) => {
            const alertDoc = await transaction.get(alertRef);
            const voterDoc = await transaction.get(voterRef); // <-- নতুন: ভোটদাতার ডকুমেন্ট লোড

            if (!alertDoc.exists) {
                logger.error(`Alert document ${alertId} does not exist! Cannot aggregate feedback.`);
                return;
            }
            if (!voterDoc.exists) {
                logger.error(`Voter document ${voterId} does not exist! Cannot process vote.`);
                return;
            }

            const alertData = alertDoc.data();
            const voterData = voterDoc.data();

            if (!alertData || !voterData) {
                logger.error(`Alert data for ${alertId} or Voter data for ${voterId} is empty!`);
                return;
            }

            const authorId = alertData.authorId;
            if (!authorId) {
                logger.error(`Cannot process vote for alert ${alertId}: authorId missing in alert data.`);
                return;
            }

            const authorRef = db.collection("users").doc(authorId); // <-- পোস্টদাতার রেফারেন্স
            const authorDoc = await transaction.get(authorRef); // <-- পোস্টদাতার ডকুমেন্ট লোড

            if (!authorDoc.exists) {
                logger.error(`Author document ${authorId} does not exist!`);
                return;
            }
            const authorData = authorDoc.data();
            if (!authorData) {
                logger.error(`Author data for ${authorId} is empty!`);
                return;
            }

            // --- নতুন ফিচার: Business-রা Business-কে 'false' ভোট দিতে পারবে না ---
            if (voterData.userType === "Business" &&
                authorData.userType === "Business" &&
                voteType === "false") {

                logger.warn(`Vote Rejected: Business user ${voterId} cannot 'false' vote Business user ${authorId}'s post ${alertId}.`);
                // Transaction থেকে বেরিয়ে যান, কোনো কাজ হবে না
                return;
            }
            // --- ফিচার শেষ ---

            const currentHelpfulVotes = Number(alertData.helpfulVotes || 0);
            const currentFalseVotes = Number(alertData.falseVotes || 0);

            const newHelpfulVotes = voteType === "helpful" ? currentHelpfulVotes + 1 : currentHelpfulVotes;
            const newFalseVotes = voteType === "false" ? currentFalseVotes + 1 : currentFalseVotes;

            logger.info(`Updating votes for alert ${alertId}: Helpful=${newHelpfulVotes}, False=${newFalseVotes}`);

            // অ্যালার্টে ভোটের সংখ্যা আপডেট করুন
            transaction.update(alertRef, {
                helpfulVotes: newHelpfulVotes,
                falseVotes: newFalseVotes,
            });

            // --- নতুন সাসপেনশন লজিক (৫ বা তার বেশি 'false' ভোটের জন্য) ---
            if (voteType === "false" && newFalseVotes >= 5) {

                logger.warn(`Alert ${alertId} reached ${newFalseVotes} false votes (>=5). Flagging user ${authorId} (Type: ${authorData.userType}).`);

                if (authorData.userType === "Neighbor") {
                    // --- Neighbour-এর জন্য লজিক ---
                    transaction.update(authorRef, {
                        earningSuspended: true,
                        isVerifiedNeighbor: false, // <-- সাবস্ক্রিপশন ক্যানসেল
                        suspensionReason: `Alert ${alertId} marked false >= 5 times at ${event.time}`,
                        activeReferredBusinesses: 0, // <-- রেফারেল রিসেট
                        currentTierLevel: "Tier 0" // <-- টিয়ার রিসেট
                    });

                    // পোস্টটি ফিড থেকে লুকানোর জন্য 'isActive' ফ্ল্যাগ সেট করুন
                    transaction.update(alertRef, {
                        isActive: false
                    });

                    logger.info(`Suspended Neighbor ${authorId} and set alert ${alertId} to isActive: false.`);

                } else if (authorData.userType === "Business") {
                    // --- Business-এর জন্য লজিক ---
                    transaction.update(authorRef, {
                        subscriptionEndDate: Timestamp.now(), // <-- সাবস্ক্রিপশন বাতিল (এখনই শেষ)
                        suspensionReason: `Post ${alertId} marked false >= 5 times at ${event.time}`,
                        verificationStatus: 'Unverified' // <-- চাইলে ভেরিফিকেশনও রিসেট করতে পারেন
                    });

                    // পোস্টটি ডেটাবেস থেকে সম্পূর্ণ ডিলিট করে দিন
                    transaction.delete(alertRef);

                    logger.info(`Cancelled Business ${authorId} subscription and DELETED alert ${alertId}.`);
                }
            }
            // --- সাসপেনশন লজিক শেষ ---
        });

        logger.info(`Feedback aggregation successful for alert ${alertId}`, { structuredData: true });

    } catch (error) {
        logger.error(`Error aggregating feedback for alert ${alertId}:`, error);
    }
});


// #############################################################
// ### অ্যালার্ট তৈরি হলে পয়েন্ট বা টাকা দেওয়া ###
// #############################################################

/**
 * Cloud Function (v2): নতুন অ্যালার্ট তৈরি হলে পোস্টকারী Neighbour-কে পয়েন্ট বা টাকা দেয়।
 * নতুন Tiered Earning Model অনুযায়ী কাজ করবে।
 * Trigger: alerts/{alertId} পাথে নতুন ডকুমেন্ট তৈরি হলে।
 */
export const awardpointonalertcreate = onDocumentCreated("alerts/{alertId}", async (event) => {
    const snapshot = event.data;
    if (!snapshot) {
        logger.error("No data associated with the alert creation event!");
        return;
    }
    const alertData = snapshot.data();
    const authorId = alertData?.authorId;
    const alertId = event.params.alertId;

    if (!authorId) {
        logger.warn(`Cannot award earnings for alert ${alertId}: authorId missing.`);
        return;
    }

    // --- নতুন যোগ: যদি 'isActive' ফিল্ড false হয় (যেমন, কোনোভাবে সাসপেন্ডেড পোস্ট হলে), তবে কোনো আর্নিং হবে না ---
    if (alertData.isActive === false) {
        logger.info(`Alert ${alertId} is marked as inactive. No earnings awarded.`);
        return;
    }
    // --- শেষ ---

    logger.info(`New alert ${alertId} created by user ${authorId}. Checking for earnings.`);

    const userRef = db.collection("users").doc(authorId);
    const MAX_POSTS_PER_MONTH = 100;
    const POINTS_DEFAULT = 5; // টাকা না পেলে কত পয়েন্ট পাবে

    try {
        await db.runTransaction(async (transaction) => {
            const userDoc = await transaction.get(userRef);
            if (!userDoc.exists) {
                logger.error(`User document ${authorId} does not exist! Cannot award earnings.`);
                return;
            }

            const userData = userDoc.data();
            if (!userData) {
                logger.error(`User data for ${authorId} is empty!`);
                return;
            }

            if (userData.userType !== "Neighbor") {
                logger.info(`User ${authorId} is not a Neighbor. No earnings.`);
                return;
            }

            // --- মাসিক পোস্ট কাউন্ট চেক করা ---
            const now = new Date();
            const currentYearMonth = `${now.getFullYear()}-${now.getMonth() + 1}`; // e.g., "2025-11"

            let monthlyPostCount = Number(userData.monthlyPostCount || 0);
            const lastPostMonth = userData.monthlyPostYearMonth || "";

            // যদি নতুন মাস শুরু হয়, কাউন্ট রিসেট করুন
            if (lastPostMonth !== currentYearMonth) {
                logger.info(`New month ${currentYearMonth} detected for user ${authorId}. Resetting post count.`);
                monthlyPostCount = 0;
            }

            // --- টাকার জন্য যোগ্যতা চেক করা ---
            const isSubscribed = userData.subscriptionEndDate && (userData.subscriptionEndDate as Timestamp).toDate() > now;
            const isEligibleForCash = !userData.earningSuspended && userData.isVerifiedNeighbor && isSubscribed;

            let cashToAward = 0;
            let pointsToAward = 0;
            let logMessage = "";

            // বর্তমান টিয়ার লেভেল পান বা ডিফল্ট "Tier 0" ব্যবহার করুন
            let tierLevelString = userData.currentTierLevel || "Tier 0";

            if (isEligibleForCash) {
                // টাকার জন্য যোগ্য, এখন Tier চেক করুন
                const activeRefs = Number(userData.activeReferredBusinesses || 0);
                let cashRate = 0;

                // Tier String গণনা করার জন্য Helper Function ব্যবহার করুন
                tierLevelString = getTierString(activeRefs);

                // cashRate গণনা
                if (tierLevelString === "Tier 1") {
                    cashRate = 0.75;
                } else if (tierLevelString === "Tier 2") {
                    cashRate = 1.5;
                } else if (tierLevelString === "Tier 3") {
                    cashRate = 2.5;
                } else if (tierLevelString === "Tier 3+") {
                    cashRate = activeRefs * 0.75;
                }

                // যদি মাসিক সীমা পার না হয় এবং Tier 0 না হয়
                if (monthlyPostCount < MAX_POSTS_PER_MONTH && cashRate > 0) {
                    cashToAward = cashRate;
                    pointsToAward = 0; // টাকা পেলে পয়েন্ট পাবে না
                    logMessage = `Awarding ₹${cashToAward} (${tierLevelString}) to user ${authorId}. Post count ${monthlyPostCount + 1}/${MAX_POSTS_PER_MONTH}.`;
                } else {
                    // মাসিক সীমা পার হয়ে গেছে অথবা Tier 0
                    pointsToAward = POINTS_DEFAULT;
                    cashToAward = 0;
                    if (monthlyPostCount >= MAX_POSTS_PER_MONTH) {
                        logMessage = `User ${authorId} (${tierLevelString}) reached monthly cap. Awarding ${POINTS_DEFAULT} points.`;
                    } else {
                        logMessage = `User ${authorId} (${tierLevelString}) not eligible for cash (0 refs). Awarding ${POINTS_DEFAULT} points.`;
                    }
                }
            } else {
                // টাকার জন্য যোগ্য নয় (Subscribe করেনি বা Verified নয়)
                pointsToAward = POINTS_DEFAULT;
                cashToAward = 0;
                logMessage = `User ${authorId} (Not eligible for cash: Sub? ${isSubscribed}, Ver? ${userData.isVerifiedNeighbor}). Awarding ${POINTS_DEFAULT} points.`;
            }

            logger.info(logMessage);

            // ডেটাবেস আপডেট অবজেক্ট
            const newPoints = Number(userData.pointsBalance || 0) + pointsToAward;
            const newWalletBalance = Number(userData.walletBalance || 0) + cashToAward;

            transaction.update(userRef, {
                pointsBalance: newPoints,
                walletBalance: newWalletBalance,
                monthlyPostCount: monthlyPostCount + 1, // প্রতি পোস্টেই কাউন্ট বাড়বে
                monthlyPostYearMonth: currentYearMonth,
                currentTierLevel: tierLevelString // প্রোফাইলে দেখানোর জন্য Tier সেভ করুন
            });

        });

        logger.info(`Earning calculation complete for user ${authorId} regarding alert ${alertId}.`);

    } catch (error) {
        logger.error(`Error awarding earnings to user ${authorId} for alert ${alertId}:`, error);
    }
});
// #############################################################
// ### Signup Logic Cloud Function ###
// #############################################################

export const createuserprofile = onCall(async (request) => {
    logger.info("createuserprofile called.", request.data);

    if (!request.auth || !request.auth.uid) {
        throw new HttpsError("unauthenticated", "The function must be called by an authenticated user.");
    }
    const { email, userType, referralCode, displayName } = request.data;
    const uid = request.auth.uid;
    const userRef = db.collection("users").doc(uid);

    try {
        const userDoc = await userRef.get();
        if (userDoc.exists) {
            return { status: "ALREADY_EXISTS" };
        }

        let generatedCode: string | null = null;
        if (userType === 'Neighbor') {
            const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
            let result = '';
            for (let i = 0; i < 6; i++) {
                result += characters.charAt(Math.floor(Math.random() * characters.length));
            }
            generatedCode = result;
        }

        const userData: any = {
            uid: uid,
            email: email,
            displayName: displayName || "Unknown User",
            userType: userType,
            createdAt: FieldValue.serverTimestamp(),
            ...(userType === 'Neighbor' && {
                myReferralCode: generatedCode,
                isVerifiedNeighbor: false,
                walletBalance: 0,
                pointsBalance: 0,
                activeReferredBusinesses: 0,
                currentTierLevel: "Tier 0", // <-- **FIX 1: "Tier 0" (string) হিসাবে শুরু**
                earningSuspended: false,
                monthlyPostCount: 0,
                monthlyPostYearMonth: "",
            }),
            ...(userType === 'Business' && {
                verificationStatus: 'Unverified',
                referredByCode: referralCode?.trim().toUpperCase() || null,
                subTier: 'None',
            }),
            subscriptionEndDate: null,
        };

        await userRef.set(userData);
        logger.info(`Profile created successfully on server for user: ${uid}`, { uid, userType });

        return { status: "SUCCESS" };

    } catch (error) {
        logger.error(`Error in createuserprofile for UID ${uid}:`, error);
        throw new HttpsError("internal", "Failed to save profile data on server.");
    }
});

// #############################################################
// ### Business সাবস্ক্রিপশন পরিবর্তন হলে Referral কাউন্ট আপডেট করা (সঠিক কোড) ###
// #############################################################

/**
 * Cloud Function (v2): Business User-এর সাবস্ক্রিপশন স্ট্যাটাস পরিবর্তন হলে
 * রেফার করা Neighbour-এর 'activeReferredBusinesses' কাউন্ট আপডেট করে।
 * Trigger: users/{userId} ডকুমেন্টে যেকোনো পরিবর্তন (update) হলে।
 */
export const onBusinessSubscriptionChange = onDocumentUpdated("users/{userId}", async (event) => {

    // ১. Event থেকে ডেটা সুরক্ষিতভাবে বের করা
    if (!event.data || !event.data.before || !event.data.after) {
        logger.warn("No event data, before, or after snapshot in the user update event.", event.params.userId);
        return;
    }

    const beforeData = event.data.before.data();
    const afterData = event.data.after.data();

    // ডেটা ঠিকমতো পাওয়া না গেলে লগ করে বন্ধ করুন
    if (!beforeData || !afterData) {
        logger.warn("Data is missing from before or after snapshot.", event.params.userId);
        return;
    }

    // ২. শুধুমাত্র Business User-দের জন্য এই ফাংশন চলবে
    if (afterData.userType !== 'Business' || !afterData.referredByCode) {
        // logger.info(`User ${event.params.userId} is not a referred Business. Skipping.`);
        return;
    }

    // ৩. সাবস্ক্রিপশন স্ট্যাটাস পরিবর্তন হয়েছে কিনা চেক করা
    const beforeSubDate = (beforeData.subscriptionEndDate as Timestamp | null);
    const afterSubDate = (afterData.subscriptionEndDate as Timestamp | null);

    const now = Timestamp.now();
    const wasActive = beforeSubDate ? beforeSubDate.toMillis() > now.toMillis() : false;
    const isActive = afterSubDate ? afterSubDate.toMillis() > now.toMillis() : false;

    if (wasActive === isActive) {
        // সাবস্ক্রিপশন স্ট্যাটাস (active/inactive) পরিবর্তন হয়নি, তাই কিছু করার নেই
        // logger.info(`User ${event.params.userId} subscription status did not change (Active: ${isActive}). Skipping.`);
        return;
    }

    // ৪. রেফার করা Neighbour-কে খুঁজে বের করা
    const referralCode = afterData.referredByCode;
    logger.info(`Business ${event.params.userId} subscription changed (WasActive: ${wasActive}, IsActive: ${isActive}). Finding referrer for code: ${referralCode}`);

    const usersRef = db.collection("users");
    const referrerQuery = usersRef.where("myReferralCode", "==", referralCode).limit(1);

    try {
        const querySnapshot = await referrerQuery.get();
        if (querySnapshot.empty) {
            logger.error(`No Neighbour found with referral code ${referralCode}.`);
            return;
        }

        const referrerDoc = querySnapshot.docs[0];
        const referrerRef = referrerDoc.ref;

        // --- FIX 2: Transaction ব্যবহার করে Tier এবং Count একসাথে আপডেট করা ---

        await db.runTransaction(async (transaction) => {
            const referrerSnap = await transaction.get(referrerRef);
            if (!referrerSnap.exists) {
                logger.error(`Referrer document ${referrerRef.id} does not exist in transaction.`);
                return;
            }

            const referrerData = referrerSnap.data();
            if (!referrerData) {
                logger.error(`Referrer data ${referrerRef.id} is empty.`);
                return;
            }

            const currentActiveRefs = Number(referrerData.activeReferredBusinesses || 0);

            let newActiveRefs: number;

            if (isActive) {
                // Subscription Active hoyeche
                newActiveRefs = currentActiveRefs + 1;
                logger.info(`Incrementing active referrals for ${referrerRef.id} to ${newActiveRefs}`);
            } else {
                // Subscription Expire hoyeche
                newActiveRefs = Math.max(0, currentActiveRefs - 1); // 0-এর নিচে jabe না
                logger.info(`Decrementing active referrals for ${referrerRef.id} to ${newActiveRefs}`);
            }

            // Notun Tier calculate korun
            const newTierString = getTierString(newActiveRefs);

            // Transaction-e dutoi update korun
            transaction.update(referrerRef, {
                activeReferredBusinesses: newActiveRefs,
                currentTierLevel: newTierString // <-- **এই লাইনটি যোগ করা হয়েছে**
            });
        });
        // --- FIX 2 END ---

    } catch (error) {
        logger.error(`Error updating referral count for code ${referralCode}:`, error);
    }
});

// #############################################################
// ### অফার রিডিম করা ###
// #############################################################

export const redeemOffer = onCall(async (request) => {
    logger.info("redeemOffer called.", request.data);

    if (!request.auth || !request.auth.uid) {
        throw new HttpsError("unauthenticated", "You must be logged in to redeem an offer.");
    }

    const { offerId } = request.data;
    const userId = request.auth.uid;

    if (!offerId) {
        throw new HttpsError("invalid-argument", "The function must be called with an 'offerId'.");
    }

    const userRef = db.collection("users").doc(userId);
    const offerRef = db.collection("offers").doc(offerId);
    const redemptionRef = db.collection("offers").doc(offerId).collection("redemptions").doc(userId);

    try {
        await db.runTransaction(async (transaction) => {
            const userDoc = await transaction.get(userRef);
            const offerDoc = await transaction.get(offerRef);
            const redemptionDoc = await transaction.get(redemptionRef);

            if (!userDoc.exists) {
                throw new HttpsError("not-found", "Your user profile was not found.");
            }
            if (!offerDoc.exists) {
                throw new HttpsError("not-found", "This offer does not exist or is invalid.");
            }

            const userData = userDoc.data();
            const offerData = offerDoc.data();

            if (!userData || !offerData) {
                throw new HttpsError("internal", "Failed to read user or offer data.");
            }

            if (redemptionDoc.exists) {
                throw new HttpsError("already-exists", "You have already redeemed this offer.");
            }

            if (!offerData.isActive) {
                throw new HttpsError("failed-precondition", "This offer is no longer active.");
            }

            if (offerData.expiryDate && (offerData.expiryDate as Timestamp).toDate() < new Date()) {
                throw new HttpsError("failed-precondition", "This offer has expired.");
            }

            const userPoints = Number(userData.pointsBalance || 0);
            const pointsRequired = Number(offerData.pointsRequired);

            if (userPoints < pointsRequired) {
                throw new HttpsError("failed-precondition", `You need ${pointsRequired} points, but you only have ${userPoints}.`);
            }

            const newPoints = userPoints - pointsRequired;

            transaction.update(userRef, {
                pointsBalance: newPoints
            });

            transaction.set(redemptionRef, {
                userId: userId,
                userEmail: userData.email,
                redeemedAt: FieldValue.serverTimestamp(),
                offerTitle: offerData.title,
                pointsSpent: pointsRequired
            });

            transaction.update(offerRef, {
                redeemCount: FieldValue.increment(1)
            });
        });

        logger.info(`User ${userId} successfully redeemed offer ${offerId}`);
        return { success: true, message: "Redemption Successful! Deal Confirmed." };

    } catch (error: any) {
        logger.error(`Error in redeemOffer for user ${userId}, offer ${offerId}:`, error);
        if (error instanceof HttpsError) {
            throw error;
        }
        throw new HttpsError("internal", "An unexpected error occurred while redeeming.");
    }
});

// #############################################################
// ### Cash-to-Points Converter (Neighbor Only) ###
// #############################################################

export const convertCashToPoints = onCall(async (request) => {
    logger.info("convertCashToPoints called.", request.data);

    if (!request.auth || !request.auth.uid) {
        throw new HttpsError("unauthenticated", "You must be logged in to convert cash.");
    }

    const { pointsRequested } = request.data;
    const userId = request.auth.uid;

    if (!pointsRequested || typeof pointsRequested !== 'number' || pointsRequested <= 0) {
        throw new HttpsError("invalid-argument", "Valid 'pointsRequested' is required.");
    }

    // Calculate required cash: ₹0.75 = 2 Points => Required Cash = (Requested Points / 2) * 0.75
    const requiredCash = (pointsRequested / 2) * 0.75;

    if (requiredCash <= 0) {
        throw new HttpsError("invalid-argument", "Invalid point amount.");
    }

    const userRef = db.collection("users").doc(userId);

    try {
        await db.runTransaction(async (transaction) => {
            const userDoc = await transaction.get(userRef);

            if (!userDoc.exists) {
                throw new HttpsError("not-found", "User profile not found.");
            }

            const userData = userDoc.data();

            if (!userData) {
                throw new HttpsError("internal", "Failed to read user data.");
            }

            if (userData.userType !== 'Neighbor') {
                throw new HttpsError("permission-denied", "Only Neighbor users can convert cash to points.");
            }

            const currentWalletBalance = Number(userData.walletBalance || 0);

            if (currentWalletBalance < requiredCash) {
                throw new HttpsError("failed-precondition", `Insufficient wallet balance. You need ₹${requiredCash.toFixed(2)} but have ₹${currentWalletBalance.toFixed(2)}`);
            }

            // Deduct cash and add points
            const newWalletBalance = currentWalletBalance - requiredCash;
            const currentPointsBalance = Number(userData.pointsBalance || 0);
            const newPointsBalance = currentPointsBalance + pointsRequested;

            transaction.update(userRef, {
                walletBalance: newWalletBalance,
                pointsBalance: newPointsBalance
            });
        });

        logger.info(`User ${userId} successfully converted ₹${requiredCash} to ${pointsRequested} points.`);
        return { success: true, message: `Successfully converted ₹${requiredCash.toFixed(2)} into ${pointsRequested} Points!` };

    } catch (error: any) {
        logger.error(`Error in convertCashToPoints for user ${userId}:`, error);
        if (error instanceof HttpsError) {
            throw error;
        }
        throw new HttpsError("internal", "An unexpected error occurred during conversion.");
    }
});

// #############################################################
// ### Rate Limiting & Spam Prevention (Cloud Functions) ###
// #############################################################

export const createAlert = onCall(async (request) => {
    logger.info("createAlert called.");

    if (!request.auth || !request.auth.uid) {
        throw new HttpsError("unauthenticated", "You must be logged in to create an alert.");
    }
    const uid = request.auth.uid;
    const alertData = request.data;

    const userRef = db.collection("users").doc(uid);

    try {
        const result = await db.runTransaction(async (transaction) => {
            const userDoc = await transaction.get(userRef);

            if (!userDoc.exists) {
                throw new HttpsError("not-found", "User not found.");
            }
            const userData = userDoc.data();

            // Rate Limiting (15m Cooldown for Neighbor)
            if (userData?.userType === 'Neighbor') {
                const lastPostTime = userData.lastAlertAt ? userData.lastAlertAt.toDate().getTime() : 0;
                const now = Date.now();
                const timeDiffMinutes = (now - lastPostTime) / (1000 * 60);

                if (timeDiffMinutes < 15) {
                    const waitMinutes = Math.ceil(15 - timeDiffMinutes);
                    throw new HttpsError("resource-exhausted", `Please wait ${waitMinutes} more minutes before posting another alert.`);
                }
            }

            // Ensure critical fields are initialized correctly to match our secure rules
            const newAlert = {
                ...alertData,
                authorId: uid,
                authorName: userData?.displayName || "Unknown User",
                helpfulVotes: 0,
                falseVotes: 0,
                createdAt: FieldValue.serverTimestamp()
            };

            const newAlertRef = db.collection("alerts").doc();
            transaction.set(newAlertRef, newAlert);

            // Update the cooldown timestamp on the user profile
            transaction.update(userRef, {
                lastAlertAt: FieldValue.serverTimestamp()
            });

            return newAlertRef.id;
        });

        logger.info(`Alert ${result} created successfully by user ${uid}.`);
        return { success: true, alertId: result };
    } catch (error: any) {
        logger.error(`Error in createAlert for user ${uid}:`, error);
        if (error instanceof HttpsError) {
            throw error;
        }
        throw new HttpsError("internal", "An unexpected error occurred while creating the alert.", error);
    }
});

export const createOffer = onCall(async (request) => {
    logger.info("createOffer called.");

    if (!request.auth || !request.auth.uid) {
        throw new HttpsError("unauthenticated", "You must be logged in to create an offer.");
    }
    const uid = request.auth.uid;
    const offerData = request.data;

    const userRef = db.collection("users").doc(uid);

    try {
        const result = await db.runTransaction(async (transaction) => {
            const userDoc = await transaction.get(userRef);

            if (!userDoc.exists) {
                throw new HttpsError("not-found", "User not found.");
            }
            const userData = userDoc.data();

            if (userData?.userType !== 'Business') {
                throw new HttpsError("permission-denied", "Only Business users can create offers.");
            }

            // Daily Limit Check (Max 2 Offers per day for Business)
            const todayStart = new Date();
            todayStart.setHours(0, 0, 0, 0); // Start of current day locally/on server
            const todayStr = todayStart.toISOString().split('T')[0]; // Date string 'YYYY-MM-DD'

            const lastOfferStr = userData.lastOfferDate || "";
            let todayCount = Number(userData.offersPostedTodayCount || 0);

            // Reset counter if it's a new day
            if (lastOfferStr !== todayStr) {
                todayCount = 0;
            }

            if (todayCount >= 2) {
                throw new HttpsError("resource-exhausted", "Daily limit reached. You can only post a maximum of 2 offers per day.");
            }

            const newOffer = {
                ...offerData,
                authorId: uid,
                authorName: userData?.displayName || "Unknown User",
                createdAt: FieldValue.serverTimestamp()
            };

            const newOfferRef = db.collection("offers").doc();
            transaction.set(newOfferRef, newOffer);

            // Create the mandatory Alert for the Offer natively and safely
            const alertDescription = `Offer: ${offerData.description}\n\nRedeem this offer for ${Number(offerData.pointsRequired)} points!`;
            const alertData = {
                title: offerData.title,
                description: alertDescription,
                category: "Business Offer",
                imageUrl: "",
                areaName: userData.businessAddress || "At the business location",
                cityTown: "",
                location: userData?.verificationLocation || null,
                authorId: uid,
                authorEmail: userData?.email || "",
                authorName: userData?.displayName || "Unknown User",
                createdAt: FieldValue.serverTimestamp(),
                helpfulVotes: 0,
                falseVotes: 0,
                isActive: true,
            };
            const newAlertRef = db.collection("alerts").doc();
            transaction.set(newAlertRef, alertData);

            // Progress the user's daily count
            transaction.update(userRef, {
                lastOfferDate: todayStr,
                offersPostedTodayCount: todayCount + 1
            });

            return { offerId: newOfferRef.id, alertId: newAlertRef.id };
        });

        logger.info(`Offer ${result} created successfully by business ${uid}.`);
        return { success: true, offerId: result };
    } catch (error: any) {
        logger.error(`Error in createOffer for user ${uid}:`, error);
        if (error instanceof HttpsError) {
            throw error;
        }
        throw new HttpsError("internal", "An unexpected error occurred while creating the offer.", error);
    }
});

// #############################################################
// ### Subscription Simulation Cloud Function ###
// #############################################################

export const simulateSubscription = onCall(async (request) => {
    logger.info("simulateSubscription called.");

    if (!request.auth || !request.auth.uid) {
        throw new HttpsError("unauthenticated", "You must be logged in to subscribe.");
    }
    const uid = request.auth.uid;
    const { plan } = request.data;
    
    if (plan !== 'Neighbor' && plan !== 'Business') {
        throw new HttpsError("invalid-argument", "Invalid subscription plan.");
    }

    const userRef = db.collection("users").doc(uid);

    try {
        const now = new Date();
        const oneMonthLater = new Date(now.getFullYear(), now.getMonth() + 1, now.getDate());
        const subscriptionEndDate = Timestamp.fromDate(oneMonthLater);

        const updateData: any = { subscriptionEndDate };

        await userRef.update(updateData);
        logger.info(`Subscription simulated for user ${uid} (Plan: ${plan}). Valid until ${oneMonthLater.toISOString()}.`);
        
        return { success: true, message: `Subscription Activated (Simulation)! Valid until ${oneMonthLater.toLocaleDateString('en-IN')}.` };
    } catch (error: any) {
        logger.error(`Error in simulateSubscription for user ${uid}:`, error);
        throw new HttpsError("internal", "Failed to activate subscription.");
    }
});