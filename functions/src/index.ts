// Firebase Functions v2 এবং Admin SDK ইমপোর্ট করা
import { onDocumentCreated } from "firebase-functions/v2/firestore"; // <-- v2 onCreate ট্রিগার
import * as logger from "firebase-functions/logger"; // <-- v2 Logger
import * as admin from "firebase-admin";

// Firebase Admin SDK চালু করা
admin.initializeApp();
const db = admin.firestore();

/**
 * Cloud Function (v2): Feedback তৈরি হলে ভোট গণনা করে এবং ইউজারকে ফ্ল্যাগ করে।
 * Trigger: alerts/{alertId}/feedback/{userId} পাথে নতুন ডকুমেন্ট তৈরি হলে।
 */
export const aggregatefeedback = onDocumentCreated("alerts/{alertId}/feedback/{userId}", async (event) => {
    // 1. Event থেকে ডেটা বের করা
    const snapshot = event.data; // <-- DocumentSnapshot এখানে থাকে
    if (!snapshot) {
        logger.error("No data associated with the feedback event!");
        return;
    }
    const feedbackData = snapshot.data();
    const alertId = event.params.alertId;
    const userId = event.params.userId; // যে ভোট দিল
    const voteType = feedbackData?.vote; // 'helpful' or 'false'

    if (!voteType) {
        logger.warn(`Vote type missing in feedback data for alert ${alertId}, user ${userId}.`);
        return; // Exit if no vote type
    }

    logger.info(`New feedback [${voteType}] on alert [${alertId}] by user [${userId}]`, { structuredData: true });

    // 2. মূল অ্যালার্ট ডকুমেন্ট-এর রেফারেন্স
    const alertRef = db.collection("alerts").doc(alertId);

    try {
        // 3. Firestore Transaction ব্যবহার করে ভোট গণনা
        await db.runTransaction(async (transaction) => {
            const alertDoc = await transaction.get(alertRef);
            if (!alertDoc.exists) {
                logger.error(`Alert document ${alertId} does not exist! Cannot aggregate feedback.`);
                return; // Exit transaction gracefully
            }

            const alertData = alertDoc.data();
            if (!alertData) {
                logger.error(`Alert data for ${alertId} is empty!`);
                return; // Exit transaction
            }

            // ভোট সংখ্যা গণনা (null/undefined হলে 0 ধরা হবে)
            const currentHelpfulVotes = Number(alertData.helpfulVotes || 0);
            const currentFalseVotes = Number(alertData.falseVotes || 0);

            const newHelpfulVotes = voteType === "helpful" ? currentHelpfulVotes + 1 : currentHelpfulVotes;
            const newFalseVotes = voteType === "false" ? currentFalseVotes + 1 : currentFalseVotes;

            logger.info(`Updating votes for alert ${alertId}: Helpful=${newHelpfulVotes}, False=${newFalseVotes}`);

            // অ্যালার্ট ডকুমেন্ট আপডেট
            transaction.update(alertRef, {
                helpfulVotes: newHelpfulVotes,
                falseVotes: newFalseVotes,
            });

            // --- 5টি False ভোট পড়লে ইউজারকে ফ্ল্যাগ করা ---
            if (voteType === "false" && newFalseVotes >= 5) { // <-- এখানে 5 করা আছে
                const authorId = alertData.authorId;
                if (authorId) {
                    logger.warn(`Alert ${alertId} reached ${newFalseVotes} false votes (>=5). Flagging user ${authorId}.`);
                    const userRef = db.collection("users").doc(authorId);
                    // ইউজারের স্ট্যাটাস আপডেট
                    transaction.update(userRef, {
                        earningSuspended: true,
                        isVerifiedNeighbor: false, // ভেরিফিকেশন তুলে নেওয়া
                        suspensionReason: `Alert ${alertId} marked false >= 5 times at ${event.time}`, // Use event timestamp
                    });
                } else {
                    logger.error(`Cannot flag user for alert ${alertId}: authorId missing in alert data.`);
                }
            }
        }); // --- Transaction শেষ ---

        logger.info(`Feedback aggregation successful for alert ${alertId}`, { structuredData: true });

    } catch (error) {
        logger.error(`Error aggregating feedback for alert ${alertId}:`, error);
        // Log error for debugging
    }
}); // --- aggregatefeedback Function শেষ ---


// #############################################################
// ### নতুন ফাংশন: অ্যালার্ট তৈরি হলে পয়েন্ট দেওয়া ###
// #############################################################

/**
 * Cloud Function (v2): নতুন অ্যালার্ট তৈরি হলে পোস্টকারী Neighbour-কে পয়েন্ট দেয়।
 * Trigger: alerts/{alertId} পাথে নতুন ডকুমেন্ট তৈরি হলে।
 */
