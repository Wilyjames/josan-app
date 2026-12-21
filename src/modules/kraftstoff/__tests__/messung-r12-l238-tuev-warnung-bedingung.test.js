// 03.09.2026 (soir), MESUREUR (sonnet) — BANC EN MACHINE POUR LA PART R12
// "l238-kraftstoff-anfrage-tuev-abgelaufen-am-schirm-nachzuspielen" (K-1586).
//
// CE QUE CE BANC REPRODUIT : la PROMESSE que KraftstoffAnfrage.jsx fait à
// l'étape ④ (l.522) et à l'étape ⑤ (l.594-596) — « tuevInfo(f.tuevBis) &&
// tuevInfo(f.tuevBis).stufe === "abgelaufen" » — pour un véhicule dont le
// TÜV est expiré (le sol P-R12-FLOTTE en production, laissé exprès par
// K-0082). Les deux lignes de la source sont lues ici verbatim (comme
// n408-n418 le fait pour repository.js) pour prouver qu'elles portent
// TOUJOURS la même condition, littéralement — puis la condition est
// EXÉCUTÉE en machine avec un tuevBis expiré pour prouver qu'elle vaut vrai.
//
// CE QUI RESTE HORS DE PORTÉE DE CE BANC, et que K-1586 nomme : LIRE
// l'avertissement effectivement rendu À L'ÉCRAN (le texte apparaît-il
// vraiment dans le DOM, au bon endroit, pour l'homme qui clique) — un banc
// n'est pas un navigateur (K-1592 le dit ailleurs, ça vaut ici aussi). Ce
// banc ne ferme donc PAS K-1586.
//
// ============================================================
//  RESSERRÉ LE 05.09.2026 — DÉCISION n°11 DE PROPRIETAIRE (ENTSCHEIDUNGEN-26) :
//  « Kraftstoff-Anfrage sur véhicule sans TÜV (S44/S50) → REFUSER la demande
//  à la porte, avec motif. »
//
//  CE BANC ÉPINGLAIT L'AVERTISSEMENT, ET L'AVERTISSEMENT N'EXISTE PLUS. Il
//  citait verbatim `const tuevWeg = tuevInfo(f.tuevBis) && …` (étape ④) et la
//  même condition recopiée à l'étape ⑤, puis exigeait la clé « TÜV abgelaufen
//  — bitte melden » DEUX fois. C'était le bon geste tant que la règle était
//  « signaler sans refuser » (Q27, 02.09) ; Proprietaire a tranché l'inverse.
//
//  IL N'EST PAS DÉSARMÉ D'UN CRAN — il est resserré. Sa clause de fond, celle
//  qui l'a fait naître (K-1586) : « les DEUX étapes du Stepper disent LA MÊME
//  CHOSE du TÜV, littéralement, et la condition vaut vrai en machine ». Elle
//  est plus exigeante aujourd'hui : les deux étapes lisent désormais UNE SEULE
//  source (`tuevAnfrageSperre`, jamais une condition recopiée — c'est la
//  recopie qui avait laissé l'étape ⑤ muette jusqu'au 09.08), elles disent la
//  DATE, et le geste est REFUSÉ au lieu d'être signalé.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { tuevInfo, tuevAnfrageSperre, tuevAnfrageSperrText } from "../../fuhrpark/logic.js";

const JSX = readFileSync(
  new URL("../components/KraftstoffAnfrage.jsx", import.meta.url), "utf8"
);

