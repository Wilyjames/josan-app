// « Frag Wily » · CE QUE L'HABIT LIT DANS UNE PHRASE DÉJÀ ÉCRITE — pur, sans DOM : l'icône d'un fait, le mot d'état d'un ordre, le rôle d'une ligne.
//  Rien n'est compris ni changé ici : le texte d'AssistentFrage reste entier, l'habit choisit seulement où et en quelle taille il se pose.

const txt = (v) => (v == null ? "" : String(v)).replace(/\s+/g, " ").trim();

const ZEICHEN = [
  ["auto", /fahrgemeinschaft|mitfahr|einstieg|\bfahr(?:t|er|erin|zeug)\b|\bauto\b|kennzeichen/i],
  ["uhr", /^(?:um |ab |von )?\d{1,2}[:.]\d{2}\b/i],
  ["ort", /treffpunkt|einsatzort|adresse|^(?:baustelle|ort|wo)\b/i],
  ["tag", /^(?:mo|di|mi|do|fr|sa|so)\.?,? |^(?:mon|diens|donners|frei|sams|sonn)tag|^mittwoch|^\d{1,2}\.\s?\d{1,2}\.|urlaub|feiertag|\bfrei\b/i],
  ["uhr", /\buhr\b|stunden|pause|arbeitszeit|schicht/i],
  ["papier", /nachweis|bescheinigung|ausweis|unterlage|dokument|vertrag|befähigung|lehrgang|unterweisung|untersuchung/i],
  ["person", /kolleg|\bteam\b|sakra|ansprechpartner|einsatzleiter/i],
  ["person", /\b[Mm]it \p{Lu}\p{Ll}+ \p{Lu}/u],   // « Mit Alba Testmann » ; « mit anderen Worten » n'est personne
];
/** L'icône d'une ligne de fait ; « punkt » quand rien ne la nomme. */
export const zeichenFuer = (satz) => { const t = txt(satz), z = ZEICHEN.find(([, r]) => r.test(t)); return z ? z[0] : "punkt"; };

/** Le mot d'état de la carte d'un ordre : « Entwurf — wartet auf dein Ja » → « Wartet auf dein Ja » (le point d'or le dit déjà : c'est un brouillon). */
export const standWort = (t) => { const s = txt(t).replace(/^Entwurf\s*[—–-]\s*/i, ""); return s.charAt(0).toUpperCase() + s.slice(1); };
/** Où en est l'ordre : « wartet » (le point est en or), « fertig » (déjà fait, rien à décider), « da » pour le reste. Qui parle peu l'allemand lit « Drück auf „Ja“ » (leicht1224.js). */
export const zustandFuer = (t) => (/(?:wartet auf dein Ja|Drück auf „Ja“\.?)$/i.test(txt(t)) ? "wartet" : /^(?:Schon erledigt|Gerade nichts zu tun)/i.test(txt(t)) ? "fertig" : "da");
/** Un mot d'état long (« Schon erledigt, nichts mehr zu tun », « Noch nicht gesendet. Drück auf „Ja“. ») prend la ligne entière. */
export const standBreit = (t) => standWort(t).length > 24;
/** La dernière étape de presque chaque ordre, la trace : elle a vraiment lieu, elle reste donc dite, mais dans les mots que l'app a déjà pour elle (leicht1224.js) — le
 *  Mitarbeiter ne connaît pas de « Verlauf ». Toute autre étape : null, elle se lit telle quelle. */
export const schrittWort = (t) => (/^Den Vorgang im Verlauf eintragen\.?$/.test(txt(t)) ? "Das wird gespeichert" : null);

/** Combien de lettres a le plus long mot d'une phrase ? */
const laengstes = (satz) => Math.max(0, ...txt(satz).split(/[\s/–—-]+/).map((m) => m.replace(/^\P{L}+|\P{L}+$/gu, "").length));
/** Le plus long mot d'une phrase, en deux pas (null : tout tient) : « Krankenversicherungsnummer » est plus large que la carte d'un téléphone de 360 px à la grande taille. */
export const wortWeit = (satz) => { const n = laengstes(satz); return n > 28 ? "2" : n > 21 ? "1" : null; };
/** « Fahrt: Mit Alba Testmann » : la valeur a-t-elle sa colonne, comme sur le dessin ? Oui si le mot gris est court, si chaque mot de la valeur y tient entier et si elle tient en quatre lignes environ.
 *  `platz` : la largeur de cette colonne, en tailles de lettre ; sans mesure, celle d'un téléphone de 360 px (seize lettres, « Sicherungsposten »). */
export const spalteGeht = (wort, wert, platz = 9.1) => { const w = txt(wort); return !!w && w.length <= 12 && laengstes(wert) * .56 <= platz && txt(wert).length * .52 <= platz * 4; };

const WORT = /^(?:Deine Frage|Frage|Nachricht|Deine Nachricht|Text|Mitteilung|Anliegen|Dein Anliegen|Aufgabe)$/i;
const AN = /^(?:Kommt an|Geht an|An|Empfänger)(?: \(\d+\))?$/i;
/** Le rôle d'une ligne de la carte : « wort » (ce qui partira : c'est le titre), « an » (à qui), sinon rien. */
export const zeilenRolle = (dt) => { const t = txt(dt).replace(/:$/, ""); return WORT.test(t) ? "wort" : AN.test(t) ? "an" : ""; };
