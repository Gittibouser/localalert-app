import React, { useState } from 'react';
import { useAuth } from '../AuthContext'; // <-- *** Notun: useAuth import kora holo ***

// Documentation content
const content = {
  en: {
    title: "LocalAlert User Documentation",
    helpEmail: "contacttoa.g@gmail.com",
    sections: [
      {
        title: "1. Welcome to LocalAlert",
        text: "LocalAlert is your real-time community hub. Our mission is to connect neighbours and local businesses to create a safer, more informed, and supportive community. This app is powered by two key user types: Neighbours and Businesses."
      },
      {
        title: "2. Guide for Neighbours (Community Members)",
        subsections: [
          {
            title: "Posting Alerts",
            text: "As a Neighbour, your primary role is to inform the community. You can post alerts about Safety, Traffic, Community events, or Lost & Found items. Every valid post contributes to the community's well-being."
          },
          {
            title: "Voting on Posts: The 1km 'My Zone' Rule",
            text: "To ensure alerts are legitimate, you can vote 'Helpful' or 'False' on any post. To vote, you MUST activate the 'My Zone' button on the Alert Feed. This proves you are within a 1km radius of the post's location, making your feedback accurate and valuable."
          },
          {
            title: "The Earning System: Points vs. Cash",
            text: "LocalAlert rewards your contributions. There are two ways to earn:\n\n* **Points (💎):** Every user (subscribed or not) earns 5 Points for every valid alert. You can use these Points to redeem special offers from local businesses.\n* **Cash (₹):** To earn real cash, you must be a 'Verified Neighbour'. This requires a small monthly subscription (₹10/mo) and verification (coming soon). Once verified, your earning potential is unlocked via the Referral System."
          },
          {
            title: "How to Earn Cash: The Tiered Referral System",
            text: "Your cash earning rate depends on your 'Tier', which is set by how many *active, subscribed* Businesses you refer using your unique 'My Referral Code' (found in your Profile):\n\n* **Tier 0 (0 active refs):** 5 Points per post\n* **Tier 1 (1 active ref):** ₹0.75 per post\n* **Tier 2 (2 active refs):** ₹1.50 per post\n* **Tier 3 (3 active refs):** ₹2.50 per post\n* **Tier 3+ (4+ active refs):** (Your Active Refs * ₹0.75) per post\n\n(Cash earnings are applied for the first 100 posts per month. After that, you earn 5 points per post.)"
          },
          {
            title: "Redeeming Offers (Using Your Points)",
            text: "Go to your Profile and click 'Scan Business Offer QR'. Scan the QR code provided by a registered business to redeem your earned Points for their exclusive offers."
          }
        ]
      },
      {
        title: "3. Guide for Businesses",
        subsections: [
          {
            title: "Subscription & Verification",
            text: "To post offers, you must be a subscribed (₹100/mo) and 'Location Verified' business. After subscribing via your Profile, go to the 'Verify Business' page. You will need to be at your business location to capture your GPS and upload a live photo of your storefront."
          },
          {
            title: "Creating Offers (Your 'Points' Payment)",
            text: "Once verified, you can create offers that Neighbours can 'buy' using their earned Points (e.g., '100 Points for 10% Off'). This is your 'payment' for hyperlocal marketing."
          },
          {
            title: "Your Benefit: Automated Hyperlocal Marketing",
            text: "When you create an offer, two things happen:\n1.  A unique QR code is generated for Neighbours to scan in your store.\n2.  Your offer is **automatically posted as an alert** to the main Alert Feed. Every active user in your area will see your offer, driving engaged, local customers (foot traffic) directly to your door."
          }
        ]
      },
      {
        title: "4. Community Safety & Rules",
        subsections: [
          {
            title: "Neighbour Suspension (5 False Votes)",
            text: "If a Neighbour's post receives 5 'False' votes (from other Neighbours within 1km), that post is automatically hidden (vanished). The posting user's subscription is cancelled, their earning tier is reset to 'Tier 0', and their referral count is set to 0. They must re-subscribe to earn cash again."
          },
          {
            title: "Business Post Removal (5 False Votes)",
            text: "If a Business's post (including 'Business Offers') receives 5 'False' votes (from Neighbours within 1km), the post is **permanently deleted** from the app, and the Business's subscription is **immediately cancelled**."
          },
          {
            title: "Voting Rules",
            text: "To maintain fairness, a Business user **cannot** submit a 'False' vote on another Business's post. Only Neighbours can report false business posts."
          }
        ]
      },
    ]
  },
  bn: {
    title: "LocalAlert ব্যবহারকারী ডকুমেন্টেশন",
    helpEmail: "contacttoa.g@gmail.com",
    sections: [
      {
        title: "১. LocalAlert-এ স্বাগতম",
        text: "LocalAlert হল আপনার রিয়েল-টাইম কমিউনিটি হাব। আমাদের লক্ষ্য হল প্রতিবেশী এবং স্থানীয় ব্যবসায়ীদের সংযুক্ত করে একটি নিরাপদ, সচেতন এবং সহায়ক সম্প্রদায় তৈরি করা। এই অ্যাপটি দুটি প্রধান ধরনের ব্যবহারকারী দ্বারা চালিত: Neighbour (প্রতিবেশী) এবং Business (ব্যবসায়ী)।"
      },
      {
        title: "২. Neighbours (প্রতিবেশীদের) জন্য গাইড",
        subsections: [
          {
            title: "অ্যালার্ট পোস্ট করা",
            text: "একজন প্রতিবেশী হিসাবে, আপনার প্রধান কাজ হল সম্প্রদায়কে জানানো। আপনি সুরক্ষা, ট্র্যাফিক, কমিউনিটি ইভেন্ট বা হারানো ও প্রাপ্ত জিনিস সম্পর্কে অ্যালার্ট পোস্ট করতে পারেন। প্রতিটি বৈধ পোস্ট সম্প্রদায়ের কল্যাণে অবদান রাখে।"
          },
          {
            title: "ভোটিং এবং ১ কিমি 'My Zone' নিয়ম",
            text: "অ্যালার্টগুলি বৈধ কিনা তা নিশ্চিত করতে, আপনি পোস্টগুলিতে 'Helpful' (সহায়ক) বা 'False' (মিথ্যা) ভোট দিতে পারেন। ভোট দেওয়ার জন্য, আপনাকে অবশ্যই অ্যালার্ট ফিডে 'My Zone' বোতামটি চালু করতে হবে। এটি প্রমাণ করে যে আপনি পোস্টের অবস্থান থেকে ১ কিমি ব্যাসার্ধের মধ্যে আছেন, যা আপনার মতামতকে মূল্যবান করে তোলে।"
          },
          {
            title: "আর্নিং সিস্টেম: পয়েন্ট বনাম ক্যাশ",
            text: "LocalAlert আপনার অবদানকে পুরস্কৃত করে। দুইভাবে উপার্জন করা যায়:\n\n* **পয়েন্ট (💎):** প্রত্যেক ব্যবহারকারী (সাবস্ক্রাইব করা হোক বা না হোক) প্রতিটি বৈধ অ্যালার্টের জন্য ৫ পয়েন্ট অর্জন করেন। আপনি এই পয়েন্টগুলি স্থানীয় ব্যবসা থেকে অফার রিডিম করতে ব্যবহার করতে পারেন।\n* **ক্যাশ (₹):** আসল টাকা উপার্জন করতে, আপনাকে অবশ্যই 'Verified Neighbour' হতে হবে। এর জন্য একটি ছোট মাসিক সাবস্ক্রিপশন (₹১০/মাস) প্রয়োজন। যাচাই করা হলে, রেফারেল সিস্টেমের মাধ্যমে আপনার ক্যাশ উপার্জনের সম্ভাবনা খুলে যায়।"
          },
          {
            title: "ক্যাশ উপার্জন: টায়ার্ড রেফারেল সিস্টেম",
            text: "আপনার ক্যাশ উপার্জনের হার আপনার 'Tier'-এর উপর নির্ভর করে, যা আপনার প্রোফাইলের 'My Referral Code' ব্যবহার করে কতজন *সক্রিয়, সাবস্ক্রাইব করা* Business-কে রেফার করেছেন তার উপর সেট করা হয়:\n\n* **Tier 0 (০ সক্রিয় রেফ):** প্রতি পোস্টে ৫ পয়েন্ট\n* **Tier 1 (১ সক্রিয় রেফ):** প্রতি পোস্টে ₹০.৭৫\n* **Tier 2 (২ সক্রিয় রেফ):** প্রতি পোস্টে ₹১.৫০\n* **Tier 3 (৩ সক্রিয় রেফ):** প্রতি পোস্টে ₹২.৫০\n* **Tier 3+ (৪+ সক্রিয় রেফ):** (আপনার সক্রিয় রেফ সংখ্যা * ₹০.৭৫) প্রতি পোস্টে\n\n(ক্যাশ উপার্জন প্রতি মাসে প্রথম ১০০টি পোস্টের জন্য প্রযোজ্য। এরপর, প্রতি পোস্টে ৫ পয়েন্ট অর্জিত হয়।)"
          },
          {
            title: "অফার রিডিম করা (পয়েন্ট ব্যবহার করে)",
            text: "আপনার প্রোফাইলে যান এবং 'Scan Business Offer QR'-এ ক্লিক করুন। নিবন্ধিত ব্যবসার দেওয়া QR কোড স্ক্যান করে আপনার অর্জিত পয়েন্ট দিয়ে তাদের এক্সক্লুসিভ অফারগুলি রিডিম করুন।"
          }
        ]
      },
      {
        title: "৩. Business (ব্যবসায়ীদের) জন্য গাইড",
        subsections: [
          {
            title: "সাবস্ক্রিপশন এবং ভেরিফিকেশন",
            text: "অফার পোস্ট করার জন্য, আপনাকে অবশ্যই একজন সাবস্ক্রাইব করা (₹১০০/মাস) এবং 'Location Verified' (অবস্থান যাচাইকৃত) ব্যবসায়ী হতে হবে। আপনার প্রোফাইল থেকে সাবস্ক্রাইব করার পরে, 'Verify Business' পেজে যান। আপনার GPS ক্যাপচার করতে এবং আপনার দোকানের সামনের একটি লাইভ ছবি আপলোড করার জন্য আপনাকে আপনার ব্যবসার অবস্থানে থাকতে হবে।"
          },
          {
            title: "অফার তৈরি করা (আপনার 'পয়েন্ট' পেমেন্ট)",
            text: "যাচাই করা হয়ে গেলে, আপনি এমন অফার তৈরি করতে পারেন যা প্রতিবেশীরা তাদের অর্জিত পয়েন্ট ব্যবহার করে 'কিনতে' পারবেন (যেমন, '১০০ পয়েন্টে ১০% ছাড়')। এটিই হাইপারলোকাল মার্কেটিং-এর জন্য আপনার 'পেমেন্ট'।"
          },
          {
            title: "আপনার সুবিধা: স্বয়ংক্রিয় হাইপারলোকাল মার্কেটিং",
            text: "আপনি যখন একটি অফার তৈরি করেন, তখন দুটি জিনিস ঘটে:\n১. আপনার দোকানে স্ক্যান করার জন্য প্রতিবেশীদের জন্য একটি ইউনিক QR কোড তৈরি হয়।\n২. আপনার অফারটি **স্বয়ংক্রিয়ভাবে প্রধান অ্যালার্ট ফিডে একটি অ্যালার্ট হিসাবে পোস্ট হয়ে যায়**। আপনার এলাকার প্রতিটি সক্রিয় ব্যবহারকারী আপনার অফারটি দেখতে পান, যা আপনার দোকানে আগ্রহী স্থানীয় গ্রাহকদের (foot traffic) নিয়ে আসে।"
          }
        ]
      },
      {
        title: "৪. কমিউনিটি সেফটি এবং নিয়মাবলী",
        subsections: [
          {
            title: "Neighbour সাসপেনশন (৫টি False ভোট)",
            text: "যদি কোনও প্রতিবেশীর পোস্টে ৫টি 'False' ভোট পড়ে (১ কিমির মধ্যে থাকা অন্যান্য প্রতিবেশীদের কাছ থেকে), সেই পোস্টটি স্বয়ংক্রিয়ভাবে লুকিয়ে ফেলা হয় (vanished)। পোস্টদাতার সাবস্ক্রিপশন বাতিল করা হয়, তার উপার্জনের স্তর 'Tier 0'-তে রিসেট করা হয় এবং তার রেফারেল সংখ্যা ০ করা হয়। ক্যাশ উপার্জন করতে তাকে পুনরায় সাবস্ক্রাইব করতে হবে।"
          },
          {
            title: "Business পোস্ট অপসারণ (৫টি False ভোট)",
            text: "যদি কোনও Business-এর পোস্টে (এমনকি 'Business Offers'-এ) ৫টি 'False' ভোট পড়ে (১ কিমির মধ্যে থাকা প্রতিবেশীদের কাছ থেকে), সেই পোস্টটি অ্যাপ থেকে **স্থায়ীভাবে মুছে ফেলা হয়** (deleted) এবং সেই Business-এর সাবস্ক্রিপশন **অবিলম্বে বাতিল** করা হয়।"
          },
          {
            title: "ভোটিং নিয়ম",
            text: "ন্যায্যতা বজায় রাখার জন্য, একজন Business ব্যবহারকারী অন্য Business-এর পোস্টে 'False' ভোট দিতে পারবেন না। শুধুমাত্র প্রতিবেশীরাই মিথ্যা ব্যবসায়িক পোস্ট রিপোর্ট করতে পারবেন।"
          }
        ]
      },
    ]
  },
  hi: {
    title: "LocalAlert उपयोगकर्ता दस्तावेज़ीकरण",
    helpEmail: "contacttoa.g@gmail.com",
    sections: [
      {
        title: "१. LocalAlert में आपका स्वागत है",
        text: "LocalAlert आपका रियल-टाइम कम्युनिटी हब है। हमारा मिशन पड़ोसियों और स्थानीय व्यवसायों को जोड़कर एक सुरक्षित, अधिक सूचित और सहायक समुदाय बनाना है। यह ऐप दो प्रमुख उपयोगकर्ता प्रकारों द्वारा संचालित है: Neighbours (पड़ोसी) और Businesses (व्यवसायी)।"
      },
      {
        title: "२. Neighbours (पड़ोसियों) के लिए गाइड",
        subsections: [
          {
            title: "अलर्ट पोस्ट करना",
            text: "एक Neighbour के रूप में, आपकी प्राथमिक भूमिका समुदाय को सूचित करना है। आप सुरक्षा, यातायात, सामुदायिक कार्यक्रमों, या खोया-पाया वस्तुओं के बारे में अलर्ट पोस्ट कर सकते हैं। हर वैध पोस्ट समुदाय की भलाई में योगदान देता है।"
          },
          {
            title: "पोस्ट पर वोटिंग: १ किमी 'My Zone' नियम",
            text: "अलर्ट वास्तविक हैं यह सुनिश्चित करने के लिए, आप किसी भी पोस्ट पर 'Helpful' (सहायक) या 'False' (गलत) वोट कर सकते हैं। वोट करने के लिए, आपको अलर्ट फ़ीड पर 'My Zone' बटन को सक्रिय करना होगा। यह साबित करता है कि आप पोस्ट के स्थान के १ किमी के दायरे में हैं, जिससे आपकी प्रतिक्रिया सटीक और मूल्यवान बनती है।"
          },
          {
            title: "कमाई प्रणाली: पॉइंट्स बनाम कैश",
            text: "LocalAlert आपके योगदान को पुरस्कृत करता है। कमाने के दो तरीके हैं:\n\n* **पॉइंट्स (💎):** प्रत्येक उपयोगकर्ता (सब्सक्राइब किया हुआ हो या नहीं) हर वैध अलर्ट के लिए ५ पॉइंट अर्जित करता है। आप इन पॉइंट्स का उपयोग स्थानीय व्यवसायों से विशेष ऑफ़र रिडीम करने के लिए कर सकते हैं।\n* **कैश (₹):** वास्तविक कैश कमाने के लिए, आपका 'Verified Neighbour' होना ज़रूरी है। इसके लिए एक छोटे मासिक सब्सक्रिप्शन (₹१०/माह) और सत्यापन (जल्द आ रहा है) की आवश्यकता होती है। एक बार सत्यापित होने के बाद, आपकी कमाई की क्षमता रेफरल सिस्टम के माध्यम से अनलॉक हो जाती है।"
          },
          {
            title: "कैश कैसे कमाएं: टियर रेफरल सिस्टम",
            text: "आपकी कैश कमाई दर आपके 'Tier' पर निर्भर करती है, जो इस बात से निर्धारित होती है कि आपने अपने यूनिक 'My Referral Code' (जो आपकी प्रोफ़ाइल में है) का उपयोग करके कितने *सक्रिय, सब्सक्राइब किए हुए* Businesses को रेफ़र किया है:\n\n* **Tier 0 (० सक्रिय रेफ़र):** प्रति पोस्ट ५ पॉइंट्स\n* **Tier 1 (१ सक्रिय रेफ़र):** प्रति पोस्ट ₹०.७৫\n* **Tier 2 (२ सक्रिय रेफ़र):** प्रति पोस्ट ₹१.५०\n* **Tier 3 (३ सक्रिय रेफ़र):** प्रति पोस्ट ₹२.५०\n* **Tier 3+ (४+ सक्रिय रेफ़र):** (आपके सक्रिय रेफ़र * ₹०.৭৫) प्रति पोस्ट\n\n(कैश कमाई प्रति माह पहले १०० पोस्ट के लिए लागू होती है। उसके बाद, आप प्रति पोस्ट ५ पॉइंट अर्जित करते हैं।)"
          },
          {
            title: "ऑफर रिडीम करना (पॉइंट्स का उपयोग करके)",
            text: "अपनी प्रोफ़ाइल पर जाएं और 'Scan Business Offer QR' पर क्लिक करें। अपने अर्जित पॉइंट्स को उनके विशेष ऑफ़र के लिए रिडीम करने के लिए एक पंजीकृत व्यवसाय द्वारा प्रदान किया गया QR कोड स्कैन करें।"
          }
        ]
      },
      {
        title: "३. Businesses (व्यवसायियों) के लिए गाइड",
        subsections: [
          {
            title: "सब्सक्रिप्शन और सत्यापन",
            text: "ऑफ़र पोस्ट करने के लिए, आपका एक सब्सक्राइब किया हुआ (₹१००/माह) और 'Location Verified' (स्थान सत्यापित) व्यवसाय होना ज़रूरी है। अपनी प्रोफ़ाइल के माध्यम से सब्सक्राइब करने के बाद, 'Verify Business' पेज पर जाएं। अपना GPS कैप्चर करने और अपने स्टोरफ़्रंट की लाइव फ़ोटो अपलोड करने के लिए आपको अपने व्यावसायिक स्थान पर होना होगा।"
          },
          {
            title: "ऑफ़र बनाना (आपका 'पॉइंट्स' भुगतान)",
            text: "एक बार सत्यापित होने के बाद, आप ऐसे ऑफ़र बना सकते हैं जिन्हें Neighbours अपने अर्जित पॉइंट्स का उपयोग करके 'खरीद' सकते हैं (जैसे, '१०० पॉइंट्स में १०% की छूट')। यह हाइपरलोकल मार्केटिंग के लिए आपका 'भुगतान' है।"
          },
          {
            title: "आपका लाभ: स्वचालित हाइपरलोकल मार्केटिंग",
            text: "जब आप एक ऑफ़र बनाते हैं, तो दो चीजें होती हैं:\n१. आपके स्टोर में स्कैन करने के लिए Neighbours के लिए एक यूनिक QR कोड उत्पन्न होता है।\n२. आपका ऑफ़र **स्वचालित रूप से मुख्य अलर्ट फ़ीड पर एक अलर्ट के रूप में पोस्ट हो जाता है**। आपके क्षेत्र का हर सक्रिय उपयोगकर्ता आपका ऑफ़र देखेगा, जो इच्छुक, स्थानीय ग्राहकों (foot traffic) को सीधे आपके दरवाजे तक लाएगा।"
          }
        ]
      },
      {
        title: "४. सामुदायिक सुरक्षा और नियम",
        subsections: [
          {
            title: "Neighbour निलंबन (५ गलत वोट)",
            text: "यदि किसी Neighbour की पोस्ट को ५ 'False' वोट मिलते हैं (१ किमी के भीतर के अन्य Neighbours से), तो उस पोस्ट को स्वचालित रूप से छिपा दिया (vanished) जाता है। पोस्ट करने वाले उपयोगकर्ता का सब्सक्रिप्शन रद्द कर दिया जाता है, उनका कमाई टियर 'Tier 0' पर रीसेट हो जाता है, और उनकी रेफ़रल गिनती ० पर सेट हो जाती है। कैश कमाने के लिए उन्हें फिर से सब्सक्राइब करना होगा।"
          },
          {
            title: "Business पोस्ट हटाना (५ गलत वोट)",
            text: "यदि किसी Business की पोस्ट ('Business Offers' सहित) को ५ 'False' वोट मिलते हैं (१ किमी के भीतर के Neighbours से), तो पोस्ट को ऐप से **स्थायी रूप से हटा (deleted) दिया जाता है**, और उस Business का सब्सक्रिप्शन **तुरंत रद्द** कर दिया जाता है।"
          },
          {
            title: "वोटिंग के नियम",
            text: "निष्पक्षता बनाए रखने के लिए, एक Business उपयोगकर्ता दूसरे Business की पोस्ट पर 'False' वोट नहीं दे सकता। केवल Neighbours ही गलत व्यावसायिक पोस्ट की रिपोर्ट कर सकते हैं।"
          }
        ]
      },
    ]
  }
};

