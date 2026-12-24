// ============================================================
//  Z2-STEUERUNG — LA LECTURE : UNE fonction du serveur pour tout l'écran (zwilling_schirm_steuerung_lesen, Z5-SERVER). Tant qu'elle n'est pas
//  posée (PGRST202 / 42883) ou ne connaît pas la partie « pult » (22023), les lectures d'aujourd'hui du Steuerpult ; rien d'autre ne change. Une part refusée = null (« nicht gelesen »).
//  Le Steuerpult lui-même est fait par le lecteur du Planspiel (pupitreLesen) : mêmes niveaux, mêmes plafonds, des deux côtés.
// ============================================================
import { readFromKarte } from "../../../lib/schalterKarte.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { pupitreLesen } from "../../planspiel1215/lesen/pupitre.js";
import { pupitreGen } from "../../planspiel1215/lesen/katalogD1Schalter1222.js";
import { stoppAus, NETZ_MOTOR_SCHALTER } from "../../planspiel1215/host/pupitre/stopp.js";
import { antrieb } from "./auskunft.js";
import { tagVon, montagVon } from "./zeit.js"; import { planspielRechteAn, tiefRecht } from "../../../lib/planspielRecht1223.js";

export const FUNKTION = "zwilling_schirm_steuerung_lesen", TEILE = Object.freeze(["stopp", "stufen", "pult"]), OHNE = Object.freeze(["PGRST202", "42883", "22023"]), GRENZE = 200;
const obj = (x) => (x && typeof x === "object" && !Array.isArray(x) && !x.fehler ? x : null);

async function rpcEcht(name, args = {}) {
  try { const { supabase } = await import("../../../supabase.js"); const { data, error } = await supabase.rpc(name, args); return error ? { fehler: true, code: String(error.code || "") } : data; }
  catch (e) { return { fehler: true, code: String((e && e.code) || "") }; }
}

/** RECHTE-1223. Clé AUS : un seul droit, celui d'hier. AN : la marque du serveur sur sa lecture, sinon le droit lu ici. */
export function rechteAus(leitung, stufen, stopp) {
  if (!planspielRechteAn()) return { darf: leitung, darfStopp: leitung };
  const marke = (x) => (x && typeof x.darf === "boolean" ? x.darf : null), darf = marke(stufen) ?? tiefRecht();
  return { darf, darfStopp: marke(stopp) ?? (leitung || darf) };
}
/** La réponse du serveur (form 1) → les parts, à plat. */
export function flach(a) {
  const t = a.teile || {}, p = obj(t.pult) || {}, st = obj(t.stufen);
  return { gelesen_am: a.gelesen_am, ...rechteAus(!!a.ich && a.ich.leitung === "chefin", st, t.stopp), stufen: st && obj(st.stufen), stopp: obj(t.stopp), bereiche: p.bereiche, netz: p.netz, woche: p.woche, heute: p.heute, verlauf: p.verlauf };
}
/** Les parts → ce que l'écran lit. */
export function ausServer(r, { karte = null, gen = null } = {}) {
  const pult = pupitreLesen({ gen, karte, ablaufStufen: obj(r.stufen) ? { stufen: r.stufen, darf: r.darf === true } : null, autopilot: obj(r.bereiche), auftraege: null,
    netzVerlauf: Array.isArray(r.netz) ? { stufen: r.netz } : null, namen: DROLE_LABEL });
  return { pult, darf: r.darf === true, darfStopp: r.darfStopp === true, stopp: stoppAus(r.stopp), stoppRoh: r.stopp || null, woche: obj(r.woche), heute: obj(r.heute), verlauf: Array.isArray(r.verlauf) ? r.verlauf : null, gelesenAm: r.gelesen_am || null, ...motoren(karte) };
}
/** Ce que d'autres clés disent : le moteur du Netz tourne-t-il à côté (un Stopp ne l'arrête pas) ; les Tankbelege partent-ils seuls. null = clés pas lues. */
export const motoren = (karte) => ({ netzMotor: karte ? karte[NETZ_MOTOR_SCHALTER] === "an" : null, tankAllein: karte ? karte["autopilot:geld_1214"] === "an" : null, antrieb: antrieb(karte) });
/** Quel métier porte quel Ablauf : la table de « Mein digitaler Zwilling », dans l'app (aucune lecture au serveur) ; pas chargée = null. */
const zustaendigEcht = () => import("../mein/zustaendig.gen.json").then((m) => m.default, () => null);

