// Valeurs fixes pour la durée de vie de la page : calculées une fois
const userAgent = window.navigator.userAgent.toLowerCase();
const isIOS = /iphone|ipad|ipod/.test(userAgent);
const isAndroid = /android/.test(userAgent);
const isStandalone = 'standalone' in window.navigator && !!window.navigator.standalone;

export const useInstallPrompt = () => ({
  isIOS,
  isAndroid,
  isStandalone,
  isPromptable: (isIOS || isAndroid) && !isStandalone,
});
