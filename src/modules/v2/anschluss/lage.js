// ============================================================
//  V2 · ANSCHLUSS · lage.js (plan 1217, V2-RACCORD LOT 6) — CONCEPT 16.1–16.2, 16.7 : LES CONSOMMATEURS CONVERGENT.
//  « Une mesure commune réutilise la même population et le même calcul. Chaque résultat renvoie sa date de référence, sa
//  fenêtre, ses sources manquantes et l'identité de sa variante » (16.7, principe de transition).
//  `v2Lage` = l'enveloppe commune, sur le calcul mémorisé `lauf` (echt.js) : un seul calcul par version de l'état et par
//  jour, que lisent les écrans (Lage, Wochenplan, Dossier, Vergleich, Krise), Mein Zwilling (Meine Signale, pour tous les
//  profils, Terrain compris : les signaux ne visent jamais une personne) et Josan. `VERBRAUCHER` = le registre des
//  consommateurs, de leur porte et de ce qu'ils lisent (banc `lot6-konvergenz-1218`).
//  « Un filtre d'affichage ne libère aucune ressource consommée hors écran » : le calcul porte TOUJOURS sur la semaine
//  entière ; une vue filtre l'affichage après coup (`fuerBaustelle`), jamais l'entrée.
//  PUR : aucune horloge.
// ============================================================
import { lauf, anzeigeEcht, nichtGeprueftText, bueroAnzeige } from "./echt.js";
import { fehlendeQuellen } from "./datenFehlen.js"; import { fehlDomaenen, domaenenAlleAn, domaenenUebersicht } from "./domaenenAlle1219.js"; import { v2Werkzeuge } from "./werkzeugTor.js";   // K-R5 (concept:v2_domaenen_alle_1219, AUS : rien de changé)
import { rechnungsId } from "./neuberechnen.js"; import { vertraegeEchtAn, lageVertrag } from "./vertragEcht.js"; import { rueckkehrEcranAn, rueckkehrLage } from "./rueckkehrEcht1220.js";   // C3 n°70 lot 3 (concept:v2_rueckkehr_ecran_1220, AUS : rien)   // G5 (AUDIT-16) : concept:v2_vertraege_echt_1218, AUS
import { parallelAn, v2Parallel } from "./parallel.js"; import { bueroListenAn, lageBueroListen } from "./bueroListen.js";   // A52 (b) : concept:v2_buero_listen_1219, AUS   // G3 (AUDIT-16) : concept:v2_parallel_1218, AUS — les consommateurs V1 lus en parallèle
import { lageVerbraucherAn, verbraucherListe } from "./lageVerbraucher.js";   // concept 16 l.1271 : Ziele et Warnkarten au registre (concept:v2_lage_verbraucher_1220, AUS : rien ajouté)

const ZUSTAND_RANG = { bereit: 0, zu_bestaetigen: 1, nicht_moeglich: 2 };

/** L'en-tête commun (16.7) d'un résultat. */
export function lageKopf(l, { heute = "", variante = "P0" } = {}) {
  const { a, von, bis, r } = l;
  // sources manquantes = obligatoires non lues + celles que les verdicts marquent « nicht gelesen » (elles bloquent « bereit », LOT 4b)
  const fehlend = [...new Set([...fehlendeQuellen(a, fehlDomaenen()), ...(r ? r.verdikte.filter((v) => !l.woche || l.woche.has(v.engagementId)) : []).flatMap((v) => Object.entries(v.quellen || {}).filter(([, z]) => z !== "gelesen").map(([q]) => q))])].sort();
  return Object.freeze({
    datum: String(heute || "") || "nicht gelesen", von, bis, fehlend, nichtGeprueft: nichtGeprueftText(l), v1: l.v1 ? l.v1.text : null,
    variante, rechnungsId: rechnungsId(a.basis), basis: a.basis,
  });
}

/**
 * L'enveloppe commune de la semaine réelle : → { kopf, verdikte, summe, quellen, kopie, schreibt }.
 * verdikte : forme des écrans (anzeigeEcht), ids du kern (les MÊMES partout), ordonnés par le temps.
 */
