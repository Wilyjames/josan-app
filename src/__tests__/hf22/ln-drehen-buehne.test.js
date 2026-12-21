// ============================================================
//  17.11.2026 · HF22 — LES GESTES de l'outil « Leistungsnachweis drehen », dans un vrai Chromium
//  (la maison n'a pas de DOM au banc : rev-components-1111/_buehne.js). Une photo inventée (40 × 20) et un PDF
//  inventé de 2 pages ; le vrai canvas, le vrai pdf-lib, la vraie porte lnDrehen sur le magasin de démo.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buehne } from "../rev-components-1111/_buehne.js";

let b;
beforeAll(async () => {
  b = await buehne(`
    import { createRoot } from "react-dom/client";
    import { createElement as h } from "react";
    import { PDFDocument } from "pdf-lib";
    import { css } from "@src/styles.js";
    import { setDemo, sGet, sSet } from "@src/lib/storage.js";
    import { _readFromFuerBank } from "@src/data/backendFlag.js";
    import { setVerlaufAkteur, verlaufListe } from "@src/lib/verlauf.js";
    import LnDateiVorschau, { LnDrehAnsicht } from "@src/modules/ln/components/LnDrehAnsicht.jsx";
    import { pdfSeitenDrehung } from "@src/lib/dateiDrehen.js";
    const KEY = "09.11-15.11.26|0|1", KEY2 = "09.11-15.11.26|0|2";
    const mass = (data) => new Promise((ok) => { const i = new Image(); i.onload = () => ok([i.naturalWidth, i.naturalHeight]); i.src = data; });
    window.__start = async () => {
      const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
      setDemo(true); _readFromFuerBank({ "ln:drehen": "an" }); setVerlaufAkteur({ name: "Anna Beispiel", drole: "lnb" });
      const c = document.createElement("canvas"); c.width = 40; c.height = 20; const x = c.getContext("2d");
      x.fillStyle = "#c00"; x.fillRect(0, 0, 20, 20); x.fillStyle = "#00c"; x.fillRect(20, 0, 20, 20);
      const foto = { name: "foto.png", type: "image/png", data: c.toDataURL("image/png") };
      const doc = await PDFDocument.create(); doc.addPage([595, 842]); doc.addPage([595, 842]);
      const pdf = { name: "ln-scan.pdf", type: "application/pdf", data: await doc.saveAsBase64({ dataUri: true }) };
      await sSet("file:f-foto", foto); await sSet("file:f-pdf", pdf);
      await sSet("state:ln", { [KEY]: { st: "geprueft", quelle: "sakra", fileId: "f-foto", fname: "foto.png", wer: "Bert Muster", pruefer: "Anna Beispiel" },
        [KEY2]: { st: "hochgeladen", quelle: "sakra", fileId: "f-pdf", fname: "ln-scan.pdf", wer: "Bert Muster" } });
      window.__foto = foto; window.__pdf = pdf; window.__toasts = [];
      window.__lage = async () => { const ln = await sGet("state:ln", {}); const r = ln[KEY], r2 = ln[KEY2];
        return { fileId: r.fileId, st: r.st, fassungen: (r.fassungen || []).map((f) => [f.fileId, f.gedreht, f.von]),
          neu: await mass((await sGet("file:" + r.fileId, null)).data), alt: await mass((await sGet("file:f-foto", null)).data),
          pdfId: r2.fileId, pdfSt: r2.st, pdfRot: await pdfSeitenDrehung((await sGet("file:" + r2.fileId, null)).data), pdfAlt: await pdfSeitenDrehung((await sGet("file:f-pdf", null)).data),
          verlauf: (await verlaufListe()).filter((e) => e.aktion === "ln_gedreht").map((e) => [e.akteur, e.ref, e.details.drehung]) }; };
      const root = createRoot(document.getElementById("root"));
      window.__zeigeFoto = () => root.render(h(LnDateiVorschau, { key: "foto", file: { ...foto, fileId: "f-foto" }, name: "foto.png", onClose: () => {}, toast: (t) => window.__toasts.push(t) }));
      // le PDF : le peintre pdf.js a besoin de son worker (réseau coupé sur la scène) — ici un peintre de banc qui dit le /Rotate de chaque page
      const malen = async (d) => ({ seiten: (await pdfSeitenDrehung(d.data)).map((s) => ({ nr: s.seite, bild: foto.data, rot: s.grad })) });
      window.__zeigePdf = () => root.render(h(LnDrehAnsicht, { key: "pdf", file: pdf, fileId: "f-pdf", name: "ln-scan.pdf", onClose: () => {}, malen, toast: (t) => window.__toasts.push(t) }));
    };`);
}, 180000);
afterAll(async () => { if (b) await b.zu(); });

const groesse = (page) => page.evaluate(() => { const i = document.querySelector('[data-anker="ln-drehen-seite"] img'); return [i.naturalWidth, i.naturalHeight]; });

