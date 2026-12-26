// ============================================================
//  T5 · L'ERSATZ SANS BUREAU OUVERT, LOT 1 : À BLANC (24.12.2026, ZWILLING-SMART-3 ; oui de COORD à 23:04 ; plan : prets/SMART3-OHNE-BUERO-PLAN-1224.md).
//  Au moment où un ordre « Ersatz über die Ersatzkette einplanen » (niveau 4) arrive à la fin de son délai, le serveur lit, juge avec les règles de l'app et note
//  « j'aurais écrit » ou « je n'aurais pas écrit, parce que … ». IL N'ÉCRIT JAMAIS DANS LE PLAN, ne touche pas l'ordre, n'envoie rien.
//  Les règles sont celles de l'app, importées : ersatz.pruefen (la main), darfEingeplantWerden (la porte du Wochenplan), ersatzEinsetzen (la chaîne).
//  Une source non lue : « nicht_gelesen », jamais « passt ».
//  Clé zwilling:ersatz_server_1224 éteinte : seule la carte des clés est lue.
// ============================================================
import { ersatz } from "../../../src/modules/planspiel1215/host/plan1222/hand/handgriffe/plan.js";
import { ART } from "../../../src/modules/planspiel1215/host/plan1222/hand/_vertrag.js";
import { tagIso } from "../../../src/modules/planspiel1215/host/plan1222/hand/form.js";
import { aktionAus, genauWarum } from "../../../src/modules/zwillingNacht/ersatzTun.js";
import { schichtBeginn } from "../../../src/modules/zwillingNacht/frist.js";
import { darfEingeplantWerden, personDerZelle, planungsKontext } from "../../../src/modules/einsatzsteuerung/logic.js";
import { arbzgMapGeregelt } from "../../../src/modules/assistent/arbzgRegelung.js";
import { planLage, ersatzEinsetzen } from "../../../src/lib/ketten/planErsatz.js";
import { ersatzKontext } from "../../../src/lib/ketten/kontext.js";
import { schalterLeserSetzen } from "../../../src/lib/schalterKarte.js";

export const ERSATZ_SERVER_SCHALTER = "zwilling:ersatz_server_1224";
export const FUNKTION_VERSION = "zwilling-ersatz 2026-12-26.1";
const karteNorm = (k) => (k && typeof k === "object" && !Array.isArray(k) ? k : {}), objekt = (x) => !!x && typeof x === "object" && !Array.isArray(x);

/** La fenêtre que la coque prête à la main (App.jsx, planTuerDarf et handFensterLeihen), bâtie sur ce que le serveur a lu. null : une source manque. */
export function fensterBauen(stand, week) {
  if (!week || !stand || !objekt(stand.sd) || !(stand.sd.mitarbeiter || []).length || !objekt(stand.verf)) return null;
  if (![stand.antraege, stand.qualis, stand.maDokumente, stand.dokumentTypen, stand.schulungen].every(Array.isArray)) return null;
  const k = planungsKontext({ stammdaten: stand.sd, maDokumente: stand.maDokumente, dokumentTypen: stand.dokumentTypen, maFunktionen: stand.maFunktionen, antraege: stand.antraege,
    schulungen: stand.schulungen, verfuegbarkeit: stand.verf, qualis: stand.qualis, arbzg: arbzgMapGeregelt(week), unterkuenfte: [] });   // les Unterkünfte ne sont pas lues par la porte
  return { weeks: stand.weeks, week, stammdaten: stand.sd, antraege: stand.antraege, updateWeek: () => {},
    darf: (name, datum, funktion, zweitfunktion = "") => darfEingeplantWerden(personDerZelle(stand.sd, { gemeldet: name }).ma, { datum, funktion, name, zweitfunktion }, k) };
}
const nein = (grund) => ({ urteil: "nicht", grund });

