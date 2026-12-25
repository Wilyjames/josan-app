// ============================================================
//  DER ZWILLING LÖST · PLAN, DIE TÜREN (A1, 24.12.2026) — jede führt zu einer Tür, die es schon gibt : Erinnerung und Rückmeldung (Bestätigungen), « Plan senden »,
//  und der Plan-Auftrag von Wily (planOrdre1224.js : geprüft, vom Server bestätigt, genau zurücknehmbar).
//  Eine Tür handelt auf GENAU die gezeigten Dinge, liest vorher frisch und sagt für jedes, was nicht ging.
//  tür(args, wer) → { getan: [id], nicht: [[id, Grund]], text, namen?, zurueck: { porte, args } | null } ; die Listen → { wahl: [[Wert, Wort, Grund]] }
//  wer = { drole, name, schreibRechte } ; der Plan und seine Türen kommen aus haus.js (Bänke : wer.haus).
// ============================================================
import { darfSchreiben } from "../../roles.js"; import { berlinTag, berlinTagPlus, anzeigeTag, isoDay, dayDate } from "../../dates.js"; import { niemandVorOrt, weekEinsaetze } from "../../woche.js"; import { funktionsCode } from "../../funktionen.js";
import { PLAN_LOESEN, planDing, zusageDing, zusageWissenSetzen } from "./u-plan.js"; import { hausJetzt } from "./haus.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v == null ? "" : v).trim(), klein = (v) => txt(v).toLowerCase(), viele = (n, ein, mehr) => `${n} ${n === 1 ? ein : mehr}`;
const wort = (e) => txt((e && e.message) || e) || "Unbekannter Fehler", uhrVon = (d) => new Date(d).toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });
const nichts = (dinge, grund) => ({ getan: [], nicht: L(dinge).map((id) => [id, grund]), text: grund, zurueck: null });
const darf = (bereich, wer) => { try { return darfSchreiben(bereich, wer.drole, wer.schreibRechte || undefined); } catch { return false; } };
const KEIN_RECHT = "Dein Profil darf das nicht schreiben. Gib es als Aufgabe weiter.", UNGELESEN = "Der Plan ist gerade nicht gelesen. Es wurde nichts geändert.", RUECK = "Im Zwilling zurückgenommen", ERINNERT_MS = 10 * 60000;
/** Was am Ende dasteht : der Erfolg mit seiner Uhrzeit, sonst der Grund. */
const fertig = (getan, nicht, text, mehr = {}) => ({ getan: [...new Set(getan)], nicht: nicht.filter(([id]) => !getan.includes(id)), text: getan.length ? text : (nicht[0] || [])[1] || "Es gab nichts zu tun.", zurueck: null, ...mehr });

/** Was die Türen lesen und schreiben (Bänke : eigene, nie die echte Datenbank). */
export const PLAN_HAUS = Object.freeze({
  jetzt: () => new Date(),
  async status(week) { const [{ bestaetigungRepository, rueckRepository }, { wochenStatus }] = await Promise.all([import("../../../modules/bestaetigung/repository.js"), import("../../../modules/bestaetigung/logic.js")]); const [d, u] = await Promise.all([bestaetigungRepository.list(week.tag), rueckRepository.uebersicht(week.tag)]); return { map: wochenStatus(week, d.conf, d.conf2), erinnerungen: u.erinnerungen }; },
  async abwesend(week) { return (await import("../../../modules/einsatzsteuerung/planSenden.js")).abwesenheitsLeser({ monday: week.monday }); },
  async gesendet(week) { const [{ stand }, { schichtFreigegeben }] = await Promise.all([import("../../../modules/assistent/handelnBueroHilfe.js"), import("../../../modules/einsatzsteuerung/planSenden.js")]), wa = await stand("state:wa", {}); return wa ? (e) => schichtFreigegeben({ tag: week.tag, monday: week.monday, name: e.name, waState: wa, maId: e.maId || null }) : null; },
  async sende(n) { return (await import("../../../modules/notifications/repository.js")).notificationsRepository.sende(n); },
  async erinnert(tag, namen, jetzt) { return (await import("../../../modules/bestaetigung/repository.js")).rueckRepository.erinnern(tag, namen, jetzt); },
  async zurueckziehen(ids) { return (await import("../../../modules/notifications/repository.js")).notificationsRepository.zurueckziehenAlle(ids); },
  async erinnertZurueck(tag, namen, ts) { return (await import("../../../modules/bestaetigung/repository.js")).rueckRepository.erinnerungZurueck(tag, namen, ts); },
  async zusagen({ week, e, wer, grund }) {
    const [B, { neueRueckmeldung }, { sKey }] = await Promise.all([import("../../../modules/bestaetigung/befehle.js"), import("../../../modules/bestaetigung/rueck.js"), import("../../../modules/bestaetigung/logic.js")]), r = neueRueckmeldung({ tag: week.tag, name: e.name, maId: e.maId || null, umfang: "schicht", schichtKey: sKey(e), antwort: "bestaetigt", grund, quelle: "manuell", erfasstVon: wer.name });
    const basis = { week, drole: wer.drole, schreibRechte: wer.schreibRechte || null }, { ergebnis: da } = await B.rueckmeldungErfassen({ ...basis, rueckmeldung: r, nachConf2: true }), id = (da && da.id) || r.id, { ergebnis, auswirkungen } = await B.rueckmeldungValidieren({ ...basis, id, entschiedenVon: wer.name, maId: e.maId || null });
    await wochenHaken(week, e.name, B.projektionAus(auswirkungen)); return ergebnis && L(ergebnis.angewendet).length ? { id } : null;
  },
  async zusageZurueck({ week, id, wer, name }) { const B = await import("../../../modules/bestaetigung/befehle.js"), { ergebnis, auswirkungen } = await B.rueckmeldungZuruecknehmen({ week, drole: wer.drole, schreibRechte: wer.schreibRechte || null, id, entschiedenVon: wer.name, grund: RUECK }); await wochenHaken(week, name, B.projektionAus(auswirkungen)); return !!ergebnis && L(ergebnis.wiederhergestellt).length > 0; },
  async neuLesen(tags) { const { queryClient } = await import("../../../data/queryClient.js"); for (const t of tags) await queryClient.invalidateQueries({ queryKey: ["bestaetigung", t] }); },
  async planLage(tag, nur) { return (await import("../../../modules/assistent/voll1224/geldPlan.js")).planLage(tag, nur); },
  async planSenden(a) { const { planTueren, PLAN_TUER } = await import("../../../modules/assistent/voll1224/geldPlan.js"); return planTueren()[PLAN_TUER.SENDEN](a); },
  async ersatz(o) { return (await import("../../../modules/assistent/handelnErsatz.js")).ersatzLesen(o); },
});
/** Der Haken der ganzen Woche folgt den einzelnen Antworten, wie im Schirm « Unbestätigt ». */
async function wochenHaken(week, name, gruen) {
  if (gruen == null) return; const [{ sSeriell, sSet, sGet }, { wKey }] = await Promise.all([import("../../storage.js"), import("../../../modules/bestaetigung/logic.js")]), k = wKey(week.tag, name);
  try { await sSeriell("state:conf", async () => { const da = (await sGet("state:conf", {})) || {}; if (gruen === !!da[k]) return; const n = { ...da }; if (gruen) n[k] = `${new Date().toISOString()}|manuell`; else delete n[k]; await sSet("state:conf", n); }); } catch (e) { console.warn("[zwilling] Wochenhaken", e); }
}

