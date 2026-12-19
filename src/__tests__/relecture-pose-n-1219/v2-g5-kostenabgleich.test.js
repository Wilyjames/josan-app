// ============================================================
//  C2-RELECTURE-POSE-N (F49) — candidat V2 G5 (348a317bf7, livré avec cdd5c01c9b) : src/modules/v2/anschluss/vertragEcht.js
//  kostenAbgleich(s, posten).
//  BUG : le total vient de resilienz/kosten.js summe, qui lit chaque montant par betragLesen = Number(p.betrag) (un montant
//  écrit « 70 » est accepté) ; le détail de kostenAbgleich ne garde que Number.isFinite(p.betrag) SANS conversion (« 70 »
//  compte 0). Pour les MÊMES postes, que summe déclare complets, le contrôle d'intégrité dit « Summe weicht … ab » : une fausse
//  alerte sur une somme juste. (Latent : le seul appelant d'aujourd'hui, ansicht/vergleich.js, passe des nombres.)
//  CORRIGÉ (fenêtre DOSSIER, 18.12) : `it` vert sur le fichier de l'arbre ; + une vraie différence reste « weicht ab ».
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";

const IT = it;   // CORRIGÉ dans vertragEcht.js (fenêtre DOSSIER, 18.12) : it.fails → it ; le banc lit les fichiers de L'ARBRE
let V, K;
beforeAll(async () => {
  V = await import("../../modules/v2/anschluss/vertragEcht.js");
  K = await import("../../modules/v2/resilienz/kosten.js");
}, 120_000);

const Q = { tabelle: "unterkuenfte", spalte: "kosten_monat" };

describe("V2 G5 · kostenAbgleich · même lecture des montants que summe", () => {
  it("le décor : des nombres → « stimmt »", () => {
    const posten = [{ id: "a", betrag: 70, quelle: Q }, { id: "b", betrag: 250, quelle: Q }];
    expect(V.kostenAbgleich(K.summe(posten), posten)).toEqual({ stimmt: true, text: V.ABGLEICH_TEXT.stimmt });
  });
  IT("un montant que summe accepte (« 70 ») ne doit pas faire dire « weicht ab » à une somme juste", () => {
    const posten = [{ id: "a", betrag: "70", quelle: Q }, { id: "b", betrag: 250, quelle: Q }];
    const s = K.summe(posten);
    expect([s.vollstaendig, s.bekannt]).toEqual([true, 320]);
    expect(V.kostenAbgleich(s, posten).stimmt).toBe(true);   // candidat : false (détail 250 ≠ 320)
  });
  it("une vraie différence reste « weicht ab » ; une somme incomplète reste « offen »", () => {
    const posten = [{ id: "a", betrag: "70", quelle: Q }, { id: "b", betrag: 250, quelle: Q }];
    expect(V.kostenAbgleich({ ...K.summe(posten), bekannt: 400 }, posten)).toEqual({ stimmt: false, text: V.ABGLEICH_TEXT.weicht });
    const teil = [{ id: "a", betrag: 70, quelle: Q }, { id: "b", quelle: Q }];
    expect(V.kostenAbgleich(K.summe(teil), teil).stimmt).toBe(null);
  });
});
