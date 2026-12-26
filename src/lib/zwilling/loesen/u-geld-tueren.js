// ============================================================
//  DER ZWILLING LÖST · GELD, DIE TÜREN (FONCTIONS-1, 24.12.2026) — jede führt zu einer Tür, die es schon gibt : LN-Management (Rechnung), Statistik (Kosten), Koordination (Aufgabe).
//  Eine Tür handelt auf GENAU die gezeigten Dinge, liest vorher frisch, und sagt für jedes, was nicht ging. Rechte : dieselben wie auf dem Schirm.
//  tür(args, wer) → { getan: [id], nicht: [[id, Grund]], text, zurueck: { porte, args } | null } ; wer = { drole, name, schreibRechte }
// ============================================================
import { relaisFeld } from "./relais.js";
import { darfSchreiben } from "../../roles.js"; import { berlinTag, berlinTagPlus, anzeigeTag, isoWeek, isoDay, dayDate } from "../../dates.js";
import { GELD_TUER, dingTeile, ohneHaus } from "./u-geld.js"; import { nichts, uhr, viele } from "./vertrag.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v == null ? "" : v).trim(), klein = (v) => txt(v).toLowerCase();
const wort = (e) => txt((e && e.message) || e) || "Unbekannter Fehler";
const darf = (bereich, wer) => { try { return darfSchreiben(bereich, wer && wer.drole, (wer && wer.schreibRechte) || undefined); } catch { return false; } };
const KEIN_RECHT = "Dein Profil darf das nicht schreiben. Gib es als Aufgabe weiter.", UNGELESEN = "Gerade nicht gelesen. Es wurde nichts geändert.";
const nrVon = (id) => { const { art, schluessel } = dingTeile(id); return art === "kompass" ? schluessel.replace(/^[a-z_]+:/u, "") : schluessel; };
const KEINE_MEHR = "Hier fehlt keine Rechnung mehr.", NUR_ZAHLUNG = "Diese Rechnung ist geschrieben, es fehlt die Zahlung.", OHNE_LN = "Noch nicht abrechenbar", FERTIG = { has: (g) => g === KEINE_MEHR || g === NUR_ZAHLUNG || g.startsWith(OHNE_LN) };
const RUECK = "Im Zwilling zurückgenommen", NICHT_MEHR_OFFEN = "Diese Meldung ist nicht mehr offen.";
/** Jedes Ding einzeln : ein Fehler hält die anderen nicht auf. */
async function einzeln(dinge, tun) { const getan = [], nicht = []; for (const id of L(dinge)) { try { const g = await tun(id); if (g) nicht.push([id, g]); else getan.push(id); } catch (e) { nicht.push([id, wort(e)]); } } return { getan, nicht }; }

/** Was die Türen lesen und schreiben (Bänke : eigene, nie die echte Datenbank). */
export const GELD_HAUS = Object.freeze({
  heute: () => berlinTag(new Date()),
  /** Die Baustellen mit ihrer Nummer : die Stadt nennt sie so ([{ id, name }]). */
  async baustellen() { const { supabase } = await import("../../../supabase.js"), aus = []; for (let ab = 0; ; ab += 1000) { const { data, error } = await supabase.from("baustellen").select("id,name").order("id").range(ab, ab + 999); if (error) throw error; aus.push(...L(data)); if (L(data).length < 1000) return aus; } },
  async projekte() { return (await import("../../../modules/projekte/repository.js")).projekteRepository.liste(); },
  async fakten(ids) { const { zustandNeuLesen } = await import("../../../modules/zwillingZustand/laden.js"), d = await zustandNeuLesen(), l = L(Array.isArray(d) ? d : d && d.fakten); if (!l.length) throw new Error(UNGELESEN); return l.filter((f) => ids.includes(f.id)); },
  async rechnungen() {
    const [{ planungRepository, wochenLesen }, { KOSTEN_TUEREN }, { RECHNUNG_ZUORDNUNG_KEY }, { lnRepository }, { dokumentAblage }] = await Promise.all([import("../../../data/repositories/planung.js"), import("../../../modules/statistik/baustellenKosten1222.js"), import("../../../modules/ln/rechnungRepository.js"), import("../../../modules/ln/repository.js"), import("../../dokument/ablage.js")]);
    const tags = await planungRepository.listWeeks(), [weeks, rechnreg, zuordnung, lnState, dokumente] = await Promise.all([wochenLesen(L(tags), { basis: false }), KOSTEN_TUEREN.kv("state:rechnreg", { rows: [] }), KOSTEN_TUEREN.kv(RECHNUNG_ZUORDNUNG_KEY, {}), lnRepository.list(), dokumentAblage.liste().catch(() => null)]);
    return weeks && rechnreg && zuordnung && lnState ? { weeks: weeks.filter(Boolean), rechnreg, zuordnung, lnState, dokumente } : null;
  },
  async zuordnen(p) { return (await import("../../../modules/ln/rechnungInsPlan.js")).rechnungZuordnenMitPlan(p); },
  async aufheben(p) { const [{ rechnungRepository }, { rechnungImPlanSetzen }] = await Promise.all([import("../../../modules/ln/rechnungRepository.js"), import("../../../modules/ln/rechnungInsPlan.js")]); await rechnungRepository.aufheben({ key: p.key, akteur: p.akteur, baustelle: p.title, grund: RUECK, tage: p.tage, nr: p.nr }); await rechnungImPlanSetzen(p, "", false); },
  async bezahlt(p) { return (await import("../../../modules/ln/rechnungRepository.js")).rechnungRepository.bezahltSetzen(p); },
  async kosten() { const { statistikDatenLaden } = await import("../../../modules/statistik/hooks.js"), st = await statistikDatenLaden(); return st && Array.isArray(st.alleKosten) && !Object.keys(st.ungelesen || {}).length ? st : null; },
  async statistik() { return (await import("../../../modules/statistik/repository.js")).statistikRepository; },
  async wochen() { const { planungRepository, wochenLesen } = await import("../../../data/repositories/planung.js"), w = await wochenLesen(L(await planungRepository.listWeeks()), { basis: false }); return w ? w.filter(Boolean) : null; },
  async hinweis(a, wer) { return (await import("./u-aufgabe-tueren.js")).TUEREN.hinweisGeben(a, { ...wer, jetzt: wer.jetzt || new Date() }); },
  async nachweisTueren() { return (await import("./u-erinnern-tueren.js")).TUEREN; },
  async koordination() { return (await import("../../../modules/koordination/repository.js")).koordinationRepository; },
});