// ---------- gemeinsame Teile ----------
const hausVon = (wer) => { const h = (typeof wer.haus === "function" ? wer.haus() : wer.haus || hausJetzt()) || {}; return { tueren: h.tueren || {}, welt: typeof h.welt === "function" ? h.welt() : h.welt || {} }; };
const wochenVon = (wer) => { const w = ((hausVon(wer).welt || {}).data || {}).weeks; return Array.isArray(w) ? w : null; };
const montagVon = (iso) => berlinTagPlus(iso, -((new Date(`${iso}T12:00:00Z`).getUTCDay() + 6) % 7));
/** Die Schicht hinter einem Ding, so wie der Plan sie jetzt hat ; oder der Grund, warum sie es nicht mehr ist. */
export function schichtVon(id, weeks, heute, name = "") {
  const t = planDing(id); if (!t || !Number.isInteger(t.bi)) return { grund: "Dieser Eintrag ist keine Schicht im Plan." };
  const montag = t.montag || montagVon(heute), wi = weeks.findIndex((w) => w && w.monday && isoDay(dayDate(w.monday, 0)) === montag), week = weeks[wi], b = week && (week.blocks || [])[t.bi], ort = txt(((b && b.titles) || [])[t.d]);
  if (!ort) return { grund: "Diese Schicht steht nicht mehr so im Plan." };
  const n = klein(name), andere = n && !n.includes(klein(ort)) && week.blocks.some((x) => L(x && x.titles).some((y) => txt(y).length > 3 && n.includes(klein(y)))); if (andere) return { grund: "Der Plan hat sich geändert. Dort steht jetzt eine andere Baustelle." };
  const D = (b.days || [])[t.d] || {}; if (niemandVorOrt(D.status)) return { grund: "Diese Schicht findet nicht statt." };
  return { id, week, wi, b, D, bi: t.bi, d: t.d, iso: isoDay(dayDate(week.monday, t.d)), ort, uhr: txt(D.uhrzeit) };
}
const tagKurz = (iso) => `${["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"][new Date(`${iso}T12:00:00Z`).getUTCDay()]} ${anzeigeTag(iso)}`;
const wo = (x) => [tagKurz(x.iso), x.ort, x.uhr].filter(Boolean).join(", ");
/** Jedes Ding einzeln : ein Fehler hält die anderen nicht auf. */
async function einzeln(dinge, tun) { const getan = [], nicht = []; for (const id of L(dinge)) { try { const g = await tun(id); if (g) nicht.push([id, g]); else getan.push(id); } catch (e) { nicht.push([id, wort(e)]); } } return { getan, nicht }; }
const schreiben = async (wer, args) => { const f = hausVon(wer).tueren.planSchreiben; if (typeof f !== "function") throw new Error(UNGELESEN); const r = await f({ ...args, von: wer.name }); if (r && r.ok === false) throw new Error((r.refus && r.refus.text) || "Der Plan ist nicht geändert."); return r; };
const planZurueck = (ergebnisse, dinge) => (ergebnisse.length ? { porte: PLAN_LOESEN.ZURUECK, args: { ergebnisse, dinge } } : null);

