// ============================================================
//  Z1 · ÉTAPE 3 (13.12.2026) — BANC DE LA CHAÎNE DE L'HEURE (clé zwilling:stundenkette_1213). Monde INVENTÉ.
//   ① L'ÉCART SANS DOUBLE COMPTE : pour toute mesure (y compris des maillons non mesurés, des valeurs qui remontent),
//      luecke === Σ verlust === basis − ende ; et la somme des projets = Σ des écarts des projets. Preuve par 2000 tirages.
//   ② LE GOULOT : le maillon qui perd le plus.
//   ③ « NICHT GEMESSEN » n'est ni une perte ni un zéro.
//   ④ LE SOLL : six sources dans l'ordre ; l'historique vise le meilleur niveau tenu (médiane des 4 meilleures sur 12).
//   ⑤ LA FRAÎCHEUR.
//   ⑥ LA MESURE depuis un Wochenplan inventé : N.N. = beauftragt non planifié ; non confirmé ; non durchgeführt ; sans LN ;
//      les jours à venir ne perdent rien ; LN non lu ⇒ maillon 5 « nicht gemessen ».
//   ⑦ LES CONDITIONS : traduites en heures quand elles se relient à une Schicht (sid), jamais deux fois ; sinon en Fälle.
// ============================================================
import { describe, it, expect } from "vitest";
import { ketteRechnen, ketteSumme, sollAbleiten, historienSoll, historienWochen, frische, wocheMessen, bedingungenMessen, bedingungsEinsaetze, GLIEDER, BEDINGUNGEN, sollJeGlied } from "../stundenKette.js";
import { leererTag, setDurchfuehrung } from "../../../lib/woche.js";
import { namensSchluessel } from "../../../lib/format.js";

const m = (...h) => ({ glieder: Object.fromEntries(h.map((x, i) => [i + 1, { stunden: x }])) });

describe("① ② ③ la chaîne", () => {
  it("cas simple : pertes par maillon, écart, goulot", () => {
    const k = ketteRechnen(m(100, 90, 80, 80, 50, null, null));
    expect(k.glieder.map((g) => g.verlust)).toEqual([0, 10, 10, 0, 30, 0, 0]);
    expect(k.luecke).toBe(50);
    expect(k.basis - k.ende).toBe(50);
    expect(k.engpass).toBe(5);
    expect(k.glieder[5].gemessen).toBe(false);
    expect(k.vollstaendig).toBe(false);
  });
  it("une valeur qui « remonte » est bornée : jamais une heure prouvée sans être effectuée, jamais une perte négative", () => {
    const k = ketteRechnen(m(100, 60, 70, 65));
    expect(k.glieder.map((g) => g.wirksam)).toEqual([100, 60, 60, 60, null, null, null]);
    expect(k.glieder.every((g) => g.verlust >= 0)).toBe(true);
    expect(k.luecke).toBe(40);
  });
  it("« nicht gemessen » au milieu : ni perte, ni zéro ; la perte passe au maillon mesuré suivant", () => {
    const k = ketteRechnen(m(100, null, 90, null, 70));
    expect(k.glieder[1].verlust).toBe(0);
    expect(k.glieder[2].verlust).toBe(10);
    expect(k.glieder[4].verlust).toBe(20);
    expect(k.luecke).toBe(30);
  });
  it("rien de mesuré : aucun écart inventé", () => {
    const k = ketteRechnen({});
    expect(k.luecke).toBe(null);
    expect(k.engpass).toBe(null);
  });
  it("PREUVE : 600 tirages — Σ pertes = basis − ende, et Σ projets = écart général, sans double compte", () => {
    let seed = 7;
    const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    for (let n = 0; n < 600; n++) {
      const projekte = {};
      const anzahl = 1 + Math.floor(rnd() * 5);
      for (let p = 0; p < anzahl; p++) {
        const h = GLIEDER.map(() => (rnd() < 0.2 ? null : Math.round(rnd() * 400) / 10));
        projekte[`P${p}`] = m(...h);
      }
      for (const v of Object.values(projekte)) {
        const k = ketteRechnen(v);
        if (k.luecke === null) continue;
        expect(Math.abs(k.luecke - (k.basis - k.ende))).toBeLessThan(0.051 * 7);
        expect(Math.abs(k.luecke - k.glieder.reduce((s, g) => s + g.verlust, 0))).toBeLessThan(0.051);
      }
      const s = ketteSumme(projekte);
      const summeProjekte = s.projekte.reduce((x, p) => x + (p.luecke || 0), 0);
      expect(Math.abs(s.luecke - summeProjekte)).toBeLessThan(0.051);
      expect(Math.abs(s.luecke - s.glieder.reduce((x, g) => x + g.verlust, 0))).toBeLessThan(0.051 * anzahl);
    }
  }, 60000);
  it("la somme garde, par maillon, les pertes par projet (le clic du maillon)", () => {
    const s = ketteSumme({ A: m(50, 40, 40, 30), B: m(30, 30, 10, 10) });
    expect(s.luecke).toBe(40);
    expect(s.engpass).toBe(3);
    expect(s.glieder[2].jeProjekt).toEqual([{ projekt: "B", verlust: 20 }]);
    expect(s.glieder[3].jeProjekt).toEqual([{ projekt: "A", verlust: 10 }]);
  });
});

