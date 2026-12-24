// ============================================================
//  S5 · 24.12.2026 — « Nimm Max morgen aus dem Plan » und « Verschiebe Max morgen nach Kandel ».
//  Dieselbe Tür wie « Tausche … » (planTausch.js) : nichts ohne das Ja, ein abgeschlossener Monat bewegt sich nicht, beide Zellen in einem
//  Schritt oder keine, der Server bestätigt, die Spur nennt, wer Ja gesagt hat, und das Rückgängig stellt den genauen Stand wieder her.
//  Wer schon zugesagt hatte, bekommt Bescheid, wie beim Entfernen von Hand. Die neue Schicht geht mit « Plan senden » an die Person.
// ============================================================
import { clean } from "../format.js"; import { isoDay, dayDate } from "../dates.js"; import { niemandVorOrt } from "../woche.js"; import { personDerZelle, maSuchen, leereZelle } from "../../modules/einsatzsteuerung/logic.js";
import { NAMEN, TAUSCH_REFUS, bildDer, beideSchreiben, patchen, heimholen, traegt, tuerPruefen, monatPruefen, wirf } from "./planTausch.js";

const R = (code, text) => Object.freeze({ code, text }), nein = (refus) => ({ ok: false, refus }), klein = (s) => clean(s).toLowerCase();
export const RAUS_REFUS = Object.freeze({
  unbekannt: R("person_unbekannt", "Diesen Namen gibt es nicht, oder er gehört mehreren Mitarbeitern."),
  nicht_geplant: R("nicht_geplant", "Die Person ist an diesem Tag nicht eingeplant."),
  mehrere: R("mehrere_schichten", "Die Person hat an diesem Tag mehrere Schichten. Nenn bitte die Baustelle dazu."),
  vertreten: R("vertreten", "In dieser Zeile ist schon jemand anderes abgerechnet. Das änderst du im Wochenplan selbst."),
  schon_da: R("schon_da", "Die Person steht an diesem Tag schon auf dieser Baustelle."),
});
export const istRaus = (a) => !!a && (clean(a.was) === "raus" || clean(a.was) === "versetze");

/** Wo die Person an diesem Tag steht. `ort` : nur diese Baustelle zählt. */
export function rausPlatz({ weeks, args, stammdaten } = {}) {
  const l = maSuchen(stammdaten, clean(args && args.person)); if (l.length !== 1) return nein(RAUS_REFUS.unbekannt); const ma = l[0], iso = clean(args.iso); if (!iso) return nein(TAUSCH_REFUS.ohne_tag);
  let wi = -1, tag = -1; (weeks || []).forEach((w, i) => { for (let t = 0; t < 7; t += 1) if (wi < 0 && w && isoDay(dayDate(w.monday, t)) === iso) { wi = i; tag = t; } }); if (wi < 0) return nein(TAUSCH_REFUS.keine_woche);
  const da = []; (weeks[wi].blocks || []).forEach((k, bi) => {
    if (!k || niemandVorOrt((((k.days || [])[tag]) || {}).status)) return; const baustelle = clean((k.titles || [])[tag]);
    (k.pers || []).forEach((p, pi) => {
      const z = p && p.perDay ? p.perDay[tag] : null; if (!z || !(clean(z.gemeldet) || clean(z.abgerechnet))) return;
      const wer = [personDerZelle(stammdaten, z).ma, personDerZelle(stammdaten, { gemeldet: z.gemeldet, maId: z.maId }).ma]; if (wer.some((m) => m && clean(m.id) === clean(ma.id))) da.push({ bi, pi, z, baustelle });
    });
  });
  const hier = clean(args.ort) ? da.filter((x) => klein(x.baustelle) === klein(args.ort)) : da; if (!hier.length) return nein(RAUS_REFUS.nicht_geplant); if (hier.length > 1) return nein(RAUS_REFUS.mehrere);
  const p = hier[0]; if (clean(p.z.abgerechnet) && klein(p.z.abgerechnet) !== klein(p.z.gemeldet)) return nein(RAUS_REFUS.vertreten);
  return { ok: true, wi, tag, iso, weekTag: weeks[wi].tag, datum: dayDate(weeks[wi].monday, tag), ma, p };
}
const seite = (p, tag, name, maId, patch) => ({ bi: p.bi, pi: p.pi, baustelle: p.baustelle, funktion: clean(p.z.funktion), name, maId, patch, bild: bildDer(p.z), davor: Object.keys(patch).map((k) => [k, Object.prototype.hasOwnProperty.call(p.z, k), p.z[k]]) });
/** Die Woche, wie sie ohne diese eine Zelle wäre (Kopie). */
export const wocheOhne = (w, { bi, pi }, tag) => ({ ...w, blocks: w.blocks.map((b, i) => (i !== bi ? b : { ...b, pers: b.pers.map((z, j) => (j !== pi ? z : { ...z, perDay: z.perDay.map((c, d) => (d !== tag ? c : { ...c, ...Object.fromEntries(NAMEN.filter((k) => k in c).map((k) => [k, ""])) })) })) })) });

