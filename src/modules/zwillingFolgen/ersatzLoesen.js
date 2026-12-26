// ============================================================
//  24.12.2026 · ZWILLING-SMART-2 — « DER ZWILLING LÖST » : EINE PERSON FEHLT (ordre du Chef, 23:08). Contrat : lib/zwilling/loesen/vertrag.js.
//  Rien de neuf n'est calculé ni écrit ici : le moteur de la ville (rechnen.js) cherche, la feuille « Übernehmen » traduit (planspielFassung/geste/uebersetzen.js),
//  la main de l'app exécute (plan1222/hand : elle relit tout, juge Nachweis, repos et droits, et sait défaire). La différence avec la feuille : UN appui suffit.
//  Le plan part ensuite seulement à qui vient d'entrer, par l'envoi de la maison (assistent/voll1224/geldPlan.js), jamais à toute la semaine.
// ============================================================
import { standLesen, sucheFuer, mitFernenWochen, zweiOrteRechnen, frischVergessen, _folgenVergessen } from "./rechnen.js";
import { besterPlanSicht, gesteAus, namenAus, fahrzeugeAus } from "../einsatzsteuerung/besterPlan/sicht.js";
import { ohneAbwesenheitSchritt } from "./kette.js";
import { DIENST, begleitungVon, begleitWorte, begleitDienste, begleitAufgaben, schonSo, rechte, fahrtVon, fahrtenLesen } from "./begleitung.js";
import { zweiOrteGeste } from "./FolgenKopie.jsx";
import { zweiOrteKommend, zweiOrteGruppen } from "../../lib/planung/zweiOrte1224.js";
import { effektiveZelle } from "../../lib/schichtKern.js";
import { gleicherName, parseHM } from "../../lib/format.js";
import { niemandVorOrt } from "../../lib/woche.js";
import { berlinTag, berlinTagPlus, dayDate, isoDay } from "../../lib/dates.js";
import { schalterAn } from "../../lib/schalterKarte.js";
import { fristAus, momentVon } from "../../lib/zwilling/dossierLoesungen1225.js";
import { ohneFunktionLeser } from "../../lib/zwilling/dossierMachbarkeit1225.js";
import { funktionsCode } from "../../lib/funktionen.js";

const L = (x) => (Array.isArray(x) ? x : []), txt = (x) => (x == null ? "" : String(x)).trim(), klein = (x) => txt(x).toLowerCase().replace(/\s+/g, " ");
const montag = (iso) => berlinTagPlus(iso, -((new Date(`${iso}T12:00:00Z`).getUTCDay() + 6) % 7));
const montagVon = (w) => (w && w.monday ? isoDay(dayDate(w.monday, 0)) : "");
export const SCHON = "Hier fehlt niemand mehr.", NICHT_DOPPELT = "Hier ist niemand mehr doppelt eingeteilt.", KEINE_SCHICHT = "Dieser Eintrag ist keine kommende Schicht im Plan.", KEIN_ERSATZ = "Dafür ist gerade niemand frei.", NUR_MITTEL = "Hier fehlt niemand mehr. Fahrzeug oder Unterkunft ist noch zu klären.", UNGERECHNET = "Diese Schicht ist gerade nicht gerechnet.";