// ---------- Zusage ----------
/** Wer in diesen Schichten noch nicht geantwortet hat : dieselbe Liste wie im Schirm « Unbestätigt », ohne Abwesende. → { je: Map(ding → [{ week, wi, e, letzte }]), nicht } */
async function ohneZusage({ dinge, namen = {}, nur = null }, wer, H, { vergangen = false } = {}) {
  const weeks = wochenVon(wer), jetzt = H.jetzt(), heute = berlinTag(jetzt), nicht = [], je = new Map(), soll = new Map(); if (!weeks) return null;
  const dazu = (wi, x) => soll.set(wi, [...(soll.get(wi) || []), x]);
  for (const id of L(dinge)) { const t = zusageDing(id); if (t && (t.maId || t.ort || t.alle)) { weeks.forEach((w, wi) => { if (w && w.monday && isoDay(dayDate(w.monday, 6)) >= heute) dazu(wi, { ...t, id }); }); continue; } const x = schichtVon(id, weeks, heute, namen[id]); if (x.grund) nicht.push([id, x.grund]); else dazu(x.wi, { id, bi: x.bi, d: x.d }); }
  const [{ unbestaetigteZeilen }, { schichtEnde }] = await Promise.all([import("../../../modules/bestaetigung/rueck.js"), import("../../../modules/bestaetigung/logic.js")]), vorbei = new Set(), ungesendet = new Set(), weg0 = new Map();
  for (const [wi, l] of soll) {
    const week = weeks[wi], [s, weg, frei] = await Promise.all([H.status(week), H.abwesend(week), H.gesendet(week)]); if (!s || !s.map || !frei) return null;
    for (const z of unbestaetigteZeilen(week, s.map, { erinnerungen: s.erinnerungen || {}, nichtAntreten: weg })) for (const e of [...z.offen, ...z.pendeln, ...z.geaendert]) for (const x of l) {
      if (x.alle ? false : x.ort ? klein(e.baustelle) !== klein(x.ort) : x.maId ? txt(e.maId) !== x.maId : e.block !== x.bi || e.tag !== x.d) continue; if (nur && (nur.maId && txt(e.maId) ? txt(e.maId) !== nur.maId : klein(e.name) !== klein(nur.name))) continue; const ende = schichtEnde(e, week.monday);
      if (!vergangen && ende && ende <= jetzt) { vorbei.add(x.id); continue; } if (!vergangen && !frei(e)) { ungesendet.add(x.id); continue; }
      je.set(x.id, [...(je.get(x.id) || []), { week, wi, e, letzte: L(z.erinnerungen).at(-1) || null }]);
    }
    // wer an dem Tag abwesend ist, schuldet keine Zusage : das ist nicht « alle haben geantwortet » (SMART-1, 25.12.)
    for (const z of unbestaetigteZeilen(week, s.map, { erinnerungen: {}, nichtAntreten: null })) for (const e of [...z.offen, ...z.pendeln, ...z.geaendert]) if (weg(e)) for (const x of l) if (x.maId ? txt(e.maId) === x.maId : e.block === x.bi && e.tag === x.d) weg0.set(x.id, new Set([...(weg0.get(x.id) || []), e.name]));
  }
  for (const id of L(dinge)) if (!je.has(id) && !nicht.some(([x]) => x === id)) nicht.push([id, ungesendet.has(id) ? "Der Plan ist noch nicht gesendet. Sende ihn zuerst, dann kann die Person zusagen." : vorbei.has(id) ? "Diese Schicht ist vorbei. Die Zusage trägst du selbst ein." : weg0.has(id) ? `${[...weg0.get(id)].join(", ")} ${weg0.get(id).size === 1 ? "ist" : "sind"} dann abwesend. Eine Zusage braucht es nicht, aber einen Ersatz.` : nur ? `${nur.name} hat schon geantwortet.` : "Alle haben schon geantwortet."]);
  return { je, nicht, vorbei, ungesendet };
}
const personKey = (e) => txt(e.maId) || klein(e.name);
async function erinnern(a, wer, H) {
  const r = await ohneZusage(a, wer, H); if (!r) return nichts(a.dinge, UNGELESEN); const jetzt = H.jetzt(), leute = new Map(), getan = [], nicht = [...r.nicht], { empfaengerFuer } = hausVon(wer).tueren;
  for (const [id, l] of r.je) for (const x of l) { const k = personKey(x.e), p = leute.get(k) || { name: x.e.name, maId: txt(x.e.maId), schichten: new Map(), dinge: new Set(), wochen: new Set(), letzte: null }; p.schichten.set(x.e.id, x); p.dinge.add(id); p.wochen.add(x.week.tag); if (x.letzte && (!p.letzte || x.letzte > p.letzte)) p.letzte = x.letzte; leute.set(k, p); }
  const erreicht = [], fehlt = (p, g) => p.dinge.forEach((id) => nicht.push([id, g])); let erste = null;
  for (const p of leute.values()) {
    const l = [...p.schichten.values()].map((x) => ({ ...x, iso: isoDay(dayDate(x.week.monday, x.e.tag)), ort: x.e.baustelle, uhr: x.e.von && x.e.bis ? `${x.e.von} bis ${x.e.bis}` : "" })).sort((x, y) => x.iso.localeCompare(y.iso));
    if (p.letzte && jetzt - new Date(p.letzte) < ERINNERT_MS) { erste = erste || uhrVon(p.letzte); fehlt(p, `${p.name} wurde gerade erst erinnert, ${uhrVon(p.letzte)}.`); continue; }
    let an = p.maId ? `ma:${p.maId}` : ""; if (!an && typeof empfaengerFuer === "function") an = txt(await Promise.resolve(empfaengerFuer(p.name)).catch(() => "")); if (!an) { fehlt(p, `${p.name} hat kein Konto in der App.`); continue; }
    const [x] = l, text = `${l.length === 1 ? "Bitte bestätige diese Schicht" : `Bitte bestätige diese ${l.length} Schichten`}: ${l.map(wo).join("; ")}.`;
    const gid = `zwilling-zusage:${an}:${jetzt.toISOString().slice(0, 16)}`; try { await H.sende({ id: gid, an, typ: "erinnerung", prioritaet: "wichtig", titel: "Bitte Schichten bestätigen", text, ziel: { tab: "plan", wi: x.wi, weekTag: x.week.tag, block: x.e.block, tag: x.e.tag } }); p.gid = gid; erreicht.push(p); getan.push(...p.dinge); } catch (e) { fehlt(p, `${p.name}: ${wort(e)}`); }
  }
  let vermerk = ""; if (erreicht.length && darf("bestaetigung", wer)) for (const tag of new Set(erreicht.flatMap((p) => [...p.wochen]))) try { await H.erinnert(tag, erreicht.filter((p) => p.wochen.has(tag)).map((p) => p.name), jetzt); } catch { vermerk = " Die Uhrzeit ist bei den Bestätigungen nicht vermerkt."; }
  if (erreicht.length) await H.neuLesen([...new Set(erreicht.flatMap((p) => [...p.wochen]))]).catch(() => {});
  return fertig(getan, nicht, `${viele(erreicht.length, "Person", "Personen")} erinnert, ${uhrVon(jetzt)}${vermerk && `.${vermerk}`}`, { namen: erreicht.map((p) => p.name), ...(erreicht.length ? { zurueck: { porte: PLAN_LOESEN.ERINNERT_ZURUECK, args: { dinge: [...new Set(getan)], glocken: erreicht.map((p) => p.gid), ts: jetzt.toISOString(), wochen: [...new Set(erreicht.flatMap((p) => [...p.wochen]))].map((tag) => [tag, erreicht.filter((p) => p.wochen.has(tag)).map((p) => p.name)]) } } } : {}), ...(erste && !getan.length ? { text: `Schon erinnert, ${erste}.` } : {}) });
}
/** Die Erinnerung verschwindet bei der Person, und ihr Vermerk mit ihr. Wer sie schon gelesen hat, hat sie gelesen. */
async function erinnertZurueck({ dinge, glocken, ts, wochen }, wer, H) {
  try { await H.zurueckziehen(L(glocken)); } catch (e) { return nichts(dinge, wort(e)); }
  let vermerk = ""; if (darf("bestaetigung", wer)) for (const [tag, namen] of L(wochen)) try { await H.erinnertZurueck(tag, namen, ts); } catch { vermerk = " Der Vermerk bei den Bestätigungen steht noch da."; }
  await H.neuLesen(L(wochen).map(([tag]) => tag)).catch(() => {}); return { getan: L(dinge), nicht: [], text: `Erinnerung zurückgezogen, ${uhrVon(H.jetzt())}${vermerk && `.${vermerk}`}`, zurueck: null };
}
/** War der Plan noch gar nicht draußen, hilft keine Erinnerung : dann geht er mit demselben Druck raus, und die Person kann zusagen. */
async function erinnernOderSenden(a, wer, H) {
  const r = await erinnern(a, wer, H); if (r.getan.length || !darf("plan", wer)) return r; const l = await ohneZusage(a, wer, H), d = l ? L(a.dinge).filter((id) => !l.je.has(id) && l.ungesendet.has(id) && !zusageDing(id).alle) : []; if (!d.length) return r;
  const s = await senden({ dinge: d, namen: a.namen }, wer, H); return s.getan.length ? { ...s, worte: Object.fromEntries(s.getan.map((id) => [id, "Plan gesendet"])), nicht: [...s.nicht, ...r.nicht.filter(([id]) => !d.includes(id))], text: s.text.replace(/^Plan an/u, "Der Plan fehlte noch: an") } : r;
}
async function bestaetigen(a, wer, H) {
  if (!darf("bestaetigung", wer)) return nichts(a.dinge, KEIN_RECHT); const r = await ohneZusage(a, wer, H, { vergangen: true }); if (!r) return nichts(a.dinge, UNGELESEN);
  const posten = [], schon = new Set(), nicht = [...r.nicht];
  const s = await einzeln([...r.je.keys()], async (id) => { let grund = ""; for (const x of r.je.get(id)) { if (schon.has(x.e.id)) continue; try { const g = await H.zusagen({ week: x.week, e: x.e, wer, grund: "Im Zwilling vom Büro eingetragen" }); if (!g) { grund = `${x.e.name}: Es gibt inzwischen eine neuere Antwort.`; continue; } schon.add(x.e.id); posten.push({ id: g.id, weekTag: x.week.tag, name: x.e.name, ding: id }); } catch (e) { grund = `${x.e.name}: ${wort(e)}`; } } return grund; });
  await H.neuLesen([...new Set(posten.map((p) => p.weekTag))]).catch(() => {}); const leute = [...new Set(posten.map((p) => p.name))];
  return { ...fertig(s.getan, [...nicht, ...s.nicht], `${viele(posten.length, "Zusage", "Zusagen")} eingetragen, ${uhrVon(H.jetzt())}`), namen: leute, zurueck: posten.length ? { porte: PLAN_LOESEN.BESTAETIGT_ZURUECK, args: { posten, dinge: s.getan } } : null };
}
async function bestaetigtZurueck({ posten, dinge }, wer, H) {
  if (!darf("bestaetigung", wer)) return nichts(dinge, KEIN_RECHT); const weeks = wochenVon(wer) || [], nicht = []; let n = 0;
  for (const p of L(posten)) { const week = weeks.find((w) => w && w.tag === p.weekTag); try { if (week && (await H.zusageZurueck({ week, id: p.id, wer, name: p.name }))) n += 1; else nicht.push([p.ding, `${p.name}: Es gibt inzwischen eine neuere Antwort.`]); } catch (e) { nicht.push([p.ding, wort(e)]); } }
  await H.neuLesen([...new Set(L(posten).map((p) => p.weekTag))]).catch(() => {}); return { getan: L(dinge).filter((id) => !nicht.some(([x]) => x === id)), nicht, text: n ? `${viele(n, "Zusage", "Zusagen")} zurückgenommen, ${uhrVon(H.jetzt())}` : (nicht[0] || [])[1] || UNGELESEN, zurueck: null };
}
const wahl = (o) => JSON.stringify(o), gewaehlt = (s) => { try { const o = JSON.parse(s); return o && typeof o === "object" ? o : null; } catch { return null; } };
const karte = (wer, H) => ({ welt: hausVon(wer).welt, kontext: { drole: wer.drole, person: { name: wer.name }, schreibRechte: wer.schreibRechte || null }, jetzt: H.jetzt(), lesen: { ersatz: H.ersatz } });
/** Zuerst, was dafür spricht ; ist etwas noch zu klären, wird das Gegenteil nicht daneben gelobt. */
const gutWort = (p) => { const offen = L(p.offen), nw = offen.some((t) => /Nachweis/u.test(t)), vf = offen.some((t) => /Verfügbarkeit/u.test(t)); return [...L(p.gut).filter((t) => !(nw && /Nachweis/u.test(t)) && !(vf && /Meldung/u.test(t))).slice(0, 2), ...offen.slice(0, 1).map((t) => `Vorher klären: ${t}`)].join(" · "); };
async function ersatzListe(a, wer, H) {
  if (!darf("plan", wer)) return { wahl: [] }; const r = await ohneZusage(a, wer, H, { vergangen: false }), [id] = L(a.dinge), raus = [], o = karte(wer, H); let l = r ? r.je.get(id) || [] : [];
  if (r && !l.length) l = L(((await ohneZusage(a, wer, H, { vergangen: true })) || { je: new Map() }).je.get(id)).filter((x) => isoDay(dayDate(x.week.monday, x.e.tag)) >= berlinTag(H.jetzt()));   // Plan noch nicht gesendet : ein Ersatz geht trotzdem
  for (const x of l.slice(0, 3)) { const iso = isoDay(dayDate(x.week.monday, x.e.tag)), e = await H.ersatz({ welt: o.welt, person: x.e.name, von: iso, bis: iso, jetzt: o.jetzt }), s = e && e.gelesen ? e.stellen.find((y) => klein(y.baustelle) === klein(x.e.baustelle)) || null : null; for (const p of L(s && s.personen).slice(0, 4)) raus.push([wahl({ aus: x.e.name, neu: p.name, iso, ort: x.e.baustelle }), l.length > 1 ? `${p.name} für ${x.e.name}` : p.name, gutWort(p)]); }
  zusageWissenSetzen({ [txt(id)]: { ersatz: raus.length > 0 } }); return { wahl: raus.length ? raus : [["", l.length ? "Im Moment ist niemand frei, der hier einspringen darf" : "Hier fehlt keine Zusage mehr"]] };
}
/** Vor den Knöpfen gelesen : welcher Weg bei welcher Zeile etwas tun kann. So steht kein Knopf da, der danach nichts tut. Ersatz wird nur für wenige Zeilen gerechnet, sonst beim Öffnen. */
async function zusageWissen({ dinge: roh }, wer, H) {
  const alle = L(roh), dinge = alle.map((d) => txt(d && typeof d === "object" ? d.id : d)), namen = Object.fromEntries(alle.filter((d) => typeof d === "object" && txt(d.name || d.n)).map((d) => [txt(d.id), txt(d.name || d.n)]));
  const r = await ohneZusage({ dinge, namen }, wer, H); /* nur diese Zeilen vergessen, und erst jetzt : wer während einer anderen Lesung drückt, bekam sonst « Dein Profil darf das nicht » */ if (!r) zusageWissenSetzen(Object.fromEntries(dinge.map((id) => [id, null]))); if (!r) return null; const da = (id) => r.je.has(id), offen = (id) => da(id) || r.vorbei.has(id) || r.ungesendet.has(id);
  zusageWissenSetzen(Object.fromEntries(dinge.map((id) => [id, { leute: [...new Set((r.je.get(id) || []).map((x) => personKey(x.e)))], erinnern: da(id), eintragen: offen(id), senden: !da(id) && r.ungesendet.has(id), ersatz: da(id) || r.ungesendet.has(id) }])));
  const l = dinge.filter((id) => da(id) || r.ungesendet.has(id)); if (l.length <= 6 && darf("plan", wer)) await Promise.all(l.map((id) => ersatzListe({ dinge: [id], namen }, wer, H).catch(() => null))); return null;
}
async function ersatz(a, wer, H) {
  if (!darf("plan", wer)) return nichts(a.dinge, KEIN_RECHT); const id = L(a.dinge).slice(0, 1), w = gewaehlt(a.eingabe); if (!w || !w.aus || !w.neu) return nichts(id, "Bitte wähle, wer einspringt.");
  const { ersatzKarte } = await import("../../../modules/assistent/voll1224/planOrdres.js"), k = await ersatzKarte({ ...karte(wer, H), satz: `Ersetze ${w.aus} am ${anzeigeTag(w.iso)} in ${w.ort} durch ${w.neu}` }); if (!k || !L(k.schritte).length) return nichts(id, txt((k && (k.halt || k.text || k.frage)) || UNGELESEN));
  const fertigL = []; try { for (const s of k.schritte) fertigL.push(await schreiben(wer, s.args)); } catch (e) { for (const x of [...fertigL].reverse()) await hausVon(wer).tueren.planZuruecknehmen({ ergebnis: x, von: wer.name }).catch(() => {}); return nichts(id, wort(e)); }
  return { getan: id, nicht: [], text: `${w.neu} steht jetzt für ${w.aus} im Plan, ${uhrVon(H.jetzt())}. Der Plan ist noch zu senden.`, namen: [w.neu], zurueck: planZurueck(fertigL, id) };
}

