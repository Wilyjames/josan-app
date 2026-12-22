// ============================================================
//  PLANSPIEL V2 1218 · INTÉRIEURS — LE MOTEUR dans l'hôte : ce que la ville appelle (window.PL_APP.innen), posé par
//  appDaten.jsx SEULEMENT clé planspiel:innen_ansicht_1218 AN (AUS : PL_APP.innen n'existe pas, la ville d'hier à l'octet).
//   · was(id)               → { art: "innen", ref } | { art: "kein", text } | null : ce qu'un clic ouvre (synchrone, la table) ;
//   · oeffnen(el, id, o)    → monte la couche (innenSchicht.jsx) dans le conteneur que la ville a posé ; false = rien ouvert ;
//   · neu()                 → une relecture de l'app est arrivée (sonnettes E2) : le niveau affiché se relit ;
//   · schliessen()          → démonte la couche.
//  Les sources : celles que l'hôte a DÉJÀ lues (app._innenQ, host/innen.js#innenQuellen) ; les vues : PLANSPIEL-2 / PLANSPIEL-3
//  (`ansichtLaden`, chargées à la première ouverture). Rien n'est écrit, aucune minuterie.
// ============================================================
import React from "react";
import { createRoot } from "react-dom/client";
import { innenModellAn } from "../../../lib/planspielInnenModell1222.js";   // C2-PS-INNEN-W3 1222
import { INNEN_SCHALTER, INNEN_MODULE, innenWas, innenLesen, innenMotorAn, innenDomaeneAn } from "./innen.js";
import { innenMeldungenAn, sitzungsWer } from "./innenMeldungen1220.js";   // P-INNEN-MELDUNGEN 1220 (fix:planspiel_innen_meldungen_1220, AUS : rien)
import { InnenSchicht } from "./innenSchicht.jsx";
import { quartiereTeamAn } from "./quartiereTeamTor1221.jsx";   // L7 P-V2-QUARTIERE-TEAM 1221 (planspiel:v2_quartiere_team_1221, AUS : rien n'est chargé ni lu)
import { ansichtenVon } from "../../../lib/roles.js";
// MONTAGES 1218 (host/montagen.js) : la Zentrale E6, les Quartiere E5, le tampon QUELLEN — chacun sous sa clé (AUS : rien)
import { zentraleWas, zentraleAn, zentraleLesen, quartiereAn, quartiereLesen, quellenStempelAn, quellenZeiten } from "./montagen.js";
import { stempelAusInnen } from "../../v2/quellen/stempel.js";
import { assistentStimmeWas, assistentStimmeLesen, ASSISTENT_STIMME_DOMAENE } from "./assistentStimme1221.js";   // L10 P-V2-ASSISTENT-STIMME 1221 (clé planspiel:v2_assistent_stimme_1221 AUS : rien)
import { zeitOrtWas, zeitOrtLesen, ZEIT_ORT_DOMAENE, ZEIT_ORT_ELEMENT, ZEIT_ORT_OBJEKTE, ZEIT_ORT_ANSICHT } from "./zeitOrt1221.js";   // L3 P-V2-ZEIT-ORT 1221 (planspiel:v2_zeit_ort_1221 ; AUS : null, le clic d'hier)
import { QuellStempel } from "../../v2/quellen/QuellStempel.jsx";
import { ZEIT_ART, ZEIT_NUR_LESEN, zeitVonMontag } from "./zeit.js";   // ZEIT 1218 : les mots de la semaine choisie (zeit.js est déjà lu par appDaten.jsx)
import { piedFuer, piedsStadtOffen } from "./innenPied1221.js";   // PLANSPIEL 1221 (ordre n°138) : un pied sous l'intérieur d'un lieu, un fichier par lot (host/pied1221/*.js) ; clés AUS : rien chargé, aucun pied
import { kwGrenzen } from "../lesen/innen/kw.js";   // ABLÄUFE 1218 : la semaine qu'une vue demande (« 2026-W50 ») → son lundi
import { wennR3Was, wennR3Lesen, WENN_R3_DOMAENE, WENN_R3_ELEMENT, WENN_R3_OBJEKTE } from "./wennR31221.js";   // L5 P-V2-WENN-R3 1221 (planspiel:v2_wenn_r3_1221 ; AUS : null, le clic d'hier)
import { ENTSCHEIDUNG_SCHALTER, ENTSCHEIDUNG_DOSSIER_ID } from "../lesen/entscheidung1221.js"; import { schalterAn as entscheidungSchalterAn } from "../../../lib/schalterKarte.js";   // KONZEPT P2 21.12 (constantes pures seulement)
import { dossierInnenAn, dossierLesen, DOSSIER_ZIEL, DOSSIER_DOMAENE, DOSSIER_TUER_DOMAENEN, DOSSIER_TITEL } from "./dossierInnen1221.js";   // P-V2-DOSSIER-INNEN 1221 (planspiel:v2_dossier_innen_1221, AUS : rien)
import { gedaechtnisOrtWas, gedaechtnisOrtLesen, GEDAECHTNIS_ORT_DOMAENE } from "./gedaechtnisOrt1221.js";   // L6 P-V2-GEDAECHTNIS-ORT 1221 (planspiel:v2_gedaechtnis_ort_1221, AUS : rien)

