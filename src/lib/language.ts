import { Language } from 'src/config/wording';

/** Langue par défaut : français si le navigateur l'est, anglais sinon. */
export const browserLanguage = (lang: string = navigator.language): Language =>
  lang.toLowerCase().startsWith('fr') ? 'fr' : 'en';
