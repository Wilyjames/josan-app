// ============================================================
//  27.10.2026 · RELEASE 3.1 — OUVRIR UNE VUE N'ÉCRIT JAMAIS.
//
//  Mesuré par le smoke 16 profils (staging, vaut aussi pour la prod) :
//   ① Baustellen-Postfach : projektmanager, material, fahrgemeinschaft,
//     unterkunft, statistiker, qm — un refus « Dateien & Postfach » à
//     l'ouverture, et `dateien.nachfuehren` 93 fois en quelques minutes pour
//     le Projektmanager (planFolger refusé, refus jamais mémorisé → boucle) ;
//   ② qm : la même question posée par les vues (Personalakte, Stundenlöhne) ;
//   ③ la présence du plan, posée toutes les 30 s par des profils qui n'ont pas
//     le droit « plan » : un refus consigné à chaque battement.
//  LE BANC : un profil SANS droit ouvre → 0 tentative d'écriture, 0 trace
//  `zugriff_verweigert`, 0 refus rendu ; un profil AVEC droit écrit comme avant.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const zaehler = { dokumente: 0, praesenz: 0, eventlog: 0 };
vi.mock("../lib/storage.js", async (orig) => {
  const echt = await orig();
  const zaehle = (k) => {
    if (k === "state:dokumente") zaehler.dokumente += 1;
    if (String(k).startsWith("plan:praesenz:")) zaehler.praesenz += 1;
    if (String(k).startsWith("state:eventlog")) zaehler.eventlog += 1;
  };
  return { ...echt, sSet: (k, v, ...r) => { zaehle(k); return echt.sSet(k, v, ...r); } };
});

const { MEM, setDemo } = await import("../lib/storage.js");
const { setVerlaufAkteur } = await import("../lib/verlauf.js");
const verlauf = await import("../lib/verlauf.js");
const { setSchreibRechteAktuell, darfSchreiben } = await import("../lib/roles.js");
const { torDarf, torGrundStill, torWache } = await import("../lib/torwache.js");
const { schreibWacheFehler } = await import("../modules/verwaltung/components/schreibWache.js");
const { dokumentAblage, NACHFUEHREN_DARF, NACHFUEHREN_ABGLEICH } = await import("../lib/dokument/ablage.js");
const { planFolgen, planFolgerSignatur } = await import("../lib/dokument/planFolger.js");
const { demoData } = await import("../lib/demoData.js");

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
const OHNE_DATEIEN = ["projektmanager", "material", "fahrgemeinschaft", "unterkunft", "statistiker", "qm"];
const data = demoData();
const nullen = () => { for (const k of Object.keys(zaehler)) zaehler[k] = 0; };
let spuren;

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setSchreibRechteAktuell(null);
  setVerlaufAkteur(null);
  nullen();
  spuren = vi.spyOn(verlauf, "zugriffVerweigert");
  spuren.mockClear();
});

describe("① Baustellen-Postfach / planFolger : sans droit « dateien », rien n'est tenté", () => {
  it("la liste des profils mesurés n'a vraiment pas le droit (sinon le banc ne prouve rien)", () => {
    for (const r of OHNE_DATEIEN) expect(darfSchreiben("dateien", r), r).toBe(false);
  });
  for (const r of OHNE_DATEIEN) {
    it(`${r} : planFolgen → 0 lecture/écriture du catalogue, 0 refus, 0 trace, signature stable`, async () => {
      setVerlaufAkteur({ name: "Test", drole: r });
      expect(dokumentAblage[NACHFUEHREN_DARF]()).toBe(false);
      const b = await planFolgen(data, { ablage: dokumentAblage, von: "Test" });
      expect(b.ohneRecht).toBe(true);
      expect(b.ln.refus.length + b.checkliste.refus.length).toBe(0);
      expect(zaehler.dokumente).toBe(0);
      expect(zaehler.eventlog).toBe(0);
      // la signature n'est plus nulle : le passage ne se relance pas à chaque rafraîchissement
      const s = planFolgerSignatur(data, { ablage: dokumentAblage, wer: r, bilanz: b });
      expect(s).toBeTruthy();
      expect(planFolgerSignatur(data, { ablage: dokumentAblage, wer: r })).toBe(s);
      expect(await dokumentAblage[NACHFUEHREN_ABGLEICH]()).toBeNull();
    });
  }
  it("avec droit (einsatzleiter) : la dérivation écrit comme avant", async () => {
    setVerlaufAkteur({ name: "Test", drole: "einsatzleiter" });
    expect(dokumentAblage[NACHFUEHREN_DARF]()).toBe(true);
    const b = await planFolgen(data, { ablage: dokumentAblage, von: "Test" });
    expect(b.ohneRecht).toBeUndefined();
    expect(b.ln.angelegt.length + b.checkliste.angelegt.length).toBeGreaterThan(0);
  });
  it("la porte, elle, refuse et consigne toujours qui TENTE sans droit", async () => {
    setVerlaufAkteur({ name: "Test", drole: "projektmanager" });
    const r = await dokumentAblage.nachfuehren({ vorlage: "x" });
    expect(r && r.refus && r.refus.code).toBe("keine_berechtigung");
  });
});