/** P-V2-DOSSIER-INNEN 1221 : la vue du niveau « Dossier », chargée à sa première ouverture (clé AUS : jamais). */
export const DOSSIER_ANSICHT = () => import("./DossierInnen1221.jsx");

// les lecteurs des vues montées, chargés à la première ouverture seulement (clés AUS : jamais chargés)
export const MONTAGE_LESER = Object.freeze({
  zentrale: () => Promise.all([import("./pupitre/pupitreDaten.js"), import("../../../lib/vernetzung/leser.js"), import("../lesen/zentrale.js"), import("../lesen/pupitre.gen.json")])
    .then(([P, V, Z, G]) => ({ roh: P.pultRohLesen, schutz: V.schutzRegler, lesen: Z.lesenZentrale, gen: G.default || G })),
  quartiere: () => Promise.all([import("../../v2/anschluss/appStand.js"), import("../../v2/anschluss/echt.js"), import("../lesen/quartiere.js")])
    .then(([A, E, Q]) => ({ stand: A.appStand, laufen: E.lauf, montag: E.montagVon, lesen: Q.lesenQuartiere, bereit: E.laufBereit })),   // + bereit : L13 fiche_vertrag_1221 (FIX 1221, mêmes cibles)
  // ABLÄUFE 1218 : l'intérieur d'un Ablauf lit les MÊMES lectures brutes que le Steuerpult (aucune porte neuve)
  pult: () => import("./pupitre/pupitreDaten.js").then((P) => ({ roh: P.pultRohLesen })),
});

/** QUELLEN (concept:v2_quellen_1218) : un tampon par source de l'intérieur, sous sa ligne « Stand » ; clé AUS ou rien lu : null. */
/** QUELLEN : le mot allemand de chaque source que les lecteurs des intérieurs nomment par sa clé de code (lesen/innen/*.js QUELLEN,
 *  lesen/zentrale.js). Une source déjà nommée en allemand (lesen/quartiere.js : « Wochenplan », « Fahrzeuge »…) passe telle quelle ;
 *  une clé de code sans mot ici n'est JAMAIS montrée (banc : chaque clé des QUELLEN a son mot). */
export const QUELLE_WORT = Object.freeze({
  signale: "Signale", mitarbeiter: "Mitarbeiter", baustellen: "Baustellen", weeks: "Wochenplan", verwaltung: "Verwaltung",
  unterkunft: "Unterkunft", unterkuenfte: "Unterkünfte", uebersicht: "Übersicht", tagesberichte: "Tagesberichte", tbStand: "Tagesberichte",
  schichten: "Schichten", nachrichten: "Nachrichten", faeden: "Unterhaltungen", ln: "Leistungsnachweise", fahrzeuge: "Fahrzeuge",
  fahrten: "Fahrten", dossiers: "Dossiers", antraege: "Anträge", vorschlaege: "Vorschläge", unfaelle: "Unfälle", tankanfragen: "Tankanfragen",
  sperren: "Sperren", schulungen: "Schulungen", einweisungen: "Einweisungen", rechnreg: "Rechnungsausgang", projekte: "Projekte",
  profilNamen: "Profile", probleme: "Probleme", nichtkonformitaeten: "Nichtkonformitäten", nachtraege: "Nachträge", meldungen: "Meldungen",
  material: "Material", leitstand: "Leitstand", lager: "Lager", karte: "Schalter", fahrgemeinschaften: "Fahrgemeinschaften",
  fahrgemeinschaft: "Fahrgemeinschaft", auditmappen: "Auditmappen",
  ablaufStufen: "Stufen der Abläufe", selbststaendigkeit: "Selbstständigkeit", schutzRegler: "Schutzregler", auftraege: "Aufträge", autopilotStufen: "Stufen des Autopiloten", netzVerlauf: "Verlauf der Vernetzung", schalter: "Schalter",   // P (patch compte 2 vague6/01, ligne complétée) : autopilot_stufen_lesen, netz_zwilling_verlauf, la carte des clés
});
export function quelleWort(k) {
  const t = txt(k); if (!t) return null;
  if (Object.prototype.hasOwnProperty.call(QUELLE_WORT, t)) return QUELLE_WORT[t];
  return /^[A-ZÄÖÜ]/.test(t) ? t : null;
}
const istGelesen = (v) => { const t = txt(v); return t === "gelesen" || /^\d+ gelesen\b/.test(t); };   // « 12 gelesen (höchstens 200) » (lesen/zentrale.js)
const istVerweigert = (v) => { const t = txt(v); return t === "verweigert" || t === "nicht erlaubt"; };
/** ZEIT 1218 : la feuille de la ligne de la semaine dans un intérieur (rem seulement, 1px pour le trait), posée AVEC elle. */
export const ZEIT_ZEILE_CSS = `
.ps1215 .pli-zeit{flex:none;display:flex;flex-wrap:wrap;align-items:center;gap:.25rem .5rem;margin:.75rem .75rem 0;padding:.5rem .75rem;border:1px solid var(--st-warn);border-radius:.875rem;background:linear-gradient(var(--st-warn-fl),var(--st-warn-fl)),var(--flaeche-hoch);color:var(--tx-body);font-size:var(--fs-md);line-height:1.35}
.ps1215 .pli-zeit[data-art="vorschau"]{border-color:var(--st-info);background:linear-gradient(var(--st-info-fl),var(--st-info-fl)),var(--flaeche-hoch)}
.ps1215 .pli-zeit i{font-style:normal;color:var(--st-warn)}
.ps1215 .pli-zeit[data-art="vorschau"] i{color:var(--st-info)}
.ps1215 .pli-zeit b{font-weight:800;color:var(--tinte);white-space:nowrap}
`;
/** La feuille des tampons (rem seulement, 1px pour le trait), posée AVEC eux : clé AUS ou rien lu → ni tampon ni feuille (la couche
 *  des intérieurs garde sa feuille d'hier, à l'octet). */
