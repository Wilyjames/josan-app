// ============================================================
//  25.12.2026 · A4 (CONCEPTS-100-1225, concept 1 n° 1) — VOR DER GESTE · MATERIAL. PUR.
//  Was die Geste schreibt, wird in einer Kopie des Lagers gespielt ; dann liest derselbe Blick den Plan ab heute, einmal vorher, einmal nachher : was braucht jede Baustelle, was liegt dort, was ist im Lager frei.
//  Gesagt wird nur, was sich durch die Geste ändert. Bestand und Träger rechnet das Haus (material/logic.js), hier wird nichts nachgebaut.
// ============================================================
import { artikelStand, traegerAnteile } from "../material/logic.js";
import { artikelZuName } from "../material/materialName.js";
import { bestelltAus } from "../../lib/zwilling/loesen/bestellt.js";
import { niemandVorOrt, weekEinsaetze } from "../../lib/woche.js";
import { anzeigeTag, berlinTag, dayDate } from "../../lib/dates.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v ?? "").trim(), klein = (v) => txt(v).normalize("NFC").toLowerCase().replace(/\s+/gu, " ");
const rund = (n) => Math.round(n * 100) / 100, zahl = (v) => { const n = Number(txt(v).replace(",", ".")); return Number.isFinite(n) ? n : 0; }, de = (n) => String(rund(n)).replace(".", ",");
const mengePlan = (v) => (/^\d+(?:[.,]\d+)?$/u.test(txt(v)) ? zahl(v) : null);

const dazu = (q, ...neu) => ({ ...q, bewegungen: [...L(q.bewegungen), ...neu.map((b, i) => ({ id: `folge-${i}`, ts: new Date().toISOString(), ...b }))] });
const artikelAendern = (q, id, f) => ({ ...q, inventar: L(q.inventar).map((a) => (a.id === id ? { ...a, ...f(a) } : a)) });
const stand = (q, a) => artikelStand(a, q.bewegungen, { verbrauch: q.verbrauch });
const dort = (q, d) => { const a = L(q.inventar).find((x) => x.id === d.artikelId); return a ? Object.entries(stand(q, a).jeBaustelle || {}).filter(([o]) => klein(o) === klein(d.baustelle)).reduce((n, [, m]) => n + m, 0) : 0; };
const abgang = (q, d, typ, mehr = {}) => dazu(q, { artikelId: d.artikelId, typ, menge: d.menge, baustelle: d.baustelle, empfaenger: d.person || null, einheitNr: d.einheitNr ?? null, ...mehr });
/** Was jede Geste am Lager ändert. `d` : { artikelId, menge, baustelle, … } */
const SPIELEN = {
  mat_ausgabe: (q, d) => abgang(q, d, "ausgabe"),
  mat_transfer: (q, d) => dazu(q, { artikelId: d.artikelId, typ: "rueckgabe", menge: d.menge, baustelle: d.baustelle, quelle: "transfer" }, { artikelId: d.artikelId, typ: "ausgabe", menge: d.menge, baustelle: d.nach, empfaenger: d.person || null }),
  mat_storno: (q, d) => abgang(q, { ...d, menge: Math.min(zahl(d.menge), Math.max(0, dort(q, d))) }, "rueckgabe"),
  mat_rueckgabe: (q, d) => abgang(q, d, "rueckgabe", { zustand: d.zustand || "einsatzbereit" }),
  mat_rueckgabe_weg: (q, d) => ({ ...q, bewegungen: L(q.bewegungen).filter((b) => b.rueckgabeId !== d.rueckgabeId && b.id !== d.bewegungId) }),
  mat_rueckgabe_nein: (q) => q,
  mat_vorschlag_nein: (q) => q,   // es bleibt, wie es ist : gesagt wird, was dadurch offen bleibt
  mat_verlust: (q, d) => artikelAendern(abgang(q, d, "verlust"), d.artikelId, (a) => ({ bestand: zahl(a.bestand) - zahl(d.menge) })),
  mat_verlust_lager: (q, d) => artikelAendern(q, d.artikelId, (a) => ({ bestand: zahl(a.bestand) - zahl(d.menge) })),
  mat_verlust_storno: (q, d) => artikelAendern({ ...q, bewegungen: L(q.bewegungen).filter((b) => b.id !== d.bewegungId) }, d.artikelId, (a) => ({ bestand: zahl(a.bestand) + zahl(d.menge) })),
  mat_schaden: (q, d) => abgang(q, d, "schaden"),
  mat_menge: (q, d) => ({ ...q, bewegungen: L(q.bewegungen).map((b) => (b.id === d.bewegungId ? { ...b, menge: d.menge } : b)) }),
  mat_buchung_weg: (q, d) => { const alt = L(q.bewegungen).find((b) => b.id === d.bewegungId), r = { ...q, bewegungen: L(q.bewegungen).filter((b) => b.id !== d.bewegungId) }; return alt && alt.typ === "verlust" ? artikelAendern(r, d.artikelId, (a) => ({ bestand: zahl(a.bestand) + zahl(alt.menge) })) : r; },
  mat_storno_auf: (q, d) => dazu(q, { artikelId: d.artikelId, typ: "ausgabe", menge: d.menge, baustelle: d.baustelle, empfaenger: d.person || null }),
  mat_bestand: (q, d) => artikelAendern(q, d.artikelId, () => ({ bestand: d.bestand })),
  mat_artikel_weg: (q, d) => ({ ...q, inventar: L(q.inventar).filter((a) => a.id !== d.artikelId) }),
};
export const MATERIAL_GESTEN = Object.freeze([...Object.keys(SPIELEN), "mat_sammel", "mat_miete_zurueck"]);