/** La liste d'aujourd'hui (200 au plus) → la semaine et le jour ; null si elle ne remonte pas jusqu'à lundi. */
export function ausListe(liste, jetzt) {
  if (!Array.isArray(liste)) return { woche: null, heute: null };
  const montag = montagVon(jetzt), heute = tagVon(jetzt), voll = liste.length < GRENZE, aelteste = liste.reduce((a, x) => (!a || x.erstellt_am < a ? x.erstellt_am : a), "");
  const reicht = voll || tagVon(aelteste) < montag, m = new Map();
  for (const a of liste) { if (tagVon(a.erstellt_am) < montag) continue; const k = JSON.stringify([a.ablauf, a.schritt, a.stufe, a.status]); m.set(k, (m.get(k) || 0) + 1); }
  const tag = liste.filter((a) => [a.ausgefuehrt_am, a.rueckgaengig_am].some((t) => t && tagVon(t) === heute)), zahl = {};
  for (const a of tag) zahl[a.status] = (zahl[a.status] || 0) + 1;
  const offen = liste.filter((a) => a.status === "wartet_ja"), wartet_je = {}; for (const a of offen) wartet_je[a.ablauf] = (wartet_je[a.ablauf] || 0) + 1;
  return {
    woche: reicht ? { von: montag, faelle: [...m].map(([k, n]) => { const [ablauf, schritt, stufe, status] = JSON.parse(k); return { ablauf, schritt, stufe, status, n }; }) } : null,
    heute: voll ? { zahl, liste: tag, wartet_ja: offen.length, wartet_je } : null,   // au-delà de 200, un ordre plus ancien exécuté aujourd'hui manquerait
  };
}

const TAG_STAND = Object.freeze(["ausgefuehrt", "rueckgaengig", "fehler"]);
const alleEcht = async () => { const [{ auftraegeGanz }, { AUFTRAG_PORTEN }] = await Promise.all([import("../../../lib/vernetzung/auftraegeGanz.js"), import("../../../lib/vernetzung/ausfuehren.js")]); return auftraegeGanz(AUFTRAG_PORTEN.lesen); };
/** JUMEAU-2 24.12 (COORD, 22:06 : « Heute passiert (30) », alors que 39 étapes étaient faites) — le serveur compte tout mais ne rend que trente lignes. S'il en manque,
 *  la liste entière est lue ; la ligne du serveur reste quand elle existe (elle porte le nom de la chose). Lecture tombée : les trente, et le nombre juste. */
export async function heuteGanz(heute, { alle = alleEcht, jetzt = new Date() } = {}) {
  if (!heute || !heute.zahl || !Array.isArray(heute.liste)) return heute;
  const soll = TAG_STAND.reduce((n, k) => n + (Number(heute.zahl[k]) || 0), 0); if (heute.liste.filter((a) => a && TAG_STAND.includes(a.status)).length >= soll) return heute;
  const { heuteVon } = await import("../../zwillingBericht/tag.js"), l = await Promise.resolve().then(alle).catch(() => null); if (!Array.isArray(l)) return heute;
  const da = new Set(heute.liste.map((a) => a.id)), am = (a) => String(a.rueckgaengig_am || a.ausgefuehrt_am || "");
  return { ...heute, liste: [...heute.liste, ...heuteVon(l, jetzt).filter((a) => !da.has(a.id)).sort((a, b) => am(b).localeCompare(am(a)))] };
}
/** @returns {Promise<object|{ fehler: true, code: string }>} */
export async function steuerungLesen({ rpc = rpcEcht, karte = readFromKarte, gen = pupitreGen, alt = altLesen, zustaendig = zustaendigEcht, alle = alleEcht, jetzt = () => new Date() } = {}) {
  let k; try { k = karte(); } catch { k = null; }
  const [r, wer] = await Promise.all([rpc(FUNKTION, { p_teile: [...TEILE] }), zustaendig()]);
  if (obj(r) && r.form === 1 && r.teile) { const d = ausServer(flach(r), { karte: k, gen: gen() }); return { ...d, heute: await heuteGanz(d.heute, { alle, jetzt: jetzt() }), zustaendig: wer, netzHaelt: true }; }   // la partie « pult » (20261223208000) vient après 20261223206000 : le moteur du Netz lit alors le Stopp
  if (!r || !OHNE.includes(r.code)) return { fehler: true, code: (r && r.code) || "" };
  return { ...(await alt({ rpc, karte: k, gen: gen(), jetzt: jetzt() })), zustaendig: wer };
}

/** Les portes d'aujourd'hui, en parallèle : les mêmes que le Steuerpult du Planspiel, plus le Verlauf des réglages. */
export async function altLesen({ rpc = rpcEcht, karte, gen, jetzt }) {
  const { pultRohLesen } = await import("../../planspiel1215/host/pupitre/pupitreDaten.js");
  const [roh, stopp, regler] = await Promise.all([pultRohLesen({ profil: "chefin" }), rpc("zwilling_bereich_stopp_lesen", {}), rpc("zwilling_regler_lesen", {})]);
  const pult = pupitreLesen({ ...roh, karte, gen, namen: DROLE_LABEL }), v = obj(regler) && Array.isArray(regler.verlauf) ? regler.verlauf.filter((x) => x.art === "autonomie") : null;
  return { pult, ...rechteAus(pult.darf === true, pult, stopp), stopp: stoppAus(stopp), stoppRoh: stopp, ...ausListe(roh.auftraege, jetzt), verlauf: v, gelesenAm: new Date(jetzt).toISOString(), ...motoren(karte) };
}