export const QUELLEN_CSS = `
.ps1215 .pli-quellen{display:flex;flex-wrap:wrap;gap:.25rem .375rem;margin:.375rem 0 0}
.ps1215 .pli-quellen .v2e-quellstempel{display:inline-flex;align-items:center;max-width:100%}
.ps1215 .pli-quellen .v2e-chip{display:inline-block;padding:.125rem .5rem;border:1px solid var(--ps-rand2,#2A4A61);border-radius:999rem;background:var(--ps-kn,#13283A);color:var(--tx-body,#B9CEDC);font-size:var(--fs-sm);line-height:1.4}
.ps1215 .pli-quellen .v2e-quellstempel:not([data-zustand="gelesen"]) .v2e-chip{border-style:dashed;color:var(--tx-muted,#8FA6B8)}
`;
export function standZusatzAus(modell, { minute = null, an = quellenStempelAn, jetzt = null } = {}) {
  if (!an() || !modell || typeof modell !== "object" || !modell.stand || typeof modell.stand.quellen !== "object" || !modell.stand.quellen) return null;
  const quellen = {}, gelesen = {}, am = {}, amQ = modell.stand.gelesenAm && typeof modell.stand.gelesenAm === "object" ? modell.stand.gelesenAm : {};   // QUELLEN 19.12 : heure de lecture par source (planspiel:innen_quellen_1218)
  for (const [k, v] of Object.entries(modell.stand.quellen)) {
    const w = quelleWort(k); if (!w || Object.prototype.hasOwnProperty.call(quellen, w)) continue;
    quellen[w] = istGelesen(v) ? "gelesen" : istVerweigert(v) ? "verweigert" : "nicht gelesen";
    if (quellen[w] === "gelesen") { gelesen[w] = true; const t = Date.parse(amQ[k]); if (Number.isFinite(t)) am[w] = Math.floor(t / 60000); }
  }
  const st = stempelAusInnen({ quellen }, { zeiten: { ...quellenZeiten(gelesen, minute), ...am }, jetzt });
  const namen = Object.keys(st);
  if (!namen.length) return null;
  return <span className="pli-quellen" data-pli-quellen=""><style>{QUELLEN_CSS}</style>{namen.map((n) => <QuellStempel key={n} stempel={st[n]} an={an} />)}</span>;
}

// la table « sorte de lien → domaine » de la vue (PLANSPIEL-2, lesen/innen/ansicht/InnenAnsicht.jsx#zielDomaene), chargée avec elle
const ZIEL_TABELLE = () => import("../lesen/innen/ansicht/InnenAnsicht.jsx");

const txt = (v) => (v == null ? "" : String(v).trim());

/** Ce que la vue demande d'ouvrir (onZiel) → ce que le pont lit :
 *   « mitarbeiter:m1 », « baustelle:<clé du carnet> », « profil:<p> » (un objet qui a SON univers) → { domaene, ziel } ;
 *   « innen:<domaine> » (un objet qui porte son propre intérieur, ex. les maisons du Zwilling) → { domaene, ziel: null } ;
 *   une autre sorte (« fahrzeug:F1 ») → l'intérieur du domaine que la vue lui donne, l'objet marqué ({ filter: { element } }) ;
 *   sans domaine, ou un id de la ville → tel quel (la table dit s'il a un intérieur ; sinon « kein Inneres »). */
