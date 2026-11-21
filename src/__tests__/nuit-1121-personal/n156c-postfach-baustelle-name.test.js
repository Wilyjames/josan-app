// ============================================================
//  n°156c (nuit 21.11.2026, M8.personal) — LA CLOCHE DU POSTFACH NOMME LA BAUSTELLE.
//  `postfachEingangNotif` (notifications/repository.js:2423) écrivait « Baustelle 15.02-21.02.27 · 1 · Gleisbereich · D » :
//  la semaine et le rang du Kasten, que personne ne lit comme un chantier. L'écran du Postfach connaît le nom
//  (`kasten.title`). Sous la clé NEUVE `dateien:postfach_eingang_baustelle_name` (AUS) : il le passe aux trois gestes
//  (ajout, retour du Papierkorb, déplacement → le nom du Kasten d'ARRIVÉE) et la cloche dit « Baustelle <Name> ».
//  Rien de plus n'est stocké avec la photo. Sans nom connu : le texte d'aujourd'hui. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { dateienRepository, BAUSTELLENFOTOS_KEY } from "../../modules/dateien/repository.js";
import { notificationsRepository, postfachEingangNotif, _resetDemo } from "../../modules/notifications/repository.js";

const SCHALTER = "dateien:postfach_eingang_baustelle_name";
const TAG = "15.02-21.02.27", KEY = `${TAG}|0`, KEY2 = `${TAG}|2`;
const DISPO = { art: "dispo", drole: "einsatzleiter" };
const POSTFACH_SRC = readFileSync(new URL("../../modules/dateien/components/BaustellenPostfach.jsx", import.meta.url), "utf8");
const glocken = async () => (await notificationsRepository.list(DISPO)).filter((n) => n.typ === "postfach_eingang");
const opts = (baustelle) => ({ wer: "Probe Zwei", drole: "einsatzleiter", grund: "falsch", baustelle });

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo(); });
afterEach(() => _readFromFuerBank(null));

describe("n°156c · clé « an »", () => {
  beforeEach(() => _readFromFuerBank({ [SCHALTER]: "an" }));
  it("ajout : « Baustelle Gleis Nord · Gleisbereich · Probe Eins », le ziel mène toujours au Kasten", async () => {
    await dateienRepository.fotoHinzufuegen(KEY, { fileId: "f1", name: "Gleisbereich", von: "Probe Eins", baustelle: "Gleis Nord" }, "einsatzleiter");
    const [g] = await glocken();
    expect(g.text).toBe("Baustelle Gleis Nord · Gleisbereich · Probe Eins");
    expect(g.ziel).toMatchObject({ view: "postfach", weekTag: TAG, bi: 0 });
    expect((await sGet(BAUSTELLENFOTOS_KEY, {}))[KEY][0], "rien de plus n'est stocké avec la photo").not.toHaveProperty("baustelle");
  });
  it("retour du Papierkorb et déplacement : le nom du Kasten où la photo ARRIVE", async () => {
    await dateienRepository.fotoHinzufuegen(KEY, { fileId: "f1", name: "A", von: "Probe Eins", baustelle: "Gleis Nord" }, "einsatzleiter");
    await dateienRepository.fotoLoeschen(KEY, "foto-f1", "Probe Zwei", "einsatzleiter", "doppelt");
    await dateienRepository.fotoWiederherstellen(KEY, "foto-f1", opts("Gleis Nord"));
    await dateienRepository.fotoVerschieben(KEY, KEY2, "foto-f1", opts("Brücke Süd"));
    const g = await glocken();
    expect(g.find((n) => n.id.startsWith("foto-zurueck-")).text).toMatch(/^Baustelle Gleis Nord · A · /);
    expect(g.find((n) => n.id.startsWith("foto-umzug-")).text).toMatch(/^Baustelle Brücke Süd · A · /);
  });
  it("sans nom (autre appelant, ancien écran) → le texte d'aujourd'hui, rien d'inventé", () => {
    expect(postfachEingangNotif({ baustelleKey: KEY, fileId: "f9", name: "X" }).text).toBe(`Baustelle ${TAG} · 1 · X`);
    expect(postfachEingangNotif({ baustelleKey: KEY, fileId: "f9", name: "X", baustelle: "   " }).text).toBe(`Baustelle ${TAG} · 1 · X`);
  });
  it("l'écran passe le nom du Kasten aux trois gestes (ajout, retour : kasten.title ; déplacement : ziel.title)", () => {
    expect(POSTFACH_SRC).toMatch(/fotoHinzufuegen\(kasten\.key, \{[^}]*baustelle: kasten\.title/);
    expect(POSTFACH_SRC).toMatch(/fotoWiederherstellen\(kasten\.key, f\.id,\s*\{[^}]*baustelle: kasten\.title/);
    expect(POSTFACH_SRC).toMatch(/fotoVerschieben\(kasten\.key, zielKey, f\.id,\s*\{[^}]*baustelle: ziel\.title/);
  });
});

describe("n°156c · TÉMOIN — clé ÉTEINTE : la semaine et le rang, comme aujourd'hui", () => {
  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`clé ${name} → « Baustelle ${TAG} · 1 · … » même avec un nom`, async () => {
      _readFromFuerBank(wert === undefined ? {} : { [SCHALTER]: wert });
      await dateienRepository.fotoHinzufuegen(KEY, { fileId: "f1", name: "Gleisbereich", von: "Probe Eins", baustelle: "Gleis Nord" }, "einsatzleiter");
      expect((await glocken())[0].text).toBe(`Baustelle ${TAG} · 1 · Gleisbereich · Probe Eins`);
      expect(postfachEingangNotif({ baustelleKey: KEY2, fileId: "f2", name: "B", baustelle: "Brücke Süd" }).text).toBe(`Baustelle ${TAG} · 3 · B`);
    });
});
