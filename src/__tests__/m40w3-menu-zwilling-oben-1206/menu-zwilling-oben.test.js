// ============================================================
//  HOTFIX 06.12 — clé ui:zwilling_menue_oben_1206 : le groupe du module Tagesbericht EN HAUT du menu.
//   AUS (absente, « aus », autre valeur, carte illisible) : tagesberichtNav et gruppenOrdnen rendent le menu d'hier
//     (banc de paires : même sortie qu'avec la carte sans la clé, même tableau quand rien n'est à peindre) ;
//   AN : groupe en tête, ordre Leitwerk (le Ressort ; ce nom depuis le 24.12., avant « Digitaler Zwilling ») · Mein digitaler Zwilling · Mein Tagesbericht · Stand, avec et sans
//     « Nach Nutzung ordnen », profil Leitung et profil Büro sans Leitung ; aucune entrée ajoutée ni retirée.
//   MOBBAR (décision M3 06.12, option a) : la barre du bas du téléphone est la MÊME clé AN et AUS, avec et sans usage
//     mesuré, Leitung et Büro, 3 et 4 entrées, vue ouverte ou non.
//  Données inventées, aucun nom de personne.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { tagesberichtNav, tagesberichtSchalterStand } from "../../modules/tagesbericht/schalter.js";
import { gruppenOrdnen, mobbarAnsichten } from "../../lib/menue.js";
import { zwillingGruppeNachOben, istZwillingGruppe, ZWILLING_MENUE_OBEN_SCHALTER } from "../../lib/zwillingMenueOben1206.js";

afterEach(() => { schalterLeserSetzen(null); });
const K = ZWILLING_MENUE_OBEN_SCHALTER;
const BASIS = { "tagesbericht:modul": "an", "tagesbericht:erinnerung": "an", "zwilling:mein_zwilling_1205": "an", "ui:ressort_zwilling_1205": "an" };
const karte = (k) => schalterLeserSetzen(k === null ? null : () => k);
const nav0 = () => [
  ["START", [["start", "Start", "i"]]],
  ["PLANUNG", [["plan", "Wochenplan", "i"], ["unbest", "Bestätigungen", "i"]]],
  ["FUHRPARK", [["fzliste", "Fahrzeuge", "i"]]],
  ["KONTO", [["konto", "Mein Konto", "i"]]],
];
const LEITUNG = ["start", "plan", "unbest", "fzliste", "konto", "tagesbericht", "tagesberichte_team", "tagesbericht_stand", "mein_zwilling"];
const BUERO = ["start", "plan", "unbest", "fzliste", "konto", "tagesbericht", "mein_zwilling"];
const GEMESSEN = { gemessen: true, jeAnsicht: { fzliste: 9, plan: 5 } };
const OHNE = { gemessen: false, jeAnsicht: {} };
const menue = (allow, nutzung, an) => gruppenOrdnen(tagesberichtNav(nav0(), allow, "i"), nutzung, { an });
const ids = (nav) => nav.map((g) => [g[0], g[1].map((it) => it[0])]);
const labels = (g) => g[1].map((it) => it[1]);

describe("AUS : le menu d'hier (paires)", () => {
  const aus = [null, {}, BASIS, { ...BASIS, [K]: "aus" }, { ...BASIS, [K]: "AN" }, { ...BASIS, [K]: true }];
  for (const [i, k] of aus.entries()) {
    for (const [profil, allow] of [["Leitung", LEITUNG], ["Büro", BUERO]]) {
      for (const [nn, nutzung, an] of [["nach Nutzung, gemessen", GEMESSEN, true], ["nach Nutzung, ohne Mesure", OHNE, true], ["sans tri", GEMESSEN, false]]) {
        it(`carte ${i} · ${profil} · ${nn}`, () => {
          karte(k && k[K] !== undefined ? { ...k, [K]: undefined } : k);
          const gestern = JSON.stringify(menue(allow, nutzung, an));
          karte(k);
          expect(JSON.stringify(menue(allow, nutzung, an))).toBe(gestern);
        });
      }
    }
  }
  it("tableau reçu rendu tel quel (même référence) sans groupe du module", () => {
    karte({ [K]: "aus" });
    const n = nav0();
    expect(zwillingGruppeNachOben(n)).toBe(n);
    karte({ [K]: "an" });
    expect(zwillingGruppeNachOben(n)).toBe(n);
  });
  it("AUS : le groupe reste juste avant « Mein Konto », ordre d'hier", () => {
    karte(BASIS);
    const n = menue(LEITUNG, OHNE, true);
    expect(n.map((g) => g[0])).toEqual(["START", "PLANUNG", "FUHRPARK", "TAGESBERICHT", "KONTO"]);
    expect(n[3][1].map((it) => it[0])).toEqual(["tagesbericht", "mein_zwilling", "tagesberichte_team", "tagesbericht_stand"]);
  });
  it("repeinte : la valeur d'hier sans la clé", () => {
    karte(BASIS); const v = tagesberichtSchalterStand();
    karte({ ...BASIS, [K]: "aus" }); expect(tagesberichtSchalterStand()).toBe(v);
    karte({ ...BASIS, [K]: "an" }); expect(tagesberichtSchalterStand()).toBe(v + 64);
    karte({ [K]: "an" }); expect(tagesberichtSchalterStand()).toBe(0);
  });
});

