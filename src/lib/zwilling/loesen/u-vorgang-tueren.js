// ============================================================
//  DER ZWILLING LÖST · AUFGABE ÜBERFÄLLIG UND PLANUNGSFALL, DIE TÜREN (A1, 25.12.2026). Die Aufgabe : Koordination, mit ihrem Rückweg (rueckweg1224.js).
//  Der Planungsfall : dieselbe Suche wie « Person fehlt » (zwillingFolgen/ersatzLoesen.js), danach ist der Fall entschieden (bestaetigung/rueckweg1224.js).
//  Jede Tür liest frisch und sagt für jedes Ding, was nicht ging.
// ============================================================
import { darfSchreiben } from "../../roles.js"; import { anzeigeTag, berlinTag, dayDate, isoDay } from "../../dates.js";
import { VORGANG_TUER as T, vorgangWissenSetzen } from "./u-vorgang.js"; import { DIENST, nichts, uhr, viele } from "./vertrag.js"; import { hausJetzt } from "./haus.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v ?? "").trim(), rest = (id) => txt(id).slice(txt(id).indexOf(":") + 1), RUECK = "Im Zwilling zurückgenommen", UNGELESEN = "Gerade nicht gelesen. Es wurde nichts geändert.", WEG = "Diese Aufgabe gibt es nicht mehr.", FERTIG = "Diese Aufgabe ist schon erledigt.", FALL_WEG = "Dieser Fall ist schon entschieden.", KEIN_RECHT = "Dein Profil darf das nicht schreiben. Gib es als Aufgabe weiter.";
const wort = (e) => txt((e && e.message) || e) || "Unbekannter Fehler", OFFEN = ["offen", "zugewiesen", "in_arbeit", "blockiert", "unzureichend"];
const darf = (b, wer) => { try { return darfSchreiben(b, wer.drole, wer.schreibRechte || undefined); } catch { return false; } };
async function einzeln(dinge, tun) { const getan = [], nicht = []; for (const id of L(dinge)) { try { const g = await tun(id); if (g) nicht.push([id, g]); else getan.push(id); } catch (e) { nicht.push([id, wort(e)]); } } return { getan, nicht }; }
const fertig = (r, text, wer, mehr = {}) => ({ ...r, text: r.getan.length ? `${text}, ${uhr(wer.jetzt)}` : (r.nicht[0] || [])[1] || "Nichts geändert.", zurueck: null, ...(r.getan.length ? mehr : {}) });

/** Was die Türen lesen und schreiben (Bänke : eigene, nie die echte Datenbank). */
export const VORGANG_HAUS = Object.freeze({
  async koordination() { return (await import("../../../modules/koordination/repository.js")).koordinationRepository; },
  async regeln() { const [a, b] = await Promise.all([import("../../../modules/todo/aufgabe.js"), import("../../../modules/koordination/logic.js")]); return { adresse: a.erinnerungsAdresse, melden: b.darfAufgabeMelden }; },
  async glocke() { return (await import("../../../modules/notifications/repository.js")).notificationsRepository; },
  async faelle() { return (await import("../../../modules/bestaetigung/repository.js")).rueckRepository.offeneFaelleAlle(); },
  async fallweg() { return (await import("../../../modules/bestaetigung/rueckweg1224.js")).bestaetigungRueckweg; },
  async motor() { return import("../../../modules/zwillingFolgen/ersatzLoesen.js"); },
  weeks() { const h = hausJetzt(), w = h && (typeof h.welt === "function" ? h.welt() : h.welt); return ((w || {}).data || {}).weeks || null; },
});