// ---------- Plan senden ----------
async function senden(a, wer, H) {
  if (!darf("plan", wer)) return nichts(a.dinge, KEIN_RECHT); const weeks = wochenVon(wer); if (!weeks) return nichts(a.dinge, UNGELESEN); const heute = berlinTag(H.jetzt()), je = new Map(), nicht = [], getan = [], namen = [];
  const dazu = (wi, id, leute) => { const m = je.get(wi) || new Map(); m.set(id, leute); je.set(wi, m); };
  for (const id of L(a.dinge)) {
    const t = zusageDing(id); if (t && t.ort) { weeks.forEach((w, wi) => { if (!w || !w.monday) return; const l = weekEinsaetze(w).filter((e) => klein(e.baustelle) === klein(t.ort) && txt(e.name) && isoDay(dayDate(w.monday, e.tag)) >= heute); if (l.length) dazu(wi, id, l.map((e) => ({ maId: txt(e.maId), name: e.name }))); }); if (![...je.values()].some((m) => m.has(id))) nicht.push([id, "Dort ist noch niemand eingeteilt."]); continue; } if (t && t.maId) { let da = false; weeks.forEach((w, wi) => { if (!w || !w.monday || isoDay(dayDate(w.monday, 6)) < heute) return; const l = weekEinsaetze(w).filter((e) => txt(e.maId) === t.maId); if (l.length) { da = true; dazu(wi, id, [{ maId: t.maId, name: l[0].name }]); } }); if (!da) nicht.push([id, "Diese Person ist nicht eingeplant."]); continue; }
    const x = schichtVon(id, weeks, heute, (a.namen || {})[id]); if (x.grund) { nicht.push([id, x.grund]); continue; } if (x.iso < heute) { nicht.push([id, "Diese Schicht ist vorbei."]); continue; }
    const l = weekEinsaetze(x.week).filter((e) => e.block === x.bi && e.tag === x.d && txt(e.name)).map((e) => ({ maId: txt(e.maId), name: e.name })); if (l.length) dazu(x.wi, id, l); else nicht.push([id, "Dort ist noch niemand eingeteilt."]);
  }
  for (const [wi, m] of je) {
    const nur = { viele: [...new Map([...m.values()].flat().map((p) => [p.maId || klein(p.name), p])).values()] }, l = await H.planLage(weeks[wi].tag, nur), alle = [...m.keys()]; if (!l) { alle.forEach((id) => nicht.push([id, "Der Plan ist nicht ganz gelesen. Es wird nichts gesendet."])); continue; }
    const an = l.lage.zuSenden; if (!an.length) { alle.forEach((id) => nicht.push([id, L(l.abwesend).length ? `Bekommt nichts, weil abwesend oder abgelehnt: ${l.abwesend.join(", ")}.` : "Alle haben ihren Plan schon."])); continue; }
    let r; try { r = await H.planSenden({ weekTag: weeks[wi].tag, wi, nur, namen: an, stempel: l.stempel, von: wer.name }); } catch (e) { r = { ok: false, refus: { text: wort(e) } }; }
    if (!r || r.ok !== true) { alle.forEach((id) => nicht.push([id, (r && r.refus && r.refus.text) || "Der Plan ist nicht gesendet."])); continue; } getan.push(...alle); namen.push(...an);
  }
  const n = [...new Set(namen)]; return fertig(getan, nicht, `Plan an ${viele(n.length, "Person", "Personen")} gesendet, ${uhrVon(H.jetzt())}`, { namen: n });
}

