import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Ablaeufe from "../Ablaeufe.jsx";
import { ablaeufeSicht, katalogSuchen, katalogSicht, meinSchritt } from "../sicht.js";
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
    const s = ablaeufeSicht(Q, O);
    expect(s.zahl).toBe(ABLAEUFE.zahlen.laufend);
    expect(s.eintraege.map((e) => [e.id, e.jetzt, e.schritt, e.von, e.zustand, e.schritte.map((x) => [x.titel, x.stand === "jetzt"])]))
      .toEqual(ABLAEUFE.laufend.map((l) => [l.vorgang, l.jetzt, l.schritt, l.von, l.zustand, l.schritte.map((x) => [x.titel, x.stand === "jetzt"])]));
    expect(s.haengt + s.laeuft).toBe(s.zahl);
  });
  it("où, chez qui, depuis quand, ce qui bloque", () => {
    const e = ablaeufeSicht(Q, O).eintraege.find((x) => x.id === "v3");
    expect(e).toMatchObject({ jetzt: "Unterschrift einholen", schritt: 2, von: 3, wartet: true, anlass: "Musterprojekt West", zustandText: "Hängt" });
    expect(e.seit.text).toBe("4 Werktagen (16.12.2026)");
    expect(e.haengt[0]).toMatch(/^Schritt 1 ist fertig\./);
    expect(e.schritte.every((x) => x.wer)).toBe(true);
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