/** Toutes les Schichten du plan lu qui n'ont pas encore commencé. → [{ id, weekTag, block, tag, iso, bau, leute: [{ name, maId, pi }] }] */
/** `laufende` : auch die Schichten von heute, die schon begonnen haben, mit `seit` und `aus` (Minuten) ; der Motor rechnet sie nicht, der Satz nennt sie. */
export function kommendeSchichten(weeks, jetzt = Date.now(), { laufende = false } = {}) {
  const n = new Date(jetzt), heute = berlinTag(n), min = parseHM(new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(n)), gestern = laufende ? berlinTagPlus(heute, -1) : heute, aus = [];
  for (const w of L(weeks)) if (w && w.monday) L(w.blocks).forEach((b, block) => { for (let tag = 0; tag < 7; tag += 1) {
    const bau = txt(L(b && b.titles)[tag]), D = L(b && b.days)[tag] || {}, iso = isoDay(dayDate(w.monday, tag)); if (!bau || !iso || iso < gestern || niemandVorOrt(D.status)) continue;
    const [ab, bis] = txt(D.uhrzeit).split(/[-–]/).map((x) => parseHM(x.trim())), nacht = iso < heute; if (nacht && !(laufende && ab != null && bis != null && bis < ab && bis > min)) continue;   // die Nacht von gestern, solange sie läuft
    const laeuft = nacht || (iso === heute && ab != null && ab <= min); if (laeuft && !laufende) continue;
    const leute = L(b.pers).map((p, pi) => { const z = effektiveZelle(p && p.perDay && p.perDay[tag]); return z.name ? { name: z.name, maId: txt(z.maId), pi } : null; }).filter(Boolean);
    aus.push({ ...(laeuft ? { seit: ab, aus: bis ?? null, jetzt: min, ...(nacht ? { nacht } : {}) } : {}), id: `${txt(w.tag)}|${block}|${tag}`, weekTag: txt(w.tag), block, tag, iso, bau, leute, frei: L(b.pers).filter((p) => { const c = L(p && p.perDay)[tag] || {}; return txt(c.funktion) && !txt(c.gemeldet) && !txt(c.abgerechnet); }).length });
  } });
  return aus;
}
const uhrM = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
/** Keine kommende Schicht : hat die gemeinte Schicht heute schon begonnen, sagt der Satz genau das. PUR. */
export function keineSchichtSatz(ding, weeks, jetzt, o) {
  const l = schichtenVon(ding, kommendeSchichten(weeks, jetzt, { laufende: true }), weeks, o).filter((s) => s.seit != null), s = l[0]; if (!s) return KEINE_SCHICHT;
  return s.aus != null && s.aus > s.seit && s.aus <= s.jetzt ? `Die Schicht ${s.bau} ist seit ${uhrM(s.aus)} vorbei.` : `Die Schicht ${s.bau} läuft schon seit ${s.nacht ? "gestern " : ""}${uhrM(s.seit)}. Ein Ersatz dafür ist hier nicht gerechnet.`;
}
/** Die laufende Schicht hinter einem Ding, solange sie noch nicht vorbei ist ; sonst null. PUR. */
export function laufendeSchicht(ding, weeks, jetzt, o) {
  const s = schichtenVon(ding, kommendeSchichten(weeks, jetzt, { laufende: true }), weeks, o).find((x) => x.seit != null); return s && s.aus != null && s.jetzt < 1439 && ((s.aus < s.seit && !s.nacht) || s.aus > s.jetzt + 1) ? s : null;
}
/** Eine KOPIE der Woche, in der diese Schichten nur noch aus ihrem Rest bestehen (ab der nächsten Minute) : so prüft der Motor Ruhezeit, Doppeltes und Funktion mit den Stunden, die ein Ersatz wirklich arbeiten würde. Der Plan bleibt, wie er ist. PUR. */
export function wochenMitRest(weeks, l) {
  const je = new Map(l.map((s) => [`${s.weekTag}|${s.block}|${s.tag}`, s])); return L(weeks).map((w) => (!l.some((s) => s.weekTag === txt(w && w.tag)) ? w : { ...w, blocks: L(w.blocks).map((b, bi) => (!b || !l.some((s) => s.weekTag === txt(w.tag) && s.block === bi) ? b : { ...b, days: L(b.days).map((D, d) => { const s = je.get(`${txt(w.tag)}|${bi}|${d}`); return s ? { ...D, uhrzeit: `${uhrM((s.jetzt + 1) % 1440)}-${uhrM(s.aus)}` } : D; }) })) }));
}
/** Die Nacht von gestern liegt im Plan auf gestern, ihr Rest gehört zu heute : in der KOPIE steht er als eigene Schicht auf dem heutigen Tag, ohne wen abgesagt hat (`weg`). → { weeks, id } | null : die Woche von heute ist nicht gelesen. PUR. */
export function restVonGestern(weeks, s, weg = []) {
  const heute = berlinTagPlus(s.iso, 1), alt = L(weeks).find((w) => txt(w && w.tag) === s.weekTag), b = alt && L(alt.blocks)[s.block], ziel = L(weeks).find((w) => w && w.monday && heute >= montagVon(w) && heute <= berlinTagPlus(montagVon(w), 6)); if (!b || !ziel) return null;
  const tag = Math.round((Date.parse(heute) - Date.parse(montagVon(ziel))) / 86400000), leer = (x) => Array.from({ length: 7 }, (_, i) => (i === tag ? x : {}));
  const neu = { ...b, titles: Array.from({ length: 7 }, (_, i) => (i === tag ? s.bau : "")), days: leer({ ...b.days[s.tag], uhrzeit: `${uhrM(s.jetzt + 1)}-${uhrM(s.aus)}` }), pers: L(b.pers).map((p) => { const c = L(p && p.perDay)[s.tag] || {}, n = effektiveZelle(c).name; return { ...p, perDay: leer(n && weg.some((x) => gleicherName(x.name, n)) ? { funktion: c.funktion, zweitfunktion: c.zweitfunktion } : c) }; }) };
  const ohneAlt = (w) => (w !== alt ? w : { ...w, blocks: L(w.blocks).map((x, i) => (i !== s.block ? x : { ...x, titles: L(x.titles).map((t, d) => (d === s.tag ? "" : t)), days: L(x.days).map((D, d) => (d === s.tag ? {} : D)), pers: L(x.pers).map((p) => ({ ...p, perDay: L(p && p.perDay).map((c, d) => (d === s.tag ? {} : c)) })) })) });
  return { weeks: L(weeks).map((w) => { const o = ohneAlt(w); return w === ziel ? { ...o, blocks: [...L(o.blocks), neu] } : o; }), id: `schicht:${montagVon(ziel)}:${L(ziel.blocks).length}-${tag}` };
}
/** COORD, 25.12. 11:08 : eine laufende Schicht darf für ihren Rest einen Ersatz bekommen. Eingetragen wird er hier nicht : der Plan hat eine Uhrzeit je Schicht, keine je Person, und der Rest zählte doppelt, bis das Ende der ersten Person erfasst ist. Darum der Name und eine Aufgabe. */
export const restSatz = (s, wege) => { const n = L(wege).slice(0, 2).map((w) => w.namen.join(" und ")).filter(Boolean); return `Die Schicht ${s.bau} läuft seit ${s.nacht ? "gestern " : ""}${uhrM(s.seit)}${n.length ? `, Ersatz ab jetzt möglich bis ${uhrM(s.aus)}. Frei: ${n.join(" oder ")}. Die Anfahrt ist nicht berechnet.` : `. Bis ${uhrM(s.aus)} ist gerade niemand frei.`}`; };
/** Ce que la chose montrée désigne dans le plan : une Schicht, les Schichten à venir d'une personne, d'une Baustelle, ou d'un jour (« 1 Posten ohne Person: Nord », avec sa date). */
export function schichtenVon(ding, alle, weeks, { heute, person = null, antraege = null } = {}) {
  // « schicht:3-4 », « schicht:2026-12-21:3-4 », « ohne-sakra:… », « sakra:…:5-5-0 », « stoerungen:schirm:schicht:6-4 » ; « …:posten:<semaine>|6|5 » : la clé du plan elle-même
  const id = txt(ding && ding.id), m = /(?:^|:)(?:schicht|ohne-sakra|sakra):(?:(\d{4}-\d\d-\d\d):)?(\d+)-([0-6])(?:-\d+)?$/.exec(id), direkt = /([^:|]+\|\d+\|[0-6])$/.exec(id);
  if (direkt) return alle.filter((s) => s.id === direkt[1]);
  if (m) { const mo = m[1] || montag(heute), w = L(weeks).find((x) => montagVon(x) === mo); return w ? alle.filter((s) => s.weekTag === txt(w.tag) && s.block === Number(m[2]) && s.tag === Number(m[3])) : []; }
  // un Antrag (« abwesenheit:… ») : les Schichten de CETTE personne pendant son absence, jamais toutes celles du jour ; pas lu : aucune
  const am = /^(?:abwesenheit|antrag):(.+)$/.exec(id); if (am) { const x = L(antraege).find((y) => y && txt(y.id) === am[1]), von = x ? txt(x.von).slice(0, 10) : "", bis = x ? txt(x.bis || x.von).slice(0, 10) : "", ma = x ? txt(x.maId || x.mitarbeiterId) : ""; return von ? alle.filter((s) => s.iso >= von && s.iso <= bis && s.leute.some((p) => (ma && p.maId ? p.maId === ma : gleicherName(p.name, txt(x.name))))) : []; }
  const amTag = (l) => (ding.tag ? l.filter((s) => s.iso === ding.tag) : l), mm = /^(?:mitarbeiter|mensch|person):(.+)$/.exec(id);
  if (mm) return amTag(alle.filter((s) => s.leute.some((p) => p.maId === mm[1] || (person && gleicherName(p.name, person)) || (!p.maId && gleicherName(p.name, txt(ding.name))))));
  const n = klein(`${id} ${txt(ding.name)}`), orte = [...new Set(alle.map((s) => klein(s.bau)))].filter((o) => o.length > 2 && n.includes(o)).sort((a, b) => b.length - a.length);
  if (orte.length) return amTag(alle.filter((s) => klein(s.bau) === orte[0]));
  return ding.tag ? alle.filter((s) => s.iso === ding.tag) : [];
}

/** Qui a refusé ou écrit « Kann nicht » pour ces Schichten : le plan les porte encore, le moteur doit les savoir partis. → { [schichtId]: [{ name, maId }] } ; `wartet` (un objet vide) reçoit, de la même forme, qui n'a pas encore répondu. */
export async function absagenLesen(schichten, weeks, { bestaetigung = null, msgs = undefined, wartet = null } = {}) {
  const [B, { wochenStatus }, { absagePruefer }] = await Promise.all([bestaetigung || import("../bestaetigung/repository.js").then((m) => m.bestaetigungRepository), import("../bestaetigung/logic.js"), import("../../lib/planung/absageImPlan1223.js")]);
  const M = msgs !== undefined ? msgs : await import("../assistent/handelnBueroHilfe.js").then((m) => m.stand("state:msgs", [])).catch(() => null), aus = {};
  for (const tag of new Set(schichten.map((s) => s.weekTag))) {
    const week = weeks.find((w) => txt(w.tag) === tag), d = await B.list(tag); if (!d) throw new Error("Die Bestätigungen sind gerade nicht gelesen.");
    const st = wochenStatus(week, d.conf || {}, d.conf2 || {}), kann = absagePruefer({ msgs: M, week, statusMap: st, immer: true });
    for (const s of schichten.filter((x) => x.weekTag === tag)) for (const p of s.leute) { const e = st.get(`${tag}_${s.block}_${s.tag}_${p.pi}`); if ((e && e.st === "abgelehnt") || kann(p, s.block, s.tag, p.pi)) (aus[s.id] ||= []).push({ name: p.name, maId: p.maId }); else if (wartet && !(e && e.st === "bestaetigt")) (wartet[s.id] ||= []).push({ name: p.name, maId: p.maId }); }
  }
  return aus;
}
/** Hat in diesen Schichten schon jemand anderes abgelehnt ? Der Plan trägt den Namen noch, darum hieß es « Davon bleibt nichts offen », obwohl dort eine zweite Stelle leer ist (gesehen an der Bank, 25.12.). → Satz oder "". */
export async function auchAbgelehnt(ids, ohne, weeks, { jetzt = Date.now(), lesen = absagenLesen } = {}) {
  const S = kommendeSchichten(weeks, jetzt).filter((s) => ids.includes(s.id)); if (!S.length) return ""; const weg = await lesen(S, weeks), nicht = L(ohne).map(txt).filter(Boolean);
  const n = [...new Set(Object.values(weg || {}).flat().filter((p) => !nicht.some((x) => x === txt(p.maId) || x === `name:${p.name}` || gleicherName(x, p.name))).map((p) => p.name))]; if (!n.length) return "";
  return `Auch ${n.length > 2 ? `${n[0]} und ${n.length - 1} weitere` : n.join(" und ")} ${n.length === 1 ? "hat" : "haben"} dort abgelehnt. ${n.length === 1 ? "Diese Stelle braucht" : "Diese Stellen brauchen"} einen eigenen Ersatz.`;
}
/** Qui est absent, d'après la règle avec laquelle l'app envoie le plan (genehmigt et pas repris) : un Antrag encore ouvert n'enlève personne, sinon le mauvais nom serait remplacé (vu au banc). */
const abwesendLeser = async (stand) => { const { abwesenheitsLeser } = await import("../einsatzsteuerung/planSenden.js"), je = new Map(); return async (s, p) => { if (!je.has(s.weekTag)) je.set(s.weekTag, await abwesenheitsLeser({ antraege: L(stand.antraege), monday: stand.weeks.find((w) => txt(w.tag) === s.weekTag).monday })); return !!je.get(s.weekTag)({ name: p.name, maId: p.maId || null, weekTag: s.weekTag, block: s.block, tag: s.tag, pi: p.pi }); }; };

