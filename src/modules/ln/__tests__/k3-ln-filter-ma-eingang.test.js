// ============================================================
//  K3-LN-FILTER · 30.10.2026 (#20 6521767178, Punkt 8) — « Man muss die
//  Leistungsnachweise filtern können, die von Mitarbeitern eingegangen sind. »
//
//  Ce que le code connaît, et rien d'autre :
//   · la remise d'un Mitarbeiter porte `quelle: "mitarbeiter"` (logic.js
//     LN_QUELLE, `upLn` dans l'app) ; le dossier du Postfach la garde dans
//     `eingang.quelle`, et la personne dans `eingang.von` ;
//   · les états lus : `kontrolle.stand` (offen / korrektur / abgelehnt /
//     angenommen / klassisch_geprueft) et `nachweise.digital` (signé).
//  Le filtre « Von Mitarbeitern eingegangen » se règle par statut,
//  Mitarbeiter, Baustelle et Zeitraum, dans `filtern` — la même fonction
//  que le Postfach et la section du Baustellen-Postfach lisent.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { emptyBlock } from "../../../lib/woche.js";
import { lnKey } from "../logic.js";
import { postfachRechnen } from "../postfachLage.js";
import {
  filtern, vonMitarbeiter, maStatusTrifft, MA_STATUS, mitarbeiterAuswahl, baustellenAuswahl,
  EINGANG_MITARBEITER,
} from "../postfach.js";

