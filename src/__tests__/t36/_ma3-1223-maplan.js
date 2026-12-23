// MA-3 (23.12.2026) : Plan, « Push aufs Handy » — le refus dit sa cause en mots simples (pushGrundText), plus jamais « (kein_schluessel) ».
// Paires exactes { neu, alt } ; la fixture maplan-e1.json n'est pas régénérée.
export const MA3_MAPLAN_TEXT = Object.freeze([
  { neu: " import { pushGrundText } from \"../ma-profil/profilTexte1223.js\";", alt: "", anzahl: 1 },
  { neu: "toast(tt(\"Push nicht erreichbar — bitte erneut einschalten.\"),\"warn\")", alt: "toast(tt(\"Push nicht erreichbar\")+(r&&r.grund?\" (\"+r.grund+\")\":\"\")+\" — \"+tt(\"bitte erneut einschalten.\"),\"warn\")", anzahl: 1 },
  { neu: "toast(tt(pushGrundText(r.grund)),\"warn\");}", alt: "toast(tt(r.grund===\"verweigert\"?\"Vom Browser blockiert — bitte Benachrichtigungen in den Browser-Einstellungen erlauben.\":\"Aktivierung fehlgeschlagen\")+(r.grund&&r.grund!==\"verweigert\"?\" (\"+r.grund+\")\":\"\"),\"warn\");}", anzahl: 1 },
]);
