// ============================================================
//  TAGESBERICHT · E4 — ZIELGESPRÄCH CÔTÉ CLIENT (25.11.2026). Données inventées.
//   ① zielgespraech.js : statut montré, protocole vide, faute du protocole (liste fermée = celle de la migration),
//     bornes de date
//   ② la porte : chaque méthode appelle SA RPC (nom en littéral, présent dans la migration), avec ses paramètres
//   ③ la démo suit le serveur : préparation privée jusqu'à « freigeben », clé hors liste refusée, protocole clos
//     montré à la personne, réponse
//   ④ clé AUS (une des trois absente) : l'écran d'hier — ni « Mein Zielgespräch », ni « Zielgespräche »
//   ⑤ clé AN : « Mein Zielgespräch » (préparation, réponse) ; Zielgespräche de la GF (vue d'ensemble : des dates,
//     aucun chiffre ; carte : protocole sans échelle) ; jamais un <select> natif ; aucune note, aucun rang
//  Pas de DOM : react-dom/server, le cache de requêtes rempli à l'avance.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const Z = vi.hoisted(() => ({ karte: {}, demo: false }));
vi.mock("../../../lib/schalterKarte.js", async (original) => ({ ...(await original()), schalterAn: (k) => Z.karte[k] === "an" }));
vi.mock("../../gemeinsam/enteteModell.js", () => ({ enteteVueAn: () => false, useModulBandMelden: () => {} }));
vi.mock("../../../lib/storage.js", async (original) => ({ ...(await original()), get DEMO() { return Z.demo; }, kontoAktuell: () => "konto-ich" }));
vi.mock("../../dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: async () => ({ konten: null, grund: "lokal" }) }));

import {
  PROTOKOLL_SCHLUESSEL, statusAnzeige, protokollLeer, protokollFehler, planGrenzen, ezBisGrenzen, ZG_ZWECK_SATZ, ZIELGESPRAECH_SCHALTER,
} from "../zielgespraech.js";
import { zielgespraechRepository, _bancZielgespraechClientSetzen, _demoZielgespraechZuruecksetzen } from "../zielgespraechRepository.js";
import { zgSchluessel, zgUebersichtSchluessel } from "../zielgespraechHooks.js";
import { istFehler, KONFLIKT_CODE } from "../repository.js";
import { queryClient } from "../../../data/queryClient.js";
import { tagesberichtZielgespraechAn } from "../schalter.js";
import TagesberichteTeam from "../components/TagesberichteTeam.jsx";
import MeinTagesbericht from "../components/MeinTagesbericht.jsx";
import MeinZielgespraech from "../components/MeinZielgespraech.jsx";
import ZielgespraecheTeam, { GespraechKarte } from "../components/ZielgespraecheTeam.jsx";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", "20261125300000_tagesbericht_zielgespraech.sql"), "utf8");
const HEUTE = "2026-11-24";
const AN = { "tagesbericht:modul": "an", "tagesbericht:ziele": "an", "tagesbericht:zielgespraech": "an" };
const html = (el) => renderToStaticMarkup(el);
const P = { anna: "00000000-0000-4000-8000-0000112540a1", ben: "00000000-0000-4000-8000-0000112540b2" };
const ZID = "00000000-0000-4000-8000-0000112540c1";
const gespraech = (x = {}) => ({ id: "00000000-0000-4000-8000-0000112540d1", profil_id: P.anna, datum: "2026-11-20", termin_ref: null,
  status: "geplant", version: 3, vorbereitet: false, freigegeben_am: null, vorbereitung: { markiert: [], punkte: null }, protokoll: null,
  gefuehrt_am: null, frist_bis: null, nicht_bestaetigt: false, bestaetigt_am: null, stellungnahme: null, stellungnahme_am: null,
  eigen_gf: false, eigen_person: true, ziele: [], ...x });
const PROT = { rueckblick: [{ ziel_id: ZID, text: "Demo: gut vorangekommen" }],
  unterstuetzung: [{ text: "Demo: Schulung", wer: "leitung", bis: "2026-12-15" }],
  entwicklungsziele: [{ titel: "Demo: Abrechnung lernen", beschreibung: null, messart: "meilensteine", bis: "2027-06-30", schritte: ["Demo: Kurs"] }],
  vereinbarungen: "Demo: in drei Monaten kurz sprechen" };

let aufrufe;
beforeEach(() => {
  Z.karte = {}; Z.demo = false;
  aufrufe = [];
  _bancZielgespraechClientSetzen({ rpc: async (name, args) => { aufrufe.push([name, args]); return { data: { ok: true }, error: null }; } });
  queryClient.clear();
  _demoZielgespraechZuruecksetzen();
});
afterEach(() => { _bancZielgespraechClientSetzen(null); queryClient.clear(); });

describe("① zielgespraech.js", () => {
  it("la liste fermée du protocole = celle de la migration ; la clé", () => {
    expect(MIG).toContain(`array['${PROTOKOLL_SCHLUESSEL.join("', '")}']`);
    expect(ZIELGESPRAECH_SCHALTER).toBe("tagesbericht:zielgespraech");
  });
  it("statut montré : vorbereitet, nicht bestätigt", () => {
    expect(statusAnzeige({ status: "geplant", vorbereitet: true }).key).toBe("vorbereitet");
    expect(statusAnzeige({ status: "gefuehrt", nicht_bestaetigt: true })).toEqual({ key: "nicht_bestaetigt", label: "nicht bestätigt" });
    expect(statusAnzeige({ status: "bestaetigt" }).label).toBe("bestätigt");
    expect(statusAnzeige(null)).toEqual({ key: null, label: "" });
  });
  it("protocole : vide, fautes nommées (clé hors liste, wer, Messart, bis), juste", () => {
    expect(protokollLeer({})).toBe(true);
    expect(protokollLeer({ vereinbarungen: "  " })).toBe(true);
    expect(protokollLeer(PROT)).toBe(false);
    expect(protokollFehler(PROT, HEUTE)).toBeNull();
    expect(protokollFehler({ ...PROT, note: 2 }, HEUTE)).toMatch(/Feld nicht vorgesehen: note/);
    expect(protokollFehler({ unterstuetzung: [{ text: "x", wer: "kollege" }] }, HEUTE)).toMatch(/wer/);
    expect(protokollFehler({ entwicklungsziele: [{ titel: "x", messart: "messpunkt", bis: "2027-06-30" }] }, HEUTE)).toMatch(/Meilensteine/);
    expect(protokollFehler({ entwicklungsziele: [{ titel: "x", messart: "janein", bis: "2026-11-30" }] }, HEUTE)).toMatch(/14 Tagen/);
    expect(protokollFehler({ rueckblick: [{ ziel_id: ZID, text: "" }] }, HEUTE)).toMatch(/Rückblick/);
  });
  it("bornes : planen −30 / +365 ; Entwicklungsziel +14 / +386", () => {
    expect(planGrenzen(HEUTE)).toEqual({ min: "2026-10-25", max: "2027-11-24" });
    expect(ezBisGrenzen(HEUTE)).toEqual({ min: "2026-12-08", max: "2027-12-15" });
  });
});

describe("② la porte : une RPC par méthode, nom en littéral", () => {
  it("lesen, uebersicht, schreiben", async () => {
    await zielgespraechRepository.lesen();
    await zielgespraechRepository.lesen({ profil: P.anna });
    await zielgespraechRepository.uebersicht();
    const op = { art: "freigeben", id: ZID, version: 2 };
    await zielgespraechRepository.schreiben(op);
    expect(aufrufe).toEqual([
      ["tagesbericht_zielgespraech_lesen", { p_profil: null }],
      ["tagesbericht_zielgespraech_lesen", { p_profil: P.anna }],
      ["tagesbericht_zielgespraeche_uebersicht", undefined],
      ["tagesbericht_zielgespraech_schreiben", { p_op: op }],
    ]);
    const quelle = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/zielgespraechRepository.js"), "utf8");
    const genannt = [...quelle.matchAll(/supabase\.rpc\("([a-z_]+)"/g)].map((m) => m[1]).sort();
    expect(genannt).toEqual(["tagesbericht_zielgespraech_lesen", "tagesbericht_zielgespraech_schreiben", "tagesbericht_zielgespraeche_uebersicht"]);
    for (const n of genannt) expect(MIG, n).toContain(`create or replace function public.${n}(`);
  });
  it("version périmée : le serveur lève PT409 → l'écran reçoit KONFLIKT_CODE (le conflit habituel)", async () => {
    _bancZielgespraechClientSetzen({ rpc: async () => ({ data: null, error: { message: "Ein anderes Gerät war schneller — bitte neu laden", code: "PT409" } }) });
    expect(await zielgespraechRepository.schreiben({ art: "freigeben", id: ZID, version: 1 }))
      .toEqual({ fehler: "Ein anderes Gerät war schneller — bitte neu laden", code: KONFLIKT_CODE });
  });
  it("un refus du serveur → { fehler, code }", async () => {
    _bancZielgespraechClientSetzen({ rpc: async () => ({ data: null, error: { message: "Zielgespräche sind ausgeschaltet", code: "42501" } }) });
    const r = await zielgespraechRepository.lesen();
    expect(istFehler(r)).toBe(true);
    expect(r).toMatchObject({ fehler: "Zielgespräche sind ausgeschaltet", code: "42501" });
  });
});

describe("③ la démo suit le serveur", () => {
  it("planen → préparation privée → freigeben → protocole (clé hors liste refusée) → abschließen → bestätigen", async () => {
    Z.demo = true;
    const id = "00000000-0000-4000-8000-0000112540e1";
    const heute = new Date().toISOString().slice(0, 10);
    const g = await zielgespraechRepository.schreiben({ art: "planen", id, profil_id: "demo-person", datum: heute });
    expect(g).toMatchObject({ status: "geplant", version: 1 });
    expect(await zielgespraechRepository.schreiben({ art: "planen", id: id + "x", profil_id: "demo-person", datum: heute })).toMatchObject({ code: "22023" });
    const v = await zielgespraechRepository.schreiben({ art: "vorbereiten", id, version: 1, punkte: "Demo: Weiterbildung" });
    expect(v.vorbereitung.punkte).toBe("Demo: Weiterbildung");
    const gf = await zielgespraechRepository.lesen({ profil: "demo-person" });
    expect(gf.gespraeche[0].vorbereitung, "la GF ne lit pas avant freigeben").toBeNull();
    await zielgespraechRepository.schreiben({ art: "freigeben", id, version: 2 });
    expect((await zielgespraechRepository.lesen({ profil: "demo-person" })).gespraeche[0].vorbereitung.punkte).toBe("Demo: Weiterbildung");
    expect(await zielgespraechRepository.schreiben({ art: "protokoll", id, version: 3, note: 1 })).toMatchObject({ code: "22023" });
    expect(await zielgespraechRepository.schreiben({ art: "protokoll", id, version: 2, vereinbarungen: "x" })).toMatchObject({ code: KONFLIKT_CODE });
    expect(await zielgespraechRepository.schreiben({ art: "abschliessen", id, version: 3 })).toMatchObject({ code: "22023" });   // vide
    await zielgespraechRepository.schreiben({ art: "protokoll", id, version: 3, vereinbarungen: "Demo: Termin in drei Monaten" });
    const z = await zielgespraechRepository.schreiben({ art: "abschliessen", id, version: 4 });
    expect(z.status).toBe("gefuehrt");
    expect((await zielgespraechRepository.lesen()).gespraeche[0].protokoll.vereinbarungen).toBe("Demo: Termin in drei Monaten");
    expect((await zielgespraechRepository.schreiben({ art: "bestaetigen", id, version: 5 })).status).toBe("bestaetigt");
  });
});

describe("④ clé AUS : l'écran d'hier", () => {
  it("une des trois clés absente → rien de monté, aucune requête E4", () => {
    for (const k of [{}, { "tagesbericht:modul": "an", "tagesbericht:ziele": "an" },
      { "tagesbericht:modul": "an", "tagesbericht:zielgespraech": "an" }, { "tagesbericht:ziele": "an", "tagesbericht:zielgespraech": "an" },
      { ...AN, "tagesbericht:zielgespraech": "aus" }]) {
      Z.karte = k;
      expect(tagesberichtZielgespraechAn(), JSON.stringify(k)).toBe(false);
      expect(html(createElement(MeinTagesbericht, { heute: HEUTE })), JSON.stringify(k)).not.toContain("Mein Zielgespräch");
      expect(html(createElement(TagesberichteTeam, { heute: HEUTE, start: "ziele" })), JSON.stringify(k)).not.toContain("Zielgespräche");
    }
    expect(aufrufe.filter(([n]) => n.startsWith("tagesbericht_zielgespraech"))).toEqual([]);
  });
});

describe("⑤ clé AN", () => {
  it("Mein Tagesbericht monte « Mein Zielgespräch » ; Tagesberichte Team (Ziele) monte « Zielgespräche »", () => {
    Z.karte = AN;
    expect(tagesberichtZielgespraechAn()).toBe(true);
    expect(html(createElement(MeinTagesbericht, { heute: HEUTE }))).toContain("Mein Zielgespräch");
    expect(html(createElement(MeinTagesbericht, { heute: HEUTE, nurLesen: true, profil: P.ben }))).not.toContain("Mein Zielgespräch");
    expect(html(createElement(TagesberichteTeam, { heute: HEUTE, start: "ziele" }))).toContain("Zielgespräche");
  });
  it("la personne : préparation privée (cases, Meine Punkte, freigeben) ; puis le protocole clos et la réponse ; aucun <select>, aucune note", () => {
    Z.karte = AN;
    queryClient.setQueryData(zgSchluessel(null), { heute: HEUTE, profil_id: P.anna, darf_planen: false, gespraeche: [gespraech()] });
    let m = html(createElement(MeinZielgespraech, { heute: HEUTE, profilId: P.anna, offenStart: true }));
    expect(m).toContain("Zielgespräch am 20.11.2026");
    expect(m).toContain("Für das Gespräch freigeben");
    expect(m).toContain("Privat");
    expect(m).toContain(ZG_ZWECK_SATZ.slice(0, 30));
    queryClient.setQueryData(zgSchluessel(null), { heute: HEUTE, profil_id: P.anna, darf_planen: false,
      gespraeche: [gespraech({ status: "gefuehrt", gefuehrt_am: "2026-11-20", frist_bis: "2026-12-04", protokoll: PROT, version: 6 })] });
    m = html(createElement(MeinZielgespraech, { heute: HEUTE, profilId: P.anna, offenStart: true }));
    expect(m).toContain("Protokoll bestätigen");
    expect(m).toContain("Stellungnahme senden");
    expect(m).toContain("04.12.2026");
    expect(m).toContain("Demo: Abrechnung lernen");
    expect(m).not.toContain("Für das Gespräch freigeben");
    expect(m).not.toMatch(/<select/);
    expect(m).not.toMatch(/Note\b|Rang|Skala|Punktzahl|Sterne|Prämie|Bonus/);
    // nicht bestätigt : plus de réponse
    queryClient.setQueryData(zgSchluessel(null), { heute: HEUTE, profil_id: P.anna, darf_planen: false,
      gespraeche: [gespraech({ status: "gefuehrt", gefuehrt_am: "2026-11-01", frist_bis: "2026-11-15", nicht_bestaetigt: true, protokoll: PROT })] });
    m = html(createElement(MeinZielgespraech, { heute: HEUTE, profilId: P.anna, offenStart: true }));
    expect(m).toContain("nicht bestätigt");
    expect(m).not.toContain("Protokoll bestätigen");
  });
  it("TB-3 · « Stellungnahme senden » fermé dit pourquoi au doigt : ligne tb-hinweis visible (texte du title, motif du serveur), aria-describedby", () => {
    Z.karte = AN;
    queryClient.setQueryData(zgSchluessel(null), { heute: HEUTE, profil_id: P.anna, darf_planen: false,
      gespraeche: [gespraech({ status: "gefuehrt", gefuehrt_am: "2026-11-20", frist_bis: "2026-12-04", protokoll: PROT, version: 6 })] });
    const m = html(createElement(MeinZielgespraech, { heute: HEUTE, profilId: P.anna, offenStart: true }));
    const MOTIV = "Stellungnahme: Text (1 bis 2000 Zeichen)";
    expect(MIG, "le motif vient du serveur, rien d'inventé").toContain("Eingabe ungültig — " + MOTIV);
    const knopf = (m.match(/<button[^>]*>Stellungnahme senden<\/button>/) || [""])[0];
    expect(knopf).toMatch(/disabled=""/);
    expect(knopf).toContain('title="' + MOTIV + '"');
    const zu = (knopf.match(/aria-describedby="([^"]+)"/) || [])[1];
    expect(zu, "le bouton fermé nomme sa ligne").toBeTruthy();
    expect(m).toContain('<span id="' + zu + '" class="tb-hinweis" data-anker="tagesbericht.zielgespraech.grund">' + MOTIV + "</span>");
    // « Protokoll bestätigen », ouvert : aucun describedby
    expect((m.match(/<button[^>]*>Protokoll bestätigen<\/button>/) || [""])[0]).not.toContain("aria-describedby");
  });
  it("la GF : vue d'ensemble (nom, dates, statut — aucun chiffre) ; carte : préparation seulement freigegeben, éditeur sans échelle", () => {
    Z.karte = AN;
    queryClient.setQueryData(zgUebersichtSchluessel(), { heute: HEUTE, darf_planen: true, personen: [
      { profil_id: P.anna, letztes: "2025-11-20", naechstes: "2026-11-27", status: "vorbereitet" },
      { profil_id: P.ben, letztes: null, naechstes: null, status: null }] });
    const u = html(createElement(ZielgespraecheTeam, { heute: HEUTE, namen: { [P.anna]: "Anna Demo", [P.ben]: "Ben Demo" } }));
    expect(u).toContain("Anna Demo");
    expect(u).toContain("27.11.2026");
    expect(u).toContain("vorbereitet");
    expect(u.indexOf("Anna Demo")).toBeLessThan(u.indexOf("Ben Demo"));
    expect(u).not.toContain(P.anna);
    const ziele = [{ id: ZID, art: "funktion", titel: "Demo: LN vollständig" }];
    const titel = new Map([[ZID, "Demo: LN vollständig"]]);
    const k1 = html(createElement(GespraechKarte, { g: gespraech({ eigen_gf: true, eigen_person: false, vorbereitung: null, protokoll: {} }), heute: HEUTE, ziele, titel, schreiben: async () => ({}) }));
    expect(k1).toContain("noch nicht freigegeben");
    expect(k1).toContain("Gespräch abschließen");
    expect(k1).toContain("Entwicklungsziel vorschlagen");
    expect(k1).not.toMatch(/<select/);
    expect(k1).not.toMatch(/Note\b|Rang|Skala|Punktzahl|Sterne|Prämie|Bonus|Gesamteindruck/);
    const k2 = html(createElement(GespraechKarte, { g: gespraech({ eigen_gf: true, eigen_person: false, vorbereitet: true, freigegeben_am: "2026-11-19",
      vorbereitung: { markiert: [ZID], punkte: "Demo: Wunsch Weiterbildung" }, protokoll: {} }), heute: HEUTE, ziele, titel, schreiben: async () => ({}) }));
    expect(k2).toContain("Demo: Wunsch Weiterbildung");
    expect(k2).toContain("Demo: LN vollständig");
    // l'Administrator (eigen_gf faux) : lecture seule
    const k3 = html(createElement(GespraechKarte, { g: gespraech({ eigen_gf: false, eigen_person: false, status: "bestaetigt", protokoll: PROT, gefuehrt_am: "2026-11-20" }),
      heute: HEUTE, ziele, titel, schreiben: async () => ({}) }));
    expect(k3).not.toContain("Gespräch abschließen");
    expect(k3).not.toContain("Verschieben");
    expect(k3).toContain("Demo: in drei Monaten kurz sprechen");
  });
});