// ---------- Rechnung ----------
/** Die offenen Wochen dieser Baustelle, je mit der Zeile, die das LN-Management zeigt. */
/** Gibt dem Bildschirm Luft (Zeichnen, Finger), sobald ein Stück länger als 12 ms gerechnet hat. */
const luft = () => { let seit = Date.now(); return async () => { if (Date.now() - seit < 12) return; await (typeof scheduler !== "undefined" && scheduler && typeof scheduler.yield === "function" ? scheduler.yield() : new Promise((r) => { setTimeout(r, 0); })); seit = Date.now(); }; };
/* 26.12.2026 (JUMEAU-1) : in einem Zug gerechnet, stand die Stadt am Telefon 0,8 bis 1,5 s still. Jetzt Woche für Woche, dasselbe Ergebnis. */
export async function offeneWochen(R, heute, atmen = luft()) {
  const [{ rechnungFehltAlleWochen }, { rechnungAbgleich }] = await Promise.all([import("../../../modules/ln/rechnungKreis1213.js"), import("../../../modules/ln/rechnung.js")]), je = new Map(), zeilen = new Map();
  // mit Register : wo keine Rechnung ist (auch nach einem Storno) ; ohne : wo sie im Register steht und am Kasten noch fehlt
  const alle = []; for (const rechnreg of [R.rechnreg, null]) for (const w of L(R.weeks)) { alle.push(...rechnungFehltAlleWochen([w], { lnState: R.lnState, dokumente: R.dokumente, rechnreg, heute })); await atmen(); }
  for (const f of new Map(alle.map((x) => [x.key, x])).values()) {
    const tag = f.key.split("|")[0]; if (!zeilen.has(tag)) { await atmen(); const w = R.weeks.find((x) => x.tag === tag), a = rechnungAbgleich(w, R.rechnreg, R.zuordnung, { weeks: R.weeks }); zeilen.set(tag, L(a.eintraege).map((e) => { const t = (Array.isArray(e.tage) ? e.tage : []).map(Number).filter((d) => d >= 0 && d < 7); return { ...e, von: isoDay(dayDate(w.monday, t.length ? Math.min(...t) : 0)), bis: isoDay(dayDate(w.monday, t.length ? Math.max(...t) : 6)) }; })); }
    const e = zeilen.get(tag).find((x) => x.key === f.key), k = klein(f.baustelle); if (e) je.set(k, [...(je.get(k) || []), e]);
  }
  return je;
}
const kws = (t) => { const m = /KW ([\d/, ]+)/u.exec(txt(t)); return m ? new Set(m[1].split(",").map((x) => parseInt(x, 10)).filter(Boolean)) : null; };
/** Was die Stadt zeigt (Baustelle mit Nummer oder Namen, Projekt, Meldung « Rechnung fehlt ») → ding : { orte, kw?, key? } oder { grund }. Eine Meldung meint GENAU ihre Wochen. */
async function orteVon(dinge, H) {
  const l = L(dinge).map((id) => [id, dingTeile(id)]), aus = new Map(), art = (...a) => l.some(([, t]) => a.includes(t.art)), fakt = l.filter(([, t]) => t.art === "kompass").map(([id]) => ohneHaus(id));
  const [B, P, F] = await Promise.all([art("ergebnis", "bau", "baustelle") ? H.baustellen() : [], art("projekt", "rechnungfehlt") ? H.projekte() : [], fakt.length ? H.fakten(fakt) : []]);
  for (const [id, { art: a, schluessel: k }] of l) {
    if (a === "projekt" || a === "rechnungfehlt") { const p = L(P).find((x) => txt(x.id) === k); aus.set(id, p ? { name: txt(p.titel), orte: L(p.baustellen).map((b) => klein(typeof b === "object" ? b.name || b.baustelle : b)) } : { grund: "Dieses Projekt gibt es nicht mehr." }); continue; }
    if (a === "kompass") { const f = L(F).find((x) => x.id === ohneHaus(id)), d = (f && f.daten) || {}, kasten = k.replace(/^[a-z_]+:/u, ""); aus.set(id, /^rechnung_ueberfaellig:/u.test(k) ? { grund: NUR_ZAHLUNG } : !f || !txt(d.baustelle) ? { grund: NICHT_MEHR_OFFEN } : { orte: [klein(d.baustelle)], ...(/\|\d+$/u.test(kasten) ? { key: klein(kasten) } : { kw: kws(d.ursache) }) }); continue; }
    const b = L(B).find((x) => txt(x.id) === k); aus.set(id, { orte: [klein(b ? b.name : k)] });
  }
  return aus;
}
const wochenVon = (z, je) => L(z && z.orte).flatMap((o) => je.get(o) || []).filter((e) => (z.key ? klein(e.key) === z.key : !z.kw || z.kw.has(isoWeek(new Date(`${e.von}T12:00:00`)))));
/** Die Wochen, für die es noch keine Rechnung geben darf : gearbeitet, aber kein angenommener Leistungsnachweis (R9). Dasselbe Fenster wie « Rechnung fehlt ». */
async function ohneNachweis(z, R, heute) {
  const orte = new Set(L(z && z.orte)), { lnBaustellenboxen } = await import("../../../modules/ln/management.js"), ab = berlinTagPlus(heute, -97), aus = [];
  if (orte.size && !z.key) for (const w of R.weeks) { const mo = berlinTag(dayDate(w.monday, 0)); if (!mo || mo < ab || mo > heute) continue; for (const b of lnBaustellenboxen(w, R.lnState, null, R.dokumente)) if (b.zaehlt && b.needsLn && orte.has(klein(b.title)) && isoDay(b.von) <= heute) aus.push({ mo, bi: b.bi, title: b.title }); }
  return aus;
}
const leer = async (z, R, H) => { const n = (await ohneNachweis(z, R, H.heute())).length; return n ? `${OHNE_LN}: Bei ${viele(n, "Woche", "Wochen")} fehlt der Leistungsnachweis.` : KEINE_MEHR; };
const zurueckRechnung = (posten) => (posten.length ? { porte: "geldRechnungZurueck", args: { posten } } : null), postenVon = (id, e, nr) => ({ ding: id, key: e.key, bi: e.bi, title: e.title, tage: e.tage, nr });