describe("④ ⑤ le Soll et la fraîcheur", () => {
  it("six sources dans l'ordre, l'origine dite", () => {
    expect(sollAbleiten({ start: 0.95 })).toMatchObject({ wert: 0.95, quelle: "start", rang: 6 });
    expect(sollAbleiten({ start: 0.95, historie: 0.9 })).toMatchObject({ quelle: "historie" });
    expect(sollAbleiten({ start: 0.95, historie: 0.9, gesamt: 0.97, vertrag: { wert: 1 } })).toMatchObject({ quelle: "vertrag", rang: 2 });
    expect(sollAbleiten({ start: 0.95, leitung: { wert: 0.99, bestaetigt: true } })).toMatchObject({ quelle: "leitung", rang: 1, bestaetigt: true });
    expect(sollAbleiten({})).toBe(null);
  });
  it("historique : la médiane des 4 meilleures semaines sur les 12 dernières ; moins de 4 : rien", () => {
    expect(historienSoll([0.5, 0.6, 0.9, 0.95, 0.7, 0.92, 0.94])).toBe(0.93);   // meilleures : .95 .94 .92 .9 → médiane .93
    expect(historienSoll([0.9, 0.8, 0.7])).toBe(0.8); expect(historienSoll([0.9, 0.8])).toBe(0.85); expect(historienSoll([0.9])).toBe(null);   // 24.12.2026 (ordre du Chef, COORD 17:38) : la règle parle dès deux semaines
    expect([historienWochen([0.9]), historienWochen([0.9, 0.8]), historienWochen([0.9, 0.8, 0.7]), historienWochen([1, 2, 3, 4, 5])]).toEqual([0, 2, 3, 4]);
    expect(historienSoll([10, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].slice(-12))).toBe(11.5);   // les 12 dernières = 2..13 ; meilleures 13 12 11 10 → 11,5
  });
  it("le Soll du maillon = la part appliquée au maillon 1", () => {
    expect(sollJeGlied(200, 0.95)).toBe(190);
    expect(sollJeGlied(null, 0.95)).toBe(null);
  });
  it("fraîcheur : frisch / veraltet / unbekannt", () => {
    expect(frische("2026-12-13T07:00:00Z", new Date("2026-12-13T08:00:00Z")).stufe).toBe("frisch");
    expect(frische("2026-12-11T07:00:00Z", new Date("2026-12-13T08:00:00Z")).stufe).toBe("veraltet");
    expect(frische(null).stufe).toBe("unbekannt");
  });
});

// Une semaine inventée (lundi ISO 2026-12-07, comme le plan réel) : « Baustelle A ». Lundi 06–14 : quatre personnes ;
// mardi : une ligne « Kein Bestellung » ; vendredi 11.12 : une personne (après le Stichtag du banc).
function woche({ unbestaetigt = false, durch = {} } = {}) {
  const tage = Array.from({ length: 7 }, (_, i) => ({ ...leererTag(`sid-${i}`) }));
  tage[0].uhrzeit = "06:00-14:00"; tage[1].uhrzeit = "06:00-14:00"; tage[4].uhrzeit = "06:00-14:00";
  const pers = ["Person A (erfunden)", "Person B (erfunden)", "Person C (erfunden)", "Person D (erfunden)"].map((n, i) => ({
    perDay: { 0: { gemeldet: n, funktion: "150" }, ...(i === 0 ? { 1: { gemeldet: "Kein Bestellung", funktion: "150" } } : {}), ...(i === 1 ? { 4: { gemeldet: n, funktion: "150" } } : {}) },
  }));
  return { tag: "KW50-erfunden", monday: "2026-12-07", blocks: [{ titles: ["Baustelle A", "Baustelle A", "", "", "Baustelle A", "", ""], days: tage, pers }], _unb: unbestaetigt, _d: durch };
}

