// C2-PLAN-QUELLEN 1222 — fix:planspiel_belege_heute_1222 : les chemins de dépôt du jour dans chaque bâtiment. Données inventées.
import { describe, expect, it } from "vitest";
import { BELEG_WEGE, NICHT_GEZEIGT } from "../wege.js";
import { BELEGE_HEUTE_SCHALTER, belegWege, belegeDazu, wegeVon } from "../belege.js";
import { DROLE_LABEL } from "../../../../../../lib/roles.js";
import { INNEN_SCHALTER } from "../../../innen.js";
import { belegePruefen } from "../../heute/pruefen.js";

const AN = (k) => k === BELEGE_HEUTE_SCHALTER;
const je = (d, q, o) => Object.fromEntries(belegWege(d, q, o).map((w) => [w.id, w]));

describe("fix:planspiel_belege_heute_1222", () => {
  it("AUS, refusé, bâtiment sans chemin : le même objet", () => {
    const m = { objekte: [] };
    expect(belegeDazu("kraftstoff", m, {}, { an: () => false })).toBe(m);
    const v = { verweigert: true }; expect(belegeDazu("kraftstoff", v, {}, { an: AN })).toBe(v);
    expect(belegeDazu("zwilling", m, {}, { an: AN })).toBe(m);
    expect(belegeDazu("kraftstoff", m, {}, { an: AN }).belege1222.length).toBe(6);
  });
  it("la table : ids uniques, bâtiments et profils qui existent, aucune paie", () => {
    expect(new Set(BELEG_WEGE.map((w) => w.id)).size).toBe(BELEG_WEGE.length);
    for (const w of BELEG_WEGE) {
      expect(INNEN_SCHALTER[w.domaene], w.id).toBeTruthy();
      for (const p of w.wer) expect(p === "mitarbeiter" || p === "buero" || p === "extern" || DROLE_LABEL[p], `${w.id} ${p}`).toBeTruthy();
      for (const p of w.prueft) expect(DROLE_LABEL[p], `${w.id} ${p}`).toBeTruthy();
      expect(w.stufen, w.id).toMatch(/^(x|e?z?p?a?)$/);
      expect(w.name).not.toMatch(/lohnabrechnung|gehalt/i);
    }
  });
  it("compte à l'état réel : un LN « geprueft » est angenommen, un Tankbeleg « geprueft » est geprüft", () => {
    const k = je("kraftstoff", { leitstand: { anfragen: [{ beleg: { status: "eingereicht" } }, { beleg: { status: "geprueft" } }, { beleg: { status: "fehlt" } }, { geloescht: true, beleg: { status: "eingereicht" } }, {}] } });
    expect(k.tankbeleg.zahl).toEqual({ erhalten: 1, geprueft: 1, angenommen: 0, abgelehnt: 0 }); expect(k.tankbeleg.zahlText).toBe("1 zu prüfen, 1 geprüft");
    const ln = [{ baustelle: "b1", status: "geprueft" }, { baustelle: "b1", status: "hochgeladen" }, { baustelle: "b2", status: "abgelehnt" }];
    expect(je("baustelle", { ln }, { ziel: "b1" })["ln-mitarbeiter"].zahlText).toBe("1 zu prüfen, 1 angenommen");
    const m = je("material", { uebersicht: { bewegungen: [{ empfangFotoId: "f1" }, {}], rueckgaben: [{ fotoId: "f2", status: "akzeptiert" }, { status: "pruefung" }] } });
    expect(m["material-uebergabe-foto"].zahlText).toBe("1 abgelegt"); expect(m["material-rueckgabe-foto"].zahlText).toBe("1 angenommen");
    const f = je("fuhrpark", { uebersicht: { dokumente: [], ereignisse: [{ typ: "panne", fotoId: "a", rechnungDateiId: "r" }], protokolle: [{ fotoIds: ["x"], widerrufen: true }] } });
    expect(f["panne-foto"].zahl.erhalten).toBe(1); expect(f["schaden-foto"].zahlText).toBe("noch nichts erfasst"); expect(f["fahrzeug-protokoll"].zahl.erhalten).toBe(0);
  });
  it("source pas lue : jamais 0 ; chemin sans compte : dit", () => {
    const k = je("kraftstoff", {});
    expect(k.tankbeleg.zahl).toBeNull(); expect(k.tankbeleg.zahlText).toBe("nicht gelesen"); expect(k["notfall-tankung"].zahlText).toBe("nicht gezählt");
    expect(je("fuhrpark", { uebersicht: {} })["fahrzeug-dokument"].zahlText).toBe("nicht gelesen");
  });
  it("les phrases : qui, d'où, qui prüft ; fichier non gardé dit", () => {
    expect(je("kraftstoff", {}).tankbeleg.satz).toBe(`Von: Mitarbeiter (Handy). Prüfen: ${DROLE_LABEL.kraftstoff} und ${DROLE_LABEL.chefin}.`);
    expect(belegWege("wochenplan")[0].satz).toContain("nicht aufbewahrt");
    expect(je("unterkunft")["unterkunft-protokoll-foto"].satz).toContain("Niemand prüft");
    expect(wegeVon("mitarbeiter").length).toBeGreaterThan(20);
    for (const d of Object.keys(INNEN_SCHALTER)) for (const w of belegWege(d)) expect(`${w.name} ${w.satz} ${w.zahlText}`).not.toMatch(/undefined|state:|master|null|[aou]e(?=[gfr]t)/);
  });
  it("le contrôle rougit : un champ de fichier neuf, ou disparu", () => {
    const alle = [...new Set([...BELEG_WEGE.flatMap((w) => w.dateien), ...Object.keys(NICHT_GEZEIGT)])].map((d) => (d.startsWith("src/") ? d : `src/modules/${d}`));
    expect(belegePruefen(alle)).toEqual([]);
    expect(belegePruefen([...alle, "src/modules/neu/Neu.jsx"])[0]).toContain("neu/Neu.jsx");
    expect(belegePruefen(alle.slice(1))[0]).toContain("n'existe plus");
  });
});
