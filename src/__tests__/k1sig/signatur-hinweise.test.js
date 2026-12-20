// ============================================================
//  K1-BAU-SIGNATUR · 31.10.2026 (Diagnose #43 6549525164) — WAS DAS GERÄT SAGT.
//  ① Regel A-N2 (EIN, 20261031171600…:181-211, `regel: "unterschrieben"`) : statt
//    « Kollision … » ein klarer Satz UNTER dem Pad ; jede andere Kollision wie heute.
//  ② « ohne Strich » geht unter den Pad (padNein), nicht in den Kopf (setRefusText).
//  ③ Die Mappe des MA-Geräts unterschreibt mit der Server-Kennung :
//    App.jsx reicht das Konto an MA und `maUnterschreiber` an MaDokument.
//  ④ Zeilen-Invarianten der fünf Dateien.
// ============================================================
import { it, expect } from "vitest";
import fs from "node:fs";
import { unterschriftSpeichernAusfuehren, UNTERSCHRIFT_REGEL_UNTERSCHRIEBEN } from "../../lib/dokument/unterschriftSpeichern.js";

const zeilen = (p) => fs.readFileSync(p, "utf8").split("\n").length - 1;

it("① A-N2 : klarer Satz statt « Kollision », andere Kollisionen unverändert", async () => {
  const an2 = Object.assign(new Error("Kollision: state:dokumente — Eintrag lnw-1 wurde inzwischen geändert, nichts wurde überschrieben"),
    { kollision: true, zeilenKonflikt: { teil: "", id: "lnw-1", regel: "unterschrieben" } });
  const r = await unterschriftSpeichernAusfuehren(async () => { throw an2; }, "lnw-1", { zone: "sakra", bild: "data:image/png;base64,AA" });
  expect(r.nein).toBe(UNTERSCHRIFT_REGEL_UNTERSCHRIEBEN);
  expect(r.nein).not.toMatch(/Kollision/);
  const andere = Object.assign(new Error("Kollision: state:dokumente"), { kollision: true, zeilenKonflikt: { teil: "", id: "x" } });
  await expect(unterschriftSpeichernAusfuehren(async () => { throw andere; }, "x", {})).rejects.toBe(andere);
});

it("② « ohne Strich » unter den Pad, nicht in den Kopf", () => {
  const src = fs.readFileSync("src/modules/dateien/components/DokumentAnsicht.jsx", "utf8");
  const z = src.split("\n").find((l) => l.includes("!zeichnen || !zeichnen.bild"));
  expect(z).toBeTruthy();
  expect(z).toMatch(/padNein\(tt\(DOKUMENT_REFUS\.ohne_strich\)\)/);
  expect(z).not.toMatch(/setRefusText/);
});

it("③ App.jsx : Konto an MA, MaDokument unterschreibt mit `maUnterschreiber`", () => {
  // name= : konto-fix 1208 G2 (00452f902d) — le nom ACTUEL de la fiche de session, repli session.name ; konto/kontoId inchangés.
  const src = fs.readFileSync("src/legacy/App.jsx", "utf8");
  expect(src).toMatch(/<MA \{\.\.\.shared\} name=\{\(\(\(data\.stammdaten&&data\.stammdaten\.mitarbeiter\)\|\|\[\]\)\.find\(x=>x&&session\.maId&&x\.id===session\.maId\)\|\|\{\}\)\.name\|\|session\.name\/\*[^*]*\*\/\} kontoId=\{\(account&&account\.id\)\|\|null\} konto=\{account\|\|null\}/);
  expect(src).toMatch(/const maUnterschreiber=useMemo\(\(\)=>unterschriftPerson\(maPerson,\{konto,/);
  expect(src).toMatch(/<MaDokument id=\{maDokId\} dokumente=\{maDokumente\} data=\{data\} person=\{maUnterschreiber\}/);
  expect(src).toMatch(/<UnterschriftNachgesendetHinweis ohneAkte=\{kontoOhneAkte\(/);
});

it("④ Zeilen-Invarianten", () => {
  expect({
    app: zeilen("src/legacy/App.jsx"), styles: zeilen("src/styles.js"), roles: zeilen("src/lib/roles.js"),
    ma: zeilen("src/components/MaDokument.jsx"), dka: zeilen("src/modules/dateien/components/DokumentAnsicht.jsx"),
  }).toEqual({ app: 22520, styles: 21441, roles: 1901, ma: 514, dka: 1828 });   // dka : 1824 + 4 lignes de fix-gros2 (9ad1e3aad1, doku:fix_gros2_1208) ; rouges-1202 : 21 440 + l'import de MOBIL-A (30.11, f0c191eabd) ; styles.js non touché
});
