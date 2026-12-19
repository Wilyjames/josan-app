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
import { INNEN_SCHALTER, innenWas, innenLesen, innenMotorAn } from "./innen.js";
import { InnenSchicht } from "./innenSchicht.jsx";
import { ansichtenVon } from "../../../lib/roles.js";
// MONTAGES 1218 (host/montagen.js) : la Zentrale E6, les Quartiere E5, le tampon QUELLEN — chacun sous sa clé (AUS : rien)
import { zentraleWas, zentraleAn, zentraleLesen, quartiereAn, quartiereLesen, quellenStempelAn, quellenZeiten } from "./montagen.js";
import { stempelAusInnen } from "../../v2/quellen/stempel.js";
import { QuellStempel } from "../../v2/quellen/QuellStempel.jsx";
import { ZEIT_ART, ZEIT_NUR_LESEN } from "./zeit.js";   // ZEIT 1218 : les mots de la semaine choisie (zeit.js est déjà lu par appDaten.jsx)

// les lecteurs des vues montées, chargés à la première ouverture seulement (clés AUS : jamais chargés)
export const MONTAGE_LESER = Object.freeze({
  zentrale: () => Promise.all([import("./pupitre/pupitreDaten.js"), import("../../../lib/vernetzung/leser.js"), import("../lesen/zentrale.js"), import("../lesen/pupitre.gen.json")])
    .then(([P, V, Z, G]) => ({ roh: P.pultRohLesen, schutz: V.schutzRegler, lesen: Z.lesenZentrale, gen: G.default || G })),
  quartiere: () => Promise.all([import("../../v2/anschluss/appStand.js"), import("../../v2/anschluss/echt.js"), import("../lesen/quartiere.js")])
    .then(([A, E, Q]) => ({ stand: A.appStand, laufen: E.lauf, montag: E.montagVon, lesen: Q.lesenQuartiere })),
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
.ps1215 .pli-zeit{flex:none;display:flex;flex-wrap:wrap;align-items:center;gap:.25rem .5rem;margin:.75rem .75rem 0;padding:.5rem .75rem;border:1px solid var(--st-warn);border-radius:.875rem;background:linear-gradient(var(--st-warn-fl),var(--st-warn-fl)),var(--flaeche-hoch);color:var(--tx-body);font-size:.8125rem;line-height:1.35}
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
.ps1215 .pli-quellen .v2e-chip{display:inline-block;padding:.125rem .5rem;border:1px solid var(--ps-rand2,#2A4A61);border-radius:999rem;background:var(--ps-kn,#13283A);color:var(--tx-body,#B9CEDC);font-size:.75rem;line-height:1.4}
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
const MIT_ZIEL = new Set(["baustelle", "mitarbeiter", "profil"]);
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

/**
 * Le pont donné à la ville. `app` : l'objet de l'hôte (app._innenQ = les sources, app.baustellen = les maisons « bau.* ») ;
 * `ansichtLaden(domaene)` → le composant de la vue ; `wurzelBauen` : createRoot (la porte des bancs).
 */
export function innenMotorBauen({ app, profil, heute, ansichtLaden, an, wurzelBauen = createRoot, zielTabelle = ZIEL_TABELLE, montageLeser = MONTAGE_LESER }) {
  const optWas = () => ({ an, appBaustellen: app.baustellen || null, quellen: app._innenQ || null });
  const was = (id) => {
    // MONTAGES · E6 : un élément de l'Autopilot ouvre la Zentrale (clé du quartier ET Leitung ; sinon son intérieur)
    try { const z = innenMotorAn(an) ? zentraleWas(id, { profil, ...(an ? { an } : {}) }) : null; if (z) return z; } catch { /* son intérieur */ }
    try { return innenWas(id, optWas()); } catch { return null; }
  };
  // QUELLEN : la minute de lecture d'un modèle lu à l'ouverture (Zentrale, Quartiere) ; les autres : celle de la lecture de l'hôte
  const LESEMINUTE = new WeakMap();
  const gelesenUm = (r) => { try { if (r && r.modell && typeof r.modell === "object") LESEMINUTE.set(r.modell, Math.floor(Date.now() / 60000)); } catch { /* modèle gelé */ } return r; };
  const lesen = async (ref) => {
    if (ref && typeof ref === "object" && ref.domaene === "zentrale") {   // MONTAGES · E6
      if (!zentraleAn(profil, ...(an ? [an] : []))) return { art: "aus", domaene: "zentrale" };
      let L = null; try { L = await montageLeser.zentrale(); } catch { return { art: "fehler", domaene: "zentrale" }; }
      const nurJetzt = app.zeit && app.zeit.jetzt === false ? { roh: async () => null, schutz: () => null } : {};   // ZEIT 1218 : hors « Jetzt », le Steuerpult et les plafonds (lus pour maintenant) ne sont pas passés → « nicht gelesen » (AUS : app.zeit absent)
      return gelesenUm(await zentraleLesen(ref, { profil, heute, ...L, ...nurJetzt }));
    }
    if (ref && typeof ref === "object" && ref.domaene === "quartiere") {   // MONTAGES · E5
      if (!quartiereAn(profil, ...(an ? [an] : []))) return { art: "aus", domaene: "quartiere" };
      let L = null; try { L = await montageLeser.quartiere(); } catch { return { art: "fehler", domaene: "quartiere" }; }
      let rechte = null; try { rechte = ansichtenVon(profil) || []; } catch { rechte = []; }
      const woche = app.zeit && typeof app.zeit.montag === "string" ? app.zeit.montag : null;   // ZEIT 1218 : la semaine de la ville (AUS : app.zeit absent)
      return gelesenUm(await quartiereLesen(ref, { profil, heute, rechte, quellen: app._innenQ || null, woche, ...L }));
    }
    let zd = null;
    if (typeof ref === "string" && /^[a-z]+:/.test(ref.trim())) { try { zd = (await zielTabelle()).zielDomaene || null; } catch { zd = null; } }
    let r = refAus(ref, zd);
    if (typeof r === "string") { const w = was(r); if (w && w.art === "kein") return { art: "kein", id: r, text: w.text }; r = w && w.art === "innen" ? w.ref : r; }
    return innenLesen(r, { profil, heute, quellen: app._innenQ || {}, kw: app._innenKw || null, an });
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
  const malen = () => {
    const s = app._innenSchicht; if (!s) return;
    s.wurzel.render(<InnenSchicht {...s.props} lesen={lesen} ansichtLaden={ansichtLaden} standZusatz={standZusatz} kopfZeile={zeitZeile()} />);
  };
  const schliessen = () => {
    const s = app._innenSchicht; app._innenSchicht = null;
    // démonté après le geste qui ferme (jamais pendant le rendu de la couche elle-même)
    if (s) Promise.resolve().then(() => { try { s.wurzel.unmount(); } catch { /* déjà démontée */ } });
  };
  const oeffnen = (el, id, { zu = null, einstellen = null, kw = null, titel = null, viertel = null } = {}) => {
    const w = was(id);
    if (!el || !w || w.art !== "innen") return false;
    schliessen();
    app._innenKw = txt(kw) || null;
    let wurzel; try { wurzel = wurzelBauen(el); } catch { return false; }
    const zentrale = w.ref && typeof w.ref === "object" && w.ref.domaene === "zentrale";   // MONTAGES · E6 : le fil « Stadt › Autopilot »
    app._innenSchicht = { wurzel, props: { start: w.ref, startTitel: zentrale ? "Autopilot" : txt(titel) || null, viertel: zentrale ? null : txt(viertel) || null, thema: "dunkel", stand: 0,
      zu: () => { schliessen(); if (zu) zu(); }, einstellen: einstellen ? () => { schliessen(); einstellen(); } : null } };
    malen();
    return true;
  };
  // MONTAGES · E5 : le bouton « Quartiere » de l'en-tête (clés ET profil du bureau ; sinon rien ne s'ouvre)
  const quartiereDa = () => { try { return innenMotorAn(an) && quartiereAn(profil, ...(an ? [an] : [])); } catch { return false; } };
  const quartiereOeffnen = (el, { zu = null } = {}) => {
    if (!el || !quartiereDa()) return false;
    schliessen();
    app._innenKw = null;
    let wurzel; try { wurzel = wurzelBauen(el); } catch { return false; }
    app._innenSchicht = { wurzel, props: { start: { domaene: "quartiere" }, startTitel: "Quartiere", viertel: null, thema: "dunkel", stand: 0, zu: () => { schliessen(); if (zu) zu(); }, einstellen: null } };
    malen();
    return true;
  };
  const neu = () => { const s = app._innenSchicht; if (!s) return; s.props = { ...s.props, stand: s.props.stand + 1 }; malen(); };
  return { was, oeffnen, neu, schliessen, lesen, quartiereDa, quartiereOeffnen };
}
