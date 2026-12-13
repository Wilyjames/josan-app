// ============================================================
//  Z1 · Q2 ligne 80 (13.12.2026) — Q2 5.10 « Rejouer et prouver » : n'importe quelle semaine close, pas seulement la
//  Vorwoche (clé zwilling:q2_konzept_1213). Données inventées (hotfix-regler-1213.welt.js : plan et historique).
//   ① le calcul pur : `woche:<lundi>` → la semaine entière, sans prévision ; jamais une semaine en cours ou à venir ;
//      les pas « früher / später » ne mènent qu'aux semaines du plan chargé ; la Vorwoche retombe sur sa position d'hier ;
//      « damals gesichert » (zwilling_kette_woche) contre « heute nachgespielt » ;
//   ② le Leitstand, rendu réel (classique, D1 premium, Leitstand premium) : AUS à l'octet (même avec `woche:…` en
//      entrée) ; AN : les deux gestes, la KW rejouée, la comparaison, sans <select> ni champ date ;
//   ③ la semaine rejouée est calculée par les MÊMES fonctions que la Vorwoche d'hier (mêmes chiffres pour la même semaine).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { Q2_SCHALTER } from "../q2/schalter.js";
import { freieWoche, freiesFenster, verfuegbareWochen, wocheSchritte, freiZeitraum, damalsUndHeute, kwVon, montagDesZeitraums, werUndWann, werUndWannText } from "../q2/wocheNachspielen.js";
import { zeitraumFenster } from "../leitstand/ausnahmen.js";
import { LeitstandAnsicht } from "../leitstand/Leitstand.jsx";
import { LeitstandPremiumAnsicht } from "../leitstandPremium/LeitstandPremium.jsx";
import { leitstandRechnen } from "../leitstandPremium/modell.js";
import { planWochen, leitstand } from "./hotfix-regler-1213.welt.js";

