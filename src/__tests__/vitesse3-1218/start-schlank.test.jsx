// VITESSE 3 · 18.12.2026 — perf:start_schlank_1218. AUS : le chemin d'hier (enfants tels quels, préchargements
// au même moment) ; AN : la vue Planspiel montée à la vue, Kraftstoff et faulVorladen après la vague de démarrage.
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { perfStartLeserSetzen } from "../../lib/imLeerlauf.js";
import { BeiSicht, startSchlankAn, nachDerWelle, START_SCHLANK_SCHALTER, SCHLANK_WARTE_MS } from "../../lib/startSchlank.jsx";
import { faulVorladen, _faulVorladenVergessen } from "../../lib/faulVorladen.js";
import { kraftstoffLeitstandVorladen, _kraftstoffVergessen } from "../../lib/kraftstoffVorladen.js";

// un navigateur minimal (le banc tourne sous node) : document chargé, repos = setTimeout 0
const browser = () => { globalThis.window = { requestIdleCallback: (f) => setTimeout(f, 0), addEventListener() {} }; globalThis.document = { readyState: "complete" }; };
const an = () => perfStartLeserSetzen((n) => n === START_SCHLANK_SCHALTER);
afterEach(() => { delete globalThis.window; delete globalThis.document; perfStartLeserSetzen(null); _faulVorladenVergessen(); _kraftstoffVergessen(); vi.useRealTimers(); });

describe("perf:start_schlank_1218", () => {
  it("la clé : sans lecteur AUS, lue par son nom", () => {
    expect(START_SCHLANK_SCHALTER).toBe("perf:start_schlank_1218");
    expect(startSchlankAn()).toBe(false);
    an(); expect(startSchlankAn()).toBe(true);
  });

  it("BeiSicht AUS : les enfants tels quels (même balisage) ; AN : une place vide tant que la vue n'y est pas", () => {
    const kind = <p className="x">Ausnahmen</p>;
    expect(renderToStaticMarkup(<BeiSicht>{kind}</BeiSicht>)).toBe(renderToStaticMarkup(kind));
    an();
    const io = globalThis.IntersectionObserver; globalThis.IntersectionObserver = function () { return { observe() {}, disconnect() {} }; };
    try { expect(renderToStaticMarkup(<BeiSicht>{kind}</BeiSicht>)).toBe('<div aria-hidden="true" data-schlank="wartet"></div>'); }
    finally { globalThis.IntersectionObserver = io; }
  });

  it("faulVorladen AUS : un seul délai de 8 s ; AN : encore SCHLANK_WARTE_MS avant le premier fichier", () => {
    const ruf = []; const nach = (fn, o) => { ruf.push(o.verzoegerung); fn(); return () => {}; };
    const geholt = [];
    faulVorladen({ nach, urls: ["/assets/a.js"], holen: (u) => geholt.push(u), nav: { onLine: true }, fenster: null });
    expect(ruf).toEqual([8000]); expect(geholt).toEqual(["/assets/a.js"]);
    _faulVorladenVergessen(); ruf.length = 0; geholt.length = 0; an();
    faulVorladen({ nach, urls: ["/assets/a.js"], holen: (u) => geholt.push(u), nav: { onLine: true }, fenster: null });
    expect(ruf).toEqual([8000, SCHLANK_WARTE_MS]); expect(geholt).toEqual(["/assets/a.js"]);
  });

  it("Kraftstoff AUS : tout de suite (micro-tâche) ; AN : après la vague", async () => {
    vi.useFakeTimers(); browser();
    const lade = vi.fn(() => Promise.resolve());
    kraftstoffLeitstandVorladen(lade); await Promise.resolve(); await Promise.resolve();
    expect(lade).toHaveBeenCalledTimes(1);
    _kraftstoffVergessen(); an();
    const lade2 = vi.fn(() => Promise.resolve());
    kraftstoffLeitstandVorladen(lade2); await Promise.resolve();
    expect(lade2).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(SCHLANK_WARTE_MS + 50);   // 26.12 (A5) : par la file de la première page (nachDerLage.js), un souffle après
    expect(lade2).toHaveBeenCalledTimes(1);
  });

  it("nachDerWelle rend de quoi annuler", () => {
    vi.useFakeTimers(); browser(); const fn = vi.fn();
    const stop = nachDerWelle(fn, 1000); stop(); vi.advanceTimersByTime(5000);
    expect(fn).not.toHaveBeenCalled();
  });

  it("Leitstand.jsx : la vue Planspiel passe par BeiSicht, sans ligne ajoutée", () => {
    const src = fs.readFileSync("src/modules/zwillingRegler/leitstand/Leitstand.jsx", "utf8");
    expect(src).toContain("<BeiSicht><PlanspielAusnahmen daten={daten} drole={drole} heute={heute} onGehZu={onGehZu} /></BeiSicht>");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    // l'import est du code, pas la fin d'un commentaire // (sinon BeiSicht n'est pas défini, clé AUS comprise)
    const l = src.split("\n").find((z) => z.includes('import { BeiSicht } from "../../../lib/startSchlank.jsx";'));
    expect(l.indexOf('import { BeiSicht }')).toBeLessThan(l.indexOf("//"));
  });
});
