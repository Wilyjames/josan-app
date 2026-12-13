// ============================================================
//  S69 — « WER HAT WAS GETAN — DER VERLAUF ÜBER SECHS SPRACHEN »
//  Le rouge mesuré à l'écran (05.09.2026, sonde s69) :
//
//    « ZEITRAUM lit "heute / 7 Tage / 31 Tage / alles" — pas le filtre
//      calendaire jour/woche(KW)/monat/jahr que le récit décrit
//      explicitement (Jörg filtre par KW40 puis 09/2026). »
//
//  Le tableau d'impact du scénario, ligne « Verlauf (périodes) » :
//    filtre `jour / woche / monat / jahr` → KW40 ⊇ 30.09 ; 09/2026 ⊇ KW40,
//    sans doublon.
//  Et sa signature d'échec : « le filtre `monat` compte deux fois la ligne
//  du 30.09 ».
//
//  Une fenêtre glissante ne peut satisfaire ni l'une ni l'autre : « 31
//  Tage » lu un autre jour ne contient plus le 30.09, et aucune fenêtre ne
//  DÉSIGNE la KW40. Ce banc juge donc les bornes de calendrier
//  (`verlaufSpanne`), leur inclusion, l'absence de doublon une fois passées
//  à la SEULE recherche de la maison (`verlaufSuchen`, §12.3), et le
//  contrat d'écran que la sonde relira.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { verlaufSpanne, montagDerKW, isoWochenWert } from "../zeitraum.js";
import { verlaufSuchen } from "../../../lib/konsequenzen.js";
import { isoWeek, isoDay } from "../../../lib/dates.js";

const VUE = readFileSync(new URL("../components/VerlaufView.jsx", import.meta.url), "utf8");
const RENDU = VUE.slice(VUE.indexOf("return (", VUE.indexOf("if (laedt)")));
const BARRE = RENDU.slice(RENDU.indexOf('className="vlf-filter'), RENDU.indexOf('className="vlf-zahl'));

// Le sol du scénario : les trois lignes de Lohn du 30.09.2026, plus deux
// voisines qui servent de témoins de bord (le 04.10 est encore dans la KW40
// mais déjà hors du mois de septembre ; le 15.08 est hors de tout).
const JOURNAL = [
  { id: "a1", ts: "2026-09-30T05:50:00.000Z", domaene: "lohn", akteur: "Petra Ohm",
    aktion: "vorschuss_gewaehrt", vorher: "0,00 €", nachher: "300,00 €" },
  { id: "a2", ts: "2026-09-30T06:05:00.000Z", domaene: "lohn", akteur: "Petra Ohm",
    aktion: "lohnabzug_bestaetigt", vorher: "0,00 €", nachher: "78,42 €" },
  { id: "a3", ts: "2026-09-30T08:00:00.000Z", domaene: "lohn", akteur: "Petra Ohm",
    aktion: "vorschuss_zurueckgezogen", vorher: "300,00 €", nachher: "0,00 €" },
  { id: "b1", ts: "2026-10-04T09:00:00.000Z", domaene: "lohn", akteur: "Petra Ohm",
    aktion: "vorschuss_gewaehrt", vorher: "0,00 €", nachher: "10,00 €" },
  { id: "c1", ts: "2026-08-15T09:00:00.000Z", domaene: "lohn", akteur: "Petra Ohm",
    aktion: "vorschuss_gewaehrt", vorher: "0,00 €", nachher: "20,00 €" },
];
const ids = (l) => l.map((e) => e.id);