/** Die Schichten von heute, noch nicht vorbei, in denen jemand steht, der nach derselben Regel abwesend ist. → [{ id: « schicht:<Montag>:<Kasten>-<Tag> », name }] ; liest nur (SMART-3, 26.12.). */
export async function heuteAbwesend(weeks, jetzt = new Date(), { leser = null } = {}) {
  const heute = berlinTag(new Date(jetzt)), lies = leser || (await import("../einsatzsteuerung/planSenden.js")).abwesenheitsLeser, je = new Map(), aus = [];
  for (const s of kommendeSchichten(weeks, jetzt, { laufende: true })) {
    if (s.iso !== heute || (s.aus != null && s.seit != null && s.aus > s.seit && s.aus <= s.jetzt)) continue; const w = weeks.find((x) => txt(x && x.tag) === s.weekTag);
    if (!je.has(s.weekTag)) je.set(s.weekTag, await lies({ monday: w.monday })); const weg = je.get(s.weekTag);
    if (s.leute.some((p) => weg({ name: p.name, maId: p.maId || null, weekTag: s.weekTag, block: s.block, tag: s.tag, pi: p.pi }))) aus.push({ id: `schicht:${montagVon(w)}:${s.block}-${s.tag}`, name: s.bau });
  }
  return aus;
}

const teilVon = (g, ids) => { const M = new Set(ids), schichten = g.schichten.filter((s) => M.has(s.id)); return { ...g, schichten, offen: L(g.offen).filter((o) => !Array.isArray(o.ids) || o.ids.some((i) => M.has(i))) }; };
/** Wer beim Rechnen in jeder Schicht stand : die Hand legt nur dann eine Zeile dazu, wenn seither niemand gekommen ist (geste/uebersetzen.js). */
const mitDa = (g, alle) => ({ ...g, da: Object.fromEntries(g.schichten.map((s) => [s.id, alle.find((x) => x.id === s.id)]).filter(([, x]) => x).map(([id, x]) => [id, x.leute.map((p) => p.name)])) });
export const kennungVon = (g) => g.schichten.map((s) => `${s.id}=${s.personen.map((p) => p.id || p.name).sort().join("+")}`).sort().join(";");
const namenVon = (g) => [...new Set(g.schichten.flatMap((s) => s.personen.map((p) => p.name)))];
/** COORD, 25.12. 17:01 : wer im Plan steht, dessen Nachweis dort nicht gilt, macht der neuen Person Platz ; das steht vor dem Druck da. */
const nachweisWort = (g) => { const n = [...new Set(L(g.ohneNachweis).filter((x) => g.schichten.some((s) => s.id === x.id && L(s.personen).length)).map((x) => x.name))]; return n.length ? [`${n.length > 2 ? `${n.length} Personen` : n.join(" und ")} ${n.length === 1 ? "ist" : "sind"} dort nicht mehr eingeteilt: Nachweis gilt nicht`] : []; };
/** Ce que le chemin donne comme véhicule ; sans le droit du Fuhrpark (Z4, V2 sous Einsatzleitung), ce n'est pas « dabei » : c'est une Aufgabe, dite avant l'appui. */
const mitFahrzeug = (g) => g.schichten.filter((s) => s.fahrzeug && s.fahrzeug.fahrer);
/** Ce que la solution entraîne, dit avant l'appui : véhicule, et la tâche d'un autre service. */
const folgenWort = (g, begleit = [], darfFz = true) => { const fz = mitFahrzeug(g), f = !darfFz ? [] : fz.map((s) => `Fahrzeug ${s.fahrzeug.name} an ${s.fahrzeug.fahrer}`), t = [...new Set(L(g.offen).filter((o) => o.z !== "w" && DIENST[o.profil]).map((o) => DIENST[o.profil]).concat(begleitDienste(begleit), !darfFz && fz.length ? [DIENST.fuhrpark] : []))]; return [...new Set([...nachweisWort(g), ...begleitWorte(begleit), ...f]), ...(t.length ? [`${t.join(" und ")}: Aufgabe an die Abteilung`] : [])]; };

/** zwilling:dossier_1225 : pour plusieurs choses aussi, la meilleure solution ET deux autres. AUS : une seule, comme hier. */
const dossierAn = () => { try { return schalterAn("zwilling:dossier_1225") === true; } catch { return false; } };
/** Jusqu'à quand ce chemin reste possible, d'après ce que l'app sait : la première Schicht, le lit, la voiture. */
const fristVon = (g, begleit, jetzt) => fristAus([...g.schichten.map((s) => ({ am: Number(s.von) > 0 ? new Date(Number(s.von) * 60000).toISOString() : "", warum: `danach hat die Schicht${s.bau ? ` ${s.bau}` : ""} schon begonnen` })), ...L(begleit).filter((x) => !x.nurAufgabe && x.frist).map((x) => ({ am: momentVon(x.frist.tag, x.frist.zeit), warum: x.frist.warum }))], new Date(jetzt));

const DINGE = new Set(["fahrzeug", "fahrt", "unterkunft", "material"]), MERK_MS = 5 * 60000, WISSEN = new Map();
export const ersatzVergessen = () => { WISSEN.clear(); frischVergessen(); _folgenVergessen(); };
/**
 * Les solutions pour les choses montrées. Une seule chose : jusqu'à trois chemins, chacun avec ses personnes. Plusieurs : une recherche commune, personne n'est promis deux fois.
 * @returns {{ je: { [ding.id]: { wege: [{ kennung, namen, folgen, rest, g }], grund? } } } | null}   null : le plan n'est pas lu
 */
