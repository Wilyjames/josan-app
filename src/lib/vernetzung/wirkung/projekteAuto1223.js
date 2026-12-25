// ============================================================
//  P3-PROJEKT-AUTO (23.12.2026, ordre du Chef « l'automatisation des projets ») — CE QUI MANQUAIT AU DOMAINE projekte.
//  Chargé seulement par projekte.js (clé vernetzung:wirkung_projekte_1217) : clé AUS → rien.
//  ① projekteSichern(geste) : par-dessus le plafond réglé, quel que soit fix:autonomie_ohne_deckel_1221 :
//     · paie → 1 (signal) ; ce que l'Auftraggeber verra → 3 (25.12., ordre du Chef : une personne dit Ja ; avant 2) ; la Prüfung à quatre yeux → au plus 3 (un Ja humain) ;
//     · une SUITE (ctx.ereignis : un Ablauf vient de finir) → 1 : elle ne porte pas l'objet du pas suivant. Sans ce plafond :
//       ordres vides qui échouent après 24 h, et un second Nachtrag ou une seconde Dokumentation pour la même chose.
//       Seule exception (SUITE_VORSCHLAG) : proposer la Freigabe quand la fin nomme elle-même l'élément ;
//     · un brouillon vide ou incomplet → 1 : aucun ordre.
//  ② deux Auslöser, seulement dans une session qui a le droit « nachtrag » :
//     · Mehrleistung « gemeldet » d'un projet connu → Nachtrag « erfasst » SANS montant (= le bouton « Als Nachtrag erfassen ») ;
//     · Nachtrag « erfasst » avec montant ET Nachweis → « in Prüfung » (au plus 3 : après un Ja).
//  Rien ne part hors de l'app. Le brouillon ne porte ni nom, ni texte libre, ni montant (la liste des ordres est lue par tout le bureau).
// ============================================================
import { projekteRepository } from "../../../modules/projekte/repository.js";
import { nachtragTerrainRepository } from "../../../modules/projekte/nachtragTerrainRepository.js";
import { nachtragTerrainAn, nachtragAusMehrleistung } from "../../../modules/projekte/nachtragTerrain.js";
import { hatNachweis } from "../../../modules/projekte/nachtrag.js";
import { darfSchreiben, schreibRechteAktuell } from "../../roles.js";
import { ABLAUF_DOMAENE } from "../domaenen.gen.js";
import { ich } from "../ich.js";
import { wer } from "../wer.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const RUECK = "Rückgängig (Zwilling)";
const K = "pj.projekte.ablauf.nachtragKreislauf.";
export const ML_GESTE = `${K}mehrleistungAlsNachtrag`;
export const STATUS_GESTE = `${K}nachtragStatusSetzen`;

/** La session peut tenir le circuit des Nachträge (même règle que la porte ; sans session : non). */
export function darfNachtrag() {
  const i = ich();
  return !!i && darfSchreiben("nachtrag", i.drole, schreibRechteAktuell());
}

/** Ces plafonds tiennent même sans plafond réglé. */
const FEST = Object.freeze({
  "pj.bautagebuch.freigabe.freigeben": [3, "Was an den Auftraggeber geht, gibt nur ein Mensch frei"],
  "pj.bautagebuch.freigabe.fuerAuftraggeber": [3, "Was an den Auftraggeber geht, gibt nur ein Mensch frei"],
  "pj.projektierung.pruefung.dossierSpeichern": [3, "Die Projektierung nach dem Sicherungsplan macht und prüft nur ein Mensch"],
});
const LOHN = [1, "Gehört zur Lohnabrechnung (Wunsch des Chefs): der Zwilling meldet nur"];
/** Les champs sans lesquels la porte refuserait. */
const PFLICHT = Object.freeze({
  "pj.bautagebuch.freigabe.freigeben": ["id", "schluessel"],
  "pj.bautagebuch.freigabe.fuerAuftraggeber": ["id", "schluessel"],
  "pj.dokumentation.erstellenSenden.erstellen": ["abteilungId", "datum"],
  "pj.projektierung.pflege.dossierLoeschen": ["id", "grund"],
  "pj.projektierung.pflege.hausregelnAendern": ["schluessel", "wert"],
  "pj.projektierung.planLesen.dossierSpeichern": ["json"],
  "pj.projektierung.pruefung.dossierSpeichern": ["json"],
  "pj.projektierung.tafelAufgaben.dossierSpeichern": ["json"],
  "pj.projektierung.planErneuern.dossierSpeichern": ["json"],
  [`${K}nachtragNachweisSetzen`]: ["json"],
  [`${K}ntAntragDatumFestschreiben`]: ["id", "tag"],
  [STATUS_GESTE]: ["id", "status"],
  [`${K}nachtragLiegt`]: ["id"],
  "pj.projekte.ablauf.nachtragBeantragen.nachtragAusLosBeantragen": ["projektId", "losId"],
});
function vollstaendig(g, ctx) {
  let e; try { e = g.entwurf(ctx); } catch { return false; }
  if (!e || !Object.keys(e).length) return false;
  if (g.id === ML_GESTE) return !!txt(e.mehrleistungId) || (!!txt(e.projektId) && !!txt(e.betreff));
  if (g.id === `${K}nachtragAendern`) return !!txt(e.id) && Object.keys(e).length > 1;
  return (PFLICHT[g.id] || []).every((k) => txt(e[k]) !== "");
}

/** Les suites qui peuvent faire une proposition (leur plafond fixe est 2). */
const SUITE_VORSCHLAG = new Set(["pj.bautagebuch.freigabe.freigeben"]);

