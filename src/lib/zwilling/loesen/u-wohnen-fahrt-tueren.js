// ============================================================
//  DER ZWILLING LÖST · UNTERKUNFT, FAHRT, ADRESSE, DIE TÜREN (JUMEAU-2, 25.12.2026) — jede liest frisch, rechnet wie der Bildschirm « Bedarf » und geht durch die Tür, die Wily schon hat (haus-unterkunft.js, haus-fahrten.js, personalAkte.js).
//  Ein Bett, das heute beginnt, geht am selben Tag noch zurück (keine Nacht vergangen) ; hat es früher begonnen, steht dort « Ist ausgezogen », kein Rückgängig.
// ============================================================
import { berlinTag, berlinTagPlus, dayDate } from "../../dates.js"; import { clean, slug } from "../../format.js";
import { wohnDing } from "./u-wohnen-fahrt.js"; import { nichts, uhr, viele } from "./vertrag.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = clean, gleich = (a, b) => !!txt(a) && slug(txt(a)) === slug(txt(b)), wort = (e) => txt((e && e.message) || e) || "Unbekannter Fehler", RUECK = "Im Zwilling zurückgenommen", STATT = "Im Zwilling neu entschieden: fährt täglich";
const UNGELESEN = "Gerade nicht gelesen. Es wurde nichts geändert.", KEIN_BEDARF = "Hier braucht nach Plan und Adresse niemand mehr ein Bett.";

