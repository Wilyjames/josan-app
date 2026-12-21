// ============================================================
//  M8.conf2 · nuit 21.11.2026 · n°38 — « STUNDEN » JUGE AU NOM (OUI de M3, cupy ; mesure F3 saqc :
//  LATENT, un nom porté par deux fiches, aucune planifiée).
//
//  maDesign2/stunden/Stunden.jsx (l'écran monté, MQ2.stunden) prenait les Schichten par le nom et la
//  fiche (Urlaubskonto) par `maByName` : deux homonymes voyaient les heures des deux et le compte de
//  congés de la première fiche. Clé neuve AUS `ma:stunden_nach_fiche_1121`. L'identifiant vient de
//  l'acteur de la session (App.jsx l.1349 le pose à la connexion : account.mitarbeiter_id) — App.jsx
//  n'est pas touché. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const lies = (p) => readFileSync(join(process.cwd(), p), "utf8");
const SD = { mitarbeiter: [{ id: "ma-1", name: "Erfunden, Max" }, { id: "ma-2", name: "Erfunden, Max" }] };
const S1 = { name: "Erfunden, Max", maId: "ma-1", tag: 1 }, S2 = { name: "Erfunden, Max", maId: "ma-2", tag: 2 }, ALT = { name: "Erfunden, Max", tag: 3 };
const H = () => import("../../modules/maDesign2/stunden/stundenNachFiche.js");
const K = () => import("../../lib/schalterKarte.js");
const V = () => import("../../lib/verlauf.js");
afterEach(async () => { (await H()).stundenNachFicheSetzen(null); (await K()).schalterLeserSetzen(null); (await V()).setVerlaufAkteur(null); });

describe("n°38 · l'écran Stunden du second homonyme (ma-2)", () => {
  it("l'écran monté (Stunden.jsx) juge par l'aide, avec l'identifiant de la session", () => {
    const st = lies("src/modules/maDesign2/stunden/Stunden.jsx");
    expect(st).toContain("const maId = useMemo(() => stundenSitzungMaId(name), [name]);");
    expect(st).toContain("allEinsaetze(data).filter((e) => stundenSchichtGehoert(e, name, maId))");
    expect(st).toContain("const maByName = (s, n) => stundenFiche(s, n, maId);");
  });
  it("clé \"an\" : il ne compte que SES Schichten (les cellules sans maId, anciennes, au nom comme hier)", async () => {
    const h = await H(); h.stundenNachFicheSetzen(true);
    expect([S1, S2, ALT].filter((e) => h.stundenSchichtGehoert(e, "Erfunden, Max", "ma-2")).map((e) => e.tag)).toEqual([2, 3]);
  });
  it("clé \"an\" : son Urlaubskonto est celui de SA fiche, pas de la première au même nom", async () => {
    const h = await H(); h.stundenNachFicheSetzen(true);
    expect(h.stundenFiche(SD, "Erfunden, Max", "ma-2").id).toBe("ma-2");
  });
  it("clé \"an\", identifiant inconnu (vue empruntée, session sans fiche) : par le nom, comme hier", async () => {
    const h = await H(); h.stundenNachFicheSetzen(true);
    expect(h.stundenFiche(SD, "Erfunden, Max", null).id).toBe("ma-1");
    expect(h.stundenFiche(SD, "Erfunden, Max", "ma-9").id).toBe("ma-1");
    expect([S1, S2].filter((e) => h.stundenSchichtGehoert(e, "Erfunden, Max", null))).toHaveLength(2);
  });
});

describe("n°38 · TÉMOIN de l'interrupteur ma:stunden_nach_fiche_1121 : AUS = par le nom (l'écran d'hier)", () => {
  for (const wert of [undefined, "", "aus", "ein", true, "AN"]) {
    it(`carte ${JSON.stringify(wert) ?? "absente"} → AUS`, async () => {
      const h = await H(); (await K()).schalterLeserSetzen(() => (wert === undefined ? {} : { [h.STUNDEN_NACH_FICHE_SCHALTER]: wert }));
      expect([S1, S2, ALT].filter((e) => h.stundenSchichtGehoert(e, "Erfunden, Max", "ma-2"))).toHaveLength(3);
      expect(h.stundenFiche(SD, "Erfunden, Max", "ma-2").id).toBe("ma-1");
    });
  }
  it("carte \"an\" → EIN", async () => {
    const h = await H(); (await K()).schalterLeserSetzen(() => ({ [h.STUNDEN_NACH_FICHE_SCHALTER]: "an" }));
    expect(h.stundenFiche(SD, "Erfunden, Max", "ma-2").id).toBe("ma-2");
  });
});

describe("n°38 · l'identifiant de la session (stundenSitzungMaId)", () => {
  it("compte Mitarbeiter, même nom que l'écran : son maId", async () => {
    const h = await H(); h.stundenNachFicheSetzen(true);
    (await V()).setVerlaufAkteur({ name: "Erfunden, Max", rolle: "mitarbeiter", drole: "mitarbeiter", maId: "ma-2" });
    expect(h.stundenSitzungMaId("Erfunden, Max")).toBe("ma-2");
  });
  it("vue empruntée (acteur de bureau) ou autre nom : rien — l'écran juge au nom", async () => {
    const h = await H(); h.stundenNachFicheSetzen(true);
    (await V()).setVerlaufAkteur({ name: "Erfunden, Dispo", rolle: "einsatzleiter", drole: "einsatzleiter", maId: "x" });
    expect(h.stundenSitzungMaId("Erfunden, Max")).toBe(null);
    (await V()).setVerlaufAkteur({ name: "Erfunden, Anna", rolle: "mitarbeiter", drole: "mitarbeiter", maId: "ma-3" });
    expect(h.stundenSitzungMaId("Erfunden, Max")).toBe(null);
  });
  it("AUS : rien, même pour le bon compte", async () => {
    const h = await H();
    (await V()).setVerlaufAkteur({ name: "Erfunden, Max", rolle: "mitarbeiter", drole: "mitarbeiter", maId: "ma-2" });
    expect(h.stundenSitzungMaId("Erfunden, Max")).toBe(null);
  });
});
