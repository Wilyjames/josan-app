// ============================================================
//  16.08 · TEST 12 · DÉFAUT n°172 — LE COMPTE NE DISAIT PAS CE QUI FAISAIT
//  LE ROUGE.
//
//  Mesuré à l'écran, en production, dans le MÊME encadré de System-Health :
//
//      🔴  « Kritische Punkte vorhanden »
//          « 0 Fehler · 7 Warnungen · Speicher 7% »
//
//  Zéro erreur, sept avertissements — et pourtant rouge. Les deux lignes
//  sont vraies séparément et se contredisent ensemble.
//
//  Le rouge vient d'UNE anomalie classée KRITISCH : « Abgelaufene
//  Dokumente », comptée 1. Un certificat périmé, c'est quelqu'un qui peut
//  travailler sans qualification valide — l'app a raison de le traiter à
//  part. Mais la ligne du dessous la range parmi les « Warnungen », et le
//  lecteur ne peut savoir NI laquelle des sept a déclenché l'alarme, NI
//  qu'il y en a une d'une autre nature.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit : le `stufe` de
//  chaque carte existe, il décide de la COULEUR de l'encadré, et le COMPTE
//  affiché juste en dessous l'ignore.
//
//  RÉFÉRENCE : les chiffres RÉELS relevés à l'écran le 16.08 (1 · 0 · 1 ·
//  3 · 1 · 1), et le Wortlaut du TEST 12 — « les contrôles de cohérence et
//  leurs VERDICTS ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { anomalienKarten, anomalienGesamt, anomalienNachStufe, schlimmsteStufe, STUFE }
  from "../modules/diagnose/logic.js";

/** Les six compteurs tels qu'ils étaient à l'écran le 16.08 à 03 h 31. */
const ECHT = {
  belegeFehlen: 1,        // Fehlende Belege (Kraftstoff)
  dokAblauf: 0,           // Dokumente/Scheine laufen ab
  dokAbgelaufen: 1,       // Abgelaufene Dokumente      ← le seul KRITISCH
  lnOffen: 3,             // Leistungsnachweise offen
  schichtUnbestaetigt: 1, // Schichten nicht bestätigt
  antraegeOffen: 1,       // Anträge offen
};

describe("n°172 · UNIT — compter par niveau, pas en bloc", () => {
  it("① le défaut d'origine, REJOUÉ : le compte global dit 7 et tait le critique", () => {
    const karten = anomalienKarten(ECHT);
    expect(anomalienGesamt(karten), "c'est bien le 7 affiché à l'écran").toBe(7);
    // et pourtant l'encadré était rouge :
    expect(schlimmsteStufe(karten.map((k) => k.stufe)),
      "sans quoi ce banc ne mesurerait rien").toBe(STUFE.KRITISCH);
  });

  it("② le compte d'aujourd'hui sépare le critique de l'avertissement", () => {
    const s = anomalienNachStufe(anomalienKarten(ECHT));
    expect(s).toEqual({ kritisch: 1, warn: 6, gesamt: 7 });
  });

  it("③ et la somme des deux reste le total — on ne perd ni n'invente rien", () => {
    for (const essai of [ECHT, { ...ECHT, dokAbgelaufen: 4 }, { ...ECHT, lnOffen: 0 }, {}]) {
      const karten = anomalienKarten(essai);
      const s = anomalienNachStufe(karten);
      expect(s.kritisch + s.warn).toBe(s.gesamt);
      expect(s.gesamt).toBe(anomalienGesamt(karten));
    }
  });

  it("④ une carte à zéro ne compte nulle part — même la carte critique", () => {
    const s = anomalienNachStufe(anomalienKarten({ ...ECHT, dokAbgelaufen: 0 }));
    expect(s).toEqual({ kritisch: 0, warn: 6, gesamt: 6 });
  });

  it("⑤ rien du tout : trois zéros, et aucun verdict inventé", () => {
    expect(anomalienNachStufe(anomalienKarten({}))).toEqual({ kritisch: 0, warn: 0, gesamt: 0 });
    expect(anomalienNachStufe([])).toEqual({ kritisch: 0, warn: 0, gesamt: 0 });
    expect(anomalienNachStufe()).toEqual({ kritisch: 0, warn: 0, gesamt: 0 });
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : les cartes, la couleur et la phrase.
//  Sens 1 (cartes -> couleur) : c'est le pire niveau des cartes qui allume
//    l'encadré ; Sens 2 (cartes -> phrase) : la phrase doit nommer ce même
//    niveau. L'INVARIANT est qu'ils ne peuvent plus se contredire.
// ------------------------------------------------------------
const VIEW = readFileSync(new URL("../modules/diagnose/components/DiagnoseView.jsx", import.meta.url), "utf8")
  .replace(/^\s*\/\/.*$/gm, "");

describe("n°172 · KETTE — le rouge et sa phrase disent la même chose", () => {
  it("⑥ dès que l'encadré est rouge, le compte annonce au moins un critique", () => {
    const faelle = [ECHT, { dokAbgelaufen: 1 }, { dokAbgelaufen: 9, lnOffen: 2 },
      { belegeFehlen: 5 }, {}];
    for (const f of faelle) {
      const karten = anomalienKarten(f);
      const rot = schlimmsteStufe(karten.map((k) => k.stufe)) === STUFE.KRITISCH;
      const s = anomalienNachStufe(karten);
      expect(rot, `contradiction sur ${JSON.stringify(f)}`).toBe(s.kritisch > 0);
    }
  });

  it("⑦ et quand rien n'est critique, la phrase ne parle que d'avertissements", () => {
    const karten = anomalienKarten({ belegeFehlen: 2, lnOffen: 1 });
    expect(schlimmsteStufe(karten.map((k) => k.stufe))).toBe(STUFE.WARN);
    expect(anomalienNachStufe(karten).kritisch).toBe(0);
  });

  it("⑧ l'écran affiche bien cette part critique, et la met en avant", () => {
    expect(VIEW).toMatch(/anomalienNachStufe\(anomalien\)/);
    expect(VIEW, "la part critique doit apparaître dans la ligne du verdict")
      .toMatch(/stufen\.kritisch > 0 &&[\s\S]{0,80}tt\("kritisch"\)/);
    expect(VIEW, "et le reste ne doit plus être annoncé comme le total")
      .toMatch(/\{stufen\.warn\} \{tt\("Warnungen"\)\}/);
  });

  it("⑨ la couleur continue de venir du pire niveau — on n'a pas déplacé la règle", () => {
    expect(VIEW).toMatch(/schlimmsteStufe\(anomalien\.map\(\(k\) => k\.stufe\)\)/);
    expect(VIEW).toMatch(/Kritische Punkte vorhanden/);
  });
});
