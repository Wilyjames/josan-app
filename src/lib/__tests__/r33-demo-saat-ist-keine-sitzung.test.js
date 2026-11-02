// ============================================================
//  R33 · DEMO — DIE SAAT LIEF UNTER DEM AKTIVEN PROFIL.
//
//  « Demo laden » unter einem Profil ohne Schreibrecht (QM, Lohn, …) : die
//  Saat schrieb durch die Tore der Module, und die Torwache las den Profil-
//  Code der Sitzung. Unterkunft-Prüfung, Qualität und Zwillingskette wurden
//  verweigert, die Demo blieb halb leer (« Demo-Saat unvollständig »).
//  Entscheid der Koordination (27.10) : die Saat läuft als System-Sitzung,
//  ohne Profil — nur Demo, keine Rechteänderung. Danach gilt wieder das
//  aktive Profil.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../storage.js";
import { setVerlaufAkteur, verlaufAkteur } from "../verlauf.js";
import { demoData } from "../demoData.js";
import { seedeDemoOktober } from "../demoWeltOktober.js";
import { seedeDemoRest } from "../demoWeltRest.js";
import { torWache } from "../torwache.js";
import { alsSaatSitzung } from "../demo/saatSitzung.js";

const QM = { name: "QM-Probe", rolle: "Qualitätsmanager", drole: "qm" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur(QM);
});

describe("R33 — die Demo-Saat läuft ohne Profil", () => {
  it("unter QM sät der Oktober-Teil ohne Rechte-Verweigerung", async () => {
    const d = demoData();
    await seedeDemoRest(d);
    const r = await seedeDemoOktober(d);
    expect(r.fehler.filter((f) => /Berechtigung/.test(f))).toEqual([]);
  }, 60000);

  it("unter QM sät der Rest ohne Rechte-Verweigerung", async () => {
    const r = await seedeDemoRest(demoData());
    expect(r.fehler.filter((f) => /Berechtigung/.test(f))).toEqual([]);
  }, 60000);

  it("danach gilt wieder das aktive Profil", async () => {
    await seedeDemoOktober(demoData());
    expect(verlaufAkteur()).toMatchObject({ drole: "qm" });
    expect(torWache("unterkunft")("anlegen")).toMatch(/Keine Berechtigung/);
  }, 60000);

  // Browser-Probe 27.10 (Etappe 3) : « Demo-Saat unvollständig: zwillingKette ». Die App setzt das Profil
  // ERNEUT, sobald die Saat state:dispoprofiles schreibt (App.jsx, Effekt auf dispoProfiles) — mitten in
  // der Saat. Die folgenden Schritte liefen dann wieder unter QM und wurden verweigert.
  it("setzt die App das Profil mitten in der Saat neu, sät die Saat weiter ohne Profil", async () => {
    const urteile = await alsSaatSitzung(async () => {
      const vor = torWache("unterkunft")("anlegen");
      setVerlaufAkteur(QM);                       // wie der Effekt der App
      const nach = torWache("unterkunft")("anlegen");
      return { vor, nach };
    });
    expect(urteile).toEqual({ vor: null, nach: null });
    expect(verlaufAkteur()).toMatchObject({ drole: "qm" });   // danach gilt das zuletzt gesetzte Profil
  });
});