export async function ersatzWege(dinge, { standVon = null, jetzt = Date.now(), absagen = null, anzahl = 3, darf = null, fahrten = null, mehrere = dossierAn() } = {}) {
  const l = L(dinge), k = (mehrere ? "3" : "") + JSON.stringify(l.map((d) => [d.id, d.tag || "", d.name || "", d.zeit || "", ...(d.grund ? [d.grund] : []), ...(d.fehlt ? [`fehlt:${d.fehlt}`] : [])]).sort()) /* `grund` : der Kasten nennt dort seine offenen Stellen, eine mehr ist eine neue Rechnung */, da = WISSEN.get(k); if (!standVon && da && Date.now() - da.am < MERK_MS) return da.p;
  const p = wegeJetzt(l, { standVon, jetzt, absagen, anzahl, darf, fahrten, mehrere }); if (!standVon) { WISSEN.set(k, { am: Date.now(), p }); p.then((x) => { if (!x) WISSEN.delete(k); }, () => WISSEN.delete(k)); } return p;
}
/** (code, iso) → (personne) → « ohne » | « sperre » | "" ; illisible : null, le moteur décide seul comme hier. */
async function funktionLeser(stand, leute, standVon) {
  try { const N = await import("./nachweise1225.js"), d = standVon ? N.dokumenteVon(stand) : (await N.nachweiseLesen(stand)).dokumente; return Array.isArray(d && d.qualis) ? ohneFunktionLeser(leute, d) : null; } catch (e) { console.warn("[ersatz] Funktionen nicht gelesen", e && e.message); return null; }
}
const darfLesen = async (darf) => darf || await rechte().catch(() => () => true);   // illisible : la main juge encore, à l'appui
const restRechnen = async (d, s, o) => {
  if (!s.nacht) return wegeRechnen([{ ...d, id: `schicht:${berlinTagPlus(s.iso, -s.tag)}:${s.block}-${s.tag}` }], { ...o, rest: (w) => wochenMitRest(w, [s]) });
  const roh = await standLesen(o.standVon), weg = roh && ((await (o.absagen || absagenLesen)([s], roh.weeks))[s.id] || []), g = roh && restVonGestern(roh.weeks, s, d.fehlt ? [...weg, { name: d.fehlt }] : weg); if (!g) return null;
  return wegeRechnen([{ ...d, id: g.id, tag: berlinTagPlus(s.iso, 1) }], { ...o, rest: () => g.weeks, absagen: async () => ({}) });
};
async function wegeJetzt(dinge, o) {
  const r = await wegeRechnen(dinge, o); if (!r) return r; const rest = r.laufend; delete r.laufend;
  for (const [d, s] of rest || []) { const x = await restRechnen(d, s, o).catch((e) => { console.warn("[ersatz] Rest der Schicht nicht gerechnet", e && e.message); return null; }), y = x && Object.values(x.je)[0]; if (!y) continue;
    if (y.wege.length || y.grund === KEIN_ERSATZ) r.je[d.id] = { wege: [], grund: restSatz(s, y.wege), rest: true }; else if ([SCHON, NUR_MITTEL].includes(y.grund)) r.je[d.id] = { wege: [], grund: y.grund }; }
  return r;
}
async function wegeRechnen(dinge, { standVon, jetzt, absagen, anzahl, darf, fahrten, mehrere, rest = null }) {
  const roh = await standLesen(standVon); if (!roh) return null; const heute = berlinTag(new Date(jetzt));
  const fern = dinge.flatMap((d) => { const m = /:(\d{4}-\d\d-\d\d):\d+-([0-6])(?:-\d+)?$/.exec(txt(d.id)); return m ? [{ datum: berlinTagPlus(m[1], Number(m[2])) }] : d.tag ? [{ datum: d.tag }] : []; }).filter((x) => x.datum >= heute);
  const stand0 = standVon || !fern.length ? roh : await mitFernenWochen(roh, fern, { heute: new Date(jetzt) }); if (!stand0) return null; const stand = rest ? { ...stand0, weeks: rest(stand0.weeks) } : stand0;
  const alle = kommendeSchichten(stand.weeks, jetzt), leute = L(stand.sd && stand.sd.mitarbeiter), je = {}, von = new Map(), [kann, F] = await Promise.all([darfLesen(darf), standVon ? (fahrten ? fahrten() : null) : fahrtenLesen()]), tagVon = (id) => (alle.find((s) => s.id === id) || {}).iso || "";
  for (const d of dinge) { const mm = /^(?:mitarbeiter|mensch|person):(.+)$/.exec(txt(d.id)), person = mm && txt((leute.find((x) => txt(x.id) === mm[1]) || {}).name); von.set(d.id, { person, l: schichtenVon(d, alle, stand.weeks, { heute, person, antraege: stand.antraege }).filter((s) => !d.zeit || (s.iso >= d.zeit[0] && s.iso <= d.zeit[1])) }); }
  const ohne = (d) => keineSchichtSatz(d, stand.weeks, jetzt, { heute, person: von.get(d.id).person, antraege: stand.antraege });
  const S = [...new Map([...von.values()].flatMap((x) => x.l).map((s) => [s.id, s])).values()];
  const laufend = rest ? [] : dinge.filter((d) => !von.get(d.id).l.length).map((d) => [d, laufendeSchicht(d, stand.weeks, jetzt, { heute, person: von.get(d.id).person, antraege: stand.antraege })]).filter(([, s]) => s);
  if (!S.length) { for (const d of dinge) je[d.id] = { wege: [], grund: ohne(d) }; return { je, laufend }; }
  const weg = await (absagen || absagenLesen)(S, stand.weeks), faelltAus = [], ev = [], mitWeg = new Set(), abwesend = await abwesendLeser(stand);
  // « Einsatz freigeben » : tant que la décision est ouverte, l'app tient la personne pour présente ; la ligne montre ce qui se passe SI elle est libérée (`zeit`)
  // `fehlt` : der Schirm weiß schon, wer in dieser Schicht fehlt (Präsenz, Krankmeldung von heute), der Plan noch nicht
  const frei = (s, p) => dinge.some((d) => d.fehlt && von.get(d.id).l.includes(s) && gleicherName(p.name, d.fehlt)) || dinge.some((d) => { const x = d.zeit && von.get(d.id); return !!x && !!x.person && s.iso >= d.zeit[0] && s.iso <= d.zeit[1] && (p.maId ? txt(d.id).endsWith(`:${p.maId}`) : gleicherName(p.name, x.person)); });
  for (const s of S) for (const p of s.leute) { const nein = L(weg[s.id]).some((x) => gleicherName(x.name, p.name)), krank = !nein && (frei(s, p) || await abwesend(s, p)); if (!nein && !krank) continue; mitWeg.add(`${s.id}|${klein(p.name)}`); faelltAus.push({ name: p.name, id: p.maId, von: s.iso, bis: s.iso }); ev.push({ art: "ausfall", personId: p.maId || `name:${p.name}`, von: s.iso, bis: s.iso }); }
  // d'une personne, seules les Schichten où ELLE manque ; d'une Baustelle ou d'une Schicht, tout ce qui y manque
  for (const x of von.values()) if (x.person) { x.l0 = x.l; x.l = x.l.filter((s) => mitWeg.has(`${s.id}|${klein(x.person)}`)); }
  // Ici seule la personne est cherchée. Du Material qui manque est une autre cause de la ville, avec ses propres boutons : il ne doit pas cacher qui est libre. De même un véhicule ou un lit introuvable,
  // au deuxième passage seulement : la personne vient, et ce qui reste à régler est dit.
  const suchen = (st, l) => sucheFuer(st, { ids: l, ereignisse: ev, anzahl: dinge.length === 1 || mehrere ? anzahl : 1, bis: S.reduce((a, s) => (s.iso > a ? s.iso : a), heute) }, jetzt), ohneMaterial = { ...stand, material: null };
  // Wer in der Schicht steht und dort nicht zählt, weil sein Nachweis nicht gilt (der Motor nennt ihn) : nur wo jemand Neues kommt, und nur er.
  const nachweisWeg = (e, id) => { const s = alle.find((x) => x.id === id); return s ? L((L(e.r.woche).find((x) => x.schichtId === id) || {}).gruende).filter((x) => x.code === "NACHWEIS_FEHLT").flatMap((x) => L(x.personen)).map((p) => { const wer = txt((leute.find((m) => txt(m.id) === p) || {}).name) || txt(p).replace(/^name:/, ""), y = s.leute.find((x) => (x.maId ? x.maId === p : gleicherName(x.name, wer))); return y && { id, name: y.name, maId: y.maId || (txt(p).startsWith("name:") ? "" : p), iso: s.iso }; }).filter(Boolean) : []; };
  const ohneNachweis = (e, g) => { const l = g.schichten.filter((s) => L(s.personen).length).flatMap((s) => nachweisWeg(e, s.id)); return l.length ? { ...g, ohneNachweis: l, faelltAus: [...faelltAus, ...l.map((x) => ({ name: x.name, id: x.maId, von: x.iso, bis: x.iso }))] } : { ...g, faelltAus }; };
  const wegeVon = (e) => L(e.r.optionen).map((o) => { const r = { ...e.r, optionen: [o] }, sicht = besterPlanSicht(r, { name: namenAus(e.stand), fahrzeug: fahrzeugeAus(e.stand), titelVon: e.titelVon || ((x) => x.titel) }); let g; try { g = ohneAbwesenheitSchritt(gesteAus(r, sicht, { ruf: "loesung" })); } catch { g = null; } return g ? { o, g: mitDa(ohneNachweis(e, g), alle), danach: new Map(L(o.woche).map((x) => [x.schichtId, x.minutenOffen])) } : null; }).filter(Boolean);
  const eintragen = (e, l, mehr = []) => {
    const offen = new Map(L(e.r.woche).map((x) => [x.schichtId, x.minutenOffen])), wege = wegeVon(e);
    // Fällt nur das Fahrzeug, das Haus oder das Material aus, fehlt dort niemand : das ist die Ursache mit ihren eigenen Knöpfen (Z4, 25.12. : nach dem Druck stand « Hier fehlt noch jemand », und alle waren da)
    const nurDing = new Set(L(e.r.woche).filter((x) => L(x.gruende).length && x.gruende.every((g) => DINGE.has(g.bedingung))).map((x) => x.schichtId));
    for (const d of l) {
      const eigen = von.get(d.id).l.map((s) => s.id), fehlt = eigen.filter((id) => offen.get(id) > 0 && !nurDing.has(id)), gesehen = new Map(), aus = [];
      if (!eigen.length) { je[d.id] = { wege: [], grund: von.get(d.id).person && ohne(d) === KEINE_SCHICHT ? SCHON : ohne(d) }; continue; }
      if (eigen.some((id) => !offen.has(id)) && !fehlt.length) { je[d.id] = { wege: [], grund: UNGERECHNET }; continue; }
      if (!fehlt.length) { je[d.id] = { wege: [], grund: mehr.length || eigen.some((id) => nurDing.has(id) && offen.get(id) > 0) ? NUR_MITTEL : SCHON }; continue; }   // zweiter Durchgang : ohne Fahrzeug und Bett fehlt nichts, also ist jede Person da ; ebenso, wenn schon der erste nur ein Ding offen lässt
      // `nr` : dans quelles solutions du moteur ce chemin se trouve ; prises ensemble, les chemins d'un même numéro ne promettent personne deux fois
      for (const [i, w] of wege.entries()) { const g = teilVon(w.g, fehlt), namen = namenVon(g), n = [...namen].sort().join("|"); if (!namen.length) continue; if (gesehen.has(n)) { if (!mehr.length) gesehen.get(n).nr.push(i); continue; } const begleit = [...begleitungVon(w.o, { g: w.g, teil: g, faelltAus: g.faelltAus, haeuser: stand.unterkuenfte, heute, darf: kann }), ...fahrtVon(F, { teil: g, faelltAus: g.faelltAus, tagVon, darf: kann })]; const tage = Object.fromEntries(g.schichten.map((s) => [s.id, tagVon(s.id)])), x = { kennung: kennungVon(g), namen, begleit, folgen: [...folgenWort(g, begleit, kann("fuhrpark")), ...mehr], fzDarf: kann("fuhrpark"), rest: fehlt.filter((id) => w.danach.get(id) > 0).length, schichten: g.schichten.map((s) => s.id), g, nr: mehr.length && i ? [] : [i], tage, fahrzeug: !!kann("fuhrpark") && mitFahrzeug(g).length > 0, frist: fristVon(g, begleit, jetzt) }; gesehen.set(n, x); aus.push(x); }
      je[d.id] = aus.length ? { wege: aus, ids: fehlt } : { wege: [], grund: KEIN_ERSATZ, ids: fehlt };
    }
  };
  // Clé du dossier : le moteur tient pour possible une fonction sans titre lu ; qui n'a NI la fonction NI un titre n'est pas proposé (même règle que la Machbarkeit). Il est retiré de ce jour et le moteur cherche la suite.
  const ohneFn = mehrere ? await funktionLeser(stand, leute, standVon) : null, // Der Motor zählt jemanden, dessen Nachweis dort nicht gilt, als frei ; im Wochenplan steht er an dem Tag trotzdem, und die Hand setzt niemanden zweimal am selben Tag ein (Z4, 25.12. : versprochen 4, gesetzt 3).
    imPlan = kommendeSchichten(stand.weeks, jetzt, { laufende: true }), steht = (s, p) => imPlan.some((x) => x.id !== s.id && x.iso === tagVon(s.id) && x.leute.some((y) => (p.id && y.maId ? txt(y.maId) === txt(p.id) : gleicherName(y.name, p.name)))),
    unpassend = (g) => L(g.schichten).flatMap((s) => L(s.personen).filter((p) => steht(s, p) || (!!ohneFn && p.funktion && ohneFn(funktionsCode(p.funktion) || txt(p.funktion).split(" ")[0], tagVon(s.id))({ maId: p.id, name: p.name }))).map((p) => ({ art: "ausfall", personId: p.id || `name:${p.name}`, von: tagVon(s.id), bis: tagVon(s.id) })));
  const sauber = async (st, ids) => { for (let i = 0; ; i += 1) {
    const e = await suchen(st, ids); if (!e.r || e.r.gelesen !== true) return e;
    const neu = wegeVon(e).flatMap((w) => unpassend(w.g)); if (!neu.length) return e; if (i > 2) return { ...e, r: { ...e.r, optionen: L(e.r.optionen).filter((o) => !wegeVon({ ...e, r: { ...e.r, optionen: [o] } }).some((w) => unpassend(w.g).length)) } };
    for (const x of neu) if (!ev.some((y) => y.personId === x.personId && y.von === x.von)) ev.push(x);
  } };
  const e = await sauber(ohneMaterial, S.map((s) => s.id)); if (!e.r || e.r.gelesen !== true) return null;
  for (const x of von.values()) if (x.person) x.l = x.l0.filter((s) => x.l.includes(s) || nachweisWeg(e, s.id).some((y) => gleicherName(y.name, x.person)));   // ihr Nachweis gilt dort nicht : auch da fehlt sie
  eintragen(e, dinge);
  const leer = dinge.filter((d) => je[d.id].grund === KEIN_ERSATZ);
  if (leer.length) { const vergeben = new Set(Object.values(je).flatMap((x) => (x.wege[0] ? [x.wege[0]] : [])).flatMap((w) => w.g.schichten.map((s) => s.id))), ids = [...new Set(leer.flatMap((d) => von.get(d.id).l.map((s) => s.id)))].filter((id) => !vergeben.has(id));
    // qui est déjà promis au premier passage n'est pas promis une deuxième fois
    for (const x of Object.values(je)) for (const s of x.wege[0] ? x.wege[0].g.schichten : []) { const iso = (alle.find((y) => y.id === s.id) || {}).iso; for (const p of s.personen) ev.push({ art: "ausfall", personId: p.id || `name:${p.name}`, von: iso, bis: iso }); }
    const z = ids.length ? await sauber({ ...ohneMaterial, fuhrpark: null, unterkuenfte: null }, ids) : null; if (z && z.r && z.r.gelesen === true) eintragen(z, leer, ["Fahrzeug und Unterkunft bleiben dort zu klären"]); }
  for (const d of dinge) if (je[d.id]) { const l = von.get(d.id).l; je[d.id].da = Object.fromEntries(l.map((s) => [s.id, s.leute.map((p) => p.name)])); je[d.id].wo = Object.fromEntries(l.map((s) => [s.id, [s.bau, s.iso]])); je[d.id].voll = l.length > 0 && l.every((s) => !s.frei && !nachweisWeg(e, s.id).length) && !faelltAus.length; }   // qui est là au moment du calcul : inzwischen.js dit qui est venu depuis
  return { je, weeks: stand.weeks, laufend };
}
/** « Einsatz freigeben » : les Schichten que CETTE absence laisse vides, et qui peut les prendre. → { wege, grund?, offen, weeks } | null */
export async function freigabeWege(f, o = {}) {
  const id = `mitarbeiter:${txt(f.maId)}`, r = await ersatzWege([{ id, name: txt(f.maName), zeit: [txt(f.von).slice(0, 10), txt(f.bis || f.von).slice(0, 10)] }], o), x = r && r.je[id];
  return x ? { ...x, offen: x.grund === KEIN_ERSATZ, weeks: r.weeks || [] } : null;
}
/** « Zur selben Zeit auf zwei Baustellen » : la personne en garde une, l'autre reçoit un Ersatz. Même forme que ersatzWege. */
export async function doppeltWege(dinge, { standVon = null, jetzt = Date.now(), rechnen = zweiOrteRechnen, darf = null, fahrten = null } = {}) {
  const stand = await standLesen(standVon); if (!stand) return null; const [kann, F] = await Promise.all([darfLesen(darf), standVon ? (fahrten ? fahrten() : null) : fahrtenLesen()]), tagVon = (id) => (alle.find((s) => s.id === id) || {}).iso || ""; const n = new Date(jetzt), alle = kommendeSchichten(stand.weeks, jetzt), je = {}, heute = berlinTag(n), leute = L(stand.sd && stand.sd.mitarbeiter);
  const gruppen = zweiOrteGruppen(stand.weeks.flatMap((week) => (week && week.monday ? zweiOrteKommend({ week, jetzt: n, immer: true }) : []))), fertig = new Map();
  for (const d of L(dinge)) {
    const mm = /^(?:mitarbeiter|mensch|person):(.+)$/.exec(txt(d.id)), person = mm && txt((leute.find((x) => txt(x.id) === mm[1]) || {}).name), ids = new Set(schichtenVon(d, alle, stand.weeks, { heute, person, antraege: stand.antraege }).map((s) => s.id));
    const meine = gruppen.filter((g) => (person ? (g.maId ? g.maId === mm[1] : gleicherName(g.name, person)) : g.liste.some((k) => ids.has(k.a.id) || ids.has(k.b.id)))), g = meine[0];
    if (!g) { je[d.id] = { wege: [], grund: NICHT_DOPPELT }; continue; }
    if (!fertig.has(g.id)) { const e = await rechnen(g, { standVon, jetzt }), sicht = e && e.r ? besterPlanSicht(e.r, { name: namenAus(e.stand), fahrzeug: fahrzeugeAus(e.stand), titelVon: e.titelVon || ((x) => x.titel) }) : null, z = sicht ? zweiOrteGeste(e, sicht, g, "loesung") : null, begleit = z ? [...begleitungVon(L(e.r.optionen)[0], { g: z.g, teil: z.g, faelltAus: z.g.faelltAus, haeuser: stand.unterkuenfte, heute, darf: kann }), ...fahrtVon(F, { teil: z.g, faelltAus: z.g.faelltAus, tagVon, darf: kann })] : []; fertig.set(g.id, z ? { kennung: kennungVon(z.g), namen: namenVon(z.g), begleit, folgen: [...z.saetze, ...folgenWort(z.g, begleit, kann("fuhrpark"))], fzDarf: kann("fuhrpark"), rest: e.sicht.rest ? 1 : 0, schichten: z.g.schichten.map((s) => s.id), bleibt: `${g.name} bleibt auf ${e.bleibt.baustelle}`, g: mitDa(z.g, alle), nr: [0], tage: Object.fromEntries(z.g.schichten.map((s) => [s.id, tagVon(s.id)])), fahrzeug: !!kann("fuhrpark") && mitFahrzeug(z.g).length > 0, frist: fristVon(z.g, begleit, jetzt) } : null); }
    const w = fertig.get(g.id); je[d.id] = w ? { wege: [w] } : { wege: [], grund: KEIN_ERSATZ };
  }
  return { je };
}