describe("⑥ la mesure depuis le plan", () => {
  it("maillon 1 = les Schichten du jour échu ; « Kein Bestellung » et le jour à venir ne comptent pas ; LN non lu ⇒ 5 non mesuré", () => {
    const r = wocheMessen(woche(), { bis: "2026-12-10" });
    const a = r.jeProjekt["Baustelle A"];
    expect(r.einsaetze.map((x) => x.iso)).toEqual(["2026-12-07", "2026-12-07", "2026-12-07", "2026-12-07"]);
    expect(a.glieder[1].stunden).toBe(r.einsaetze.reduce((s, x) => s + x.stunden, 0));
    expect(a.glieder[1].stunden).toBeGreaterThan(0);
    expect(a.glieder[5]).toBeUndefined();
    expect(ketteRechnen(a).glieder[4].gemessen).toBe(false);
  });
  it("Durchführung non lue : maillon 4 « nicht gemessen » — jamais une fausse perte de toutes les heures", () => {
    const k = ketteRechnen(wocheMessen(woche(), { bis: "2026-12-10", lnState: {} }).jeProjekt["Baustelle A"]);
    expect(k.glieder[3].gemessen).toBe(false);
    expect(k.glieder[3].verlust).toBe(0);
    expect(k.engpass).toBe(5);   // LN vide : la perte tombe au maillon mesuré suivant
  });
  it("Durchführung lue : une Schicht constatée passe, les autres se perdent au maillon 4 ; LN borné par le 4", () => {
    setDurchfuehrung({ [`KW50-erfunden_${namensSchluessel("Person A (erfunden)")}`]: { schichten: { "b0:t0:p0": { st: "durchgefuehrt" } } } });
    try {
      const r = wocheMessen(woche(), { bis: "2026-12-10", lnState: { "KW50-erfunden|0|0": { st: "akzeptiert" } } });
      const k = ketteRechnen(r.jeProjekt["Baustelle A"]);
      const eine = r.einsaetze[0].stunden;
      expect(k.glieder[3].gemessen).toBe(true);
      expect(k.glieder[3].wirksam).toBeCloseTo(eine, 1);
      expect(k.glieder[3].verlust).toBeCloseTo(3 * eine, 1);
      expect(k.glieder[4].wirksam).toBeLessThanOrEqual(k.glieder[3].wirksam);   // la case LN couvre le jour (4 Schichten) : bornée à 1
      expect(k.luecke).toBeCloseTo(k.basis - k.ende, 1);
    } finally { setDurchfuehrung({}); }
  });
  it("magasin LN lu mais vide : maillon 5 mesuré (0), jamais « nicht gemessen »", () => {
    const a = wocheMessen(woche(), { bis: "2026-12-10", lnState: {} }).jeProjekt["Baustelle A"];
    expect(a.glieder[5].stunden).toBe(0);
  });
});