/** Un ordre → { urteil: "eingesetzt" | "nicht", grund } ; les raisons portent les noms de NICHT_GESCHRIEBEN (ersatzTun.js), plus « stopp » et « monat_zu », jugés par la base. */
export function ersatzUrteil(auftrag, stand, jetzt) {
  const e = auftrag.entwurf || {};
  if (auftrag.stopp === true) return nein("stopp");
  const woche = (stand.weeks || []).find((w) => w && w.tag === e.weekTag), f = fensterBauen(stand, woche);
  if (!f) return nein("nicht_gelesen");
  const a = aktionAus(e, stand, ART); if (a.fehlt) return nein(a.fehlt);
  const w = a.aktion.werte, b = schichtBeginn(woche, e); if (b && b.mitUhr && b.ms <= jetzt) return nein("begonnen");
  const l = planLage(woche, w), lage = l ? { ...l, datum: tagIso(woche.monday, w.tag) } : { abwesender: "", funktion: "", datum: "" }, u = ersatz.pruefen(w, lage, { fenster: () => f });
  if (u) return nein(typeof u === "string" ? genauWarum("gesperrt", u) : u.veraltet ? "veraltet" : "nicht_gelesen");
  if (auftrag.monat_zu === true) return nein("monat_zu");
  const ort = { block: w.block, tag: w.tag, pi: w.pi };
  if (ersatzKontext({ week: woche, ...ort, ersatz: w.ersatz, ersatzMaId: w.ersatzMaId, datum: lage.datum }).refus) return nein("sonst");
  if (ersatzEinsetzen(woche, { ...ort, abwesender: w.abwesender, ersatz: w.ersatz, ersatzMaId: w.ersatzMaId }).refus) return nein("sonst");
  return { urteil: "eingesetzt", grund: null };
}

/** Un appel. nehmen() → { auftraege: [{ id, entwurf, stopp, monat_zu }], marke } ; speichern(marke, zeilen). Une lecture tombée : « nicht_gelesen » pour chacun, l'ordre n'a pas bougé. */
export async function ersatzLauf({ karteLesen, standHolen, nehmen, speichern, jetzt = Date.now, uhr = () => performance.now() }) {
  let karte; try { karte = karteNorm(await karteLesen()); } catch { return { aus: true, grund: "read_from nicht lesbar" }; }
  if (karte[ERSATZ_SERVER_SCHALTER] !== "an") return { aus: true };
  const n = await nehmen(), l = (n && n.auftraege) || []; if (!l.length) return { aus: false, auftraege: 0 };
  schalterLeserSetzen(() => karte);
  const t0 = uhr(); let stand = null;
  try { stand = await standHolen({ karte, weekTags: [...new Set(l.map((a) => (a.entwurf || {}).weekTag).filter(Boolean))] }); } catch (e) { console.warn("[ersatz-server] nicht gelesen", e); }
  const lesen = Math.round(uhr() - t0);
  const zeilen = l.map((a) => { const t = uhr(); let r; try { r = stand ? ersatzUrteil(a, stand, jetzt()) : nein("nicht_gelesen"); } catch (e) { console.warn("[ersatz-server] nicht beurteilt", e); r = nein("abbruch"); } return { id: a.id, ...r, lese_ms: lesen, rechen_ms: Math.round(uhr() - t) }; });
  const r = await speichern(n.marke, zeilen);
  return { aus: false, auftraege: l.length, gespeichert: (r && r.gespeichert) || 0, eingesetzt: zeilen.filter((z) => z.urteil === "eingesetzt").length, ms: Math.round(uhr() - t0) };
}

/** MESURE (clé service seulement, {"messen":true}) : lit une semaine et passe chaque case occupée par la porte. N'écrit rien, ne rend que des nombres. Vaut aussi clé éteinte. */
export async function ersatzMessen({ karteLesen, standHolen, weekTag, uhr = () => performance.now() }) {
  const karte = karteNorm(await karteLesen()), t0 = uhr(); schalterLeserSetzen(() => karte);
  const stand = await standHolen({ karte, weekTags: [weekTag] }), t1 = uhr(), week = stand.weeks[0], f = fensterBauen(stand, week), leute = (stand.sd.mitarbeiter || []).filter((m) => m && m.name);
  let n = 0, ja = 0, max = 0; const t2 = uhr();
  if (f) (week.blocks || []).forEach((b, block) => (b.pers || []).forEach((_, pi) => { for (let tag = 0; tag < 7; tag += 1) {
    const l = planLage(week, { block, tag, pi }); if (!l || !l.abwesender) continue;
    const t = uhr(), m = leute[(n * 7) % leute.length], [j, mo, d] = tagIso(week.monday, tag).split("-").map(Number), r = f.darf(m.name, new Date(j, mo - 1, d), l.funktion); n += 1; if (r.erlaubt) ja += 1; max = Math.max(max, uhr() - t);
  } }));
  const r1 = (x) => Math.round(x * 10) / 10;
  return { messen: true, gelesen: !!f, personen: leute.length, zellen: n, erlaubt: ja, ms: { lesen: Math.round(t1 - t0), je_zelle: n ? r1((uhr() - t2) / n) : 0, max: r1(max) } };
}