// ---------- Aufgabe ----------
async function aufgaben(H, wer) { const repo = await H.koordination(), s = await repo.uebersicht({ drole: wer.drole }); return s && !s.leseFehler && Array.isArray(s.todos) ? { repo, von: (id) => s.todos.find((t) => t && txt(t.id) === rest(id)) } : null; }
const eigen = (t, wer) => (txt(t.besitzerRolle) ? t.besitzerRolle === wer.drole : !!wer.id && txt(t.besitzerId) === txt(wer.id));
/** Durch die Tür der Koordination, mit dem Bild von vorher. */
async function stellen(dinge, status, wer, H) {
  const A = await aufgaben(H, wer); if (!A) return null; const bilder = [];
  const r = await einzeln(dinge, async (id) => { const t = A.von(id); if (!t) return WEG; if (!OFFEN.includes(t.status || "offen")) return FERTIG; const { bild } = await A.repo.mitRueckweg({ liste: "todos", id: t.id, tuer: "todoStatus", args: [{ id: t.id, status, wer: wer.name, rolle: wer.drole, konto: wer.id || "" }] }); if (bild) bilder.push({ ding: id, id: t.id, bild }); return ""; });
  return { r, zurueck: bilder.length ? { porte: T.ZURUECK, args: { bilder } } : null };
}
async function erledigt({ dinge }, wer, H) { const x = await stellen(dinge, "erledigt", wer, H); return x ? fertig(x.r, x.r.getan.length === 1 ? "Erledigt gemeldet" : `${x.r.getan.length} Aufgaben erledigt gemeldet`, wer, { zurueck: x.zurueck }) : nichts(dinge, UNGELESEN); }
async function weiter({ dinge }, wer, H) { const x = await stellen(dinge, "in_arbeit", wer, H); return x ? fertig(x.r, "Wieder in Arbeit", wer, { zurueck: x.zurueck }) : nichts(dinge, UNGELESEN); }
async function erinnern({ dinge }, wer, H) {
  const A = await aufgaben(H, wer); if (!A) return nichts(dinge, UNGELESEN); const { adresse } = await H.regeln(), G = await H.glocke(), je = new Map(), nicht = [], getan = [], glocken = [], namen = [], heute = berlinTag(wer.jetzt);
  for (const id of L(dinge)) { const t = A.von(id), an = t && adresse(t); if (!t) nicht.push([id, WEG]); else if (!OFFEN.includes(t.status || "offen")) nicht.push([id, FERTIG]); else if (!an) nicht.push([id, "Für diese Aufgabe ist noch niemand zuständig. Gib sie an eine Abteilung."]); else je.set(an, [...(je.get(an) || []), { id, t }]); }
  for (const [an, l] of je) {
    const zeile = ({ t }) => { const f = txt(t.deadline).slice(0, 10); return `${txt(t.titel)}${f ? (f < heute ? `, überfällig seit ${anzeigeTag(f)}` : `, bis ${anzeigeTag(f)}`) : ""}`; }, id = `zwilling-aufgabe:${an}:${wer.jetzt.toISOString().slice(0, 16)}`;
    try { await G.sende({ id, an, typ: "aufgabe_erinnerung", prioritaet: "wichtig", titel: l.length === 1 ? "Bitte erledigen" : `Bitte ${l.length} Aufgaben erledigen`, text: `${l.map(zeile).join("; ")}.`, ziel: { view: "todos" } }); glocken.push(id); getan.push(...l.map((x) => x.id)); namen.push(txt(l[0].t.besitzerName) || (DIENST[l[0].t.besitzerRolle] || "").replace(/^(?:die|den|das) /u, "")); } catch (e) { nicht.push(...l.map((x) => [x.id, wort(e)])); }
  }
  return fertig({ getan, nicht }, "Erinnert", wer, { namen: [...new Set(namen.filter(Boolean))], zurueck: { porte: T.ZURUECK, args: { glocken, dinge: getan } } });
}
/** Ein Feld der Aufgabe ändern ; zurück nur, wenn dort noch steht, was dieser Druck geschrieben hat. */
async function aendern(dinge, neu, wer, H, vorher) {
  const A = await aufgaben(H, wer); if (!A) return null; const alt = [];
  const r = await einzeln(dinge, async (id) => { const t = A.von(id); if (!t) return WEG; if (!OFFEN.includes(t.status || "offen")) return FERTIG; const g = vorher(t); if (g) return g; const e = await A.repo.todoSpeichern({ id: t.id, ...neu }); alt.push({ ding: id, id: t.id, neu, alt: Object.fromEntries(Object.keys(neu).map((k) => [k, t[k] ?? null])) }); return e ? "" : WEG; });
  return { r, zurueck: alt.length ? { porte: T.ZURUECK, args: { felder: alt } } : null };
}
async function frist({ dinge, eingabe }, wer, H) {
  const tag = txt(eingabe).slice(0, 10); if (!/^\d{4}-\d\d-\d\d$/u.test(tag)) return nichts(dinge, "Bitte gib den neuen Tag an."); if (tag < berlinTag(wer.jetzt)) return nichts(dinge, "Dieser Tag ist schon vorbei.");
  const x = await aendern(dinge, { deadline: tag }, wer, H, (t) => (txt(t.deadline).slice(0, 10) === tag ? "Diese Frist steht dort schon." : "")); return x ? fertig(x.r, `Neue Frist ${anzeigeTag(tag)}`, wer, { zurueck: x.zurueck }) : nichts(dinge, UNGELESEN);
}
async function geben({ dinge, eingabe }, wer, H) {
  const an = txt(eingabe); if (!DIENST[an]) return nichts(dinge, "Bitte wähle eine Abteilung.");
  const x = await aendern(dinge, { besitzerRolle: an, besitzerId: null, besitzerName: null, quelle: an === wer.drole ? "selbst" : "zugewiesen", zugewiesenVon: an === wer.drole ? null : wer.drole }, wer, H, (t) => (t.besitzerRolle === an ? "Die Aufgabe liegt schon dort." : "")); return x ? fertig(x.r, an === wer.drole ? "In deinen Aufgaben" : `An ${DIENST[an]} gegeben`, wer, { zurueck: x.zurueck }) : nichts(dinge, UNGELESEN);
}

