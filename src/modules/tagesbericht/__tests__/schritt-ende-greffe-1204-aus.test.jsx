// ============================================================
//  M40-T1G (04.12) — lot T1-greffe, clé CLIENT zwilling:schritt_ende_1204 (avec tagesbericht:netz) — ① AUS : « Meine
//  Ablauf-Schritte » d'hier à l'octet. Rendu réel (react-dom/server, sans DOM : étapes posées par `start`) sous chaque forme
//  d'AUS, avec les clés de prod ; empreinte md5 comparée à celle prise sur la base m10/a-integration-6-1204 @974bb13f1b AVANT
//  tout changement (fixture ; écrire une fois : GREFFE_CLIENT_FIXTURE_SCHREIBEN=1). Aucun appel réseau de plus sous AUS.
//  CONTRE-ÉPREUVE : clé « an » → le rendu change (le bloc « Vom Netz gestartete Schritte »). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import MeineAblaufSchritte from "../components/MeineAblaufSchritte.jsx";

const FIXTURE = path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/schritt-ende-greffe-1204-aus.json");
const md5 = (s) => createHash("md5").update(s).digest("hex");
const PROD = { "ui:entete_alle_1123": "an", "ui:entete_modell_1123": "an", "ln:struktur_1203": "an", "ui:zentrale_kopf": "an",
  "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an" };
const SCHALTER = "zwilling:schritt_ende_1204";
const ICH = { kontoId: "00000000-0000-4000-8000-0000000c1g01", name: "", drole: "verwaltung" };
const SCHRITTE = [{ aufgabe: { id: "auf-t1g-1", deadline: "2026-12-07" }, name: "Unterweisung", nr: 1, anzahl: 2, schritt: { titel: "Termin sichten" }, naechster: { name: "Einsatzleitung" } }];
const aufrufe = [];
const gesten = { meine: async () => { aufrufe.push("meine"); return { schritte: SCHRITTE }; }, weitergeben: async () => ({}) };

async function lauf(karte) {
  schalterLeserSetzen(karte === null ? null : () => karte);
  aufrufe.length = 0;
  const statisch = [renderToStaticMarkup(<MeineAblaufSchritte heute="2026-12-04" ich={ICH} gesten={gesten} start={SCHRITTE} />),
    renderToStaticMarkup(<MeineAblaufSchritte heute="2026-12-04" ich={ICH} gesten={gesten} start={[]} />)];
  return JSON.stringify({ statisch, aufrufe: [...aufrufe] });
}
afterEach(() => schalterLeserSetzen(null));

describe("T1-greffe ① AUS : Meine Ablauf-Schritte d'hier (md5 de la base 974bb13f1b)", () => {
  it("sans carte, clé absente, « aus », « AN », « true », true, vide — et sans tagesbericht:netz : l'empreinte de la base", async () => {
    if (process.env.GREFFE_CLIENT_FIXTURE_SCHREIBEN === "1") {
      fs.mkdirSync(path.dirname(FIXTURE), { recursive: true });
      fs.writeFileSync(FIXTURE, `${JSON.stringify({ basis: "974bb13f1b", md5: md5(await lauf({ ...PROD })) })}\n`);
    }
    const soll = JSON.parse(fs.readFileSync(FIXTURE, "utf8"));
    expect(soll.basis).toBe("974bb13f1b");
    const karten = [null, { ...PROD }, ...["aus", "AN", "true", true, ""].map((w) => ({ ...PROD, [SCHALTER]: w })),
      { ...PROD, "tagesbericht:netz": "aus", [SCHALTER]: "an" }];
    for (const k of karten) {
      const s = await lauf(k);
      if (k === null) { expect(md5(s).length).toBe(32); continue; }   // sans carte : tagesbericht:ablauf éteint, autre écran d'hier (rien)
      expect(md5(s), JSON.stringify(k)).toBe(soll.md5);
    }
  });
  it("contre-épreuve : clé « an » → le rendu change", async () => {
    const soll = JSON.parse(fs.readFileSync(FIXTURE, "utf8"));
    expect(md5(await lauf({ ...PROD, [SCHALTER]: "an" }))).not.toBe(soll.md5);
  });
});