// ---------- Uhrzeit ----------
const min = (s) => { const m = /^(\d{1,2})(?:[:.](\d{2}))?$/.exec(txt(s)); return m && +m[1] < 25 && +(m[2] || 0) < 60 ? (+m[1] % 24) * 60 + +(m[2] || 0) : null; }, hm = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
/** « 7 bis 15:30 », « 07:00-15:30 » → { von, bis } ; ein halber Wert : was dasteht. */
export function zeitraum(s) { const t = txt(s).replace(/\s*uhr\b/giu, ""), m = /^(\S+?)\s*(?:-|–|bis)\s*(\S+)$/u.exec(t), a = min(m ? m[1] : t.replace(/^ab\s+|\s*(?:-|–)\s*$/gu, "")), b = m ? min(m[2]) : null; return { von: a == null ? "" : hm(a), bis: b == null ? "" : hm(b) }; }
/** Die Uhrzeit der letzten Schicht an dieser Baustelle ; gibt es keine frühere, die der nächsten. Steht der Beginn schon da, zählt nur eine Schicht mit demselben Beginn. */
export function letzteUhrzeit(weeks, x) {
  const da = zeitraum(x.uhr), l = []; weeks.forEach((w) => { if (w && w.monday) L(w.blocks).forEach((b) => L(b.titles).length && b.titles.forEach((t, d) => { if (klein(t) !== klein(x.ort)) return; const D = (b.days || [])[d] || {}, z = zeitraum(D.uhrzeit); if (z.von && z.bis && z.von !== z.bis && !niemandVorOrt(D.status) && (!da.von || z.von === da.von)) l.push({ iso: isoDay(dayDate(w.monday, d)), ...z }); })); });
  const vor = l.filter((y) => y.iso <= x.iso).sort((p, q) => q.iso.localeCompare(p.iso)), nach = l.filter((y) => y.iso > x.iso).sort((p, q) => p.iso.localeCompare(q.iso)); return vor[0] || nach[0] || null;
}
/** Eine Schicht, oder « baustelle:<Name> » : ihre Schichten ab heute, denen Beginn oder Ende fehlt (JUMEAU-2, 25.12.). */
function zeitSchichten(id, weeks, heute, name) {
  const ort = (/^baustelle:(.+)$/u.exec(txt(id)) || [])[1]; if (!ort) { const x = schichtVon(id, weeks, heute, name); return x.grund ? x : { l: [x] }; }
  const l = []; weeks.forEach((w) => { if (w && w.monday) L(w.blocks).forEach((b, bi) => L(b && b.titles).forEach((t, d) => { if (klein(t) !== klein(ort)) return; const x = schichtVon(`schicht:${isoDay(dayDate(w.monday, 0))}:${bi}-${d}`, weeks, heute); if (x.grund || x.iso < heute) return; const z = zeitraum(x.uhr); if (!z.von || !z.bis) l.push(x); })); });
  return l.length ? { l } : { grund: "Dort fehlt ab heute keine Uhrzeit mehr." };
}
async function uhrzeit(a, wer, H) {
  if (!darf("plan", wer)) return nichts(a.dinge, KEIN_RECHT); if (!wochenVon(wer)) return nichts(a.dinge, UNGELESEN); const fest = txt(a.eingabe) ? zeitraum(a.eingabe) : null, erg = [], text = []; if (fest && (!fest.von || !fest.bis || fest.von === fest.bis)) return nichts(a.dinge, "Bitte Beginn und Ende angeben, zum Beispiel 07:00 bis 15:00.");
  const heute = berlinTag(H.jetzt()), r = await einzeln(a.dinge, async (id) => {
    const weeks = wochenVon(wer), S = zeitSchichten(id, weeks, heute, (a.namen || {})[id]); if (S.grund) return S.grund; let gut = 0;
    for (const x of S.l) { const da = zeitraum(x.uhr); if (!fest && da.von && da.bis) return `Dort steht schon eine Uhrzeit: ${da.von} bis ${da.bis}.`;
      const z = fest || letzteUhrzeit(weeks, x); if (!z) continue;
      erg.push(await schreiben(wer, { was: "ordre", art: "zeit", ort: x.ort, bi: x.bi, iso: [x.iso], beginn: z.von, ende: z.bis })); text.push(`${x.ort}, ${tagKurz(x.iso)}: ${z.von} bis ${z.bis}`); gut += 1; }
    if (!gut) return `${S.l[0].ort} hatte noch keine Schicht mit Uhrzeit. Trag Beginn und Ende ein.`; return "";
  });
  return fertig(r.getan, r.nicht, `${text.length === 1 ? `Eingetragen: ${text[0]}` : `${text.length} Uhrzeiten eingetragen`}, ${uhrVon(H.jetzt())}`, { zeilen: text, zurueck: planZurueck(erg, r.getan) });
}

