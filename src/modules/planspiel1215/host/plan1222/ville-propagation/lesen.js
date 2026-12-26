// ============================================================
//  PLANSPIEL 1222 · VILLE-PROPAGATION — d'où viennent les faits. LECTURE SEULE.
//   · l'état déjà lu par l'app (v2/anschluss/appStand.js) ; quand une sonnette de l'app dit que le plan, une absence, un véhicule, un lit
//     ou le matériel a changé (ou que rien n'est encore lu), la lecture que l'app sait déjà faire (src/lib/v2Zufuhr.js, porte appTor) ;
//   · les faits du serveur déjà tenus par la file du Zwilling (v2FaktenLesen), les marques des signaux déjà chargées ;
//   · la chaîne de l'app, la même que « Meine Signale » : v2Signale → v2/propagation.
//   · plus un fait que la chaîne des signaux ne dit pas encore : une Schicht à venir dont une personne inscrite au plan est empêchée
//     (concept §12.1 « Indisponibilité confirmée »), même quand un remplaçant existe : il faut encore le confirmer. Même id, même moteur.
//  Le gros du calcul passe par laufImHintergrund (Worker, mémorisé). Pas de plan lu → null = « nicht gelesen ».
// ============================================================
import { standWirksam } from "../../../../../lib/verfuegbarkeit/wirksam1226.js";
import { appTorTeil } from "../../../../v2/kern/appTor.js";
import { appStand, appStandSelbst, appStandTeilMelden } from "../../../../v2/anschluss/appStand.js";
import { v2Signale } from "../../../../v2/anschluss/signale.js";
import { v2FaktenLesen } from "../../../../v2/anschluss/signaleTor.js";
import { laufImHintergrund } from "../../../../v2/anschluss/laufHintergrund.js";
import { v2SignalZustaendeAn, v2EchteDatenAn } from "../../../../v2/anschluss/schalter.js";
import { dossiersBilden } from "../../../../v2/propagation/dossier.js";
import { signaleBilden } from "../../../../v2/propagation/benachrichtigung.js";
import { markenStand } from "../../../../v2/anschluss/marken.js";
import { getanAusMarken } from "../../../../v2/anschluss/l1.js";
import { schalterAn } from "../../../../../lib/schalterKarte.js";
import { tagVon } from "../../../../v2/kern/zeit.js";
import { KETTE_ORT, kurzId, laufend } from "./ketten.js";

/** Les clés de l'app qui changent un verdict (plan, personnes, absences, véhicules, lits, matériel). */
export const PLAN_SCHLUESSEL = /^(plan:|app:stammdaten$|state:(verf|antraege|qualis)$)/, TEIL_SCHLUESSEL = /^state:(fuhrpark|material|unterkunft|verwaltung)$/;

// La dernière lecture fraîche faite à une sonnette ; remplacée dès que le relais du Wochenplan dépose à son tour (il fait foi).
let FRISCH = null, LETZT = null;
export function _lesenLeeren() { FRISCH = null; LETZT = null; }
/** Les parts que d'autres écrans déposent, ou pas : ce qui manque se lit ici, et se dit s'il reste non lu. */
const TEILE = Object.freeze({ fuhrpark: "Fahrzeuge", material: "Material", unterkuenfte: "Unterkünfte", vertretungsplan: "Vertretungsplan" });
export const nichtGelesen = (stand) => (stand ? Object.keys(TEILE).filter((k) => stand[k] == null).map((k) => TEILE[k]) : []);
/** Relire le plan par la porte de l'app (src/lib/v2Zufuhr.js, lecture pure, droits du serveur). Échec → l'état d'avant reste. */
export async function frischLesen({ plan = true, teile = false, laden = appTorTeil("v2Zufuhr") } = {}) {
  if (!v2EchteDatenAn() || typeof laden !== "function") return false;
  const m = await laden(); let ok = false;
  if (teile) {
    const [z, v] = await Promise.all([typeof m.v2ZusatzLaden === "function" ? m.v2ZusatzLaden({ an: v2EchteDatenAn, sofort: true }) : null, typeof m.v2VertretungLaden === "function" ? m.v2VertretungLaden() : null]);
    if (v && typeof v === "object") appStandTeilMelden({ vertretungsplan: v });   // même dépôt que v2/anschluss/wocheSelbst1221.js ; refusé → « nicht gelesen »
    ok = !!z || !!v;
  }
  if (plan && typeof m.v2WocheLaden === "function") { const p = await m.v2WocheLaden(); if (p && Array.isArray(p.weeks)) { FRISCH = { basis: appStandPlan(), p }; ok = true; } }
  return ok;
}
const appStandPlan = () => { const s = appStand(); return s ? s.weeks : null; };
/** L'état à calculer ; le même objet tant que rien n'a changé (le calcul est mémorisé par références). null = pas lu. */
export function standJetzt() {
  if (!v2EchteDatenAn()) return null;
  const s = appStand(), basis = s || appStandSelbst();
  if (FRISCH && FRISCH.basis !== (s ? s.weeks : null)) FRISCH = null;
  if (!FRISCH) return s && Array.isArray(s.weeks) ? s : null;
  if (LETZT && LETZT.basis === basis && LETZT.p === FRISCH.p) return standWirksam(LETZT.wert);
  const neu = Object.fromEntries(Object.entries(FRISCH.p).filter(([, v]) => v != null));
  LETZT = { basis, p: FRISCH.p, wert: Object.freeze({ ...(basis || {}), ...neu }) };
  return standWirksam(LETZT.wert);   // « Wer ist da? » : die frische Karte ist roh, das Wort der Einsatzleitung kommt darüber
}

