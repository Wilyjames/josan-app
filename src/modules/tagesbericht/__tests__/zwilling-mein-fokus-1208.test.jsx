// ============================================================
//  M3 hotfix (08.12) — « Mein digitaler Zwilling · Fokus » (clé client zwilling:mein_fokus_1208). Rendu statique + logique.
//   ① clé AUS (absente, « aus », « AN », « true ») : le rendu d'avant À L'OCTET (standard et premium, profil-schritte AN) ;
//   ② logique : statut de Frist (überfällig / heute / Woche / später / ohne), tri par Frist, groupes par Vorgang, doublon
//      moteur / jumeau écarté, Aufträge übernommen hors liste ;
//   ③ clé AN : les tuiles comptent EXACTEMENT ce qui est listé (jamais « nichts bei dir » au-dessus d'une liste) ; un seul
//      « Erledigt » léger par carte, le relais dans le menu ; toute la largeur (data-fokus) ; états vide / sans fonction / échec.
//  Données inventées.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import MeinZwilling, { MZ_LEER, MZ_TITEL, MZ_SATZ } from "../components/MeinZwilling.jsx";
import MeinZwillingFokus, { MZF_RUHE_TITEL } from "../components/MeinZwillingFokus.jsx";
import { fristStatus, fokusEintraege, fokusZahlen, fokusGruppen } from "../meinZwillingFokus.js";
import { ZUSTAENDE } from "./mein-zwilling-premium-daten.js";
import { ErfassungsStandAnsicht } from "../components/ErfassungsStand.jsx";
import { breitAttr, breitStil, BREIT_CSS } from "../bueroBreite.jsx";

const H = "2026-12-08";   // un mardi
const BASIS = { "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an", "zwilling:mein_profil_schritte_1208": "an" };
const mit = (o) => schalterLeserSetzen(() => ({ ...BASIS, ...o }));
afterEach(() => { schalterLeserSetzen(null); });

const netz = (vorgang, name, nr, titel, frist, extra = {}) => ({ vorgang, ablauf: vorgang, name, nr, anzahl: 4, titel, frist, funktion: "Buchhaltung", via: "funktion", ...extra });
const SCHRITT = { kette_id: "k", aufgabe_id: "kette:k:folge_3", ablauf_id: "ust", name: "Monatliche Umsatzsteuer und BWA", nr: 3, anzahl: 4,
  titel: "Ausgangsrechnungen zuordnen", funktion_id: "buchhaltung", funktion: "Buchhaltung", frist: "2026-12-08", naechster: { nr: 4, funktion_id: "steuer", name: "Steuer" } };
const DATEN = { heute: H, funktionen: [{ funktion_id: "buchhaltung", name: "Buchhaltung & Digitalisierung", als: "haupt" }], schritte: [SCHRITT], schritte_gelesen: true,
  auftraege: [{ id: "a1", titel: "Belege nachfordern", funktion: "Buchhaltung", als: "haupt", frist: "2026-12-11T10:00:00Z", empfang: null },
    { id: "a2", titel: "Schon übernommen", funktion: "Buchhaltung", frist: "2026-12-09", empfang: { art: "uebernommen", von_mir: true } }],
  signale: [], vertretung: { ich_vertrete: [], mich_vertreten: [] } };
const NETZ = [
  netz("v1", "Jahresabschluss und Bilanz", 4, "Konten abstimmen", "2026-12-04"),
  netz("v2", "Monatliche Umsatzsteuer und BWA", 3, "Ausgangsrechnungen zuordnen", "2026-12-08"),   // = SCHRITT : pas répété
  netz("v3", "Kasse", 1, "Kassenbuch prüfen", "2026-12-20"),
  netz("v4", "Kasse", 2, "Kassenbuch abschließen", null),
];
const fokus = (daten, netzStart = NETZ, extra = {}) => renderToStaticMarkup(
  <MeinZwillingFokus daten={daten} heute={H} titel={MZ_TITEL} satz={MZ_SATZ} leerText={MZ_LEER} netzStart={netzStart} {...extra} />);
const zahl = (h, k) => Number((new RegExp(`data-zahl="${k}"[^>]*><strong>(\\d+)<`).exec(h) || [])[1]);

describe("① clé AUS : le rendu d'avant", () => {
  for (const premium of [false, true]) {
    it(`${premium ? "premium" : "standard"} : absente = « aus » = « AN » = « true »`, () => {
      const ui = premium ? { "ui:mein_zwilling_premium_1205": "an" } : {};
      const rendu = (d) => renderToStaticMarkup(<MeinZwilling start={d} heute="2026-12-09" netzLesen={async () => ({ schritte: [] })} />);
      mit(ui);
      const vorher = [rendu(ZUSTAENDE.fuhrpark), rendu(DATEN), rendu({ ...DATEN, funktionen: [], schritte: [] }), rendu({ fehler: "x" })];
      for (const v of ["aus", "AN", "true"]) {
        mit({ ...ui, "zwilling:mein_fokus_1208": v });
        expect([rendu(ZUSTAENDE.fuhrpark), rendu(DATEN), rendu({ ...DATEN, funktionen: [], schritte: [] }), rendu({ fehler: "x" })], v).toEqual(vorher);
      }
      expect(vorher.join("")).not.toContain("tb-mzf");
    });
  }
});