export const awardpointonalertcreate = onDocumentCreated("alerts/{alertId}", async (event) => {
    const snapshot = event.data;
    if (!snapshot) {
        logger.error("No data associated with the alert creation event!");
        return;
    }
    const alertData = snapshot.data();
    const authorId = alertData?.authorId; // পোস্টকারীর আইডি
    const alertId = event.params.alertId; // যে অ্যালার্ট তৈরি হলো

    if (!authorId) {
        logger.warn(`Cannot award point for alert ${alertId}: authorId missing.`);
        return; // Exit if no author ID
    }

    logger.info(`New alert ${alertId} created by user ${authorId}. Checking for points award.`);

    // পোস্টকারীর ইউজার ডকুমেন্ট-এর রেফারেন্স
    const userRef = db.collection("users").doc(authorId);

    try {
        // Firestore Transaction ব্যবহার করে ইউজারের ডেটা আপডেট করা
        await db.runTransaction(async (transaction) => {
            const userDoc = await transaction.get(userRef);
            if (!userDoc.exists) {
                logger.error(`User document ${authorId} does not exist! Cannot award points.`);
                return; // Exit if user doc not found
            }

            const userData = userDoc.data();
            if (!userData) {
                 logger.error(`User data for ${authorId} is empty!`);
                 return; // Exit if data empty
            }

            // শুধুমাত্র Neighbour ইউজারদের জন্য এবং যারা সাসপেন্ডেড নয়
            if (userData.userType === "Neighbor" && !userData.earningSuspended) {
                // বর্তমান পয়েন্ট ব্যালেন্স (না থাকলে 0)
                const currentPoints = Number(userData.pointsBalance || 0);
                const newPoints = currentPoints + 1; // ১ পয়েন্ট যোগ করা

                logger.info(`Awarding 1 point to user ${authorId}. New balance: ${newPoints}`);

                // ইউজার ডকুমেন্ট আপডেট করা
                transaction.update(userRef, {
                    pointsBalance: newPoints
                });
            } else {
                 logger.info(`User ${authorId} not eligible for points (Type: ${userData.userType}, Suspended: ${userData.earningSuspended})`);
            }
        }); // --- Transaction শেষ ---

        logger.info(`Point awarding check complete for user ${authorId} regarding alert ${alertId}.`);

    } catch (error) {
        logger.error(`Error awarding points to user ${authorId} for alert ${alertId}:`, error);
    }
}); // --- awardpointonalertcreate Function শেষ ---

// #############################################################
// ### নতুন ফাংশন শেষ ###
// #############################################################
// --- নতুন: Signup Logic Cloud Function (callable) ---
import { HttpsError, onCall } from "firebase-functions/v2/https";
import { FieldValue } from "firebase-admin/firestore";

/**
 * Callable Function: Handles user signup logic on the server to bypass client-side permission issues.
 * This is the ultimate fix for the "User profile data not found" error on live deployment.
 */
export const createuserprofile = onCall(async (request) => {
    logger.info("createuserprofile called.", request.data);

    // 1. Authentication Check (must be logged in to call this function)
    if (!request.auth || !request.auth.uid) {
        throw new HttpsError("unauthenticated", "The function must be called by an authenticated user.");
    }
    const { email, userType, referralCode } = request.data;
    const uid = request.auth.uid;
    const userRef = db.collection("users").doc(uid);

    try {
        // 2. Check if the user document already exists
        const userDoc = await userRef.get();
        if (userDoc.exists) {
            // Already set up, return early
            return { status: "ALREADY_EXISTS" };
        }
        
        // 3. Prepare Data (Server-side logic)
        let generatedCode: string | null = null;
        if (userType === 'Neighbor') {
            // Generate referral code (logic is simple string generation for now)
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
            userType: userType,
            createdAt: FieldValue.serverTimestamp(), // Server timestamp
            // Neighbour Specific
            ...(userType === 'Neighbor' && {
                myReferralCode: generatedCode,
                isVerifiedNeighbor: false,
                walletBalance: 0,
                pointsBalance: 0,
                activeReferredBusinesses: 0,
                currentTierLevel: 0,
                earningSuspended: false,
            }),
            // Business Specific
            ...(userType === 'Business' && {
                verificationStatus: 'Unverified',
                referredByCode: referralCode?.trim().toUpperCase() || null,
                subTier: 'None',
            }),
            subscriptionEndDate: null,
        };

        // 4. Save to Firestore (Guaranteed by the server)
        await userRef.set(userData);
        logger.info(`Profile created successfully on server for user: ${uid}`, { uid, userType });

        return { status: "SUCCESS" };

    } catch (error) {
        logger.error(`Error in createuserprofile for UID ${uid}:`, error);
        throw new HttpsError("internal", "Failed to save profile data on server.");
    }
}); // --- createuserprofile Function শেষ ---