/** « Schichttausch » (FolgenKopie.jsx) : le geste déjà traduit devient un chemin, avec son lit et sa voiture. `platz` : l'échange lui-même, { id, bau, von, ziel, iso } ; sa voiture change aussi de personne. */
export async function tauschWeg(e, g, platz = null, { darf = null, fahrten = undefined, jetzt = Date.now() } = {}) {
  const [kann, F] = await Promise.all([darfLesen(darf), fahrten !== undefined ? fahrten : fahrtenLesen()]), stand = e.stand, alle = kommendeSchichten(stand.weeks, jetzt), tagVon = (id) => (alle.find((s) => s.id === id) || {}).iso || "", o = L(e.r && e.r.optionen)[0];
  const begleit = [...begleitungVon(o, { g, teil: g, faelltAus: g.faelltAus, haeuser: stand.unterkuenfte, heute: berlinTag(new Date(jetzt)), darf: kann }), ...(platz ? fahrtVon(F, { teil: { schichten: [{ id: platz.id, bau: platz.bau, personen: [platz.ziel] }] }, faelltAus: [{ ...platz.von, von: platz.iso, bis: platz.iso }], tagVon, darf: kann }) : []), ...fahrtVon(F, { teil: g, faelltAus: g.faelltAus, tagVon, darf: kann })];
  return { kennung: kennungVon(g), namen: namenVon(g), begleit, folgen: folgenWort(g, begleit, kann("fuhrpark")), fzDarf: kann("fuhrpark"), rest: 0, schichten: g.schichten.map((s) => s.id), g: mitDa(g, alle) };
}

