// ============================================================
//  WILY · LES RÈGLES VÉRIFIENT CE QUE L'IA A COMPRIS (S5, 24.12.2026 ; ordre : « l'IA comprend d'abord, les règles vérifient »). PUR.
//  pruefen(frage, antwort, { jetzt }) → { art: "nimm", satz } | { art: "wahl", saetze } | { art: "fehlt", sinn } | { art: "unklar" }
//   · un nombre, un jour ou une semaine que la personne n'a pas dit : la phrase tombe (jamais inventé) ;
//   · une question ne devient pas un ordre, ni un ordre une question : Wily demande ;
//   · l'IA peu sûre : Wily demande.
//  Les noms sont déjà contrôlés par leurs jetons (kiVertrag.js), le droit et le « Ja » par Wily, qui relit la phrase.
// ============================================================
import { relativesDatum, datumAus, kwAus } from "../assistent/lesehilfe.js";
import { istAuftrag } from "../assistent/wissen/fragen/erkennen.js";

export const KI_SICHER = 60;
const WORT_ZAHL = { ein: 1, eine: 1, einen: 1, einem: 1, einer: 1, eins: 1, zwei: 2, zwo: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwölf: 12, dreizehn: 13, vierzehn: 14, fünfzehn: 15, sechzehn: 16, siebzehn: 17, achtzehn: 18, neunzehn: 19, zwanzig: 20, dreißig: 30, vierzig: 40, fünfzig: 50, hundert: 100, halb: 30, halbe: 30, halben: 30, viertel: 15, dreiviertel: 45 };
const ziffern = (t) => (String(t).replace(/⟦[A-Z]\d+⟧/g, " ").match(/\d+/g) || []).map(Number).filter((z) => z > 0);
/** Chaque nombre de la phrase vient de la question, en chiffres ou en lettres ; l'année courante ou la suivante peut s'ajouter, « 5 Uhr » peut devenir « 17 Uhr ». */
export function zahlenPassen(frage, satz, jetzt = null) {
  const da = new Set(ziffern(frage)); for (const w of String(frage).toLowerCase().split(/[^\p{L}]+/u)) if (Object.hasOwn(WORT_ZAHL, w)) da.add(WORT_ZAHL[w]);
  const j = new Date(jetzt || Date.now()).getFullYear(); for (const z of [...da]) { if (z < 12) da.add(z + 12); if (z >= 100 && z <= 2359 && String(z).length >= 3) { da.add(Math.floor(z / 100)); da.add(z % 100); } }
  if (/\b(halb|dreiviertel|viertel|kurz vor)\b/i.test(frage)) for (const z of [...da]) if (z >= 1 && z <= 24) da.add(z - 1 || 12);
  if (TAG_ALLEIN.test(frage)) { const m = new Date(jetzt || Date.now()).getMonth() + 1; da.add(m); da.add(m % 12 + 1); da.add((m + 10) % 12 + 1); }
  const w = /\b(mitte|anfang|ende)\b/i.test(frage);
  return ziffern(satz).every((z) => da.has(z) || z === j || z === j + 1 || w || (String(z).length > 3 && ziffern(String(frage).replace(/[.\s](?=\d{3}\b)/g, "")).includes(z)));
}
const TAG_ALLEIN = /\b(?:am|vom|zum|den|bis|ab)\s+(\d{1,2})\.(?!\s*(?:\d|\p{L}*(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)))/iu;
const tagVon = (t, jetzt) => { const d = datumAus(t); return d ? `${d.tag}.${d.monat || ""}` : relativesDatum(t, jetzt); };
/** Un ordre garde le jour dit, exactement ; une question ne reçoit pas un jour que personne n'a dit. */
export function tagPasst(frage, satz, jetzt = null) {
  const s = tagVon(satz, jetzt), f = tagVon(frage, jetzt), ks = kwAus(satz), kf = kwAus(frage); if (ks && ks !== kf) return false;
  const nur = TAG_ALLEIN.exec(frage); if (nur && s && !f) return s.startsWith(`${Number(nur[1])}.`);   // « am 21. » → « am 21.12.2026 » : le même jour
  if (!s) return !(f && istAuftrag(satz) && /\b(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|morgen|heute|gestern)\b/i.test(satz)); if (!f) return (!istAuftrag(satz) && s === relativesDatum("heute", jetzt)) || !/^\d+\./.test(s) && /\b(heut\w*|jetz\w*|grad\w*|nachher|abend|nacht|früh)\b/i.test(frage); return s === f;
}
/** Un mot qui porte le sens ne disparaît pas : « Nachtschichten » ne devient pas « Abweichungen », « ungenutzt » n'est pas « frei heute ». [dans la question, l'un de ceux-là dans la phrase] */
const KERN = [
  [/nachtschicht|nachtdienst/iu, /nacht/iu], [/\bzugriff|\brechte?\b|berechtigung/iu, /zugriff|recht|berechtig|darf|sehen|rolle/iu], [/passwor[td]|kennwort/iu, /passwor|kennwort|zugang|anmeld/iu],
  [/geleast|leasing/iu, /leas|gemietet|vertrag/iu], [/geburtstag/iu, /geburtstag|alt\b/iu], [/\bg\s?25\b/iu, /g\s?25|untersuchung|nachweis|schein/iu], [/kündig/iu, /kündig/iu], [/unfall/iu, /unfall|unfälle|ereignis/iu], [/pause/iu, /pause|ruhezeit/iu],
  [/spende|trinkgeld/iu, /spende|trinkgeld/iu], [/\b(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)\b/iu, /^(?!.*\b(?:heute|morgen|gestern|diese woche)\b)/iu],
];
export const kernBleibt = (frage, satz) => KERN.every(([f, s]) => !f.test(frage) || s.test(satz));
/** Un ordre garde tous les nombres dits (« 10 Std. nicht 8 », « 240 Euro ») ; sinon Wily demande au lieu de préparer autre chose. */
const zahlenBleiben = (frage, satz) => { const da = ziffern(satz); return !istAuftrag(satz) || ziffern(frage).every((z) => da.includes(z) || (z < 32 && da.some((x) => x === z + 12))); };
/** « Notiere bei Elif, dass … » : une note dans le dossier, jamais une nouvelle à Elif. */
const NOTIZ = /\b(?:notier\w*|vermerk\w*|notiz|schreib\w* auf|trag\w*\b.*\bein)\b/iu, SCHREIBT = /^(?:schreib|sag|schick|frag|erinnere)/iu;
const mitFrage = (s) => /\?\s*$/.test(s);
const fragtNur = (q) => mitFrage(String(q).trim());
const gutfuer = (frage, jetzt) => (s) => kernBleibt(frage, s) && !(NOTIZ.test(frage) && SCHREIBT.test(s)) && zahlenPassen(frage, s, jetzt) && tagPasst(frage, s, jetzt);
export function pruefen(frage, a, { jetzt = null } = {}) {
  if (!a) return { art: "unklar" }; const gut = gutfuer(frage, jetzt);
  if (a.art === "fehlt" && /^(?:schreib|sag|schick|frag|erinnere)\w*\s+(?:⟦[PB]\d+⟧|allen?\b|d(?:er|em|en)\s|die\s+(?!\p{L}*(?:liste|datei|abrechnung|rechnung|adresse|tabelle)))/iu.test(a.sinn) && !/\b(?:excel|pdf|datei)\b/i.test(a.sinn) && gut(a.sinn) && !fragtNur(frage)) return { art: "nimm", satz: a.sinn };   // une nouvelle à écrire : Wily sait toujours la préparer
  const weg = (s) => !kernBleibt(frage, s) || (NOTIZ.test(frage) && SCHREIBT.test(s));   // compris à moitié : Wily répète la phrase de la personne et dit qu'il ne sait pas encore
  if ((a.art === "fehlt" && weg(a.sinn)) || (a.art === "umschreibung" && weg(a.satz))) return { art: "fehlt", sinn: String(frage).trim() };
  if (a.art === "fehlt") return gut(a.sinn) ? { art: "fehlt", sinn: a.sinn } : { art: "unklar" };
  if (a.art === "auswahl") { const l = a.saetze.filter(gut); return l.length ? { art: "wahl", saetze: l } : { art: "unklar" }; }
  if (a.art !== "umschreibung" || !gut(a.satz)) return { art: "unklar" };
  const ordre = istAuftrag(a.satz), wollte = istAuftrag(frage), fragt = mitFrage(String(frage).trim());
  if ((ordre && fragt && !/^(kannst|könntest|würdest|magst)\b/i.test(frage)) || (wollte && mitFrage(a.satz) && !/^(zeig|sag|nenn|such|erklär|prüf|schau|guck|gib mir)/i.test(frage)) || (a.sicher != null && a.sicher < KI_SICHER) || !zahlenBleiben(frage, a.satz)) return { art: "wahl", saetze: [a.satz] };
  return { art: "nimm", satz: a.satz };
}