const im = (l, m) => (Array.isArray(l) ? l : []).some((s) => s && s.von <= m && m < s.bis);
/** Par Schicht : les personnes inscrites au plan qui sont empêchées à ce moment (ids internes, seulement pour réunir ; jamais montrés). */
export function sperreJeSchicht({ bedarfe = [], zuteilungen = [], ressourcen = [] } = {}) {
  const R = new Map(ressourcen.map((r) => [r.id, r.eigenschaften || {}])), B = new Map(bedarfe.map((b) => [b.engagementId, b.segment])), aus = {};
  for (const z of zuteilungen) { const e = R.get(z.ressourceId), s = B.get(z.engagementId); if (e && s && (im(e.sperren, s.von) || im(e.nein, s.von))) (aus[z.engagementId] = aus[z.engagementId] || []).push(z.ressourceId); }
  return aus;
}

/** Les Schichten à venir de la semaine dont une personne inscrite est empêchée → événements du moteur (jamais le motif). */
export function ausfallEreignisse({ bedarfe = [], sperre = {}, woche = null, jetzt }) {
  return bedarfe.filter((b) => (sperre[b.engagementId] || []).length && b.segment.bis > jetzt && (!woche || woche.has(b.engagementId)))
    .map((b) => ({ typ: "nicht_verfuegbar", objektArt: "schicht", objektRef: `schicht|${b.engagementId}`, engagementIds: [b.engagementId], segmente: [{ ...b.segment }], frist: b.segment.von, kanal: "plan" }));
}
const leuteJeSchicht = (zuteilungen = []) => { const aus = {}; for (const z of zuteilungen) if (z && z.engagementId && z.ressourceId) (aus[z.engagementId] = aus[z.engagementId] || []).push(z.ressourceId); return aus; };

/** Les faits ouverts de tout le bureau, pour les profils qui voient tous les incidents : la lecture qui existe déjà au serveur
 *  (zwilling_buero_offen_lesen, 20261218510000 : bureau seulement, sans paie). La file du Zwilling, elle, ne sert à chacun que les
 *  faits qui lui sont adressés. Seuls les événements en sont repris ; leur id dit l'art et l'objet. Refus ou panne → null. */
const EREIGNIS_ID = /^ereignis:([a-z0-9_]+):([a-z0-9_]+):(.+)$/;
export const BUERO_SCHALTER = "concept:v2_zwilling_echt_1218";
const bueroRpc = async () => { const { supabase } = await import("../../../../../supabase.js"); const { data, error } = await supabase.rpc("zwilling_buero_offen_lesen", {}); if (error) throw error; return data; };
export async function bueroFaktenLesen({ rpc = bueroRpc, an = () => schalterAn(BUERO_SCHALTER) } = {}) {
  if (an() !== true) return null;
  let d; try { d = await rpc(); } catch { return null; }
  if (!d || !Array.isArray(d.offen)) return null;
  return d.offen.map((z) => [z, EREIGNIS_ID.exec(String((z && z.id) || ""))]).filter(([, m]) => m).map(([z, m]) => ({ id: z.id, quelle: "ereignis", herkunft: m[1], objekt_art: m[2], objekt_ref: m[3], frist: z.frist || null, offen: true }));
}
const zusammen = (a, b) => (!Array.isArray(a) ? (Array.isArray(b) ? b : null) : !Array.isArray(b) ? a : [...a, ...b.filter((x) => !a.some((y) => y && y.id === x.id))]);

