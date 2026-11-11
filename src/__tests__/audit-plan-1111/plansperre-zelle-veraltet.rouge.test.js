// AUDIT PLAN 11.11 — F-PLAN-01 (rouge sur la prod 32i @c15b37dde7).
// PlansperreJeFunktion.jsx:57/68 : `setzen` calcule le type neuf sur le type
// RENDU par l'écran (`typMitStufe(t, …)`) et l'envoie ENTIER à
// `dokumentTypSpeichern`, qui l'écrit par-dessus le magasin (repository.js
// `{ ...alt, ...felder }`). Deux postes ouverts sur le même type : le second
// geste efface la case posée par le premier. C'est la faute n°402 (la bascule
// doit lire l'état écrit, jamais l'écran), refaite pour les cases.
// Le banc rejoue exactement les deux lignes de `setzen`. Cas inventé.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";
import { STUFE, stufeVon, typMitStufe } from "../../modules/verwaltung/plansperreFunktion.js";
import { verwaltungRepository } from "../../modules/verwaltung/repository.js";

describe("F-PLAN-01 la case Plansperre écrit le type de l'écran, pas celui du magasin", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true); setSchreibRechteAktuell(null);
    setVerlaufAkteur({ name: "Verwaltung (fiktiv)", rolle: "Verwaltung", drole: "verwaltung" });
  });
  afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); });

  it("poste A règle 100, poste B (écran rendu avant) règle 200 : les deux cases restent", async () => {
    const t0 = await verwaltungRepository.dokumentTypSpeichern({ name: "Unterweisung (fiktiv)", kategorie: "schein",
      pflicht: false, voraussetzungFuerFunktionen: [], warnungTage: "30, 7" });
    // les deux écrans ont rendu t0
    const setzen = (t, code, stufe) => verwaltungRepository.dokumentTypSpeichern({ ...typMitStufe(t, code, stufe),
      akteur: "Verwaltung (fiktiv)", plansperreZelle: { funktion: code, stufe } });
    await setzen(t0, "100", STUFE.SPERRT);   // poste A
    await setzen(t0, "200", STUFE.STRENG);   // poste B, écran pas encore rafraîchi
    const gelesen = (await verwaltungRepository.uebersicht()).dokumentTypen.find((x) => x.id === t0.id);
    expect(stufeVon(gelesen, "200")).toBe(STUFE.STRENG);
    expect(stufeVon(gelesen, "100")).toBe(STUFE.SPERRT);   // prod : AUS — la case de A est perdue sans trace
  });
});