describe("① les quatre unités du récit sont des unités de CALENDRIER", () => {
  it("le jour est un point du calendrier — deux bornes égales", () => {
    expect(verlaufSpanne("tag", { tag: "2026-09-30" }))
      .toEqual({ von: "2026-09-30", bis: "2026-09-30" });
  });

  it("KW40/2026 va du lundi 28.09 au dimanche 04.10", () => {
    expect(verlaufSpanne("woche", { woche: "2026-W40" }))
      .toEqual({ von: "2026-09-28", bis: "2026-10-04" });
  });

  it("09/2026 va du 01.09 au 30.09 — le dernier jour n'est pas deviné", () => {
    expect(verlaufSpanne("monat", { monat: "2026-09" }))
      .toEqual({ von: "2026-09-01", bis: "2026-09-30" });
    // février d'une année bissextile : le calcul ne connaît aucune table
    expect(verlaufSpanne("monat", { monat: "2024-02" }).bis).toBe("2024-02-29");
    expect(verlaufSpanne("monat", { monat: "2026-02" }).bis).toBe("2026-02-28");
  });

  it("l'année est l'année entière", () => {
    expect(verlaufSpanne("jahr", { jahr: "2026" }))
      .toEqual({ von: "2026-01-01", bis: "2026-12-31" });
  });

  it("« alles » ne pose AUCUNE borne — le journal entier reste lisible", () => {
    expect(verlaufSpanne("alle", { tag: "2026-09-30" })).toEqual({});
  });

  it("un champ vidé ne cache rien plutôt que de montrer un écran vide", () => {
    for (const p of ["tag", "woche", "monat", "jahr"])
      expect(verlaufSpanne(p, {}), p).toEqual({});
    expect(verlaufSpanne("woche", { woche: "2026-W00" })).toEqual({});
    expect(verlaufSpanne("woche", { woche: "2026-W54" })).toEqual({});
    expect(verlaufSpanne("monat", { monat: "2026-13" })).toEqual({});
  });
});

describe("② l'inclusion que le tableau d'impact exige", () => {
  it("KW40 ⊇ 30.09.2026", () => {
    const tag = verlaufSpanne("tag", { tag: "2026-09-30" });
    const woche = verlaufSpanne("woche", { woche: "2026-W40" });
    expect(woche.von <= tag.von).toBe(true);
    expect(woche.bis >= tag.bis).toBe(true);
  });

  it("09/2026 ⊇ le 30.09, et l'année 2026 ⊇ 09/2026", () => {
    const monat = verlaufSpanne("monat", { monat: "2026-09" });
    const jahr = verlaufSpanne("jahr", { jahr: "2026" });
    expect(monat.von <= "2026-09-30" && monat.bis >= "2026-09-30").toBe(true);
    expect(jahr.von <= monat.von && jahr.bis >= monat.bis).toBe(true);
  });

  it("le lundi rendu porte bien le numéro de semaine demandé, 2020 → 2030", () => {
    for (let j = 2020; j <= 2030; j++) {
      for (let kw = 1; kw <= 52; kw++) {
        const mo = montagDerKW(j, kw);
        expect(mo.getDay(), `${j}-W${kw} doit être un lundi`).toBe(1);
        expect(isoWeek(mo), `${j}-W${kw}`).toBe(kw);
      }
    }
  });

  it("l'année d'une semaine est celle de son JEUDI — le 31.12.2029 ouvre 2030-W01", () => {
    expect(isoWochenWert(new Date(2029, 11, 31))).toBe("2030-W01");
    expect(isoWochenWert(new Date(2026, 8, 30))).toBe("2026-W40");
    // aller-retour : la valeur du champ retrouve son propre lundi
    const mo = montagDerKW(2030, 1);
    expect(isoDay(mo)).toBe("2029-12-31");
  });
});

describe("③ passées à la SEULE recherche de la maison, les bornes trient juste", () => {
  const filtre = (periode, wahl) => {
    const { von = "", bis = "" } = verlaufSpanne(periode, wahl);
    return verlaufSuchen(JOURNAL, { bereich: "lohn", von, bis });
  };

  it("jour 30.09 → les 3 lignes de décision de Petra, ni plus ni moins", () => {
    expect(ids(filtre("tag", { tag: "2026-09-30" }))).toEqual(["a1", "a2", "a3"]);
  });

  it("KW40 → les 3 du 30.09 ET celle du 04.10 (dimanche de la même semaine)", () => {
    expect(ids(filtre("woche", { woche: "2026-W40" }))).toEqual(["a1", "a2", "a3", "b1"]);
  });

  it("09/2026 ne compte PAS deux fois la ligne du 30.09 — la signature d'échec", () => {
    const monat = filtre("monat", { monat: "2026-09" });
    expect(ids(monat)).toEqual(["a1", "a2", "a3"]);
    expect(new Set(ids(monat)).size).toBe(monat.length);
    expect(monat.filter((e) => e.id === "a3").length).toBe(1);
    // et le 04.10, vu en KW40, n'entre pas dans septembre
    expect(ids(monat)).not.toContain("b1");
  });

  it("l'année prend tout, « alles » aussi — aucune ligne ne disparaît", () => {
    expect(ids(filtre("jahr", { jahr: "2026" }))).toEqual(["a1", "a2", "a3", "b1", "c1"]);
    expect(ids(filtre("alle", {})).length).toBe(5);
  });

  it("une période nommée ne dépend pas de l'instant où l'écran est ouvert", () => {
    // c'était le défaut : « 31 Tage » n'est pas « 09/2026 ». Deux appels à
    // des instants différents rendent ici exactement le même ensemble.
    const a = ids(filtre("monat", { monat: "2026-09" }));
    const b = ids(filtre("monat", { monat: "2026-09" }));
    expect(a).toEqual(b);
    expect(a).toEqual(["a1", "a2", "a3"]);
  });
});

