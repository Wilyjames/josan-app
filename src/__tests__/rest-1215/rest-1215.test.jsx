// ============================================================
//  REPRISE 15.12.2026 — hotfix:rest_1215 (les restes des 15 corrections). Base : la carte de la prod (gt2, 1628 clés,
//  hotfix:rest_1215 absente) ; AN = cette carte + hotfix:rest_1215 « an ». DONNÉES INVENTÉES (« Testperson … (erfunden) »).
//   ① R26/R53 : l'Übersicht du Digitaler Zwilling sépare les jours déjà dus de la journée en cours ;
//   ② VerbrauchWoche : l'Abweichung dit sa base (€), sa semaine (KW) et son unité (%) ; sans Schätzung complète,
//      « nicht gemessen » au lieu de « — » ; l'alerte d'en-tête dit la KW de chaque dépassement ;
//   ③ R56 : le protocole du jour séparé — deux relances du même cas ouvert = 2 Erinnerungen, 1 Vorgang (offen), 0 abgeschlossen ;
//   Chaque cas : clé AUS (absente, « aus », autre valeur) → le rendu d'hier (le texte d'aujourd'hui, relevé ici).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import * as SK from "../../lib/schalterKarte.js";

const ZEILEN = { wochen: null };
vi.mock("../../modules/kraftstoff/hooks.js", async (orig) => ({ ...(await orig()), useVerbrauchsWochen: () => ({ wochen: ZEILEN.wochen, laedt: !ZEILEN.wochen, fehler: false, regeln: null }) }));

const { uebersichtLage } = await import("../../modules/tagesbericht/digzwLage.js");
const { default: VerbrauchWoche, VerbrauchAlarm, RestSchaetzung } = await import("../../modules/kraftstoff/components/VerbrauchWoche.jsx");
const { default: AutopilotKarte } = await import("../../modules/tagesbericht/components/AutopilotKarte.jsx");
const restLib = () => import("../../lib/hotfixRest1215.js");   // chargé dans les cas R56 seulement (absent sur la base : rouge là, et là seulement)
const { berlinTag } = await import("../../lib/dates.js");

const PROD = JSON.parse(readFileSync(new URL("./fixtures/carte-prod-gt2-plus5.json", import.meta.url), "utf8"));
const KEY = "hotfix:rest_1215";
const karte = (k) => { _readFromFuerBank(k); SK.schalterLeserSetzen(() => k); };
const AN = { ...PROD, [KEY]: "an" };
const AUS_FORMEN = [PROD, { ...PROD, [KEY]: "aus" }, { ...PROD, [KEY]: "ja" }];
afterEach(() => { karte({}); ZEILEN.wochen = null; });
const R = (C, p) => renderToStaticMarkup(createElement(C, p));

describe("la carte de base", () => {
  it("est la carte de la prod (1628 clés), sans hotfix:rest_1215 ; les clés des corrections déjà posées sont « an »", () => {
    expect(Object.keys(PROD)).toHaveLength(1628);
    expect(PROD[KEY]).toBeUndefined();
    for (const k of ["hotfix:lesbar_1215", "hotfix:periode_jeton_1215", "hotfix:zahlen_1215", "zwilling:digzw_premium_1213"]) expect(PROD[k]).toBe("an");
  });
});

// ---------------------------------------------------------------- ① R26/R53 · Übersicht
const HEUTE = [{ profil_id: "p-a", name: "Testperson A (erfunden)", abgegeben: true }, { profil_id: "p-b", name: "Testperson B (erfunden)", abgegeben: false }];
const lage = (gesamt) => uebersichtLage({ heute: HEUTE, gesehen: new Set(["p-a"]), gesamt, periode: "KW 51" });
describe("① Übersicht du Digitaler Zwilling : jours déjà dus ≠ journée en cours (R26/R53)", () => {
  const G = { soll: 40, erfasst: 32, offen: 8, heuteOffen: 2, quote: 0.8 };
  it("clé AN : « 6 Tage überfällig · 2 heute noch offen » au lieu de « 8 Tage offen im Zeitraum »", () => {
    karte(AN);
    expect(lage(G).status.text).toBe("6\u00a0Tage überfällig · 2 heute noch offen");
    expect(lage({ ...G, offen: 2 }).status.text).toBe("2 heute noch offen, noch nicht fällig");
    expect(lage({ ...G, offen: 1, heuteOffen: 0 }).status.text).toBe("1\u00a0Tag überfällig");
    expect(lage(G).zahlen.find((z) => z.key === "offen").wert).toBe("8");   // le chiffre ne bouge pas : seul le mot dit ce qu'il contient
  });
  it("clé AN, compte du jour absent : le texte d'hier (rien n'est inventé)", () => {
    karte(AN);
    expect(lage({ soll: 40, erfasst: 32, offen: 8, quote: 0.8 }).status.text).toBe("8 Tage offen im Zeitraum");
  });
  for (const k of AUS_FORMEN) {
    it(`clé AUS (${k[KEY] ?? "absente"}) : « 8 Tage offen im Zeitraum », l'objet entier comme hier`, () => {
      karte(k);
      expect(lage(G).status.text).toBe("8 Tage offen im Zeitraum");
      expect(JSON.stringify(lage(G))).not.toContain("überfällig");
    });
  }
});