/** Was die Türen lesen und schreiben (Bänke : eigene, nie die echte Datenbank). */
export const WF_HAUS = {
  async welt() {
    const [{ planungRepository, wochenLesen }, { UK_LESEN }, U, { stand }, { baustellenPersonal }] = await Promise.all([import("../../../data/repositories/planung.js"), import("../../../modules/assistent/voll1224/haus-unterkunft.js"), import("../../../modules/unterkunft/repository.js"), import("../../../modules/assistent/handelnBueroHilfe.js"), import("../../einsatzbereich.js")]);
    const [weeks, haeuser, sd, regeln, zuordnungen] = await Promise.all([planungRepository.listWeeks().then((t) => wochenLesen(L(t), { basis: false })), UK_LESEN.unterkuenfte(), stand("app:stammdaten"), U.unterkunftRegelnRepository.lesen(), U.unterkunftZuordnungRepository.liste()]);
    if (!Array.isArray(weeks) || !weeks.some(Boolean) || !haeuser || !sd || !Array.isArray(sd.mitarbeiter)) return null;
    return { weeks: L(weeks), haeuser, sd, leute: baustellenPersonal(sd.mitarbeiter), regeln, zuordnungen: L(zuordnungen) };
  },
  async haeuser() { return (await import("../../../modules/assistent/voll1224/haus-unterkunft.js")).UK_LESEN.unterkuenfte(); },
  async tueren() { const [{ hausTueren }, { HAUS_WIDERRUF }, { akteTueren }] = await Promise.all([import("../../../modules/assistent/voll1224/haus.js"), import("../../assistent/widerruf1224/haus.js"), import("../../../modules/assistent/voll1224/personalAkte.js")]); return { tueren: { ...hausTueren({}), ...akteTueren(), ...EIGEN }, zurueck: { ...Object.fromEntries(Object.entries(HAUS_WIDERRUF).map(([k, v]) => [k, v.porte])), wfFaehrt: "wfFaehrtZurueck", wfFaehrtStatt: "wfFaehrtStattZurueck" } }; },
  async adresse(tuer, a, wer) { return (await import("./u-stamm-tueren.js")).TUEREN[tuer](a, wer); },
  async entscheidung() { return (await import("../../../modules/unterkunft/repository.js")).unterkunftEntscheidungRepository; },
  async fahrtWelt() { return (await import("../../../modules/assistent/voll1224/haus-fahrten.js")).FG_LESEN.fahrtWelt(); },
  async fahrten(a) { return (await import("../../../modules/assistent/voll1224/haus-fahrten.js")).vorschlaegeFuer(a); },
};
const EIGEN = {
  wfFaehrt: async ({ daten, von }) => { const e = await (await WF_HAUS.entscheidung()).entscheidungFesthalten({ ...daten, entschiedenVon: von }, von); return { ok: true, id: e && e.id }; },
  wfFaehrtZurueck: async ({ ergebnis, von }) => { await (await WF_HAUS.entscheidung()).entscheidungZuruecknehmen({ id: ergebnis.id, grund: RUECK, akteur: von }); return { ok: true }; },
  /** « Fährt täglich » statt einer Entscheidung, die schon da ist : erst die alte zurücknehmen, dann die neue ; geht die neue nicht, steht die alte wieder da. */
  wfFaehrtStatt: async ({ daten, alt, von }) => {
    const R = await WF_HAUS.entscheidung(); await R.entscheidungZuruecknehmen({ id: alt.id, grund: STATT, akteur: von });
    try { const e = await R.entscheidungFesthalten({ ...daten, entschiedenVon: von }, von); return { ok: true, id: e && e.id }; } catch (e) { await R.entscheidungFesthalten(alt, von).catch(() => { throw new Error(`${wort(e)} Die alte Entscheidung ist zurückgenommen: Sieh bitte in der Unterkunft nach.`); }); throw e; }
  },
  wfFaehrtStattZurueck: async ({ alt, ergebnis, von }) => { const R = await WF_HAUS.entscheidung(); await R.entscheidungZuruecknehmen({ id: ergebnis.id, grund: RUECK, akteur: von }); await R.entscheidungFesthalten(alt, von); return { ok: true }; },
};
const rechte = (wer) => ({ profil: wer.drole, schreibRechte: wer.schreibRechte || null, von: wer.name });
/** `schritte` : [{ ding, porte, args, wer?, fest? }] nacheinander ; ein Nein hält die anderen nicht auf. */
async function gehen(schritte, nicht, wer, text, mehr = {}) {
  const T = await WF_HAUS.tueren(), w = rechte(wer), gut = new Set(), zurueck = [], leute = []; let fest = false;
  for (const s of schritte) try {
    const args = typeof s.args === "function" ? await s.args() : s.args, r = await T.tueren[s.porte]({ ...args, ...w }); if ((!r || r.ok === false) && !(r && r.teil)) throw new Error((r && r.refus && r.refus.text) || "Das wurde nicht gespeichert.");
    if (r.ok === false) nicht.push([s.ding, r.refus.text]); else gut.add(s.ding); if (s.wer) leute.push(...L([].concat(s.wer))); if (s.fest || !T.zurueck[s.porte]) fest = true; else zurueck.push({ ding: s.ding, porte: T.zurueck[s.porte], args: { ...args, ergebnis: r }, schritt: s });
  } catch (e) { nicht.push([s.ding, wort(e)]); }
  // `vor` : ein Schritt, der nur für den nächsten da ist (Auszug vor dem Einzug). Ging der nächste nicht, kommt er zurück : niemand verliert sein Bett.
  for (const s of schritte.filter((x) => x.vor && gut.has(x.ding) && nicht.some(([id]) => id === x.ding))) { const i = zurueck.findIndex((z) => z.schritt === s); if (i < 0) continue; const [z] = zurueck.splice(i, 1); try { const r = await T.tueren[z.porte]({ ...z.args, ...w }); if (r && r.ok === false) throw new Error((r.refus && r.refus.text) || ""); } catch (e) { nicht.push([s.ding, `Der bisherige Aufenthalt ist beendet, das neue Bett fehlt. Sieh bitte in der Unterkunft nach. ${e && e.message ? e.message : ""}`.trim()]); } gut.delete(s.ding); }
  for (const z of zurueck) delete z.schritt;
  const getan = [...gut].filter((id) => !nicht.some(([x]) => x === id)), namen = [...new Set(leute)];
  return { getan, nicht, text: gut.size ? `${text(namen.length, getan.length)}, ${uhr(wer.jetzt)}` : (nicht[0] || [])[1] || "Es gab nichts zu tun.", ...(namen.length ? { namen } : {}), ...(gut.size && mehr.hinweis ? { hinweis: mehr.hinweis } : {}), zurueck: zurueck.length && !fest ? { porte: "wfZurueck", args: { schritte: zurueck } } : null };
}