describe("HF22 · l'outil, dans Chromium", () => {
  it("photo : « ↻ 90° » tourne l'aperçu tout de suite (40 × 20 → 20 × 40), rien n'est écrit avant « Drehung speichern »", async () => {
    if (!b.page) return console.warn("banc sans navigateur : " + b.grund);
    await b.page.evaluate(() => window.__zeigeFoto());
    await b.page.waitForSelector('[data-anker="ln-drehen-s1-90"]');
    expect(await groesse(b.page)).toEqual([40, 20]);
    expect(await b.page.locator('[data-anker="ln-drehen-speichern"]').isDisabled()).toBe(true);
    await b.page.click('[data-anker="ln-drehen-s1-90"]');
    await b.page.waitForSelector('[data-anker="ln-drehen-offen"]');
    await b.page.waitForFunction(() => document.querySelector('[data-anker="ln-drehen-seite"] img').naturalWidth === 20);
    expect(await groesse(b.page)).toEqual([20, 40]);
    const vor = await b.page.evaluate(() => window.__lage());
    expect(vor.fileId).toBe("f-foto"); expect(vor.fassungen).toEqual([]);
    expect(b.fehler).toEqual([]);
  });
  it("photo : « Drehung speichern » pose une Fassung neuve tournée ; l'originale reste 40 × 20 ; le statut « geprüft » ne bouge pas ; le Verlauf nomme l'auteur", async () => {
    if (!b.page) return console.warn("banc sans navigateur : " + b.grund);
    await b.page.click('[data-anker="ln-drehen-speichern"]');
    await b.page.waitForFunction(() => window.__toasts.length === 1);
    const l = await b.page.evaluate(() => window.__lage());
    expect(l.fileId).not.toBe("f-foto"); expect(l.st).toBe("geprueft");
    expect(l.neu).toEqual([20, 40]); expect(l.alt).toEqual([40, 20]);
    expect(l.fassungen).toEqual([["f-foto", [{ seite: 1, grad: 90 }], "Anna Beispiel"]]);
    expect(l.verlauf).toEqual([["Anna Beispiel", "09.11-15.11.26|0|1", "90°, Seite 1"]]);
    expect(await b.page.evaluate(() => window.__toasts)).toEqual(["Drehung gespeichert — die vorherige Fassung bleibt erhalten."]);
    expect(await b.page.locator('[data-anker="ln-drehen-offen"]').count()).toBe(0);
    expect(await b.page.locator('[data-anker="ln-drehen-speichern"]').isDisabled()).toBe(true);
    expect(b.fehler).toEqual([]);
  });
  it("PDF de 2 pages : boutons par page et « Alle Seiten » ; page 2 à gauche, puis tout à 180°, « Zurücksetzen », enregistrement de la seule page 2", async () => {
    if (!b.page) return console.warn("banc sans navigateur : " + b.grund);
    await b.page.evaluate(() => window.__zeigePdf());
    await b.page.waitForSelector('[data-anker="ln-drehen-s2-270"]');
    expect(await b.page.locator('[data-anker="ln-drehen-seite"]').count()).toBe(2);
    expect(await b.page.locator('[data-anker="ln-drehen-alle-90"]').count()).toBe(1);
    await b.page.click('[data-anker="ln-drehen-alle-180"]');
    await b.page.waitForSelector('[data-anker="ln-drehen-zurueck"]');
    await b.page.click('[data-anker="ln-drehen-zurueck"]');
    await b.page.waitForFunction(() => !document.querySelector('[data-anker="ln-drehen-offen"]'));
    await b.page.click('[data-anker="ln-drehen-s2-270"]');
    await b.page.waitForSelector('[data-anker="ln-drehen-offen"]');
    await b.page.waitForFunction(() => !document.querySelector('[data-anker="ln-drehen-speichern"]').disabled);
    await b.page.click('[data-anker="ln-drehen-speichern"]');
    await b.page.waitForFunction(() => window.__toasts.length === 2);
    const l = await b.page.evaluate(() => window.__lage());
    expect(l.pdfId).not.toBe("f-pdf"); expect(l.pdfSt).toBe("hochgeladen");
    expect(l.pdfRot).toEqual([{ seite: 1, grad: 0 }, { seite: 2, grad: 270 }]);
    expect(l.pdfAlt).toEqual([{ seite: 1, grad: 0 }, { seite: 2, grad: 0 }]);
    expect(l.verlauf.map((v) => v[2]).sort()).toEqual(["270°, Seite 2", "90°, Seite 1"]);
    expect(b.fehler).toEqual([]);
  });
  it("390 px : la fenêtre ne déborde pas, les boutons se touchent (≥ 40 px de haut)", async () => {
    if (!b.page) return console.warn("banc sans navigateur : " + b.grund);
    const m = await b.page.evaluate(() => {
      const k = [...document.querySelectorAll('[data-anker^="ln-drehen-s"], [data-anker^="ln-drehen-alle"]')].map((e) => Math.round(e.getBoundingClientRect().height));
      return { breit: document.documentElement.scrollWidth, innen: window.innerWidth, leiste: document.querySelector(".ln-dreh-leiste").scrollWidth - document.querySelector(".ln-dreh-leiste").clientWidth, min: Math.min(...k) };
    });
    expect(m.breit).toBeLessThanOrEqual(m.innen); expect(m.leiste).toBeLessThanOrEqual(0); expect(m.min).toBeGreaterThanOrEqual(40);
  });
});
