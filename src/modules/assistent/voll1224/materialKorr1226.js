// WILY · EINE MATERIALBUCHUNG BERICHTIGEN (A1, 26.12.2026) — FEHLT-1225 : « Buch vier Baken statt vierzehn », « die Rückgabe war falsch, mach das rückgängig ». Der Bildschirm Material-QR kann beides ; Wily sagte zu Unrecht, es geht nicht.
// mk_menge : die Menge einer Ausgabe oder Rückgabe (Tür ausgabeMengeSetzen, dieselbe wie bei « Ausgabe korrigieren »). mk_rueck : eine angenommene Rückgabe wird abgelehnt, eine direkt gebuchte wird entfernt. Grund ist Pflicht, Ja und Rückweg immer.
import { txt, klein, nein, RUECKNAHME, rufNeu } from "../handelnBueroHilfe.js"; import { anzeigeTag, berlinTag } from "../../../lib/dates.js"; import { holen, frisch, schreiben, recht, ohneRecht, GEAENDERT } from "./rsLesen.js"; import { antwortBauen } from "./rechnen.js";

const repo = async () => (await import("../../material/repository.js")).materialRepository, R = (p) => ({ rolle: p.profil, schreibRechte: p.schreibRechte });
const zahl = (n) => String(n).replace(".", ","), lies = (x) => Number(String(x).replace(",", ".")), nur = (x) => txt(txt(x).replace(/\s*\([^)]*\)\s*$/u, "")) || txt(x), tag = (b) => (b.ts ? anzeigeTag(berlinTag(new Date(b.ts))) : "");
export const MENGE_FORM = /^Berichtige die Buchung von (\d+(?:,\d+)?) (.+?) auf (\d+(?:,\d+)?)(?: (an|durch) (.+?))?(?: für (.+?))?(?: vom ([\d.]+))?$/u, RUECK_FORM = /^Die Rückgabe(?: von (\d+(?:,\d+)?) (.+?))?(?: durch (.+?))?(?: für (.+?))?(?: vom ([\d.]+))? war falsch$/u;
export const zerlegen = (s) => { const t = txt(s).replace(/^⇢g:\S+\s+/u, "").replace(/[!]+$/u, ""), i = t.indexOf(": "); return i < 0 ? [t.replace(/\.$/u, ""), ""] : [t.slice(0, i), txt(t.slice(i + 2))]; };

/** « Baken » meint « Leitbake » : der Stamm steht am Anfang oder Ende eines Wortes im Namen. */
export function passtName(name, wort) {
  const n = klein(nur(name)), w = klein(wort); if (!w || n === w) return true; const stamm = (x) => x.replace(/(?:en|er|n|s|e)$/u, ""), teile = n.split(/[^\p{L}\d]+/u).filter(Boolean);
  return w.split(/[^\p{L}\d]+/u).filter(Boolean).every((x) => { const k = stamm(x); return teile.some((t) => t === x || (k.length >= 3 && (stamm(t).endsWith(k) || t.startsWith(k)))); });
}
const person = (b) => txt(b.empfaenger) || (b.typ === "rueckgabe" ? txt(b.wer) : ""), wort = (b) => (b.typ === "rueckgabe" ? "durch" : "an");
const zeile = (q, b) => `${zahl(b.menge)} × ${nur((q.inventar.find((a) => a && a.id === b.artikelId) || {}).name) || "Artikel"}${person(b) ? ` ${wort(b)} ${person(b)}` : ""}${txt(b.baustelle) ? `, ${txt(b.baustelle)}` : ""}${tag(b) ? `, ${tag(b)}` : ""}`;
const engt = (l, { name, wer, ort, vom, menge, art }) => l.filter((b) => (menge == null || Number(b.menge) === menge) && (!name || passtName(art(b), name)) && (!wer || klein(person(b)) === klein(wer) || klein(person(b)).split(" ")[0] === klein(wer)) && (!ort || klein(b.baustelle) === klein(ort)) && (!vom || tag(b) === vom)).sort((a, b) => txt(b.ts).localeCompare(txt(a.ts)));
/** Ein genauer Name schlägt einen ähnlichen. */
const genau = (l, art, name) => { const g = name ? l.filter((b) => klein(nur(art(b))) === klein(name)) : []; return g.length ? g : l; };
const welche = (frage, q, l, satz) => { const e = l.filter((b, i) => l.findIndex((x) => satz(x) === satz(b)) === i); return { halt: `${l.length} Buchungen kommen in Frage. Welche?`, zeilen: l.slice(0, 8).map((b) => ["Buchung", zeile(q, b)]), weiter: antwortBauen(frage, { mehr: [`${l.length} kommen in Frage. Die letzten stehen oben.`], chips: e.slice(0, 4).map((b) => ({ text: zeile(q, b), frage: satz(b) })) }), eins: e.length === 1 }; };
const warum = (frage, satz, gruende, zeilen) => ({ halt: `${frage} Sag es zum Beispiel so: ${satz}: ${gruende[0]}`, zeilen, weiter: antwortBauen(frage, { mehr: zeilen.map(([a, b]) => `${a}: ${b}.`), chips: gruende.map((g) => ({ text: g, frage: `⇢g:${/^Die/u.test(satz) ? "mk_rueck" : "mk_menge"} ${satz}: ${g}` })) }) });
const mehrereGleiche = (l) => (l.length > 1 ? ["Es ist die jüngste von mehreren gleichen."] : []);