// ---------- ein Bett ----------
/** « unterkunft:<Kennung> » ist eine Entscheidung mit ihrer Person, ihrer Baustelle und ihren Tagen : genau darum geht es, nicht um die nächste Woche dieser Person. */
async function ausEntscheidung(ids, haeuser) {
  const mein = ids.filter((id) => /^unterkunft:./u.test(txt(id))), je = new Map(); if (!mein.length) return je;
  const l = await (await WF_HAUS.entscheidung()).liste(); if (!Array.isArray(l)) return null; const { bettDeckt } = await import("../../../modules/planspielFassung/direkt/faelle/bettDeckt.js");
  for (const id of mein) {
    const e0 = l.find((x) => x && `unterkunft:${txt(x.id)}` === txt(id)); if (!e0) continue;
    //  zurückgenommen und neu entschieden : es gilt, was jetzt für dieselbe Person, Baustelle und denselben Beginn steht (die Stadt nennt bis zum nächsten Lesen die alte Nummer)
    const e = e0.zurueckgenommen ? l.find((x) => x && !x.zurueckgenommen && gleich(x.baustelle, e0.baustelle) && txt(x.von).slice(0, 10) === txt(e0.von).slice(0, 10) && (txt(x.mitarbeiterId) || txt(x.mitarbeiterName)) === (txt(e0.mitarbeiterId) || txt(e0.mitarbeiterName))) || e0 : e0;
    const von = txt(e.von).slice(0, 10), bis = txt(e.bis).slice(0, 10), zeit = { ma: txt(e.mitarbeiterId), name: txt(e.mitarbeiterName), von, bis };
    if (e.zurueckgenommen || txt(e.wahl) === "fahrt" || !von || bettDeckt(haeuser, zeit)) { je.set(id, []); continue; }
    const tage = [von]; while (tage.length < 62 && tage.at(-1) < bis) tage.push(berlinTagPlus(tage.at(-1), 1));
    je.set(id, [{ id: txt(id), maId: zeit.ma, name: zeit.name, baustelle: txt(e.baustelle), baustellenAdresse: "", von, bis, tage, naechte: tage.length, kw: von, entscheidung: e }]);
  } return je;
}
/** Wer hinter einem Ding noch ein Bett braucht : die nächste Woche, in der es fehlt ; dieselbe Rechnung wie der Bildschirm. */
async function bedarfe(ids, W, namen = {}) {
  const { neueAnfragen } = await import("../../../modules/unterkunft/ukBedarf.js"), alle = neueAnfragen({ weeks: W.weeks, unterkuenfte: W.haeuser, mitarbeiter: W.leute, baustellenAdr: W.sd.baustellenAdr || {}, regeln: W.regeln, wochen: 4 }), je = new Map(), vergeben = new Set(), fest = await ausEntscheidung(L(ids), W.haeuser); if (!fest) throw new Error(UNGELESEN);
  for (const id of ids) {
    if (fest.has(id)) { je.set(id, fest.get(id)); continue; }
    const x = wohnDing({ id, name: namen[id] }) || {}, l = alle.filter((p) => (x.ma ? txt(p.maId) === x.ma || gleich(p.name, x.ma) : true) && (x.ort ? gleich(p.baustelle, x.ort) : true) && (x.name ? gleich(p.name, x.name) : true) && (x.ma || x.ort || x.name)), kw = l.map((p) => p.kw).sort()[0];
    je.set(id, l.filter((p) => p.kw === kw).filter((p) => { const k = `${p.id}|${p.kw}`; if (vergeben.has(k)) return false; vergeben.add(k); return true; }));
  } return je;
}
/** Nur lesen, für den Beweis nach dem Druck (beweis-ressourcen.js) : → Map(id → [Bedarf]) | null */
async function wohnBedarf({ dinge: ids, namen }) {
  const W = await WF_HAUS.welt(); if (!W) return null; const R = await WF_HAUS.entscheidung(), E = R && R.liste ? L(await R.liste()).filter((e) => e && !e.zurueckgenommen && !e.ruecknahmeAm && txt(e.wahl) === "fahrt") : [];   // « fährt täglich » ist entschieden, auch ohne Bett
  const je = await bedarfe(ids, W, namen); for (const [id, l] of je) je.set(id, l.filter((p) => !E.some((e) => txt(e.mitarbeiterId) === txt(p.maId) && gleich(e.baustelle, p.baustelle) && txt(e.von) <= (txt(p.bis) || "9999") && txt(p.von) <= (txt(e.bis) || "9999")))); return je;
}
const offeneIds = async (ids, namen) => { const je = await wohnBedarf({ dinge: ids, namen }).catch(() => null); if (!je) return null; return ids.filter((id) => je.get(id).length); };
/** Nach dem Druck (beweis-leser.js) : wer hat hier noch kein Bett ? → Map(id → LAGE), oder null : nicht gelesen. */
export async function bettLage(dinge) {
  const aus = new Map();
  for (const d of L(dinge)) { const q = await wohnBedarf({ dinge: [d.id], namen: { [d.id]: txt(d.name) } }); if (!q) return null; const l = [...q.values()].flat(), n = [...new Set(l.map((p) => p.name))]; aus.set(d.id, n.length ? { offen: true, grund: n.length < 4 ? `${n.join(", ")} ${n.length === 1 ? "hat" : "haben"} noch kein Bett.` : `${n.length} Personen haben noch kein Bett.` } : { offen: false, eingetragen: true }); }
  return aus;
}
async function haeuserWahl({ dinge, namen }) {
  const W = await WF_HAUS.welt(); if (!W) return []; const { haeuserInDerNaehe } = await import("../../../modules/unterkunft/ukBedarf.js"), l = [...(await bedarfe(L(dinge), W, namen)).values()].flat(); if (!l.length) return [];
  const p = l[0], tage = [...new Set(l.flatMap((x) => x.tage))].sort(), wer = new Set(l.map((x) => x.maId || x.name)).size;
  return haeuserInDerNaehe({ baustelle: p.baustelle, adresse: p.baustellenAdresse, tage, unterkuenfte: W.haeuser.filter((u) => u && txt(u.name) && !u.deletedAt && !u.archiviert), zuordnungen: W.zuordnungen }).filter((u) => u.plaetze > 0 && u.freiMin > 0).sort((a, b) => (b.freiMin >= wer) - (a.freiMin >= wer)).slice(0, 30).map((u) => [u.id, u.freiMin >= wer ? `${txt(u.name)}, ${u.freiMin} frei` : `${txt(u.name)}, ${u.freiMin} frei für ${wer} Personen`, new Set(l.map((x) => slug(x.baustelle))).size === 1 && u.naeheText !== "weiter weg / unbekannt" ? u.naeheText : ""]);
}
/** Umziehen : `eingabe` « <neues Haus>|<altes Haus>|<ab> » (Vertrag beendet oder storniert). Der alte Aufenthalt endet zuerst, sonst braucht dort niemand ein Bett und es wird nichts gebucht. */
function altRaus(W, dinge, namen, altId, ab, heute) {
  const u = altId && W.haeuser.find((h) => h.id === altId); if (!u || !/^\d{4}-\d\d-\d\d$/u.test(ab)) return []; const l = [];
  for (const id of L(dinge)) { const n = txt((wohnDing({ id, name: (namen || {})[id] }) || {}).name) || txt(id).replace(/^ohnebett:/u, ""); for (const b of L(u.belegungen)) if (!b.deletedAt && gleich(b.name, n) && (!txt(b.bis) || txt(b.bis).slice(0, 10) > ab) && !l.some((x) => x.b.id === b.id)) l.push({ id, u, b, weg: txt(b.von).slice(0, 10) > heute }); }
  return l;
}
async function bettBuchen({ dinge, namen, eingabe }, wer) {
  const [neuId, altId = "", ab = ""] = txt(eingabe).split("|"), W0 = await WF_HAUS.welt(), W = W0 && { ...W0 }; if (!W) return nichts(L(dinge), UNGELESEN); const haus = W.haeuser.find((u) => u.id === neuId); if (!haus) return nichts(L(dinge), "Wähl bitte eine Unterkunft aus.");
  const [{ bild }, LOGIK, { rufNeu }] = await Promise.all([import("../../../modules/assistent/voll1224/haus-unterkunft.js"), import("../../../modules/unterkunft/logic.js"), import("../../../modules/assistent/handelnBueroHilfe.js")]), nicht = [], schritte = [], heute = berlinTag(wer.jetzt), raus = altRaus(W, dinge, namen, altId, ab, heute); let begonnen = false;
  if (raus.length) W.haeuser = W.haeuser.map((u) => (u.id !== altId ? u : { ...u, belegungen: L(u.belegungen).flatMap((b) => { const x = raus.find((y) => y.b.id === b.id); return !x ? [b] : x.weg ? [] : [{ ...b, bis: ab }]; }) }));
  // reicht das Haus nicht für alle, ziehen so viele ein, wie Platz haben ; die anderen nennt der Hinweis, und ihre Zeile bleibt offen
  const je0 = await bedarfe(L(dinge), W, namen), dabei = new Set(), ohne = new Set(), jeder = (p) => p.maId || p.name, alle = [...je0.values()].flat(), { haeuserInDerNaehe } = await import("../../../modules/unterkunft/ukBedarf.js"), platz = alle.length ? haeuserInDerNaehe({ tage: [...new Set(alle.flatMap((p) => p.tage))].sort(), unterkuenfte: [haus], zuordnungen: W.zuordnungen })[0] : null, frei = platz && platz.plaetze > 0 ? platz.freiMin : Infinity;
  for (const p of alle) if (dabei.has(jeder(p)) || dabei.size < frei) dabei.add(jeder(p)); else ohne.add(p.name);
  if (alle.length && !dabei.size) return nichts(L(dinge), `In ${txt(haus.name)} ist kein Bett mehr frei.`);
  for (const [id, voll] of je0) {
    if (!voll.length) { nicht.push([id, KEIN_BEDARF]); continue; } const l = voll.filter((p) => dabei.has(jeder(p))); if (!l.length) { nicht.push([id, `In ${txt(haus.name)} war kein Bett mehr frei.`]); continue; } const je = new Map(), mein = raus.filter((x) => x.id === id);
    for (const { u, b, weg } of mein) schritte.push({ ding: id, vor: true, porte: weg ? "unterkunftAufenthaltStornieren" : "unterkunftAuszug", args: { unterkunftId: u.id, belegungId: b.id, ...(weg ? {} : { tag: ab }), vorher: { maId: b.maId || null, name: txt(b.name), von: b.von, bis: b.bis || "", bett: txt(b.bett) } } }); for (const p of l) { const k = `${p.von}|${p.bis}`; je.set(k, [...(je.get(k) || []), { maId: p.maId, name: p.name }]); }
    for (const [k, leute] of je) { const [von, bis] = k.split("|"), zeit = { von, bis }, fest = von < heute; begonnen = begonnen || fest;
      schritte.push({ ding: id, porte: "unterkunftBelegen", wer: leute.map((p) => p.name), fest, args: async () => { const q = await WF_HAUS.haeuser(); if (!q) throw new Error(UNGELESEN); if (mein.some((x) => L((q.find((u) => u.id === altId) || {}).belegungen).some((b) => b.id === x.b.id && !b.deletedAt && (!txt(b.bis) || txt(b.bis).slice(0, 10) > ab)))) throw new Error("Der bisherige Aufenthalt ist noch offen. Es wurde nichts gebucht."); return { unterkunftId: haus.id, haus: txt(haus.name), leute, zeit, bett: "", ruf: rufNeu(), bild: bild(q, haus.id, leute, zeit, LOGIK) }; } }); }
  }
  return gehen(schritte, nicht, wer, (n) => `${viele(n, "Person wohnt", "Personen wohnen")} in ${txt(haus.name)}`, { hinweis: [ohne.size ? `Noch ohne Bett: ${[...ohne].slice(0, 4).join(", ")}${ohne.size > 4 ? ` und ${ohne.size - 4} weitere` : ""}.` : "", begonnen ? "Der Aufenthalt hat schon begonnen. Zieht doch niemand ein, trag bitte einen Auszug ein." : ""].filter(Boolean).join(" ") });
}
async function keinBett({ dinge, namen }, wer) {
  const W = await WF_HAUS.welt(); if (!W) return nichts(L(dinge), UNGELESEN); const nicht = [], schritte = [], { entscheidungFehler } = await import("../../../modules/unterkunft/entscheidung.js");
  for (const [id, l] of await bedarfe(L(dinge), W, namen)) { if (!l.length) nicht.push([id, KEIN_BEDARF]); for (const p of l) { const alt = p.entscheidung ? { ...p.entscheidung, entschiedenVon: txt(p.entscheidung.entschiedenVon) || wer.name } : null;
    schritte.push({ ding: id, porte: alt ? "wfFaehrtStatt" : "wfFaehrt", wer: p.name, fest: !!alt && !!entscheidungFehler(alt), args: { ...(alt ? { alt } : {}), daten: { mitarbeiterId: p.maId, mitarbeiterName: p.name, baustelle: p.baustelle, von: p.von, bis: p.bis, naechte: p.naechte, wahl: "fahrt", notiz: "Im Zwilling entschieden: fährt täglich" } } }); } }
  return gehen(schritte, nicht, wer, (n) => `${viele(n, "Person fährt", "Personen fahren")} täglich`);
}

