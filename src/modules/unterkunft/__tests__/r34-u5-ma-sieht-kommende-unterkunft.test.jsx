// ============================================================
//  R34 · U5 (Écran-Test, 27.10) — le Mitarbeiter ne voyait son logement que
//  le jour même. Il le voit désormais sur la carte de la Schicht (maison,
//  adresse, contact de CETTE nuit) et au profil (« Meine Unterkünfte
//  (kommend) »). Sans un montant.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { kommendeAufenthalte } from "../logic.js";
import { SchichtUnterkunftAnzeige, MaUnterkunftKommendListe } from "../components/MaUnterkunftKommend.jsx";
import { quelle } from "../../../__tests__/_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const HAUS = { id: "h1", name: "Pension Rhein", adresse: "Rheinstraße 3, 68159 Mannheim", kontakt: "0621 123456",
  kostenMonat: 600, belegungen: [
    { id: "b1", maId: "p-vt2609-m06", name: "Andrei Popescu", von: "2026-11-02", bis: "2026-11-06" },
    { id: "b0", maId: "p-vt2609-m06", name: "Andrei Popescu", von: "2026-10-20", bis: "2026-10-23" },
    { id: "b9", maId: "m-anders", name: "Jemand Anders", von: "2026-11-02", bis: "2026-11-06" }] };

describe("R34 · U5 — le logement à venir chez le Mitarbeiter", () => {
  it("les séjours à venir, par id OU par nom, triés ; ni le passé ni les autres", () => {
    const l = kommendeAufenthalte([HAUS], { maId: "p-vt2609-m06" }, "2026-10-28");
    expect(l.map((x) => x.belegung.id)).toEqual(["b1"]);
    expect(kommendeAufenthalte([HAUS], { name: "andrei  popescu" }, "2026-10-28").map((x) => x.belegung.id)).toEqual(["b1"]);
    expect(kommendeAufenthalte([HAUS], { maId: "p-vt2609-m06" }, "2026-11-03")).toEqual([]);   // en cours = « aktuell », pas « kommend »
  });

  it("la carte de la Schicht du mardi 03.11 dit la maison, l'adresse, le contact", () => {
    const html = renderToStaticMarkup(<SchichtUnterkunftAnzeige unterkuenfte={[HAUS]} maId="p-vt2609-m06" name="Andrei Popescu" datum="2026-11-03" />);
    expect(html).toContain('data-anker="ma-schicht-unterkunft"');
    expect(html).toContain("Pension Rhein");
    expect(html).toContain("Rheinstraße 3, 68159 Mannheim");
    expect(html).toContain("0621 123456");
    expect(html).not.toMatch(/€|600/);
    expect(renderToStaticMarkup(<SchichtUnterkunftAnzeige unterkuenfte={[HAUS]} maId="p-vt2609-m06" datum="2026-11-09" />)).toBe("");
  });

  it("le profil liste « Meine Unterkünfte (kommend) »", () => {
    const html = renderToStaticMarkup(<MaUnterkunftKommendListe unterkuenfte={[HAUS]} maId="p-vt2609-m06" name="Andrei Popescu" heute="2026-10-28" />);
    expect(html).toContain("Meine Unterkünfte (kommend)");
    expect(html).toContain("02.11.2026 → 06.11.2026");   // 04.11.2026 · AUD-D12-012 : TT.MM.JJJJ côté salarié
    expect(html).not.toMatch(/€|600/);
  });

  it("l'app monte les deux lectures : carte de la Schicht et panneau du profil", () => {
    const app = quelle();
    expect(app).toMatch(/<MaSchichtInfo m=\{sm\} tt=\{tt\}\/><SchichtUnterkunft maId=\{me\?\.id\|\|""\} name=\{name\}/);
    const panel = app.slice(app.indexOf("function MaUnterkunftPanel("), app.indexOf("function MaFahrgemeinschaftPanel("));
    expect(panel).toContain('<MaUnterkunftKommend maId={me?.id||""} name={name}/>');
  });
});
