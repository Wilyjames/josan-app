// ============================================================
//  Z1 · t7 (13.12.2026), lignes 144 + 188 — « Mein digitaler Zwilling » lit la file servie PAR PROFIL
//  (zwilling_mein_zwilling_profil_lesen, migration 20261213731000 ; clé zwilling:q2_konzept_1213 + ein_zustand_1213).
//   ① la porte : clé AN → la RPC neuve ; serveur sans elle ou éteint (55000, 42883, PGRST202) → la lecture d'hier ;
//      autre erreur : rendue telle quelle ; le dépôt appelle la bonne RPC, sans argument
//   ② la Vertretung de la file (des profils) dans la forme des cartes d'hier : libellés de profil, jamais une personne
//   ③ rendu réel : AUS (données d'hier) = l'écran d'hier à l'octet ; AN : un Auftrag servi sans la Funktion n'a pas de
//      bouton (« Übernehmen nur durch Träger der Funktion ») ; « über deine Funktion » ; chaque autre geste présent ;
//      ni identifiant technique ni uuid à l'écran
//  Données inventées.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import MeinZwilling from "../components/MeinZwilling.jsx";
import { tagesberichtRepository, _bancClientSetzen } from "../repository.js";
import { Q2_SCHALTER } from "../../zwillingRegler/q2/schalter.js";
import { ZUSTAND_SCHALTER, _zustandZuruecksetzen } from "../../zwillingZustand/zustand.js";
import { meinZwillingProfilLesen, profilAntwort, profilVertretung, profilName } from "../../zwillingRegler/q2/meinZwillingProfil.js";

const karte = (k) => { schalterLeserSetzen(k === undefined ? null : () => k); _readFromFuerBank(k === undefined ? {} : k); };
afterEach(() => { karte(undefined); _zustandZuruecksetzen(); _bancClientSetzen(null); });

const HIER = {   // la réponse d'hier (tagesbericht_mein_zwilling_lesen), données inventées
  heute: "2026-12-09",
  funktionen: [{ funktion_id: "fp", name: "Fuhrpark", als: "haupt" }],
  schritte: [{ kette_id: "funktion_folge:fuhrpark_check:a1", aufgabe_id: "kette:funktion_folge:fuhrpark_check:a1:folge_1", ablauf_id: "fuhrpark_check",
    name: "Fuhrpark-Check", nr: 1, anzahl: 3, titel: "Fahrzeug prüfen", funktion_id: "fp", funktion: "Fuhrpark", frist: "2026-12-11",
    naechster: { nr: 2, funktion_id: "fp", name: "Fuhrpark" } }],
  schritte_gelesen: true,
  auftraege: [{ id: "tba-aaaaaaaa-0001", titel: "Reifen bestellen", funktion: "Fuhrpark", als: "haupt", frist: "2026-12-11T10:00:00Z", empfang: null }],
  signale: [{ typ: "fahrzeug_bedarf", funktion_id: "fp", funktion: "Fuhrpark" }],
  vertretung: { ich_vertrete: [], mich_vertreten: [{ funktion_id: "fp", funktion: "Fuhrpark", rang: 1, name: "Vertreter Fuhrpark", heute: false }] },
};
/** La réponse du serveur, clé AN (forme de zwilling_mein_zwilling_profil_lesen). */
const SERVER = {
  ...HIER,
  schritte: [{ ...HIER.schritte[0], profil: "fuhrpark", vertretung: false, aus_schlange: true },
    { kette_id: "funktion_folge:akte:b1", aufgabe_id: "kette:funktion_folge:akte:b1:folge_1", ablauf_id: "akte", name: "Akte", nr: 1, anzahl: 2,
      titel: "Akte anlegen", funktion_id: "vw", funktion: "Verwaltung", frist: null, naechster: null, ueber_funktion: true }],
  auftraege: [{ ...HIER.auftraege[0], profil: "fuhrpark", aus_schlange: true, nur_traeger: false },
    { id: "tba-cccccccc-0001", titel: "Prüfbericht ansehen", funktion: "Qualitätsprüfung", als: "haupt", frist: null, empfang: null, profil: "fuhrpark", aus_schlange: true, nur_traeger: true },
    { id: "tba-bbbbbbbb-0001", titel: "Akte nachreichen", funktion: "Verwaltung", als: "vertretung", frist: null, empfang: null, ueber_funktion: true }],
  vertretung: { art: "profil", ich_vertrete: [{ profil: "verwaltung", durch: "fuhrpark", datum: "2026-12-09" }],
    mich_vertreten: [{ profil: "fuhrpark", durch: "material", heute: true }] },
  schlange: { ich: ["fuhrpark"], vertreten: ["verwaltung"], gelesen_am: "t" },
};
const AN = { "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an", [ZUSTAND_SCHALTER]: "an", [Q2_SCHALTER]: "an" };
const ohne = (o, k) => { const c = { ...o }; delete c[k]; return c; };
const mz = (k, daten) => { karte(k); return renderToStaticMarkup(createElement(MeinZwilling, { start: daten, heute: "2026-12-09", ich: { kontoId: "k", name: "", drole: "disposition" } })); };
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