// ---------- wohnt noch dort ? ----------
/** Der Aufenthalt in diesem Bett, der heute läuft und kein Ende hat. */
const laeuft = (q, id, heute) => { const x = wohnDing(id) || {}, u = L(q).find((h) => h.id === x.haus), b = u && L(u.belegungen).find((e) => !e.deletedAt && !/storn/iu.test(txt(e.status)) && gleich(e.bett, x.bett) && txt(e.von).slice(0, 10) <= heute && (!txt(e.bis) || txt(e.bis).slice(0, 10) >= heute)); return b ? { u, b } : null; };
const aufenthaltKann = async ({ dinge }, wer) => { const q = await WF_HAUS.haeuser(); return q ? L(dinge).filter((id) => laeuft(q, id, berlinTag(wer.jetzt))) : null; };
async function aufenthalt({ dinge }, wer, schritt, text) {
  const q = await WF_HAUS.haeuser(); if (!q) return nichts(L(dinge), UNGELESEN); const nicht = [], schritte = [];
  for (const id of L(dinge)) { const x = laeuft(q, id, berlinTag(wer.jetzt)), s = x ? schritt(x) : "In diesem Bett ist heute niemand eingetragen."; if (typeof s === "string") nicht.push([id, s]); else schritte.push({ ding: id, wer: txt(x.b.name), ...s }); }
  return gehen(schritte, nicht, wer, text);
}
const auszug = (tag) => ({ u, b }) => (!/^\d{4}-\d\d-\d\d$/u.test(tag) ? "Das Datum ist nicht lesbar." : tag < txt(b.von).slice(0, 10) ? "Der Tag liegt vor dem Einzug." : txt(b.bis) && txt(b.bis).slice(0, 10) < tag ? "Der Aufenthalt endet schon vorher." : { porte: "unterkunftAuszug", args: { unterkunftId: u.id, belegungId: b.id, tag, vorher: { von: b.von, bis: b.bis || "" } } });