async function rechnungPassend({ dinge }, wer, H) {
  if (!darf("ln", wer)) return nichts(dinge, KEIN_RECHT); const R = await H.rechnungen(); if (!R) return nichts(dinge, UNGELESEN);
  const [je, wo] = await Promise.all([offeneWochen(R, H.heute()), orteVon(dinge, H)]), posten = [], halb = []; let rest = 0;
  // Eine Rechnung ohne Zeitraum passt zu jeder Woche ihrer Baustelle : sie gilt nur, wo eine einzige Woche in Frage kommt und sie noch nirgends steht.
  const { rechnungZeitraum } = await import("../../../modules/ln/rechnung.js"), nrVorschlag = (e) => (e.klasse === "vorschlag" && e.vorschlag && txt(e.vorschlag.nr)) || "", oft = new Map(), da = new Set(Object.values(R.zuordnung || {}).filter((z) => z && z.bestaetigt && !z.abgelehnt).map((z) => klein(z.nr)));
  for (const l of je.values()) for (const e of l) { const n = klein(nrVorschlag(e)); if (n) oft.set(n, (oft.get(n) || 0) + 1); }
  const mitZeit = (n) => { const x = L(R.rechnreg.rows).find((y) => klein(y.nr) === n); return !!x && rechnungZeitraum(x).hat; }, eindeutig = (e) => { const n = klein(nrVorschlag(e)); return !!n && (mitZeit(n) || (oft.get(n) === 1 && !da.has(n))); };
  const r = await einzeln(dinge, async (id) => {
    const z0 = wo.get(id); if (z0.grund) return z0.grund; const l = wochenVon(z0, je); if (!l.length) return leer(z0, R, H); const mit = l.filter(eindeutig); if (!mit.length) { const n = l.map(nrVorschlag).find(Boolean); return n ? `Zu Rechnung ${n} steht kein Zeitraum im Rechnungsausgang, sie passt zu mehreren Wochen.` : "Im Rechnungsausgang steht keine eindeutige Rechnung dafür."; }
    for (const e of mit) { await H.zuordnen({ e, nr: e.vorschlag.nr, betrag: e.vorschlag.betrag, akteur: wer.name, manuell: false }); posten.push(postenVon(id, e, e.vorschlag.nr)); }
    if (mit.length < l.length) { rest += l.length - mit.length; halb.push(id); } return "";
  });
  return { ...r, halb, text: posten.length ? `${viele(new Set(posten.map((x) => klein(x.nr))).size, "Rechnung", "Rechnungen")} bei ${viele(posten.length, "Woche", "Wochen")} eingetragen, ${uhr()}${rest ? `. ${viele(rest, "Woche bleibt", "Wochen bleiben")} offen: dort passt keine eindeutig.` : ""}` : (r.nicht[0] || [])[1] || "Keine Rechnung zugeordnet", zurueck: zurueckRechnung(posten) };
}