/** Was der Plan ab heute von diesem Artikel braucht : der größte Tag je Baustelle, nicht die Summe (dieselbe Rechnung wie die Tür « bedarf: »). */
function bedarfe(weeks, q, a, heute) {
  const je = new Map();
  for (const w of L(weeks)) L(w.blocks).forEach((b, bi) => L(b.mat).forEach((m) => {
    const d = Number(m.tag ?? 0); if (!Number.isInteger(d) || d < 0 || d > 6 || niemandVorOrt(((b.days || [])[d] || {}).status)) return; const roh = dayDate(w.monday, d), iso = roh ? berlinTag(roh) : ""; if (!iso || iso < heute) return;
    const id = txt(m.artikelId) || txt(((artikelZuName(txt(m.name), q.inventar) || {}).artikel || {}).id), ort = txt((b.titles || [])[d]) || L((b.titles || []).map(txt))[0], n = mengePlan(m.menge); if (id !== a.id || !ort || !(n > 0)) return;
    const k = klein(ort), e = je.get(k) || { ort, tage: new Map(), leute: [] }; e.tage.set(iso, (e.tage.get(iso) || 0) + n); for (const p of weekEinsaetze(w)) if (p.block === bi && p.tag === d && txt(p.name) && !e.leute.includes(txt(p.name))) e.leute.push(txt(p.name)); je.set(k, e);
  }));
  return [...je.values()].map((e) => ({ ...e, braucht: rund(Math.max(...e.tage.values())), erster: [...e.tage.keys()].sort()[0] })).sort((x, y) => x.erster.localeCompare(y.erster));
}
/** Je Baustelle : was fehlt dort (`offen`), und was davon auch das Lager nicht hat (`fehlt`). Das Lager gibt zuerst der, die zuerst dran ist. */
function lage(B, q, id) {
  const a = L(q.inventar).find((x) => x.id === id && !x.deletedAt && !x.archiviert), s = a ? stand(q, a) : { imLager: 0, jeBaustelle: {} }; let frei = Math.max(0, zahl(s.imLager)); const je = new Map();
  const liegt = (k) => Math.max(0, Object.entries(s.jeBaustelle || {}).filter(([o]) => klein(o) === k).reduce((n, [, m]) => n + m, 0));
  for (const b of B) { const k = klein(b.ort), da = liegt(k), offen = rund(Math.max(0, b.braucht - da)), geben = Math.min(offen, frei); frei = rund(frei - geben); je.set(k, { ...b, da, offen, fehlt: rund(offen - geben) }); }
  const uebrig = Object.entries(s.jeBaustelle || {}).filter(([o, m]) => m > 0 && txt(o) && o !== "—").map(([ort, m]) => ({ ort, uebrig: rund(m - ((je.get(klein(ort)) || {}).braucht || 0)) })).filter((x) => x.uebrig > 0).sort((x, y) => y.uebrig - x.uebrig);
  const bei = new Map(); if (a) for (const [ort, m] of Object.entries(s.jeBaustelle || {})) if (m > 0) for (const t of traegerAnteile(q.bewegungen, { artikelId: id, baustelle: ort, menge: m }).anteile) if (txt(t.name)) bei.set(txt(t.name), rund((bei.get(txt(t.name)) || 0) + t.menge));
  return { a, je, uebrig, bei, imLager: zahl(s.imLager) };
}
const orte = (l) => (l.length < 3 ? l.map((x) => x.ort).join(" und ") : `${l.length} Baustellen`), n1 = (n, a, b) => (n === 1 ? a : b);
/** Was danach bei jeder Person steht. */
function personen(vor, nach) {
  const out = []; for (const name of new Set([...vor.bei.keys(), ...nach.bei.keys()])) { const x = vor.bei.get(name) || 0, y = nach.bei.get(name) || 0; if (x !== y) out.push({ name, x, y }); }
  return out.map((p) => ({ key: `person-${p.name}`, label: p.name, text: p.y > 0 ? `hat danach ${de(p.y)} statt ${de(p.x)} Stück.` : "hat danach nichts mehr davon." }));
}
/**
 * @param was  eine Geste aus SPIELEN
 * @param d    ihre Angaben (`tat` : das Wort des Knopfs, « Stornieren »)
 * @param W    { weeks, lager, todos, heute }
 * @returns sicht der gemeinsamen Zeile, dazu `schritte` für den Knopf ; null : nichts zu sagen (Artikel oder Menge fehlt)
 */
