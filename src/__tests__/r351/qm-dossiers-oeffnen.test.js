// ============================================================
//  R3.5.1 · 28.10.2026 — LE QM N'ÉCRIT PAS state:dossiers EN OUVRANT.
//
//  Koordinator (PR #20, 12:44Z), tour Prod 3.5 : la session qm écrivait
//  state:dossiers au démarrage (PATCH), puis le retentait à chaque
//  changement de vue (refusé par la Prod gelée), avec eventlog / eventlog_stand.
//
//  CAUSE (mesurée) : src/legacy/App.jsx:4907-4917 — l'effet du constat
//  (`dossiersAbgleichen` en sonde, puis `smartDossiers.abgleichen`) tourne pour
//  CHAQUE profil à chaque nouvelle `menueWelt` (chaque vue). `nurProfil` (R3.3 P2)
//  ne garde que les dossiers du profil… ET LES DOSSIERS SANS PROFIL (anciens,
//  « restent à qui les voit », dossierBestand.js:417-420). Un report échu ou un
//  fait changé sur l'un d'eux → `geaendert` → sSet(state:dossiers) + deux
//  lignes au Verlauf (dossierRepository.js:132-141), pour le QM aussi.
//  La porte ne jugeait que « est-ce un profil ? » (rolleFehler, istProfil) :
//  aucun domaine d'écriture, donc le QM « lecteur partout » passait.
//
//  CORRECTIF : le domaine `dossier` (roles.js, les quatorze profils SANS qm),
//  la garde de porte `torWache("dossier")` sur le magasin, et le constat
//  d'ouverture `abgleichen` en geste de fond SILENCIEUX (`still`, W4) : sans
//  le droit, il ne se tente pas — 0 écriture, 0 ligne au Verlauf.
//  Les quatorze autres profils : inchangés (le constat de leurs dossiers
//  s'écrit comme avant, R3.3 P2).
//  ROUGE sur 7b6f59890 (sans le correctif). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {},
}));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

const { MEM, setDemo } = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { dossierRepository, DOSSIER_KEY } = await import("../../modules/smart/dossierRepository.js");
const { dossiersAbgleichen, DOSSIER_STAND } = await import("../../lib/smart/dossierBestand.js");
const { schreibRollen, DROLE_LABEL } = await import("../../lib/roles.js");

const PROFILE = Object.keys(DROLE_LABEL);
/** Un ANCIEN dossier (sans profil), reporté à une date passée : le constat le rouvre. */
const ALT = () => [{
  id: "dos-alt-1", faktId: "f-alt-1", nr: 1, vorgaenger: null, profil: null, profile: [], woche: null,
  stand: DOSSIER_STAND.AUFGESCHOBEN, version: 3, aufschub: { bis: "2026-10-01", wer: "Eva Beispiel" },
  fakt: { id: "f-alt-1", regel: "test", text: "Ein erfundener Fakt" }, faktAbdruck: "x",
  entscheidungen: [], verlauf: [], fassungen: [],
}];
const WELT = { akten: [] };
const JETZT = "2026-10-28T12:30:00.000Z";

/** Le chemin de l'écran (App.jsx:4907-4917) : la sonde, puis la porte si la sonde dit « changé ». */
async function oeffnen(drole) {
  setVerlaufAkteur({ name: "Test " + drole, drole });
  const l = MEM[DOSSIER_KEY];
  const probe = dossiersAbgleichen(l, { welt: WELT, profil: drole, woche: null, jetzt: JETZT, nurProfil: drole });
  if (!probe || !probe.geaendert) return { versucht: false };
  await dossierRepository.abgleichen({ welt: WELT, profil: drole, woche: null, jetzt: JETZT });
  return { versucht: true };
}
const verlaufZeilen = () => Object.keys(MEM).filter((k) => /verlauf|eventlog|journal/i.test(k))
  .reduce((n, k) => n + (Array.isArray(MEM[k]) ? MEM[k].length : JSON.stringify(MEM[k] || "").length), 0);

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  MEM[DOSSIER_KEY] = ALT();
});

describe("R3.5.1 · ouvrir en qm n'écrit pas state:dossiers", () => {
  it("prémisse : la sonde de l'écran voit bien un changement pour qm (l'ancien dossier sans profil)", () => {
    const p = dossiersAbgleichen(ALT(), { welt: WELT, profil: "qm", jetzt: JETZT, nurProfil: "qm" });
    expect(p.geaendert).toBe(true);
  });
  it("qm : 0 écriture de state:dossiers, 0 ligne au Verlauf, à l'ouverture et à chaque vue suivante", async () => {
    const vorher = JSON.stringify(MEM[DOSSIER_KEY]);
    const zeilen = verlaufZeilen();
    for (let vue = 0; vue < 3; vue++) await oeffnen("qm");
    expect(JSON.stringify(MEM[DOSSIER_KEY]), "state:dossiers inchangé").toBe(vorher);
    expect(verlaufZeilen(), "aucune ligne au Verlauf").toBe(zeilen);
  });
  it("le droit : le domaine `dossier` est tenu par les quatorze profils, pas par qm", () => {
    expect(schreibRollen("dossier", null).sort()).toEqual(PROFILE.filter((p) => p !== "qm").sort());
  });
  for (const p of PROFILE.filter((x) => x !== "qm")) {
    it(`${p} : le constat de l'ancien dossier s'écrit comme avant`, async () => {
      await oeffnen(p);
      expect(MEM[DOSSIER_KEY][0].stand, p).toBe(DOSSIER_STAND.OFFEN);
      expect(MEM[DOSSIER_KEY][0].version, p).toBeGreaterThan(3);
    });
  }
  it("qm : un geste de la main sur un dossier reçoit le refus nommé, rien n'est écrit", async () => {
    setVerlaufAkteur({ name: "Test qm", drole: "qm" });
    const vorher = JSON.stringify(MEM[DOSSIER_KEY]);
    let r = null, fehler = null;
    try { r = await dossierRepository.wiederOeffnen({ id: "dos-alt-1", wer: "Test qm", rolle: "qm", grund: "x" }); }
    catch (e) { fehler = e; }
    expect(fehler || (r && r.refus), "refus").toBeTruthy();
    expect(JSON.stringify(MEM[DOSSIER_KEY])).toBe(vorher);
  });
});
