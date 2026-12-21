// ============================================================
//  C2-ECHT-ROUGES (I158f, compte 2, 19.12.2026) · §9.5 (chronologie d'une décision) — l'écran Krise sur VRAIES données.
//  Clé des vraies données : concept:v2_echte_daten_1217 = "an" (une chaîne), posée par ce banc, avec les clés d'écran
//  concept:v2_ecran_krise_1217 et concept:v2_krise_voll_1218 (la chronologie « Verlauf des Dossiers » de la copie).
//  L'écran joué est celui de l'app, V2Krise (ansicht/V2Krise.jsx, zone krise en LECTURE SEULE), avec son VRAI lecteur :
//  datenWahl → EchtKrise → echteKrise(appStand). Seul l'état de l'app est simulé (anschluss/__tests__/_echtWelt.js,
//  inventé), déposé par le vrai relais appStandMelden ; profil chefin (filtre de droits réel).
//   ① echte_daten « an » : les vrais manques de la semaine (Doppelbelegung MA-01, 81 Std.), aucune valeur de la Kopie,
//      0 [data-v2-kopie] ; la chronologie de la copie (« Verlauf des Dossiers ») n'est PAS montrée ;
//   ② source manquante (relais vide) : « Noch kein Wochenplan geöffnet: die Daten sind nicht gelesen. », « Wochenplan:
//      nicht gelesen », 0 [data-v2-kopie], aucune valeur réelle ni de la Kopie ;
//   ③ contre-épreuve : echte_daten AUS (absente, « AN », « true », vide) → la Kopie revient (chronologie comprise) et le
//      juge ROUGIT.
//  CONSTAT (voir RAPPORT-I158f) : la chronologie §9.5 n'existe que sur la copie ; aucun lecteur réel ne la porte.
//  Rejoué en UTC et Europe/Berlin. Aucune personne réelle, aucun montant.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
// I158i (C2-BANCS-C2-SANS-PAIE, recette docs/plan-1217/compte2/audit/BUEHNE-KERN.md) : la paie n'est jamais chargée — les modules
// de paie atteints (_rechte.js / _buehne.jsx → rechteKatalog → roles.js…) sont remplacés ; noms d'export relevés chez les importeurs.
vi.mock("../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));   // rechte.js:15, roles.js:1
vi.mock("../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));   // backendFlag.js:413, lnAbgleich.js:28, lnOptimierung.js:38, zeitbefund/*
vi.mock("../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));   // backendFlag.js:413
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { V2Krise } from "../../modules/v2/ansicht/V2Krise.jsx";
import { appStandMelden, _appStandLeeren } from "../../modules/v2/anschluss/appStand.js";
import { _laufLeeren } from "../../modules/v2/anschluss/echt.js";
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
import { alsProfil, rechteLeeren } from "../../modules/v2/anschluss/__tests__/_rechte.js";
import { ECHTE_DATEN, echtPruefen, kopieImHtml, htmlText } from "./_echt.js";

const ECRAN = { "concept:v2_ecran_krise_1217": "an", "concept:v2_krise_voll_1218": "an" };
const ECHT = ["Diese Woche fehlt etwas.", "MA-01 zweimal eingeplant · Mo 14.12., 22–6 Uhr (Nord und Süd)", "81 Std.", "5 von 5", "Wochenplan: gelesen"];
// les valeurs de la copie (Krise A · B · C, uebung.js / kriseWelt.js) : jamais avec les données réelles
const KOPIE = ["alle Daten erfunden", "SI von Baustelle A abwesend", "Fahrzeug V-B in der Werkstatt", "Verlauf des Dossiers", "Übung auf der Kopie", "auf einer Kopie"];
const bild = () => { const html = r(h(V2Krise)); return { html, text: htmlText(html), kopie: kopieImHtml(html) }; };

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-16T09:30:00Z"));
  _appStandLeeren(); _laufLeeren(); alsProfil("chefin");
  schalterLeserSetzen(() => ({ ...ECRAN, [ECHTE_DATEN]: "an" }));
});
afterEach(() => { _appStandLeeren(); _laufLeeren(); rechteLeeren(); schalterLeserSetzen(null); vi.useRealTimers(); });

describe("§9.5 — echte_daten « an » : l'écran Krise lit la vraie semaine", () => {
  it("écran monté non vide (data-echt, ancre v2.krise)", () => {
    expect(appStandMelden(echtStand())).toBe(true);
    const b = bild();
    expect(b.text.length).toBeGreaterThan(200);
    expect(b.html).toMatch(/data-anker="v2\.krise"[^>]*data-echt=""/);
  });
  it("les vrais manques sont à l'écran, aucune valeur de la Kopie, 0 [data-v2-kopie]", () => {
    appStandMelden(echtStand());
    expect(echtPruefen(bild(), { zeigt: ECHT, nie: KOPIE })).toEqual([]);
  });
  it("aucun nom de personne, aucun montant (Kosten : « nicht gemessen »)", () => {
    appStandMelden(echtStand());
    const t = bild().text;
    expect(t).not.toMatch(/Person MA-0\d/);
    expect(t).not.toMatch(/€/);
    expect(t).toContain("nicht gemessen");
  });
});

describe("§9.5 — source manquante : « nicht gelesen », 0 [data-v2-kopie]", () => {
  it("relais vide : « Noch kein Wochenplan geöffnet: die Daten sind nicht gelesen. », aucune valeur réelle ni de la copie", () => {
    const b = bild();
    expect(echtPruefen(b, { leer: "Noch kein Wochenplan geöffnet: die Daten sind nicht gelesen.", nie: [...KOPIE, "MA-01 zweimal", "81 Std."] })).toEqual([]);
    expect(b.text).toContain("Wochenplan: nicht gelesen");
    expect(b.text).toContain("Quelle nicht gelesen: Wochenplan");
  });
});

describe("contre-épreuve — Kopie forcée (echte_daten AUS) → le juge rougit", () => {
  for (const [name, w] of [["absente", undefined], ["« AN »", "AN"], ["« true »", "true"], ["vide", ""]]) {
    it(`echte_daten ${name} : la copie revient (chronologie comprise), le juge la voit`, () => {
      schalterLeserSetzen(() => ({ ...ECRAN, ...(w === undefined ? {} : { [ECHTE_DATEN]: w }) }));
      appStandMelden(echtStand(), { an: () => true });
      const b = bild();
      expect(b.text).toContain("Verlauf des Dossiers");
      const f = echtPruefen(b, { zeigt: ECHT, nie: KOPIE });
      expect(f.some((x) => /valeur de la Kopie/.test(x))).toBe(true);
      expect(f.some((x) => /data-v2-kopie/.test(x))).toBe(true);
    });
  }
});