const ALLE_WOCHEN = "alle", WOCHE_WEG = "Diese Woche ist nicht mehr offen.", NICHT_GEMEINT = "Hier fehlt die Rechnung weiter.";
/** Die Wochen zur Wahl : genau die, für die auf dieser Zeile die Rechnung fehlt ; bei mehreren zuerst « alle ». */
async function wochenWahl({ dinge }, wer, H) {
  const R = await H.rechnungen(); if (!R) return { wahl: [] }; const [je, wo] = await Promise.all([offeneWochen(R, H.heute()), orteVon(dinge, H)]), l = [...new Map(L(dinge).flatMap((id) => (wo.get(id).grund ? [] : wochenVon(wo.get(id), je))).map((e) => [e.key, e])).values()].sort((a, b) => b.von.localeCompare(a.von));
  const orte = [...new Set(l.map((e) => txt(e.title)))], ort = (t) => (orte.length > 1 ? `${t}, ` : ""), w = l.map((e) => [e.key, `${ort(txt(e.title))}KW ${isoWeek(new Date(`${e.von}T12:00:00`))}, ${anzeigeTag(e.von)}${e.bis === e.von ? "" : ` bis ${anzeigeTag(e.bis)}`}`]);
  const alle = orte.map((o) => [o, l.filter((e) => txt(e.title) === o).length]).filter(([, n]) => n > 1).map(([o, n]) => [`${ALLE_WOCHEN}|${klein(o)}`, `${ort(o)}${orte.length > 1 ? "alle" : "Alle"} ${n} offenen Wochen`]); return { wahl: [...alle, ...w] };   // eine Rechnung gehört zu einer Baustelle : « alle » gilt je Baustelle
}
async function rechnungNummer({ dinge, nr, woche = "" }, wer, H) {
  if (!darf("ln", wer)) return nichts(dinge, KEIN_RECHT); const n = txt(nr); if (!n) return nichts(dinge, "Bitte die Rechnungsnummer eintragen."); const R = await H.rechnungen(); if (!R) return nichts(dinge, UNGELESEN);
  const [je, wo] = await Promise.all([offeneWochen(R, H.heute()), orteVon(dinge, H)]), reg = L(R.rechnreg.rows).find((x) => klein(x.nr) === klein(n)), posten = [], { rechnungZeitraum } = await import("../../../modules/ln/rechnung.js");
  const r = await einzeln(dinge, async (id) => {
    const z0 = wo.get(id); if (z0.grund) return z0.grund; const l = wochenVon(z0, je); if (!l.length) return leer(z0, R, H); if (reg && /^storn/iu.test(txt(reg.status))) return `Rechnung ${n} ist storniert.`;
    const z = reg ? rechnungZeitraum(reg) : { hat: false }, inZeit = z.hat ? l.filter((e) => e.von <= isoDay(z.bis) && e.bis >= isoDay(z.von)) : [], mit = woche.startsWith(`${ALLE_WOCHEN}|`) ? l.filter((e) => klein(e.title) === woche.slice(ALLE_WOCHEN.length + 1)) : woche ? l.filter((e) => e.key === woche) : l.length === 1 ? l : inZeit;
    if (!mit.length && woche) return L(dinge).length > 1 ? NICHT_GEMEINT : WOCHE_WEG; if (!mit.length) return z.hat ? `Rechnung ${n} gehört zu einer anderen Zeit als die ${l.length} offenen Wochen.` : `Es fehlen ${l.length} Wochen, und zu Rechnung ${n} steht kein Zeitraum im Rechnungsausgang. Bitte die Woche wählen.`;
    for (const e of mit) { await H.zuordnen({ e, nr: reg ? txt(reg.nr) : n, betrag: reg && reg.eingNetto != null ? reg.eingNetto : null, akteur: wer.name, manuell: true }); posten.push(postenVon(id, e, n)); }
    return "";
  });
  return { ...r, text: posten.length ? `Rechnung ${n} eingetragen bei ${viele(posten.length, "Woche", "Wochen")}, ${uhr()}` : (r.nicht[0] || [])[1] || "Nichts eingetragen", zurueck: zurueckRechnung(posten) };
}
async function rechnungZurueck({ posten }, wer, H) {
  if (!darf("ln", wer)) return nichts(L(posten).map((p) => p.ding), KEIN_RECHT); const nicht = [], getan = [];
  for (const p of L(posten)) { try { await H.aufheben({ ...p, akteur: wer.name }); getan.push(p.ding); } catch (e) { nicht.push([p.ding, wort(e)]); } }
  return { getan: [...new Set(getan)], nicht, text: getan.length ? `Zurückgenommen, ${uhr()}` : "Nichts zurückgenommen", zurueck: null };
}

/** « Fehlende Leistungsnachweise anfordern » : dieselbe Erinnerung wie bei « Leistungsnachweis fehlt », für alle Wochen dieser Zeilen. */
/** Der Knopf « Fehlende Leistungsnachweise anfordern » bleibt nur, wo ein Druck jemanden fragt : ist alles eingereicht und wartet auf die Prüfung, fällt er weg. Nicht gelesen : er bleibt. */
async function nachweiseKann({ dinge }, wer, H) {
  const R = await H.rechnungen(); if (!R) return null; const wo = await orteVon(dinge, H), je = new Map();
  for (const id of L(dinge)) { const z = wo.get(id); if (!z || z.grund) continue; const l = (await ohneNachweis(z, R, H.heute())).map((x) => `ln-woche:${x.mo}:${x.bi}`); if (l.length) je.set(id, l); }
  const alle = [...new Set([...je.values()].flat())]; if (!alle.length) return [];
  const T = await H.nachweisTueren(); if (typeof T.lnErinnernKann !== "function") return null; const ja = await T.lnErinnernKann({ dinge: alle }, { ...wer, jetzt: wer.jetzt || new Date() }); return ja ? [...je].filter(([, l]) => l.some((x) => ja.includes(x))).map(([id]) => id) : null;
}
async function nachweise({ dinge }, wer, H) {
  if (!darf("ln", wer) && !darf("ln_anforderung", wer)) return nichts(dinge, KEIN_RECHT); const R = await H.rechnungen(); if (!R) return nichts(dinge, UNGELESEN); const wo = await orteVon(dinge, H), je = new Map(), nicht = [];
  for (const id of L(dinge)) { const z = wo.get(id); if (z.grund) { nicht.push([id, z.grund]); continue; } const l = (await ohneNachweis(z, R, H.heute())).map((x) => `ln-woche:${x.mo}:${x.bi}`); if (l.length) je.set(id, l); else nicht.push([id, "Hier fehlt kein Leistungsnachweis."]); }
  const alle = [...new Set([...je.values()].flat())]; if (!alle.length) return { getan: [], nicht, text: (nicht[0] || [])[1] || "Nichts zu tun", zurueck: null };
  const r = await (await H.nachweisTueren()).lnErinnern({ dinge: alle }, { ...wer, jetzt: wer.jetzt || new Date() }), ja = new Set(r.getan), warum = new Map(r.nicht), getan = [];
  for (const [id, l] of je) { if (l.some((x) => ja.has(x))) getan.push(id); else nicht.push([id, warum.get(l[0]) || "Nicht angefordert."]); }
  return { ...r, getan, nicht, zurueck: getan.length && r.zurueck ? { porte: "geldNachweiseZurueck", args: { dinge: getan, innen: r.zurueck } } : null };
}
async function nachweiseZurueck({ dinge, innen }, wer, H) { const r = await (await H.nachweisTueren())[innen.porte](innen.args, { ...wer, jetzt: wer.jetzt || new Date() }), ok = L(r.getan).length > 0; return { ...r, getan: ok ? L(dinge) : [], nicht: ok ? [] : L(dinge).map((id) => [id, r.text]), zurueck: null }; }