// Main DocsPage Component
export default function DocsPage() {
  const [language, setLanguage] = useState<'en' | 'bn' | 'hi'>('en');
  
  // *** Notun: theme context theke neoa holo ***
  const { theme } = useAuth();
  const docContent = content[language];

  // --- *** Theme Onujayi Dynamic Style *** ---
  const isDark = theme === 'dark';
  
  const cardBG = isDark ? '#1f2937' : '#ffffff'; // Dark Card / White Card
  const textPrimary = isDark ? '#f3f4f6' : '#111827'; // Light Text / Dark Text
  const textSecondary = isDark ? '#d1d5db' : '#374151'; // Lighter Text / Medium Text
  const borderHeavy = isDark ? '#4b5563' : '#e5e7eb'; // Dark Border / Light Border
  const borderLight = isDark ? '#374151' : '#eee'; // Darker Light Border / Lighter Border
  const langButtonBG = isDark ? '#374151' : 'transparent';
  const langButtonBorder = isDark ? '#4b5563' : '#d1d5db';
  // --- Theme Style Shesh ---

  // --- Style Definitions (Dynamic Kora Holo) ---
  const pageStyle: React.CSSProperties = {
    maxWidth: '900px',
    margin: '2rem auto',
    padding: '2rem',
    backgroundColor: cardBG, // <-- Dynamic
    borderRadius: '0.75rem',
    boxShadow: isDark ? '0 6px 15px rgba(0, 0, 0, 0.2)' : '0 6px 15px rgba(0, 0, 0, 0.08)', // <-- Dynamic
    fontFamily: 'Arial, sans-serif',
    lineHeight: 1.7,
    color: textSecondary, // <-- Dynamic (default text)
    transition: 'background-color 0.2s ease-in-out, color 0.2s ease-in-out',
  };

  const headerStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: `2px solid ${borderHeavy}`, // <-- Dynamic
    paddingBottom: '1rem',
    marginBottom: '1.5rem',
  };

  const titleStyle: React.CSSProperties = {
    fontSize: '2.25rem',
    fontWeight: 'bold',
    color: textPrimary, // <-- Dynamic
  };

  const langToggleStyle: React.CSSProperties = {
    display: 'flex',
    gap: '0.5rem',
  };

  const langButtonStyle: React.CSSProperties = {
    padding: '0.5rem 1rem',
    border: `1px solid ${langButtonBorder}`, // <-- Dynamic
    borderRadius: '0.375rem',
    cursor: 'pointer',
    backgroundColor: langButtonBG, // <-- Dynamic
    fontWeight: '600',
    color: textSecondary, // <-- Dynamic
    transition: 'background-color 0.2s, color 0.2s',
  };

  const sectionStyle: React.CSSProperties = {
    marginBottom: '2.5rem',
  };

  const sectionTitleStyle: React.CSSProperties = {
    fontSize: '1.75rem',
    fontWeight: '600',
    color: textPrimary, // <-- Dynamic
    borderBottom: `1px solid ${borderLight}`, // <-- Dynamic
    paddingBottom: '0.5rem',
    marginBottom: '1rem',
  };
  
  const subSectionTitleStyle: React.CSSProperties = {
    fontSize: '1.25rem',
    fontWeight: '600',
    color: textPrimary, // <-- Dynamic
    marginTop: '1.5rem',
    marginBottom: '0.5rem',
  };

  const paragraphStyle: React.CSSProperties = {
    whiteSpace: 'pre-line', // \n-ke notun line hisebe dekhabe
    fontSize: '1rem',
    color: textSecondary, // <-- Dynamic
  };

  const helpSectionStyle: React.CSSProperties = {
    ...sectionStyle,
    marginTop: '3rem',
    paddingTop: '1.5rem',
    borderTop: `2px solid ${borderHeavy}`, // <-- Dynamic
    textAlign: 'center',
    fontSize: '1rem',
  };
  
  const helpTitle = {
    en: '5. Get Help & Support',
    bn: '৫. সাহায্য ও সাপোর্ট',
    hi: '५. सहायता और समर्थन'
  };
  
  const helpText = {
    en: 'If you have any trouble, find a bug, or need help, please email us directly at:',
    bn: 'আপনার যদি কোনও সমস্যা হয়, কোনও বাগ খুঁজে পান বা সাহায্যের প্রয়োজন হয়, দয়া করে সরাসরি আমাদের ইমেল করুন:',
    hi: 'अगर आपको कोई परेशानी होती है, कोई बग मिलता है, या मदद की ज़रूरत है, तो कृपया हमें सीधे इस पर ईमेल करें:'
  };

  // Language Button Toggle Logic
  const getButtonStyle = (lang: 'en' | 'bn' | 'hi'): React.CSSProperties => {
    if (language === lang) {
      return {
        ...langButtonStyle,
        backgroundColor: '#2563eb',
        color: 'white',
        borderColor: '#2563eb',
      };
    }
    return langButtonStyle; // <-- Base style-ti ekhon dynamic
  };

  return (
    <div style={pageStyle}>
      <div style={headerStyle}>
        <h1 style={titleStyle}>{docContent.title}</h1>
        <div style={langToggleStyle}>
          <button style={getButtonStyle('en')} onClick={() => setLanguage('en')}>
            English
          </button>
          <button style={getButtonStyle('bn')} onClick={() => setLanguage('bn')}>
            বাংলা
          </button>
          <button style={getButtonStyle('hi')} onClick={() => setLanguage('hi')}>
            हिन्दी
          </button>
        </div>
      </div>

      {docContent.sections.map((section, index) => (
        <section key={index} style={sectionStyle}>
          <h2 style={sectionTitleStyle}>{section.title}</h2>
          {section.text && <p style={paragraphStyle}>{section.text}</p>}
          
          {section.subsections && section.subsections.map((sub, subIndex) => (
            <div key={subIndex}>
              <h3 style={subSectionTitleStyle}>{sub.title}</h3>
              <p style={paragraphStyle}>{sub.text}</p>
            </div>
          ))}
        </section>
      ))}

      <section style={helpSectionStyle}>
        <h2 style={sectionTitleStyle}>
          {helpTitle[language]}
        </h2>
        <p>
          {helpText[language]}
          <br />
          <a 
            href={`mailto:${docContent.helpEmail}`} 
            style={{ color: '#2563eb', fontWeight: 'bold', fontSize: '1.1rem' }}
          >
            {docContent.helpEmail}
          </a>
        </p>
      </section>
    </div>
  );
}

