import React, { useState, useEffect } from 'react';
import { LangContext, type Language } from './lang';

// Translation dictionary
const translations: Record<Language, Record<string, string>> = {
  en: {
    // Navigation
    'nav.home': 'Home',
    'nav.alphabet': 'Alphabet',
    'nav.learn': 'Learn',
    'nav.practice': 'Practice',
    'nav.stats': 'Stats',
    'nav.speaking': 'Speaking',
    'nav.settings': 'Settings',

    // First launch
    'firstLaunch.title': "What's your native language?",
    'firstLaunch.subtitle': 'Choose the language for word meanings.',
    'firstLaunch.english': 'English',
    'firstLaunch.hindi': 'हिन्दी',
    'firstLaunch.changeLater': 'Change anytime in Settings.',

    // Home
    'home.dailyGoal': 'Daily Goal',
    'home.streak': 'Streak',
    'home.continueLearning': 'Continue Learning',
    'home.startSpeaking': 'Start Speaking',
    'home.weakWords': 'Weak Words',
    'home.reviewNow': 'Review Now',
    'home.reviewTodayGoal': 'Review today’s goal',
    'home.cards': 'cards',
    'home.correct': 'Correct!',

    // Alphabet
    'alphabet.title': 'German Alphabet',
    'alphabet.tapToHear': 'Tap to hear pronunciation',
    'alphabet.ipa': 'IPA',
    'alphabet.hindiApprox': 'Hindi Approx.',
    'alphabet.examples': 'Examples',

    // Learn
    'learn.selectLevel': 'Select Level',
    'learn.selectTopic': 'Select Topic',
    'learn.wordsCount': '{{count}} words',
    'learn.startFlashcards': 'Start Flashcards',
    'learn.dueCards': '{{count}} due for review',

    // Practice
    'practice.title': 'Practice Modes',
    'practice.multipleChoice': 'Multiple Choice',
    'practice.typing': 'Typing',
    'practice.article': 'Article Quiz',
    'practice.listening': 'Listening',
    'practice.cloze': 'Cloze Test',
    'practice.sprechen': 'Speaking',
    'practice.startSession': 'Start Session',
    'practice.question': 'Question {{current}} of {{total}}',
    'practice.correct': 'Correct!',
    'practice.incorrect': 'Incorrect',
    'practice.next': 'Next',
    'practice.skip': 'Skip',

    // Speaking
    'speaking.title': 'Speaking Practice',
    'speaking.wordRepeat': 'Word Repeat',
    'speaking.phraseRepeat': 'Phrase Repeat',
    'speaking.sentenceRepeat': 'Sentence Repeat',
    'speaking.freeTest': 'Free Test',
    'speaking.modes.word': 'Word Repeat',
    'speaking.modes.phrase': 'Phrase Repeat',
    'speaking.modes.sentence': 'Sentence Repeat',
    'speaking.modes.free': 'Free Test',
    'speaking.tapToRecord': 'Tap microphone to record',
    'speaking.listening': 'Listening...',
    'speaking.processing': 'Processing...',
    'speaking.perfect': 'Perfect!',
    'speaking.close': 'Close!',
    'speaking.retry': 'Try Again',
    'speaking.score': 'Score: {{score}}',
    'speaking.hint': 'Hint: {{hint}}',
    'speaking.hearSlow': 'Hear Slow',
    'speaking.hearNormal': 'Hear Normal',
    'speaking.retryBtn': 'Retry',

    // Flashcards
    'flashcard.flip': 'Flip',
    'flashcard.again': 'Again',
    'flashcard.hard': 'Hard',
    'flashcard.good': 'Good',
    'flashcard.easy': 'Easy',
    'flashcard.meaning': 'Meaning',
    'flashcard.example': 'Example',

    // Stats
    'stats.title': 'Statistics',
    'stats.currentStreak': 'Current Streak',
    'stats.longestStreak': 'Longest Streak',
    'stats.accuracy': 'Accuracy (30 days)',
    'stats.totalCards': 'Total Cards Learned',
    'stats.speakingScore': 'Speaking Score',
    'stats.weakWords': 'Weak Words',
    'stats.missedSounds': 'Most Missed Sounds',
    'stats.levelProgress': 'Level Progress',
    'stats.noActivity': 'No activity yet. Start practising to build your stats!',
    'stats.noProgress': 'No progress yet. Start practising to begin!',
    'stats.noWeakWords': 'No weak words yet. Great job!',
    'stats.noMissedSounds': 'No missed sounds yet.',
    'stats.startPractising': 'Start Practising',

    // Settings
    'settings.title': 'Settings',
    'settings.dailyGoal': 'Daily Goal',
    'settings.ttsSpeed': 'TTS Speed',
    'settings.theme': 'Theme',
    'settings.language': 'Language',
    'settings.exportData': 'Export Progress',
    'settings.importData': 'Import Progress',
    'settings.resetProgress': 'Reset All Progress',
    'settings.about': 'About',
    'settings.version': 'Version 0.1.0',
    'settings.licenses': 'Data Licenses',
    'settings.licensesHint': 'Vocabulary sources and licenses',
    'settings.dailyGoalHint': 'Cards per day',
    'settings.autoPlay': 'Auto-play pronunciation',
    'settings.showHindiPronunciation': 'Show Hindi pronunciation hints',
    'settings.data': 'Backup & Restore',
    'settings.exportSuccess': 'Progress exported successfully',
    'settings.exportFailed': 'Export failed. Please try again.',
    'settings.importSuccess': 'Progress imported. Reloading...',
    'settings.importFailed': 'Import failed. Check the backup file.',
    'settings.lastBackup': 'Last backup',
    'settings.noBackup': 'No backup yet',
    'settings.resetDescription': 'Deletes all learning progress on this device and restores the default settings.',
    'settings.resetConfirm': 'Reset everything? This cannot be undone.',
    'settings.aboutText': 'Dexter is a free, offline-capable German learning app for Hindi and English speakers.',

    // AI
    'ai.explain': 'Explain with AI',
    'ai.error': 'AI explanation is unavailable right now.',

    // Common
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.retry': 'Retry',
    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'common.delete': 'Delete',
    'common.confirm': 'Confirm',
    'common.yes': 'Yes',
    'common.no': 'No',
    'common.ok': 'OK',
    'common.close': 'Close',
    'common.back': 'Back',
    'common.next': 'Next',
    'common.previous': 'Previous',
    'common.done': 'Done',

    // Speaking specific
    'speaking.micPermission': 'Microphone permission required',
    'speaking.micDenied': 'Microphone access denied',
    'speaking.notSupported': 'Speech recognition not supported in this browser',
    'speaking.httpsRequired': 'Speech recognition requires HTTPS',
    'speaking.offlineWarning': 'Speech recognition needs internet. TTS works offline.',

    // Pronunciation hints
    'hint.w_v': 'German W = English V sound',
    'hint.v_f': 'German V = F sound',
    'hint.u_umlaut': 'Round lips for Ü',
    'hint.o_umlaut': 'Round lips for Ö',
    'hint.a_umlaut': 'Ä = open E sound',
    'hint.ch_ich': 'Soft CH (cat hiss)',
    'hint.ch_ach': 'Hard CH (throat scratch)',
    'hint.sch': 'SCH = SH in shoe',
    'hint.z_ts': 'Z = TS in cats',
    'hint.s_z': 'S before vowel = Z sound',
    'hint.ie_ei': 'IE = long EE, EI = EYE',
    'hint.r_uvular': 'German R = throat trill',
  },
  hi: {
    // Navigation
    'nav.home': 'होम',
    'nav.alphabet': 'वर्णमाला',
    'nav.learn': 'सीखें',
    'nav.practice': 'अभ्यास',
    'nav.stats': 'आंकड़े',
    'nav.speaking': 'बोलना',
    'nav.settings': 'सेटिंग्स',

    // First launch
    'firstLaunch.title': "What's your native language?",
    'firstLaunch.subtitle': 'Choose the language for word meanings.',
    'firstLaunch.english': 'English',
    'firstLaunch.hindi': 'हिन्दी',
    'firstLaunch.changeLater': 'Change anytime in Settings.',

    // Home
    'home.dailyGoal': 'दैनिक लक्ष्य',
    'home.streak': 'श्रृंखला',
    'home.continueLearning': 'सीखना जारी रखें',
    'home.startSpeaking': 'बोलना शुरू करें',
    'home.weakWords': 'कमजोर शब्द',
    'home.reviewNow': 'अभी दोहराएँ',
    'home.reviewTodayGoal': 'आज के लक्ष्य की समीक्षा',
    'home.cards': 'कार्ड',
    'home.correct': 'सही!',

    // Alphabet
    'alphabet.title': 'जर्मन वर्णमाला',
    'alphabet.tapToHear': 'उच्चारण सुनने के लिए टैप करें',
    'alphabet.ipa': 'आईपीए',
    'alphabet.hindiApprox': 'हिन्दी अनुमान',
    'alphabet.examples': 'उदाहरण',

    // Learn
    'learn.selectLevel': 'स्तर चुनें',
    'learn.selectTopic': 'विषय चुनें',
    'learn.wordsCount': '{{count}} शब्द',
    'learn.startFlashcards': 'फ्लैशकार्ड शुरू करें',
    'learn.dueCards': '{{count}} दोहराने के लिए',

    // Practice
    'practice.title': 'अभ्यास मोड',
    'practice.multipleChoice': 'बहुविकल्पीय',
    'practice.typing': 'टाइपिंग',
    'practice.article': 'आर्टिकल क्विज़',
    'practice.listening': 'सुनना',
    'practice.cloze': 'क्लोज़ टेस्ट',
    'practice.sprechen': 'बोलना',
    'practice.startSession': 'सत्र शुरू करें',
    'practice.question': 'प्रश्न {{current}} / {{total}}',
    'practice.correct': 'सही!',
    'practice.incorrect': 'गलत',
    'practice.next': 'अगला',
    'practice.skip': 'छोड़ें',

    // Speaking
    'speaking.title': 'बोलने का अभ्यास',
    'speaking.wordRepeat': 'शब्द दोहराएँ',
    'speaking.phraseRepeat': 'वाक्यांश दोहराएँ',
    'speaking.sentenceRepeat': 'वाक्य दोहराएँ',
    'speaking.freeTest': 'मुक्त परीक्षण',
    'speaking.modes.word': 'शब्द दोहराएँ',
    'speaking.modes.phrase': 'वाक्यांश दोहराएँ',
    'speaking.modes.sentence': 'वाक्य दोहराएँ',
    'speaking.modes.free': 'मुक्त परीक्षण',
    'speaking.tapToRecord': 'रिकॉर्ड करने के लिए माइक्रोफोन टैप करें',
    'speaking.listening': 'सुन रहा है...',
    'speaking.processing': 'प्रसंस्करण...',
    'speaking.perfect': 'बहुत बढ़िया!',
    'speaking.close': 'करीब!',
    'speaking.retry': 'फिर कोशिश करें',
    'speaking.score': 'स्कोर: {{score}}',
    'speaking.hint': 'संकेत: {{hint}}',
    'speaking.hearSlow': 'धीमा सुनें',
    'speaking.hearNormal': 'सामान्य सुनें',
    'speaking.retryBtn': 'दोहराएँ',

    // Flashcards
    'flashcard.flip': 'पलटें',
    'flashcard.again': 'फिर से',
    'flashcard.hard': 'कठिन',
    'flashcard.good': 'अच्छा',
    'flashcard.easy': 'आसान',
    'flashcard.meaning': 'अर्थ',
    'flashcard.example': 'उदाहरण',

    // Stats
    'stats.title': 'आंकड़े',
    'stats.currentStreak': 'वर्तमान श्रृंखला',
    'stats.longestStreak': 'सबसे लंबी श्रृंखला',
    'stats.accuracy': 'सटीकता (30 दिन)',
    'stats.totalCards': 'कुल सीखे कार्ड',
    'stats.speakingScore': 'बोलने का स्कोर',
    'stats.weakWords': 'कमजोर शब्द',
    'stats.missedSounds': 'सबसे ज्यादा छूटी ध्वनियाँ',
    'stats.levelProgress': 'स्तर प्रगति',
    'stats.noActivity': 'अभी कोई गतिविधि नहीं। अपने आँकड़े बनाने के लिए अभ्यास शुरू करें!',
    'stats.noProgress': 'अभी कोई प्रगति नहीं। शुरू करने के लिए अभ्यास करें!',
    'stats.noWeakWords': 'अभी कोई कमजोर शब्द नहीं। बहुत बढ़िया!',
    'stats.noMissedSounds': 'अभी कोई छूटी हुई ध्वनि नहीं।',
    'stats.startPractising': 'अभ्यास शुरू करें',

    // Settings
    'settings.title': 'सेटिंग्स',
    'settings.dailyGoal': 'दैनिक लक्ष्य',
    'settings.ttsSpeed': 'टीटीएस गति',
    'settings.theme': 'थीम',
    'settings.language': 'भाषा',
    'settings.exportData': 'प्रगति निर्यात करें',
    'settings.importData': 'प्रगति आयात करें',
    'settings.resetProgress': 'सारी प्रगति रीसेट करें',
    'settings.about': 'के बारे में',
    'settings.version': 'संस्करण 0.1.0',
    'settings.licenses': 'डेटा लाइसेंस',
    'settings.licensesHint': 'शब्दावली स्रोत और लाइसेंस',
    'settings.dailyGoalHint': 'प्रतिदिन कार्ड',
    'settings.autoPlay': 'उच्चारण अपने आप चलाएँ',
    'settings.showHindiPronunciation': 'हिंदी उच्चारण संकेत दिखाएँ',
    'settings.data': 'बैकअप और रिस्टोर',
    'settings.exportSuccess': 'प्रगति सफलतापूर्वक निर्यात हुई',
    'settings.exportFailed': 'निर्यात विफल। फिर से कोशिश करें।',
    'settings.importSuccess': 'प्रगति आयात हुई। रीलोड हो रहा है...',
    'settings.importFailed': 'आयात विफल। बैकअप फ़ाइल जाँचें।',
    'settings.lastBackup': 'पिछला बैकअप',
    'settings.noBackup': 'अभी कोई बैकअप नहीं',
    'settings.resetDescription': 'इस डिवाइस की सारी सीखने की प्रगति हट जाएगी और सेटिंग्स डिफ़ॉल्ट हो जाएँगी।',
    'settings.resetConfirm': 'सब कुछ रीसेट करें? इसे वापस नहीं लाया जा सकता।',
    'settings.aboutText': 'Dexter हिंदी और अंग्रेज़ी बोलने वालों के लिए एक मुफ़्त, ऑफ़लाइन जर्मन सीखने वाला ऐप है।',

    // AI
    'ai.explain': 'AI से समझें',
    'ai.error': 'AI व्याख्या अभी उपलब्ध नहीं है।',

    // Common
    'common.loading': 'लोड हो रहा है...',
    'common.error': 'त्रुटि',
    'common.retry': 'पुनः प्रयास',
    'common.cancel': 'रद्द करें',
    'common.save': 'सेव करें',
    'common.delete': 'हटाएं',
    'common.confirm': 'पुष्टि करें',
    'common.yes': 'हाँ',
    'common.no': 'नहीं',
    'common.ok': 'ठीक है',
    'common.close': 'बंद करें',
    'common.back': 'वापस',
    'common.next': 'अगला',
    'common.previous': 'पिछला',
    'common.done': 'पूर्ण',

    // Speaking specific
    'speaking.micPermission': 'माइक्रोफोन अनुमति आवश्यक',
    'speaking.micDenied': 'माइक्रोफोन एक्सेस अस्वीकृत',
    'speaking.notSupported': 'इस ब्राउज़र में स्पीच रिकग्निशन समर्थित नहीं',
    'speaking.httpsRequired': 'स्पीच रिकग्निशन के लिए HTTPS आवश्यक',
    'speaking.offlineWarning': 'स्पीच रिकग्निशन को इंटरनेट चाहिए। TTS ऑफ़लाइन काम करता है।',

    // Pronunciation hints
    'hint.w_v': 'जर्मन W = अंग्रेज़ी V ध्वनि',
    'hint.v_f': 'जर्मन V = F ध्वनि',
    'hint.u_umlaut': 'Ü के लिए होंठ गोल करें',
    'hint.o_umlaut': 'Ö के लिए होंठ गोल करें',
    'hint.a_umlaut': 'Ä = खुला E ध्वनि',
    'hint.ch_ich': 'नरम CH (बिल्ली की हिस्स)',
    'hint.ch_ach': 'कड़ा CH (गले की खराश)',
    'hint.sch': 'SCH = SH (शू में)',
    'hint.z_ts': 'Z = TS (कैट्स में)',
    'hint.s_z': 'स्वर से पहले S = Z ध्वनि',
    'hint.ie_ei': 'IE = लंबी EE, EI = आई',
    'hint.r_uvular': 'जर्मन R = गले का कंपन',
  },
};

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');

  useEffect(() => {
    const stored = localStorage.getItem('dexter-language') as Language | null;
    if (stored) {
      setLanguageState(stored);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('dexter-language', lang);
    document.documentElement.lang = lang === 'hi' ? 'hi' : 'en';
  };

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'hi' : 'en');
  };

  const t = (key: string, params?: Record<string, string | number>): string => {
    let text = translations[language][key] ?? translations.en[key] ?? key;
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        text = text.replace(new RegExp(`\\{\\{${k}\\}\\}`, 'g'), String(v));
      });
    }
    return text;
  };

  return (
    <LangContext.Provider value={{ language, setLanguage, toggleLanguage, t }}>
      {children}
    </LangContext.Provider>
  );
}
