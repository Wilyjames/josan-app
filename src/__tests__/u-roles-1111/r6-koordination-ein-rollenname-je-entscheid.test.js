// ============================================================
//  U-ROLES 11.11.2026 · R6 — WACHE FÜR DIE URSACHE.
//
//  rechte/rollen-inventar-wache war rot : src/modules/koordination/logic.js
//  trug ZWEIMAL `r !== "qm"` (Bericht-Glocke l.1547 und, seit mod-koordination
//  10, die Glocke des nachgereichten Anhangs l.1575). Der Entscheid vom 07.10.
//  (« LIRE N'EST PAS ÊTRE PRÉVENU ») steht EINMAL im Code ; jede weitere
//  Glocke nimmt die Empfänger der Bericht-Glocke, sie nennt keine Rolle neu.
//
//  Rot auf 2a8b95bc09 (zwei Stellen) ; grün mit logic.js von
//  a/rev-koordination-1111 @ 70719f19d1 (eine Stelle). Die datierte Liste
//  (scripts/rechte/rollen-inventar-bestand.json) wird dafür NICHT erweitert.
// ============================================================
import { describe, it, expect } from "vitest";
import process from "node:process";
import { jsStellen, bestandLesen } from "../../../scripts/rechte/rollen-inventar.mjs";
import { berichtAnlageNachgereichtNotifs, berichtGemeldetNotifs } from "../../modules/koordination/logic.js";

const DATEI = "src/modules/koordination/logic.js";
const an = (l) => l.map((n) => n.an).sort();

describe("R6 · koordination/logic.js — der QM-Entscheid steht einmal im Code", () => {
  it("genau EINE Stelle `r !== \"qm\"`, und sie steht in der datierten Liste", () => {
    const stellen = jsStellen(process.cwd(), [DATEI]).filter((s) => s.art === "vergleich" && /r\s*!==\s*"qm"/.test(s.text));
    expect(stellen.map((s) => `${s.datei}:${s.zeile}`)).toHaveLength(1);
    const bekannt = new Set(bestandLesen().stellen.map((s) => s.sig));
    expect(bekannt.has(stellen[0].sig)).toBe(true);
  });

  it("die Liste hält für diese Datei nur die eine Stelle (#1) — keine zweite wird nachgetragen", () => {
    const sigs = bestandLesen().stellen.map((s) => s.sig).filter((s) => s.startsWith(DATEI + "#vergleich#r !== \"qm\"#"));
    expect(sigs).toEqual([DATEI + "#vergleich#r !== \"qm\"#1"]);
  });

  // 11.11 (Relève) : seit rev-koordination 8 (8a29e86ef) bleibt die Anhang-Glocke STANDARDMÄSSIG wie in Prod (berichte_lesen) ;
  // die Angleichung an die Bericht-Glocke nimmt einem Profil eine Glocke → nur hinter dem Schalter (PROTOCOLE §5),
  // die Porte reicht ihn als opt.wieBericht durch. 70719f19d1 kennt opt nicht und gleicht immer an : beide grün.
  it("die Glocke des nachgereichten Anhangs geht (Schalter EIN : opt.wieBericht) an dieselben Profile wie die des Berichts — mit Standard und mit geänderten Rechten", () => {
    const b = { id: "B1", abteilung: "kraftstoff", titel: "x", periode: "woche", datum: "2026-09-28" };
    const a = { dateiId: "f1", dateiName: "a.pdf" };
    const strip = (l) => l.map((x) => x.replace(/^dispo:/, ""));
    for (const rechte of [null, { berichte_lesen: ["master", "chefin", "qm", "lohn"] }, { berichte_lesen: ["qm"] }]) {
      const bericht = an(berichtGemeldetNotifs(b, rechte));
      const anhang = an(berichtAnlageNachgereichtNotifs(b, a, rechte, { wieBericht: true }));
      expect(anhang, JSON.stringify(rechte)).toEqual(bericht);
      expect(strip(anhang), JSON.stringify(rechte)).not.toContain("qm");
    }
  });
});
