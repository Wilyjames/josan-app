// ============================================================
//  DER ZWILLING LÖST · DIE MELDUNG UND IHRE SACHE (FONCTIONS-1, 25.12.2026 ; Chef 24.12. 23:08 : jedes Problem hat seinen Knopf).
//  Eine Meldung (« stoerungen:kompass:bestand_niedrig:<Artikel> ») spricht von einer Sache, die ihre Knöpfe schon hat (« artikel:<id> », Ursache `bestand`).
//  Hier steht einmal, welche. Das Register zeigt dann die Knöpfe der Sache auf der Zeile der Meldung ; der Druck handelt auf die Sache, das Ergebnis nennt wieder die Meldung (`von`).
//  Hat die Meldung schon eigene Knöpfe, bleibt es bei ihnen. PUR bis auf `meldungLesen` (liest nur, nie bei jedem Bild).
// ============================================================
import { berlinTag, dayDate, isoDay, montagVonWeekTag } from "../../dates.js";
import { dossierAn } from "./beweis-lauf.js";
import { RELAIS_HAUS, OFFEN, sachenVon } from "./relais.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v == null ? "" : v).trim(), klein = (v) => txt(v).toLowerCase();
const LIEGT = /nicht geprüft|wartet auf (?:die |eine )?Prüfung|zu prüfen|Prüfung durch|eingereicht/iu;
/** « stoerungen:kompass:regel:rest » → { regel, rest } ; « stoerungen:schirm:art:rest » → { regel: "schirm:art", rest } ; sonst null. */
export function meldungLesenId(id) {
  const m = /^(?:(?:stoerungen|voraus|signale?):)?(kompass|schirm|assistent):([a-z_]+)(?::([\s\S]*))?$/u.exec(txt(id)); return m ? { regel: m[1] === "kompass" ? m[2] : `${m[1]}:${m[2]}`, rest: txt(m[3]) } : null;
}
const eins = (u, id, mehr = {}) => [{ u, id, ...mehr }];
/** Regel → ihre Sache, wenn die Kennung sie schon nennt. */
const REGEL = Object.freeze({
  fahrzeug_tuev_laeuft_ab: (r, d, u) => eins(u === "termin" ? "termin" : "fahrzeug", `fahrzeug:${r}`, { grund: txt(d.name) || "TÜV" }),
  fuehrerschein_laeuft_ab: (r) => eins("termin", `schein:${r.replace(/^fs\|/u, "")}`),
  ln_scan_ohne_zuordnung: (r) => (r && r !== "gesamt" && !/^kl:/u.test(r) ? eins("ln", `ln-scan:${r}`) : []),   // ein Blatt ohne Baustelle oder Zeitraum : hier zuordnen, nicht nur weitergeben (JUMEAU-3, 25.12.)
  bestand_niedrig: (r) => eins("bestand", `artikel:${r}`),
  nk_bewertung_offen: (r) => eins("abweichung", `abweichung:${r.split(":")[0]}`), nk_frist_ueberschritten: (r) => eins("abweichung", `abweichung:${r.split(":")[0]}`), nk_wirksamkeit_offen: (r) => eins("abweichung", `abweichung:${r.split(":")[0]}`), nk_massnahme_fehlt: (r) => eins("abweichung", `abweichung:${r.split(":")[0]}`),
  "schirm:nk": (r) => eins("abweichung", `abweichung:${r.split(":")[0]}`),
  "schirm:fahrzeug": (r, d) => eins("fahrzeug", `fahrzeug:${r.split(":")[0]}`, { grund: `${txt(d.name)}. ${txt(d.grund)}` }),
  ma_nicht_planbar: (_r, d) => eins("nachweis", txt(d.id)),
  tausch_offen: (r) => (r && r !== "gesamt" ? eins("ja", `antrag:${r}`) : []),
});
/** Ein Assistent nennt seine Sache nur als Fingerabdruck (kurzHash) : « assistent:<Name>:unterkunft:<16 Zeichen> ». */
const ABDRUCK = /^(anfrage|artikel|unterkunft|los|ln|baustelle|schicht|entscheidung):([0-9a-f]{16})(?::[a-z0-9_]+)?$/u;
/** Eine Sache, deren Knöpfe unter einer anderen Ursache stehen, oder die anders heißt. */
function andereUrsache(u, d) {
  const id = txt(d.id); let m;
  if (u === "pruefen" && /^(?:ln|schicht|ln-woche):/u.test(id) && LIEGT.test(txt(d.grund))) return eins("ln", id);
  if (u !== "ln" && /^lnanfrage:/u.test(id)) return eins("ln", id);   // eine laufende Anforderung stand unter « Entscheiden » : zu entscheiden ist da nichts, es fehlt der Nachweis (JUMEAU-3, 25.12.)
  if (u === "zusage" && (m = /^bestaetigung:(.+)$/u.exec(id))) return eins("zusage", `mitarbeiter:${m[1]}`);
  // JUMEAU-2 25.12 (Concept 1 n° 3) : diese drei hatten nur « Aufgabe an … »
  if (u === "absage" && /^mitarbeiter:./u.test(id)) return eins("zusage", id);
  if (u === "abwesend" && /^schicht:./u.test(id)) return eins("person", id);   // « Sicherungsposten fällt morgen aus » : an der Schicht fehlt jemand, gelöst wird es mit einem Ersatz ; der Antrag selbst hat seine eigene Zeile (JUMEAU-2, 25.12.)
  if (u === "zusage" && (m = /^sakra:(\d{4}-\d\d-\d\d:\d+-[0-6])(?:-\d+)?$/u.exec(id))) return eins(/Abwesend|abgelehnt/u.test(txt(d.grund)) ? "person" : "zusage", `schicht:${m[1]}`);
  if (u === "anders" && /^Team und Schicht: .*[Aa]bwesend/u.test(txt(d.grund)) && (m = /^sakra:(\d{4}-\d\d-\d\d:\d+-[0-6])(?:-\d+)?$/u.exec(id))) return eins("absage", `schicht:${m[1]}`);   // im Team dieser Sakra fehlt jemand : gelöst wird es an der Schicht, mit einem Ersatz (SMART-3, 26.12.)
  if (u === "nachweis" && (m = /^ohne-sakra:(.+)$/u.exec(id))) return eins("nachweis", `schicht:${m[1]}`);
  return [];
}

