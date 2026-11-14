// ============================================================
//  PR-verw-c-05 (M2.p-verw-c, 11.11.2026) — ROUGE VOULU. Prio haute : argent compté deux fois.
//  Unterkunft › Verträge & Zahlungen : deux postes encaissent le MÊME loyer.
//
//  ① A et B voient l'échéance 2026-11 « offen 900 € ».
//  ② A « Zahlung erfassen » 900 € → Ist 900.   ③ B, écran pas encore rafraîchi, fait de même.
//  Obtenu : Soll 900, Ist 1800, deux « ✓ ». Attendu : la 2e saisie est refusée (« bereits bezahlt —
//  bitte neu laden ») ou l'Ist ne dépasse pas le Soll sans confirmation.
//
//  Cause : src/modules/unterkunft/repository.js:1750-1756 — la seule garde est la clef d'envoi du POSTE
//  (`zahlRufe`), puis `betragIst: (+z.betragIst || 0) + +betrag` : un cumul sans base attendue.
//  Écran : src/modules/unterkunft/components/UnterkunftVertraege.jsx:162 (`erfassen(z.id, { betrag: +betrag }, akteur)`, sans clef).
//  À verdir : l'écran envoie l'Ist qu'il AFFICHAIT (`erwartetIst`) ; la porte refuse si `z.betragIst !== erwartetIst`
//  (même idiome que `erwartetMaId` de fuhrpark.zuordnen), message « Zahlung wurde inzwischen erfasst — bitte neu laden ».
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { unterkunftRepository, unterkunftZahlungRepository } from "../../modules/unterkunft/repository.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });

describe("PR-verw-c-05 · le même loyer encaissé par deux postes", () => {
  it("la 2e saisie de 900 € sur une échéance déjà payée ne porte pas l'Ist à 1800", async () => {
    const u = await unterkunftRepository.anlegen({ name: "Haus Nord", adresse: "Bahnhofstr. 1, 30159 Hannover", plaetze: 4, kostenMonat: 900, baustelle: "BS-Nord" }, "U");
    const z = await unterkunftZahlungRepository.planen({ unterkunftId: u.id, monat: "2026-11", faelligAm: "2026-11-01", betragSoll: 900 }, "U");
    await unterkunftZahlungRepository.erfassen(z.id, { betrag: 900, clientRequestId: "poste-A" }, "A");          // ②
    let r = null; try { r = await unterkunftZahlungRepository.erfassen(z.id, { betrag: 900, clientRequestId: "poste-B" }, "B"); } catch { /* un refus est vert */ }
    const ist = (await unterkunftZahlungRepository.liste()).find((x) => x.id === z.id).betragIst;
    expect({ soll: 900, ist, zweiteAngenommen: !!r }, "mesuré aujourd'hui : ist 1800").toMatchObject({ ist: 900 });
  });
});
