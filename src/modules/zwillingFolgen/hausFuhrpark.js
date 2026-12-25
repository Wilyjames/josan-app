// ============================================================
//  25.12.2026 · A4 (CONCEPTS-100-1225, concept 1 n° 1) — VOR DER GESTE · FUHRPARK. Liest und rechnet nur.
//  Die Geste wird in einer Kopie des Fuhrparks gespielt ; dann fragt dieselbe Rechnung wie « Fahrzeugbedarf aus dem Wochenplan » (fuhrpark/planBedarf.js), wer diese und nächste Woche mit Auto eingeplant ist und keins hat.
//  Gesagt wird nur, was sich ändert. Das freie Fahrzeug kommt aus derselben Suche wie der Knopf « Freies Fahrzeug zuteilen » (loesen/freiesFahrzeug.js) : was hier steht, wird auch zugeteilt.
// ============================================================
import { bedarfWochen, fahrzeugBedarf } from "../fuhrpark/planBedarf.js";
import { zuordnungenAktualisiert } from "../fuhrpark/logic.js";
import { frei } from "../../lib/zwilling/loesen/freiesFahrzeug.js";
import { anzeigeTag } from "../../lib/dates.js";
import { abHeute } from "../../lib/abHeute1223.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v ?? "").trim(), n1 = (n, a, b) => (n === 1 ? a : b);
const fahrer = (q, d, maId, jetzt) => ({ ...q, fahrzeuge: L(q.fahrzeuge).map((f) => (f.id === d.fahrzeugId ? { ...f, mitarbeiterId: maId || null } : f)), zuordnungen: zuordnungenAktualisiert(L(q.zuordnungen), { id: "folge", fahrzeugId: d.fahrzeugId, mitarbeiterId: maId || null, mitarbeiterName: d.name || null }, jetzt.toISOString()) });
const ohneAuto = (q, id) => ({ ...q, fahrzeuge: L(q.fahrzeuge).filter((f) => f.id !== id), zuordnungen: L(q.zuordnungen).filter((z) => z.fahrzeugId !== id) });
/** Was jede Geste am Fuhrpark ändert. */
const SPIELEN = {
  fz_fahrer: (q, d, W) => fahrer(q, d, d.maId, W.jetzt),
  fz_weg: (q, d) => ohneAuto(q, d.fahrzeugId),
  fz_periode: (q, d) => ({ ...q, zuordnungen: [...L(q.zuordnungen), { id: "folge", fahrzeugId: d.fahrzeugId, mitarbeiterId: d.maId, mitarbeiterName: d.name || null, von: d.von, bis: d.bis || null }], ...(d.bis ? {} : { fahrzeuge: L(q.fahrzeuge).map((f) => (f.id === d.fahrzeugId ? { ...f, mitarbeiterId: d.maId } : f)) }) }),
  fz_periode_aendern: (q, d) => ({ ...q, zuordnungen: L(q.zuordnungen).map((z) => (z.id === d.id ? { ...z, von: d.von || z.von, bis: d.bis || null } : z)) }),
  fz_periode_weg: (q, d) => ({ ...q, zuordnungen: L(q.zuordnungen).filter((z) => z.id !== d.id) }),
  fz_protokoll_weg: (q, d, W) => { const p = L(q.protokolle).find((x) => x.id === d.id) || {}, an = p.mitarbeiterIdVorher !== undefined ? p.mitarbeiterIdVorher : p.art === "rueckgabe" ? p.maId : null; return fahrer(q, d, an, W.jetzt); },
  fz_wieder_da: (q, d) => ({ ...q, protokolle: [...L(q.protokolle)], fahrzeuge: L(q.fahrzeuge).map((f) => (f.id === d.fahrzeugId ? { ...f, status: "aktiv", mitarbeiterId: null } : f)) }),
  fz_repariert: (q, d) => ({ ...q, ereignisse: L(q.ereignisse).map((e) => (e.id === d.id ? { ...e, panneStatus: "erledigt" } : e)) }),   // der Fahrer behält es
  fz_tuev: (q, d) => ({ ...q, fahrzeuge: L(q.fahrzeuge).map((f) => (f.id === d.fahrzeugId ? { ...f, tuevBis: d.tuevBis } : f)) }),
  fz_schein: (q, d) => ({ ...q, fuehrerscheine: { ...(q.fuehrerscheine || {}), [d.maId]: { ...((q.fuehrerscheine || {})[d.maId] || {}), ...(d.schein || {}) } } }),
  fz_anfrage: (q) => q,        // bewilligen oder ablehnen : das Fahrzeug selbst gibt erst die Lösung
  fz_panne: (q) => q,          // das Auto steht : wer damit eingeplant ist, braucht ein anderes
  fz_police_weg: (q, d) => ({ ...q, versicherungen: L(q.versicherungen).filter((v) => v.id !== d.id) }),
};
export const FUHRPARK_GESTEN = Object.freeze(Object.keys(SPIELEN));