describe("AN : le groupe en tête", () => {
  const AN = { ...BASIS, [K]: "an" };
  for (const [nn, nutzung, an] of [["nach Nutzung, gemessen", GEMESSEN, true], ["nach Nutzung, ohne Mesure", OHNE, true], ["sans tri", GEMESSEN, false], ["sans tri, ohne", OHNE, false]]) {
    it(`Leitung · ${nn}`, () => {
      karte(AN);
      const n = menue(LEITUNG, nutzung, an);
      expect(n[0][0]).toBe("TAGESBERICHT");
      expect(n[0][1].map((it) => it[0])).toEqual(["tagesberichte_team", "mein_zwilling", "tagesbericht", "tagesbericht_stand"]);
      expect(labels(n[0])).toEqual(["Leitwerk", "Mein digitaler Zwilling", "Mein Tagesbericht", "Tagesbericht · Stand"]);
      expect(n.filter(istZwillingGruppe)).toHaveLength(1);
      // les autres groupes : ceux d'hier, dans l'ordre d'hier (tri compris)
      karte(BASIS);
      const gestern = menue(LEITUNG, nutzung, an).filter((g) => g[0] !== "TAGESBERICHT");
      expect(ids(n.slice(1))).toEqual(ids(gestern));
    });
    it(`Büro sans Leitung · ${nn}`, () => {
      karte(AN);
      const n = menue(BUERO, nutzung, an);
      expect(n[0][1].map((it) => it[0])).toEqual(["mein_zwilling", "tagesbericht"]);
      expect(labels(n[0])).toEqual(["Mein digitaler Zwilling", "Mein Tagesbericht"]);
      expect(n.flatMap((g) => g[1]).some((it) => it[0] === "tagesberichte_team" || it[0] === "tagesbericht_stand")).toBe(false);
    });
  }
  it("même avec un usage mesuré énorme ailleurs, le groupe reste premier", () => {
    karte(AN);
    const n = menue(LEITUNG, { gemessen: true, jeAnsicht: { fzliste: 999, plan: 500, start: 100 } }, true);
    expect(n[0][0]).toBe("TAGESBERICHT");
    expect(n[n.length - 1][0]).toBe("KONTO");
  });
  it("libellé Team d'hier quand ui:ressort_zwilling_1205 est AUS (rien renommé)", () => {
    karte({ ...AN, "ui:ressort_zwilling_1205": undefined });
    const n = menue(LEITUNG, OHNE, true);
    expect(labels(n[0])[0]).toBe("Tagesberichte Team");
  });
  it("aucune entrée ajoutée ni retirée par rapport à AUS", () => {
    for (const allow of [LEITUNG, BUERO]) {
      karte(BASIS); const a = menue(allow, GEMESSEN, true).flatMap((g) => g[1].map((it) => it.join("|"))).sort();
      karte(AN); const b = menue(allow, GEMESSEN, true).flatMap((g) => g[1].map((it) => it.join("|"))).sort();
      expect(b).toEqual(a);
    }
  });
  it("rejeu : tagesberichtNav sur un menu déjà peint ne double rien", () => {
    karte(AN);
    const n1 = tagesberichtNav(nav0(), LEITUNG, "i");
    expect(tagesberichtNav(n1, LEITUNG, "i")).toBe(n1);
  });
});

describe("MOBBAR : la barre du bas d'hier, clé AN = clé AUS", () => {
  const AN = { ...BASIS, [K]: "an" };
  const nutzungen = [["sans mesure", OHNE], ["mesuré (fzliste 9, plan 5)", GEMESSEN],
    ["mesuré (tagesbericht 50)", { gemessen: true, jeAnsicht: { tagesbericht: 50 } }],
    ["mesuré (team 3, start 3)", { gemessen: true, jeAnsicht: { tagesberichte_team: 3, start: 3 } }]];
  for (const [profil, allow] of [["Leitung", LEITUNG], ["Büro", BUERO]]) {
    for (const [nn, nutzung] of nutzungen) {
      for (const tri of [true, false]) {
        for (const [anzahl, aktuell] of [[4, ""], [3, ""], [4, "konto"], [4, "mein_zwilling"]]) {
          it(`${profil} · ${nn} · tri ${tri ? "AN" : "AUS"} · ${anzahl} · ${aktuell || "—"}`, () => {
            karte(BASIS);
            const aus = mobbarAnsichten(menue(allow, nutzung, tri), nutzung, { aktuell, anzahl });
            karte(AN);
            const navs = menue(allow, nutzung, tri);
            expect(navs[0][0]).toBe("TAGESBERICHT");   // le menu, lui, a bien bougé
            expect(JSON.stringify(mobbarAnsichten(navs, nutzung, { aktuell, anzahl }))).toBe(JSON.stringify(aus));
          });
        }
      }
    }
  }
  it("la propriété de la barre n'est pas énumérable (le menu sérialisé ne change pas de forme)", () => {
    karte(AN);
    const navs = menue(LEITUNG, OHNE, true);
    expect(Object.keys(navs)).toEqual(navs.map((_, i) => String(i)));
    karte(BASIS);
    expect(Object.getOwnPropertyNames(menue(LEITUNG, OHNE, true))).toEqual(Object.getOwnPropertyNames(menue(LEITUNG, OHNE, true)));
  });
});