// ---------- Zahlung ----------
async function bezahlt({ dinge, datum }, wer, H) {
  if (!darf("ln", wer)) return nichts(dinge, KEIN_RECHT); const tag = txt(datum) || H.heute(); if (!/^\d{4}-\d{2}-\d{2}$/u.test(tag)) return nichts(dinge, "Bitte den Tag der Zahlung wählen."); if (tag > H.heute()) return nichts(dinge, "Der Tag der Zahlung liegt in der Zukunft.");
  const r = await einzeln(dinge, async (id) => { await H.bezahlt({ nr: nrVon(id), datum: tag, akteur: wer.name }); return ""; });
  return { ...r, text: r.getan.length ? `${viele(r.getan.length, "Rechnung", "Rechnungen")} bezahlt am ${anzeigeTag(tag)}, ${uhr()}` : (r.nicht[0] || [])[1] || "Nichts eingetragen", zurueck: r.getan.length ? { porte: "geldBezahltZurueck", args: { dinge: r.getan } } : null };
}
async function bezahltZurueck({ dinge }, wer, H) { if (!darf("ln", wer)) return nichts(dinge, KEIN_RECHT); const r = await einzeln(dinge, async (id) => { await H.bezahlt({ nr: nrVon(id), datum: "", akteur: wer.name }); return ""; }); return { ...r, text: `Zurückgenommen, ${uhr()}`, zurueck: null }; }

// ---------- Kosten ohne Baustelle ----------
/** Die offenen Kosten, wie der Schirm Kosten-Zuordnung sie zeigt. */
async function offeneKosten(H) {
  const [st, weeks, { kostenZuordnungListe }, { unterkunftBelegungenAufloesen }, { allEinsaetze }] = await Promise.all([H.kosten(), H.wochen(), import("../../../modules/statistik/logic.js"), import("../../../modules/statistik/sammler.js"), import("../../woche.js")]), { kostenOffenAuszug } = await import("../../../modules/planspiel1215/host/innenW3Auszug1222.js"); if (!st || !weeks) return null;
  const eins = allEinsaetze({ weeks }), orte = [...new Set(eins.map((e) => `${txt(e.baustelle)}|${txt(e.anr)}`))].map((k) => { const [baustelle, anr] = k.split("|"); return { baustelle, anr }; }).filter((b) => b.baustelle && b.baustelle !== "—");
  const l = kostenZuordnungListe({ kostenPositionen: unterkunftBelegungenAufloesen(st.alleKosten, eins), decisions: st.zuordnungen, einstellungen: st.einstellungen, baustellen: orte }); return { je: new Map(l.map((x) => [String(x.id), x])), ziel: new Map(L(kostenOffenAuszug(l)).map((x) => [x.id, x.ziel])), orte: [...new Set(orte.map((o) => o.baustelle))].sort((a, b) => a.localeCompare(b, "de")) };
}
/** Die Baustellen zur Wahl (« Andere Baustelle »). */
async function baustellenWahl(_, wer, H) { const K = await offeneKosten(H); return { wahl: K ? K.orte.map((o) => [o, o]) : [] }; }
const kostenId = (id) => dingTeile(id).schluessel, felder = (l) => ({ daten: Object.fromEntries(l.map((x) => [String(x.id), x.datum || null])), kategorien: Object.fromEntries(l.map((x) => [String(x.id), x.kategorie || null])) });
/** Welche der gezeigten Kosten noch offen sind ; die anderen mit ihrem Grund. */
function teilen(dinge, K, braucht = null, auch = null) {
  const gut = [], nicht = [];
  for (const [id, eins] of L(dinge).flatMap((id) => { const l = L(auch && auch[id]); return l.length ? l.map((x) => [id, x]) : [[id, id]]; })) { if (dingTeile(id).art === "kosten-gruppe") { const l = [...K.je.values()].filter((x) => K.ziel.get(String(x.id)) === kostenId(id)); if (l.length) gut.push(...l.map((x) => [id, x])); else nicht.push([id, "Schon entschieden."]); continue; } const x = K.je.get(kostenId(eins)); if (!x) nicht.push([id, "Diese Kosten gibt es nicht mehr."]); else if (x.status !== "vorschlag") nicht.push([id, "Schon entschieden."]); else { const g = braucht && braucht(x); if (g) nicht.push([id, g]); else gut.push([id, x]); } } return { gut, nicht }; }
const zurueckKosten = (l) => (l.length ? { porte: "geldKostenZurueck", args: { dinge: l.map(([, x]) => `kosten:${x.id}`), zeilen: [...new Set(l.map(([id]) => id))], ...felder(l.map(([, x]) => x)) } } : null);