// ---------- faire, et défaire ----------
/** L'essai AVANT l'appui (rien n'est écrit) : qui la feuille de l'app ne sait pas placer (pas de ligne libre, déjà ailleurs). Le bouton ne promet que les autres. → le chemin, ou null quand personne ne peut entrer. */
export async function wegePruefen(weg, { hand = handHolen } = {}) {
  const nein = new Map(), neu = new Set(), L0 = weg.g.schichten;
  for (const tag of new Set(L0.map((s) => s.id.split("|")[0]))) {
    const { U, V, porten } = await hand(tag), schichten = L0.filter((s) => s.id.startsWith(`${tag}|`)), { ok, wahl } = V.wahlLesen({ kanal: V.KANAL, v: V.VERSION, art: "uebernehmen", ruf: "loesung", titel: "Ersatz einsetzen", schichten, faelltAus: L(weg.g.faelltAus), offen: [] });
    const T = ok && porten.fenster() ? await U.uebersetzen({ ...wahl, genau: true, da: weg.g.da }, porten) : null; if (!T || T.nichtGelesen) return null;
    for (const a of L(T.aktionen)) if (a.werte && a.werte.neueZeile) neu.add(txt(a.werte.name));
    for (const s of schichten) for (const p of s.personen) { const x = L(T.selbst).find((y) => y.ziel && y.ziel.weekTag === tag && y.ziel.bi === Number(s.id.split("|")[1]) && y.text.startsWith(`${p.name} einplanen`)); if (x) nein.set(`${s.id}|${p.name}`, { name: p.name, grund: txt(x.grund) }); }
  }
  const mehr = [...neu].map((n) => `Im Wochenplan kommt dafür eine Zeile dazu: ${n}`); if (!nein.size) return mehr.length ? { ...weg, folgen: [...L(weg.folgen), ...mehr] } : weg; const schichten = L0.map((s) => ({ ...s, personen: s.personen.filter((p) => !nein.has(`${s.id}|${p.name}`)) })), g = { ...weg.g, schichten }, namen = namenVon(g); if (!namen.length) return null;
  const nur = [...new Set([...nein.values()].map((x) => x.name))].filter((n) => !namen.includes(n)), begleit = L(weg.begleit).filter((x) => !nur.includes(txt(x.aktion && x.aktion.werte && x.aktion.werte.name)));
  return { ...weg, g, namen, begleit, kennung: kennungVon(g), folgen: [...folgenWort(g, begleit, weg.fzDarf !== false), ...mehr, ...new Set([...nein.values()].map((x) => `${x.name} trägst du selbst ein: ${/keinen eindeutigen Platz/.test(x.grund) ? "im Wochenplan ist dort keine Zeile frei" : x.grund.replace(/\.$/, "")}`))] };
}
/** La main de l'app, avec la fenêtre de SA semaine prêtée par la coque ; l'écran de la personne ne bouge pas. */
async function handHolen(weekTag) {
  const [H, P, F, LE, U, V] = await Promise.all([import("../planspiel1215/host/plan1222/hand/index.js"), import("../planspiel1215/host/plan1222/hand/porten.js"), import("../planspiel1215/host/plan1222/hand/fenster.js"), import("../planspiel1215/host/plan1222/hand/leihe.js"), import("../planspielFassung/geste/uebersetzen.js"), import("../planspielFassung/geste/vertrag.js")]);
  return { H, U, V, porten: { ...P.echtePorten(), fenster: () => LE.leiheFuer(weekTag) || F.handFenster() } };
}
/** Le plan part à UNE personne, si elle ne l'a pas encore. → "" : c'est parti (ou elle l'avait) ; sinon la raison. */
async function planAn({ weekTag, wi, name, maId }) {
  const G = await import("../assistent/voll1224/geldPlan.js"), nur = { name, maId: txt(maId) }, l = await G.planLage(weekTag, nur); if (!l) return "der Plan ist gerade nicht gelesen";
  if (!l.lage.zuSenden.length) return l.lage.mitFiche.length ? "" : "kein Konto in der App"; const r = await G.planTueren()[G.PLAN_TUER.SENDEN]({ weekTag, wi, nur, namen: l.lage.zuSenden, stempel: l.stempel }); return r && r.ok ? "" : txt(r && r.refus && r.refus.text) || "nicht gesendet";
}
/**
 * Exécute les chemins choisis. @param auftraege [{ ding, weg }]
 * Chaque Schicht part seule : un refus n'arrête pas les autres. Les tâches d'un autre service viennent à la fin, une par service.
 * `drin` : une Schicht déjà réglée avant (l'échange que l'app vient d'inscrire), dont la voiture suit ici.
 * @returns {{ getan: [ding], nicht: [[ding, raison]], eingesetzt: [{ name, maId, weekTag, block, tag, pi, baustelle, wi, gesendet }], hinweise: [texte], ergebnisse }}
 */