// ---------- Planungsfall ----------
const fallSchicht = (f, weeks) => { const m = /^b(\d+):t([0-6])(?::|$)/u.exec(txt(f.schichtKey)), w = m && weeks.find((x) => x && x.monday && txt(x.tag) === txt(f.tag)); return w ? `schicht:${isoDay(dayDate(w.monday, 0))}:${m[1]}-${m[2]}` : ""; };
/** Je Fall die Schicht dahinter und der beste Ersatz ; ohne kommende Schicht oder ohne freie Person : keiner. */
async function faelleLesen(dinge, H, mitErsatz) {
  const alle = await H.faelle(); if (!Array.isArray(alle)) return null; const von = (id) => alle.find((f) => txt(f.id) === rest(id)), weeks = H.weeks(), je = new Map();
  for (const id of L(dinge)) { const f = von(id); je.set(id, { f, schicht: f && Array.isArray(weeks) ? fallSchicht(f, weeks) : "" }); }
  const l = [...new Set([...je.values()].map((x) => x.schicht).filter(Boolean))]; const r = mitErsatz && l.length ? await (await H.motor()).ersatzWege(l.map((id) => ({ id }))) : null;
  for (const x of je.values()) x.weg = r && x.schicht && r.je[x.schicht] ? L(r.je[x.schicht].wege)[0] || null : null; for (const x of je.values()) x.grund = r && x.schicht && r.je[x.schicht] ? txt(r.je[x.schicht].grund) : ""; return je;
}
async function abschliessen(je, dinge, wer, H) { const F = await H.fallweg(), bilder = []; const r = await einzeln(dinge, async (id) => { const { f } = je.get(id); if (!f) return FALL_WEG; const { bild } = await F.fallErledigt(f.id, wer.name); if (bild) bilder.push({ ding: id, id: f.id, bild }); return ""; }); return { r, faelle: bilder }; }
async function geklaert({ dinge }, wer, H) { const je = await faelleLesen(dinge, H, false); if (!je) return nichts(dinge, UNGELESEN); const x = await abschliessen(je, dinge, wer, H); return fertig(x.r, x.r.getan.length === 1 ? "Als entschieden markiert" : `${x.r.getan.length} Fälle als entschieden markiert`, wer, { zurueck: x.faelle.length ? { porte: T.ZURUECK, args: { faelle: x.faelle } } : null }); }
async function ersatz({ dinge }, wer, H) {
  if (!darf("plan", wer)) return nichts(dinge, KEIN_RECHT); const je = await faelleLesen(dinge, H, true); if (!je) return nichts(dinge, UNGELESEN); const M = await H.motor(), nicht = [], auf = new Map();
  for (const [id, x] of je) { if (!x.f) nicht.push([id, FALL_WEG]); else if (!x.weg) nicht.push([id, x.grund || "Diese Schicht ist schon vorbei oder steht nicht mehr so im Plan."]); else auf.set(x.schicht, { ding: x.schicht, weg: x.weg }); }
  if (!auf.size) return { getan: [], nicht, text: nicht[0][1], zurueck: null }; const e = await M.wegeTun([...auf.values()]), gut = [...je].filter(([, x]) => x.weg && e.getan.includes(x.schicht)).map(([id]) => id); for (const [id, x] of je) if (x.weg && !gut.includes(id)) nicht.push([id, (e.nicht.find(([s]) => s === x.schicht) || [])[1] || "Nicht eingetragen."]);
  const zu = gut.length && darf("bestaetigung", wer) ? await abschliessen(je, gut, wer, H) : { faelle: [] }, namen = [...new Set(e.eingesetzt.map((p) => p.name))];
  return { ...fertig({ getan: gut, nicht }, namen.length === 1 ? `${namen[0]} eingesetzt` : `${viele(namen.length, "Person", "Personen")} eingesetzt`, wer, { namen: namen.length > 1 ? namen : [], zurueck: { porte: T.ZURUECK, args: { faelle: zu.faelle, ersatz: { ergebnisse: e.ergebnisse, eingesetzt: e.eingesetzt }, dinge: gut } } }), hinweis: L(e.hinweise).join(". ") };
}