describe("R12|l238 — la promesse TÜV du Stepper (mesurée en machine)", () => {
  it("étape ④ (choix du véhicule) juge chaque ligne par la SERRURE de la maison, plus par une condition recopiée", () => {
    expect(JSX, "n°11 : une seule source, celle du Fuhrpark")
      .toMatch(/const fSperre = tuevAnfrageSperre\(f\);/);
    expect(JSX, "et la ligne interdite n'est plus choisissable")
      .toMatch(/disabled=\{!!fSperre\}/);
    expect(JSX, "l'ancienne condition recopiée a disparu — elle ne peut plus diverger")
      .not.toMatch(/tuevInfo\(f\.tuevBis\)/);
  });

  it("étape ⑤ (récapitulatif, l'écran d'envoi) lit la MÊME serrure — le refus survit à l'engagement (09.08, puis n°11)", () => {
    expect(JSX, "la serrure est calculée UNE fois pour le véhicule choisi")
      .toMatch(/const tuevSperre = tuevAnfrageSperre\(fahrzeug\);/);
    // Le récapitulatif ET le bouton d'envoi la lisent : l'un montre, l'autre
    // refuse. C'est la clause du 09.08 (« l'avertissement survit »), durcie :
    // ce qui survit est désormais un REFUS.
    expect(JSX).toMatch(/\{tuevSperre\s*\r?\n?\s*\?\s*<b className="kf-tuev-weg">/);
    expect(JSX, "n°11 : et le bouton d'envoi devient inerte")
      .toMatch(/disabled=\{busy \|\| !!tuevSperre( \|\| vorbereitung > 0)?\}/);   // HOTFIX TANKBELEG 07.12 : + l'attente de la préparation des fichiers
    expect(JSX, "l'ancienne condition recopiée de l'étape ⑤ a disparu")
      .not.toMatch(/tuevInfo\(fahrzeug\.tuevBis\)/);
  });

  it("les deux étapes disent la DATE, pas seulement l'état (n°26c-date, S44)", () => {
    const datum = JSX.match(/Sperre\.datum/g) || [];
    expect(datum.length, "④ la ligne du véhicule ET ⑤ le récapitulatif la citent")
      .toBeGreaterThanOrEqual(2);
    const wort = JSX.match(/tt\((?:f?[Tt]uevSperre)\.wort\)/g) || [];
    expect(wort.length, "le MOT passe par tt(), aux deux étapes").toBeGreaterThanOrEqual(2);
  });

  it("EXÉCUTION — le refus que l'homme lit : « P-FZ-HAN-JS-207 · TÜV abgelaufen seit 31.08.2026 »", () => {
    // Le sol exact de S44 : le fourgon dont le TÜV est tombé le 31.08, jugé
    // au matin du 07.09 (le scan de 05:50). Rien n'est figé : la date vient
    // de la fiche, le verdict de l'horloge injectée (bord ④ du scénario).
    const f207 = { id: "P-207", kennzeichen: "P-FZ-HAN-JS-207", tuevBis: "2026-08-31" };
    const sperre = tuevAnfrageSperre(f207, new Date("2026-09-07T05:50:00"));
    expect(sperre, "la porte refuse ce véhicule").toBeTruthy();
    expect(tuevAnfrageSperrText(sperre))
      .toBe("P-FZ-HAN-JS-207 · TÜV abgelaufen seit 31.08.2026 — Kraftstoff-Anfrage nicht möglich");
    // Et le -412 du même scénario (TÜV 30.09) ne refuse rien.
    expect(tuevAnfrageSperre({ kennzeichen: "P-FZ-HAN-JS-412", tuevBis: "2026-09-30" },
      new Date("2026-09-07T05:53:00"))).toBeNull();
  });

  it("EXÉCUTION : un véhicule au TÜV expiré (comme P-R12-FLOTTE) déclenche la condition", () => {
    const hier = new Date("2026-09-03T00:00:00Z");
    const tuevBisExpire = "2026-06-15"; // dans le passé par rapport à `hier`
    const f = { id: "P-R12-FLOTTE", kennzeichen: "TEST-FLOTTE", tuevBis: tuevBisExpire };
    const tuevWeg = tuevInfo(f.tuevBis, hier) && tuevInfo(f.tuevBis, hier).stufe === "abgelaufen";
    expect(tuevWeg).toBe(true);
  });

  it("CONTRE-ÉPREUVE : un véhicule au TÜV valide ne déclenche PAS la condition", () => {
    const hier = new Date("2026-09-03T00:00:00Z");
    const f = { id: "AUTRE", kennzeichen: "OK-1234", tuevBis: "2029-12-31" };
    const tuevWeg = tuevInfo(f.tuevBis, hier) && tuevInfo(f.tuevBis, hier).stufe === "abgelaufen";
    expect(tuevWeg).toBe(false);
  });
});