const bedarf = (q, W) => fahrzeugBedarf({ data: { weeks: W.weeks, stammdaten: W.stammdaten || {} }, montage: bedarfWochen(W.jetzt), mitarbeiter: L((W.stammdaten || {}).mitarbeiter), fahrzeuge: L(q.fahrzeuge).filter((f) => !f.deletedAt), zuordnungen: L(q.zuordnungen), protokolle: L(q.protokolle), fuehrerscheine: q.fuehrerscheine || {}, vorschlagMax: 0 }).filter((b) => b.bis >= W.heute);
const ohne = (b) => b.status === "offen" && b.motive.some((m) => m !== "unbekannt"), tage = (b, W) => b.tage.filter((t) => t.datum >= W.heute && L(t.motive).length), wann = (l) => (l.length === 1 ? `am ${anzeigeTag(l[0].datum)}` : `${l.length} Tage ab ${anzeigeTag(l[0].datum)}`);
const STEHT = (was) => was === "fz_panne" || was === "fz_police_weg";
const WIEDER = (was) => was === "fz_wieder_da" || was === "fz_repariert";
const kz = (f) => txt(f && (f.kennzeichen || f.name)) || "Fahrzeug";

/** @param W { weeks, stammdaten, fuhr, fahrten, heute, jetzt } → sicht der gemeinsamen Zeile mit `schritte`, oder null */
export async function fuhrparkFolge(was, d, W, { suche = frei } = {}) {
  const spiel = SPIELEN[was]; if (!spiel || !W.fuhr || !Array.isArray(W.weeks)) return null;
  const nachQ = spiel(W.fuhr, d, W), alt = new Map(bedarf(W.fuhr, W).map((b) => [b.schluessel, b])), neu = bedarf(nachQ, W), fz = L(W.fuhr.fahrzeuge).find((f) => f.id === d.fahrzeugId), teile = [], schritte = [], woerter = [], vergeben = [], belegt = L(W.fahrten);
  // wer verliert ein Auto ; bei einer Absage zählt, was die Person selbst heute schon nicht hat
  const verliert = neu.filter((b) => (was === "fz_anfrage" ? b.maId === d.maId && ohne(b) : WIEDER(was) ? ohne(b) && !!b.maId : STEHT(was) ? b.fahrzeugId === d.fahrzeugId : ohne(b) && (!alt.has(b.schluessel) || !ohne(alt.get(b.schluessel)) || tage(b, W).length > tage(alt.get(b.schluessel), W).length)));
  if (was === "fz_police_weg" && L(nachQ.versicherungen).some((v) => v.fahrzeugId === d.fahrzeugId && !v.deletedAt && v.status !== "gekuendigt" && (!v.bis || txt(v.bis).slice(0, 10) >= W.heute))) return { art: "ruhig", satz: RUHIG.fz_police_weg, schritte: [] };
  const gewinnt = neu.filter((b) => !ohne(b) && alt.has(b.schluessel) && ohne(alt.get(b.schluessel)));
  const passt = async (b) => (await suche({ q: nachQ, F: belegt, b: abHeute(b), ausser: L(nachQ.fahrzeuge).map((f) => f.id).filter((x) => x !== d.fahrzeugId) }))[0];   // nur dieses eine Auto
  if (was === "fz_repariert" && fz && fz.mitarbeiterId) return { art: "ruhig", satz: `${txt((L((W.stammdaten || {}).mitarbeiter).find((m) => m.id === fz.mitarbeiterId) || {}).name) || "Der bisherige Fahrer"} fährt danach wieder mit ${kz(fz)}. Die Panne ist damit abgeschlossen.`, schritte: [] };
  if (WIEDER(was)) { const l = []; for (const b of verliert) if (!l.length && await passt(b)) l.push(b); verliert.splice(0, verliert.length, ...l); }
  for (const b of verliert) {
    const l = STEHT(was) ? b.tage.filter((t) => t.datum >= W.heute) : tage(b, W); if (!l.length) continue; const wo = [...new Set(l.map((t) => txt(t.baustelle)).filter(Boolean))].slice(0, 2).join(", "), basis = `Ist ${wann(l)} mit Auto eingeplant${wo ? ` (${wo})` : ""}`;
    if (b.motive.includes("fuehrerschein")) { teile.push({ key: b.schluessel, label: b.name, text: `${basis} und hat keinen gültigen Führerschein in der App.` }); continue; }
    const frei1 = b.maId ? (WIEDER(was) ? [await passt(b)] : await suche({ q: nachQ, F: belegt, b: abHeute(b), ausser: d.fahrzeugId ? [d.fahrzeugId] : [] })).filter((v) => !vergeben.some((x) => x.id === v.fahrzeugId && x.maId !== b.maId && x.von <= b.bis && x.bis >= b.von)) : [];
    const wahl = frei1.find((v) => vergeben.some((x) => x.id === v.fahrzeugId && x.maId === b.maId)) || frei1[0], f = wahl && L(W.fuhr.fahrzeuge).find((x) => x.id === wahl.fahrzeugId);
    if (f) { vergeben.push({ id: f.id, maId: b.maId, von: b.von, bis: b.bis }); const schritt = STEHT(was) ? { ursache: "fahrzeug", loesung: "fahrzeug-tauschen", dinge: [{ id: `fahrzeug:${d.fahrzeugId}`, grund: "Panne" }], eingabe: f.id } : { ursache: "fahrzeug", loesung: "fahrzeug-bedarf-wahl", dinge: [{ id: b.schluessel, name: b.name }], eingabe: f.id }; if (!STEHT(was)) schritte.push(schritt); else if (!schritte.length && fz && fz.mitarbeiterId === b.maId) schritte.push(schritt); const w = `${kz(f)} an ${b.name} geben`; if (!woerter.includes(w)) woerter.push(w); }
    teile.push({ key: b.schluessel, label: b.name, text: `${basis}. ${f ? `Frei ist ${kz(f)}.` : `Kein freies Fahrzeug mit ${b.plaetzeNoetig} ${n1(b.plaetzeNoetig, "Platz", "Plätzen")}.`}` });
  }
  // Fahrten, in denen genau dieses Auto steht : sie bekommen ein anderes, wenn das Profil das darf
  const fahrten = was === "fz_weg" || was === "fz_panne" ? belegt.filter((x) => x.fahrzeugId === d.fahrzeugId && x.datum >= W.heute) : [], fTage = new Set(fahrten.map((x) => x.datum)).size;
  if (fahrten.length) { teile.push({ key: "fahrten", label: "Fahrgemeinschaft", text: `An ${fTage} ${n1(fTage, "Tag ist", "Tagen ist")} dieses Auto für eine Fahrt eingetragen, zuerst am ${anzeigeTag(fahrten.map((x) => x.datum).sort()[0])}.` }); schritte.push({ ursache: "fahrzeug", loesung: "fahrzeug-fahrt-wagen", dinge: fahrten.slice(0, 40).map((x) => ({ id: `${x.hand ? "fahrt" : "fg"}:${x.id}` })), extra: "Die eingetragenen Fahrten bekommen ein freies Auto." }); }
  const zahl = new Set(verliert.map((b) => b.maId || b.name)).size, gut = [...new Map(gewinnt.map((b) => [b.maId || b.name, `${b.name} hat danach ein Fahrzeug für ${b.tage.length} ${n1(b.tage.length, "geplanten Tag", "geplante Tage")}.`])).values()];
  if (!teile.length) return { art: "ruhig", satz: gut.length ? gut.slice(0, 2).join(" ") : RUHIG[was] || `Niemand, der diese oder nächste Woche mit Auto eingeplant ist, verliert dadurch sein Fahrzeug.`, schritte: [] };
  for (const g of gut) teile.push({ key: `gut-${g}`, label: "Dafür", text: g });
  const name = zahl === 1 ? (verliert[0] || {}).name : "", l1 = zahl === 1 ? verliert.flatMap((b) => (STEHT(was) ? b.tage.filter((t) => t.datum >= W.heute) : tage(b, W))) : [];
  const kopf = zahl ? { zahl: name || `${zahl} Personen`, was: STEHT(was) ? `${n1(zahl, "fährt", "fahren")}${l1.length ? ` ${wann(l1)}` : ""} mit ${kz(fz)}${was === "fz_police_weg" ? ", das dann keinen gültigen Vertrag mehr hat" : ""}` : `${n1(zahl, "hat", "haben")}${l1.length ? ` ${wann(l1)}` : " diese oder nächste Woche"} kein Fahrzeug` } : { zahl: `${fTage} ${n1(fTage, "Tag", "Tage")}`, was: `mit einer Fahrt in ${kz(fz)}, die ${n1(fTage, "braucht", "brauchen")} dann ein anderes Auto` };
  return { art: "folgen", ...kopf, loesung: woerter.length ? { da: true, satz: woerter.length > 1 ? `Gleich mit erledigen: ${woerter.join(", ")}.` : `${woerter[0].split(" an ")[0]} ist frei.` } : { da: false, satz: zahl ? "Gerade ist kein passendes Fahrzeug frei." : "Die Fahrgemeinschaft zeigt sie danach unter „Fahrzeug-Problem“." }, satz: "", teile, dazu: [], wer: [], kosten: "", nichtGelesen: [], schritte, knopf: woerter.length === 1 ? woerter[0] : schritte.length ? "Ersatzautos geben" : "" };
}
const RUHIG = { fz_anfrage: "Im Wochenplan ist diese Person diese und nächste Woche ohne Auto eingeplant.", fz_repariert: "Das Fahrzeug ist danach wieder frei. Im Wochenplan fehlt gerade niemandem ein Auto.", fz_wieder_da: "Das Fahrzeug ist danach frei. Im Wochenplan fehlt gerade niemandem ein Auto.", fz_police_weg: "Für dieses Fahrzeug bleibt ein gültiger Vertrag.", fz_panne: "Diese und nächste Woche ist niemand mit diesem Fahrzeug eingeplant." };
