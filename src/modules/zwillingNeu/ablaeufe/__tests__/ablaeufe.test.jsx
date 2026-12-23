import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Ablaeufe from "../Ablaeufe.jsx";
import { DISPO_ALLOW } from "../../../../lib/roles.js";
import { gesteFuer, SCHIRM_NAME } from "../gesten.js";
import { ablaeufeSicht, gruppeVon, katalogSuchen, katalogSicht, meinSchritt } from "../sicht.js";
import { hoeren } from "../laden.js";
import { ablaeufeLesen } from "../../../planspiel1215/host/plan1222/ablaeufe/index.js";
import { katalogHeute } from "../../../planspiel1215/host/plan1222/ablaeufe/katalog700.js";
import { PROBE_HEUTE, probeDossiers, probeKetten, probeVerlauf } from "../../../planspiel1215/host/plan1222/ablaeufe/_probe.js";
import { ablaeufeBauen } from "../../../planspielFassung/direkt/ablaufBauen.js";
import { ablaufName, katalogLesbar } from "../../../planspielFassung/direkt/ablaufNamen.js";

const Q = { dossiers: probeDossiers(), kettenDossiers: probeKetten(), netzVerlauf: probeVerlauf() }, O = { heute: PROBE_HEUTE, profil: "einsatzleiter" };

