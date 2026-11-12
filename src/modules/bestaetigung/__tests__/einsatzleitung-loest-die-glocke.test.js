// ============================================================
//  12.10.2026 — LA RÉPONSE INSCRITE PAR L'EINSATZLEITUNG SOLDE LA CLOCHE DU
//  MITARBEITER (Wortlaut 477, « quel que soit le chemin »).
//
//  Vérifié en production : Antoine Kamdem, confirmé par l'Einsatzleitung
//  depuis « Bestätigungen », gardait « Bitte bestätigen » et ses boutons
//  dans son app. La carte du plan, la cloche et « Ganze Woche » soldaient la
//  cloche ; `rueckRepository.validieren` non.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { emptyBlock } from "../../../lib/woche.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { schichtZuweisungNotif } from "../../notifications/ereignisse.js";
import { rueckRepository } from "../repository.js";
import { neueRueckmeldung } from "../rueck.js";

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
function woche() {
  const b = emptyBlock();
  for (const d of [1, 2]) {
    b.titles[d] = "Lohr Am Main";
    b.days[d] = { ...b.days[d], uhrzeit: "21:00-07:45", kunde: "InfraGo", status: "", tp: "" };
  }
  const row = mkPers();
  row.perDay[1] = { funktion: "200 ARB", gemeldet: "Antoine Kamdem", abgerechnet: "", auto: "" };
  row.perDay[2] = { funktion: "200 ARB", gemeldet: "Antoine Kamdem", abgerechnet: "", auto: "" };
  b.pers.push(row);
  return { tag: "13.07-19.07.26", monday: new Date(2026, 6, 13).toISOString(), blocks: [b] };
}
const MA = { art: "ma", id: "ma-ak" };
const glocken = async () => (await notificationsRepository.list(MA))
  .filter((n) => n.typ === "schicht_zuweisung").map((n) => n.ziel.tag).sort();

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
  _resetDemo();
});

describe("la décision de l'Einsatzleitung solde « Bitte bestätigen »", () => {
  it("valider « Ganze Woche » retire la cloche de chaque Schicht couverte", async () => {
    const w = woche();
    for (const tag of [1, 2])
      await notificationsRepository.sende(schichtZuweisungNotif("ma-ak", "Lohr Am Main", { wi: 0, weekTag: w.tag, block: 0, tag }));
    expect(await glocken()).toEqual([1, 2]);
    const r = await rueckRepository.erfassen(neueRueckmeldung({ tag: w.tag, name: "Antoine Kamdem",
      umfang: "woche", antwort: "bestaetigt", grund: "telefonisch", quelle: "telefon", erfasstVon: "le propriétaire" }), { week: w });
    await rueckRepository.validieren({ id: r.id, week: w, entschiedenVon: "le propriétaire", maId: "ma-ak" });
    expect(await glocken()).toEqual([]);
  });

  it("une seule Schicht ne retire que SA cloche", async () => {
    const w = woche();
    for (const tag of [1, 2])
      await notificationsRepository.sende(schichtZuweisungNotif("ma-ak", "Lohr Am Main", { wi: 0, weekTag: w.tag, block: 0, tag }));
    const r = await rueckRepository.erfassen(neueRueckmeldung({ tag: w.tag, name: "Antoine Kamdem",
      umfang: "schicht", schichtKey: "b0:t1:p0", antwort: "bestaetigt", grund: "telefonisch",
      quelle: "telefon", erfasstVon: "le propriétaire" }), { week: w });
    await rueckRepository.validieren({ id: r.id, week: w, entschiedenVon: "le propriétaire", maId: "ma-ak" });
    expect(await glocken()).toEqual([2]);
  });

  it("l'écran passe l'identité du Mitarbeiter aux deux gestes qui valident", () => {
    const UB = fs.readFileSync(path.resolve(process.cwd(),
      "src/modules/bestaetigung/components/UnbestaetigtBoard.jsx"), "utf8");
    expect(UB.match(/entschiedenVon: wer, maId: maIdOf\(/g) || []).toHaveLength(2);
  });
});
