// ============================================================
//  BA-05 · VT2609 AB-11 (part FG) — « MES SIGNALEMENTS » FAHRGEMEINSCHAFT.
//
//  Le MA signale un problème de covoiturage (`fgProblemRepository.melden`,
//  `von` = son nom) puis ne le relisait jamais. Le SERVEUR le lui rend déjà :
//  la part « ma » de state:fahrgemeinschaft_probleme (projecteur `fg_probleme`,
//  20261029180700) ne sert que les cas dont il est l'auteur — prouvé par
//  `__tests__/ba05-fg-probleme-eigene-pglite.test.js`. Il manquait la lecture.
//  LIMITE CONNUE (celle du projecteur) : le cas se reconnaît au NOM, deux
//  homonymes se voient. Lecture seule. L'affichage est dans App.jsx (A.u-app3) :
//  `meineFgMeldungen(await fgProblemRepository.liste(), { maName })`.
// ============================================================
import { clean, gleicherName } from "../../lib/format.js";

const ART = Object.freeze({ fahrer_ausgefallen: "Fahrer ausgefallen", fahrzeug_problem: "Fahrzeug-Problem",
  passagier_offen: "Passagier ohne Lösung", adresse_pruefen: "Adresse prüfen", sonstiges: "Sonstiges" });

/** Les cas signalés par ce MA, le plus récent d'abord : [{ id, ts, art, text, status }]. */
export function meineFgMeldungen(probleme = [], { maName = "" } = {}) {
  if (!clean(maName)) return [];
  return (probleme || [])
    .filter((p) => p && clean(p.von) && gleicherName(p.von, maName))
    .map((p) => ({ id: p.id, ts: p.ts || null, art: ART[p.typ] || clean(p.typ) || "Sonstiges", text: clean(p.text),
      status: p.status === "offen" ? "offen" : "geklärt" }))
    .sort((a, b) => String(b.ts || "").localeCompare(String(a.ts || "")));
}
