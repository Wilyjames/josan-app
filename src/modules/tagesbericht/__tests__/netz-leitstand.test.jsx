// ============================================================
//  NETZ — « Leitstand des Netzes » (M9 01.12, lot C ; clé client zwilling:leitstand_1201). Rendu.
//   ① la clé : absente ou autre que « an » = AUS ;
//   ② AUS : l'onglet « Abläufe » rend les OCTETS D'HIER (empreinte sha256 du rendu de origin/m3/train60, prise le 01.12 avec ces
//      mêmes données), clé « tagesbericht:netz » éteinte comme allumée ; rien du Leitstand ;
//   ③ AN : la section, en allemand : le réseau vivant, les 4 motifs, les 5 niveaux, les mesures ; les libellés résolus
//      par l'écran (modèles, fonctions, Abteilungen) ; aucun id de profil ;
//   ④ une réponse illisible ou refusée (55000, 42501) : rien n'est rendu, aucune erreur.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { createHash } from "node:crypto";
import { renderToStaticMarkup } from "react-dom/server";
import AblaufVerwaltung from "../components/AblaufVerwaltung.jsx";
import NetzLeitstand from "../components/NetzLeitstand.jsx";
import { zwillingLeitstandAn, LEITSTAND_SCHALTER } from "../schalter.js";
import { leitstandSicht, zaehlText } from "../netzLeitstand.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { P, V, M, F, GF } from "./_netz-leitstand-daten.js";
import { mitFesterZeit } from "./_feste-zeit.js";

const HIER = { false: ["31f15794c3d988223422e79c2dffc74f927f1501be426ff0b3b5e79a25a13b0c", 1686],
  true: ["2c4e078b528464cc44538a04c16e878654f09d3f650d9c61285e045fa6beb2e7", 2766] };
const sha = (s) => createHash("sha256").update(s).digest("hex");
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/&quot;/g, "\"").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
afterEach(() => schalterLeserSetzen(null));

describe("NETZ · Leitstand (client)", () => {
  it("① la clé : absente ou autre que « an » = AUS", () => {
    expect(LEITSTAND_SCHALTER).toBe("zwilling:leitstand_1201");
    expect(zwillingLeitstandAn()).toBe(false);
    schalterLeserSetzen(() => ({ [LEITSTAND_SCHALTER]: "ein" }));
    expect(zwillingLeitstandAn()).toBe(false);
    schalterLeserSetzen(() => ({ [LEITSTAND_SCHALTER]: "an" }));
    expect(zwillingLeitstandAn()).toBe(true);
    schalterLeserSetzen(() => { throw new Error("karte kaputt"); });
    expect(zwillingLeitstandAn()).toBe(false);
  });

  it("② AUS : les octets d'hier, Netz éteint comme allumé", () => mitFesterZeit(() => {   // date figée : « Älter als 14 Tage » suit l'horloge
    for (const netz of [false, true]) {
      const p = { ...P, netz, start: { ...P.start, vorschlaege: V, leitstand: GF } };
      const aus = renderToStaticMarkup(createElement(AblaufVerwaltung, { ...p, leitstand: false }));
      const ohne = renderToStaticMarkup(createElement(AblaufVerwaltung, p));   // sans carte de clés : éteinte
      schalterLeserSetzen(() => ({ [LEITSTAND_SCHALTER]: "ein" }));
      const ein = renderToStaticMarkup(createElement(AblaufVerwaltung, p));
      schalterLeserSetzen(null);
      expect([sha(aus), aus.length], `netz ${netz}`).toEqual(HIER[netz]);
      expect(ohne).toBe(aus);
      expect(ein).toBe(aus);
      expect(aus).not.toMatch(/leitstand|Leitstand/);
    }
  }));

  it("③ AN : la section, ses 5 niveaux, ses 4 motifs, ses mesures — en allemand, libellés de l'écran", () => {
    const p = { ...P, netz: false, start: { ...P.start, leitstand: GF } };
    schalterLeserSetzen(() => ({ [LEITSTAND_SCHALTER]: "an" }));
    const an = renderToStaticMarkup(createElement(AblaufVerwaltung, p));
    expect(an).toBe(renderToStaticMarkup(createElement(AblaufVerwaltung, { ...p, leitstand: true })));
    expect(an).toContain('data-anker="tagesbericht.netz.leitstand"');
    const t = text(an);
    expect(t).toContain("Leitstand des Netzes");
    expect(t).toContain("Sie sehen das ganze Netz. Stand: 01.12.2026.");
    expect(t).toContain("Netz: 1 läuft · 1 verspätet · 2 blockiert");
    expect(t).toContain("Gründe: verspätet: 1 · heute ohne Träger: 1 · wartet auf einen Menschen: 1 · wartet auf ein Ereignis: 0");
    expect(t).toContain("Betrieb: 4 laufend · 1 verspätet · 1 heute ohne Träger · 1 wartet auf einen Menschen");
    expect(t).toContain("Verwaltung: 2 laufend · 1 heute ohne Träger · 1 wartet auf einen Menschen");   // Abteilung (DROLE_LABEL)
    expect(t).toContain("Disposition (Einsatzleitung): 1 laufend · 1 verspätet");                       // Funktion (Abteilung)
    expect(t).toContain("Planung: 2 laufend · 1 verspätet");                                              // Ablauf (nom du modèle)
    expect(t).toContain("akte: 1 laufend · 1 heute ohne Träger");                                         // modèle inconnu de l'écran : son id
    expect(t).toContain("In der Frist erledigt: 67 % · Vorschläge des Netzes: offen 1 · angenommen 1 · verworfen 1 · automatisch geschlossen 1");
    expect(t).toContain("Akte ohne Träger: 1 blockiert · 0 verspätet · 1 laufend");
    expect(t).toContain("Fuhrpark prüfen: Ø 0,5 Werktage (2 erledigt, 2 von 2 in der Frist)");
    expect(t).toContain("Planung · Schritt 1 · Disposition: Ø 3 Werktage (1 erledigt, 0 von 1 in der Frist) · Frist 2 Werktage");
    expect((an.match(/aria-expanded="false"/g) || []).length).toBe(3);   // le détail : un clic par Ablauf, replié
    expect(an).toContain("border-inline-start-color:var(--st-gefahr)");
    expect(an).toContain("border-inline-start-color:var(--st-warn)");
    expect(an).not.toMatch(/<select|<a |href=/);
    expect(an).not.toMatch(/0000-4000|profil/i);
  });

  it("④ réponse refusée ou illisible : rien, aucune erreur", () => {
    for (const r of [null, { fehler: "x", code: "55000" }, { fehler: "x", code: "42501" }, [], "x", { netz: {} }]) {
      expect(leitstandSicht(r)).toBeNull();
      expect(renderToStaticMarkup(createElement(NetzLeitstand, { modelle: M, funktionen: F, start: r && typeof r === "object" && !Array.isArray(r) ? r : null, repo: {} }))).toBe("");
    }
    expect(zaehlText(undefined)).toBe("0 laufend");
    const s = leitstandSicht({ ...GF, gelesen: { dossiers: true, aufgaben: false } });
    expect(s.gelesen).toBe(false);
    expect(renderToStaticMarkup(createElement(NetzLeitstand, { start: { ...GF, gelesen: { dossiers: false, aufgaben: true } }, repo: {} })))
      .toContain("Abläufe oder Aufgaben konnten nicht gelesen werden");
  });
});
