// mod-statistik 5 (11.11.2026) — UN DOUBLE TAP SUR « → In Prüfung » N'ÉCRIT QU'UN PAS.
// Le Cockpit appelle `statusSetzen` sans `clientRequestId` (befehle.metier.js) : deux taps posaient deux fois le
// même statut dans le Verlauf de la décision et deux lignes au journal. Un pas vers le statut déjà tenu, sans
// note, ne change rien. Monde inventé.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { entscheidungRepository } from "../../modules/statistik/entscheidungen.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import { verlaufListe } from "../../lib/verlauf.js";

beforeEach(() => { setDemo(true); setGlobalDemo(false); Object.keys(MEM).forEach((k) => delete MEM[k]); _resetDemo(); });
const VORSCHLAG = { baustelle: "BAU-MS5", problem: "4 Fahrzeuge für 7 Mitarbeiter", massnahme: "2 Fahrgemeinschaften",
  verantwortlich: "Einsatzleitung", bereich: "kraftstoff", potenzialKosten: 1150, frist: "2026-12-01" };
const journal = async () => (await verlaufListe()).filter((x) => x.aktion === "entscheidung_status").length;

describe("mod-statistik 5 · statusSetzen", () => {
  it("deux taps « In Prüfung » : un seul pas dans la chronique, une seule ligne au journal", async () => {
    const e = await entscheidungRepository.vorschlagen(VORSCHLAG, "St");
    await entscheidungRepository.statusSetzen(e.id, "In Prüfung", "GF");
    const zwei = await entscheidungRepository.statusSetzen(e.id, "In Prüfung", "GF");
    expect(zwei.verlauf.map((x) => x.status)).toEqual(["Vorgeschlagen", "In Prüfung"]);   // ROUGE avant : trois pas
    expect(await journal()).toBe(1);
  });
  it("le même statut AVEC une note reste un pas (la note s'écrit)", async () => {
    const e = await entscheidungRepository.vorschlagen(VORSCHLAG, "St");
    await entscheidungRepository.statusSetzen(e.id, "In Prüfung", "GF");
    const mit = await entscheidungRepository.statusSetzen(e.id, "In Prüfung", "GF", "Angebot liegt vor");
    expect(mit.verlauf).toHaveLength(3);
    expect(mit.verlauf[2].notiz).toBe("Angebot liegt vor");
  });
  it("le pas suivant passe comme avant", async () => {
    const e = await entscheidungRepository.vorschlagen(VORSCHLAG, "St");
    await entscheidungRepository.statusSetzen(e.id, "In Prüfung", "GF");
    const w = await entscheidungRepository.statusSetzen(e.id, "Entschieden", "GF");
    expect(w.status).toBe("Entschieden");
  });
});
