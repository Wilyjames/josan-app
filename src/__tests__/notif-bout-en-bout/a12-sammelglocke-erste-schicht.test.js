// AUDIT-NOTIFICATIONS · A12 — « Plan senden » plie toutes les Schichten d'un
// homme en UNE cloche (planStille.js:63-69 `zuweisungAvise`) dont le `ziel`
// est la PREMIÈRE Schicht seulement. Répondre à cette Schicht (dans la cloche
// ou au plan) retire la cloche (schichtenGlockenErledigen) : les autres
// Schichten restent « offen » — nom rouge, heures non comptées (Wortlaut 167)
// — sans plus aucune cloche pour les rappeler. ROUGE attendu sur a1f95e4a4.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import { zuweisungAvise } from "../../modules/einsatzsteuerung/planStille.js";
import { bestaetigungRepository } from "../../modules/bestaetigung/repository.js";
import { setBestaetigungsTor } from "../../lib/woche.js";

const TAG = "09.11-15.11.26";
const E = [0, 1, 2].map((t) => ({ id: `${TAG}_0_${t}_0`, name: "P-AUD Anna", maId: "p-aud-anna", block: 0, tag: t,
  baustelle: "P-AUD-B1", weekTag: TAG }));

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); setBestaetigungsTor(null);
  setVerlaufAkteur({ name: "P-AUD Einsatzleiter", rolle: "Einsatzleitung", drole: "einsatzleiter" }); });
afterEach(() => { setDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; });

describe("A12 · une cloche pour trois Schichten ne se solde pas sur la première", () => {
  it("après la réponse à la Schicht 1, les Schichten 2 et 3 (encore offen) gardent une cloche", async () => {
    const avise = zuweisungAvise(E, { wi: 0 });
    expect(avise.length, "une cloche par homme (voulu)").toBe(1);
    await notificationsRepository.sendeAlle(avise);
    const vorher = (await notificationsRepository.meldungenVomTyp(["schicht_zuweisung"]))
      .filter((n) => n.an === "ma:p-aud-anna" && !n.zurueckgezogen_am).length;
    expect(vorher, "témoin : la cloche est posée").toBe(1);
    setVerlaufAkteur({ name: "P-AUD Anna", rolle: "mitarbeiter", drole: "mitarbeiter", maId: "p-aud-anna" });
    // le geste exact de la cloche MA (App.jsx:19882-19886) sur la Schicht que porte le ziel
    const z = avise[0].ziel;
    await bestaetigungRepository.antwort({ tag: TAG, name: "P-AUD Anna", maId: "p-aud-anna", schichtKey: `b${z.block}:t${z.tag}:0`,
      status: "bestaetigt", baustelle: "P-AUD-B1", quelle: "app", ziel: { weekTag: TAG, bi: z.block, tag: z.tag } }).catch(() => {});
    const nachher = (await notificationsRepository.meldungenVomTyp(["schicht_zuweisung"]))
      .filter((n) => n.an === "ma:p-aud-anna" && !n.zurueckgezogen_am).length;
    expect({ zielTraegt: [z.block, z.tag], offeneSchichten: 2, glockenUebrig: nachher })
      .toMatchObject({ glockenUebrig: 1 });
  });
});