async function kostenEntscheiden({ dinge, status, auch }, wer, H) {
  if (!darf("kosten", wer)) return nichts(dinge, KEIN_RECHT); const K = await offeneKosten(H); if (!K) return nichts(dinge, UNGELESEN);
  const ja = status === "bestaetigt", { gut, nicht } = teilen(dinge, K, ja ? (x) => (x.vorschlag && x.vorschlag.offen ? "Keine Baustelle gefunden. Bitte selbst wählen." : "") : null, auch); if (!gut.length) return { getan: [], nicht, text: (nicht[0] || [])[1] || "Nichts zu tun", zurueck: null };
  let r; try { r = await (await H.statistik()).zuordnungenEntscheiden({ kostenIds: gut.map(([, x]) => String(x.id)), status, akteur: wer.name, drole: wer.drole, grund: ja ? "" : "Im Zwilling: auf alle Baustellen verteilt", ...felder(gut.map(([, x]) => x)) }); } catch (e) { return nichts(dinge, wort(e)); }
  const neu = new Set(L(r.entschieden).map((x) => String(x.kostenId))), zu = new Map(L(r.gesperrt).map((x) => [String(x.kostenId || x.id), txt(x.grund)])), getan = gut.filter(([, x]) => neu.has(String(x.id)));
  for (const [id, x] of gut) if (!neu.has(String(x.id))) nicht.push([id, zu.get(String(x.id)) || "Schon entschieden."]);
  return { getan: [...new Set(getan.map(([id]) => id))], nicht, text: getan.length ? `${viele(getan.length, "Kostenposten", "Kostenposten")} ${ja ? "zugeordnet" : "auf alle Baustellen verteilt"}, ${uhr()}` : (nicht[0] || [])[1], zurueck: zurueckKosten(getan) };
}
async function kostenBaustelle({ dinge, baustelle, auch }, wer, H) {
  if (!darf("kosten", wer)) return nichts(dinge, KEIN_RECHT); const K = await offeneKosten(H); if (!K) return nichts(dinge, UNGELESEN); const ort = K.orte.find((o) => klein(o) === klein(baustelle)); if (!ort) return nichts(dinge, txt(baustelle) ? `„${txt(baustelle)}“ steht nicht im Plan.` : "Bitte eine Baustelle wählen.");
  const { gut, nicht } = teilen(dinge, K, null, auch), repo = await H.statistik(), nach = new Map(gut.map(([id, x]) => [String(x.id), [id, x]])), r = await einzeln([...nach.keys()], async (k) => { const x = nach.get(k)[1]; await repo.zuordnungSetzen({ kostenId: String(x.id), status: "manuell", baustelle: ort, akteur: wer.name, drole: wer.drole, datum: x.datum || null, kategorie: x.kategorie || null }); return ""; });
  const offen = r.nicht.map(([k, g]) => [nach.get(k)[0], g]);
  return { getan: [...new Set(r.getan.map((k) => nach.get(k)[0]))], nicht: [...nicht, ...offen], text: r.getan.length ? `${viele(r.getan.length, "Kostenposten", "Kostenposten")} bei ${ort}, ${uhr()}` : ([...nicht, ...offen][0] || [])[1] || "Nichts geändert", zurueck: zurueckKosten(r.getan.map((k) => nach.get(k))) };
}
async function kostenZurueck({ dinge, zeilen, daten, kategorien }, wer, H) {
  if (!darf("kosten", wer)) return nichts(dinge, KEIN_RECHT); let r; try { r = await (await H.statistik()).zuordnungenZuruecksetzen({ kostenIds: L(dinge).map(kostenId), akteur: wer.name, drole: wer.drole, grund: RUECK, daten, kategorien }); } catch (e) { return nichts(dinge, wort(e)); }
  const zu = new Map(L(r.gesperrt).map((x) => [String(x.kostenId || x.id), txt(x.grund)])); return { getan: [...new Set([...L(dinge).filter((id) => !zu.has(kostenId(id))), ...(zu.size ? [] : L(zeilen))])], nicht: L(dinge).filter((id) => zu.has(kostenId(id))).map((id) => [id, zu.get(kostenId(id))]), text: `Zurückgenommen, ${uhr()}`, zurueck: null };
}

