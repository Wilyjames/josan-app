// ZWILLING NEU — les mots courts d'une ligne (Chef, 23.12., 19:40) : titre, jour, bouton. PUR. Le texte entier reste dans la feuille ouverte et dans le nom du bouton pour la lecture d'écran.
const s = (x) => String(x ?? "").trim();
/** « Leistungsnachweis öffnen » → « Öffnen ». Seulement ces verbes-là se comprennent seuls ; un autre geste court reste entier, un très long ne garde que son verbe. */
const ALLEIN = /(?:^|\s)(öffnen|besetzen|prüfen|buchen|wählen|ansehen|lesen|zuordnen|eintragen|beantragen|bestätigen|freigeben|nachfassen|unterschreiben|erledigen|schicken|hinterlegen|bearbeiten|entscheiden|klären|nachholen|einholen|anfordern|bewerten|nachbestellen)$/i, LANG = 24;
const FEST = Object.freeze({ "Status der Aufgabe setzen": "Status setzen" });
export const kurzGeste = (g) => { const w = s(g), m = ALLEIN.exec(w) || (w.length > LANG ? /(?:^|\s)([a-zäöüß]+en)$/.exec(w) : null); return FEST[w] || (m ? m[1].charAt(0).toUpperCase() + m[1].slice(1) : w); };
/** « Sa 26.12.2026, 06:00 Uhr » → « Sa 26.12. » ; sans jour : la Frist de la carte. */
export function kurzTag(e) {
  const ohneJahr = (x) => s(x).split(",")[0].replace(/(\d\d\.\d\d\.)\d{4}/g, "$1");
  if (s(e.wann)) return ohneJahr(e.wann);
  return s(e.bis) ? `${e.vorbei || (e.seit && e.seit === e.tag) ? "seit" : "bis"} ${ohneJahr(e.bis)}` : "";
}
/** « Testdorf BÜ: ein Sicherungsposten fehlt » : sans l'article, le jour tient encore dans la ligne. */
export const kurzTitel = (e) => s(e.kurz) || s(e.was).replace(/^Eine? (?=[A-ZÄÖÜ])/, "").replace(/: ein(?:e|en|er)? (?=[A-ZÄÖÜ])/, ": ");
/** Le lieu, sauf si le titre le dit déjà. */
export const ortVon = (e) => (e.wo && !s(e.was).includes(e.wo) ? e.wo : null);