// ---------------------------------------------------------------- ② VerbrauchWoche
const tage = ["2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13"];
const tagZeilen = tage.map((d) => ({ datumIso: d, fahrten: 0, offen: 0, km: 0, liter: 0, eur: 0 }));
const zeile = (name, extra) => ({ maId: name, name, verbrauch: null, tage: tagZeilen, ausgezahlt: 90, ohnePlan: false, ohneAuto: 0, rest: null, restOhneBeleg: [], ueberSchwelle: false, ausserhalb: { materialabholung: 0, werkstatt: 0, buero: 0, sonstiges: 0, summe: 0 }, ...extra });
const VOLL = zeile("Testperson A (erfunden)", { schaetzung: { fahrten: 4, offen: 0, vollstaendig: true, eur: 80, km: 320, liter: 24, grund: "" }, restSchaetzung: -10, abweichungPz: 12.5, ueberSchwelle: false });
const HALB = zeile("Testperson B (erfunden)", { schaetzung: { fahrten: 3, offen: 1, vollstaendig: false, eur: 30, km: 120, liter: 9, grund: "" }, restSchaetzung: null, abweichungPz: null });
const WEEKS = [{ tag: "KW50 (erfunden)", monday: "2026-12-07", blocks: [] }, { tag: "KW51 (erfunden)", monday: "2026-12-14", blocks: [] }];
const woche = () => { ZEILEN.wochen = [{ weekTag: "KW50 (erfunden)", tage, schwelle: 15, zeilen: [VOLL, HALB] }]; return R(VerbrauchWoche, { lt: { anfragen: [] }, weeks: [WEEKS[0]] }); };
describe("② VerbrauchWoche : un chiffre avec base, semaine et unité ; « nicht gemessen » plutôt qu'un vide", () => {
  it("clé AN : « +12,5 % » puis « von 80,00 € Schätzung · KW 50 » ; la ligne incomplète dit « nicht gemessen » et pourquoi", () => {
    karte(AN);
    const h = woche();
    expect(h).toContain("+12,5 %");
    expect(h).toContain("von 80,00 € Schätzung · KW 50");
    expect(h).toContain("nicht gemessen");
    expect(h).toContain("Schätzung unvollständig");
    expect(h).not.toMatch(/<td class="tnum">—/);
    expect(R(RestSchaetzung, { z: HALB })).toBe('<span class="kfv-leer">nicht gemessen<span class="kfv-quelle">Schätzung unvollständig</span></span>');
    expect(R(RestSchaetzung, { z: { ...HALB, schaetzung: { fahrten: 0, offen: 0, vollstaendig: true, eur: 0 } } })).toContain("keine Fahrt im Plan");
  });
  it("clé AN : l'alerte d'en-tête dit la semaine de chaque dépassement", () => {
    karte(AN);
    ZEILEN.wochen = [{ weekTag: "KW50 (erfunden)", tage, schwelle: 15, zeilen: [{ ...VOLL, abweichungPz: 22.5, ueberSchwelle: true }] }];
    expect(R(VerbrauchAlarm, { weeks: WEEKS })).toContain("Testperson A (erfunden) (+22,5 % · KW 50)");
  });
  for (const k of AUS_FORMEN) {
    it(`clé AUS (${k[KEY] ?? "absente"}) : le rendu d'aujourd'hui (« — », aucun cadre, aucune KW dans l'alerte)`, () => {
      karte(k);
      const h = woche();
      expect(h).toContain("+12,5 %");
      expect(h).not.toContain("Schätzung · KW");
      expect(h).not.toContain("nicht gemessen");
      expect(R(RestSchaetzung, { z: HALB })).toBe('<span class="kfv-leer">—</span>');
      ZEILEN.wochen = [{ weekTag: "KW50 (erfunden)", tage, schwelle: 15, zeilen: [{ ...VOLL, abweichungPz: 22.5, ueberSchwelle: true }] }];
      expect(R(VerbrauchAlarm, { weeks: WEEKS })).toContain("Testperson A (erfunden) (+22,5 %)");
    });
  }
});

