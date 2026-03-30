(function () {
    const STORAGE_KEY = 'buywiseLang';
    const RTL_LANGS = new Set(['ur']);

    const translations = {
        en: {
            'brand.tagline': 'Smart Shopping Across All Platforms',
            'feature.compare.title': 'Compare Prices',
            'feature.compare.desc': 'Find the best prices across multiple platforms instantly',
            'feature.reviews.title': 'Smart Reviews',
            'feature.reviews.desc': 'Read genuine reviews from all platforms in one place',
            'feature.delivery.title': 'Delivery Dates',
            'feature.delivery.desc': 'Check delivery timelines and choose what works for you',
            'stats.products': 'Products',
            'stats.platforms': 'Platforms',
            'stats.users': 'Users',

            'login.title': 'Welcome Back',
            'login.subtitle': 'Log in to start comparing and saving',
            'login.emailLabel': 'Email Address',
            'login.emailPlaceholder': 'you@example.com',
            'login.passwordLabel': 'Password',
            'login.passwordPlaceholder': 'Enter your password',
            'login.remember': 'Remember me',
            'login.forgot': 'Forgot Password?',
            'login.signIn': 'Sign In',
            'login.orContinue': 'Or continue with',
            'login.noAccount': "Don't have an account?",
            'login.signUpHere': 'Sign up here',
            'login.secure': 'SSL Secured & Privacy Protected',

            'signup.title': 'Create Account',
            'signup.subtitle': 'Start comparing smarter with BUYWISE',
            'signup.nameLabel': 'Full Name',
            'signup.namePlaceholder': 'Your name',
            'signup.emailLabel': 'Email Address',
            'signup.emailPlaceholder': 'you@example.com',
            'signup.passwordLabel': 'Password',
            'signup.passwordPlaceholder': 'Create a password',
            'signup.confirmLabel': 'Confirm Password',
            'signup.confirmPlaceholder': 'Re-enter your password',
            'signup.terms': 'I agree to the Terms & Privacy',
            'signup.backToLogin': 'Back to Login',
            'signup.createAccount': 'Create Account',
            'signup.orSignupWith': 'Or sign up with',
            'signup.haveAccount': 'Already have an account?',
            'signup.signIn': 'Sign in',
            'signup.secure': 'Secure signup • No spam',

            'language.title': 'Choose Your Language',
            'language.subtitle': 'Your selection will apply to the next pages.',
            'language.continue': 'Continue',
            'language.toDashboard': 'Continue to Dashboard',
            'language.backToLogin': 'Back to Login',
            'language.note': 'You can change language anytime.',
            'language.change': 'Change language',

            'dashboard.title': 'Dashboard',
            'dashboard.subtitle': 'Search a product and compare price, reviews, and delivery.',
            'dashboard.searchLabel': 'Search',
            'dashboard.searchPlaceholder': 'Search products (e.g., iPhone 15, headphones)',
            'dashboard.searchBtn': 'Search',
            'dashboard.quick': 'Quick actions',
            'dashboard.note': 'This is a prototype UI (no real API yet).',
            'dashboard.sortLabel': 'Sort By',
            'dashboard.sort.priceAsc': 'Price: Low to High',
            'dashboard.sort.priceDesc': 'Price: High to Low',
            'dashboard.sort.ratingDesc': 'Rating: High to Low',
            'dashboard.sort.reviewsDesc': 'Reviews: High to Low',
            'dashboard.sort.deliverySoon': 'Delivery: Soonest',
            'dashboard.locationSection': 'Location',
            'dashboard.countryLabel': 'Country',
            'dashboard.countryPlaceholder': 'Select country',
            'dashboard.countryIndia': 'India',
            'dashboard.countryUS': 'United States',
            'dashboard.deliverySection': 'Delivery & Rating',
            'dashboard.pincodeLabel': 'Pincode',
            'dashboard.pincodePlaceholder': 'Enter 6-digit pincode',
            'dashboard.deliveryLabel': 'Deliver within',
            'dashboard.ratingLabel': 'Minimum Rating',
            'dashboard.sources': 'Platforms',
            'dashboard.results': 'Results',
            'dashboard.empty': 'No results yet. Search above.',
            'dashboard.selected': 'Selected',
            'dashboard.compareSelected': 'Compare Selected',
        },
        hi: {
            'brand.tagline': 'सभी प्लेटफ़ॉर्म पर स्मार्ट शॉपिंग',
            'feature.compare.title': 'कीमत की तुलना',
            'feature.compare.desc': 'कई प्लेटफ़ॉर्म पर तुरंत सबसे अच्छी कीमत देखें',
            'feature.reviews.title': 'स्मार्ट रिव्यू',
            'feature.reviews.desc': 'सभी प्लेटफ़ॉर्म के असली रिव्यू एक जगह पढ़ें',
            'feature.delivery.title': 'डिलीवरी तारीख',
            'feature.delivery.desc': 'डिलीवरी टाइमलाइन देखें और सही विकल्प चुनें',
            'stats.products': 'प्रोडक्ट',
            'stats.platforms': 'प्लेटफ़ॉर्म',
            'stats.users': 'यूज़र',

            'login.title': 'वापसी पर स्वागत है',
            'login.subtitle': 'तुलना करके बचत शुरू करने के लिए लॉगिन करें',
            'login.emailLabel': 'ईमेल पता',
            'login.emailPlaceholder': 'you@example.com',
            'login.passwordLabel': 'पासवर्ड',
            'login.passwordPlaceholder': 'अपना पासवर्ड डालें',
            'login.remember': 'मुझे याद रखें',
            'login.forgot': 'पासवर्ड भूल गए?',
            'login.signIn': 'लॉगिन',
            'login.orContinue': 'या इनके साथ जारी रखें',
            'login.noAccount': 'अकाउंट नहीं है?',
            'login.signUpHere': 'यहाँ साइन अप करें',
            'login.secure': 'SSL सुरक्षित और प्राइवेसी संरक्षित',

            'signup.title': 'अकाउंट बनाएं',
            'signup.subtitle': 'BUYWISE के साथ स्मार्ट तुलना शुरू करें',
            'signup.nameLabel': 'पूरा नाम',
            'signup.namePlaceholder': 'आपका नाम',
            'signup.emailLabel': 'ईमेल पता',
            'signup.emailPlaceholder': 'you@example.com',
            'signup.passwordLabel': 'पासवर्ड',
            'signup.passwordPlaceholder': 'पासवर्ड बनाएं',
            'signup.confirmLabel': 'पासवर्ड कन्फर्म करें',
            'signup.confirmPlaceholder': 'पासवर्ड फिर से लिखें',
            'signup.terms': 'मैं नियम और प्राइवेसी से सहमत हूँ',
            'signup.backToLogin': 'लॉगिन पर वापस',
            'signup.createAccount': 'अकाउंट बनाएं',
            'signup.orSignupWith': 'या इनके साथ साइन अप करें',
            'signup.haveAccount': 'पहले से अकाउंट है?',
            'signup.signIn': 'लॉगिन करें',
            'signup.secure': 'सुरक्षित साइन अप • कोई स्पैम नहीं',

            'language.title': 'भाषा चुनें',
            'language.subtitle': 'आपकी भाषा अगली पेजों पर लागू होगी।',
            'language.continue': 'जारी रखें',
            'language.toDashboard': 'डैशबोर्ड पर जाएँ',
            'language.backToLogin': 'लॉगिन पर वापस',
            'language.note': 'आप कभी भी भाषा बदल सकते हैं।',
            'language.change': 'भाषा बदलें',

            'dashboard.title': 'डैशबोर्ड',
            'dashboard.subtitle': 'प्रोडक्ट खोजें और कीमत, रिव्यू व डिलीवरी की तुलना करें।',
            'dashboard.searchLabel': 'खोजें',
            'dashboard.searchPlaceholder': 'प्रोडक्ट खोजें (जैसे iPhone 15, headphones)',
            'dashboard.searchBtn': 'खोजें',
            'dashboard.quick': 'क्विक एक्शन',
            'dashboard.note': 'यह एक प्रोटोटाइप UI है (अभी API नहीं)।',
            'dashboard.sortLabel': 'सॉर्ट करें',
            'dashboard.sort.priceAsc': 'कीमत: कम से ज्यादा',
            'dashboard.sort.priceDesc': 'कीमत: ज्यादा से कम',
            'dashboard.sort.ratingDesc': 'रेटिंग: ज्यादा से कम',
            'dashboard.sort.reviewsDesc': 'रिव्यू: ज्यादा से कम',
            'dashboard.sort.deliverySoon': 'डिलीवरी: सबसे जल्दी',
            'dashboard.locationSection': 'लोकेशन',
            'dashboard.countryLabel': 'देश',
            'dashboard.countryPlaceholder': 'देश चुनें',
            'dashboard.countryIndia': 'भारत',
            'dashboard.countryUS': 'संयुक्त राज्य',
            'dashboard.deliverySection': 'डिलीवरी और रेटिंग',
            'dashboard.pincodeLabel': 'पिनकोड',
            'dashboard.pincodePlaceholder': '6 अंकों का पिनकोड डालें',
            'dashboard.deliveryLabel': 'इतने दिनों में डिलीवरी',
            'dashboard.ratingLabel': 'न्यूनतम रेटिंग',
            'dashboard.sources': 'प्लेटफ़ॉर्म',
            'dashboard.results': 'परिणाम',
            'dashboard.empty': 'अभी कोई परिणाम नहीं। ऊपर खोजें।',
            'dashboard.selected': 'चुने हुए',
            'dashboard.compareSelected': 'चुने हुए की तुलना',
        },
        ur: {
            'brand.tagline': 'تمام پلیٹ فارمز پر اسمارٹ شاپنگ',
            'language.title': 'زبان منتخب کریں',
            'language.subtitle': 'آپ کی زبان اگلے صفحات پر لاگو ہوگی۔',
            'language.continue': 'جاری رکھیں',
            'language.toDashboard': 'ڈیش بورڈ پر جائیں',
            'language.backToLogin': 'لاگ اِن پر واپس',
            'language.note': 'آپ کبھی بھی زبان تبدیل کر سکتے ہیں۔',
            'language.change': 'زبان تبدیل کریں',
            'dashboard.title': 'ڈیش بورڈ',
            'dashboard.subtitle': 'پروڈکٹ تلاش کریں اور قیمت، ریویوز اور ڈیلیوری کا موازنہ کریں۔',
            'dashboard.searchLabel': 'تلاش',
            'dashboard.searchPlaceholder': 'پروڈکٹس تلاش کریں (مثلاً iPhone 15)',
            'dashboard.compareBtn': 'موازنہ کریں',
            'dashboard.quick': 'فوری ایکشن',
            'dashboard.note': 'یہ ایک پروٹوٹائپ UI ہے (ابھی API نہیں)۔',
        },
        mr: {
            'brand.tagline': 'सर्व प्लॅटफॉर्मवर स्मार्ट शॉपिंग',
            'language.title': 'भाषा निवडा',
            'language.subtitle': 'तुमची भाषा पुढील पानांवर लागू होईल.',
            'language.continue': 'पुढे जा',
            'language.toDashboard': 'डॅशबोर्डकडे जा',
            'language.backToLogin': 'लॉगिनकडे परत',
            'language.note': 'तुम्ही कधीही भाषा बदलू शकता.',
            'language.change': 'भाषा बदला',
            'dashboard.title': 'डॅशबोर्ड',
            'dashboard.subtitle': 'प्रॉडक्ट शोधा आणि किंमत, रिव्ह्यू व डिलिव्हरीची तुलना करा.',
            'dashboard.searchLabel': 'शोध',
            'dashboard.searchPlaceholder': 'प्रॉडक्ट शोधा (उदा. iPhone 15)',
            'dashboard.compareBtn': 'तुलना करा',
            'dashboard.quick': 'क्विक अॅक्शन्स',
            'dashboard.note': 'हे प्रोटोटाइप UI आहे (सध्या API नाही).',
        },
        kn: {
            'brand.tagline': 'ಎಲ್ಲಾ ಪ್ಲ್ಯಾಟ್‌ಫಾರ್ಮ್‌ಗಳಲ್ಲಿ ಸ್ಮಾರ್ಟ್ ಶಾಪಿಂಗ್',
            'language.title': 'ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ',
            'language.subtitle': 'ನಿಮ್ಮ ಭಾಷೆ ಮುಂದಿನ ಪುಟಗಳಿಗೆ ಅನ್ವಯವಾಗುತ್ತದೆ.',
            'language.continue': 'ಮುಂದೆ',
            'language.toDashboard': 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹೋಗಿ',
            'language.backToLogin': 'ಲಾಗಿನ್‌ಗೆ ಹಿಂದಿರುಗಿ',
            'language.note': 'ನೀವು ಯಾವಾಗ ಬೇಕಾದರೂ ಭಾಷೆ ಬದಲಿಸಬಹುದು.',
            'language.change': 'ಭಾಷೆ ಬದಲಿಸಿ',
            'dashboard.title': 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
            'dashboard.subtitle': 'ಉತ್ಪನ್ನ ಹುಡುಕಿ ಮತ್ತು ಬೆಲೆ, ವಿಮರ್ಶೆಗಳು ಹಾಗೂ ಡೆಲಿವರಿಯನ್ನು ಹೋಲಿಸಿ.',
            'dashboard.searchLabel': 'ಹುಡುಕು',
            'dashboard.searchPlaceholder': 'ಉತ್ಪನ್ನ ಹುಡುಕಿ (ಉದಾ. iPhone 15)',
            'dashboard.compareBtn': 'ಹೋಲಿಸಿ',
            'dashboard.quick': 'ಕ್ವಿಕ್ ಆಕ್ಷನ್‌ಗಳು',
            'dashboard.note': 'ಇದು ಪ್ರೋಟೋಟೈಪ್ UI (ಇನ್ನೂ API ಇಲ್ಲ).',
        },
        ta: {
            'brand.tagline': 'அனைத்து தளங்களிலும் ஸ்மார்ட் ஷாப்பிங்',
            'language.title': 'மொழியை தேர்ந்தெடுக்கவும்',
            'language.subtitle': 'நீங்கள் தேர்ந்தெடும் மொழி அடுத்த பக்கங்களில் பயன்படுத்தப்படும்.',
            'language.continue': 'தொடரவும்',
            'language.toDashboard': 'டாஷ்போர்டுக்கு செல்லவும்',
            'language.backToLogin': 'லாகினுக்கு திரும்ப',
            'language.note': 'நீங்கள் எப்போது வேண்டுமானாலும் மொழியை மாற்றலாம்.',
            'language.change': 'மொழியை மாற்றவும்',
            'dashboard.title': 'டாஷ்போர்டு',
            'dashboard.subtitle': 'பொருளை தேடி விலை, விமர்சனம், டெலிவரியை ஒப்பிடுங்கள்.',
            'dashboard.searchLabel': 'தேடல்',
            'dashboard.searchPlaceholder': 'பொருளை தேடவும் (உதா. iPhone 15)',
            'dashboard.compareBtn': 'ஒப்பிடவும்',
            'dashboard.quick': 'விரைவு செயல்கள்',
            'dashboard.note': 'இது ஒரு மாதிரி UI (API இன்னும் இல்லை).',
        },
    };

    function getSavedLanguage() {
        const lang = localStorage.getItem(STORAGE_KEY);
        return lang && translations[lang] ? lang : 'en';
    }

    function t(lang, key) {
        return (translations[lang] && translations[lang][key]) || (translations.en && translations.en[key]) || '';
    }

    function applyTranslations(lang) {
        document.documentElement.setAttribute('lang', lang);
        document.documentElement.setAttribute('dir', RTL_LANGS.has(lang) ? 'rtl' : 'ltr');

        document.querySelectorAll('[data-i18n]').forEach((el) => {
            const key = el.getAttribute('data-i18n');
            if (!key) return;
            const value = t(lang, key);
            if (value) el.textContent = value;
        });

        document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
            const key = el.getAttribute('data-i18n-placeholder');
            if (!key) return;
            const value = t(lang, key);
            if (value) el.setAttribute('placeholder', value);
        });

        // Common pattern: a nested span contains the button text
        document.querySelectorAll('[data-i18n-span]').forEach((el) => {
            const key = el.getAttribute('data-i18n-span');
            if (!key) return;
            const span = el.querySelector('span');
            const value = t(lang, key);
            if (span && value) span.textContent = value;
        });
    }

    function setLanguage(lang) {
        if (!translations[lang]) lang = 'en';
        localStorage.setItem(STORAGE_KEY, lang);
        applyTranslations(lang);
    }

    // Expose minimal API
    window.BuywiseI18n = {
        setLanguage,
        getLanguage: getSavedLanguage,
        apply: applyTranslations,
    };

    // Auto-apply on load
    applyTranslations(getSavedLanguage());
})();