const TAG = "28.09-04.10.26";
const MONTAG = new Date(2026, 8, 28).toISOString();
const mkPers = () => ({ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
function block(titel, anr) {
  const b = emptyBlock();
  for (const d of [1, 3]) {
    b.titles[d] = titel;
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "P-Kunde", anr };
  }
  b.pers = [mkPers()];
  return b;
}
const WOCHE = { tag: TAG, monday: MONTAG, blocks: [block("P-Baustelle Nord", "A-N1"), block("P-Baustelle Sued", "A-S1")] };
const rec = (o) => ({ fileId: "f-" + o.wer + o.st, fname: "LN.pdf", ts: "2026-10-28T10:00:00.000Z", ...o });

// Quatre remises : trois de Mitarbeitern (reçue, acceptée, renvoyée), une du Sakra.
const LN_STATE = {
  [lnKey(TAG, 0, 1)]: rec({ st: "hochgeladen", quelle: "mitarbeiter", wer: "P-Mitarbeiter A", zeitraum: { von: "2026-09-29", bis: "2026-09-29" } }),
  [lnKey(TAG, 0, 3)]: rec({ st: "geprueft", quelle: "mitarbeiter", wer: "P-Mitarbeiter B", zeitraum: { von: "2026-10-01", bis: "2026-10-01" } }),
  [lnKey(TAG, 1, 1)]: rec({ st: "abgelehnt", quelle: "mitarbeiter", wer: "P-Mitarbeiter A", motiv: "unleserlich", zeitraum: { von: "2026-09-29", bis: "2026-09-29" } }),
  [lnKey(TAG, 1, 3)]: rec({ st: "hochgeladen", quelle: "sakra", wer: "P-Sakra C", zeitraum: { von: "2026-10-01", bis: "2026-10-01" } }),
};
const dossiers = () => postfachRechnen({ dokumente: [], lnState: LN_STATE, weeks: [WOCHE] }).lesung.dossiers;
const wer = (liste) => liste.map((d) => `${d.eingang.von}|${d.kontrolle.stand}`).sort();

describe("K3-LN-FILTER — les LN reçus des Mitarbeitern se filtrent", () => {
  it("« Von Mitarbeitern eingegangen » ne garde que les remises `quelle: mitarbeiter`", () => {
    const alle = dossiers();
    expect(alle.length).toBe(4);
    const ma = filtern(alle, { eingang: EINGANG_MITARBEITER });
    expect(ma.length).toBe(3);
    expect(ma.every(vonMitarbeiter)).toBe(true);
    expect(alle.filter((d) => !vonMitarbeiter(d)).map((d) => d.eingang.von)).toEqual(["P-Sakra C"]);
    // sans le critère, rien n'est filtré
    expect(filtern(alle, { eingang: "" }).length).toBe(4);
  });

  it("par statut : eingegangen / zurückgegeben / angenommen, lus de `kontrolle.stand`", () => {
    const alle = dossiers();
    expect(MA_STATUS).toEqual(["eingegangen", "signiert", "zurueckgegeben", "angenommen"]);
    expect(wer(filtern(alle, { eingang: EINGANG_MITARBEITER, maStatus: "eingegangen" }))).toEqual(["P-Mitarbeiter A|offen"]);
    expect(wer(filtern(alle, { eingang: EINGANG_MITARBEITER, maStatus: "zurueckgegeben" }))).toEqual(["P-Mitarbeiter A|abgelehnt"]);
    expect(wer(filtern(alle, { eingang: EINGANG_MITARBEITER, maStatus: "angenommen" }))).toEqual(["P-Mitarbeiter B|klassisch_geprueft"]);
    expect(filtern(alle, { eingang: EINGANG_MITARBEITER, maStatus: "signiert" })).toEqual([]);
  });

  it("« signiert » = une signature digitale portée ; « zurückgegeben » couvre aussi la Korrektur", () => {
    const d = (stand, digital) => ({ eingang: { quelle: "mitarbeiter" }, kontrolle: { stand }, nachweise: { digital } });
    expect(maStatusTrifft(d("offen", true), "signiert")).toBe(true);
    expect(maStatusTrifft(d("offen", false), "signiert")).toBe(false);
    expect(maStatusTrifft(d("korrektur", false), "zurueckgegeben")).toBe(true);
    expect(maStatusTrifft(d("angenommen", false), "angenommen")).toBe(true);
    // un statut inconnu ne filtre rien, il ne vide pas l'écran
    expect(maStatusTrifft(d("offen", false), "quatsch")).toBe(true);
  });

  it("par Mitarbeiter, par Baustelle et par Zeitraum — combinables", () => {
    const alle = dossiers();
    expect(mitarbeiterAuswahl(alle)).toEqual(["P-Mitarbeiter A", "P-Mitarbeiter B"]);
    const nurA = filtern(alle, { eingang: EINGANG_MITARBEITER, mitarbeiter: "P-Mitarbeiter A" });
    expect(nurA.length).toBe(2);
    const bst = baustellenAuswahl(filtern(alle, { eingang: EINGANG_MITARBEITER }));
    expect(bst.map((b) => b.titel)).toEqual(["P-Baustelle Nord", "P-Baustelle Sued"]);
    const nord = bst[0].key;
    expect(wer(filtern(alle, { eingang: EINGANG_MITARBEITER, mitarbeiter: "P-Mitarbeiter A", baustelle: nord })))
      .toEqual(["P-Mitarbeiter A|offen"]);
    expect(wer(filtern(alle, { eingang: EINGANG_MITARBEITER, von: "2026-10-01", bis: "2026-10-04" })))
      .toEqual(["P-Mitarbeiter B|klassisch_geprueft"]);
  });

  it("l'écran du Postfach porte le filtre et le passe à `filtern`", () => {
    const JSX = fs.readFileSync(path.resolve(process.cwd(), "src/modules/ln/components/LnPostfach.jsx"), "utf8");
    for (const a of ["ln-postfach.filter-ma", "ln-postfach.filter-ma-status", "ln-postfach.filter-ma-person", "ln-postfach.filter-ma-baustelle"])
      expect(JSX).toContain(`data-anker="${a}"`);
    expect(JSX).toContain("Von Mitarbeitern eingegangen");
    expect(JSX).toContain("maFilter.nurMa ? { eingang: EINGANG_MITARBEITER, maStatus: maFilter.status, mitarbeiter: maFilter.person, baustelle: maFilter.baustelle }");
  });
});