// ---------- die Fahrt ----------
/** « ohnefahrt:<Tag>:<Ort> » → die Autos, die zu dieser Schicht fahren könnten ; Baustelle und Woche, wie sie im Plan stehen. */
async function fahrt(id, name, W, wer) {
  const x = wohnDing({ id, name }) || {}, { weekEinsaetze } = await import("../../woche.js"); if (!x.tag) return { grund: "Hier fehlt der Tag." }; if (x.tag < berlinTag(wer.jetzt)) return { grund: "Dieser Tag ist schon vorbei." };
  for (const w of W.weeks) for (const e of weekEinsaetze(w)) { const d = dayDate(w.monday, e.tag); if (!d || berlinTag(d) !== x.tag || !(gleich(e.baustelle, x.ort) || gleich(e.baustelle, x.name))) continue;
    const r = await WF_HAUS.fahrten({ weekTag: w.tag, baustelle: e.baustelle, tage: [x.tag], nurFest: true }); if (!r) return { grund: UNGELESEN, offen: true }; return r.fest ? { ziele: r.ziele, autos: r.fest, ohne: r.ohne } : { grund: "Kein Auto fährt an diesem Tag dorthin, in dem noch Platz ist." }; }
  return { grund: "Diese Schicht steht so nicht mehr im Plan." };
}
/** Wer an diesem Tag dort arbeitet und noch in keinem Auto sitzt ; `kann` : mit gültigem Führerschein. */
async function mannschaft(id, name, wer) {
  const x = wohnDing({ id, name }) || {}, [W, F, { weekEinsaetze }, { fuehrerscheinPruefen, sitzplaetze }] = await Promise.all([WF_HAUS.welt(), WF_HAUS.fahrtWelt(), import("../../woche.js"), import("../../../modules/fahrgemeinschaft/logic.js")]); if (!W || !F) return null; if (!x.tag || x.tag < berlinTag(wer.jetzt)) return { leute: [] };
  const person = (p) => txt(p && p.maId) || slug(txt(p && p.name)), heuteAuto = [...F.fgs, ...F.hand].filter((f) => f && !f.deletedAt && !["Beendet", "Abgelehnt"].includes(f.status) && txt(f.datum).slice(0, 10) === x.tag), sitzt = new Set(heuteAuto.flatMap((f) => [f.fahrer || { maId: f.fahrerId, name: f.fahrerName }, ...L(f.mitfahrer)]).filter(Boolean).map(person)), je = new Map(); let ort = "";
  for (const w of W.weeks) for (const e of weekEinsaetze(w)) { const d = dayDate(w.monday, e.tag); if (!d || berlinTag(d) !== x.tag || !txt(e.name) || !(gleich(e.baustelle, x.ort) || gleich(e.baustelle, x.name))) continue; ort = e.baustelle; const p = { maId: e.maId || (W.leute.find((m) => gleich(m.name, e.name)) || {}).id || null, name: txt(e.name) }; if (!sitzt.has(person(p)) && !je.has(person(p))) je.set(person(p), p); }
  const wagen = (p) => { const l = L(F.fuhr.zuordnungen).filter((z) => (txt(z.mitarbeiterId) && p.maId ? z.mitarbeiterId === p.maId : gleich(z.mitarbeiterName, p.name)) && (!txt(z.von) || txt(z.von).slice(0, 10) <= x.tag) && (!txt(z.bis) || txt(z.bis).slice(0, 10) >= x.tag)); return l.length === 1 ? L(F.fuhr.fahrzeuge).find((v) => v.id === l[0].fahrzeugId && !v.deletedAt) || null : null; };
  const leute = [...je.values()].map((p) => { let schein = true; try { fuehrerscheinPruefen(p.maId, F.fuhr.fuehrerscheine || {}, x.tag); } catch { schein = false; } const v = wagen(p); return { ...p, schluessel: person(p), schein, wagen: v, plaetze: v ? sitzplaetze(v) : 5 }; });
  return { leute, ort, tag: x.tag, schon: heuteAuto.some((f) => gleich(f.baustelle, ort)) };
}
const fahrerWahl = async ({ dinge, namen }, wer) => { const id = L(dinge)[0], m = await mannschaft(id, (namen || {})[id], wer); if (!m) throw new Error(UNGELESEN); return m.leute.filter((p) => p.schein).map((p) => [p.schluessel, `${p.name}${p.wagen ? `, ${txt(p.wagen.kennzeichen) || txt(p.wagen.name)}` : ", eigenes Auto"}`]); };
async function fahrerNehmen({ dinge, namen, eingabe }, wer) {
  const id = L(dinge)[0], m = await mannschaft(id, (namen || {})[id], wer); if (!m) return nichts([id], UNGELESEN); const f = m.leute.find((p) => p.schluessel === txt(eingabe) && p.schein); if (!f) return nichts([id], "Wähl bitte aus, wer fährt.");
  const mit = m.leute.filter((p) => p !== f).slice(0, Math.max(0, f.plaetze - 1)).map(({ maId, name }) => ({ maId, name })), rest = m.leute.length - 1 - mit.length;
  return gehen([{ ding: id, porte: "fahrtAnlegen", wer: [f.name, ...mit.map((p) => p.name)], args: { datum: m.tag, baustelle: m.ort, fahrerId: f.maId, fahrerName: f.name, mit, fahrzeugId: f.wagen ? f.wagen.id : null, plaetze: f.plaetze, abfahrtZeit: "", abfahrtOrt: "", mehrfahrzeugGrund: m.schon ? "Im Zwilling eingetragen" : "" } }], [], wer, () => `${f.name} fährt${mit.length ? `, ${viele(mit.length, "Person fährt", "Personen fahren")} mit` : ""}`, { hinweis: rest > 0 ? `${viele(rest, "Person hat", "Personen haben")} noch keinen Platz.` : "" });
}
async function fahrten({ dinge, namen }, wer) {
  const W = await WF_HAUS.welt(); if (!W) return nichts(L(dinge), UNGELESEN); const nicht = [], schritte = []; let autos = 0;
  for (const id of L(dinge)) { const f = await fahrt(id, (namen || {})[id], W, wer); if (f.grund) nicht.push([id, f.grund]); else { autos += f.autos; schritte.push({ ding: id, porte: "fahrtenPlanen", args: { fest: true, ziele: f.ziele } }); } }
  return gehen(schritte, nicht, wer, () => `${viele(autos, "Auto", "Autos")} eingetragen`);
}