// ---------- Aufgabe ----------
const DIENST = { lnb: "LN-Management", verwaltung: "Verwaltung", statistiker: "Statistik", projektmanager: "Projektleitung" }, TITEL = { rechnung: "Rechnung schreiben oder Nummer eintragen", defizit: "Ursache des Defizits prüfen (Kosten, Rechnungen, Stunden)", nachtrag: "Nachtrag prüfen und beim Kunden anmelden" };
/** Eine Aufgabe für alles, was gezeigt ist : sie nennt jedes Ding ; keinen Betrag. */
const BRIEF = { erinnerung: "Zahlungserinnerung", mahnung: "Mahnung" };
/** Der fertige Text an den Kunden, je Kunde einer. Ohne Betrag : den nennt die Rechnung. */
function brieftext(l, wort, bis) {
  const je = new Map(); for (const x of l) je.set(x.kunde, [...(je.get(x.kunde) || []), x]);
  return [...je].map(([kunde, r]) => { const eins = r.length === 1; return [...(kunde ? [`An: ${kunde}`] : []), `Betreff: ${wort} zu Rechnung ${r.map((x) => x.nr).join(", ")}`, "", "Sehr geehrte Damen und Herren,", "", eins ? "folgende Rechnung ist noch offen:" : "folgende Rechnungen sind noch offen:", ...r.map((x) => `Rechnung ${x.nr}${x.datum ? ` vom ${anzeigeTag(x.datum)}` : ""}, fällig am ${anzeigeTag(x.frist)}`), "", `Bitte überweisen Sie den offenen Betrag bis zum ${anzeigeTag(bis)}. Haben Sie schon gezahlt, ist diese Nachricht erledigt.`, "", "Mit freundlichen Grüßen"].join("\n"); }).join("\n\n----------\n\n");
}
async function aufgabe({ dinge: gezeigt, an, art, brief = "", bis = "" }, wer, H) {
  let dinge = L(gezeigt), nicht = [], namen, beschreibung = ""; const mahnung = art === "mahnung"; if (mahnung && !BRIEF[brief]) return nichts(dinge, "Bitte wählen: Zahlungserinnerung oder Mahnung."); if (mahnung && !(/^\d{4}-\d{2}-\d{2}$/u.test(bis) && bis > H.heute())) return nichts(dinge, "Bitte einen Tag nach heute wählen.");
  try {
    if (art === "zahlung" || mahnung) {   // nachgefragt wird nur, was überfällig ist ; dieselbe Liste wie im Schirm Finanzen
      const R = await H.rechnungen(); if (!R) return nichts(dinge, UNGELESEN); const { rechnungUeberfaelligListe } = await import("../../../modules/ln/rechnungKreis1213.js"), { nrSchluessel } = await import("../../../modules/ln/rechnungBezahlt.js"), faellig = rechnungUeberfaelligListe(R.rechnreg, R.zuordnung, H.heute()), je = new Map(faellig.map((x) => [nrSchluessel(x.id), x.id]));
      nicht = dinge.filter((id) => !je.has(nrSchluessel(nrVon(id)))).map((id) => [id, "Noch nicht überfällig oder schon bezahlt."]); dinge = dinge.filter((id) => je.has(nrSchluessel(nrVon(id)))); namen = dinge.map((id) => je.get(nrSchluessel(nrVon(id))));
      if (mahnung) beschreibung = brieftext([...new Set(namen)].map((nr) => { const x = L(R.rechnreg.rows).find((y) => nrSchluessel(y.nr) === nrSchluessel(nr)) || {}, d = txt(x.datum).slice(0, 10); return { nr, kunde: txt(x.kunde), datum: /^\d{4}-\d{2}-\d{2}$/u.test(d) ? d : "", frist: faellig.find((y) => y.id === nr).frist }; }), BRIEF[brief], bis);
    } else if (TITEL[art]) {
      const [wo, B] = await Promise.all([orteVon(dinge, H), H.baustellen()]), schoen = new Map(L(B).map((b) => [klein(b.name), txt(b.name)])); nicht = dinge.filter((id) => wo.get(id).grund).map((id) => [id, wo.get(id).grund]); dinge = dinge.filter((id) => !wo.get(id).grund); namen = dinge.flatMap((id) => (art === "nachtrag" && wo.get(id).name ? [wo.get(id).name] : wo.get(id).orte.map((o) => schoen.get(o) || o)));
    } else namen = dinge.map((id) => dingTeile(id).schluessel);
  } catch (e) { return nichts(gezeigt, wort(e)); }
  namen = [...new Set(namen)]; if (!namen.length && nicht.length) return { getan: [], nicht, text: nicht[0][1], zurueck: null }; if (!namen.length || !DIENST[an]) return nichts(dinge, "Dafür gibt es keine Aufgabe.");
  const liste = namen.slice(0, 20).join(", ") + (namen.length > 20 ? ` und ${namen.length - 20} weitere` : ""), titel = mahnung ? `${BRIEF[brief]} an den Kunden senden: Rechnung ${liste}` : art === "zahlung" ? `Beim Kunden nach der Zahlung fragen: Rechnung ${liste}` : TITEL[art] ? `${TITEL[art]}: ${liste}` : `Kosten einer Baustelle zuordnen: ${viele(namen.length, "Posten", "Posten")}`;
  if (wer.drole === "qm") { const h = await H.hinweis({ dinge, an, ursache: art === "nachtrag" ? "defizit" : mahnung ? "zahlung" : art, namen }, wer); return { ...h, nicht }; }   // das Qualitätsmanagement schlägt vor, es weist nicht zu (GF-03)
  const selbst = an === wer.drole;
  let t; try { t = await (await H.koordination()).todoSpeichern({ titel, ...(beschreibung ? { beschreibung } : {}), besitzerRolle: an, deadline: berlinTagPlus(H.heute(), 1), prioritaet: "wichtig", quelle: selbst ? "selbst" : "zugewiesen", ...(selbst ? {} : { zugewiesenVon: wer.drole }), gesetztVon: wer.drole, ...relaisFeld(wer) }); } catch (e) { return nichts(dinge, wort(e)); }
  return { getan: dinge, nicht, ...(mahnung ? { hinweis: "Der fertige Text steht in der Aufgabe. An den Kunden ging noch nichts." } : {}), text: `${selbst ? "In deinen Aufgaben" : `Aufgabe an ${DIENST[an]}`}, ${uhr()}${t && t.glockeFehler ? ". Die Abteilung ist noch nicht benachrichtigt." : ""}`, zurueck: t && t.id ? { porte: "geldAufgabeZurueck", args: { id: t.id, dinge } } : null };
}
async function aufgabeZurueck({ id, dinge }, wer, H) {
  const repo = await H.koordination(); try { const s = await repo.uebersicht({ drole: wer.drole }), t = s.leseFehler ? null : L(s.todos).find((x) => x.id === id); if (s.leseFehler) return nichts(dinge, UNGELESEN); if (!t) return nichts(dinge, "Diese Aufgabe gibt es nicht mehr."); if (!["offen", "zugewiesen"].includes(t.status)) return nichts(dinge, "Diese Aufgabe wird schon bearbeitet."); await repo.todoLoeschen(id, RUECK, { rolle: wer.drole, eigene: true }); } catch (e) { return nichts(dinge, wort(e)); }
  return { getan: L(dinge), nicht: [], text: `Aufgabe zurückgenommen, ${uhr()}`, zurueck: null };
}

