// ============================================================
//  UK-07 (audit 08-B7/B8, 14.11.2026) — LE BOUTON SUIT LA SURCHARGE DES STAMMDATEN.
//  Rouge avant : le cockpit ne passait `schreibRechte` à AUCUN onglet et quatre écrans
//  appelaient `darfSchreiben("unterkunft", drole)` sans troisième argument. La décision
//  de la direction (« Unterkunft : seulement la Verwaltung ») s'affichait dans les
//  Stammdaten et ne fermait aucun bouton ici.
//  Vert après, SOUS read_from["unterkunft:schreibrechte"] = "an" : la surcharge descend
//  et le profil qu'elle retire n'a plus le bouton.
//  ÉTEINT : exactement l'écran d'aujourd'hui — la surcharge reste nulle, le standard juge.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

let SCHALTER = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => SCHALTER[k] === "an" }));

import fs from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SucheAufgabenTafel } from "../components/UnterkunftSucheAufgaben.jsx";
import { ukSchreibRechte, UK_SCHREIBRECHTE_SCHALTER } from "../ukSchreibRechte.js";

const lies = (f) => fs.readFileSync(new URL("../components/" + f, import.meta.url), "utf8");
const COCKPIT = lies("UnterkunftBereich.jsx");

const HAEUSER = [{ id: "u1", name: "Haus Linde", status: "Frei", plaetze: 4 }];
const AUFGABEN = [{
  id: "a1", titel: "Unterkunft suchen", wer: "MA-7", ort: "Baustelle Nord", naechte: 5,
  suche: { ziel: "Baustelle Nord", anreise: "2026-12-01", abreise: "2026-12-06", links: [], fiche: "—",
    belegung: { maId: "ma-7", von: "2026-12-01", bis: "2026-12-06", baustelle: "Baustelle Nord" } },
}];

const schirm = (drole, schreibRechte) => renderToStaticMarkup(createElement(SucheAufgabenTafel, {
  aufgaben: AUFGABEN, haeuser: HAEUSER, akteur: "Verwaltung", drole, schreibRechte, toast: () => {},
}));

// La direction a rangé dans les Stammdaten : « Unterkunft = Verwaltung seule ».
const SURCHARGE = { unterkunft: ["verwaltung"] };

beforeEach(() => { SCHALTER = {}; });

describe("UK-07 · la surcharge des Stammdaten va jusqu'aux onglets", () => {
  it("① ÉTEINT — la surcharge ne descend pas : l'Einsatzleiter garde son bouton, comme aujourd'hui", () => {
    expect(ukSchreibRechte(SURCHARGE)).toBeNull();
    const h = schirm("einsatzleiter", ukSchreibRechte(SURCHARGE));
    expect(h).toContain("unterkunft.uebersicht.suche.haus-zuordnen");
  });

  it("② ALLUMÉ — la surcharge descend telle quelle", () => {
    SCHALTER = { [UK_SCHREIBRECHTE_SCHALTER]: "an" };
    expect(ukSchreibRechte(SURCHARGE)).toEqual(SURCHARGE);
  });

  it("③ ALLUMÉ — le profil que la direction a retiré n'a plus le bouton", () => {
    SCHALTER = { [UK_SCHREIBRECHTE_SCHALTER]: "an" };
    const h = schirm("einsatzleiter", ukSchreibRechte(SURCHARGE));
    expect(h, "la tâche est bien rendue").toContain("unterkunft.uebersicht.suche.zeile");
    expect(h).not.toContain("unterkunft.uebersicht.suche.haus-zuordnen");
  });

  it("④ ALLUMÉ — celui que la direction garde écrit toujours", () => {
    SCHALTER = { [UK_SCHREIBRECHTE_SCHALTER]: "an" };
    expect(schirm("verwaltung", ukSchreibRechte(SURCHARGE))).toContain("unterkunft.uebersicht.suche.haus-zuordnen");
  });

  it("⑤ une surcharge inexploitable retombe sur le standard — personne n'est enfermé dehors", () => {
    SCHALTER = { [UK_SCHREIBRECHTE_SCHALTER]: "an" };
    for (const vide of [{ unterkunft: [] }, { unterkunft: "nein" }, {}]) {
      expect(schirm("einsatzleiter", ukSchreibRechte(vide))).toContain("unterkunft.uebersicht.suche.haus-zuordnen");
    }
  });

  it("⑥ plus un seul écran du module n'appelle darfSchreiben sans la surcharge", () => {
    const dossier = new URL("../components/", import.meta.url);
    const manquants = [];
    for (const f of fs.readdirSync(dossier)) {
      if (!f.endsWith(".jsx")) continue;
      const src = fs.readFileSync(new URL(f, dossier), "utf8");
      if (/darfSchreiben\("unterkunft",\s*drole\)/.test(src)) manquants.push(f);
    }
    expect(manquants, "ces écrans jugent encore sans la surcharge").toEqual([]);
  });

  it("⑦ le cockpit passe la surcharge filtrée à TOUS les onglets (08-B8)", () => {
    expect(COCKPIT).toMatch(/const ukRechte = ukSchreibRechte\(schreibRechte\)/);
    expect(COCKPIT).toMatch(/schreibRechte = null \}\) \{/);   // le cockpit la reçoit d'App.jsx
    // un `schreibRechte={ukRechte}` par onglet qui écrit, et jamais le brut
    for (const reiter of ["UnterkunftUebersicht", "UnterkunftHaeuser", "UnterkunftZuordnungen",
      "UnterkunftVertraege", "UnterkunftBedarf", "UkProbleme", "UnterkunftEntscheidung"]) {
      const bloc = COCKPIT.slice(COCKPIT.indexOf("<" + reiter));
      expect(bloc.slice(0, bloc.indexOf("/>")), reiter + " n'a pas la surcharge")
        .toContain("schreibRechte={ukRechte}");
    }
    expect(COCKPIT).not.toMatch(/schreibRechte=\{schreibRechte\}/);   // l'interrupteur ne se contourne pas
  });

  it("⑧ 1:1 — le cockpit garde ses 362 lignes (épingle sim5-a15 ⑤)", () => {
    const l = COCKPIT.split("\n");
    expect(l.length - (COCKPIT.endsWith("\n") ? 1 : 0)).toBe(362);
  });
});
