// ============================================================
//  MOD-NOTATION 1111 · ④ — LE MÊME VERDICT, TAPÉ DEUX FOIS, S'ÉCRIVAIT DEUX
//  FOIS.
//
//  Le bouton « Verschulden festgestellt » n'est pas verrouillé pendant
//  l'écriture : le second tap retirait le malus, en reposait un NEUF (autre
//  id, autre date) et écrivait une seconde ligne « verschuldet →
//  verschuldet » au Verlauf. La règle de la maison (D1, 17.10 : « le même
//  statut reposé n'est pas une décision ») tenait déjà `stellungnahmeStatus`
//  et `ereignisEntscheiden` ; pas cette porte.
//  Monde inventé, magasin en mémoire.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const meldungen = new Map();
const journal = [];
vi.mock("../../notifications/repository.js", () => ({
  notificationsRepository: {
    async sende(m) { meldungen.set(m.id, m); journal.push(["sende", m.id]); return m; },
    async zurueckziehen(id) { meldungen.delete(id); journal.push(["zurueck", id]); return { id }; },
  },
}));

const { MEM, setDemo } = await import("../../../lib/storage.js");
const { setVerlaufAkteur, verlaufListe } = await import("../../../lib/verlauf.js");
const { notationRepository } = await import("../repository.js");

const ISSUE = (st, ma) => "stellungnahme-entschieden:" + st + ":" + ma;
const affaire = () => notationRepository.stellungnahmeSpeichern({
  baustelle: "Gleis 4", betreff: "Vorfall", verursacher: ["m1", "m2"], erstelltVon: "einsatzleiter" });
const entscheiden = (id, ma, entscheidung, begruendung) => notationRepository.schuldEntscheiden({
  id, mitarbeiterId: ma, entscheidung, begruendung, entschiedenVon: "einsatzleiter" });
const spuren = async () => (await verlaufListe("notation"))
  .filter((e) => e.aktion === "schuldfrage_entschieden");
const malus = async (ma) => (await notationRepository.uebersicht()).bewertungEreignisse
  .filter((e) => e.mitarbeiterId === ma && e.quelle === "stellungnahme");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Banc", rolle: "Administrator" });
  meldungen.clear(); journal.length = 0;
});

describe("mod-notation 1111 ④ · le même verdict tapé deux fois n'est qu'UNE décision", () => {
  it("« verschuldet » deux fois : un malus (le même), une ligne de Verlauf, une cloche", async () => {
    const s = await affaire();
    await entscheiden(s.id, "m1", "verschuldet", "Kein Anruf");
    const [erster] = await malus("m1");
    const sonneries = journal.filter(([was, id]) => was === "sende" && id === ISSUE(s.id, "m1")).length;
    await entscheiden(s.id, "m1", "verschuldet", "Kein Anruf");
    const nach = await malus("m1");
    expect(nach).toHaveLength(1);
    expect(nach[0].id, "le point n'est pas retiré puis reposé").toBe(erster.id);
    expect(nach[0].createdAt).toBe(erster.createdAt);
    expect(await spuren(), "pas de ligne « verschuldet → verschuldet »").toHaveLength(1);
    expect(journal.filter(([was, id]) => was === "sende" && id === ISSUE(s.id, "m1")).length,
      "pas de seconde cloche").toBe(sonneries);
  });

  it("« kein Verschulden » deux fois : une ligne", async () => {
    const s = await affaire();
    await entscheiden(s.id, "m1", "kein_verschulden", "");
    await entscheiden(s.id, "m1", "kein_verschulden", "");
    expect(await spuren()).toHaveLength(1);
  });

  it("le même verdict avec un AUTRE motif reste une décision (le motif se corrige)", async () => {
    const s = await affaire();
    await entscheiden(s.id, "m1", "verschuldet", "Kein Anruf");
    await entscheiden(s.id, "m1", "verschuldet", "Kein Anruf, trotz Bereitschaft");
    expect(await spuren()).toHaveLength(2);
    const [m] = await malus("m1");
    expect(m.notiz).toContain("trotz Bereitschaft");
    const { stellungnahmen } = await notationRepository.uebersicht();
    expect(stellungnahmen[0].schuldfrage.m1.begruendung).toBe("Kein Anruf, trotz Bereitschaft");
  });

  it("un verdict dont le malus a disparu se REPOSE (la contradiction se répare par le même geste)", async () => {
    const s = await affaire();
    await entscheiden(s.id, "m1", "verschuldet", "Kein Anruf");
    const [m] = await malus("m1");
    await notationRepository.bewertungLoeschen({ bewertungId: m.id, grund: "Versehen", akteur: "Banc", drole: "chefin" });
    expect(await malus("m1")).toHaveLength(0);
    await entscheiden(s.id, "m1", "verschuldet", "Kein Anruf");
    expect(await malus("m1"), "étiquette et note s'accordent de nouveau").toHaveLength(1);
  });
});
