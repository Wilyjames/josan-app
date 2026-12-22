// ============================================================
//  PLANSPIEL · WENN-SIMULATION (compte 2, 21.12.2026, fenêtre C2-PLANSPIEL-KONZEPT-ABDECKUNG, paquet P1).
//  Chef : « Où est-ce qu'on fait les simulations ? » — l'onglet « Wenn? » ne lançait rien (lecture des réglages seulement).
//  Clé planspiel:wenn_simulation_1221, livrée AUS. Fiche : docs/schalter/planspiel-wenn-simulation-1221.md.
//  AN : en tête de l'onglet « Was wäre, wenn? », un bloc « Probe auf der echten Woche » : « Jemand fällt aus » / « Ein Fahrzeug
//  fällt weg ». Le calcul est CELUI de Zwilling-Steuerung › Szenarien (v2/ansicht/szenarienEcht/modell.js : wocheLesen, ausfall,
//  fahrzeugWeg), sur l'état DÉJÀ chargé par l'app (anschluss/appStand.js). Le résultat s'affiche dans le tiroir ET sur la ville
//  (étiquettes sur Einsatzleiter, Teamleiter, Fuhrpark et les Projekte der Woche touchés). Rien n'est écrit, rien n'est envoyé.
//  AUS : wennSimAnlegen rend l'objet tel quel (aucune propriété posée), la ville d'hier à l'octet ; aucun module chargé.
//  Ce fichier n'importe RIEN de la V2 : le composant (WennSimulation1221.jsx, hôte inscrit) est chargé par import() à l'ouverture.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { wennEinsAn, optionenAn, montagAn, listeOhneLeeres } from "./wennEins1222.js";   // WENN-EINS P1 (planspiel:wenn_eins_1222 ; AUS : la Probe d'hier)
import { planKonzeptAn } from "./plan1222/tor.js";   // WENN-EINS P3

export const WENN_SIM_SCHALTER = "planspiel:wenn_simulation_1221";
/** `an` : la porte des bancs (sinon la carte des clés). Toute erreur : AUS. */
export const wennSimAn = (an = schalterAn) => { try { return an(WENN_SIM_SCHALTER) === true; } catch { return false; } };

export const PROBE_SATZ = "Nur durchgespielt: im Einsatzplan wird nichts geändert.";
const liste = (x) => (Array.isArray(x) ? x : []);

/** Les étiquettes de la ville pour un résultat (pur). `r` : sortie de ausfall / fahrzeugWeg ; `art` : "person" | "fahrzeug" ;
 *  `projekte` : les Projekte der Woche lus (PL.appProjekte(), [{ name }] ou null). → { karte: { id: [texte, couleur] }, orte } ou null. */
export function stadtMarken(r, art, projekte = null) {
  if (!r || r.fehler) return null;
  //  Dans l'app, une étiquette qui porte un chiffre n'est pas dessinée (p3-karte.js, règle « jamais une quantité non lue ») :
  //  la ville dit l'état en mots ; les chiffres restent dans le tiroir.
  const z = liste(r.zeilen);
  const offenVon = (l) => l.some((x) => (art === "person" ? !x.ersatz : x.zustand === "nicht_moeglich"));
  const wort = (l) => (!l.length ? ["Probe: nicht betroffen", "ok"] : offenVon(l) ? ["Probe: Schicht ohne Ersatz", "rot"] : ["Probe: Ersatz gefunden", "gold"]);
  const alle = wort(z);
  const karte = { "prof.einsatzleiter": alle };
  if (art === "person") karte["prof.teamleiter"] = alle;
  if (art === "fahrzeug") karte["prof.fuhrpark"] = alle;
  const P = liste(projekte);
  if (art === "baustelle") {   // T7 planspiel:baustelle_weg_1222 : la Baustelle qui tombe, et l'effet ailleurs — en mots
    karte["prof.einsatzleiter"] = z.length ? ["Probe: Lücken werden deckbar", "ok"] : liste(r.nochOffen).length ? ["Probe: Lücken bleiben offen", "rot"] : ["Probe: Leute werden frei", "gold"];
    ["A", "B", "C"].forEach((b, i) => { const p = P[i]; if (!p || !p.name) return;
      if (p.name === r.name) karte[`bs.${b}`] = ["Probe: Baustelle fällt weg", "rot"];
      else if (z.some((x) => x.wo === p.name)) karte[`bs.${b}`] = ["Probe: wird deckbar", "ok"]; });
    return { karte, orte: Object.keys(karte) };
  }
  ["A", "B", "C"].forEach((b, i) => {
    const p = P[i]; if (!p || !p.name) return;
    const hier = z.filter((x) => x.wo === p.name);
    if (hier.length) karte[`bs.${b}`] = wort(hier);
  });
  return { karte, orte: Object.keys(karte) };
}

