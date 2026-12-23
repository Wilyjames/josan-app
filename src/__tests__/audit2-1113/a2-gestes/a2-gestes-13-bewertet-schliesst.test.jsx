// AUDIT2-1113 · A2-gestes-13 — décision du propriétaire (13.11 05:00Z, choix a), sous interrupteur AUS
// `notation:bewertet_schliesst` : une fois la faute jugée, la carte du MA dit « bewertet » et le champ se ferme.
import { it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
vi.mock("../../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sende(m) { return m; }, async zurueckziehen(id) { return { id }; } },
}));
const liste = { v: [] };
vi.mock("../../../modules/notation/hooks.js", () => ({
  useMeineStellungnahmen: () => ({ laedt: false, liste: liste.v, offen: liste.v.filter((s) => s.status === "offen" && !s.beantwortet && s.bewertet !== true), antworten: async () => true }),
}));
const { MEM, setDemo } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { _readFromFuerBank } = await import("../../../data/backendFlag.js");
const { notationRepository, BEWERTET_SCHLIESST_SCHALTER } = await import("../../../modules/notation/repository.js");
const { default: MaStellungnahme } = await import("../../../modules/notation/components/MaStellungnahme.jsx");

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); liste.v = [];
  setVerlaufAkteur({ name: "EL", rolle: "einsatzleiter", drole: "einsatzleiter" }); });
afterEach(() => _readFromFuerBank(null));

const gejugt = async () => {
  const s = await notationRepository.stellungnahmeSpeichern({ baustelle: "B", betreff: "X", verursacher: ["m1"], erstelltVon: "einsatzleiter" });
  await notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: "m1", entscheidung: "kein_verschulden", begruendung: "geklärt", entschiedenVon: "gf" });
  return notationRepository.meineStellungnahmen("m1");
};

it("AUS : la lecture étroite est celle d'aujourd'hui (pas de champ `bewertet`), la carte réclame encore", async () => {
  const m = await gejugt();
  expect("bewertet" in m[0]).toBe(false);
  liste.v = m;
  const html = renderToStaticMarkup(<MaStellungnahme me={{ id: "m1" }} />);
  expect(html).toContain("Antwort steht aus");
  expect(html).toContain("<textarea");
});
it("EIN : jugé → « bewertet », plus de champ, plus compté comme attendu", async () => {
  _readFromFuerBank({ [BEWERTET_SCHLIESST_SCHALTER]: "an" });
  const m = await gejugt();
  expect(m[0].bewertet).toBe(true);
  expect(JSON.stringify(m[0])).not.toMatch(/delta|malus/);
  liste.v = m;
  const html = renderToStaticMarkup(<MaStellungnahme me={{ id: "m1" }} />);
  expect(html).toContain("bewertet");
  expect(html).not.toContain("Antwort steht aus");
  expect(html).not.toContain("<textarea");
  expect(html).toContain("Deine Stellungnahme"); expect(html).not.toContain("Stellungnahme erbeten");   // MA-3 23.12 : plus rien à attendre — le titre ne réclame plus « erbeten (0) »
});
it("EIN : pas encore jugé → la carte réclame toujours", async () => {
  _readFromFuerBank({ [BEWERTET_SCHLIESST_SCHALTER]: "an" });
  await notationRepository.stellungnahmeSpeichern({ baustelle: "B", betreff: "Y", verursacher: ["m1"], erstelltVon: "einsatzleiter" });
  const m = await notationRepository.meineStellungnahmen("m1");
  expect(m[0].bewertet).toBe(false);
});
