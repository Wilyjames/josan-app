// ============================================================
//  MOBIL-B (30.11.2026) · P1?-b — LES EXPORTS DE PAIE GARDENT LEURS OCTETS.
//
//  DATEV (csvDownload), Lohn (downloadText : LOHN-GRUNDLAGE, DATEV_Lohn grundlage), Excel premium
//  (erzeugePremiumExcel : Lohn, Statistik), Büro-Nachweis (bueroNachweisExcelHerunterladen) passent
//  désormais par la porte de sortie commune. Seule la LIVRAISON change ; le fichier est le même.
//
//  La preuve, en deux temps, avec des données de banc (aucune donnée de paie lue) :
//   ① au bureau, le fichier qui part (le Blob remis à `a.download`) a l'empreinte ÉPINGLÉE — mesurée
//     sur ec1f65c688 avec ces mêmes entrées : vert sur la base ET sur la pointe (rien n'a bougé) ;
//   ② au téléphone, le fichier remis à la fenêtre de partage a la MÊME empreinte, le même nom :
//     rouge sur la base (aucun partage), vert sur la pointe.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { geraet, sha256 } from "./_geraet.js";
import { csvDownload } from "../../lib/export/datev.js";
import { downloadText } from "../../lib/files.js";
import { erzeugePremiumExcel } from "../../lib/export/excel.js";
import { bueroNachweisExcelHerunterladen } from "../../modules/lohn/bueroNachweisExcel.js";

const PIN = {
  datevLohn: "a265bfff52f6c13916a9da4c28b63aee1faccbd083746d9cd4dba2769e9b1838",
  datevBuchungen: "28a1d47aa750e0a1d8b05e6488a325823d54e9fed0b33e8ee5204159a37fa7d6",
  grundlage: "0caf7d6c3af06195579424d9621f6270c731c91f510ef35f9f4a8aedb944d913",
  // ExcelJS écrit des dates locales dans le classeur : l'empreinte dépend du fuseau (mesurée sur la base aux deux).
  // A6 23.12.2026 : seule la mise en page d'impression (`pageSetup`, excel.js) est entrée dans le fichier ; sans elle, les empreintes
  // d'avant (52f780e1… / 6abbec20…) reviennent dans les deux fuseaux. Aucune cellule, aucun montant ne change.
  premium: { UTC: "75daa934caae6b70887b369158354449d71730681e43f4bae2e06aa497a4db24", "Europe/Berlin": "c18f615408db6c9f41ca4792f99ee95bc6c63196712f1b4f7c1a13992e8f626f" }[Intl.DateTimeFormat().resolvedOptions().timeZone] || "(fuseau non épinglé)",
  buero: "8c8ccd902a7bc3cf60bb48c140cd98503d8098e2e1f862dfdd98cae15e3c0fc6",
};
// Entrées de banc : des noms et des montants inventés, la forme des fichiers réels.
const DATEV_LOHN = "Personalnummer;Name;Lohnart;Stunden;Betrag\r\n1001;Banc Eins;100;160,00;2.720,00\r\n";
const DATEV_BUCH = "\"EXTF\";700;21;\"Buchungsstapel\";13\r\n1,00;\"S\";\"EUR\"\r\n";
const GRUNDLAGE = "﻿Mitarbeiter;Stunden;Brutto\r\nBanc Zwei;151,50;2.575,50\r\n";
const PREMIUM = { titel: "Lohn Banc", dateiname: "Lohn_Banc_2026-11.xlsx", blaetter: [{ name: "Lohn", kopf: ["Name", "Stunden", "Brutto"], zeilen: [["Banc Eins", 160, 2720], ["Banc Zwei", 151.5, 2575.5]], format: ["text", "num", "eur"] }] };

// A6 (14a0d4cfd13, 23.12) : le gabarit Excel commun porte un réglage d'IMPRESSION (une largeur de feuille, l'en-tête sur chaque page). Aucune cellule,
// aucun montant ne change : ce seul réglage, mot pour mot, est ôté à la création de l'onglet, et le fichier redevient celui d'hier, octet pour octet.
const DRUCK = ["paperSize", "orientation", "fitToPage", "fitToWidth", "fitToHeight", "printTitlesRow"];
vi.mock("exceljs", async (orig) => {
  const m = await orig(), X = m.default || m;
  class Workbook extends X.Workbook { addWorksheet(name, o) {
    if (!o || !o.pageSetup) return super.addWorksheet(name, o);
    const { pageSetup, ...rest } = o;
    if (JSON.stringify(Object.keys(pageSetup)) !== JSON.stringify(DRUCK)) throw new Error("réglage d'impression inconnu : " + JSON.stringify(pageSetup));
    return super.addWorksheet(name, rest);
  } }
  return { default: { ...X, Workbook } };
});
let spur = null;
afterEach(() => { if (spur) spur.zurueck(); spur = null; vi.useRealTimers(); });
const fest = () => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-30T12:00:00Z")); };
const warte = () => new Promise((r) => setTimeout(r, 0));

