// 24.12.2026 (ordre du Chef, 16:21) — L'ASSISTANT S'APPELLE WILY. Josan, l'entreprise et l'app, reste Josan.
// Une seule règle, lue par l'outil qui a fait le changement (umbenennen.mjs) et par l'essai qui la garde (src/__tests__/wily-1224).
// `wily(texte, fichier)` : le texte avec le nom de l'assistant ; un « Josan » de l'entreprise ou de l'app ne bouge pas.

/** Des fichiers entiers où « Josan » est l'app, l'entreprise, une donnée écrite ou un commentaire de style. */
export const DATEI_BLEIBT = [
  /^src\/AuthGate\.jsx$/, /^src\/styles(\.js$|\/)/, /(^|\/)stil[^/]*\.js$/, /[Ss]til\.js$/, /[Tt]elefon\.js$/,
  /^src\/lib\/dispo\/wocheErsetzenPlan\.js$/, /^src\/lib\/export\//, /^src\/lib\/smart\/quellenWorte\.js$/, /^src\/modules\/dokumentation\/logic\.js$/,
  /BaustelleEigentum\.jsx$/, /^src\/modules\/einsatzsteuerung\/zusatz\.js$/, /TeamPushHinweis\.jsx$/, /MaPlan\.jsx$/, /teamPush\.js$/,
  /^src\/modules\/notifications\/ereignisse\.js$/, /kommRubriken\.js$/, /StatistikBereich\.jsx$/, /josanFormular\.js$/,
  // le texte légal Art. 13 DSGVO (Textfassung 5, validée et confirmée par les gens) : un mot changé demande une nouvelle Textfassung, au Chef de le dire
  /^src\/modules\/tagesbericht\/konstanten\.js$/,
];
/** L'entreprise ou l'app, reconnue à ses mots voisins. `#` = la place de « Josan ». */
const FIRMA = [
  /@#/, /#\.(?:DE|de|com|app)/,
  /#[- ](Bahnbetrieb|GmbH|Cockpit|Crew|Team|Test|Formular|Maßnahme|Netz|Export|Bestand|Datenbestand|Backup|Baukasten|Kommunikation|Mitarbeiter|Rechnung)/,
  /#-App(?!-Hülle)/, /[Ww]illkommen bei #/, /nicht (von|bei) „?#/, /Auftrag #["'`]?$/, /, nicht #/, /ob # oder eine Fremdfirma/, /\(# \/ Fremdfirma/, /mit „#“ gefüllt/, /InfraGO \/ #/,
  /Eingang bei #/, /Nutzen für #/, /was die V2 # bringt/, /Gesundheit von # selbst/, /Apps › #/, /# folgen/, /# speichert keine Aufnahme/, /# und Bezad/, /#\.invalid/, /von # per E-Mail/, /# stellt eine Verbesserung/,
];
const GRENZE = "A-Za-zÄÖÜäöüß0-9_";
const NAME = new RegExp(`(^|[^${GRENZE}/])Josan(s?)(?![${GRENZE}])`, "g");
/** « der Josan-Assistent », « im Josan-Assistenten » … : un prénom n'a pas d'article. */
const LANG = [
  [/\b(?:[Dd]en|[Dd]er|[Dd]em) Josan[- ]Assistent(?:en)?(?![a-zäöüß])/g, "Josan"], [/\bdes Josan[- ]Assistenten(?![a-zäöüß])/g, "von Josan"], [/\bim Josan[- ]Assistenten?(?![a-zäöüß])/g, "bei Josan"],
  [/\bJosan[- ]Assist[ae]nt(?:en)?(?![a-zäöüß])/g, "Josan"],
];
const firma = (t, i) => { const um = `${t.slice(Math.max(0, i - 60), i)}#${t.slice(i + 5, i + 60)}`, p = Math.min(60, i); return FIRMA.some((r) => { const g = new RegExp(r.source, "g"); for (const m of um.matchAll(g)) if (m.index <= p && m.index + m[0].length > p) return true; return false; }); };

export function wily(text, datei = "") {
  if (typeof text !== "string" || !text.includes("Josan") || DATEI_BLEIBT.some((r) => r.test(String(datei).replace(/\\/g, "/")))) return text;
  const t = LANG.reduce((x, [r, neu]) => x.replace(r, neu), text);
  return t.replace(NAME, (ganz, vor, genitiv, ort) => (firma(t, ort + vor.length) ? ganz : `${vor}Wily${genitiv}`));
}
