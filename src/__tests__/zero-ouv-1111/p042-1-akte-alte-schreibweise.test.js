// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : la Personalakte « Bestätigungen » ne montre pas une confirmation dont la clé de `state:conf2` porte le nom à l'ancienne graphie (« <tag>_Nom Prénom » au lieu de « <tag>_nom prénom ») — à verdir par la correction dans src/modules/verwaltung/bestaetigungenAkte.js (l. 40 et l. 10 : normaliser la carte avant de la lire)
// ============================================================
//  PARCOURS 042 (Verwaltung · Leistungsnachweise et heures) — 11.11.2026.
//
//  VU À L'ÉCRAN (build local, monde de banc, profil Verwaltung, 1366×768 et
//  390×844) : Personal › Bestätigungen › Mitarbeiter « Dorian … » (monde de
//  démo). `state:conf2` porte une confirmation PAR PROCURATION (WhatsApp,
//  « Disponent Bank ») sous la clé `09.11-15.11.26_Dorian Hellmann`. L'onglet
//  dit « Stellvertretend bestätigt 0 » et « Keine erfasste Bestätigung für
//  diesen Mitarbeiter » — alors que le Wochenboard et la paie (App.jsx
//  conf2Geladen → schluesselKarteNormalisieren) la connaissent. Même clé en
//  minuscules : la ligne paraît (« 🖊 Disponent Bank · in Vertretung »).
//
//  CAUSE : `BestaetigungenTab` lit `state:conf2` BRUT (sGet) et
//  `bestaetigungenVon` compare le suffixe BRUT de la clé à
//  `namensSchluessel(name)` (l. 56). Depuis R3.4 (27.10.2026) l'App ne
//  réécrit plus les clés anciennes : elles restent dans le magasin.
//  Le commentaire d'en-tête promet pourtant « deux orthographes d'un même
//  homme sont le même homme » (n°321).
// ============================================================
import { describe, it, expect } from "vitest";
import { bestaetigungenVon } from "../../modules/verwaltung/bestaetigungenAkte.js";
import { NAME, woche, montag, schichtKey, vertretung } from "./p042-welt.js";

describe("Parcours 042 · ① la Personalakte lit une clé de conf2 à l'ancienne graphie", () => {
  it("clé « <tag>_Nom Brut » : la procuration paraît, vérifiée contre le plan", () => {
    const w = woche();
    const sk = schichtKey(montag(w));
    const conf2 = { [`${w.tag}_${NAME}`]: { ts: "2026-11-09T06:00:00.000Z", schichten: { [sk]: vertretung() } } };
    const zeilen = bestaetigungenVon(conf2, NAME, { weeks: [w] });
    expect(zeilen.length, "la confirmation par procuration doit figurer au dossier").toBe(1);
    expect(zeilen[0].stellvertretend).toBe(true);
    expect(zeilen[0].erfasstVon).toBe("Disponent Bank");
    expect(zeilen[0].st).toBe("bestaetigt");
    expect(zeilen[0].geprueft, "le plan de la semaine est là : la version doit être vérifiée").toBe(true);
  });

  it("témoin (vert aujourd'hui) : la même entrée sous la clé normalisée paraît", () => {
    const w = woche();
    const sk = schichtKey(montag(w));
    const conf2 = { [`${w.tag}_${NAME.toLowerCase()}`]: { ts: "2026-11-09T06:00:00.000Z", schichten: { [sk]: vertretung() } } };
    const zeilen = bestaetigungenVon(conf2, NAME, { weeks: [w] });
    expect(zeilen.length).toBe(1);
    expect(zeilen[0].geprueft).toBe(true);
  });
});
