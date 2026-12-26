// WILY · SCHADEN MIT FOTO (Z1, 26.12.2026, Auftrag COORD) — « Kombi 3 hat einen Kratzer an der Tür, mit Foto » : das Foto stand im Text des Schadens, und kein Bild kam an.
// Jetzt : dieselbe Karte wie « Schaden eintragen », nach « Ja » fragt FotoNehmen1225.jsx nach dem Bild, und es hängt am Eintrag des Fahrzeugs (Knopf « Anhang »). Zurücknehmen entfernt Eintrag und Bild.
import { sachen } from "./fuhrWort1225.js"; const txt = (v) => String(v == null ? "" : v).replace(/\s+/gu, " ").trim();
const BILD = "(?:foto|fotos|bild|bilder|aufnahme)", ART = "(?:ein(?:e|en)?|das|die|noch|gleich|auch|dir|euch|dazu|jetzt|mal|davon|bitte)";
const FOTO = [
  `[,.;]?\\s*(?:und\\s+)?(?:ich\\s+)?(?:mach|schick|nehm|hab|häng|leg|lad)\\p{L}*\\s+(?:${ART}\\s+)*${BILD}(?:\\s+(?:dazu|davon|auf|mit|an|hoch|dabei|gemacht|rein|bei|gleich|vom\\s+schaden))*[\\s.!]*$`,
  `[,.;]?\\s*(?:und\\s+)?(?:${ART}\\s+)*${BILD}\\s+(?:kommt|folgt|dazu|dabei|ist\\s+dabei|anbei|hab\\s+ich|mach\\s+ich|schick\\s+ich)(?:\\s+(?:gleich|noch|dazu))*[\\s.!]*$`,
  `[,.;]?\\s*(?:und\\s+)?mit\\s+(?:${ART}\\s+)*${BILD}[\\s.!]*$`,
  `^(?:bitte\\s+)?(?:(?:mach|nimm|häng|leg|trag)\\p{L}*\\s+)?(?:mal\\s+|bitte\\s+)?(?:${ART}\\s+)*${BILD}\\s+(?:vom|von\\s+dem|zum|zu\\s+dem|für\\s+den|des)\\s+(?=(?:\\p{L}+\\s+)?schaden)`,
].map((x) => new RegExp(x, "iu"));
const FRAGE = /\?\s*$|^(?:bitte\s+)?(?:wer|wie\p{L}*|was|wann|wo|warum|welche\p{L}*|ist|gibt|zeig\p{L}*|such\p{L}*|lösch\p{L}*)(?!\p{L})/iu;
export const SCHADEN = /schaden|schadn|kratz|beule|delle|dalle|schramm|steinschlag|spiegel|scheibe|stoßstange|blinker|licht|scheinwerfer|felge|kotflügel|kaputt|gebrochen|gerissen|eingedrückt|angefahren|verkratzt|verbeult|(?:^|\s)ab(?=[\s,.!]|$)/iu;
/** Der Text eines Schadens in der festen Form : « Kratzer an der Tür, mit Foto » → { text, foto }. */
export const fotoAmEnde = (t) => { const s = txt(t), ohne = s.replace(/,\s*mit Foto[.!]*$/u, ""); return { text: ohne, foto: ohne !== s }; };
/** → { satz } | { frage … } | null. `lesen` : der übliche Leser, für den Satz ohne das Foto. */
export function schadenFotoSatz(q, o, lesen) {
  const s = txt(q); if (!s || s.length > 220 || s.startsWith("⇢") || FRAGE.test(s)) return null; if (/^Schaden eintragen an [^:]{3,60}: .+, mit Foto$/u.test(s)) return { satz: s }; const fest = /^Schaden mit Foto eintragen an ([^:]{3,60}):\s*(.+)$/u.exec(s); if (fest) return { satz: `Schaden eintragen an ${fest[1]}: ${txt(fest[2]).replace(/[.!]+$/u, "").replace(/^./u, (c) => c.toUpperCase())}, mit Foto` };
  if (!["fuhrpark", "chefin", "master"].includes(((o || {}).kontext || {}).drole) || !SCHADEN.test(s)) return null; const re = FOTO.find((x) => x.test(s)); if (!re) return null; const rest = txt(s.replace(re, " ")).replace(/[\s,;.]+$/u, ""), A = sachen(rest, o).autos; if (A.length !== 1) return null;
  const n = A[0].wort, kurz = /^(?:(?:ein|einen|den|neuer|neuen)\s+)?(?:schaden|schadn)(?:\s+(?:am|an|beim|bei|vom|von|auf))?(?:\s+(?:dem|der|den))?\s*§?(?:\s*(?:eintragen|melden|aufnehmen))?$/iu.test(txt(rest.replace(new RegExp(n.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&"), "iu"), "§")));
  const nach = /^(?:(?:ein|einen|neuer|neuen)\s+)?schaden\s+(?:am|an|beim|bei|von|vom)\s+(?:dem\s+|der\s+)?[^:,]{3,40}?(?:\s+(?:melden|eintragen))?\s*[:,]\s*(.{3,})$/iu.exec(rest); if (nach) return { satz: `Schaden eintragen an ${n}: ${nach[1].replace(/^./u, (c) => c.toUpperCase())}, mit Foto` };
  const r = kurz ? null : lesen(rest); if (r && r.satz && /^Schaden eintragen an [^:]+: \S/u.test(r.satz)) return { ...r, satz: `${r.satz.replace(new RegExp(`: (?:Der |Am )?${n.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")} hat (?:einen?|’?ne[nu]?|’?n) (.)`, "iu"), (g, c) => `: ${c.toUpperCase()}`)}, mit Foto` };
  return { kopf: "Schaden eintragen", frage: `Was ist an ${n} kaputt? Danach nehme ich das Foto.`, weiter: `Schaden mit Foto eintragen an ${n}: `, fest: true };
}