// ---------------------------------------------------------------- ③ R56 · le protocole du jour
const JETZT = new Date("2026-12-15T10:00:00Z");
const HEUTE_B = "2026-12-15";
const akt = (id, aktion, vorgang, erledigt, extra = {}) => ({ id, aktion, vorgang_id: vorgang, zustand: "ausgefuehrt", simuliert: false, durch_motor: true, erledigt_am: erledigt, ...extra });
const VERLAUF = {
  aktionen: [
    akt("a1", "erinnern", "v-1", "2026-12-15T07:00:00Z"),
    akt("a2", "erinnern", "v-1", "2026-12-15T09:30:00Z"),   // la seconde relance du MÊME cas ouvert
    akt("a3", "erinnern", "v-1", "2026-12-14T09:30:00Z"),   // hier : hors du jour
    akt("a4", "erinnern", "v-1", "2026-12-15T09:40:00Z", { zustand: "simuliert", simuliert: true }),   // simulée : jamais comptée
    akt("a5", "erinnern", "v-1", "2026-12-15T09:45:00Z", { zustand: "wartet", erledigt_am: null }),   // pas encore faite
  ],
  vorgaenge: [{ id: "v-1", stand: "offen", geschlossen_am: null }, { id: "v-2", stand: "geschlossen", geschlossen_am: "2026-12-14T12:00:00Z" }],
};
describe("③ R56 : deux relances attestées, un dossier, zéro clôture", () => {
  it("autopilotTeile : 2 Erinnerungen, 1 Vorgang (1 offen), 0 abgeschlossen — en UTC comme à Berlin", async () => {
    expect((await restLib()).autopilotTeile(VERLAUF, berlinTag(JETZT), berlinTag)).toEqual({ erinnert: 2, vorgaenge: 1, offen: 1, abgeschlossen: 0 });
    expect(berlinTag(JETZT)).toBe(HEUTE_B);
  });
  it("le jour de Berlin décide : 23:30Z le 14.12 est déjà le 15.12 à Berlin", async () => {
    const v = { aktionen: [akt("b1", "erinnern", "v-1", "2026-12-14T23:30:00Z")], vorgaenge: [{ id: "v-1", stand: "geschlossen", geschlossen_am: "2026-12-14T23:45:00Z" }] };
    expect((await restLib()).autopilotTeile(v, HEUTE_B, berlinTag)).toEqual({ erinnert: 1, vorgaenge: 1, offen: 0, abgeschlossen: 1 });
  });
  it("protocole refusé, illisible ou incomplet : null — jamais 0", async () => {
    for (const v of [null, { fehler: "Keine Berechtigung" }, { aktionen: [] }, "x"]) expect((await restLib()).autopilotTeile(v, HEUTE_B, berlinTag)).toBeNull();
    const z = (await restLib()).autopilotTeileZahlen(null);
    expect(z.map((x) => x.wert)).toEqual([null, null, null]);
    expect(z[0].fuss).toBe("Protokoll nicht gelesen");
  });
  it("clé AN, une exécution du jour : la carte monte les trois tuiles (avant la lecture : « nicht gemessen · wird gelesen »)", () => {
    karte(AN);
    const h = R(AutopilotKarte, { autopilot: { automatisch: 2, warten: 0, einspruch: 0, stunden: 24 } });
    expect(h).toContain("Erinnerungen heute");
    expect(h).toContain("Vorgänge betroffen");
    expect(h).toContain("Vorgänge abgeschlossen");
    expect(h).toContain("wird gelesen");
    expect(h).not.toMatch(/autopilot-rest-[a-z]+"[^>]*>[^<]*<span>[^<]*<\/span><b>0</);
  });
  it("clé AN, aucune exécution du jour : rien de plus (rien n'est lu)", () => {
    karte(AN);
    expect(R(AutopilotKarte, { autopilot: { automatisch: 0, warten: 0, einspruch: 0, stunden: 24 } })).not.toContain("Erinnerungen heute");
  });
  for (const k of AUS_FORMEN) {
    it(`clé AUS (${k[KEY] ?? "absente"}) : la carte d'hier, sans tuile de protocole`, () => {
      karte(k);
      expect(R(AutopilotKarte, { autopilot: { automatisch: 2, warten: 1, einspruch: 0, stunden: 24 } })).not.toContain("autopilot-rest-");
    });
  }
});
