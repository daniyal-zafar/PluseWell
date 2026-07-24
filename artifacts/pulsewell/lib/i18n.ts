import type { LocaleCode } from '@/context/PulseWellContext';

export interface LocaleOption {
  code: LocaleCode;
  label: string;
  nativeLabel: string;
  direction: 'ltr' | 'rtl';
}

export const localeOptions: LocaleOption[] = [
  { code: 'en', label: 'English', nativeLabel: 'English', direction: 'ltr' },
  { code: 'es', label: 'Spanish', nativeLabel: 'Español', direction: 'ltr' },
  { code: 'pt', label: 'Portuguese', nativeLabel: 'Português', direction: 'ltr' },
  { code: 'fr', label: 'French', nativeLabel: 'Français', direction: 'ltr' },
  { code: 'de', label: 'German', nativeLabel: 'Deutsch', direction: 'ltr' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी', direction: 'ltr' },
  { code: 'ar', label: 'Arabic', nativeLabel: 'العربية', direction: 'rtl' },
  { code: 'ja', label: 'Japanese', nativeLabel: '日本語', direction: 'ltr' },
  { code: 'ko', label: 'Korean', nativeLabel: '한국어', direction: 'ltr' },
  { code: 'zh', label: 'Chinese', nativeLabel: '中文', direction: 'ltr' },
  { code: 'it', label: 'Italian', nativeLabel: 'Italiano', direction: 'ltr' },
  { code: 'nl', label: 'Dutch', nativeLabel: 'Nederlands', direction: 'ltr' },
  { code: 'tr', label: 'Turkish', nativeLabel: 'Türkçe', direction: 'ltr' },
  { code: 'id', label: 'Indonesian', nativeLabel: 'Bahasa Indonesia', direction: 'ltr' },
  { code: 'sw', label: 'Swahili', nativeLabel: 'Kiswahili', direction: 'ltr' },
];

type TranslationKey =
  | 'welcomeTitle'
  | 'welcomeBody'
  | 'chooseLanguage'
  | 'languageBody'
  | 'profileTitle'
  | 'profileBody'
  | 'nameLabel'
  | 'namePlaceholder'
  | 'continue'
  | 'getStarted'
  | 'medicalNotice'
  | 'medicalBody';

const translations: Partial<Record<LocaleCode, Partial<Record<TranslationKey, string>>>> = {
  en: {
    welcomeTitle: 'A calmer way to understand your readings.',
    welcomeBody: 'PulseWell keeps your blood pressure journey clear, private, and grounded in your own data.',
    chooseLanguage: 'Choose your language',
    languageBody: 'You can change this anytime from Profile & settings.',
    profileTitle: 'Make PulseWell yours',
    profileBody: 'A name helps us make your daily check-ins feel personal.',
    nameLabel: 'FIRST NAME OR NICKNAME',
    namePlaceholder: 'How should we greet you?',
    continue: 'Continue',
    getStarted: 'Get started',
    medicalNotice: 'A note about health information',
    medicalBody: 'PulseWell is educational and does not diagnose, prescribe, or replace professional medical care.',
  },
  es: {
    welcomeTitle: 'Una forma más tranquila de entender tus mediciones.',
    welcomeBody: 'PulseWell mantiene tu recorrido de presión arterial claro, privado y basado en tus propios datos.',
    chooseLanguage: 'Elige tu idioma',
    languageBody: 'Puedes cambiarlo cuando quieras desde Perfil y ajustes.',
    profileTitle: 'Haz PulseWell tuyo',
    profileBody: 'Un nombre nos ayuda a personalizar tus recordatorios diarios.',
    nameLabel: 'NOMBRE O APODO',
    namePlaceholder: '¿Cómo te saludamos?',
    continue: 'Continuar',
    getStarted: 'Empezar',
    medicalNotice: 'Una nota sobre la información de salud',
    medicalBody: 'PulseWell es educativo y no diagnostica, receta ni sustituye la atención médica profesional.',
  },
  pt: {
    welcomeTitle: 'Uma forma mais tranquila de entender suas medições.',
    welcomeBody: 'O PulseWell mantém sua jornada de pressão clara, privada e baseada nos seus próprios dados.',
    chooseLanguage: 'Escolha seu idioma',
    languageBody: 'Você pode alterar isso a qualquer momento em Perfil e configurações.',
    profileTitle: 'Personalize o PulseWell',
    profileBody: 'Um nome ajuda a tornar seus acompanhamentos mais pessoais.',
    nameLabel: 'NOME OU APELIDO',
    namePlaceholder: 'Como devemos cumprimentar você?',
    continue: 'Continuar',
    getStarted: 'Começar',
  },
  fr: {
    welcomeTitle: 'Une façon plus sereine de comprendre vos mesures.',
    welcomeBody: 'PulseWell rend votre suivi clair, privé et basé sur vos propres données.',
    chooseLanguage: 'Choisissez votre langue',
    languageBody: 'Vous pouvez la modifier à tout moment dans Profil et réglages.',
    profileTitle: 'Personnalisez PulseWell',
    profileBody: 'Un prénom rend vos suivis quotidiens plus personnels.',
    nameLabel: 'PRÉNOM OU SURNOM',
    namePlaceholder: 'Comment devons-nous vous appeler ?',
    continue: 'Continuer',
    getStarted: 'Commencer',
  },
  de: {
    welcomeTitle: 'Eine ruhigere Art, Ihre Messwerte zu verstehen.',
    welcomeBody: 'PulseWell hält Ihren Blutdruckweg klar, privat und auf Ihre eigenen Daten gestützt.',
    chooseLanguage: 'Sprache auswählen',
    languageBody: 'Sie können dies jederzeit unter Profil & Einstellungen ändern.',
    profileTitle: 'PulseWell personalisieren',
    profileBody: 'Ein Name macht tägliche Check-ins persönlicher.',
    nameLabel: 'VORNAME ODER SPITZNAME',
    namePlaceholder: 'Wie sollen wir Sie begrüßen?',
    continue: 'Weiter',
    getStarted: 'Loslegen',
  },
  hi: {
    welcomeTitle: 'अपनी रीडिंग समझने का एक शांत तरीका।',
    welcomeBody: 'PulseWell आपके रक्तचाप सफर को स्पष्ट, निजी और आपके डेटा पर आधारित रखता है।',
    chooseLanguage: 'भाषा चुनें',
    languageBody: 'आप इसे प्रोफ़ाइल और सेटिंग्स से कभी भी बदल सकते हैं।',
    profileTitle: 'PulseWell को अपना बनाएं',
    profileBody: 'नाम आपके दैनिक चेक-इन को व्यक्तिगत बनाता है।',
    nameLabel: 'नाम या उपनाम',
    namePlaceholder: 'हम आपको कैसे बुलाएं?',
    continue: 'जारी रखें',
    getStarted: 'शुरू करें',
  },
  ar: {
    welcomeTitle: 'طريقة أكثر هدوءًا لفهم قراءاتك.',
    welcomeBody: 'يحافظ PulseWell على رحلة ضغط الدم واضحة وخاصة ومبنية على بياناتك.',
    chooseLanguage: 'اختر لغتك',
    languageBody: 'يمكنك تغيير ذلك في أي وقت من الملف الشخصي والإعدادات.',
    profileTitle: 'اجعل PulseWell مناسبًا لك',
    profileBody: 'يساعدنا الاسم على جعل المتابعة اليومية شخصية.',
    nameLabel: 'الاسم أو اللقب',
    namePlaceholder: 'كيف نناديك؟',
    continue: 'متابعة',
    getStarted: 'ابدأ الآن',
  },
};

export function translate(locale: LocaleCode, key: TranslationKey): string {
  return translations[locale]?.[key] ?? translations.en?.[key] ?? key;
}

export function localeDirection(locale: LocaleCode): 'ltr' | 'rtl' {
  return localeOptions.find((option) => option.code === locale)?.direction ?? 'ltr';
}