// les domaines dont le lecteur ouvre UN objet (option ziel / ma) ; les autres rendent tout le domaine, l'objet y est marqué (filter)
const MIT_ZIEL = new Set(["baustelle", "mitarbeiter", "profil", "ablauf"]);   // ABLÄUFE 1218 : « ablauf:<id> » (« Danach », liens du lecteur)
export function refAus(ref, zielDomaene = null) {
  if (typeof ref !== "string") return ref;
  const t = ref.trim();
  const i = /^innen:([a-z]+)$/.exec(t);
  if (i && INNEN_SCHALTER[i[1]]) return { domaene: i[1], ziel: null };
  const m = /^([a-z]+):(.+)$/.exec(t);
  if (!m) return t;
  if (INNEN_SCHALTER[m[1]] && MIT_ZIEL.has(m[1])) return { domaene: m[1], ziel: m[2] };
  // une autre sorte (« fahrzeug:F1 ») : le domaine que la table de la vue (PLANSPIEL-2 ZIEL_DOMAENE) lui donne, l'objet marqué
  let d = null; try { d = typeof zielDomaene === "function" ? zielDomaene(t) : INNEN_SCHALTER[m[1]] ? m[1] : null; } catch { d = null; }
  return d && INNEN_SCHALTER[d] ? { domaene: d, ziel: null, filter: { element: t }, anker: "objekte" } : t;
}

// Les enveloppes de vues sont communes à tous les moteurs : une nouvelle lecture de la ville ne remonte pas le lieu ouvert (une saisie y reste).
const ANDERE_VUES = new WeakMap(), TUER = new WeakMap();
/**
 * Le pont donné à la ville. `app` : l'objet de l'hôte (app._innenQ = les sources, app.baustellen = les maisons « bau.* ») ;
 * `ansichtLaden(domaene)` → le composant de la vue ; `wurzelBauen` : createRoot (la porte des bancs).
 */