// ---------- vor den Knöpfen, und zurück ----------
async function wissen({ dinge: roh }, wer, H) {
  const dinge = L(roh).map((d) => txt(typeof d === "object" ? d.id : d)), a = dinge.filter((id) => id.startsWith("aufgabe:")), p = dinge.filter((id) => id.startsWith("planungsfall:")), je = {};
  if (a.length) { const A = await aufgaben(H, wer), R = A && (await H.regeln()); if (A) for (const id of a) { const t = A.von(id), offen = !!t && OFFEN.includes(t.status || "offen"), mein = offen && eigen(t, wer); je[id] = { offen, eigen: mein, melden: offen && R.melden(t, wer.drole), erinnern: offen && !mein && !!R.adresse(t), blockiert: offen && t.status === "blockiert" && (mein || R.melden(t, wer.drole)) }; } }
  if (p.length) { const F = await faelleLesen(p, H, darf("plan", wer)); if (F) for (const [id, x] of F) je[id] = { offen: !!x.f, ersatz: x.f && x.weg ? x.weg.namen : false }; }
  vorgangWissenSetzen(je); return null;
}
async function zurueck({ bilder, felder, glocken, faelle, ersatz: E, dinge }, wer, H) {
  let r = { getan: [], nicht: [] }, dort = ""; const dazu = (x) => { r = { getan: [...r.getan, ...x.getan], nicht: [...r.nicht, ...x.nicht] }; };
  if (E) { const M = await H.motor(), bescheid = { ja: [], nein: [] }, nein = await M.wegeZurueck(E, { bescheid }); dort = M.bescheidSatz ? M.bescheidSatz(bescheid) : ""; if (nein.length) return { getan: [], nicht: L(dinge).map((d) => [d, nein[0]]), text: nein[0], zurueck: null }; if (!L(faelle).length) dazu({ getan: L(dinge), nicht: [] }); }
  if (L(faelle).length) { const F = await H.fallweg(), je = new Map(L(faelle).map((x) => [x.ding, x])); dazu(await einzeln([...je.keys()], async (d) => { const x = je.get(d); await F.fallWiederOeffnen({ id: x.id, bild: x.bild, wer: wer.name, grund: RUECK }); return ""; })); }
  if (L(bilder).length) { const repo = await H.koordination(), je = new Map(L(bilder).map((x) => [x.ding, x])); dazu(await einzeln([...je.keys()], async (d) => { const x = je.get(d); await repo.zurueckstellen({ liste: "todos", id: x.id, bild: x.bild, wer: wer.name, grund: RUECK }); return ""; })); }
  if (L(felder).length) { const A = await aufgaben(H, wer); if (!A) return nichts(L(felder).map((x) => x.ding), UNGELESEN); const je = new Map(L(felder).map((x) => [x.ding, x])); dazu(await einzeln([...je.keys()], async (d) => { const x = je.get(d), t = A.von(d); if (!t) return WEG; if (Object.entries(x.neu).some(([k, v]) => (t[k] ?? null) !== v)) return "Das wurde inzwischen geändert. Es wird nichts überschrieben."; await A.repo.todoSpeichern({ id: x.id, ...x.alt }); return ""; })); }
  if (L(glocken).length) { const G = await H.glocke(); for (const id of glocken) await G.zurueckziehen(id); dazu({ getan: L(dinge), nicht: [] }); }
  const aus = fertig(r, "Zurückgenommen", wer); return aus.getan.length && dort ? { ...aus, text: `${aus.text}${dort}` } : aus;
}

const alle = { [T.WISSEN]: wissen, [T.ERLEDIGT]: erledigt, [T.ERINNERN]: erinnern, [T.FRIST]: frist, [T.GEBEN]: geben, [T.WEITER]: weiter, [T.ERSATZ]: ersatz, [T.GEKLAERT]: geklaert, [T.ZURUECK]: zurueck };
export const vorgangTueren = (H = VORGANG_HAUS) => Object.fromEntries(Object.entries(alle).map(([k, f]) => [k, (a, wer) => f(a || {}, wer || {}, H)]));
export const TUEREN = Object.freeze(vorgangTueren());