async function mengeLesen(o) {
  const [kopf, g] = zerlegen(o.satz), m = MENGE_FORM.exec(kopf); if (!m) return { halt: "Welche Buchung? Sag zum Beispiel: Buch 4 Baken statt 14" }; const r = await holen(o, "rsMaterial"); if (r.halt) return r; const { q } = r, art = (b) => txt((q.inventar.find((a) => a && a.id === b.artikelId) || {}).name);
  const alt = lies(m[1]), neu = lies(m[3]), da = q.bewegungen.filter((b) => b && (b.typ === "ausgabe" || b.typ === "rueckgabe") && b.einheitNr == null && !b.storniert && !b.fehlgeschlagen && !b.transferId && !b.stornoVon && !b.fehlschlagVon && !b.annahmeVon && art(b)), f = { name: m[2], wer: m[5], ort: m[6], vom: m[7], art };
  if (!(neu > 0)) return { halt: "Null geht hier nicht. Sag dann: Storniere die Ausgabe" }; if (alt === neu) return { halt: "Beide Mengen sind gleich. Es gibt nichts zu ändern." };
  const l = genau(engt(da, { ...f, menge: alt }), art, m[2]).filter((b) => !m[4] || wort(b) === m[4]);
  if (!l.length) { const andere = genau(engt(da, f), art, m[2]).slice(0, 6); return { halt: `Eine Buchung mit ${zahl(alt)} × ${m[2]} finde ich nicht. Es ist nichts geändert.`, ...(andere.length ? { zeilen: andere.map((b) => ["Gebucht", zeile(q, b)]) } : {}) }; }
  const satz = (b) => `Berichtige die Buchung von ${zahl(b.menge)} ${nur(art(b))} auf ${zahl(neu)}${person(b) ? ` ${wort(b)} ${person(b)}` : ""}${txt(b.baustelle) ? ` für ${txt(b.baustelle)}` : ""}${tag(b) ? ` vom ${tag(b)}` : ""}`;
  if (l.length > 1) { const { eins, ...w } = welche("Welche Buchung?", q, l, (b) => `⇢g:mk_menge ${satz(b)}${g ? `: ${g}` : ""}`); if (!eins) return w; }
  const b = l[0], zeilen = [[b.typ === "ausgabe" ? "Ausgabe" : "Rückgabe", zeile(q, b)], ["Menge neu", zahl(neu)]]; if (!g) return warum("Warum wird die Menge geändert?", satz(b), ["Falsch gezählt", "Vertippt"], zeilen);
  return { zeilen: [...zeilen, ["Grund", g]], offen: ["Die alte Menge bleibt auf der Buchung lesbar.", ...mehrereGleiche(l)], schritt: { porte: "ausgabeMengeSetzen", args: { id: b.id, menge: neu, vorher: b.menge, grund: g, ...recht(o) }, text: `Die Menge von ${zahl(b.menge)} auf ${zahl(neu)} setzen` } };
}

