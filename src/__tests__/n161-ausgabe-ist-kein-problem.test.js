// ============================================================
//  15.08 · DÉFAUT n°161 — « AUSGABE » N'EST PAS « PROBLÈME ».
//
//  TEST 7, clause 5, que le spec nomme mot pour mot : « les traductions ont
//  un SENS — chasse les contresens automatiques (« Ausgabe » n'est pas
//  « problème ») ». Mesuré dans les dictionnaires, puis à l'écran :
//
//    « Ausgabe stornieren »  → « Annuler le problème » · « Cancel issue »
//                              « Sorunu iptal et » · « Anuluj problem »
//                              « Anulează problema »
//    « Ausgabe geplant »     → « Édition prévue » · « Sürüm planlandı »
//    « Ausgabe in Prüfung »  → « Édition en cours de révision »
//    « Ausgabe storniert »   → « Sayı iptal edildi » (le NOMBRE annulé)
//                              « Emisiune anulată » (l'ÉMISSION annulée)
//    « Zustand bei Ausgabe » → « Państwo, o którym mowa » et « söz konusu
//                              devlet » — l'ÉTAT au sens de PAYS.
//
//  Le bouton qui annule une sortie de matériel proposait d'« annuler le
//  problème » ; le champ qui demande l'état du matériel à la remise
//  demandait, en polonais, de quel PAYS il s'agissait.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit : la machine a choisi
//  un sens et personne n'a relu sa sortie DANS SON CONTEXTE MÉTIER.
//
//  RÉFÉRENCE : le sens allemand du domaine Material (une Ausgabe est une
//  SORTIE de matériel vers quelqu'un) et le vocabulaire que l'app emploie
//  déjà correctement — jamais la table recopiée.
// ============================================================
import { describe, it, expect } from "vitest";
import { ttFor, LANGS } from "../i18n.js";

const SPRACHEN = ["fr", "en", "tr", "pl", "ro"];
/** Les 13 clés du domaine Material qui parlaient d'autre chose. */
const SCHLUESSEL = [
  "Ausgabe", "Ausgabe erfasst", "Ausgabe fehlgeschlagen", "Ausgabe geplant",
  "Ausgabe in Prüfung", "Ausgabe stornieren", "Ausgabe stornieren?", "Ausgabe storniert",
  "Ausgabe stornieren — Menge kehrt ins Lager zurück, die Buchung bleibt dokumentiert",
  "Ausgabe storniert — Material zurück im Lager", "Ausgabe verbindlich buchen",
  "Ausgabe-Prozess öffnen", "Zustand bei Ausgabe",
];
/** Les sens que le mot allemand N'A PAS ici : incident, édition, version,
 *  sortie-de-données, porte de sortie, et l'État-nation. */
const FALSCHER_SINN =
  /probl[eè]m|problem|sorun|issue|[ée]dition|edition|sürüm|wydanie w[ye]|ediți|emisiune|output|dane wyjści|wyjście nie|çıktı|sayı|devlet|państwo|statul în cauză|état en cause/i;

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : le dictionnaire, par sa surface exportée (ttFor).
// ------------------------------------------------------------
describe("n°161 · UNIT — le mot dit ce qu'il désigne", () => {
  it("① aucune des 13 clés ne parle plus d'incident, d'édition, de version ou d'un pays", () => {
    const fautes = [];
    for (const lang of SPRACHEN)
      for (const k of SCHLUESSEL) {
        const v = ttFor(lang, k);
        if (FALSCHER_SINN.test(v)) fautes.push(`${lang} · ${k} → « ${v} »`);
      }
    expect(fautes, fautes.join("\n")).toEqual([]);
  });

  
  
  
  
  });

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : le vrai traducteur de l'app et les vrais écrans.
// ------------------------------------------------------------
import { readFileSync } from "node:fs";
const NETT = (p) => readFileSync(new URL(p, import.meta.url), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const MAT_VIEW = NETT("../modules/material/components/MaterialMaBereich.jsx");
const I18N_SRC = NETT("../i18n.js");