export async function wegeTun(auftraege, { hand = handHolen, senden = planAn, drin: schon = [] } = {}) {
  const gut = new Set(), schlecht = new Map(), eingesetzt = [], hinweise = [], ergebnisse = [], gs = new Map(), aus = new Map(), offen = new Map(), begleit = new Map(), drin = new Set(schon), dazu = new Set(), nachholen = new Set();
  for (const { weg } of auftraege) { for (const x of L(weg.begleit)) begleit.set(JSON.stringify([x.aktion.art, x.aktion.werte]), x); for (const s of weg.g.schichten) gs.set(s.id, s); for (const x of L(weg.g.faelltAus)) aus.set(`${x.name}|${x.von}`, x); for (const x of L(weg.g.offen)) offen.set(`${x.profil}|${x.titel || ""}|${x.text}`, x); }
  for (const tag of new Set([...gs.keys()].map((id) => id.split("|")[0]))) {
    const ohnePerson = (l) => l.every((s) => !L(s.personen).length); const { H, U, V, porten } = await hand(tag), schichten = [...gs.values()].filter((s) => s.id.startsWith(`${tag}|`)), f = porten.fenster(), titel = "Ersatz einsetzen", rest = [];
    const { ok, wahl, grund } = V.wahlLesen({ kanal: V.KANAL, v: V.VERSION, art: "uebernehmen", ruf: "loesung", titel, schichten, faelltAus: [...aus.values()], offen: [...offen.values()].filter((o) => !Array.isArray(o.ids) || o.ids.some((i) => i.startsWith(`${tag}|`))) });
    const T = ok && f ? await U.uebersetzen({ ...wahl, genau: true, da: Object.assign({}, ...auftraege.map((a) => a.weg.g.da)) }, porten) : { nichtGelesen: grund || "Der Wochenplan ist hier gerade nicht geladen.", aktionen: [], selbst: [] };
    if (T.nichtGelesen) { for (const s of schichten) schlecht.set(s.id, T.nichtGelesen); continue; }
    const tun = async (aktionen, mehr = {}) => { const plan = await H.handPlan(aktionen, { titel, porten, accord: false }), erg = await H.handAusfuehren(plan, { ja: true, porten, accord: false }); if (erg.schritte.some((s) => H.kannZurueck(s))) ergebnisse.push({ weekTag: tag, erg, ...mehr }); return erg.schritte; };
    const wer = new Map(); for (const a of T.aktionen) { if (a.art === H.ART.planSenden) continue; if ([H.ART.besetzen, H.ART.ersatz].includes(a.art)) wer.set(a.objekt.id, [...(wer.get(a.objekt.id) || []), a]); else rest.push(a); }
    for (const s of schichten) {
      const l = wer.get(s.id) || [], block = Number(s.id.split("|")[1]); let nein = "";
      for (const p of l.length ? await tun(l) : []) { const w = p.aktion.werte; if (p.stand === H.STAND.erledigt) eingesetzt.push({ schichtId: s.id, name: w.name || w.ersatz, maId: txt(w.maId || w.ersatzMaId), weekTag: tag, block: w.block, tag: w.tag, pi: w.pi, baustelle: s.bau, wi: L(f.weeks).findIndex((x) => txt(x.tag) === tag) }); else nein = nein || txt(p.grund) || "Der Schritt ging nicht."; }
      const selbst = L(T.selbst).find((x) => x.ziel && x.ziel.weekTag === tag && x.ziel.bi === block && s.personen.some((q) => x.text.startsWith(`${q.name} einplanen`))); nein = nein || (selbst ? `${s.personen.find((q) => selbst.text.startsWith(`${q.name} einplanen`)).name}: ${selbst.grund}` : ""); if (nein) schlecht.set(s.id, nein); else drin.add(s.id);
    }
    // Lit et voiture : quand la personne est vraiment dans toutes ses Schichten, et une seule fois. Refusé : l'Aufgabe du service prend le relais, avec la raison.
    const gebrochen = new Map(), wartet = new Set(), dran = [...begleit].filter(([, x]) => x.ids[0].startsWith(`${tag}|`) && x.ids.every((i) => drin.has(i))), klaeren = [];
    if (eingesetzt.some((x) => x.weekTag === tag)) for (const [k, x] of dran) { begleit.delete(k); if (x.nurAufgabe) { klaeren.push(x); continue; }
      const p = (await tun([x.aktion], { danach: true }))[0] || {}; if (p.stand === H.STAND.erledigt || schonSo(p.grund)) { if (x.wort) dazu.add(DIENST[x.profil]); continue; } if (p.stand === H.STAND.wartet) { wartet.add(DIENST[x.profil]); continue; } klaeren.push({ ...x, grund: txt(p.grund) }); gebrochen.set(x.profil, txt(p.grund).replace(/\.$/, "") || "Der Server hat nicht geantwortet"); }
    // das Fahrzeug gehört dem Fuhrpark : wer dort nichts ändern darf, gibt es ihm als eine Aufgabe, statt je Fahrzeug eine Absage zu lesen
    if (typeof porten.darf === "function" && !porten.darf("fuhrpark", (porten.wer() || {}).drole)) for (const a of rest.splice(0)) { const w = a.werte || {}, n = txt((a.objekt || {}).name) || "Fahrzeug"; if (a.art !== H.ART.fahrzeug) rest.push(a); else klaeren.push({ profil: "fuhrpark", auftrag: txt(w.mitarbeiterId) ? `${n} an ${txt(w.mitarbeiterName)} geben` : `${n} zurücknehmen` }); }
    rest.push(...begleitAufgaben(klaeren, (schichten[0] || {}).bau || "Schicht"));
    // une tâche sans date est refusée par l'app : jusqu'au début de la première Schicht, sinon demain (comme les autres boutons du Zwilling)
    const ab = Math.min(...schichten.map((s) => Number(s.von) * 60000).filter((v) => v > Date.now())), bis = Number.isFinite(ab) ? new Date(ab).toISOString() : berlinTagPlus(berlinTag(new Date()), 1);
    for (const x of rest) if (x.art === H.ART.aufgabe && !x.werte.deadline) x.werte = { ...x.werte, deadline: bis };
    // la solution sans personne neuve (un autre véhicule) : ses pas partent quand même
    const hat = new Map(); if (rest.length && (eingesetzt.some((x) => x.weekTag === tag) || ohnePerson(schichten))) for (const p of await tun(rest)) if (p.stand === H.STAND.erledigt) { if (p.aktion && p.aktion.art === H.ART.aufgabe) hat.set((p.aktion.objekt || {}).id, "Die Abteilung hat dafür eine Aufgabe"); if (p.aktion && p.aktion.art === H.ART.fahrzeug) dazu.add(DIENST.fuhrpark); } else if (p.stand === H.STAND.wartet && p.aktion && p.aktion.art === H.ART.aufgabe && gebrochen.has((p.aktion.objekt || {}).id)) hat.set(p.aktion.objekt.id, "Die Abteilung bekommt die Aufgabe, sobald wieder Netz da ist"); else hinweise.push(`${p.titel}: ${txt(p.grund) || "offen"}`);
    if (hat.size) for (const [k, o] of offen) if (!Array.isArray(o.ids) && hat.has(o.profil)) offen.delete(k);   // une tâche sans Schicht nommée part une seule fois, pas une fois par semaine
    // coupé en route (essai 9 de Z4) : ce qui manque, pourquoi, et qui le rattrape. Le plan, lui, est écrit : on ne rejoue jamais tout l'appui.
    // sans réseau, l'app garde l'écriture et l'envoie elle-même : ni Aufgabe ni « selbst eintragen », ce serait le faire deux fois
    if (wartet.size) hinweise.push(`${[...wartet].join(" und ")}: noch nicht gesendet, geht von selbst raus, sobald wieder Netz da ist`);
    for (const [profil, grund] of gebrochen) { hinweise.push(`${DIENST[profil]} nicht eingetragen: ${grund}. ${hat.get(profil) || "Bitte dort selbst eintragen"}`); nachholen.add(profil); }
  }
  for (const [k, x] of new Map(eingesetzt.map((p) => [`${p.weekTag}|${p.maId || klein(p.name)}`, p]))) { let g; try { g = await senden(x); } catch (e) { g = txt(e && e.message) || "nicht gesendet"; } for (const p of eingesetzt) if (`${p.weekTag}|${p.maId || klein(p.name)}` === k) p.gesendet = !g; if (g) hinweise.push(`${x.name} hat den Plan noch nicht: ${g.replace(/\.$/, "")}`); }
  for (const { ding, weg } of auftraege) { const nein = weg.g.schichten.map((s) => schlecht.get(s.id)).find(Boolean); if (nein) { if (!schlecht.has(`d|${ding}`)) schlecht.set(`d|${ding}`, nein); gut.delete(ding); } else gut.add(ding); }
  if (eingesetzt.length || ergebnisse.length) ersatzVergessen();
  return { getan: [...gut], nicht: auftraege.filter((a) => !gut.has(a.ding)).map((a) => [a.ding, schlecht.get(`d|${a.ding}`) || "Nicht geändert."]), eingesetzt, dazu: [...dazu], hinweise, ergebnisse, nachholen: [...nachholen] };
}
/** Der Plan war schon bei den Personen : das holt kein « Rückgängig » zurück. Also sagt der Rückweg, wer jetzt weiß, dass die Schicht entfällt, und wer es noch nicht weiß. @param b { ja: [Name], nein: [Name] } → « » oder ein Satz mit Leerzeichen davor */
export function bescheidSatz(b) {
  const l = (x) => { const n = [...new Set(L(b && b[x]).map(txt).filter(Boolean))]; return n.length > 2 ? `${n.length} Personen` : n.join(" und "); }, viele = (x) => new Set(L(b && b[x])).size > 1, ja = l("ja"), nein = l("nein");
  return `${ja ? `. ${ja} ${viele("ja") ? "hatten" : "hatte"} den Plan schon und ${viele("ja") ? "bekommen" : "bekommt"} Bescheid, dass es nicht mehr gilt` : ""}${nein ? `. ${nein} ${viele("nein") ? "haben" : "hat"} den Plan noch und ${viele("nein") ? "wissen" : "weiß"} es nicht, bitte anrufen` : ""}`;
}
/** Le seul « Rückgängig » : le dernier pas d'abord ; qui avait déjà reçu son plan apprend qu'il n'est plus attendu. → [raison] de ce qui n'est pas revenu. */
export async function wegeZurueck({ ergebnisse, eingesetzt }, { hand = handHolen, sagen = null, bescheid = null } = {}) {
  const nein = [];
  const l = [...L(ergebnisse)].reverse();
  // le lit et la voiture en dernier : tant que la personne reste dans une Schicht, elle garde son lit (même règle que la main, handZurueck)
  for (const { weekTag, erg, danach } of [...l.filter((x) => !x.danach), ...l.filter((x) => x.danach)]) { if (danach && nein.length) { nein.push("Bett und Fahrt bleiben, solange die Person noch im Plan steht."); break; } const { H, porten } = await hand(weekTag), r = await H.handZurueck(erg, { porten }); for (const s of r.schritte) if (s.stand === H.STAND.erledigt && H.kannZurueck(s)) nein.push(txt(s.grund) || "Das ließ sich nicht zurücknehmen."); }
  if (!nein.length) { const f = sagen || (await import("../planspiel1215/host/plan1222/hand/planPorten.js")).nichtMehrDabei; for (const p of L(eingesetzt)) if (p.gesendet && !p.maId) { if (bescheid) bescheid.nein.push(p.name); } else if (p.gesendet) try { await f({ ...p, zugesagt: true }); if (bescheid) bescheid.ja.push(p.name); } catch (e) { if (bescheid) bescheid.nein.push(p.name); console.warn("[ersatz] Bescheid", e && e.message); } }
  ersatzVergessen(); return nein;
}