/** Wo es eine frühere (oder nächste) Schicht mit Uhrzeit gibt. */
async function uhrzeitKann(a, wer, H) { const weeks = wochenVon(wer); return !weeks ? null : a.dinge.filter((id) => { const S = zeitSchichten(id, weeks, berlinTag(H.jetzt()), (a.namen || {})[id]); return !S.grund && S.l.some((x) => letzteUhrzeit(weeks, x)); }); }

// ---------- Sakra ----------
const SAKRA = new Set(["150", "175"]), istSakra = (f) => SAKRA.has(String(funktionsCode(f) || "")), leer = (z) => !txt(z && z.gemeldet) && !txt(z && z.abgerechnet);
/** Wer hier die Sakra machen kann : zuerst die Freien, in der Reihenfolge des Planungsassistenten, dann wer im Team es darf. Jeder Vorschlag ist schon geprüft. */
async function sakraVorschlaege(id, a, wer, H, { max = 6, ohne = new Set() } = {}) {
  const weeks = wochenVon(wer), heute = berlinTag(H.jetzt()); if (!weeks) return { grund: UNGELESEN }; const x = schichtVon(id, weeks, heute, (a.namen || {})[id]); if (x.grund) return x; if (x.iso < heute) return { grund: "Diese Schicht ist vorbei." };
  const zeilen = L(x.b.pers).map((p, pi) => ({ pi, z: (p.perDay || [])[x.d] || {} })); if (zeilen.some((y) => !leer(y.z) && (istSakra(y.z.funktion) || istSakra(y.z.zweitfunktion)))) return { grund: "Dort ist schon eine Sakra eingeteilt." };
  const [P, { ordreVorbereiten, wocheMit }, { funktionen }] = await Promise.all([import("../../../modules/assistent/voll1224/planOrdres.js"), import("../../assistent/planOrdre1224.js"), import("../../../modules/assistent/voll1224/planWorte.js")]), o = karte(wer, H), richter = await P.richter(o, [x.iso]); if (!richter) return { grund: "Die Unterlagen der Personen sind gerade nicht gelesen. Es wurde nichts geändert." };
  const offen = zeilen.find((y) => leer(y.z) && istSakra(y.z.funktion)), fn = offen ? txt(offen.z.funktion) : (funktionen("Sakra")[0] || {}).funktion, sd = o.welt.data.stammdaten, args = (person) => ({ was: "ordre", art: "einplanen", person, iso: [x.iso], ort: x.ort, bi: x.bi, funktion: fn }), wahlen = []; let warum = "";
  const probe = weeks.map((w, wi) => (wi !== x.wi || offen ? w : { ...w, blocks: w.blocks.map((b, bi) => (bi !== x.bi ? b : { ...b, pers: [...L(b.pers), { perDay: Array.from({ length: 7 }, (_, d) => ({ funktion: d === x.d ? fn : "", gemeldet: "", abgerechnet: "", auto: "" })) }] })) })), pi = offen ? offen.pi : L(x.b.pers).length;
  const e = await H.ersatz({ welt: { ...o.welt, data: { ...o.welt.data, weeks: probe } }, stellen: (w) => (w.tag === x.week.tag ? [{ bi: x.bi, pi, d: x.d }] : []), von: x.iso, bis: x.iso, jetzt: o.jetzt }), s = e && e.gelesen ? e.stellen[0] : null;
  for (const p of L(s && s.personen)) { if (wahlen.length >= max) break; if (ohne.has(`${klein(p.name)}|${x.iso}`)) continue; const v = ordreVorbereiten({ weeks, args: args(p.name), stammdaten: sd, darf: richter }); if (!v.ok) { warum = warum || v.refus.text; continue; } const w = await P.arbeitszeit(o, weeks, v.wi, wocheMit(weeks[v.wi], v.l), v.info, p.name); if (w) { warum = warum || `${p.name}: ${w}`; continue; } wahlen.push({ person: p.name, args: { ...args(p.name), stand: v.stand }, grund: gutWort(p) }); }
  for (const y of zeilen) { const n = txt(y.z.abgerechnet || y.z.gemeldet); if (!n || wahlen.length >= max) continue; const g = { was: "ordre", art: "funktion", person: n, iso: [x.iso], ort: x.ort, bi: x.bi, funktion: fn }, v = ordreVorbereiten({ weeks, args: g, stammdaten: sd, darf: richter }); if (v.ok) wahlen.push({ person: n, team: true, args: { ...g, stand: v.stand }, grund: `Ist schon im Team, bisher als ${txt(y.z.funktion)}. Dieser Posten ist danach frei.` }); }
  return wahlen.length ? { x, wahlen } : { x, grund: !e || !e.gelesen ? "Wer frei ist, ist gerade nicht gelesen. Versuch es gleich noch einmal." : warum || txt(s && s.keiner) || "An diesem Tag ist keine Person mit Sakra frei." };
}
async function sakraListe(a, wer, H) { if (!darf("plan", wer)) return { wahl: [] }; const r = await sakraVorschlaege(L(a.dinge)[0], a, wer, H); return { wahl: L(r.wahlen).map((w) => [w.person, w.team ? `${w.person}, aus dem Team` : w.person, w.grund]) }; }
async function sakra(a, wer, H) {
  if (!darf("plan", wer)) return nichts(a.dinge, KEIN_RECHT); const dinge = txt(a.eingabe) ? L(a.dinge).slice(0, 1) : a.dinge, erg = [], leute = [], text = [], ohne = new Set();
  const r = await einzeln(dinge, async (id) => {
    const v = await sakraVorschlaege(id, a, wer, H, { max: a.eingabe ? 20 : 1, ohne }); if (!v.wahlen) return v.grund; const w = a.eingabe ? v.wahlen.find((y) => y.person === a.eingabe) : v.wahlen.find((y) => !y.team); if (!w) return a.eingabe ? `${a.eingabe} ist dort nicht mehr möglich.` : "Keine freie Sakra. Im Team darf es jemand machen: Sakra auswählen.";
    erg.push(await schreiben(wer, w.args)); ohne.add(`${klein(w.person)}|${v.x.iso}`); leute.push(w.person); text.push(`${w.person}, ${wo(v.x)}`); return "";
  });
  return fertig(r.getan, r.nicht, `${text.length === 1 ? `Sakra eingeteilt: ${text[0]}` : `${text.length} Sakra eingeteilt`}, ${uhrVon(H.jetzt())}. Der Plan ist noch zu senden.`, { namen: [...new Set(leute)], zeilen: text, zurueck: planZurueck(erg, r.getan) });
}