/** Vérifiés un par un : refaits après un poste mort en route, ils n'écrivent rien de plus (clientRequestId, état relu, Nachtrag en cours relu). */
const WIEDERHOLBAR = new Set([ML_GESTE, STATUS_GESTE, "pj.projekte.ablauf.nachtragBeantragen.nachtragAusLosBeantragen"]);

/** Le geste tel qu'il est enregistré : plafonds sûrs, droit de la session, un seul poste à la fois. */
export function projekteSichern(g) {
  if (!g) return g;
  const [max, grund] = ABLAUF_DOMAENE[g.ablauf] === "lohn" ? LOHN : FEST[g.id] || [4];
  const fest = max === 4 || (Number.isInteger(g.deckel) && g.deckel <= max) ? {} : { deckel: max, deckelGrund: grund };
  const vorher = g.deckelFuer;
  const deckelFuer = (ctx) => ((ctx && ctx.ereignis && !SUITE_VORSCHLAG.has(g.id)) || !vollstaendig(g, ctx || {}) ? 1 : vorher ? vorher(ctx) : 4);
  const nachtrag = g.ablauf === "projekte.ablauf.nachtragKreislauf" ? { darf: darfNachtrag } : {};
  return Object.freeze({ ...g, ...fest, deckelFuer, ...nachtrag, ...(g.ausfuehren ? { reservieren: true } : {}), ...(WIEDERHOLBAR.has(g.id) ? { wiederholbar: true } : {}) });
}

// ---------- les deux gestes que leurs Auslöser appellent ----------
const nachtragVon = async (id) => { const l = await projekteRepository.nachtraege(); return (Array.isArray(l) ? l : []).find((n) => n && n.id === id) || null; };

/** Mehrleistung → Nachtrag : relue au moment d'agir ; déjà reprise (par la main) → rien n'est écrit. */
export async function mehrleistungAusfuehren(e, ctx) {
  const l = await nachtragTerrainRepository.mehrleistungen();
  const m = (Array.isArray(l) ? l : []).find((x) => x && x.id === e.mehrleistungId);
  if (!m) throw new Error("Mehrleistung nicht gefunden");
  if (m.status !== "gemeldet") return { schonVorhanden: true };
  const n = await projekteRepository.nachtragErfassen(nachtragAusMehrleistung(m, txt(m.projektId)), wer(ctx));
  await nachtragTerrainRepository.mehrleistungUebernehmen(m.id, { nachtragId: n.id, nachtragNr: n.nr }, wer(ctx));
  return { id: txt(n.id), nr: txt(n.nr), schonVorhanden: !!n.schonVorhanden };
}
/** Le retour : seulement tant que personne n'a travaillé sur ce Nachtrag ; la Mehrleistung redevient « gemeldet ». */
export async function mehrleistungZurueck(e, erg, ctx) {
  if (!erg || !erg.id || erg.schonVorhanden) return;
  const n = await nachtragVon(erg.id);
  if (n && n.status !== "storniert") {
    if (n.status !== "erfasst" || +n.betrag > 0) throw new Error("Der Nachtrag wurde schon bearbeitet: nur von Hand stornieren");
    await projekteRepository.nachtragStatus(erg.id, "storniert", wer(ctx), RUECK);
  }
  await nachtragTerrainRepository.mehrleistungWiederOeffnen(e.mehrleistungId, { nachtragId: erg.id }, wer(ctx));
}
/** Un pas du circuit demandé pour un état vu : l'état a changé entre-temps → rien n'est écrit. */
export async function statusNochAktuell(e) {
  if (!e.von) return true;
  const n = await nachtragVon(e.id);
  return !!n && n.status === e.von;
}

const holen = (cache, k, lesen) => { if (!cache.has(k)) cache.set(k, Promise.resolve().then(lesen)); return cache.get(k); };
/** Une lecture en panne remonte (le lanceur compte un « fehler ») : une panne n'est pas « rien à faire ». */
export const PROJEKTE_AUTO_AUSLOESER = Object.freeze([
  { id: ML_GESTE, geste: ML_GESTE, async finden(cache) {
    if (!nachtragTerrainAn() || !darfNachtrag()) return [];
    const ml = await holen(cache, "pj:mehrleistungen", () => nachtragTerrainRepository.mehrleistungen());
    const offen = (Array.isArray(ml) ? ml : []).filter((m) => m && txt(m.id) && m.status === "gemeldet" && txt(m.projektId));
    if (!offen.length) return [];
    const projekte = await holen(cache, "pj:projekte", () => projekteRepository.liste());
    const bekannt = new Set((Array.isArray(projekte) ? projekte : []).filter(Boolean).map((p) => p.id));
    return offen.filter((m) => bekannt.has(m.projektId)).map((m) => ({ schluessel: `pj.mehrleistung:${txt(m.id)}`,
      ctx: { mehrleistungId: txt(m.id), baustelle: txt(m.baustelle), menge: txt(m.menge), einheit: txt(m.einheit) } }));
  } },
  { id: STATUS_GESTE, geste: STATUS_GESTE, async finden(cache) {
    if (!darfNachtrag()) return [];
    const l = await holen(cache, "pj:nachtraege", () => projekteRepository.nachtraege());
    return (Array.isArray(l) ? l : []).filter((n) => n && txt(n.id) && n.status === "erfasst" && +n.betrag > 0 && hatNachweis(n))
      .map((n) => ({ schluessel: `pj.nachtragPruefung:${txt(n.id)}`, ctx: { id: txt(n.id), nr: txt(n.nr), von: "erfasst", status: "pruefung" } }));
  } },
]);
