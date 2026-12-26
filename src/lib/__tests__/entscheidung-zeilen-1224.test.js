// S5 (24.12.2026) — « 298 offene Entscheidungen » : une ligne par mois, une ligne dès le sixième cas pareil ; aucun cas perdu.
import { describe, expect, it } from "vitest";
import { faelleZahl, kompassFaelle, kompassZahl, lohnMinuten, zeilenVon, LOHN_SATZ } from "../entscheidungZeilen.js";
import { kompassFuerProfil, ohneVertagte } from "../kompass.js"; import { zaehlerFuerMenue } from "../entscheidungen.js";
import { josanZahl } from "../smart/beifahrer.js"; import { spaeterFaelle, zeilenFaelle, zeilenStunden } from "../../components/zeilenWorte.js";
import { radarSicht } from "../../modules/koordination/sichten.js";
import { wasLiegtBei } from "../../modules/zwillingNeu/kern/liste.js"; import { zahlenVon } from "../../modules/zwillingNeu/kern/bestand.js";

const abw = (n, monat, minuten, ab = 0) => Array.from({ length: n }, (_, i) => ({ sid: `s-${monat}-${i + ab}`, id: `ist_abweichung_${monat}_${i + ab}`, title: `Person ${i}`, person: `Person ${i}`, tag: `${monat}-${String((i % 27) + 1).padStart(2, "0")}`, stand: minuten > 0 ? "mehr" : "weniger", minuten }));
const welt = { lohnIstAbweichung: [...abw(8, "2026-10", 30), ...abw(2, "2026-10", -60, 8), ...abw(3, "2026-11", 15), ...abw(1, "2026-12", 45)] };
const alleIds = (z) => z.flatMap((x) => (x.gruppe ? x.faelle.map((f) => f.id) : [x.id])).sort();

describe("eine Zeile je Monat", () => {
  const f = radarSicht("lohn", welt).fakten.filter((e) => e.regel === "lohn_ist_abweichung"), z = zeilenVon(f, lohnMinuten(welt));
  it("trois mois, trois lignes ; un seul cas reste ce qu'il est", () => {
    expect(f).toHaveLength(14);
    expect(z.map((x) => [x.monat || null, x.gruppe ? x.anzahl : 1]).sort()).toEqual([["2026-10", 10], ["2026-11", 3], [null, 1]].sort());
    expect(z.find((x) => x.monat).text).toBe(LOHN_SATZ);
  });
  it("les heures en plus et en moins ; un cas sans mesure : le total dit combien il en a lu", () => {
    expect(z.find((x) => x.monat === "2026-10").stunden).toEqual({ mehr: 240, weniger: 120, von: 10 });
    expect(zeilenVon(f, null).find((x) => x.monat === "2026-10").stunden).toBe(null);
    expect(zeilenVon(f, lohnMinuten({ lohnIstAbweichung: welt.lohnIstAbweichung.slice(1) })).find((x) => x.monat === "2026-10").stunden).toEqual({ mehr: 210, weniger: 120, von: 9 });
    expect(lohnMinuten({ lohnStunden: welt.lohnIstAbweichung })).toEqual(lohnMinuten(welt)); expect(lohnMinuten({})).toBe(null);
    const o = z.find((x) => x.monat === "2026-10"); expect(zeilenStunden(o)).toBe("Mehr: 4 Std. · Weniger: 2 Std."); expect(zeilenStunden({ ...o, stunden: { ...o.stunden, von: 9 } })).toContain("(Stunden für 9 von 10 gelesen)"); expect(zeilenStunden({ ...o, stunden: null })).toBe("Stunden: nicht gelesen");
  });
  it("deux personnes sur la même Schicht : un cas, leurs heures ajoutées", () => {
    const w = { lohnIstAbweichung: [{ sid: "a", tag: "2026-10-01", minuten: 30 }, { sid: "a", tag: "2026-10-01", minuten: 60 }, { sid: "b", tag: "2026-10-02", minuten: -30 }] };
    expect(zeilenVon(radarSicht("lohn", w).fakten, lohnMinuten(w)).find((x) => x.monat).stunden).toEqual({ mehr: 90, weniger: 30, von: 2 });
  });
  it("aucun cas ne se perd", () => expect(alleIds(z)).toEqual(f.map((e) => e.id).sort()));
});

describe("plus de cinq cas pareils", () => {
  const cas = (n, x = {}) => Array.from({ length: n }, (_, i) => ({ id: `r:${i}`, regel: "ln_fehlt", besitzer: "teamleiter", text: "LN fehlt", schwere: "orange", ...x }));
  it("cinq restent cinq, six font une ligne", () => { expect(zeilenVon(cas(5))).toHaveLength(5); const z = zeilenVon(cas(6)); expect(z).toHaveLength(1); expect(z[0].anzahl).toBe(6); });
  it("deux responsables : deux lignes", () => expect(zeilenVon([...cas(6), ...cas(6, { besitzer: "lohn" }).map((x) => ({ ...x, id: `l${x.id}` }))])).toHaveLength(2));
  it("la ligne porte la gravité la plus haute et la place du plus urgent", () => {
    const l = cas(7); l[3].schwere = "rot"; const z = zeilenVon([l[0], { id: "x", regel: "beleg_fehlt", text: "Beleg" }, ...l.slice(1)]);
    expect(z.map((x) => x.schwere)).toEqual(["rot", undefined]); expect(z[0].gruppe).toBe(true);
  });
  it("sans nom commun, les cas restent séparés plutôt que mal nommés", () => {
    expect(zeilenVon(cas(6, { regel: "unbekannt_1224" }).map((x, i) => ({ ...x, text: `Satz ${i}` })))).toHaveLength(6);
    expect(zeilenVon(cas(6, { regel: "unbekannt_1224" }).map((x, i) => ({ ...x, text: `Wächter · Los ${i}` })))[0].text).toBe("Wächter");
  });
});