/** Ein Druck für alles : was eindeutig passt, wird zugeordnet ; der Rest wird eine Aufgabe an das LN-Management. */
async function rechnungLoesen({ dinge }, wer, H) {
  if (!darf("ln", wer)) return nichts(dinge, KEIN_RECHT); const a = await rechnungPassend({ dinge }, wer, H), rest = a.nicht.filter(([, g]) => !FERTIG.has(g)).map(([id]) => id).concat(a.halb || []); if (!rest.length || a.text === UNGELESEN) return a;
  const b = await aufgabe({ dinge: rest, an: "lnb", art: "rechnung" }, wer, H), getan = [...new Set([...a.getan, ...b.getan])], nicht = [...a.nicht.filter(([id]) => !rest.includes(id)), ...b.nicht].filter(([id]) => !getan.includes(id));
  return { getan, nicht, worte: Object.fromEntries(getan.map((id) => [id, b.getan.includes(id) ? "An das LN-Management übergeben" : "zugeordnet"])), text: a.getan.length ? `${a.text.replace(/, \d\d:\d\d.*$/u, "")}. ${b.text}` : b.text, zurueck: a.zurueck || b.zurueck ? { porte: "geldLoesenZurueck", args: { posten: a.zurueck ? a.zurueck.args.posten : [], aufgabe: b.zurueck ? b.zurueck.args : null, dinge: getan } } : null };
}
async function loesenZurueck({ posten, aufgabe: t, dinge }, wer, H) {
  const l = []; if (L(posten).length) l.push(await rechnungZurueck({ posten }, wer, H)); if (t) l.push(await aufgabeZurueck(t, wer, H)); const nicht = l.flatMap((x) => x.nicht), zu = new Set(nicht.map(([id]) => id));
  return { getan: L(dinge).filter((id) => !zu.has(id)), nicht, text: zu.size ? nicht[0][1] : `Zurückgenommen, ${uhr()}`, zurueck: null };
}
const alle = { geldRechnungPassend: rechnungPassend, [GELD_TUER.LOESEN]: rechnungLoesen, geldLoesenZurueck: loesenZurueck, [GELD_TUER.ORTE]: baustellenWahl, [GELD_TUER.WOCHEN]: wochenWahl, [GELD_TUER.NUMMER]: rechnungNummer, geldRechnungZurueck: rechnungZurueck, [GELD_TUER.BEZAHLT]: bezahlt, geldBezahltZurueck: bezahltZurueck, [GELD_TUER.KOSTEN]: kostenEntscheiden, [GELD_TUER.KOSTEN_ORT]: kostenBaustelle, geldKostenZurueck: kostenZurueck, [GELD_TUER.AUFGABE]: aufgabe, geldAufgabeZurueck: aufgabeZurueck, [GELD_TUER.NACHWEISE]: nachweise, geldNachweiseKann: nachweiseKann, geldNachweiseZurueck: nachweiseZurueck };
/** Die Türen, je Name eine ; `H` nur für die Bänke. */
export const geldTueren = (H = GELD_HAUS) => Object.fromEntries(Object.entries(alle).map(([k, f]) => [k, async (args, wer) => { try { return await f(args || {}, wer || {}, H); } catch (e) { return nichts((args || {}).dinge, wort(e) === UNGELESEN ? UNGELESEN : `${UNGELESEN} (${wort(e)})`); } }]));
export const TUEREN = geldTueren();

// ---------- der Beweis (beweis-geld.js) : liest nur ----------
/** Ist es weg ? Dieselbe Rechnung wie die Türen. → Map(id → LAGE | null) ; null : nicht gelesen. */
export async function geldLage(ursache, dinge, H = GELD_HAUS) {
  const R = await H.rechnungen(), ids = L(dinge), aus = new Map(), heute = H.heute(); if (!R || !R.dokumente) return null;   // ohne die Dokumente gilt ein Nachweis als nicht angenommen, und eine fehlende Rechnung verschwände
  if (ursache === "zahlung") {
    const [{ rechnungUeberfaelligListe, bezahltVon }, { bezahltNachNr, nrSchluessel }] = await Promise.all([import("../../../modules/ln/rechnungKreis1213.js"), import("../../../modules/ln/rechnungBezahlt.js")]), idx = bezahltNachNr(R.zuordnung), spaet = new Set(rechnungUeberfaelligListe(R.rechnreg, R.zuordnung, heute).map((x) => nrSchluessel(x.id)));
    for (const id of ids) { const k = nrSchluessel(nrVon(id)), x = L(R.rechnreg.rows).find((y) => nrSchluessel(y.nr) === k), f = txt(x && x.faellig).slice(0, 10);
      aus.set(id, idx.has(k) || (x && bezahltVon(x, idx)) ? { offen: false, eingetragen: true } : !x ? null : spaet.has(k) ? { offen: true, grund: `Rechnung ${txt(x.nr)} ist noch überfällig.` } : /^\d{4}-\d{2}-\d{2}$/u.test(f) && f < heute ? { offen: false } : { offen: true, grund: `Die Zahlung zu Rechnung ${txt(x.nr)} fehlt noch.` }); }
    return aus;
  }
  const [je, wo] = await Promise.all([offeneWochen(R, heute), orteVon(ids, H)]);
  for (const id of ids) {
    const z = wo.get(id); if (z.grund || !L(z.orte).some(Boolean)) { aus.set(id, z.grund === NICHT_MEHR_OFFEN ? { offen: false } : null); continue; }
    const l = wochenVon(z, je), kw = [...new Set(l.map((e) => isoWeek(new Date(`${e.von}T12:00:00`))))], n = l.length ? 0 : (await ohneNachweis(z, R, heute)).length;
    aus.set(id, l.length ? { offen: true, grund: kw.length === 1 ? `Für KW ${kw[0]} fehlt die Rechnung noch.` : `Für ${kw.length} Wochen fehlt die Rechnung noch.` } : n ? { offen: true, grund: `Bei ${viele(n, "Woche", "Wochen")} fehlt noch der Leistungsnachweis.` } : { offen: false, eingetragen: true });
  }
  return aus;
}
