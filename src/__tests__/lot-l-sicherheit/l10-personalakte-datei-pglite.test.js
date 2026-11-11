// ============================================================
//  LOT L · 10 (11.11.2026) — les fichiers NON médicaux de la Personalakte
//  (contrat…) se lisaient par tout compte de bureau, même sans le droit de lire
//  la ligne state:personalakte qui les désigne. 20261111111900 : le fichier
//  suit la ligne — derrière l'interrupteur read_from.personalakte_datei_folgt
//  (AUS par défaut). `LOTL_OHNE=1` : sans la migration, ② est rouge.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { welt, als, KONTEN } from "./_welt.js";

const MIGRATION = "20261111111900_lot_l_personalakte_datei_folgt_der_zeile.sql";
let db;
const sieht = async (wer, key) => (await als(db, wer, () => db.query("select count(*)::int n from public.app_state where key = $1", [key]))).rows[0].n === 1;
const schalter = (an) => db.query(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"personalakte_datei_folgt": "ein"}') on conflict (key) do update set value = public.app_config.value || excluded.value`
  : "update public.app_config set value = value - 'personalakte_datei_folgt' where key = 'read_from'");
const setzen = (key, wert) => db.query("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(wert)]);

beforeAll(async () => {
  db = await welt([MIGRATION]);
  await setzen("state:verwaltung", {
    dokumentTypen: [{ id: "t-vertrag", name: "Arbeitsvertrag", kategorie: "vertrag" }, { id: "t-g25", name: "G25", kategorie: "medizinisch" }],
    maDokumente: [{ id: "dok-ben-vertrag", mitarbeiterId: "ben-b", typId: "t-vertrag" }, { id: "dok-ben-g25", mitarbeiterId: "ben-b", typId: "t-g25" }],
  });
  await setzen("state:personalakte", { dokumente: { "dok-ben-vertrag": { dateiId: "pa-vertrag-ben" }, "dok-ben-g25": { dateiId: "pa-g25-ben" } } });
  await setzen("file:pa-vertrag-ben", { name: "vertrag.pdf", type: "application/pdf", data: "data:application/pdf;base64,AAAA" });
  await setzen("file:pa-g25-ben", { name: "g25.pdf", type: "application/pdf", data: "data:application/pdf;base64,BBBB" });
  await setzen("file:plan-skizze", { name: "skizze.pdf", type: "application/pdf", data: "data:application/pdf;base64,CCCC" });
  // un compte qui porte le droit du dossier : Probe devient Verwaltung
  await db.query("update public.profiles set drole = 'verwaltung', droles = '{verwaltung}' where id = $1", [KONTEN.probe.sub]);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("lot L 10 · le fichier de la Personalakte suit la ligne qui le désigne", () => {
  it("le décor : Eva et Tom ne lisent pas la ligne state:personalakte ; Probe (Verwaltung) la lit", async () => {
    expect(await sieht("eva", "state:personalakte")).toBe(false);
    expect(await sieht("tom", "state:personalakte")).toBe(false);
    expect(await sieht("probe", "state:personalakte")).toBe(true);
  });

  it("① interrupteur AUS (défaut) : rien ne change — Eva lit encore le contrat de Ben", async () => {
    expect(await sieht("eva", "file:pa-vertrag-ben")).toBe(true);
  });

  it("② EIN : qui ne lit pas la ligne ne lit plus le contrat", async () => {
    await schalter(true);
    expect(await sieht("eva", "file:pa-vertrag-ben")).toBe(false);
    expect(await sieht("tom", "file:pa-vertrag-ben")).toBe(false);
  });

  it("③ EIN : rien ne se retire — qui lit la ligne lit le contrat ; un fichier hors Personalakte reste lisible ; la pièce médicale reste jugée comme avant", async () => {
    expect(await sieht("probe", "file:pa-vertrag-ben")).toBe(true);
    expect(await sieht("eva", "file:plan-skizze")).toBe(true);
    const med = { eva: await sieht("eva", "file:pa-g25-ben"), probe: await sieht("probe", "file:pa-g25-ben") };
    await schalter(false);
    expect({ eva: await sieht("eva", "file:pa-g25-ben"), probe: await sieht("probe", "file:pa-g25-ben") }, "le médical ne dépend pas de l'interrupteur").toEqual(med);
    expect(med.eva).toBe(false);
  });

  it("④ bascule arrière : AUS rend la lecture d'avant", async () => {
    expect(await sieht("eva", "file:pa-vertrag-ben")).toBe(true);
  });

  // RELECTURE (M1.lot-l2, 11.11.2026) : « qui lit la ligne lit le fichier » n'OUVRE rien à une session Mitarbeiter.
  it("⑤ AUS comme EIN : Ben lit SON contrat ; Anna (autre Mitarbeiter) et les comptes désactivés ne le lisent jamais", async () => {
    for (const an of [false, true]) {
      await schalter(an);
      expect(await sieht("ben", "file:pa-vertrag-ben"), "ben " + an).toBe(true);
      expect(await sieht("anna", "file:pa-vertrag-ben"), "anna " + an).toBe(false);
      expect(await sieht("cem", "file:pa-vertrag-ben"), "cem (Mitarbeiter désactivé) " + an).toBe(false);
      expect(await sieht("alt", "file:pa-vertrag-ben"), "alt (bureau désactivé) " + an).toBe(false);
    }
    await schalter(false);
  });
});