describe("le même nombre partout", () => {
  it("Kompass, bouton de Wily et Radar : les mêmes lignes et les mêmes cas, ceux de la pastille du menu ; pas lu : null", () => {
    for (const p of ["chefin", "lohn"]) {
      const n = kompassZahl(kompassFuerProfil(p, welt, { jetzt: "2026-12-24T08:00:00Z", aufschuebe: [] }));
      expect(n).toBe(3); expect(josanZahl(p, welt, { jetzt: "2026-12-24T08:00:00Z" })).toMatchObject({ zahl: 14, zeilen: n });
      expect(Object.values(zaehlerFuerMenue(p, welt)).reduce((a, b) => a + (b || 0), 0)).toBe(14); expect(kompassFaelle(kompassFuerProfil(p, welt, { jetzt: "2026-12-24T08:00:00Z", aufschuebe: [] }))).toBe(14);
      expect(zeilenVon(radarSicht(p, welt).fakten).length).toBe(n);
    }
    expect(kompassZahl(kompassFuerProfil("chefin", null))).toBe(null); expect(kompassFaelle(kompassFuerProfil("chefin", null))).toBe(null);
    expect(faelleZahl([{ id: "a", anzahl: 7 }, { id: "b" }, { id: "c", nichtGemessen: true }])).toBe(8);   // Wortlaut 294 : une source qui rend « 7 » fait sept cas
    expect([zeilenFaelle(5, 298), zeilenFaelle(1, 1), zeilenFaelle(0, 0), zeilenFaelle(38, 178, 18)]).toEqual(["5 Zeilen · 298 Fälle", "1 Zeile · 1 Fall", "0", "38 Zeilen, 18 dringend · 178 Fälle"]);
  });
  it("ce qui est reporté se dit à côté, en cas comme au menu ; rien de reporté : rien", () => {
    expect([spaeterFaelle([{ id: "a", anzahl: 2 }, { id: "b" }]), spaeterFaelle(2), spaeterFaelle([]), spaeterFaelle(null), spaeterFaelle(0)]).toEqual([" · 3 auf später", " · 2 auf später", "", "", ""]);
    const f = radarSicht("chefin", welt).fakten, a = [{ id: f[0].id, art: "vertagt", grund: "x", bis: "2027-01-05", zeit: "2026-12-23T08:00:00Z", wer: "x" }];
    const k = kompassFuerProfil("chefin", welt, { jetzt: "2026-12-24T08:00:00Z", aufschuebe: a });
    expect(kompassFaelle(k) + faelleZahl(k.vertagt)).toBe(kompassFaelle(kompassFuerProfil("chefin", welt, { jetzt: "2026-12-24T08:00:00Z", aufschuebe: [] })));   // les deux nombres s'expliquent
  });
  it("ce qui est vertagt sort des deux de la même façon", () => {
    const f = radarSicht("chefin", welt).fakten, a = [{ id: f[0].id, art: "vertagt", grund: "nächste Woche", bis: "2027-01-05", zeit: "2026-12-23T08:00:00Z", wer: "x" }], jetzt = "2026-12-24T08:00:00Z";
    const k = kompassFuerProfil("chefin", welt, { jetzt, aufschuebe: a }), r = ohneVertagte(f, a, jetzt);
    expect(k.vertagt).toHaveLength(1); expect(r.vertagt.map((e) => e.id)).toEqual(k.vertagt.map((e) => e.id)); expect(zeilenVon(r.dran)).toHaveLength(kompassZahl(k));
  });
});

describe("« Mein Überblick » und die Lage", () => {
  const liste = (zeilen, eintraege) => ({ zeilen, eintraege, karten: eintraege });
  it("die Zeilen des Kompass ; was er nicht kennt, steht daneben ; der Lohn zählt mit, auch ohne eigene Karte", () => {
    const l = liste([["lohn:1", "lohn:2"], ["a"], ["b", "c"]], [{ id: "x", ids: ["A"], dringend: true }, { id: "y", ids: ["b"], dringend: false }, { id: "z", ids: ["c"], dringend: true }, { id: "aufgabe:1", ids: [], dringend: true }]);
    expect(zahlenVon(l)).toEqual({ offen: 3, weitere: 1, weitereRot: 1, rot: 3 });   // weitereRot : « Dazu 1 weiterer Punkt, dringend » (Lot 79)
  });
  it("die Liste selbst sagt dasselbe wie der Kompass", () => {
    const f = radarSicht("chefin", welt).fakten, l = wasLiegtBei({ profil: "chefin", jetzt: Date.parse("2026-12-24T08:00:00Z"), teile: { FILES: { chefin: { faelle: f, abgeglichen: true } } } });
    expect(zahlenVon(l)).toMatchObject({ offen: kompassZahl(kompassFuerProfil("chefin", welt, { jetzt: "2026-12-24T08:00:00Z", aufschuebe: [] })), faelle: 14 });
  });
  it("ohne Datei des Kompass : wie gestern, jede Sache zählt", () => expect(zahlenVon({ eintraege: [{ id: "1", dringend: true }, { id: "2" }] })).toEqual({ offen: 2, rot: 1 }));
});