/** Was geschrieben würde, rein. `einplanen` : planSchichtVorbereiten (planTuer.js) ; sie urteilt über den neuen Platz mit allen Regeln von « Plane … ein ». */
export function rausVorbereiten({ weeks, args, stammdaten, darf, einplanen, jetzt, zeileNeu = false } = {}) {
  const r = rausPlatz({ weeks, args, stammdaten }); if (!r.ok) return r; const name = clean(r.ma.name), maId = clean(r.ma.id), { p, tag } = r;
  const weg = seite(p, tag, name, maId, Object.fromEntries(NAMEN.filter((k) => clean(p.z[k])).map((k) => [k, ""]))), kopf = { ok: true, art: "raus", wi: r.wi, tag, iso: r.iso, weekTag: r.weekTag, datum: r.datum, person: name, maId };
  if (clean(args.was) === "raus") return { ...kopf, seiten: [weg] };
  const ziel = clean(args.ziel); if (klein(ziel) === klein(p.baustelle)) return nein(RAUS_REFUS.schon_da);
  const ohne = weeks.map((w, i) => (i === r.wi ? wocheOhne(w, p, tag) : w)), such = (funktion) => einplanen({ weeks: ohne, args: { was: "plane", person: name, ort: ziel, zeit: { iso: r.iso }, funktion }, stammdaten, darf, jetzt, zeileNeu });
  let n = such(clean(args.funktion) || clean(p.z.funktion) || null); if (!n.ok && n.refus && n.refus.code === "keine_zeile" && !clean(args.funktion)) n = such(null);   // andere Funktion auf der neuen Baustelle : die Karte nennt sie vor dem Ja
  if (!n.ok) return n; const z = n.neueZeile ? leereZelle() : weeks[r.wi].blocks[n.bi].pers[n.pi].perDay[tag];
  return { ...kopf, seiten: [weg, { ...seite({ bi: n.bi, pi: n.pi, baustelle: n.baustelle, z }, tag, name, maId, n.patch), ...(n.patch.funktion ? { funktion: n.funktion } : {}), ...(n.neueZeile ? { neueZeile: true } : {}) }] };
}

/** Hatte die Person für diese Schicht zugesagt? Nicht lesbar : nein, wie beim Rückgängig (planZurueck.js). */
async function zugesagt(h, r) {
  try {
    const s = r.seiten[0]; if (typeof h.bestaetigt === "function") return (await h.bestaetigt({ weekTag: r.weekTag, block: s.bi, tag: r.tag, zeile: s.pi, maId: r.maId })) === true;
    const week = h.weeks()[r.wi], [{ bestaetigungRepository }, { wochenStatus }] = await Promise.all([import("../../modules/bestaetigung/repository.js"), import("../../modules/bestaetigung/logic.js")]);
    const d = (await bestaetigungRepository.list(week.tag)) || {}, st = wochenStatus(week, d.conf, d.conf2).get(`${week.tag}_${s.bi}_${r.tag}_${s.pi}`); return !!st && (st.st === "bestaetigt" || st.st === "geaendert");
  } catch { return false; }
}
async function spur(h, r, von, zurueck) {
  let ok = true;
  for (const [i, s] of r.seiten.entries()) { const kommt = (i === 1) !== zurueck;
    try { await h.logEreignis({ domaene: "plan", aktion: kommt ? "schicht_zugewiesen" : "schicht_entfernt", akteur: "Wily", ref: r.weekTag, vorher: kommt ? null : r.person, nachher: kommt ? r.person : null,
      details: { woche: r.weekTag, block: s.bi, tag: r.tag, baustelle: s.baustelle || null, funktion: s.funktion || null, maId: r.maId, ueber: "assistent", ...(r.seiten.length > 1 ? { versetzt: true } : {}), ...(zurueck ? { rueckgaengig: true } : {}), freigegebenVon: clean(von) } }); } catch { ok = false; } }
  return ok;
}
async function bescheid(h, r, s, war) {
  if (typeof h.sende !== "function" || !r.maId) return false; let ging = false;
  if (war) try { await h.sende({ id: `schicht-entfernt:${r.weekTag}:${s.bi}:${r.tag}:${s.pi}:${r.maId}`, an: "ma:" + r.maId, typ: "schicht_entfernt", prioritaet: "kritisch", titel: "Aus Schicht entfernt",
    text: `${s.baustelle || "—"} — du bist für diesen Einsatz NICHT mehr eingeplant.`, ziel: { tab: "plan", wi: r.wi, weekTag: r.weekTag, block: s.bi, tag: r.tag } }); ging = true; } catch { ging = false; }
  try { const { schichtGlockenErledigen } = await import("../../modules/notifications/repository.js"); await schichtGlockenErledigen(r.maId, { weekTag: r.weekTag, block: s.bi, tag: r.tag }); } catch { /* der Plan ist schon geschrieben */ }
  return ging;
}
/** Der Hinweg, gerufen von `planSchreiben`. */
export async function rausSchreiben(h, args, einplanen) {
  tuerPruefen(h, args.von); const r = rausVorbereiten({ weeks: h.weeks ? h.weeks() : [], args, stammdaten: h.stammdaten ? h.stammdaten() : null, darf: h.darf, einplanen, jetzt: h.jetzt ? h.jetzt() : undefined, zeileNeu: h.zeileNeu === true }); if (!r.ok) wirf(r.refus);
  await monatPruefen(h, r.datum); const war = await zugesagt(h, r);
  await beideSchreiben(h, r, (z, s) => bildDer(z) === s.bild, patchen, heimholen); const ok = await spur(h, r, args.von, false);
  return { ok: true, art: "raus", raus: r, spur: ok, glocke: await bescheid(h, r, r.seiten[0], war) };
}
/** Der Rückweg, gerufen von `planZuruecknehmen` : nur wenn die Zeilen noch tragen, was Wily geschrieben hat. */
export async function rausZuruecknehmen(h, args) {
  tuerPruefen(h, args.von); const r0 = args.ergebnis.raus, wi = (h.weeks ? h.weeks() : []).findIndex((w) => w && w.tag === r0.weekTag); if (wi < 0) wirf(TAUSCH_REFUS.keine_woche);
  const r = { ...r0, wi }; await monatPruefen(h, r.datum); await beideSchreiben(h, r, traegt, heimholen, patchen); return { ok: true, person: r.person, spur: await spur(h, r, args.von, true), glocke: false };
}