describe("② les vues demandent sans trace (useSchreibWache), qm compris", () => {
  for (const [bereich, porte, r] of [["dateien", "fotoHinzufuegen", "qm"], ["lohn", "lohnsaetzeSetzen", "qm"],
    ["verwaltung", "dokumentHochladen", "qm"], ["akte", "akteSpeichern", "qm"], ["dateien", "fotoHinzufuegen", "projektmanager"]]) {
    it(`${r} ouvre (${bereich}) : la phrase s'affiche, aucune trace`, () => {
      setVerlaufAkteur({ name: "Test", drole: r });
      const t = schreibWacheFehler(bereich, porte);
      if (darfSchreiben(bereich, r)) { expect(t).toBeNull(); return; }
      expect(t).toMatch(/darf im Bereich/);
      expect(spuren).not.toHaveBeenCalled();
      expect(zaehler.eventlog).toBe(0);
    });
  }
  it("torGrundStill dit EXACTEMENT ce que dit torWache, sans la trace", () => {
    setVerlaufAkteur({ name: "Test", drole: "qm" });
    const still = torGrundStill("lohn", "lohnsaetzeSetzen");
    expect(spuren).not.toHaveBeenCalled();
    expect(torWache("lohn")("lohnsaetzeSetzen")).toBe(still);
    // l'espion voit bien la trace de la PORTE : les « 0 trace » ci-dessus mesurent quelque chose
    expect(spuren).toHaveBeenCalledTimes(1);
  });
  it("hors session et devant « mitarbeiter », la question se tait comme la garde", () => {
    expect(torDarf("dateien", "x")).toBe(true);
    setVerlaufAkteur({ name: "Hans", drole: "mitarbeiter" });
    expect(torDarf("dateien", "x")).toBe(true);
  });
});

describe("③ la présence du plan : écrite seulement avec le droit « plan »", () => {
  it("l'hôte demande avant d'écrire, et la présence des autres se lit toujours", () => {
    expect(APP).toContain('const praesenzDarf=torDarf("plan","praesenzSetzen");');
    expect(APP).toContain("if(praesenzDarf)await planungRepository.praesenzSetzen(weekTag,offenerKasten);");
    expect(APP).toContain("const weg=()=>{if(praesenzDarf)planungRepository.praesenzVerlassen(weekTag).catch(()=>{});};");
    expect(APP).toContain("const liste=await planungRepository.praesenzLesen(weekTag);");
    expect(APP).toContain("},[weekTag,offenerKasten,praesenzDarf]);");
  });
  for (const r of ["projektmanager", "teamleiter", "qm", "lohn", "material", "statistiker"]) {
    it(`${r} : pas de droit « plan » → torDarf faux, sans trace`, () => {
      setVerlaufAkteur({ name: "Test", drole: r });
      expect(torDarf("plan", "praesenzSetzen")).toBe(darfSchreiben("plan", r));
      expect(spuren).not.toHaveBeenCalled();
    });
  }
  it("einsatzleiter (droit « plan ») : la présence s'écrit", () => {
    setVerlaufAkteur({ name: "Test", drole: "einsatzleiter" });
    expect(torDarf("plan", "praesenzSetzen")).toBe(true);
  });
});
