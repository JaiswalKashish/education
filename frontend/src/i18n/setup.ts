import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: { translation: { login: 'Login', complaints: 'Complaints', schemes: 'Schemes', projects: 'Projects', funds: 'Funds' } },
  ta: { translation: { login: 'உள்நுழை', complaints: 'புகார்கள்', schemes: 'திட்டங்கள்', projects: 'அளவமைப்பு', funds: 'நிதிகள்' } },
  hi: { translation: { login: 'लॉगिन', complaints: 'शिकायतें', schemes: 'योजनाएँ', projects: 'परियोजनाएँ', funds: 'निधि' } }
};

i18n.use(initReactI18next).init({ resources, lng: 'en', fallbackLng: 'en', interpolation: { escapeValue: false } });
export default i18n;
