// « WILY DAMIT BEAUFTRAGEN » — DER WEG VOM CHAT ZUM FENSTER « WILY » (Lade.jsx). Nur im Speicher ; das Fenster meldet sich, solange es da ist (JosanTiroir.jsx) : ohne Fenster (Profil ohne Wily) gibt es den Eintrag im Chat nicht.
import { ausChatAn } from "./schalter.js"; import { ichStattDu, duStattName, ohneFahrer } from "./satz.js";
let frage = null, nr = 0, da = 0; const hoerer = new Set(), ruf = () => { for (const f of [...hoerer]) f(); };
export const chatFrage = () => frage;
export const chatFrageAbo = (f) => { hoerer.add(f); return () => { hoerer.delete(f); }; };
/** Das Fenster gibt es, und es hat ein Feld ; rend le geste qui dit qu'il n'est plus là. */
export function chatFensterMelden() { let hier = true; da += 1; return () => { if (!hier) return; hier = false; da -= 1; if (!da) chatFrageWeg(); }; }
export const chatFensterDa = () => da > 0 && ausChatAn();
/** @param q { text, von, am, mein, vorher, chat: Name des Chats, senden: async (text) => boolean | null (hier darf man nicht schreiben), warumNicht: ein Satz dafür, an: wer es bekommt (empfaenger.js) } */
export function chatFrageStellen(q) { if (!chatFensterDa() || !q || !String(q.text || "").trim()) return false; frage = { ...q, um: Date.now(), t: (nr += 1) }; ruf(); return true; }
export function chatFrageWeg() { if (!frage) return; frage = null; ruf(); }

/** Welche Nachricht das kann : eine empfangene, mit Text ; kein Ton, keine Umfrage, kein Termin, nichts Zurückgezogenes. */
export const kannWily = (m, mein) => chatFensterDa() && lesbar(m, mein);
/** Dasselbe ohne die Frage nach dem Fenster (App der Mitarbeiter : dort ist es der Chat « Frag Wily »). */
export const lesbar = (m, mein) => !mein && !!m && !m.zurueckgezogen && !m.poll && !m.event && m.art !== "audio" && String(m.text || m.titel || "").trim().length > 2;

/** Eine von Hand angelegte Gruppe : liest jemand mit, der nicht im Büro ist? Der Server sagt die Rolle der Mitglieder nicht ; wer nicht in der Gruppe der Disposition steht (dispo_gruppe_lesen), zählt als Mitarbeiter, und ohne Mitgliederliste auch. */
export function nurBuero(mitglieder, buero) {
  const id = (x) => String(x || "").toLowerCase(), da = new Set((buero || []).flatMap((k) => (k ? [id(k.id), id(k.kontoId)] : [])).filter(Boolean)), m = Array.isArray(mitglieder) ? mitglieder : [];
  return m.length > 0 && m.every((x) => x && (x.ich === true || da.has(id(x.id))));
}