export function materialFolge(was, d, W) {
  if (was === "mat_sammel") return sammel(d, W); if (was === "mat_miete_zurueck") return miete(d, W);
  const spiel = SPIELEN[was], a = L(W.lager && W.lager.inventar).find((x) => x.id === d.artikelId); if (!spiel || !a || !Array.isArray(W.weeks)) return null; if ("menge" in d && !(zahl(d.menge) > 0) && was !== "mat_menge") return null;
  const B = bedarfe(W.weeks, W.lager, a, W.heute), nachQ = spiel(W.lager, d), vor = lage(B, W.lager, a.id), nach = lage(B, nachQ, a.id), name = `„${txt(a.name)}“`, wer = personen(vor, nach);
  const alle = [...nach.je].map(([k, n]) => ({ ...n, v: (was !== "mat_vorschlag_nein" && vor.je.get(k)) || { offen: 0, fehlt: 0 } })).filter((x) => was !== "mat_vorschlag_nein" || !txt(d.baustelle) || klein(x.ort) === klein(d.baustelle)), schlechter = alle.filter((x) => x.fehlt > x.v.fehlt), holen = alle.filter((x) => x.fehlt <= x.v.fehlt && x.offen > x.v.offen), besser = alle.filter((x) => x.v.fehlt > 0 && x.fehlt === 0 && x.offen > 0), schon = bestelltAus(W.todos);
  const lagerSatz = nach.a && vor.imLager !== nach.imLager ? `Im Lager liegen danach ${de(nach.imLager)} statt ${de(vor.imLager)} Stück.` : "";
  const ding = (x) => ({ id: `bedarf:${klein(x.ort)}|${a.id}`, name: `${txt(a.name)} für ${x.ort}` }), schritte = [], woerter = [], teile = [], weg = new Set();
  const frei = nach.uebrig.filter((u) => klein(u.ort) !== klein(d.nach)).map((u) => ({ ...u }));
  for (const x of schlechter) {
    const tag = anzeigeTag(x.erster), q = x.leute.length ? frei.find((u) => klein(u.ort) !== klein(x.ort) && u.uebrig >= x.fehlt) : null; let satz = `Ab ${tag} fehlen ${de(x.fehlt)} von ${de(x.braucht)} Stück.`;
    if (!nach.a) satz = `Ab ${tag} sind ${de(x.braucht)} Stück eingeplant, der Artikel ist dann nicht mehr da.`;
    else if (q) { q.uebrig = rund(q.uebrig - x.fehlt); schritte.push({ ursache: "material", loesung: "material-umbuchen", dinge: [ding(x)], eingabe: q.ort }); woerter.push(`${de(x.fehlt)} von ${q.ort} umbuchen`); satz += ` ${q.ort} braucht ${de(x.fehlt)} davon nicht.`; }
    else if (schon(`${de(x.fehlt)} × ${txt(a.name)} für ${x.ort}, bis ${tag}`)) satz += " Die Bestellung ist schon vorgemerkt.";
    else { schritte.push({ ursache: "material", loesung: "material-bestellen", dinge: [ding(x)] }); if (!weg.has("b")) { weg.add("b"); woerter.push("Bestellung vormerken"); } }
    teile.push({ key: `ort-${klein(x.ort)}`, label: x.ort, text: satz });
  }
  for (const x of [...holen, ...besser]) {
    if (x.leute.length) { schritte.push({ ursache: "lager", loesung: "lager-ausgeben", dinge: [ding(x)] }); if (!weg.has("l")) { weg.add("l"); woerter.push(schlechter.length ? "Rest ausgeben" : `${de(x.offen)} aus dem Lager ausgeben`); } }
    teile.push({ key: `ort-${klein(x.ort)}`, label: x.ort, text: `Braucht ab ${anzeigeTag(x.erster)} ${de(x.offen)} Stück. Im Lager liegt genug.${x.leute.length ? ` ${x.leute[0]} ist eingeteilt.` : " Es ist noch niemand eingeteilt."}` });
  }
  if (lagerSatz) teile.push({ key: "lager", label: "Lager", text: lagerSatz }); teile.push(...wer);
  const ruhig = (satz) => ({ art: "ruhig", satz: [satz, ...wer.slice(0, 2).map((p) => `${p.label} ${p.text}`), lagerSatz].filter(Boolean).join(" "), schritte: [] });
  if (!schlechter.length && !holen.length && !besser.length) return ruhig(was === "mat_vorschlag_nein" ? `${name} reicht${txt(d.baustelle) ? ` auf ${txt(d.baustelle)}` : ""} für die geplanten Schichten.` : B.length ? `Alle geplanten Schichten haben weiter genug ${name}.` : `Keine geplante Schicht braucht ${name}.`);
  const nein = was === "mat_vorschlag_nein", l = schlechter.length ? schlechter : holen.length ? holen : besser, wort = nein ? `${n1(l.length, "braucht", "brauchen")} ${name} trotzdem` : !nach.a ? `${n1(l.length, "hat", "haben")} ${name} noch eingeplant` : schlechter.length ? `${n1(l.length, "bekommt", "bekommen")} danach nicht mehr genug ${name}` : holen.length ? `${n1(l.length, "braucht", "brauchen")} danach neues Material: ${name}` : `${n1(l.length, "wartet", "warten")} auf ${name}, danach reicht es`;
  const loesung = schritte.length ? { da: true, satz: woerter.length > 1 ? `Gleich mit erledigen: ${woerter.join(", ")}.` : schritte[0].loesung === "lager-ausgeben" ? "Im Lager liegt genug." : schritte[0].loesung === "material-umbuchen" ? `${schritte[0].eingabe} hat genug übrig.` : "Es liegt auch nirgends sonst genug." } : { da: false, satz: !nach.a ? "Ändere zuerst den Plan, oder lass den Artikel stehen." : schlechter.length ? "Die Bestellung ist schon vorgemerkt." : "Sobald jemand eingeteilt ist, kann es ausgegeben werden." };
  return { art: "folgen", zahl: orte(l), was: wort, loesung, satz: "", teile, dazu: [], wer: [], kosten: "", nichtGelesen: [], schritte, knopf: schritte.length ? (nein ? "Stattdessen " : "") + (woerter.length === 1 && woerter[0].length < 40 ? woerter[0] : "alles lösen") : "", ...(nein && schritte.length ? { statt: true } : {}) };
}
/** Mehrere Rückgaben in einem Druck : jede wird für sich gespielt, gesagt wird es zusammen. */
function sammel(d, W) {
  const alle = L(d.positionen).map((p) => materialFolge("mat_rueckgabe", p, W)).filter(Boolean), l = alle.filter((x) => x.art === "folgen"); if (!alle.length) return null;
  if (!l.length) return { art: "ruhig", satz: `${alle.length === 1 ? "Der Artikel liegt" : `Alle ${alle.length} Artikel liegen`} danach wieder im Lager. Den geplanten Schichten fehlt nichts.`, schritte: [] };
  const schritte = l.flatMap((x) => x.schritte), teile = l.flatMap((x, i) => x.teile.filter((t) => t.key.startsWith("ort-")).map((t) => ({ ...t, key: `${i}-${t.key}` })));
  return { art: "folgen", zahl: `${l.length} ${n1(l.length, "Artikel", "Artikel")}`, was: `${n1(l.length, "wird", "werden")} laut Plan noch auf einer Baustelle gebraucht`, loesung: schritte.length ? { da: true, satz: "Gleich mit erledigen: ausgeben, umbuchen oder zum Bestellen vormerken, je nach Artikel." } : { da: false, satz: "Sieh dir an, wo." }, satz: "", teile, dazu: [], wer: [], kosten: "", nichtGelesen: [], schritte, knopf: schritte.length ? "alles lösen" : "" };
}
/** Gemietetes geht zurück : arbeitet dort danach noch jemand, ist länger mieten oft der bessere Weg. */
function miete(d, W) {
  const tage = new Set(); if (!txt(d.baustelle)) return null;
  for (const w of L(W.weeks)) for (const p of weekEinsaetze(w)) { const b = L(w.blocks)[p.block], roh = dayDate(w.monday, p.tag), iso = roh ? berlinTag(roh) : "", ort = b && (txt((b.titles || [])[p.tag]) || L((b.titles || []).map(txt))[0]); if (iso > d.datum && iso >= W.heute && klein(ort) === klein(d.baustelle) && !niemandVorOrt(((b.days || [])[p.tag] || {}).status)) tage.add(iso); }
  const l = [...tage].sort(), bis = l.at(-1); if (!l.length) return { art: "ruhig", satz: `Auf ${d.baustelle} ist danach niemand mehr eingeplant. Die Miete endet, es kommen keine Kosten mehr dazu.`, schritte: [] };
  return { art: "folgen", zahl: `${l.length} ${n1(l.length, "Tag", "Tage")}`, was: `${n1(l.length, "ist", "sind")} auf ${d.baustelle} danach noch geplant, der letzte am ${anzeigeTag(bis)}`, loesung: { da: true, satz: `Wird „${txt(d.name)}“ dort noch gebraucht, dann besser länger mieten.` }, satz: "", teile: [], dazu: [], wer: [], kosten: "", nichtGelesen: [], schritte: [{ ursache: "rueckgabe", loesung: "rueckgabe-verlaengern", dinge: [{ id: `miete:${d.id}`, name: txt(d.name) }], eingabe: bis }], knopf: `Miete bis ${anzeigeTag(bis)} verlängern`, statt: true };
}