const HEUTE = "2026-12-16";   // mercredi ; lundi 14.12.
const karte = (k) => { _readFromFuerBank(k || {}); schalterLeserSetzen(k ? () => k : null); };
afterEach(() => karte(null));
const AN = { "zwilling:leitstand_voll_1213": "an", [Q2_SCHALTER]: "an" };
const ohneQ2 = { "zwilling:leitstand_voll_1213": "an" };
/** Le plan chargé : 30.11., 07.12. (Vorwoche), 14.12., 21.12. — et 23.11. */
const DATEN = (() => {
  const d = leitstand(HEUTE);
  const alt = planWochen("2026-11-30").filter((w) => w.monday < "2026-12-07");
  return { ...d, weeks: [...alt, ...d.weeks] };
})();
const FAELLE = [{ id: "f1", regel: "einweisung_fehlt", text: "Einweisung fehlt", aktion: { view: "durchfuehrung" } }];
const sauber = (x) => { expect(x).not.toMatch(/<select/i); expect(x).not.toMatch(/type="date"/); expect(x).not.toMatch(/undefined|NaN|\[object/); };

describe("① le calcul pur", () => {
  it("AUS : `woche:…` n'est pas reconnu (la fenêtre d'hier) ; AN : la semaine entière, close seulement", () => {
    karte(ohneQ2);
    expect(freieWoche("woche:2026-11-30", HEUTE)).toBe(null);
    expect(zeitraumFenster("woche:2026-11-30", HEUTE)).toEqual(zeitraumFenster("woche", HEUTE));
    karte(AN);
    expect(zeitraumFenster("woche:2026-11-30", HEUTE)).toEqual({ montag: "2026-11-30", bis: "2026-12-06", vorschau: false, frei: true });
    expect(freieWoche("woche:2026-12-02", HEUTE)).toBe("2026-11-30");   // un jour quelconque → son lundi
    expect(freieWoche("woche:2026-12-14", HEUTE)).toBe(null);   // semaine en cours : pas « nachgespielt »
    expect(freieWoche("woche:2026-12-21", HEUTE)).toBe(null);
    expect(zeitraumFenster("vorwoche", HEUTE)).toEqual({ montag: "2026-12-07", bis: "2026-12-13", vorschau: false });
    expect(freiesFenster("2026-11-23").bis).toBe("2026-11-29");
    expect(kwVon("2026-11-30")).toBe(49); expect(kwVon("2026-12-28")).toBe(53); expect(kwVon("2027-01-04")).toBe(1);
  });
  it("les pas ne mènent qu'aux semaines chargées ; la Vorwoche retombe sur sa position ; plus tard que la Vorwoche : « woche »", () => {
    karte(AN);
    const v = verfuegbareWochen(DATEN.weeks.map((w) => w.monday), HEUTE);
    expect(v).toEqual(["2026-11-23", "2026-11-30", "2026-12-07"]);
    expect(wocheSchritte("woche", HEUTE, v)).toEqual({ frueher: "vorwoche", spaeter: null });
    expect(wocheSchritte("vorwoche", HEUTE, v)).toEqual({ frueher: "woche:2026-11-30", spaeter: "woche" });
    expect(wocheSchritte("woche:2026-11-30", HEUTE, v)).toEqual({ frueher: "woche:2026-11-23", spaeter: "vorwoche" });
    expect(wocheSchritte("woche:2026-11-23", HEUTE, v)).toEqual({ frueher: null, spaeter: "woche:2026-11-30" });
    expect(montagDesZeitraums("naechste", HEUTE)).toBe("2026-12-21");
    expect(freiZeitraum("woche:2026-11-30", HEUTE)).toEqual({ key: "woche:2026-11-30", label: "KW 49", satz: "KW 49 (30.11.–06.12.), nachgespielt mit dem heutigen Stand." });
    expect(freiZeitraum("vorwoche", HEUTE)).toBe(null);
  });
  it("damals gesichert contre heute nachgespielt ; rien gesichert : dit", () => {
    const k = { glieder: [{ nr: 1, gemessen: true, wirksam: 300 }, { nr: 2, gemessen: true, wirksam: 290 }, { nr: 3, gemessen: false, wirksam: 0 }] };
    const d = damalsUndHeute({ zeilen: [{ montag: "2026-11-30", glied: 1, stunden: 320 }, { montag: "2026-11-30", glied: 2, stunden: null }, { montag: "2026-11-23", glied: 1, stunden: 1 }] }, "2026-11-30", k);
    expect(d.gesichert).toBe(true);
    expect(d.zeilen.slice(0, 3)).toEqual([{ nr: 1, damals: 320, heute: 300 }, { nr: 2, damals: null, heute: 290 }, { nr: 3, damals: undefined, heute: null }]);
    expect(damalsUndHeute({ zeilen: [] }, "2026-11-30", k).gesichert).toBe(false);
    expect(damalsUndHeute(null, "2026-11-30", null).zeilen.every((z) => z.heute === null)).toBe(true);
  });
});

const klassisch = (p = {}) => r(h(LeitstandAnsicht, { daten: DATEN, faelle: FAELLE, heute: HEUTE, jetzt: new Date(`${HEUTE}T10:00:00Z`), onGehZu: () => {}, ...p }));
const premium = (p = {}) => r(h(LeitstandPremiumAnsicht, { daten: DATEN, faelle: FAELLE, heute: HEUTE, jetzt: new Date(`${HEUTE}T10:00:00Z`), onGehZu: () => {}, ...p }));

describe("①b par qui, quand (20261213730200)", () => {
  it("l'instant, le PROFIL de l'auteur (jamais un nom), ses Vertretungen ; lecture d'avant : null", () => {
    const z = [{ montag: "2026-11-30", glied: 1, stunden: 320, geschrieben_am: "2026-12-07T07:14:00Z", durch_profil: "einsatzleiter", in_vertretung: ["chefin"] }];
    const w = werUndWann(z);
    expect(w).toEqual({ am: "2026-12-07T07:14:00Z", profil: "einsatzleiter", vertretung: ["chefin"] });
    expect(werUndWannText(w, (p) => ({ einsatzleiter: "Einsatzleitung", chefin: "Geschäftsführung" })[p])).toBe("Gesichert am 07.12.2026, 08:14 · von: Einsatzleitung (in Vertretung für: Geschäftsführung)");
    expect(werUndWannText({ am: "2026-12-07T07:14:00Z", profil: null, vertretung: [] })).toBe("Gesichert am 07.12.2026, 08:14 · von: einem Büroprofil");
    expect(werUndWann([{ montag: "2026-11-30", glied: 1, stunden: 1 }])).toBe(null);
    expect(damalsUndHeute({ zeilen: z }, "2026-11-30", null).wer).toEqual(w);
  });
});

describe("② le Leitstand, rendu réel", () => {
  it("AUS : l'écran d'hier à l'octet (classique, D1 premium, Leitstand premium) ; `woche:…` n'ouvre rien", () => {
    for (const [f, extra] of [[klassisch, {}], [klassisch, { "zwilling:premium_ueberall_1213": "an" }], [premium, {}]]) {
      karte({ ...ohneQ2, ...extra });
      const hier = f();
      const frei = f({ zeitraumStart: "woche:2026-11-30" });   // une clé inconnue d'hier : aucune semaine rejouée, aucun geste de plus
      expect(frei).not.toMatch(/Frühere Woche|nachgespielt|Damals gesichert|data-geste="frueher"/);
      karte({ ...ohneQ2, ...extra, [Q2_SCHALTER]: "AN" });
      expect(f()).toBe(hier);
    }
  });
  it("AN : les deux gestes ; une semaine rejouée a sa KW, sa phrase, et « damals / heute »", () => {
    for (const [f, extra] of [[klassisch, {}], [klassisch, { "zwilling:premium_ueberall_1213": "an" }], [premium, {}]]) {
      karte({ ...AN, ...extra });
      const jetzt = f();
      sauber(jetzt);
      expect(jetzt).toContain('data-geste="frueher"');
      expect(jetzt).toContain("Frühere Woche");
      expect(jetzt).not.toContain("Damals gesichert");
      const x = f({ zeitraumStart: "woche:2026-11-30" });
      sauber(x);
      expect(x).toContain("KW 49 (30.11.–06.12.), nachgespielt mit dem heutigen Stand.");
      expect(x).toContain('data-woche="2026-11-30"');
      expect(x).toContain("Damals gesichert, heute nachgespielt");
      expect(x).toContain("320 Std.");   // ce qui avait été gesichert (historique inventé : 320 Std. beauftragt)
      expect(x).toContain("Beauftragt");
      expect(x).toContain("Wer und wann gesichert hat: vom Server nicht geliefert.");   // l'historique inventé n'a pas ces champs : l'écran le dit
      const mit = { ...DATEN, historie: { zeilen: DATEN.historie.zeilen.map((z2) => ({ ...z2, geschrieben_am: "2026-12-07T07:14:00Z", durch_profil: "einsatzleiter", in_vertretung: [] })) } };
      expect(f({ zeitraumStart: "woche:2026-11-30", daten: mit })).toContain("Gesichert am 07.12.2026, 08:14 · von: Einsatzleitung");
      const y = f({ zeitraumStart: "woche:2026-11-23" });
      expect(y).toMatch(/data-geste="frueher" disabled=""/);
    }
  });
});

describe("③ mêmes fonctions que la Vorwoche", () => {
  it("une semaine rejouée par `woche:<lundi>` = la Vorwoche quand c'est la même semaine", () => {
    karte(AN);
    const a = leitstandRechnen(DATEN, FAELLE, HEUTE, "vorwoche");
    const b = leitstandRechnen(DATEN, FAELLE, "2026-12-23", "woche:2026-12-07");   // une semaine plus tard, la même semaine rejouée
    expect(b.kette).toEqual(a.kette);
    expect(b.fenster).toMatchObject({ montag: a.fenster.montag, bis: a.fenster.bis, vorschau: false });
  });
});
