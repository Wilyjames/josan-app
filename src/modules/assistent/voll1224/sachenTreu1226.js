// WILY · KEINE GENANNTE SACHE GEHT VERLOREN (Z1, 26.12.2026) — Fahrzeug, Tag, Person und Betrag kommen auf der Karte an, auch wenn ein anderer Leser den Satz zuletzt schrieb.
// « Unfall Bus 5: Versicherung informieren » wurde « Bereite die Meldung an die Versicherung vor », und die Karte fragte nach dem Fahrzeug, das gesagt war ; « Darios Tankung vom 22. » suchte den 22.01. statt des 22.12.
// Der Leser der Sachen (ressourcenWort1225.js) hatte beides richtig. Sein Satz gilt, wenn er dieselbe Karte öffnet, mehr Gesagtes trägt und nichts weglässt. PUR.
import { txt } from "../handelnBueroHilfe.js"; import { sachen } from "./fuhrWort1225.js";
/** Nur diese Karten : Fuhrpark, Kraftstoff, Material. */
const KARTE = /^(?:g:)?(?:f[zmn]_|k[befg]_|rr_|vs_|m[mt]_|tank|fahrzeug$|rueckgabe$)/u;
/** Ein Beleg, ein Bußgeld, ein Schaden liegt hinter uns : ein kommender Tag darauf ist nie der gemeinte. */
const VORBEI = /^(?:g:)?(?:k[be]_|rr_beleg|tank|vs_meldung|fz_(?:bussgeld|schaden|kaputt))/u;
const werte = (s, o) => { const d = sachen(s, o); return { heute: d.heute, wagen: d.autos.map((a) => txt(a.f.kennzeichen) || a.wort), tag: d.tage.map((t) => t.iso), wer: d.personen, euro: d.euro ? [String(Number(d.euro.replace(/\.(?=\d{3})/gu, "").replace(",", ".")))] : [] }; };
const ARTEN = ["wagen", "tag", "wer", "euro"], ohne = (a, b) => a.filter((x) => !b.includes(x));
/** `satz` ist, was die Karte bekäme ; `lesen` der Leser der Sachen, `karte` nennt die Karte eines Satzes. → der vollere Satz, oder `satz`. */
export function sachenTreu(roh, satz, o, { lesen, karte }) {
  const q = txt(roh), s = txt(satz); if (!s || !q || q.length > 260 || /^⇢|\?\s*$|\.\s+Dann\s/u.test(s) || typeof karte !== "function") return satz;
  const id = karte(s); if (!id || !KARTE.test(id)) return satz; const w = lesen(q, { ...o, weiter: "" }), neu = w && txt(w.satz); if (!neu || neu === s || /\.\s+Dann\s/u.test(neu) || karte(neu) !== id) return satz;
  const S = werte(s, o), N = werte(neu, o); if (S.euro[0] && N.euro[0] && !/\./u.test(S.euro[0]) && N.euro[0].startsWith(`${S.euro[0]}.`)) S.euro = [];   // « 28 Euro 50 » : die Karte hatte 28
  if (VORBEI.test(id)) S.tag = S.tag.filter((t) => t <= S.heute);
  if (ARTEN.some((k) => ohne(S[k], N[k]).length) || !ARTEN.some((k) => ohne(N[k], S[k]).length)) return satz; const text = (x) => (/:\s+(\S.*)$/u.exec(x) || [])[1] || ""; return text(s) && !text(neu) ? satz : neu;
}