describe("② la logique", () => {
  it("statut de Frist par rapport au jour du serveur (semaine ISO, lundi → dimanche)", () => {
    expect(fristStatus("2026-12-07", H)).toBe("ueberfaellig");
    expect(fristStatus("2026-12-08T09:00:00Z", H)).toBe("heute");
    expect(fristStatus("2026-12-13", H)).toBe("woche");   // dimanche
    expect(fristStatus("2026-12-14", H)).toBe("spaeter");   // lundi suivant
    expect(fristStatus(null, H)).toBe("ohne");
    expect(fristStatus("2026-12-07", "")).toBe("ohne");
  });
  it("à plat, triés par Frist ; doublon moteur écarté ; Auftrag übernommen hors liste ; compteurs = la liste", () => {
    const e = fokusEintraege({ schritte: DATEN.schritte, netz: NETZ, auftraege: DATEN.auftraege }, H);
    expect(e.map((x) => x.key)).toEqual(["n:v1", "a:kette:k:folge_3", "t:a1", "n:v3", "n:v4"]);
    expect(e.map((x) => x.status)).toEqual(["ueberfaellig", "heute", "woche", "spaeter", "ohne"]);
    expect(fokusZahlen(e)).toEqual({ offen: 5, ueberfaellig: 1, heute: 1, woche: 2 });
    expect(fokusGruppen(e).map((g) => [g.vorgang, g.eintraege.length])).toEqual([
      ["Jahresabschluss und Bilanz", 1], ["Monatliche Umsatzsteuer und BWA", 1], ["Auftrag", 1], ["Kasse", 2]]);
  });
});

describe("③ clé AN : l'écran", () => {
  it("toute la largeur ; les tuiles comptent ce qui est listé ; pas de « nichts bei dir » au-dessus d'une liste", () => {
    const h = fokus(DATEN);
    expect(h).toContain('data-fokus="ja"');
    expect(h).toContain("max-width:none");
    expect([zahl(h, "offen"), zahl(h, "ueberfaellig"), zahl(h, "heute"), zahl(h, "woche")]).toEqual([5, 1, 1, 2]);
    expect((h.match(/class="tb-mzf-schritt"/g) || []).length).toBe(5);
    expect(h).not.toContain("Heute liegt nichts bei dir");
    expect(h).not.toContain(MZF_RUHE_TITEL);
    expect(h).toContain("Überfällig · 04.12.");
    expect(h).toContain("Heute fällig");
    expect(h).toContain("Fr 11.12.");
    expect(h).toContain("Ohne Frist");
    expect(h).toContain("1 Auftrag/Aufträge übernommen");
  });
  it("un « Erledigt » léger par étape ; le relais dans le menu ; « Übernehmen » pour l'Auftrag", () => {
    const h = fokus(DATEN);
    expect((h.match(/data-geste="erledigt"/g) || []).length).toBe(1);
    expect((h.match(/data-geste="netz-erledigt"/g) || []).length).toBe(3);
    expect((h.match(/data-geste="uebernehmen"/g) || []).length).toBe(1);
    expect(h).not.toContain("tb-knopf-prim");
    expect(h).toMatch(/<details class="tb-mzf-menue">[\s\S]*data-geste="weitergeben"/);
    expect((h.match(/class="tb-mzf-menue"/g) || []).length).toBe(1);
  });
  it("rien en cours : « Alles erledigt », pas de tuiles ; sans fonction : le texte d'hier ; chargement ; échec ; moteur illisible", () => {
    const ruhe = fokus({ ...DATEN, schritte: [], auftraege: [] }, []);
    expect(ruhe).toContain(MZF_RUHE_TITEL);
    expect(ruhe).not.toContain("data-zahl");
    expect(ruhe).toContain("Vertretung: in den nächsten 14 Tagen nichts eingetragen.");
    expect(fokus({ ...DATEN, funktionen: [], schritte: [], auftraege: [] }, [])).toContain(MZ_LEER);
    expect(fokus(null, [])).toContain("Wird geladen");
    expect(fokus({ fehler: "x" }, [], { fehlerKnoten: <p data-t="nicht-gelesen">nicht gelesen</p> })).toContain('data-t="nicht-gelesen"');
    const ohneNetz = renderToStaticMarkup(<MeinZwillingFokus daten={DATEN} heute={H} titel={MZ_TITEL} satz={MZ_SATZ} netzLesen={async () => ({})} />);
    expect(ohneNetz).not.toContain("data-schritt-ende");   // clé schritt_ende AUS : le moteur n'est pas lu
  });
  it("par MeinZwilling sous la clé : le Fokus est monté (même lecture, mêmes gestes)", () => {
    mit({ "zwilling:mein_fokus_1208": "an", "ui:mein_zwilling_premium_1205": "an" });
    const h = renderToStaticMarkup(<MeinZwilling start={DATEN} heute={H} netzLesen={async () => ({ schritte: [] })} />);
    expect(h).toContain('data-fokus="ja"');
    expect(h).not.toContain("tb-mzp-");
    expect(zahl(h, "offen")).toBe(2);
  });
});

describe("④ Büro-Breite (même clé) : les écrans du module", () => {
  it("AUS : ni attribut ni feuille (Stand rendu à l'octet) ; AN : data-breit et la feuille en dernier enfant", () => {
    const stand = () => renderToStaticMarkup(<ErfassungsStandAnsicht stand={null} laedt />);
    mit({ "tagesbericht:design": "an" });
    const vorher = stand();
    expect(breitAttr()).toEqual({}); expect(breitStil()).toBe(null);
    for (const v of ["aus", "AN", "true"]) { mit({ "tagesbericht:design": "an", "zwilling:mein_fokus_1208": v }); expect(stand(), v).toBe(vorher); }
    mit({ "tagesbericht:design": "an", "zwilling:mein_fokus_1208": "an" });
    const h = stand();
    expect(h).toContain('data-breit="ja"');
    expect(h.endsWith(`<style data-anker="buero-breite">${BREIT_CSS}</style></div>`)).toBe(true);
    expect(BREIT_CSS).toContain("--tbd-breite:none");
  });
});