// ---------- zurück ----------
async function zurueck({ ergebnisse, dinge }, wer, H) {
  if (!darf("plan", wer)) return nichts(dinge, KEIN_RECHT); if (typeof hausVon(wer).tueren.planZuruecknehmen !== "function") return nichts(dinge, UNGELESEN); let n = 0;
  try { for (const e of [...L(ergebnisse)].reverse()) { const r = await hausVon(wer).tueren.planZuruecknehmen({ ergebnis: e, von: wer.name }); if (r && r.ok === false) throw new Error((r.refus && r.refus.text) || UNGELESEN); n += 1; } } catch (e) { return nichts(dinge, n ? `${n} von ${ergebnisse.length} zurückgenommen. ${wort(e)}` : wort(e)); }
  return { getan: L(dinge), nicht: [], text: `Zurückgenommen, ${uhrVon(H.jetzt())}`, zurueck: null };
}
const T = PLAN_LOESEN, alle = { [T.ERINNERN]: erinnernOderSenden, [T.ERINNERT_ZURUECK]: erinnertZurueck, [T.BESTAETIGEN]: bestaetigen, [T.BESTAETIGT_ZURUECK]: bestaetigtZurueck, [T.ERSATZ]: ersatz, [T.ERSATZ_LISTE]: ersatzListe, [T.WISSEN]: zusageWissen, [T.SENDEN]: senden, [T.ZEIT]: uhrzeit, planUhrzeitKann: uhrzeitKann, [T.SAKRA]: sakra, [T.SAKRA_LISTE]: sakraListe, [T.ZURUECK]: zurueck };
/** Die Türen, je Name eine ; `H` nur für die Bänke. */
export const planLoesenTueren = (H = PLAN_HAUS) => Object.fromEntries(Object.entries(alle).map(([k, f]) => [k, async (a, wer) => { const e = await f(a || {}, wer || {}, H); return e && L(e.getan).length && e.text && !/\.\s/u.test(e.text) ? { ...e, text: e.text.replace(/\.$/u, "") } : e; }]));
export const TUEREN = Object.freeze(planLoesenTueren());