const ZEILEN = 4;
const GEHEIM = /lohn|gehalt|€|\beuro\b|stundensatz|vorschuss|pfändung|krank|attest|\bau\b|diagnos|arzt|schwanger|abmahn|kündig/iu;
/** Lesen Mitarbeiter mit (`q.mitarbeiter` : der Name des einen, "" bei allen), bleibt draußen, was eine andere Person nennt. Ohne die Namen der Personen ist nichts sicher. */
function fremde(q) {
  if (typeof q.mitarbeiter !== "string") return () => false; const p = Array.isArray(q.personen) ? q.personen : []; if (!p.length) return () => true;
  const teile = (n) => String(n).split(/\s+/u).filter((x) => x.length > 2).map((x) => x.toLowerCase()), selbst = new Set(teile(q.mitarbeiter)), andere = new Set(p.flatMap(teile).filter((x) => !selbst.has(x)));
  return (t) => (String(t).toLowerCase().match(/[\p{L}-]+/gu) || []).some((x) => andere.has(x));
}
/** Wily hat etwas nicht lesen können (wissen/vertrag.js nichtGemessen) : das ist keine Antwort für einen Kollegen. */
const UNGELESEN = /: noch nicht gelesen\.|noch nicht geladen|nicht gemessen|auf diesem Gerät noch nicht|frage gleich noch einmal|^Das habe ich nicht (?:sicher )?verstanden|^Da bin ich nicht sicher|: nicht freigegeben\.|für dein Profil nicht freigegeben|gibt es in deiner App nicht[,.]|steht nicht in deiner App|^Diese Antwort sagt nichts zu|kann ich das nicht sagen|steht nicht in der App|Schwarze Brett steht|^Das habe ich als Auftrag verstanden|ist nicht eingetragen\.$/iu;
/** Was Wily nur dir sagt : seine Rückfrage, und was er nicht nennt. Kein Kollege braucht das. */
const NUR_WILY = /\?$|nenne ich nicht\.?$|^Tippe an|^Fragen zur Unterkunft|^Die Unterkunft teilt|^Gerechnet aus dem Wochenplan\b|^Gezählt sind |^Gelesen: |^Telefonnummern von Kunden |^Wenn niemand etwas tut|^Nächster Schritt|^Dran: /u, WO_STEHT = /\s*Urlaub und Krankmeldung stehen unter Abwesenheiten\./u;   // ein Wegweiser im Büro, keine Gesundheit
/** Eine Zeile, die nur die Wörter und Zahlen des ersten Satzes wiederholt (« Absperrgitter: 10 Stück »), sagt nichts Neues. */
const woerterVon = (t) => String(t).toLowerCase().match(/[\p{L}\d][\p{L}\d.:]*[\p{L}\d]|[\p{L}\d]/gu) || [];
const schonGesagt = (x, kopf) => { if (kopf.includes(x)) return true; const da = new Set(woerterVon(kopf)); return woerterVon(x.replace(/,? zuletzt für [\d.]+$/u, "")).every((w) => da.has(w)); };
/**
 * Was in den Chat gehen könnte. Ein ausgeführter Auftrag : dass er erledigt ist, und zu welcher Nachricht, mehr nicht ; was die Karte noch weiß, bleibt bei dir. Eine Frage : Wilys Antwort, der erste Satz und die ersten Zeilen darunter ; was fehlt, wird gezählt.
 * null : noch nichts zu sagen. { geheim: true } : Lohn, Gesundheit und Personalsachen schreibt Wily nie in einen Chat. { fremd: true } : es geht um andere, und ein Mitarbeiter liest mit.
 */
export function ergebnisText(q, letzte, planZurueck = 0) {
  if (!q || !letzte) return null; const kurz = String(q.text).replace(/\s+/gu, " ").trim(), zitat = kurz.length > 90 ? `${kurz.slice(0, 88).replace(/\s+\S*$/u, "")} …` : kurz;
  if (letzte.befehl) { if (letzte.stand !== "getan" || letzte.nurAuf || (planZurueck > (q.um || 0) && /^Im Plan/u.test(letzte.titel || ""))) return null;   // im Plan wieder zurückgenommen : nichts ist erledigt
    return GEHEIM.test(`${letzte.titel || ""} ${kurz}`) ? { geheim: true } : { text: q.sagt || `Erledigt: „${zitat}“` }; }   // `sagt` : was die Person gewählt hat, in ihren Worten
  if (letzte.art !== "antwort" || !letzte.text || /\?$/u.test(letzte.text)) return null; 
  const alle = (Array.isArray(letzte.weitere) ? letzte.weitere : []).map((x) => String(x).replace(WO_STEHT, "")).filter((x) => x && !NUR_WILY.test(x) && !schonGesagt(x, letzte.text) && !(/, [^,]+$/u.test(x) && /\d{2}:\d{2}/u.test(x) && letzte.text.includes(x.replace(/, [^,]+$/u, "")))); if ([letzte.text, ...alle].some((x) => UNGELESEN.test(x))) return null; if (GEHEIM.test([letzte.text, ...alle, kurz].join(" "))) return { geheim: true };
  // « Ende um 15:00 Uhr (Enno, Alba) » : die Uhrzeit geht hinaus, die Namen nicht
  const fremd = fremde(q), kopf = (q.mitarbeiter ? ohneFahrer(letzte.text, q.mitarbeiter, q.personen) : letzte.text).replace(/ \(([^()]*)\)/gu, (g, in_) => (fremd(in_) && !/\d/u.test(in_) ? "" : g)); if (fremd(kopf)) return { fremd: true };
  const w = alle.filter((x) => !fremd(x)); if (alle.length && !w.length && !/^(?:Ja|Nein)\b/u.test(kopf)) return { fremd: true };   // « Ja. 3 Schichten » ist die Antwort ; auf « Wer kommt? » wäre die Zahl allein keine
  const zeigt = w.slice(0, w.length === ZEILEN + 1 ? w.length : ZEILEN), rest = w.length - zeigt.length;
  const text = [kopf, ...zeigt].map((x) => (q.mitarbeiter ? duStattName(x, q.mitarbeiter) : x)).concat( rest ? [`… und ${rest} weitere Zeilen`] : []).join("\n"), mein = q.ich ? ichStattDu(text) : text; return mein ? { text: mein } : null;   // `ich` : unter dem eigenen Namen, also « ich », nicht Wilys « du »
}