// ---------- die Adresse : nur, ob noch eine fehlt ; geschrieben wird in u-stamm-tueren.js ----------
async function adressBedarf(id, namen, W) { const x = wohnDing({ id, name: (namen || {})[id] }) || {}, l = [...(await bedarfe([id], W, namen)).values()][0] || []; return { x, l, p: l[0] || null }; }
const ortVon = ({ l }) => (l.find((p) => p.fehlt.some((t) => /Baustelle/u.test(t))) || {}).baustelle || "";
const fehltStart = ({ l }) => l.find((p) => p.maId && p.fehlt.some((t) => /Startadresse$/u.test(t))) || null;
const adresseKann = (f) => async ({ dinge, namen }) => { const W = await WF_HAUS.welt(); if (!W) return null; const gut = []; for (const id of L(dinge)) if (f(await adressBedarf(id, namen, W))) gut.push(id); return gut; };
async function zeile({ dinge, namen, strasse, plz, ort }, wer, wohin) {
  const W = await WF_HAUS.welt(), id = L(dinge)[0]; if (!W) return nichts([id], UNGELESEN); const z = wohin(await adressBedarf(id, namen, W)); if (!z) return nichts([id], "Diese Adresse steht schon da.");
  const r = await WF_HAUS.adresse(z[0], { strasse, plz, ort, ...z[1] }, wer), da = L(r && r.getan).length > 0; return { ...r, getan: da ? [id] : [], nicht: da ? [] : [[id, (L(r && r.nicht)[0] || [])[1] || "Nichts geändert."]] };
}