/** Was erst eine Lesung sagt : Ding + Ursache → { um, l }. */
const GELESEN = new Map(), HALTBAR = 60000, schluessel = (u, d) => `${u}|${d.id}|${txt(d.grund)}|${L(d.leute).join(",")}`;
export const meldungVergessen = () => GELESEN.clear();
/** Die Sachen hinter einem Ding : [{ …ding, id, u, von }] ; leer : es steht für sich. */
export function gemeintVon(ursache, d) {
  const m = meldungLesenId(d.id), f = m && REGEL[m.regel], g = GELESEN.get(schluessel(ursache, d)), l = f ? f(m.rest, d, ursache) : m ? [] : andereUrsache(ursache, d);
  return (l.length ? l : L(g && g.l)).filter((x) => x.id && !/:$/u.test(x.id)).map(({ u, ...x }) => ({ ...d, ...x, u, von: [d.id] }));
}

/** Jede Sache einmal, auch wenn eine Zeile und eine Meldung sie nennen ; `von` nennt dann beide. */
export function jedeEinmal(l) {
  const m = new Map(); for (const d of l) { const k = `${d.u || ""}|${d.id}`, x = m.get(k); if (x) m.set(k, { ...x, von: [...new Set([...(x.von || [x.id]), ...(d.von || [d.id])])] }); else m.set(k, d); }
  return [...m.values()];
}
/** Für das Relais : jede Zeile mit den Sachen, die sie meint ; so steht « Liegt beim Fuhrpark » auch auf der Meldung zu demselben Fahrzeug. */
export const mitGemeint = (ursache, dinge) => L(dinge).map((d) => ({ id: d.id, auch: /^aufgabe:/u.test(d.id) ? [] : gemeintVon(ursache, d).map((x) => ({ u: x.u, id: x.id })) }));
/** Die Kennungen, die die Seite kennt. */
export const seitenIds = (dinge) => [...new Set(L(dinge).flatMap((d) => d.von || [d.id]))];