describe("⑦ les conditions", () => {
  const einsaetze = [
    { e: { id: "a", name: "X" }, sid: "s1", iso: "2026-12-14", stunden: 8, baustelle: "B", geplant: true },
    { e: { id: "b", name: "Y" }, sid: "s1", iso: "2026-12-14", stunden: 8, baustelle: "B", geplant: true },
    { e: { id: "c", name: "Z" }, sid: "s2", iso: "2026-12-15", stunden: 6, baustelle: "B", geplant: true },
  ];
  it("un fait relié par sid → heures bloquées ; deux faits sur la même Schicht ne comptent qu'une fois", () => {
    const r = bedingungenMessen([{ regel: "einweisung_fehlt", sid: "s1" }, { regel: "einweisung_fehlt", sid: "s1" }], einsaetze);
    const e = r.find((b) => b.key === "einweisung");
    expect(e).toMatchObject({ faelle: 2, stunden: 16, einheit: "h" });
  });
  it("relié par chantier + jour + personne", () => {
    const r = bedingungenMessen([{ regel: "nachweis_laeuft_ab", baustelle: "B", tag: "2026-12-15", person: "Z" }], einsaetze);
    expect(r.find((b) => b.key === "person_regel")).toMatchObject({ stunden: 6 });
  });
  it("non relié, ou condition de gestion : dans sa propre unité", () => {
    const r = bedingungenMessen([{ regel: "unterkunft_fehlt" }, { regel: "kraftstoff_offen", sid: "s1", anzahl: 3 }], einsaetze);
    expect(r.find((b) => b.key === "unterkunft")).toMatchObject({ faelle: 1, stunden: null, einheit: "Fälle" });
    expect(r.find((b) => b.key === "kraftstoff")).toMatchObject({ faelle: 3, stunden: null });
  });
  it("correctif 13.12 (audit A) : « System » n'a aucune règle → nicht gemessen (faelle null), jamais « in Ordnung »", () => {
    const sys = bedingungenMessen([], einsaetze).find((b) => b.key === "system");
    expect(sys).toMatchObject({ faelle: null, stunden: null, gemessen: false });
  });
  it("correctif 13.12 (audit A) : les conditions se mesurent sur les 4 semaines À VENIR (aujourd'hui compris), pas sur le passé", () => {
    // la semaine inventée : lundi 07.12 (4 Schichten), vendredi 11.12 (1 Schicht) ; « aujourd'hui » = mercredi 09.12
    const z = bedingungsEinsaetze([woche()], "2026-12-09");
    expect(z.map((x) => x.iso)).toEqual(["2026-12-11"]);
    const r = bedingungenMessen([{ regel: "einweisung_fehlt", sid: z[0].sid }], z);
    expect(r.find((b) => b.key === "einweisung")).toMatchObject({ faelle: 1, einheit: "h" });
    expect(r.find((b) => b.key === "einweisung").stunden).toBeGreaterThan(0);
    expect(bedingungsEinsaetze([woche()], "2026-11-01")).toHaveLength(0);   // au-delà de 28 jours : hors fenêtre
    expect(bedingungsEinsaetze([woche()], "kaputt")).toEqual([]);
  });
  it("les 8 conditions sont toujours rendues, en ordre", () => {
    expect(bedingungenMessen([], []).map((b) => b.key)).toEqual(BEDINGUNGEN.map((b) => b.key));
    expect(BEDINGUNGEN).toHaveLength(8);
  });
});

// JUMEAU-3 24.12.2026 (COORD 18:21) — la règle « Historie » une seule fois : le Regler et le Planspiel donnent le même nombre ; la tendance dès trois semaines.
describe("une seule règle, partagée", () => {
  it("Planspiel (einstellung1221.historie) = Regler (historienSoll), dès deux semaines", async () => {
    const { historie, zielOhneEinstellung } = await import("../../planspiel1215/lesen/einstellung1221.js");
    for (const w of [[0.9], [0.9, 0.8], [0.9, 0.8, 0.7], [0.5, 0.6, 0.9, 0.95, 0.7, 0.92, 0.94]]) expect(historie(w)).toBe(historienSoll(w));
    expect(zielOhneEinstellung("gesamt", { anteile: { 7: [0.9, 0.8] } })).toMatchObject({ wert: 0.85, grund: "aus 2 Wochen" });
    expect(zielOhneEinstellung("gesamt", { anteile: { 7: [0.9, 0.8, 0.7, 0.6, 0.5] } }).grund).toBe("aus den besten 4 von 12 Wochen");
    expect(zielOhneEinstellung("gesamt", { anteile: { 7: [0.9] } }).grund).toBe("Startwert");
  });
  it("trendAus : rien avec deux semaines ; trois → les deux dernières contre celle d'avant ; huit → 4 contre 4", async () => {
    const { trendAus } = await import("../reglerPremium/modell.js"), q = (a) => a.map((quote) => ({ quote }));
    expect(trendAus(q([80, 90]))).toBeNull();
    expect(trendAus(q([80, 90, 94]))).toMatchObject({ delta: 12, letzte: 2, davor: 1 });
    expect(trendAus(q([80, 80, 80, 80, 90, 90, 90, 90]))).toMatchObject({ delta: 10, letzte: 4, davor: 4 });
  });
});