export function innenMotorBauen({ app, profil, heute, ansichtLaden, an, wurzelBauen = createRoot, zielTabelle = ZIEL_TABELLE, montageLeser = MONTAGE_LESER }) {
  piedsStadtOffen(app, profil, an ? { an } : {});   // PLAN 1222 (clés AUS : rien)
  const optWas = () => ({ an, appBaustellen: app.baustellen || null, quellen: app._innenQ || null });
  let ohneWennR3 = 0;   // L5 1221 : pendant la lecture de « Alle Objekte des Orts », « org.sim » garde son intérieur d'hier (pas de boucle)
  let ohneZeitOrt = 0;   // L3 1221 : pendant la lecture de « Alle Objekte des Orts », « ort.zeit » garde son intérieur d'hier (pas de boucle)
  const was = (id) => {
    try { const st = innenMotorAn(an) ? assistentStimmeWas(id, an ? { an } : {}) : null; if (st) return st; } catch { /* son intérieur */ }   // L10 1221 : « Stimme » + Josan-Assistent (AUS : null)
    try { const z = innenMotorAn(an) && !ohneWennR3 ? wennR3Was(id, { profil, ...(an ? { an } : {}) }) : null; if (z) return z; } catch { /* son intérieur */ }   // L5 1221 : le lieu « Probe » → les écrans R3 (AUS : null)
    // MONTAGES · E6 : un élément de l'Autopilot ouvre la Zentrale (clé du quartier ET Leitung ; sinon son intérieur)
    try { const z = innenMotorAn(an) ? zentraleWas(id, { profil, ...(an ? { an } : {}) }) : null; if (z) return z; } catch { /* son intérieur */ }
    try { const z = innenMotorAn(an) && !ohneZeitOrt ? zeitOrtWas(id, { profil, ...(an ? { an } : {}) }) : null; if (z) return z; } catch { /* son intérieur */ }   // L3 1221 : le lieu « Zeit » → l'écran Zeit V2 (AUS : null)
    try { const g = innenMotorAn(an) ? gedaechtnisOrtWas(id, { profil, ...(an ? { an } : {}) }) : null; if (g) return g; } catch { /* son intérieur */ }   // L6 1221 : le Gedächtnis V2 (AUS : null)
    if (id === ENTSCHEIDUNG_DOSSIER_ID && (() => { try { return (an || entscheidungSchalterAn)(ENTSCHEIDUNG_SCHALTER) === true; } catch { return false; } })() && dossierInnenAn(an)) return { art: "innen", ref: DOSSIER_ZIEL };   // KONZEPT P2 21.12 (planspiel:konzept_entscheidung_1221) : le niveau « Dossier » existant, depuis une Einsatzzusage (AUS : jamais)
    try { return innenWas(id, optWas()); } catch { return null; }
  };
  // QUELLEN : la minute de lecture d'un modèle lu à l'ouverture (Zentrale, Quartiere) ; les autres : celle de la lecture de l'hôte
  const LESEMINUTE = new WeakMap();
  const gelesenUm = (r) => { try { if (r && r.modell && typeof r.modell === "object") LESEMINUTE.set(r.modell, Math.floor(Date.now() / 60000)); } catch { /* modèle gelé */ } return r; };
  // C2-PS-INNEN-W3 1222 (planspiel:innen_modell_1222, AUS : `r` tel quel) : « Zeit » et « Probe » ouvrent leur bâtiment, l'outil reste derrière son bouton
  const mitGebaeude = async (r, w0) => {
    if (!innenModellAn(an) || !r || r.art !== "innen" || !w0 || w0.art !== "innen") return r;
    try { const b = await innenLesen(w0.ref, { profil, heute, quellen: app._innenQ || {}, kw: app._innenKw || null, an }), M = b && b.modell && b.modell.modell1222; return M ? { ...r, modell: { ...r.modell, modell1222: M } } : r; } catch { return r; }
  };
  const lesen = async (ref) => {
    if (ref === DOSSIER_ZIEL && dossierInnenAn(an)) return dossierLesen({ ...(an ? { an } : {}) });   // P-V2-DOSSIER-INNEN 1221 (AUS : le chemin d'hier)
    if (ref && typeof ref === "object" && ref.domaene === "zentrale") {   // MONTAGES · E6
      if (!zentraleAn(profil, ...(an ? [an] : []))) return { art: "aus", domaene: "zentrale" };
      let L = null; try { L = await montageLeser.zentrale(); } catch { return { art: "fehler", domaene: "zentrale" }; }
      const nurJetzt = app.zeit && app.zeit.jetzt === false ? { roh: async () => null, schutz: () => null } : {};   // ZEIT 1218 : hors « Jetzt », le Steuerpult et les plafonds (lus pour maintenant) ne sont pas passés → « nicht gelesen » (AUS : app.zeit absent)
      return gelesenUm(await zentraleLesen(ref, { profil, heute, ...L, ...nurJetzt }));
    }
    if (ref && typeof ref === "object" && ref.domaene === ZEIT_ORT_DOMAENE || ref === ZEIT_ORT_OBJEKTE) {   // L3 1221 (AUS : « aus », rien lu) ; « Alle Objekte des Orts » : l'intérieur d'hier, sans le montage
      const w0 = (() => { try { return innenWas(ZEIT_ORT_ELEMENT, optWas()); } catch { return null; } })();
      if (ref === ZEIT_ORT_OBJEKTE) { if (!(w0 && w0.art === "innen")) return { art: "kein", id: ZEIT_ORT_ELEMENT, text: "Kein Inneres." }; ohneZeitOrt += 1; try { return await lesen(w0.ref); } finally { ohneZeitOrt -= 1; } }
      return mitGebaeude(await zeitOrtLesen(ref, { profil, heute, objekte: !!(w0 && w0.art === "innen"), ...(an ? { an } : {}) }), w0);
    }
    if (ref && typeof ref === "object" && ref.domaene === "quartiere") {   // MONTAGES · E5
      if (!quartiereAn(profil, ...(an ? [an] : []))) return { art: "aus", domaene: "quartiere" };
      let L = null; try { L = await montageLeser.quartiere(); } catch { return { art: "fehler", domaene: "quartiere" }; }
      let rechte = null; try { rechte = ansichtenVon(profil) || []; } catch { rechte = []; }
      const woche = app.zeit && typeof app.zeit.montag === "string" ? app.zeit.montag : null;   // ZEIT 1218 : la semaine de la ville (AUS : app.zeit absent)
      const r = await quartiereLesen(ref, { profil, heute, rechte, quellen: app._innenQ || null, woche, ...L });
      if (quartiereTeamAn(an)) {   // L7 1221 : + le bloc « Team, Posten, Ressourcen » (le même calcul de la semaine, en cache) ; AUS : r tel quel
        try { const T = await import("./quartiereTeam1221.js");   /* K-PS-QUART2 : hors V2 (V2_HOSTS inchangée) */ return gelesenUm(T.quartiereTeamDazu(r, { an, lauf: T.laufDerWoche({ stand: L.stand, laufen: L.laufen, montag: L.montag, woche, heute }), rechte })); } catch { /* r tel quel */ }
      }
      return gelesenUm(r);
    }
    if (ref && typeof ref === "object" && ref.domaene === WENN_R3_DOMAENE || ref === WENN_R3_OBJEKTE) {   // L5 1221 (AUS : « aus », rien lu) ; « Alle Objekte des Orts » : l'intérieur d'hier, sans le montage
      const w0 = (() => { ohneWennR3 += 1; try { return innenWas(WENN_R3_ELEMENT, optWas()); } catch { return null; } finally { ohneWennR3 -= 1; } })();
      if (ref === WENN_R3_OBJEKTE) { if (!(w0 && w0.art === "innen")) return { art: "kein", id: WENN_R3_ELEMENT, text: "Kein Inneres." }; ohneWennR3 += 1; try { return await lesen(w0.ref); } finally { ohneWennR3 -= 1; } }
      return mitGebaeude(await wennR3Lesen(ref, { profil, heute, objekte: !!(w0 && w0.art === "innen"), ...(an ? { an } : {}) }), w0);
    }
    let zd = null;
    if (typeof ref === "string" && /^[a-z]+:/.test(ref.trim())) { try { zd = (await zielTabelle()).zielDomaene || null; } catch { zd = null; } }
    let r = refAus(ref, zd);
    // ABLÄUFE 1218 : clé AUS, un lien « ablauf:<id> » (Signale, gehoert_zu) suit le chemin d'hier — rien ne s'ouvre, à l'octet
    if (r && typeof r === "object" && r.domaene === "ablauf" && typeof ref === "string" && !innenDomaeneAn("ablauf", an)) r = ref.trim();
    if (typeof r === "string") { const w = was(r); if (w && w.art === "kein") return { art: "kein", id: r, text: w.text }; r = w && w.art === "innen" ? w.ref : r; }
    if (r && typeof r === "object" && r.domaene === GEDAECHTNIS_ORT_DOMAENE) {   // L6 1221 : l'intérieur d'hier + les écrans V2 (seul was() le donne, clé AN)
      return gedaechtnisOrtLesen(r, { profil, heute, zwillingLesen: (z) => innenLesen(z, { profil, heute, quellen: app._innenQ || {}, kw: app._innenKw || null, an }) });
    }
    // ABLÄUFE 1218 : un Ablauf lit à l'ouverture les lectures brutes du Steuerpult (pultRohLesen : Stufen, Autopilot, Aufträge,
    // Netz-Verlauf ; chacune peut tomber seule → « nicht gelesen ») ; hors « Jetzt » (ZEIT), rien de ce qui n'est lu QUE pour
    // maintenant n'est passé (CV:937). Clé AUS : innenLesen rend « aus » sans rien lire.
    if (r && typeof r === "object" && r.domaene === "ablauf" && innenDomaeneAn("ablauf", an)) {
      let roh = null;
      if (!(app.zeit && app.zeit.jetzt === false)) { try { const L = await montageLeser.pult(); roh = await L.roh({ profil }); } catch { roh = null; } }
      const quellen = { ...(app._innenQ || {}) };
      if (roh) for (const [k, v] of [["ablaufStufen", roh.ablaufStufen], ["autopilotStufen", roh.autopilot], ["auftraege", roh.auftraege], ["netzVerlauf", roh.netzVerlauf]]) if (v != null) quellen[k] = v;
      return gelesenUm(await innenLesen(r, { profil, heute, quellen, kw: app._innenKw || null, an }));
    }
    if (r && typeof r === "object" && r.domaene === ASSISTENT_STIMME_DOMAENE) {   // L10 1221 : l'intérieur d'hier du lieu, tel quel, + le bloc de l'Assistent (clé AUS : was() ne rend jamais ce domaine)
      const basisLesen = (z) => { const w = innenWas(z, optWas()); return w && w.art === "innen" ? innenLesen(w.ref, { profil, heute, quellen: app._innenQ || {}, kw: app._innenKw || null, an }) : w; };
      return assistentStimmeLesen(r, { profil, basisLesen });
    }
    return innenLesen(r, { profil, heute, quellen: app._innenQ || {}, kw: app._innenKw || null, an, ...(innenMeldungenAn(an) ? { meldungenWer: sitzungsWer(profil) } : {}) });   // P-INNEN-MELDUNGEN 1220 (AUS : l'appel d'hier)
  };
  const standZusatz = (modell) => {
    try {
      const m = modell && typeof modell === "object" ? LESEMINUTE.get(modell) : undefined;
      return standZusatzAus(modell, { minute: Number.isInteger(m) ? m : Number.isInteger(app._innenMinute) ? app._innenMinute : null,
        jetzt: Math.floor(Date.now() / 60000), ...(an ? { an: () => quellenStempelAn(an) } : {}) });   // jetzt : « Stand hh:mm » le jour même
    } catch { return null; }
  };
  // ZEIT 1218 (CV:937) : hors « Jetzt », la semaine choisie reste visible dans l'intérieur (la couche couvre la barre de la ville) ;
  // sa feuille est posée avec elle (AUS ou « Jetzt » : ni ligne ni feuille)
  const zeitZeile = () => {
    const z = app.zeit && app.zeit.jetzt === false ? app.zeit : null, w = z ? ZEIT_ART[z.art] : null;   // ZEIT 1218 (AUS : app.zeit absent → rien)
    return w ? <><style>{ZEIT_ZEILE_CSS}</style><p className="pli-zeit" role="status" data-art={z.art}><i aria-hidden="true">{w.zeichen}</i><b>{`${w.wort} · ${z.kw}`}</b><span>{ZEIT_NUR_LESEN}</span></p></> : null;
  };
  // ABLÄUFE 1218 (H5, CV:937) : la semaine choisie dans l'intérieur d'un Ablauf est CELLE de la ville — PL.bauWoche (p8) : ZEIT AN,
  // le Zeitregler, qui relit la couche ; sinon le curseur des Baustellen, puis la couche se relit au même niveau. Une semaine hors du
  // Zeitregler (12 en arrière, 4 en avant) : rien ne bouge (jamais « Jetzt » par surprise).
  const kwSetzen = (kw) => {
    const g = kwGrenzen(kw); if (!g) return;
    const PL = typeof window !== "undefined" ? window.PL : null;
    if (app.zeit) {
      if (zeitVonMontag(g.von, heute) == null) return;
      try { if (PL && typeof PL.bauWoche === "function") PL.bauWoche(g.von); else if (typeof app.zeitMontag === "function") app.zeitMontag(g.von); } catch { /* ville quittée */ }
      return;
    }
    try { if (PL && typeof PL.bauWoche === "function") PL.bauWoche(g.von); } catch { /* ville quittée */ }
    app._innenKw = g.von; neu();
  };
  // ABLÄUFE 1218 (clé AN seulement ; AUS : la vue chargée, telle quelle) : la vue d'un Ablauf reçoit onKw (le curseur de la ville) et
  // onAblauf (l'Ablauf suivant, un niveau de plus dans la pile : « ablauf:<id> ») ; les autres vues reçoivent ablaufZiel (PLANSPIEL-2 :
  // la ligne d'un Ablauf qui a un intérieur porte « Ablauf öffnen » → onZiel("ablauf:<id>")) — pas la vue de l'Ablauf ouvert (« Danach »)
  const MIT = { ablauf: new WeakMap(), andere: ANDERE_VUES };   // une enveloppe par vue et par sorte (React ne remonte pas la vue)
  // P-V2-DOSSIER-INNEN 1221 (clé AN seulement) : la barre des lieux du Zwilling et de chaque Ablauf porte « Dossier » (un niveau de
  // plus : DOSSIER_ZIEL) ; le niveau charge sa vue. AUS : ansichtMitAblauf tel quel, aucune enveloppe.
  const ansichtMit = async (domaene) => {
    if (!dossierInnenAn(an)) return ansichtMitAblauf(domaene);
    if (domaene === DOSSIER_DOMAENE) { try { return (await DOSSIER_ANSICHT()).default; } catch { return null; } }   // hors du registre des vues : chargée ici, à la demande
    const A = await ansichtMitAblauf(domaene);
    if (typeof A !== "function" || !DOSSIER_TUER_DOMAENEN.includes(domaene)) return A;
    if (TUER.has(A)) return TUER.get(A);
    const W = function MitDossierTuer(p) {
      const tuer = <button type="button" className="pli-kn pli-einst" data-geste="planspiel-v2-dossier" onClick={() => { if (typeof p.onZiel === "function") p.onZiel(DOSSIER_ZIEL); }}>{DOSSIER_TITEL}</button>;
      return <A {...p} aktionen={<>{p.aktionen || null}{tuer}</>} />;
    };
    TUER.set(A, W);
    return W;
  };
  const ansichtMitAblauf = async (domaene) => {
    if (domaene === ZEIT_ORT_DOMAENE) { try { const m = await ZEIT_ORT_ANSICHT(), Z = (m && m.default) || null; return Z && innenModellAn(an) ? (await import("./innenAnsichten.js")).mitHuelle(Z, domaene) : Z; } catch { return null; } }   // L3 1221 : la vue du lieu « Zeit » (seulement si le montage a rendu « zeitort »)
    const A = await ansichtLaden(domaene);
    if (typeof A !== "function" || !innenDomaeneAn("ablauf", an)) return A;
    const je = domaene === "ablauf" ? MIT.ablauf : MIT.andere;
    if (je.has(A)) return je.get(A);
    let W = A;
    if (domaene === "ablauf") {
      W = function AblaufMitWoche(p) { return <A {...p} onKw={kwSetzen} onAblauf={(id) => { if (typeof p.onZiel === "function" && txt(id)) p.onZiel(`ablauf:${txt(id)}`); }} />; };
    } else {
      let ziel = null; try { ziel = (await INNEN_MODULE.ablauf()).ablaufZiel; } catch { ziel = null; }
      if (typeof ziel === "function") W = function MitAblaufZiel(p) { return <A {...p} ablaufZiel={ziel} />; };
    }
    if (!je.has(A)) je.set(A, W);   // deux lectures croisées : une seule enveloppe
    return je.get(A);
  };
  const malen = () => {
    const s = app._innenSchicht; if (!s) return;
    s.wurzel.render(<InnenSchicht {...s.props} lesen={lesen} ansichtLaden={ansichtMit} standZusatz={standZusatz} kopfZeile={zeitZeile()}
      fokusHalten={innenDomaeneAn("ablauf", an)} {...(s.Fuss ? { [s.fussOben ? "fussOben" : "fuss"]: <s.Fuss {...s.fussProps} {...fussDazu(s)} /> } : {})} />);   // ABLÄUFE 1218 : clé AUS, la couche d'hier · PLANSPIEL 1221 : sans pied, la couche d'hier
  };
  // PLANSPIEL 1221 : le pied du lieu ouvert (host/innenPied1221.js), chargé à la demande ; ses props relues à chaque rendu (dazu)
  const fussDazu = (s) => { try { return s.pied && typeof s.pied.dazu === "function" ? s.pied.dazu(app) || {} : {}; } catch { return {}; } };
  const fussLaden = (s, f) => {
    Promise.resolve().then(() => f.pied.laden()).then((F) => { if (app._innenSchicht === s && typeof F === "function") { s.Fuss = F; s.pied = f.pied; s.fussProps = f.props; s.fussOben = f.oben === true; malen(); } }, () => { /* pas chargé : la couche d'hier */ });
  };
  const schliessen = () => {
    const s = app._innenSchicht; app._innenSchicht = null;
    // démonté après le geste qui ferme (jamais pendant le rendu de la couche elle-même)
    if (s) Promise.resolve().then(() => { try { s.wurzel.unmount(); } catch { /* déjà démontée */ } });
  };
  // KARTE ANTWORTET 22.12 (planspiel:karte_fuenf_fragen_1222 ; AUS ou lieu sans réponse : null, la couche d'hier) : les cinq questions du lieu, à droite
  const fragenSeite = (id) => { try { const F = typeof window !== "undefined" && window.PL ? window.PL.fragen : null; return F && F.hat(id) ? (platz) => F.innen(platz, id) : null; } catch { return null; } };
  const oeffnen = (el, id, { zu = null, einstellen = null, kw = null, titel = null, viertel = null } = {}) => {
    const w = was(id);
    if (!el || !w || w.art !== "innen") return false;
    schliessen();
    app._innenKw = txt(kw) || null;
    let wurzel; try { wurzel = wurzelBauen(el); } catch { return false; }
    const zentrale = w.ref && typeof w.ref === "object" && w.ref.domaene === "zentrale";   // MONTAGES · E6 : le fil « Stadt › Autopilot »
    // ABLÄUFE 1218 : lecture seule (la ville n'a pas de fiche « ablauf.* » à régler) ; aucun quartier dans le fil — un Ablauf n'en a
    // pas, et PL.heim d'un id inconnu de la ville rend son repli (« Regler »), qui serait inventé : le fil est « Stadt › <Ablauf> »
    const ablauf = w.ref && typeof w.ref === "object" && w.ref.domaene === "ablauf";
    app._innenSchicht = { wurzel, props: { elementId: txt(id), start: w.ref, startTitel: zentrale ? "Autopilot" : txt(titel) || null, viertel: zentrale || ablauf ? null : txt(viertel) || null, thema: "dunkel", stand: 0, seite: fragenSeite(id),
      zu: () => { schliessen(); if (zu) zu(); }, einstellen: einstellen && !ablauf ? () => { schliessen(); einstellen(); } : null } };
    malen();
    const f = piedFuer(id, an ? { an } : {}); if (f) fussLaden(app._innenSchicht, f);   // PLANSPIEL 1221 (clés AUS : rien)
    return true;
  };
  // MONTAGES · E5 : le bouton « Quartiere » de l'en-tête (clés ET profil du bureau ; sinon rien ne s'ouvre)
  const quartiereDa = () => { try { return innenMotorAn(an) && quartiereAn(profil, ...(an ? [an] : [])); } catch { return false; } };
  // FIL 1218 · E3 : le journal « Seit deinem letzten Blick » ouvre un quartier choisi (auswahl = id du quartier) ou la Zentrale
  const zentraleDa = () => { try { return innenMotorAn(an) && zentraleAn(profil, ...(an ? [an] : [])); } catch { return false; } };
  const startOeffnen = (el, da, start, startTitel, zu) => {
    if (!el || !da()) return false;
    schliessen();
    app._innenKw = null;
    let wurzel; try { wurzel = wurzelBauen(el); } catch { return false; }
    app._innenSchicht = { wurzel, props: { start, startTitel, viertel: null, thema: "dunkel", stand: 0, zu: () => { schliessen(); if (zu) zu(); }, einstellen: null } };
    malen();
    return true;
  };
  const quartiereOeffnen = (el, { zu = null, auswahl = null } = {}) =>
    startOeffnen(el, quartiereDa, typeof auswahl === "string" && auswahl ? { domaene: "quartiere", auswahl } : { domaene: "quartiere" }, "Quartiere", zu);
  const zentraleOeffnen = (el, { zu = null } = {}) => startOeffnen(el, zentraleDa, { domaene: "zentrale", auswahl: "quartier:eingestellt" }, "Autopilot", zu);
  const neu = () => { const s = app._innenSchicht; if (!s) return; s.props = { ...s.props, stand: s.props.stand + 1 }; malen(); };
  return { was, oeffnen, neu, schliessen, lesen, quartiereDa, quartiereOeffnen, zentraleDa, zentraleOeffnen };
}