const stand = (x) => `${x.status || x.typ}|${x.menge}|${x.artikelId}`;
const imLager = async (q, artikelId) => { const L = await import("../../material/logic.js"), a = q.inventar.find((x) => x && x.id === artikelId); return a ? Number(L.artikelStand(a, q.bewegungen, { verbrauch: q.verbrauch }).imLager) || 0 : 0; };
/** Was gilt als Rückgabe : die geprüften einer Person und die direkt gebuchten. */
const rueckgaben = (q) => [
  ...(q.rueckgaben || []).filter((x) => x && x.status === "akzeptiert").map((x) => ({ ...x, typ: "rueckgabe", geprueft: true, empfaenger: txt(x.maName), ts: x.pruefTs || x.createdAt })),
  ...q.bewegungen.filter((b) => b && b.typ === "rueckgabe" && !b.rueckgabeId && !b.transferId && !b.stornoVon && !b.fehlschlagVon && !b.annahmeVon && !b.storniert),
];
async function rueckLesen(o) {
  const [kopf, g] = zerlegen(o.satz), m = RUECK_FORM.exec(kopf); if (!m) return { halt: "Welche Rückgabe? Sag zum Beispiel: Die Rückgabe durch Max Muster war falsch" }; const r = await holen(o, "rsMaterial"); if (r.halt) return r; const { q } = r, art = (b) => txt((q.inventar.find((a) => a && a.id === b.artikelId) || {}).name);
  const l = genau(engt(rueckgaben(q).filter((b) => art(b)), { menge: m[1] ? lies(m[1]) : null, name: m[2], wer: m[3], ort: m[4], vom: m[5], art }), art, m[2]);
  if (!l.length) { const w = (q.rueckgaben || []).some((x) => x && x.status === "pruefung" && (!m[3] || klein(x.maName) === klein(m[3]))); return { halt: `${m[3] ? `Von ${m[3]}` : "Dazu"} finde ich keine gebuchte Rückgabe.${w ? ` Eine wartet noch auf die Prüfung. Sag dann: Lehn die Rückgabe${m[3] ? ` von ${m[3]}` : ""} ab` : " Es ist nichts geändert."}` }; }
  const satz = (b) => `Die Rückgabe von ${zahl(b.menge)} ${nur(art(b))}${person(b) ? ` durch ${person(b)}` : ""}${txt(b.baustelle) ? ` für ${txt(b.baustelle)}` : ""}${tag(b) ? ` vom ${tag(b)}` : ""} war falsch`;
  if (l.length > 1) { const { eins, ...w } = welche("Welche Rückgabe war falsch?", q, l, (b) => `⇢g:mk_rueck ${satz(b)}${g ? `: ${g}` : ""}`); if (!eins) return w; }
  const b = l[0], zeilen = [["Rückgabe", zeile(q, b)]]; if (b.zustand !== "defekt" && (await imLager(q, b.artikelId)) < Number(b.menge)) return { halt: `Das geht nicht mehr: Im Lager liegen davon nur ${zahl(await imLager(q, b.artikelId))}.`, zeilen };
  if (!g) return warum("Warum war die Rückgabe falsch?", satz(b), ["Material kam nicht an", "Falsch gebucht"], zeilen);
  return { zeilen: [...zeilen, ["Grund", g]], offen: [`Das Material gilt danach wieder als ausgegeben${txt(b.baustelle) ? `, Baustelle ${txt(b.baustelle)}` : ""}.`, ...(b.geprueft && b.maId ? [`${person(b)} bekommt eine Nachricht.`] : []), ...mehrereGleiche(l)], schritt: { porte: "rueckgabeFalsch1226", args: { id: b.id, geprueft: !!b.geprueft, stand: b.geprueft ? stand({ ...b, status: "akzeptiert" }) : stand({ typ: b.typ, menge: b.menge, artikelId: b.artikelId }), grund: g, ruf: rufNeu(), alt: b.geprueft ? null : { artikelId: b.artikelId, typ: "rueckgabe", baustelle: b.baustelle || null, menge: b.menge, wer: b.wer || null, empfaenger: b.empfaenger || null, empfaengerId: b.empfaengerId || null, einheitNr: b.einheitNr ?? null, zustand: b.zustand || "einsatzbereit", notiz: b.notiz || null, fotoId: b.fotoId || null, fotoName: b.fotoName || null }, ...recht(o) }, text: `Die Rückgabe zurücknehmen: ${zahl(b.menge)} × ${nur(art(b))}` } };
}

const karte = (id, titel, re, lesen) => ({ id, titel, auftrag: "aufgabe-zuweisen", ansichten: ["matverfolgung", "material"], recht: ["material"], re, passt: (s) => txt(s).length < 300, lesen });
export const MATERIALKORR_GESTEN = Object.freeze([karte("mk_menge", "Buchung berichtigen", /^(?:⇢g:mk_menge )?Berichtige die Buchung von \d/u, mengeLesen), karte("mk_rueck", "Rückgabe zurücknehmen", /^(?:⇢g:mk_rueck )?Die Rückgabe(?: (?:von|durch|für|vom) .+?)? war falsch(?::|$)/u, rueckLesen)]);
export const materialKorrTueren = () => ({
  rueckgabeFalsch1226: async ({ id, geprueft, stand: st, grund, von, ...p } = {}) => {
    const zu = ohneRecht("material", p); if (zu) return zu; if (!txt(grund)) return nein("grund", "Der Grund fehlt. Es ist nichts geändert."); const { q, zu: z } = await frisch("rsMaterial"); if (z) return z; const x = (geprueft ? q.rueckgaben || [] : q.bewegungen).find((y) => y && y.id === id); if (!x) return nein("weg", "Diese Rückgabe gibt es nicht mehr."); if (stand(x) !== st) return nein("geaendert", GEAENDERT);
    if (x.zustand !== "defekt" && (await imLager(q, x.artikelId)) < Number(x.menge)) return nein("lager", "Davon liegt nicht mehr genug im Lager. Es ist nichts geändert.");
    return schreiben(async () => { if (geprueft) await (await repo()).rueckgabeNeuEntscheiden({ id, status: "abgelehnt", wer: von, grund, ...R(p) }); else await (await repo()).bewegungLoeschen(id, von, grund); return { ok: true, id }; });
  },
  rueckgabeFalsch1226Zurueck: async ({ id, geprueft, alt, ruf, von, ...p } = {}) => {
    const zu = ohneRecht("material", p); if (zu) return zu; return schreiben(async () => { if (geprueft) await (await repo()).rueckgabeNeuEntscheiden({ id, status: "akzeptiert", wer: von, grund: RUECKNAHME, ...R(p) }); else await (await repo()).bewegungBuchen({ ...alt, clientRequestId: `${ruf}-zurueck` }); return { ok: true }; });
  },
});
