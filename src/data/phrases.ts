/** Common phrases A0-B1 with Hindi meaning and Devanagari pronunciation */

export interface Phrase {
  id: string;
  de: string;
  en: string;
  hi: string;
  hiPronunciation: string; // Devanagari approximation
  level: 'A0' | 'A1' | 'A2' | 'B1';
  topic: string;
}

export const PHRASES: Phrase[] = [
  // A0 - Survival
  { id: 'p1', de: 'Guten Morgen', en: 'Good morning', hi: 'सुप्रभात', hiPronunciation: 'गुटेन मोर्गन', level: 'A0', topic: 'Greetings' },
  { id: 'p2', de: 'Guten Tag', en: 'Good day', hi: 'नमस्ते', hiPronunciation: 'गुटेन टाक', level: 'A0', topic: 'Greetings' },
  { id: 'p3', de: 'Guten Abend', en: 'Good evening', hi: 'शुभ संध्या', hiPronunciation: 'गुटेन आबेन्द', level: 'A0', topic: 'Greetings' },
  { id: 'p4', de: 'Gute Nacht', en: 'Good night', hi: 'शुभ रात्रि', hiPronunciation: 'गुटे नाख्त', level: 'A0', topic: 'Greetings' },
  { id: 'p5', de: 'Hallo', en: 'Hello', hi: 'हैलो', hiPronunciation: 'हालो', level: 'A0', topic: 'Greetings' },
  { id: 'p6', de: 'Tschüss', en: 'Bye', hi: 'अलविदा', hiPronunciation: 'चुस', level: 'A0', topic: 'Greetings' },
  { id: 'p7', de: 'Auf Wiedersehen', en: 'Goodbye (formal)', hi: 'फिर मिलेंगे', hiPronunciation: 'आउफ वीडरज़ेन', level: 'A0', topic: 'Greetings' },
  { id: 'p8', de: 'Wie geht es dir?', en: 'How are you? (informal)', hi: 'तुम कैसे हो?', hiPronunciation: 'वी गेट इस डीर?', level: 'A0', topic: 'Greetings' },
  { id: 'p9', de: 'Wie geht es Ihnen?', en: 'How are you? (formal)', hi: 'आप कैसे हैं?', hiPronunciation: 'वी गेट इस इनेन?', level: 'A0', topic: 'Greetings' },
  { id: 'p10', de: 'Mir geht es gut', en: 'I am fine', hi: 'मैं ठीक हूँ', hiPronunciation: 'मीर गेट इस गुट', level: 'A0', topic: 'Greetings' },
  { id: 'p11', de: 'Danke', en: 'Thank you', hi: 'धन्यवाद', hiPronunciation: 'डांके', level: 'A0', topic: 'Politeness' },
  { id: 'p12', de: 'Danke schön', en: 'Thank you very much', hi: 'बहुत धन्यवाद', hiPronunciation: 'डांके शोन', level: 'A0', topic: 'Politeness' },
  { id: 'p13', de: 'Bitte', en: 'Please / You\'re welcome', hi: 'कृपया / कोई बात नहीं', hiPronunciation: 'बिट्टे', level: 'A0', topic: 'Politeness' },
  { id: 'p14', de: 'Entschuldigung', en: 'Excuse me / Sorry', hi: 'माफ़ करें', hiPronunciation: 'एन्त्शुल्दिगुंग', level: 'A0', topic: 'Politeness' },
  { id: 'p15', de: 'Kein Problem', en: 'No problem', hi: 'कोई समस्या नहीं', hiPronunciation: 'काइन प्रोब्लेम', level: 'A0', topic: 'Politeness' },

  // Introductions
  { id: 'p16', de: 'Ich heiße...', en: 'My name is...', hi: 'मेरा नाम... है', hiPronunciation: 'इख हाइसे...', level: 'A0', topic: 'Introductions' },
  { id: 'p17', de: 'Ich bin...', en: 'I am...', hi: 'मैं... हूँ', hiPronunciation: 'इख बिन...', level: 'A0', topic: 'Introductions' },
  { id: 'p18', de: 'Wie heißen Sie?', en: 'What is your name? (formal)', hi: 'आपका नाम क्या है?', hiPronunciation: 'वी हाइसेन ज़ी?', level: 'A0', topic: 'Introductions' },
  { id: 'p19', de: 'Freut mich', en: 'Nice to meet you', hi: 'मिलकर खुशी हुई', hiPronunciation: 'फ्रॉयट मिख', level: 'A0', topic: 'Introductions' },

  // Basic questions
  { id: 'p20', de: 'Sprechen Sie Englisch?', en: 'Do you speak English?', hi: 'क्या आप अंग्रेज़ी बोलते हैं?', hiPronunciation: 'श्प्रेक्षन ज़ी एन्ग्लिश?', level: 'A0', topic: 'Communication' },
  { id: 'p21', de: 'Ich verstehe nicht', en: 'I don\'t understand', hi: 'मैं नहीं समझा', hiPronunciation: 'इख फ़ेरश्टेहे निख्त', level: 'A0', topic: 'Communication' },
  { id: 'p22', de: 'Können Sie das wiederholen?', en: 'Can you repeat that?', hi: 'क्या आप दोहरा सकते हैं?', hiPronunciation: 'कोएनन ज़ी दास वीडरहोलन?', level: 'A1', topic: 'Communication' },
  { id: 'p23', de: 'Was bedeutet das?', en: 'What does that mean?', hi: 'इसका क्या मतलब है?', hiPronunciation: 'वास बेदेउटेट दास?', level: 'A1', topic: 'Communication' },
  { id: 'p24', de: 'Langsam, bitte', en: 'Slowly, please', hi: 'धीरे से, कृपया', hiPronunciation: 'लंगज़ाम, बिट्टे', level: 'A0', topic: 'Communication' },

  // Shopping/Restaurant
  { id: 'p25', de: 'Ich hätte gern...', en: 'I would like...', hi: 'मुझे... चाहिए', hiPronunciation: 'इख हेटे गेर्न...', level: 'A1', topic: 'Shopping' },
  { id: 'p26', de: 'Was kostet das?', en: 'How much does that cost?', hi: 'इसकी कीमत क्या है?', hiPronunciation: 'वास कोस्तेत दास?', level: 'A1', topic: 'Shopping' },
  { id: 'p27', de: 'Die Rechnung, bitte', en: 'The bill, please', hi: 'बिल, कृपया', hiPronunciation: 'डी रेखनुंग, बिट्टे', level: 'A1', topic: 'Shopping' },
  { id: 'p28', de: 'Zahlen, bitte', en: 'Pay, please', hi: 'भुगतान, कृपया', hiPronunciation: 'त्सालेन, बिट्टे', level: 'A1', topic: 'Shopping' },
  { id: 'p29', de: 'Eine Tasse Kaffee, bitte', en: 'A cup of coffee, please', hi: 'एक कप कॉफी, कृपया', hiPronunciation: 'आइने तस्से काफ़े, बिट्टे', level: 'A1', topic: 'Restaurant' },
  { id: 'p30', de: 'Ein Glas Wasser, bitte', en: 'A glass of water, please', hi: 'एक गिलास पानी, कृपया', hiPronunciation: 'आइन ग्लास वास्सेर, बिट्टे', level: 'A1', topic: 'Restaurant' },

  // Directions
  { id: 'p31', de: 'Wo ist...?', en: 'Where is...?', hi: '...कहाँ है?', hiPronunciation: 'वो इस्ट...?', level: 'A1', topic: 'Directions' },
  { id: 'p32', de: 'Wie komme ich zum...?', en: 'How do I get to...?', hi: 'मैं... कैसे पहुँचूँ?', hiPronunciation: 'वी कोम्मे इख त्सुम...?', level: 'A1', topic: 'Directions' },
  { id: 'p33', de: 'Geradeaus', en: 'Straight ahead', hi: 'सीधे', hiPronunciation: 'गेरादेआउस', level: 'A1', topic: 'Directions' },
  { id: 'p34', de: 'Links', en: 'Left', hi: 'बाएँ', hiPronunciation: 'लिंक्स', level: 'A1', topic: 'Directions' },
  { id: 'p35', de: 'Rechts', en: 'Right', hi: 'दाएँ', hiPronunciation: 'रेख्ट्स', level: 'A1', topic: 'Directions' },

  // Time
  { id: 'p36', de: 'Wie spät ist es?', en: 'What time is it?', hi: 'कितना समय हुआ है?', hiPronunciation: 'वी श्पेत इस्ट एस?', level: 'A1', topic: 'Time' },
  { id: 'p37', de: 'Es ist... Uhr', en: 'It is... o\'clock', hi: '...बजे हैं', hiPronunciation: 'ए इस्ट... उर', level: 'A1', topic: 'Time' },
  { id: 'p38', de: 'Um wie viel Uhr?', en: 'At what time?', hi: 'कितने बजे?', hiPronunciation: 'उम वी फ़ील उर?', level: 'A1', topic: 'Time' },

  // A1-A2: Common situations
  { id: 'p39', de: 'Ich verstehe nur Bahnhof', en: 'I don\'t understand at all', hi: 'मैं बिल्कुल नहीं समझा', hiPronunciation: 'इख फ़ेरश्टेहे नुर बाह्नहोफ', level: 'A2', topic: 'Idioms' },
  { id: 'p40', de: 'Das macht nichts', en: 'That doesn\'t matter', hi: 'कोई बात नहीं', hiPronunciation: 'दास माख्त निख्त्स', level: 'A1', topic: 'Reactions' },
  { id: 'p41', de: 'Alles klar', en: 'All clear / Okay', hi: 'सब ठीक है', hiPronunciation: 'अलेस क्लार', level: 'A1', topic: 'Reactions' },
  { id: 'p42', de: 'Natürlich', en: 'Naturally / Of course', hi: 'स्वाभाविक है', hiPronunciation: 'नातुएर्लिख', level: 'A1', topic: 'Reactions' },
  { id: 'p43', de: 'Vielleicht', en: 'Maybe', hi: 'शायद', hiPronunciation: 'फ़ीलेक्त', level: 'A1', topic: 'Reactions' },
  { id: 'p44', de: 'Ich glaube schon', en: 'I think so', hi: 'मुझे लगता है', hiPronunciation: 'इख ग्लाउबे शोन', level: 'A2', topic: 'Reactions' },
  { id: 'p45', de: 'Stimmt', en: 'That\'s right', hi: 'सही है', hiPronunciation: 'श्टिम्ट', level: 'A1', topic: 'Reactions' },
  { id: 'p46', de: 'Genau', en: 'Exactly', hi: 'बिल्कुल सही', hiPronunciation: 'गेनाउ', level: 'A1', topic: 'Reactions' },

  // Feelings/States
  { id: 'p47', de: 'Ich habe Hunger', en: 'I am hungry', hi: 'मुझे भूख लगी है', hiPronunciation: 'इख हाबे हुंगर', level: 'A1', topic: 'Feelings' },
  { id: 'p48', de: 'Ich habe Durst', en: 'I am thirsty', hi: 'मुझे प्यास लगी है', hiPronunciation: 'इख हाबे दुरस्ट', level: 'A1', topic: 'Feelings' },
  { id: 'p49', de: 'Ich bin müde', en: 'I am tired', hi: 'मैं थक गया हूँ', hiPronunciation: 'इख बिन म्यूडे', level: 'A1', topic: 'Feelings' },
  { id: 'p50', de: 'Ich bin krank', en: 'I am sick', hi: 'मैं बीमार हूँ', hiPronunciation: 'इख बिन क्रांक', level: 'A1', topic: 'Feelings' },

  // A2-B1: More complex
  { id: 'p51', de: 'Könnten Sie mir helfen?', en: 'Could you help me?', hi: 'क्या आप मेरी मदद कर सकते हैं?', hiPronunciation: 'कोएनटेन ज़ी मीअर हेल्फेन?', level: 'A2', topic: 'Requests' },
  { id: 'p52', de: 'Ich möchte...', en: 'I would like...', hi: 'मैं चाहता हूँ...', hiPronunciation: 'इख मोएख्टे...', level: 'A2', topic: 'Requests' },
  { id: 'p53', de: 'Darf ich...?', en: 'May I...?', hi: 'क्या मैं... कर सकता हूँ?', hiPronunciation: 'दार्फ इख...?', level: 'A2', topic: 'Requests' },
  { id: 'p54', de: 'Entschuldigen Sie bitte', en: 'Excuse me, please', hi: 'माफ़ कीजिए, कृपया', hiPronunciation: 'एन्त्शुल्दिगेन ज़ी बिट्टे', level: 'A2', topic: 'Politeness' },

  // Phone/Communication
  { id: 'p55', de: 'Am Apparat', en: 'Speaking (on phone)', hi: 'बोल रहा हूँ (फोन पर)', hiPronunciation: 'आम अप्पारात', level: 'B1', topic: 'Phone' },
  { id: 'p56', de: 'Ich rufe später an', en: 'I\'ll call back later', hi: 'मैं बाद में फ़ोन करूँगा', hiPronunciation: 'इख रुफे श्पेतेर आन', level: 'B1', topic: 'Phone' },
  { id: 'p57', de: 'Kann ich eine Nachricht hinterlassen?', en: 'Can I leave a message?', hi: 'क्या मैं संदेश छोड़ सकता हूँ?', hiPronunciation: 'कान इख आइने नखरिश्ट हिंटरलासेन?', level: 'B1', topic: 'Phone' },

  // Weather
  { id: 'p58', de: 'Wie ist das Wetter?', en: 'How is the weather?', hi: 'मौसम कैसा है?', hiPronunciation: 'वी इस्ट दास वेटर?', level: 'A1', topic: 'Weather' },
  { id: 'p59', de: 'Es regnet', en: 'It\'s raining', hi: 'बारिश हो रही है', hiPronunciation: 'एस रेग्नेट', level: 'A1', topic: 'Weather' },
  { id: 'p60', de: 'Die Sonne scheint', en: 'The sun is shining', hi: 'सूरज चमक रहा है', hiPronunciation: 'डी ज़ोन्ने शाइंट', level: 'A1', topic: 'Weather' },

  // Emergencies
  { id: 'p61', de: 'Hilfe!', en: 'Help!', hi: 'मदद!', hiPronunciation: 'हिल्फे!', level: 'A0', topic: 'Emergency' },
  { id: 'p62', de: 'Rufen Sie die Polizei!', en: 'Call the police!', hi: 'पुलिस को बुलाओ!', hiPronunciation: 'रुफेन ज़ी डी पोलित्सी!', level: 'A2', topic: 'Emergency' },
  { id: 'p63', de: 'Ich brauche einen Arzt', en: 'I need a doctor', hi: 'मुझे डॉक्टर चाहिए', hiPronunciation: 'इख ब्राउखे आइनेन आर्ट्स्ट', level: 'A2', topic: 'Emergency' },
  { id: 'p64', de: 'Wo ist das Krankenhaus?', en: 'Where is the hospital?', hi: 'अस्पताल कहाँ है?', hiPronunciation: 'वो इस्ट दास क्रानखेनहाउस?', level: 'A2', topic: 'Emergency' },

  // Common connectors
  { id: 'p65', de: 'Einerseits... andererseits', en: 'On one hand... on the other hand', hi: 'एक तरफ... दूसरी तरफ', hiPronunciation: 'आइनेरज़ाइट्स... आन्देररज़ाइट्स', level: 'B1', topic: 'Connectors' },
  { id: 'p66', de: 'Zum Beispiel', en: 'For example', hi: 'उदाहरण के लिए', hiPronunciation: 'त्सुम बाइश्पील', level: 'A2', topic: 'Connectors' },
  { id: 'p67', de: 'Deshalb', en: 'Therefore', hi: 'इसलिए', hiPronunciation: 'देशल्ब', level: 'B1', topic: 'Connectors' },
  { id: 'p68', de: 'Obwohl', en: 'Although', hi: 'हालांकि', hiPronunciation: 'ओबवील', level: 'B1', topic: 'Connectors' },

  // Work/Study
  { id: 'p69', de: 'Was machen Sie beruflich?', en: 'What do you do for work?', hi: 'आप क्या काम करते हैं?', hiPronunciation: 'वास माखेन ज़ी बेरुफ्लिख?', level: 'A2', topic: 'Work' },
  { id: 'p70', de: 'Ich arbeite als...', en: 'I work as a...', hi: 'मैं... के रूप में काम करता हूँ', hiPronunciation: 'इख आर्बाइते अल्स...', level: 'A2', topic: 'Work' },
  { id: 'p71', de: 'Ich lerne Deutsch', en: 'I am learning German', hi: 'मैं जर्मन सीख रहा हूँ', hiPronunciation: 'इख लेर्ने डॉयच', level: 'A1', topic: 'Study' },
  { id: 'p72', de: 'Seit wann lernen Sie Deutsch?', en: 'Since when have you been learning German?', hi: 'आप कब से जर्मन सीख रहे हैं?', hiPronunciation: 'ज़ाइट वान लेर्नेन ज़ी डॉयच?', level: 'A2', topic: 'Study' },

  // Travel
  { id: 'p73', de: 'Ich bin Tourist', en: 'I am a tourist', hi: 'मैं पर्यटक हूँ', hiPronunciation: 'इख बिन तुरिस्ट', level: 'A1', topic: 'Travel' },
  { id: 'p74', de: 'Woher kommen Sie?', en: 'Where are you from?', hi: 'आप कहाँ से हैं?', hiPronunciation: 'वोहेर कोमेन ज़ी?', level: 'A1', topic: 'Travel' },
  { id: 'p75', de: 'Ich komme aus Indien', en: 'I come from India', hi: 'मैं भारत से हूँ', hiPronunciation: 'इख कोम्मे औस इंडियन', level: 'A1', topic: 'Travel' },

  // Additional A2-B1 phrases
  { id: 'p76', de: 'Das gefällt mir', en: 'I like that', hi: 'मुझे यह पसंद है', hiPronunciation: 'दास गेफेल्ट मीअर', level: 'A2', topic: 'Opinions' },
  { id: 'p77', de: 'Meiner Meinung nach', en: 'In my opinion', hi: 'मेरी राय में', hiPronunciation: 'माइनर माइनुंग नाख', level: 'B1', topic: 'Opinions' },
  { id: 'p78', de: 'Ich stimme zu', en: 'I agree', hi: 'मैं सहमत हूँ', hiPronunciation: 'इख श्टिम्मे त्सु', level: 'B1', topic: 'Opinions' },
  { id: 'p79', de: 'Ich bin anderer Meinung', en: 'I disagree', hi: 'मैं असहमत हूँ', hiPronunciation: 'इख बिन आन्देरर माइनुंग', level: 'B1', topic: 'Opinions' },
  { id: 'p80', de: 'Das ist mir egal', en: 'I don\'t care', hi: 'मुझे परवाह नहीं', hiPronunciation: 'दास इस्ट मीअर एगाल', level: 'A2', topic: 'Opinions' },
  { id: 'p81', de: 'Viel Glück!', en: 'Good luck!', hi: 'शुभकामनाएँ!', hiPronunciation: 'फ़ील ग्लिक!', level: 'A1', topic: 'Wishes' },
  { id: 'p82', de: 'Gute Reise!', en: 'Have a good trip!', hi: 'अच्छी यात्रा!', hiPronunciation: 'गुटे राइज़े!', level: 'A1', topic: 'Wishes' },
  { id: 'p83', de: 'Gesundheit!', en: 'Bless you! (after sneeze)', hi: 'स्वस्थ रहें!', hiPronunciation: 'गेज़ुन्टहाइट!', level: 'A0', topic: 'Wishes' },
  { id: 'p84', de: 'Prost!', en: 'Cheers!', hi: 'चीयर्स!', hiPronunciation: 'प्रोस्ट!', level: 'A1', topic: 'Wishes' },
  { id: 'p85', de: 'Mahlzeit!', en: 'Enjoy your meal!', hi: 'भोजन का आनंद लें!', hiPronunciation: 'माल्ट्साइट!', level: 'A1', topic: 'Wishes' },

  // Technology
  { id: 'p86', de: 'Das WLAN-Passwort', en: 'The WiFi password', hi: 'वाईफाई पासवर्ड', hiPronunciation: 'दास वी-लान-पासवोर्त', level: 'A2', topic: 'Technology' },
  { id: 'p87', de: 'Mein Handy ist leer', en: 'My phone battery is dead', hi: 'मेरा फोन डिस्चार्ज हो गया', hiPronunciation: 'माइन हांडी इस्ट लेर', level: 'A2', topic: 'Technology' },
  { id: 'p88', de: 'Kann ich das WLAN nutzen?', en: 'Can I use the WiFi?', hi: 'क्या मैं वाईफाई इस्तेमाल कर सकता हूँ?', hiPronunciation: 'कान इख दास वी-लान नुत्सेन?', level: 'A2', topic: 'Technology' },

  // More social
  { id: 'p89', de: 'Wie war dein Wochenende?', en: 'How was your weekend?', hi: 'तुम्हारा वीकेंड कैसा था?', hiPronunciation: 'वी वार डाइन वोखेनएन्डे?', level: 'A2', topic: 'Social' },
  { id: 'p90', de: 'Was machst du heute Abend?', en: 'What are you doing tonight?', hi: 'तुम आज शाम को क्या कर रहे हो?', hiPronunciation: 'वास माख्स्त दू हउते आबेन्द?', level: 'A2', topic: 'Social' },
  { id: 'p91', de: 'Lass uns etwas trinken gehen', en: 'Let\'s go for a drink', hi: 'चलो कुछ पीने चलते हैं', hiPronunciation: 'लास उनस एतवास त्रिंकेन गेहेन', level: 'B1', topic: 'Social' },
  { id: 'p92', de: 'Ich lade dich ein', en: 'It\'s on me / I\'ll treat you', hi: 'मेरी तरफ़ से', hiPronunciation: 'इख लादे दिश आइन', level: 'B1', topic: 'Social' },
  { id: 'p93', de: 'Wir sehen uns', en: 'See you later', hi: 'फिर मिलते हैं', hiPronunciation: 'वीर ज़ेहेन उनस', level: 'A1', topic: 'Social' },
  { id: 'p94', de: 'Bis bald', en: 'See you soon', hi: 'जल्द मिलते हैं', hiPronunciation: 'बिस बाल्ट', level: 'A1', topic: 'Social' },
  { id: 'p95', de: 'Mach\'s gut', en: 'Take care', hi: 'अपना ख्याल रखना', hiPronunciation: 'माख्स गुट', level: 'A2', topic: 'Social' },

  // A0-A1: Numbers/Time basics
  { id: 'p96', de: 'Eins, zwei, drei', en: 'One, two, three', hi: 'एक, दो, तीन', hiPronunciation: 'आइन्स, त्स्वाइ, द्राई', level: 'A0', topic: 'Numbers' },
  { id: 'p97', de: 'Montag, Dienstag, Mittwoch', en: 'Monday, Tuesday, Wednesday', hi: 'सोमवार, मंगलवार, बुधवार', hiPronunciation: 'मोनताक, दीन्स्ताक, मिट्वोख', level: 'A0', topic: 'Time' },
  { id: 'p98', de: 'Januar, Februar, März', en: 'January, February, March', hi: 'जनवरी, फरवरी, मार्च', hiPronunciation: 'यानुअर, फेब्रुअर, मेअर्त्स', level: 'A0', topic: 'Time' },

  // More A2-B1
  { id: 'p99', de: 'Es tut mir leid', en: 'I am sorry', hi: 'मुझे खेद है', hiPronunciation: 'एस तुत मीअर लाइट', level: 'A1', topic: 'Apologies' },
  { id: 'p100', de: 'Keine Sorge', en: 'Don\'t worry', hi: 'चिंता मत करो', hiPronunciation: 'काइन ज़ोर्गे', level: 'A1', topic: 'Reassurance' },
  { id: 'p101', de: 'Alles Gute zum Geburtstag', en: 'Happy Birthday', hi: 'जन्मदिन मुबारक', hiPronunciation: 'अलेस गुटे त्सुम गेबुर्ट्सताक', level: 'A1', topic: 'Wishes' },
  { id: 'p102', de: 'Frohe Weihnachten', en: 'Merry Christmas', hi: 'मेरी क्रिसमस', hiPronunciation: 'फ्रोए वेनाख्तेन', level: 'A1', topic: 'Wishes' },
  { id: 'p103', de: 'Gutes neues Jahr', en: 'Happy New Year', hi: 'नया साल मुबारक', hiPronunciation: 'गुटेस नॉयएस यार', level: 'A1', topic: 'Wishes' },

  // Complaints/Problems
  { id: 'p104', de: 'Das funktioniert nicht', en: 'That doesn\'t work', hi: 'यह काम नहीं कर रहा', hiPronunciation: 'दास फ़ुन्क्शोनिर्ट निख्त', level: 'A2', topic: 'Problems' },
  { id: 'p105', de: 'Ich habe ein Problem', en: 'I have a problem', hi: 'मुझे एक समस्या है', hiPronunciation: 'इख हाबे आइन प्रोब्लेम', level: 'A2', topic: 'Problems' },
  { id: 'p106', de: 'Kannst du mir helfen?', en: 'Can you help me? (informal)', hi: 'क्या तुम मेरी मदद कर सकते हो?', hiPronunciation: 'कान्स्ट दू मीअर हेल्फेन?', level: 'A2', topic: 'Requests' },

  // Clarification
  { id: 'p107', de: 'Was heißt das auf Deutsch?', en: 'What is that in German?', hi: 'जर्मन में यह क्या है?', hiPronunciation: 'वास हाइस्ट दास औफ़ डॉयच?', level: 'A1', topic: 'Learning' },
  { id: 'p108', de: 'Wie schreibt man das?', en: 'How do you spell that?', hi: 'इसे कैसे लिखते हैं?', hiPronunciation: 'वी श्राइब्ट मान दास?', level: 'A1', topic: 'Learning' },
  { id: 'p109', de: 'Können Sie das buchstabieren?', en: 'Can you spell that?', hi: 'क्या आप इसे स्पेल कर सकते हैं?', hiPronunciation: 'कोएनन ज़ी दास बुख्स्ताबीरन?', level: 'A2', topic: 'Learning' },

  // Opinions/Preferences
  { id: 'p110', de: 'Was denkst du darüber?', en: 'What do you think about it?', hi: 'तुम इसके बारे में क्या सोचते हो?', hiPronunciation: 'वास डेंक्स्ट दू दारुएबर?', level: 'B1', topic: 'Opinions' },
  { id: 'p111', de: 'Ich finde das gut', en: 'I think that\'s good', hi: 'मुझे लगता है यह अच्छा है', hiPronunciation: 'इख फ़िंदे दास गुट', level: 'A2', topic: 'Opinions' },
  { id: 'p112', de: 'Das ist schade', en: 'That\'s a pity', hi: 'यह अफ़सोस की बात है', hiPronunciation: 'दास इस्ट शादे', level: 'A2', topic: 'Opinions' },

  // Making plans
  { id: 'p113', de: 'Hast du Zeit?', en: 'Do you have time?', hi: 'क्या तुम्हारे पास समय है?', hiPronunciation: 'हास्ट दू त्साइट?', level: 'A2', topic: 'Plans' },
  { id: 'p114', de: 'Wann passt es dir?', en: 'When does it suit you?', hi: 'तुम्हें कब ठीक लगता है?', hiPronunciation: 'वान पास्ट एस डीर?', level: 'B1', topic: 'Plans' },
  { id: 'p115', de: 'Treffen wir uns um...?', en: 'Shall we meet at...?', hi: 'क्या हम... बजे मिलें?', hiPronunciation: 'ट्रेफेन वीर उनस उम...?', level: 'B1', topic: 'Plans' },
  { id: 'p116', de: 'Ich muss leider absagen', en: 'I have to cancel unfortunately', hi: 'मुझे अफ़सोस के साथ रद्द करना पड़ेगा', hiPronunciation: 'इख मुस लीडर आबसागेन', level: 'B1', topic: 'Plans' },

  // Weather extended
  { id: 'p117', de: 'Es ist kalt', en: 'It is cold', hi: 'ठंड है', hiPronunciation: 'एस इस्ट काल्ट', level: 'A1', topic: 'Weather' },
  { id: 'p118', de: 'Es ist warm', en: 'It is warm', hi: 'गरमी है', hiPronunciation: 'एस इस्ट वार्म', level: 'A1', topic: 'Weather' },
  { id: 'p119', de: 'Es schneit', en: 'It is snowing', hi: 'बर्फ गिर रही है', hiPronunciation: 'एस श्नाइट', level: 'A2', topic: 'Weather' },
  { id: 'p120', de: 'Der Himmel ist bewölkt', en: 'The sky is cloudy', hi: 'आसमान बादलों से ढका है', hiPronunciation: 'डेर हिम्मल इस्ट बेवेल्क्ट', level: 'A2', topic: 'Weather' },
];

// Helper: get phrases by level
export function getPhrasesByLevel(level: 'A0' | 'A1' | 'A2' | 'B1'): Phrase[] {
  return PHRASES.filter(p => p.level === level);
}

// Helper: get phrases by topic
export function getPhrasesByTopic(topic: string): Phrase[] {
  return PHRASES.filter(p => p.topic === topic);
}

// Get all topics
export function getPhraseTopics(): string[] {
  const topics = new Set(PHRASES.map(p => p.topic));
  return Array.from(topics).sort();
}