let modulP = null;
const modulLaden = () => (modulP || (modulP = import("./WennSimulation1221.jsx")));
let einsP = null;
const einsLaden = () => (einsP || (einsP = import("./WennEins1222.jsx")));
let optP = null;   // WENN-EINS P2 (planspiel:wenn_eins_optionen_1222 ; AUS : jamais chargé, le résultat de P1)
const optLaden = () => (optP || (optP = import("./WennEinsOptionen1222.jsx")));
let moP = null;   // WENN-EINS P4 (planspiel:wenn_eins_montag_1222 ; AUS : jamais chargé)
let hdP = null;   // WENN-EINS P3 (planspiel:plan_konzept_1222 ; AUS : jamais chargé) : « Übernehmen » par la main commune, réglages sur place
const hdLaden = () => (hdP || (hdP = import("./WennEinsHand1222.jsx")));
let htP = null;   // WENN-EINS P6 (planspiel:plan_konzept_1222 ; AUS : jamais chargé) : 05:40 → 05:52 sur l'état présent
const htLaden = () => (htP || (htP = import("./WennEinsHeute1222.jsx")));
let ssP = null;   // WENN-EINS P9 (planspiel:plan_konzept_1222 ; AUS : jamais chargé) : une seule session, la même depuis chaque lieu
const ssLaden = () => (ssP || (ssP = Promise.all([import("./plan1222/wenn/Kopf.jsx"), import("./plan1222/wenn/sitzung.js"), import("./plan1222/hand/porten.js"), import("./plan1222/wenn/frisch.js"), import("./wennEinsVarianten1222.js"), import("./WennEinsVarianten1222.jsx"), import("./wennEinsKosten1222.js"), import("./WennEinsKosten1222.jsx")]).then(([K, S, P, F, V, T, G, B]) => ({ Sitzung: { Varianten: { ...V, ...T, ...G, ...B }, Kopf: K.Kopf, halten: S.halten, frisch: () => F.frischHolen({ sofort: true }) }, halten: F.frischHalten, wer: () => { try { return P.echtePorten().wer().name; } catch { return ""; } } }))));
const moLaden = () => (moP || (moP = import("./WennEinsMontag1222.jsx")));