/** → null (pas lu) | l'entrée de modell.js#vorgaengeBilden. `teile` : les portes des bancs. */
export async function folgenLesen({ jetzt = Math.floor(Date.now() / 60000), stand = standJetzt(), buero = null, fakten = zusammen(v2FaktenLesen(), buero), lauf = laufImHintergrund } = {}) {
  if (!stand) return null;
  const heute = tagVon(jetzt), l = await lauf(stand, { heute });
  if (!l || !l.gelesen) return null;
  const marken = v2SignalZustaendeAn() ? markenStand() : null;
  const r = v2Signale(stand, { jetzt, heute, fakten, ...(marken ? { marken, getan: getanAusMarken(marken) } : {}) });
  const E = l.a.eingabe, sperre = sperreJeSchicht(E), da = new Set(r.dossiers.map((d) => d.id));
  const mehr = dossiersBilden({ ereignisse: ausfallEreignisse({ bedarfe: E.bedarfe, sperre, woche: l.woche, jetzt }), zuteilungen: E.zuteilungen, segmenteJeEngagement: Object.fromEntries(E.bedarfe.map((b) => [b.engagementId, [{ ...b.segment }]])) }).dossiers.filter((d) => !da.has(d.id));
  const verdikt = Object.fromEntries((l.r.verdikte || []).map((v) => [v.engagementId, v.zustand]));
  return { dossiers: [...r.dossiers, ...mehr], signale: [...r.signale, ...signaleBilden(mehr, { jetzt, marken: marken || {} })], abschluss: r.abschluss || null, woche: l.woche, jetzt, sperre, leute: leuteJeSchicht(E.zuteilungen), verdikt, faktenGelesen: Array.isArray(fakten), eigene: new Set((v2FaktenLesen() || []).map((f) => f && f.id)), fehlt: nichtGelesen(stand),
    schichten: Object.fromEntries(E.bedarfe.map((b) => [b.engagementId, { baustelle: String(b.baustelle || "").trim() || "—", von: b.segment.von, bis: b.segment.bis }])) };
}

// ---------- lot 2 : les chaînes de l'app (src/lib/ketten), lecture seule ----------
export const KETTEN_SCHLUESSEL = /^state:(ketten|koordination|conf|conf2)$/;
const HOECHST = 12;   // les confirmations de remplaçants relues par la porte de l'app, au plus
const kettenTor = () => Promise.all([import("../../../../../lib/storage.js"), import("../../../../../lib/ketten/repository.js"), import("../../../../todo/repository.js")])
  .then(([st, kr, td]) => ({ lies: () => st.sGetStand("state:ketten", null), def: kr.definitionVon, stand: (id) => kr.kettenRepository.dossierStand({ ketteId: id }), todos: () => td.todoRepository.uebersicht() }));
/** → null (pas lu : panne, droits) | { ketten, todos, beobachtet, defs }. */
export async function kettenLesen({ tor = kettenTor } = {}) {
  const T = await tor(), r = await T.lies();
  if (!r || r.gefallen) return null;
  const ketten = (Array.isArray(r.wert) ? r.wert : []).filter((k) => k && k.id && !k.abgebrochen && KETTE_ORT[k.kette]);
  const ende = Object.fromEntries((Array.isArray(r.wert) ? r.wert : []).filter((k) => k && k.id).map((k) => [kurzId(k.id), k.abgebrochen ? "abbruch" : "fertig"]));
  if (!ketten.length) return { ende, ketten: [], todos: null, beobachtet: {}, defs: {} };
  const u = await Promise.resolve(T.todos()).catch(() => null), todos = u && Array.isArray(u.todos) ? u.todos : null;
  const defs = {}, beobachtet = {}; for (const k of ketten) { const d = T.def(k.kette, k.kontext); if (d) defs[k.id] = d; }
  const fragen = ketten.filter((k) => { const l = laufend(k, { def: defs[k.id], todos }); return l && l.ungelesen; }).slice(-HOECHST);   // la réponse du remplaçant ne se lit pas dans une tâche
  await Promise.all(fragen.map(async (k) => { try { const s = await T.stand(k.id); if (s && s.beobachtet) beobachtet[k.id] = s.beobachtet; } catch (e) { console.error(e); } }));
  return { ende, ketten, todos, beobachtet, defs };
}