describe("Abläufe nach dem Planspiel", () => {
  it("même nombre, même étape « jetzt », mêmes noms et même état que la page du Planspiel", () => {
    const { ABLAEUFE } = ablaeufeBauen({ KH: katalogLesbar(katalogHeute()), ABL: ablaeufeLesen(Q, null, O), stufen: null, deckel: null, folgen: [], fahrzeuge: null, profilName: (f) => f, jetzt: Date.parse(`${PROBE_HEUTE}T10:00:00Z`), heute: PROBE_HEUTE, kw: 52, wort: ablaufName });
    const s = ablaeufeSicht(Q, O), nachId = (l) => [...l].sort((a, b) => (a[0] < b[0] ? -1 : 1));   // l'ordre, lui, est propre à l'écran
    expect(s.zahl).toBe(ABLAEUFE.zahlen.laufend);
    expect(nachId(s.eintraege.map((e) => [e.id, e.jetzt, e.schritt, e.von, e.zustand, e.schritte.map((x) => [x.titel, x.stand === "jetzt"])])))
      .toEqual(nachId(ABLAEUFE.laufend.map((l) => [l.vorgang, l.jetzt, l.schritt, l.von, l.zustand, l.schritte.map((x) => [x.titel, x.stand === "jetzt"])])));
    expect(s.haengt + s.laeuft).toBe(s.zahl);
  });
  it("où, chez qui, depuis quand, ce qui bloque", () => {
    const e = ablaeufeSicht(Q, O).eintraege.find((x) => x.id === "v3");
    expect(e).toMatchObject({ jetzt: "Unterschrift einholen", schritt: 2, von: 3, wartet: true, anlass: "Musterprojekt West", zustandText: "Hängt" });
    expect(e.seit.text).toBe("4 Werktagen (16.12.2026)");
    expect(e.haengt[0]).toMatch(/^Schritt 1 ist fertig\./);
    expect(e.schritte.every((x) => x.wer)).toBe(true);
  });
  it("l'ordre : ce qui est à moi, ce qui est bloqué (le plus ancien d'abord), ce qui tourne", () => {
    const l = ablaeufeSicht(Q, O).eintraege, g = l.map(gruppeVon), h = l.filter((e) => gruppeVon(e) === "haengt").map((e) => (e.seit && e.seit.tag) || "9999");
    expect(g).toEqual([...g].sort((a, b) => ["mir", "haengt", "laeuft"].indexOf(a) - ["mir", "haengt", "laeuft"].indexOf(b)));
    expect(new Set(g).size).toBe(3); expect(h).toEqual([...h].sort());
  });
  it("tout ce qui est bloqué a un geste ; ce qui tourne n'en montre pas", () => {
    const l = ablaeufeSicht(Q, { ...O, profil: "chefin", darf: true }).eintraege, g = (id) => l.find((e) => e.id === id).geste;
    for (const e of l) expect(!!e.geste).toBe(e.beiMir || e.zustand !== "gruen");
    expect(g("v3")).toMatchObject({ art: "weitergeben" }); expect(g("v4")).toMatchObject({ art: "schirm", schirm: "todosall" });
    expect(g("v5")).toEqual({ art: "vertretung", text: "Vertretung bestimmen" }); expect(g("k1")).toMatchObject({ text: "Ja geben oder ablehnen", schirm: "lage" });
  });
  it("le bouton mène à l'écran du travail ; jamais à la paie, jamais sans droit", () => {
    const e = { jetzt: "Termin vereinbaren", name: "Fahrzeug: TÜV und Wartung", funktion: "lager_fuhrpark", profile: [], stand: "offen" };
    expect(gesteFuer(e, "chefin")).toEqual({ art: "schirm", text: "Termin vereinbaren", schirm: "fzwartung", ort: "TÜV & Wartung" });
    expect(gesteFuer(e, "lnb").art).toBe("detail"); expect(gesteFuer({ ...e, lohn: true }, "chefin").art).toBe("detail");
    expect(gesteFuer({ ...e, funktion: "personal_lohn", name: "x" }, "chefin").art).toBe("detail");
    expect(gesteFuer({ ...e, jetzt: "Den ganzen Vorgang mit allen Beteiligten abstimmen" }).text).toBe("TÜV & Wartung öffnen");
    for (const v of Object.keys(SCHIRM_NAME)) { expect(v).not.toMatch(/lohn/); expect(DISPO_ALLOW.master).toContain(v); }
  });
  it("la barre distingue fait, en cours et pas encore donné ; le motif d'un blocage : seulement pour la Leitung", () => {
    const h = renderToStaticMarkup(<Ablaeufe quellen={Q} heute={PROBE_HEUTE} darf />);
    for (const s of ["fertig", "jetzt", "wartet", "offen"]) expect(h).toContain(`<i data-s="${s}"`);
    const D = probeDossiers(); D.ketten.find((x) => x.kette.id === "v4").lage[0].aufgabe.blockGrund = "Werkstatt hat keinen Termin";
    const v4 = (darf) => ablaeufeSicht({ ...Q, dossiers: D }, { ...O, darf }).eintraege.find((e) => e.id === "v4").haengt.join(" ");
    expect(v4(true)).toContain("Blockiert: Werkstatt hat keinen Termin."); expect(v4(false)).not.toContain("Werkstatt");
  });
  it("pas lu : jamais 0, jamais « kein Ablauf »", () => {
    const s = ablaeufeSicht({ dossiers: null, kettenDossiers: null }, O);
    expect([s.gelesen, s.zahl, s.haengt, s.beiMir]).toEqual([false, null, null, null]);
    const h = renderToStaticMarkup(<Ablaeufe quellen={{ dossiers: null, kettenDossiers: null }} heute={PROBE_HEUTE} />);
    expect(h).toContain("nicht gelesen"); expect(h).not.toContain("Gerade läuft kein Ablauf"); expect(h).not.toMatch(/\(0\)/);
    expect(renderToStaticMarkup(<Ablaeufe quellen={{ dossiers: { ketten: [] }, kettenDossiers: [] }} heute={PROBE_HEUTE} />)).toContain("Gerade läuft kein Ablauf");
  });
  it("une seule des deux lectures tombée : le nombre reste, le manque est dit", () => {
    const s = ablaeufeSicht({ ...Q, kettenDossiers: null }, O);
    expect(s.gelesen).toBe(true); expect(s.nichtGelesen).toEqual(["Laufende Ketten nicht gelesen."]);
  });
  it("Lohn : aucun titre dans la recherche, aucune étape", () => {
    expect(katalogSicht().find((b) => b.id === "lohn").ablaeufe.every((a) => a.schritte.length === 0)).toBe(true);
    expect(katalogSuchen("lohn").every((a) => !a.lohn)).toBe(true);
    expect(katalogSuchen("tüv").length).toBeGreaterThan(0);
  });
  it("« Erledigt melden » : seulement pour la personne qui porte la tâche, jamais pour une étape qui attend", () => {
    const D = probeDossiers(), v1 = D.ketten.find((x) => x.kette.id === "v1"); v1.lage.find((z) => z.nr === 2).aufgabe.besitzerId = "konto-a";
    const q = { ...Q, dossiers: D };
    expect(meinSchritt(q, "v1", 2, { kontoId: "konto-a", drole: "verwaltung" })).toMatchObject({ aufgabeId: "kette:v1:folge_2" });
    expect(meinSchritt(q, "v1", 2, { kontoId: "konto-b", drole: "einsatzleiter" })).toBe(null);
    expect(meinSchritt(q, "v1", 2, { kontoId: "" })).toBe(null);
    expect(meinSchritt(q, "v3", 2, { kontoId: "konto-a" })).toBe(null);
  });
  it("en direct : seulement ketten et koordination réveillent l'écran, une fois par rafale", async () => {
    let ruf = null, n = 0, weg = 0;
    const stop = hoeren(() => { n += 1; }, { ruhe: 5, speicher: { subscribe: (f) => { ruf = f; return () => { weg += 1; }; } } });
    ruf({ key: "state:material" }); ruf({ key: "state:ketten" }); ruf({ key: "state:koordination" });
    await new Promise((r) => setTimeout(r, 30)); stop();
    expect([n, weg]).toEqual([1, 1]);
  });
});