export const TUEREN = {
  wfHaeuser: haeuserWahl, wfWohnBedarf: wohnBedarf, wfBettKann: ({ dinge, namen }) => offeneIds(L(dinge), namen), wfBettBuchen: bettBuchen, wfKeinBett: keinBett,
  wfAufenthaltKann: aufenthaltKann, wfWohntNoch: (a, wer) => aufenthalt(a, wer, ({ u, b }) => ({ porte: "unterkunftAufenthaltBestaetigen", args: { unterkunftId: u.id, belegungId: b.id } }), (n) => `${viele(n, "Person wohnt", "Personen wohnen")} noch dort`), wfAuszug: (a, wer) => aufenthalt(a, wer, auszug(txt(a.eingabe)), () => "Auszug eingetragen"),
  wfFahrten: fahrten, wfFahrerWahl: fahrerWahl, wfFahrer: fahrerNehmen, async wfFahrtenKann({ dinge, namen }, wer) { const W = await WF_HAUS.welt(); if (!W) return null; const gut = []; for (const id of L(dinge)) { const f = await fahrt(id, (namen || {})[id], W, wer); if (!f.grund || f.offen) gut.push(id); } return gut; },
  /** Die Zeile nennt Person oder Baustelle nicht mit Nummer : sie steht im Bedarf. Geschrieben wird durch dieselben Türen (u-stamm-tueren.js). */
  wfZeileAdresse: (a, wer) => zeile(a, wer, (q) => { const ort = ortVon(q); return ort && ["stammAdresse", { dinge: [`bedarf:zeile:${ort}`], baustelle: ort }]; }), wfZeileStart: (a, wer) => zeile(a, wer, (q) => { const p = fehltStart(q); return p && ["stammStartadresse", { dinge: [`bedarf:${p.maId}:${p.baustelle}`], person: p.maId }]; }),
  wfAdresseBaustelleKann: adresseKann(ortVon), wfAdressePersonKann: adresseKann(fehltStart),
  /** Der Weg zurück, in umgekehrter Reihenfolge ; was inzwischen anders ist, bleibt stehen und wird genannt. */
  async wfZurueck({ schritte }, wer) {
    const T = await WF_HAUS.tueren(), w = rechte(wer), gut = new Set(), nicht = []; for (const s of [...L(schritte)].reverse()) try { const r = await T.tueren[s.porte]({ ...s.args, ...w }); if (r && r.ok === false) throw new Error((r.refus && r.refus.text) || "Das ging nicht zurück."); gut.add(s.ding); } catch (e) { nicht.push([s.ding, wort(e)]); }
    const getan = [...gut].filter((x) => !nicht.some(([y]) => y === x)); return { getan, nicht, text: getan.length ? `Zurückgenommen, ${uhr(wer.jetzt)}` : (nicht[0] || [])[1] || "Es gab nichts zurückzunehmen.", zurueck: null };
  },
};