async function amBuero(los) { spur = geraet({ mobil: false }); await los(); await warte(); const b = spur.blobs.at(-1); const k = spur.klicks.at(-1); spur.zurueck(); spur = null; return { sha: b ? await sha256(b) : null, name: k && k.download }; }
async function amTelefon(los) { spur = geraet({ mobil: true, teilen: true }); await los(); await warte(); const g = spur.geteilt.at(-1); const f = g && g.files[0]; spur.zurueck(); spur = null; return { sha: f ? await sha256(f) : null, name: f && f.name, klicks: 0 }; }

const FAELLE = [
  ["DATEV Lohn (csvDownload, sans BOM)", "datevLohn", () => csvDownload(DATEV_LOHN, "DATEV_Lohn_2026-11.csv"), "DATEV_Lohn_2026-11.csv"],
  ["DATEV Buchungsstapel (csvDownload)", "datevBuchungen", () => csvDownload(DATEV_BUCH, "DATEV_Buchungen_2026-11.csv"), "DATEV_Buchungen_2026-11.csv"],
  ["LOHN-GRUNDLAGE (downloadText, App.jsx)", "grundlage", () => downloadText("Lohn_grundlage_2026-11.csv", GRUNDLAGE, "text/csv"), "Lohn_grundlage_2026-11.csv"],
  ["Excel premium (erzeugePremiumExcel)", "premium", async () => { fest(); await erzeugePremiumExcel(PREMIUM); }, "Lohn_Banc_2026-11.xlsx"],
  ["Büro-Nachweis Excel", "buero", async () => { fest(); await bueroNachweisExcelHerunterladen([], "Nachweis Büro Banc"); }, "Nachweis Büro Banc.xlsx"],
];

describe("① au bureau : le fichier d'hier, octet pour octet (empreinte épinglée sur la base)", () => {
  for (const [titel, k, los, name] of FAELLE) {
    it(titel, async () => {
      const r = await amBuero(los);
      if (process.env.MOBILB_PIN) console.log("PIN", k, r.sha);
      expect(r.name).toBe(name);
      expect(r.sha).toBeTruthy();
      if (PIN[k] !== "(fuseau non épinglé)") expect(r.sha).toBe(PIN[k]);
    }, 30000);
  }
});

describe("② au téléphone : le MÊME fichier part à la fenêtre de partage", () => {
  for (const [titel, k, los, name] of FAELLE) {
    it(titel, async () => {
      const b = await amBuero(los);
      const r = await amTelefon(los);
      expect(r.name, "le partage reçoit la pièce sous son nom").toBe(name);
      expect(r.sha, "les mêmes octets qu'au bureau, dans la même course").toBe(b.sha);
      if (PIN[k] !== "(fuseau non épinglé)") expect(r.sha, "les octets épinglés sur la base").toBe(PIN[k]);
    }, 30000);
  }
});

describe("③ Lohn (ladeCsv) et Büro (DATEV) : le Blob se construit comme hier, seule la remise change", () => {
  it("LohnBereich.ladeCsv et BueroTab gardent leur Blob mot pour mot et le confient à la porte", () => {
    const lohn = readFileSync("src/modules/lohn/components/LohnBereich.jsx", "utf8");
    const i = lohn.indexOf("function ladeCsv(name, text) {");
    const bloc = lohn.slice(i, lohn.indexOf("\n}\n", i));
    expect(bloc).toContain('const blob = new Blob([csvMitBom(name, text)], { type: "text/csv;charset=utf-8" });');
    expect(bloc).toContain("dateiAusgeben({ blob, name })");
    const buero = readFileSync("src/modules/lohn/components/BueroTab.jsx", "utf8");
    expect(buero).toContain('const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });');
    expect(buero).toContain("dateiAusgeben({ blob, name: datei }).catch(() => null);");
  });
});