describe("① la porte de lecture", () => {
  const repo = (neu, alt = HIER) => {
    const rufe = [];
    return { rufe, meinZwillingProfilLesen: async () => { rufe.push("neu"); return neu; }, meinZwillingLesen: async () => { rufe.push("alt"); return alt; } };
  };
  it("clé AN : la RPC neuve, la Vertretung mise en forme ; serveur sans elle ou éteint : la lecture d'hier ; autre erreur : telle quelle", async () => {
    const r1 = repo(SERVER);
    const a = await meinZwillingProfilLesen(r1);
    expect(r1.rufe).toEqual(["neu"]);
    expect(a.vertretung.mich_vertreten[0]).toMatchObject({ funktion: "Fuhrpark", name: "Materialwirtschaft", heute: true });
    for (const code of ["55000", "42883", "PGRST202"]) {
      const r = repo({ fehler: "x", code });
      expect(await meinZwillingProfilLesen(r), code).toBe(HIER);
      expect(r.rufe).toEqual(["neu", "alt"]);
    }
    const kein = { fehler: "Keine Berechtigung", code: "42501" };
    const r2 = repo(kein);
    expect(await meinZwillingProfilLesen(r2)).toBe(kein);
    expect(r2.rufe).toEqual(["neu"]);
  });
  it("le dépôt appelle le miroir puis zwilling_mein_zwilling_profil_lesen, sans argument (INV 13.12 : la lecture est pure)", async () => {
    const appels = [];
    _bancClientSetzen({ rpc: async (n, a) => { appels.push([n, a]); return { data: SERVER, error: null }; } });
    expect(await tagesberichtRepository.meinZwillingProfilLesen()).toBe(SERVER);
    expect(appels).toEqual([["zwilling_mein_zwilling_spiegeln", {}], ["zwilling_mein_zwilling_profil_lesen", {}]]);
  });
  it("le composant prend la porte sous la clé (AUS : l'appel d'hier, inchangé)", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/components/MeinZwilling.jsx"), "utf8");
    expect(src).toMatch(/lesen \? lesen\(\) : schlangeSchirmeAn\(\) \? meinZwillingProfilLesen\(tagesberichtRepository\) : tagesberichtRepository\.meinZwillingLesen\(\)/);
  });
});

describe("② la Vertretung de la file", () => {
  it("des profils, avec leur libellé ; jamais une personne ; une autre forme passe telle quelle", () => {
    const v = profilVertretung(SERVER.vertretung);
    expect(v.ich_vertrete).toEqual([{ funktion_id: "profil:verwaltung", funktion: "Verwaltung", datum: "2026-12-09", titular: null, profil: "verwaltung" }]);
    expect(v.mich_vertreten[0]).toMatchObject({ funktion_id: "profil:fuhrpark", funktion: "Fuhrpark", name: "Materialwirtschaft", rang: null, heute: true });
    expect(profilVertretung(HIER.vertretung)).toBe(HIER.vertretung);
    expect(profilAntwort(HIER)).toBe(HIER);
    expect(profilName("lnb")).toBe("LN-Management");
    expect(profilName("unbekannt")).toBe("unbekannt");
  });
});

describe("③ rendu réel", () => {
  it("AUS, et AN avec la réponse d'hier : l'écran d'hier à l'octet", () => {
    const hier = mz(ohne(AN, Q2_SCHALTER), HIER);
    expect(mz(ohne(ohne(AN, Q2_SCHALTER), ZUSTAND_SCHALTER), HIER)).toBe(hier);
    expect(mz(AN, HIER)).toBe(hier);
  });
  it("AN : sans la Funktion, pas de bouton Übernehmen (le texte le dit) ; « über deine Funktion » ; les autres gestes ; aucun identifiant", () => {
    const h = mz(AN, profilAntwort(SERVER));
    expect(h).toContain("Übernehmen nur durch Träger der Funktion");
    expect(h).toContain("über deine Funktion");
    const zeile = (id) => h.slice(h.indexOf(`data-auftrag="${id}"`), h.indexOf("</li>", h.indexOf(`data-auftrag="${id}"`)));
    expect(zeile("tba-cccccccc-0001")).not.toContain("<button");
    expect(zeile("tba-aaaaaaaa-0001")).toContain('data-geste="uebernehmen"');
    expect(zeile("tba-bbbbbbbb-0001")).toContain('data-geste="uebernehmen"');
    expect((h.match(/data-geste="erledigt"/g) || []).length).toBe(2);
    for (const t of ["Fahrzeug prüfen", "Akte anlegen", "Verwaltung", "Materialwirtschaft"]) expect(h).toContain(t);
    const sichtbar = h.replace(/<[^>]*>/g, " ");
    expect(sichtbar).not.toMatch(/netz:|kette:|folge_|profil:|tba-|nur_traeger|ueber_funktion/);
    expect(h).not.toMatch(UUID);
  });
  it("les variantes (Premium, D1, Fokus) : même règle — pas de bouton sans la Funktion, AUS à l'octet", () => {
    const VARIANTEN = { premium: { "ui:mein_zwilling_premium_1205": "an" }, d1: { "ui:mein_zwilling_premium_1205": "an", "zwilling:premium_ueberall_1213": "an" },
      fokus: { "zwilling:mein_fokus_1208": "an" } };
    for (const [name, v] of Object.entries(VARIANTEN)) {
      const hier = mz({ ...ohne(AN, Q2_SCHALTER), ...v }, HIER);
      expect(mz({ ...AN, ...v }, HIER), name).toBe(hier);
      const h = mz({ ...AN, ...v }, profilAntwort(SERVER));
      expect(h, name).toContain("Übernehmen nur durch Träger der Funktion");
      expect((h.match(/data-geste="uebernehmen"/g) || []).length, name).toBe(2);
      expect(h.replace(/<[^>]*>/g, " "), name).not.toMatch(/nur_traeger|ueber_funktion|tba-|profil:/);
    }
  });
});