/** Pose sur PL_APP l'accesseur NON énumérable `wennSim` (Object.keys inchangé), clé AN seulement. AUS : rien. */
export function wennSimAnlegen(app, { an = wennSimAn, einsAn = wennEinsAn, optAn = optionenAn, moAn = montagAn, hdAn = planKonzeptAn } = {}) {
  if (!app || typeof app !== "object" || Object.getOwnPropertyDescriptor(app, "wennSim")) return app;
  const eins = einsAn();   // WENN-EINS : l'entrée unique vaut aussi sans l'ancienne Probe
  if (!eins && !an()) return app;
  const merk = { art: null, wahl: null };   // le choix survit aux relectures de la ville (le tiroir est repeint)
  let wurzel = null, ort = null, signal = false;
  const markieren = (m) => {
    try {
      const PL = typeof window !== "undefined" ? window.PL : null; if (!PL || !PL.karte) return;
      PL.karte.zustand(m ? m.karte : {});
      if (m && m.signal) { PL.karte.fxLeeren(); for (const n of m.signal.nach) PL.karte.fxSignal(m.signal.von, n); signal = true; } else if (signal) { PL.karte.fxLeeren(); signal = false; }   // P2 : un pas de la propagation
      if (m && m.orte.length && typeof PL.karte.zeigen === "function") PL.karte.zeigen(m.orte, { nurWennNoetig: true, kMax: 1.1, rand: 120 });
    } catch { /* ville pas prête */ }
  };
  const projekte = () => { try { const PL = window.PL; return PL && PL.appProjekte ? PL.appProjekte() || null : null; } catch { return null; } };
  // WENN-EINS : la ville repeint le tiroir (innerHTML) régulièrement ; notre nœud est DÉPLACÉ, jamais recréé — la saisie, l'endroit lu
  // et la touche active restent. Il n'est démonté qu'à la fermeture, ou si le profil ou le jour de l'app change.
  let knoten = null, gilt = "", gerollt = 0, fokus = null;
  const einsMontieren = (el) => {
    const jetzt = `${app._heute || ""}|${app._profil || ""}`;
    if (knoten && (!el || jetzt !== gilt)) { if (wurzel) { try { wurzel.unmount(); } catch { /* déjà parti */ } } knoten.remove(); wurzel = null; knoten = null; fokus = null; if (!el) gerollt = 0; }
    if (!el) { markieren(null); return; }
    if (knoten && knoten.parentNode === el) return;
    const neu = !knoten, rolle = el.closest(".pl-blatt-i");
    if (neu) {
      knoten = document.createElement("div"); gilt = jetzt; const k = knoten;
      k.addEventListener("focusin", (e) => { fokus = e.target; }); k.addEventListener("focusout", () => { if (k.isConnected) fokus = null; });
      einsLaden().then(async (M) => { const Z = optAn() ? await optLaden().then((O) => O.WennEinsOptionen, () => null) : null, U = moAn() ? await moLaden().then((O) => O.WennEinsMontag, () => null) : null, W = hdAn() ? await hdLaden().then((O) => ({ Angebot: O.Angebot, Blatt: O.Blatt }), () => null) : null, T = hdAn() ? await htLaden().then((O) => O.WennEinsHeute, () => null) : null, G = hdAn() ? await ssLaden().catch(() => null) : null; if (k !== knoten || wurzel) return; wurzel = M.montieren(k, { heute: app._heute || undefined, profil: app._profil || null, merk, markieren, projekte, ...(Z ? { Zusatz: Z } : {}), ...(U ? { Unten: U } : {}), ...(W ? { Hand: W } : {}), ...(T ? { Heute: T, ln: () => (app._q && app._q.leitstand ? app._q.leitstand.lnState : null) } : {}), ...(hdAn() ? { mehr: true } : {}), ...(G ? { Sitzung: G.Sitzung, wer: G.wer, beenden: zurueck, hoeren: (f) => { neuP9 = f; const ab = G.halten(app); return () => { ab(); if (neuP9 === f) neuP9 = null; }; } } : {}) }); }, () => { /* module tombé : rien */ });
    }
    const war = fokus; el.appendChild(knoten);
    if (rolle) { if (!neu) rolle.scrollTop = gerollt; rolle.addEventListener("scroll", () => { if (rolle.isConnected) gerollt = rolle.scrollTop; }, { passive: true }); }
    if (!neu && war && war.isConnected && document.activeElement !== war) war.focus({ preventScroll: true });
  };
  // P9 : la même simulation depuis chaque lieu. Le lieu d'où l'on vient est gardé ; « beenden » y ramène. Une session en cours continue, l'événement s'ajoute.
  let neuP9 = null;
  const zurueck = () => {
    const z = merk.zurueck, S = typeof window !== "undefined" ? window.PL_SEITE : null; merk.zurueck = null; merk.schicht = null; if (!z || !S) return;
    try { if (z.innen && S.innen(z.innen)) { S.frage(null); S.innen(z.innen); return; } if (z.frage && z.frage !== "wenn") { S.frage(z.frage, true); return; } if (z.karte) S.oeffne(z.karte); } catch { /* ville pas prête */ }
  };
  const oeffnen = async (id, { immer = false } = {}) => {
    const [{ startFuer, dazu }, M] = await Promise.all([import("./plan1222/wenn/sitzung.js"), import("./wennEinsModell1222.js")]), Z = startFuer(id) || (immer ? { frage: null } : null), S = window.PL_SEITE; if (!Z || !S) return false;
    const st = S.stand() || {}, innen = app._innenSchicht && document.querySelector(".ps1215 .pl-innen") ? app._innenSchicht.props.elementId || null : null, ort = innen || st.karte || null;
    if (st.frage !== "wenn" || ort) { const PL = window.PL; let name; try { name = ort ? PL.name(ort) : ({ baustellen: "Baustellen", platz: "Mein Platz", ueberblick: "Überblick", laeuft: "Läuft", stellen: "Einstellen" })[st.frage] || ""; } catch { name = ""; } merk.zurueck = name ? { innen, karte: innen ? null : st.karte || null, frage: st.frage || null, name: `„${name}“` } : null; }
    merk.frage = Z.frage || merk.frage || null; merk.schicht = Z.schicht || null; merk.hand = null;
    if (Z.ereignis) merk.ereignisse = dazu(merk.ereignisse, M.ereignis(Z.ereignis.art, Z.ereignis.ref));
    if (innen) { if (typeof S.innenZu === "function") S.innenZu(); if (app.innen && typeof app.innen.schliessen === "function") app.innen.schliessen(); }
    S.frage("wenn", true); if (neuP9) neuP9();
    return true;
  };
  const wennSim = {
    merk,
    montieren(el) {
      if (eins) { einsMontieren(el); return; }
      if (el && el === ort && wurzel) return;
      if (wurzel) { try { wurzel.unmount(); } catch { /* déjà parti */ } wurzel = null; ort = null; }
      if (!el) { markieren(null); return; }
      ort = el;
      modulLaden().then((M) => { if (ort !== el) return; wurzel = M.montieren(el, { heute: app._heute || undefined, profil: app._profil || null, merk, markieren, projekte }); }, () => { /* module tombé : rien */ });
    },
  };
  if (eins && hdAn()) wennSim.oeffnen = oeffnen;
  if (eins) wennSim.liste = listeOhneLeeres;   // la ville (p1b-app.js) ne montre plus les entrées sans effet ; AUS : absent
  Object.defineProperty(app, "wennSim", { enumerable: false, configurable: true, value: wennSim });
  return app;
}