export function v2Lage(stand, { heute = "" } = {}) {
  const l = lauf(stand, { heute });
  const verdikte = l.r.verdikte.filter((v) => l.woche.has(v.engagementId)).map((v) => anzeigeEcht(v, l.a, null, l))
    .sort((x, y) => (x.segment ? x.segment.von : 0) - (y.segment ? y.segment.von : 0) || (x.baustelle < y.baustelle ? -1 : 1));
  const zaehle = (z) => verdikte.filter((v) => v.zustand === z).length;
  return {
    kopf: lageKopf(l, { heute }), ...(lageVerbraucherAn() ? { verbraucher: verbraucherListe(VERBRAUCHER, { schichten: verdikte.length, bereit: zaehle("bereit"), zuBestaetigen: zaehle("zu_bestaetigen"), nichtMoeglich: zaehle("nicht_moeglich") }, parallelAn()) } : {}),
    verdikte,
    summe: { schichten: verdikte.length, bereit: zaehle("bereit"), zuBestaetigen: zaehle("zu_bestaetigen"), nichtMoeglich: zaehle("nicht_moeglich"),
      schlimmster: verdikte.reduce((s, v) => (ZUSTAND_RANG[v.zustand] > ZUSTAND_RANG[s] ? v.zustand : s), verdikte.length ? "bereit" : "zu_bestaetigen") },
    quellen: { ...l.a.quellen }, buero: bueroAnzeige(l), ...(vertraegeEchtAn() ? { vertrag: lageVertrag(l) } : {}), ...(rueckkehrEcranAn() ? { rueckkehr: rueckkehrLage(l, stand, heute) } : {}), ...(parallelAn() ? { parallel: v2Parallel(l, { schichten: verdikte.length, bereit: zaehle("bereit"), zuBestaetigen: zaehle("zu_bestaetigen"), nichtMoeglich: zaehle("nicht_moeglich") }) } : {}), ...(bueroListenAn() ? { bueroListen: lageBueroListen(l, stand) } : {}), ...(domaenenAlleAn() ? { domaenen: domaenenUebersicht(l, { werkzeuge: v2Werkzeuge() }) } : {}), kopie: true, schreibt: false,
  };
}

/** Le filtre d'une vue (une Baustelle) : APRÈS le calcul commun, sur l'affichage seulement. */
export function fuerBaustelle(lage, baustelle) {
  const b = String(baustelle || "").trim();
  return { ...lage, verdikte: b ? lage.verdikte.filter((v) => v.baustelle === b) : lage.verdikte, gefiltert: !!b };
}

/** Les consommateurs du modèle V2 : leur porte (fichier hors v2 → ligne complétée), ce qu'ils lisent, leur clé. */
export const VERBRAUCHER = Object.freeze([
  { id: "bildschirme", name: "Lage, Wochenplan, Dossier, Vergleich, Krise", porte: "v2/ansicht (lignes complétées, LOT 4)", liest: "echt.js → lauf", schluessel: "concept:v2_echte_daten_1217" },
  { id: "mein_zwilling", name: "Mein Zwilling · Meine Signale (alle Profile, Terrain eingeschlossen)", porte: "signale1216/anbindung.js meinZwillingSignale", liest: "signale.js → lauf", schluessel: "concept:v2_signale_1218" },
  { id: "josan", name: "Josan-Assistent", porte: "lib/assistent/wissen/stellen.js aktiveDomaenen", liest: "assistent.js → v2Lage", schluessel: "concept:v2_assistent_1218" },
  { id: "selbst", name: "Selbstständigkeit", porte: "etape7/ReglerSeite.jsx (LOT 4 des écrans)", liest: "eigene Spur (zwilling_selbststaendigkeit_lesen, Automatik heute) — kein Personal-Modell", schluessel: "concept:v2_ecran_selbst_1217",
    grenze: "Zählt Dossiers der Autonomie-Spur; die Spur trägt noch keine Dossier-Id des Modells: gemeinsame Id erst mit einer Server-Lesung." },
]);