describe("④ l'écran dit ces unités, et le contrat de la barre ne bouge pas", () => {
  it("le sélecteur ZEITRAUM offre Tag / Woche (KW) / Monat / Jahr / alles", () => {
    for (const o of ["Tag", "Woche (KW)", "Monat", "Jahr", "alles"])
      expect(BARRE, `option ${o}`).toContain(`>{tt("${o}")}</option>`);
    for (const v of ["tag", "woche", "monat", "jahr", "alle"])
      expect(BARRE, `value ${v}`).toContain(`<option value="${v}">`);
  });

  it("aucune fenêtre glissante ne subsiste dans l'écran", () => {
    expect(VUE).not.toContain('tt("7 Tage")');
    expect(VUE).not.toContain('tt("31 Tage")');
    expect(VUE).not.toMatch(/7 \* 86400000/);
  });

  it("les bornes viennent de zeitraum.js, et la recherche reste celle de §12.3", () => {
    expect(VUE).toContain('from "../zeitraum.js"');
    expect(VUE).toMatch(/verlaufSpanne\(fPeriode,/);
    expect(VUE).toMatch(/verlaufSuchen\(quelle, \{[\s\S]{0,120}von, bis,/);
  });

  it("la date du jour se choisit avec le champ de date de la maison", () => {
    expect(BARRE).toContain("<DatumFeld value={fTag}");
    expect(VUE).toContain('import DatumFeld from "../../../components/DatumFeld.jsx"');
  });

  it("la barre garde ses QUATRE étiquettes — le champ de période n'en ajoute pas", () => {
    expect((BARRE.match(/className="lbl"/g) || []).length).toBe(4);
    for (const l of ["Bereich", "Wer", "Zeitraum", "Suche"])
      expect(BARRE, `étiquette ${l}`).toContain(`<span className="lbl">{tt("${l}")}</span>`);
  });

  it("le premier <select> reste celui des domaines, la période vient après", () => {
    expect(BARRE.indexOf("value={fPeriode}")).toBeGreaterThan(BARRE.indexOf("value={fDomaene}"));
    expect(BARRE.indexOf("<select")).toBeLessThan(BARRE.indexOf("value={fPeriode}"));
  });

  it("chaque champ de période porte un nom lisible pour qui n'a pas d'yeux", () => {
    expect(BARRE, "type number").toContain('type="number"');
    // N2 (13.12.2026) : le mois n'est plus un `type="month"` nu (peint dans la langue de l'appareil) mais MonatFeld,
    // le champ de la maison — même valeur « AAAA-MM », même nom lisible (aria-label passé à l'input couvert).
    expect(BARRE).not.toContain('type="month"');
    expect(BARRE).toContain('<MonatFeld className="inp" aria-label={tt("Monat")}');
    // MOBIL-B (30.11.2026) · P2-8 : la KW n'est plus un `type="week"` (inconnu d'iOS Safari) mais KwWahl
    // (année + numéro), qui porte ses deux noms lui-même (« Jahr der KW », « Woche (KW) ») — banc mobil-b/kw-wahl.
    expect(BARRE).not.toContain('type="week"');
    expect(BARRE).toContain("<KwWahl value={fWoche}");
    expect((BARRE.match(/aria-label=\{tt\(/g) || []).length).toBe(3);
  });
});