/** Was die Lesung braucht (Bänke : eigenes). */
export const MELDUNG_HAUS = Object.freeze({
  aufgaben: (wer) => RELAIS_HAUS.todos(wer),
  async wochen() { const { planungRepository, wochenLesen } = await import("../../../data/repositories/planung.js"), w = await wochenLesen(L(await planungRepository.listWeeks()), { basis: false }); return w ? w.filter(Boolean) : null; },
  async ln() { return (await import("../../../modules/ln/repository.js")).lnRepository.list(); },
  async tanken() { const s = await (await import("../../../modules/kraftstoff/repository.js")).kraftstoffRepository.leitstand(), l = Array.isArray(s) ? s : s && s.anfragen; return Array.isArray(l) ? l : null; },
  /** Wer in dieser Woche noch nicht zugesagt hat, so wie « Unbestätigt » es gerade zählt ; null : nicht gelesen. Die Meldung zählt auch offene Fälle : die haben ihre eigene Zeile. */
  async zusagen() {
    const [{ memJetzt }, { zusagenStand }] = await Promise.all([import("../../../components/loesen/speicher.js"), import("../../../components/loesen/zusagenStand.js")]), M = memJetzt(), w = L(M.weeks).find((x) => M.montag(x) === M.montagHeute), z = w && zusagenStand(w.tag); if (!z) return null;
    const je = new Map(); for (const x of L(z.zeilen)) for (const e of [...L(x.offen), ...L(x.pendeln), ...L(x.geaendert)]) { const id = `schicht:${M.montagHeute}:${e.block}-${e.tag}`, d = je.get(id) || { id, name: txt(e.baustelle), leute: [], namen: [] }; if (!d.namen.includes(txt(e.name))) { d.namen.push(txt(e.name)); if (txt(e.maId)) d.leute.push(txt(e.maId)); } je.set(id, d); }
    return { dinge: [...je.values()].map((d) => (d.leute.length === d.namen.length ? d : { ...d, leute: [] })) };
  },
  /** Die Schichten von heute, in denen jemand steht, der abwesend ist : (Wochen, jetzt) → [{ id, name }] ; dieselbe Regel wie beim Ersatz. */
  async weg() { return (await import("../../../modules/zwillingFolgen/ersatzLoesen.js")).heuteAbwesend; },
  async artikel() { const s = await (await import("../../../modules/material/repository.js")).materialRepository.uebersicht(), l = Array.isArray(s) ? s : s && s.inventar; return Array.isArray(l) ? l : null; },
  async projekte() { const l = await (await import("../../../modules/projekte/repository.js")).projekteRepository.liste(); return Array.isArray(l) ? l : null; },
  async fuhrpark() { return (await import("../../../modules/fuhrpark/repository.js")).fuhrparkRepository.uebersicht(); },
});
const montag = (w) => { const d = dayDate(w && w.monday, 0); return d ? berlinTag(d) : ""; }, tage = (t) => [...txt(t).matchAll(/(\d\d)\.(\d\d)\.(\d{4})/gu)].map((m) => `${m[3]}-${m[2]}-${m[1]}`), tagVon = (w, d) => isoDay(dayDate(w.monday, d));
const LN_U = new Set(["ln", "pruefen"]);
/** Welche Lesung ein Ding braucht ; null : keine. */
function lesungFuer(u, d) {
  const id = txt(d.id), m = meldungLesenId(id); if (/^aufgabe:./u.test(id)) return dossierAn() ? "relais" : null;
  const h = m && /^assistent:/u.test(m.regel) && ABDRUCK.exec(m.rest); if (h) return `abdruck-${h[1]}`;
  if (m) return m.regel === "ln_fehlt" ? "sid" : m.regel === "ln_ruecklauf_zu_pruefen" ? "ruecklauf" : m.regel === "beleg_fehlt" ? "beleg" : m.regel === "kraftstoff_offen" ? "tanken" : m.regel === "schirm:ereignis" ? "panne" : m.regel === "schirm:heute_weg" ? "weg" : m.regel === "schicht_unbestaetigt" && m.rest === "gesamt" ? "zusage" : null;
  if (u === "doppelt" && /^bilanz:\d{4}-\d\d-\d\d$/u.test(id)) return "doppelt"; if (/^panne:/u.test(id)) return "panne"; if (/^tank:\d{4}-/u.test(id) && u === "ja") return "tanktag";
  return LN_U.has(u) && /^(?:mitarbeiter|baustelle):/u.test(id) && /Leistungsnachweis/u.test(txt(d.grund)) && tage(d.grund).length ? "lntag" : null;
}
/** Die Sachen hinter einer Meldung, die selbst keinen Knopf hat ; hat sie einen, bleibt es bei ihm : []. */
async function dahinter(u, d, { Q, jetzt, wer }) {
  const { alleLoesungen } = await import("./register.js"); if (alleLoesungen().some((l) => { try { return l.ursache === u && !!l.passt && !!l.passt(d, wer, [d]); } catch { return false; } })) return [];
  const g = gemeintVon(u, d); if (g.length) return g.map((x) => ({ ...x, von: undefined })); const a = lesungFuer(u, d); return a && a !== "relais" ? L(await loese(a, u, d, Q, jetzt)) : [];
}
async function loese(art, u, d, Q, jetzt) {
  if (art === "relais") {   // V7 : die Sachen, um die diese Aufgabe bittet
    const l = await Q.aufgaben(), t = l && l.find((x) => x && `aufgabe:${txt(x.id)}` === txt(d.id)); if (!l) return null; if (!t || !OFFEN.includes(t.status || "offen")) return []; const fuer = txt(t.besitzerRolle), aus = [];
    for (const x of sachenVon(t).filter((y, _i, a) => !y.meldung || a.every((z) => z.meldung))) {
      const e = { id: x.id, name: x.name || txt(d.name), grund: x.grund, leute: [] }, m = meldungLesenId(x.id) ? await dahinter(x.u, e, { Q, jetzt, wer: { drole: fuer, jetzt } }) : [];   // « Offene Zusagen: 2 » : nur die Meldung kam mit, der Dienst braucht die zwei Schichten
      if (m.length) aus.push(...m.map((y) => ({ ...e, ...y, name: y.name || e.name, fuer, statt: { u: x.u, id: x.id, n: m.length } }))); else aus.push({ ...e, u: x.u, fuer });
    }
    return aus;
  }
  const m = meldungLesenId(d.id), r = m ? m.rest : txt(d.id).replace(/^[a-z]+:/u, "");
  if (art === "abdruck-unterkunft") return eins("bett", `haus-leer:${ABDRUCK.exec(r)[2]}`);
  if (art === "abdruck-los") {   // « los:<Projekt und Los> » : der Vertrag geht zu Ende, dieselben Knöpfe wie bei der Meldung des Kompass
    const l = await Q.projekte(), h = ABDRUCK.exec(r)[2], { kurzHash } = await import("../../../modules/zwillingZustand/kurzHash.js"); if (!l) return null;
    for (const p of l) for (const los of [...L(p.lose).map((x) => txt(x.id)), "gesamt"]) if (kurzHash(`${txt(p.id)}:${los}`) === h) return eins("projekt", `kompass:lv_waechter:lv-ursache:${txt(p.id)}:${los}`); return [];
  }
  if (art === "abdruck-entscheidung") return eins("defizit", `massnahme:${ABDRUCK.exec(r)[2]}`);
  if (/^abdruck-(?:ln|baustelle|schicht)$/u.test(art)) {   // « ln:<Woche|Kasten|Tag> », « baustelle:<Woche|Kasten> » (Postfach-Radar) oder « baustelle:<Name> » (Unterkunft), « schicht:<Woche|Kasten|Tag> » (Besetzungsabgleich)
    const W = await Q.wochen(), h = ABDRUCK.exec(r)[2], { kurzHash } = await import("../../../modules/zwillingZustand/kurzHash.js"), radar = /^assistent:ln_/u.test(m.regel); if (!W) return null;
    for (const w of W) for (const [i, b] of (w.blocks || []).entries()) { const k = `${txt(w.tag)}|${i}`; if (!b) continue;
      if (art === "abdruck-baustelle") { if (radar) { if (kurzHash(k) === h) return eins("ln", `ln-woche:${montag(w)}:${i}`); } else { const o = L(b.titles).map(txt).find((x) => x && kurzHash(x) === h); if (o) return eins("bett", `zeile:${o}: ${(/(\d+) Person/u.exec(txt(d.name)) || [])[1] || 1} Personen ohne Unterkunft`); } continue; }
      for (let t = 0; t < 7; t += 1) if (kurzHash(`${k}|${t}`) === h || kurzHash(`schicht:${k}|${t}`) === h) return art === "abdruck-ln" ? eins("ln", `ln:${montag(w)}:${i}-${t}`, { grund: "Leistungsnachweis wartet auf die Prüfung" }) : eins("person", `schicht:${montag(w)}:${i}-${t}`);
    }
    return [];
  }
  if (/^abdruck-/u.test(art)) { const [, a, h] = ABDRUCK.exec(r), l = a === "anfrage" ? await Q.tanken() : await Q.artikel(), { kurzHash } = await import("../../../modules/zwillingZustand/kurzHash.js"), x = l && l.find((y) => kurzHash(y.id) === h); return l && (x ? eins(a === "anfrage" ? "ja" : "bestand", `${a}:${txt(x.id)}`) : []); }
  if (art === "beleg") { const l = await Q.tanken(), { belegFehlt } = await import("../../../modules/kraftstoff/logic.js"); return l && l.filter((a) => belegFehlt(a, jetzt)).map((a) => ({ u: "beleg", id: `anfrage:${txt(a.id)}` })); }
  if (art === "tanken" || art === "tanktag") { const l = await Q.tanken(); if (!l) return null; const tag = r.slice(0, 10), o = l.filter((a) => a.status === "eingereicht" && (art === "tanken" || berlinTag(a.schichtDatum || a.datum || a.createdAt) === tag && (!L(d.leute).length || d.leute.includes(txt(a.maId))))); return art === "tanktag" && o.length !== 1 ? [] : o.map((a) => ({ u: "ja", id: `anfrage:${txt(a.id)}` })); }
  if (art === "panne") { const s = await Q.fuhrpark(), e = L(s && s.ereignisse).find((x) => txt(x.id) === r); return s ? (e && txt(e.fahrzeugId) ? eins("fahrzeug", `fahrzeug:${txt(e.fahrzeugId)}`, { grund: `Panne. ${txt(d.grund)}` }) : []) : null; }
  if (art === "ruecklauf") {   // « kl:<Woche>|<Kasten>#<Datei oder Tag> »
    const k = /^kl:([^|]+)\|(\d+)#(.+)$/u.exec(r), mo = k && montagVonWeekTag(k[1]); if (!mo) return []; const st = await Q.ln(); if (!st) return null; const vorn = `${k[1]}|${k[2]}|`;
    const t = /^[0-6]$/u.test(k[3]) ? [k[3]] : Object.entries(st).filter(([key, x]) => key.startsWith(vorn) && x && (klein(x.fileId) === klein(k[3]) || L(x.fileIds).some((y) => klein(y) === klein(k[3])))).map(([key]) => key.slice(vorn.length));
    return t.filter((x) => /^[0-6]$/u.test(x)).map((x) => ({ u: "ln", id: `ln:${isoDay(new Date(mo))}:${k[2]}-${x}`, grund: "Leistungsnachweis wartet auf die Prüfung" }));
  }
  if (art === "zusage") { const z = await Q.zusagen(); return z ? L(z.dinge).map((x) => ({ ...x, u: "zusage" })) : null; }   // genau die, die die Meldung zählt
  const W = await Q.wochen(); if (!W) return null; const aus = [];
  if (art === "weg") return (await (await Q.weg())(W, jetzt)).map((x) => ({ u: "absage", ...x, grund: "Hier ist heute jemand abwesend" }));   // « Heute nicht da: 4 Personen » : die Schichten, die einen Ersatz brauchen
  if (art === "doppelt") {   // « bilanz:<Montag> » : wer an einem Tag auf zwei Kästen steht, deren Zeiten sich treffen
    const { weekEinsaetze } = await import("../../woche.js"), { splitUhrzeit } = await import("../../format.js"), min = (z) => { const k = /^(\d{1,2}):(\d\d)/u.exec(txt(z)); return k ? +k[1] * 60 + +k[2] : null; }, zeit = (e, w0) => { const [a, b] = splitUhrzeit(e.uhrzeit || ((((w0 || {}).blocks || [])[e.block] || {}).days || [])[e.tag]?.uhrzeit) || [], v = min(a), s = min(b); return v == null || s == null ? null : [v, s <= v ? s + 1440 : s]; };
    for (const w of W.filter((x) => montag(x) === r)) { const je = new Map(); for (const e of weekEinsaetze(w)) { const k = `${txt(e.maId) || klein(e.name)}|${e.tag}`; if (txt(e.name)) je.set(k, [...(je.get(k) || []), e]); }
      for (const l of je.values()) for (const a of l) if (l.some((b) => b.block !== a.block && ((x, y) => !x || !y || (x[0] < y[1] && y[0] < x[1]))(zeit(a, w), zeit(b, w)))) aus.push({ u: "doppelt", id: `schicht:${r}:${a.block}-${a.tag}`, name: txt(a.baustelle) }); }
    return [...new Map(aus.map((x) => [x.id, x])).values()];
  }
  if (art === "sid") { for (const w of W) (w.blocks || []).forEach((b, i) => L(b && b.days).length && b.days.forEach((x, t) => { if (x && klein(x.sid) === klein(r)) aus.push({ u: "ln", id: `ln:${montag(w)}:${i}-${t}` }); })); return aus; }
  const T = new Set(tage(d.grund)), { weekEinsaetze } = await import("../../woche.js"), person = /^mitarbeiter:/u.test(d.id), name = klein(person ? d.name : r);
  for (const w of W) { const mo = montag(w); if (![0, 1, 2, 3, 4, 5, 6].some((t) => T.has(tagVon(w, t)))) continue;
    if (person) { for (const e of weekEinsaetze(w)) if (T.has(tagVon(w, e.tag)) && (txt(e.maId) === r || klein(e.name) === name)) aus.push({ u: "ln", id: `ln:${mo}:${e.block}-${e.tag}` }); }
    else (w.blocks || []).forEach((b, i) => { if (b) for (let t = 0; t < 7; t += 1) if (T.has(tagVon(w, t)) && klein((b.titles || [])[t] || (b.titles || []).find(Boolean)) === name) aus.push({ u: "ln", id: `ln:${mo}:${i}-${t}` }); });
  }
  return [...new Map(aus.map((x) => [x.id, x])).values()];
}
/** Liest, was die Kennung allein nicht sagt. → true : es gibt Neues, die Knöpfe neu bauen. Nicht gelesen : nichts wird behauptet. */
export async function meldungLesen(ursache, dinge, { H = MELDUNG_HAUS, jetzt = new Date(), wer = {} } = {}) {
  const offen = L(dinge).map((d) => [d, lesungFuer(ursache, d)]).filter(([d, a]) => a && !((GELESEN.get(schluessel(ursache, d)) || {}).um > Date.now() - HALTBAR)); if (!offen.length) return false;
  const je = {}, Q = Object.fromEntries(Object.entries(H).map(([k, f]) => [k, () => (je[k] = je[k] || f(wer))])); let neu = false;   // jede Quelle einmal
  for (const [d, a] of offen) { try { const l = await loese(a, ursache, d, Q, jetzt); if (l) { GELESEN.set(schluessel(ursache, d), { um: Date.now(), l }); neu = true; } } catch (e) { console.warn("[zwilling-loesen] Meldung", a, e && e.message); } }
  if (GELESEN.size > 600) GELESEN.delete(GELESEN.keys().next().value); return neu;
}
/** Das Ergebnis der Sache, zurück auf die Meldungen, die die Seite kennt. */
export function zurMeldung(r, gemeint) {
  const viele = new Map(gemeint.map((d) => [d.id, d.von || [d.id]]));
  const alle = (id) => viele.get(id) || [id], getan = [...new Set(L(r.getan).flatMap(alle))], nicht = new Map(); for (const [id, g] of L(r.nicht)) for (const v of alle(id)) if (!getan.includes(v) && !nicht.has(v)) nicht.set(v, g);
  return { ...r, getan, nicht: [...nicht] };
}
