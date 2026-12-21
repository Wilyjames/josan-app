// ============================================================
//  T39 · 12.11.2026 — BANC : chaque domaine voit ses éléments (droits
//  existants, rien de plus), les trois lectures, la source muette, et
//  l'interrupteur AUS (rien n'est monté).
//  Rouge sur la base @bcf6e6d236 (le module n'existe pas), vert avec.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { DISPO_ALLOW, ansichtenVon } from "../../../lib/roles.js";
import { DOMAENEN, sichtbareDomaenen, quellenLesen, zuErledigen, nachZeitraum, abdeckung,
  zaehler, POSTFACH_SCHALTER } from "../logik.js";
import { kraftstoffEintraege, materialEintraege, lohnEintraege } from "../quellen.js";
import DomaenenPostfach, { DomaenenPostfachInhalt } from "../DomaenenPostfach.jsx";

const JETZT = new Date("2026-11-12T09:00:00Z");   // jeudi, KW 46

const LEITSTAND = { anfragen: [
  { id: "a1", status: "eingereicht", name: "MA-1", betragVorschlag: 45, createdAt: "2026-11-12T07:00:00Z" },
  { id: "a2", status: "angenommen", name: "MA-2", createdAt: "2026-11-02T07:00:00Z", beleg: { status: "fehlt" } },
  { id: "a3", status: "angenommen", name: "MA-3", createdAt: "2026-11-03T07:00:00Z", beleg: { status: "eingereicht", createdAt: "2026-11-10T07:00:00Z" } },
  { id: "a4", status: "angenommen", name: "MA-4", createdAt: "2026-10-01T07:00:00Z", beleg: { status: "geprueft", createdAt: "2026-10-02T07:00:00Z" } },
  { id: "a5", status: "abgelehnt", name: "MA-5", createdAt: "2026-10-05T07:00:00Z" },
] };
const MATERIAL = { miete: [
  { id: "m1", bezeichnung: "Rüttelplatte", baustelle: "BS-1", beginn: "2026-11-01", rueckgabeGeplant: "2026-11-10", anhangId: "f1" },
  { id: "m2", bezeichnung: "Bagger", baustelle: "BS-2", beginn: "2026-11-01", rueckgabeGeplant: "2026-11-30" },
  { id: "m3", bezeichnung: "Walze", baustelle: "BS-3", beginn: "2026-10-01", rueckgabeGeplant: "2026-10-10", rueckgabeIst: "2026-10-09" },
  { id: "m4", bezeichnung: "Alt", beginn: "2026-09-01", archiv: { art: "archiviert" } },
] };
const ABZUEGE = [
  { id: "z1", status: "vorgeschlagen", betrag: 12.5, maName: "MA-2", monat: "2026-11", vorgeschlagenAm: "2026-11-11T08:00:00Z" },
  { id: "z2", status: "bestaetigt", betrag: 3, maName: "MA-3", monat: "2026-10", createdAt: "2026-10-20T08:00:00Z" },
];
const QUELLEN = () => ({
  kraftstoff: vi.fn(async () => ({ ok: true, eintraege: kraftstoffEintraege(LEITSTAND) })),
  material: vi.fn(async () => ({ ok: true, eintraege: materialEintraege(MATERIAL, "2026-11-12") })),
  lohn: vi.fn(async () => ({ ok: true, eintraege: lohnEintraege(ABZUEGE) })),
});

describe("T39 — chaque domaine voit ses éléments", () => {
  it("① un profil voit exactement les domaines dont il ouvre déjà l'écran", () => {
    for (const drole of Object.keys(DISPO_ALLOW)) {
      const v = ansichtenVon(drole);
      const ids = sichtbareDomaenen(v).map((d) => d.id);
      const erwartet = DOMAENEN.filter((d) => v.includes(d.ansicht)).map((d) => d.id);
      expect(ids, drole).toEqual(erwartet);
    }
    // témoins nommés : la matrice d'aujourd'hui
    expect(sichtbareDomaenen(ansichtenVon("kraftstoff")).map((d) => d.id)).toEqual(["kraftstoff"]);
    expect(sichtbareDomaenen(ansichtenVon("material")).map((d) => d.id)).toEqual(["material"]);
    expect(sichtbareDomaenen(ansichtenVon("lohn")).map((d) => d.id)).toEqual(["kraftstoff", "lohn"]);
    expect(sichtbareDomaenen(ansichtenVon("unterkunft"))).toEqual([]);
  });

  it("② une source d'un domaine invisible n'est jamais lue ; chaque entrée porte son domaine", async () => {
    for (const drole of Object.keys(DISPO_ALLOW)) {
      const q = QUELLEN();
      const sicht = sichtbareDomaenen(ansichtenVon(drole));
      const r = await quellenLesen(sicht, q);
      for (const d of DOMAENEN) {
        const gesehen = sicht.some((x) => x.id === d.id);
        expect(q[d.id].mock.calls.length, `${drole}/${d.id}`).toBe(gesehen ? 1 : 0);
      }
      for (const e of r) for (const x of e.eintraege) {
        expect(x.domaene).toBe(e.domaene);
        expect(x.id.startsWith({ kraftstoff: "ks-", material: "mat-", lohn: "lohn-" }[e.domaene])).toBe(true);
      }
    }
  });

  it("③ zu erledigen : par urgence, sans les affaires closes", async () => {
    const [ks, mat, lohn] = await quellenLesen(DOMAENEN, QUELLEN());
    const k = zuErledigen(ks.eintraege, JETZT);
    expect(k.anzahl).toBe(3);   // a1 à décider, a2 Beleg fehlt, a3 Beleg à contrôler
    expect(k.gruppen.heute.map((e) => e.id)).toEqual(["ks-beleg:a2", "ks-beleg:a3", "ks-anfrage:a1"]);   // ouvert depuis avant = à faire aujourd'hui, le plus ancien d'abord
    const m = zuErledigen(mat.eintraege, JETZT);
    expect(m.gruppen.ueberfaellig.map((e) => e.id)).toEqual(["mat-miete:m1"]);
    expect(m.anzahl).toBe(1);   // m2 läuft, m3 zurück, m4 archiviert
    expect(zuErledigen(lohn.eintraege, JETZT).anzahl).toBe(1);
  });

  it("④ nach Zeitraum : Tag, Woche, Monat, Jahr", async () => {
    const [ks] = await quellenLesen(DOMAENEN, QUELLEN());
    expect(nachZeitraum(ks.eintraege, "monat").map((g) => g.periode)).toEqual(["2026-11", "2026-10"]);
    expect(nachZeitraum(ks.eintraege, "jahr")).toHaveLength(1);
    expect(nachZeitraum(ks.eintraege, "woche")[0].periode).toBe("2026-KW46");
    expect(nachZeitraum(ks.eintraege, "tag")[0].periode).toBe("2026-11-12");
  });

  it("⑤ Abdeckung : Kraftstoff et Material la portent, Lohn ne l'affiche pas", async () => {
    const [ks, mat, lohn] = await quellenLesen(DOMAENEN, QUELLEN());
    expect(abdeckung("kraftstoff", ks.eintraege)).toMatchObject({ erwartet: 3, vorhanden: 1, teilweise: 1, fehlt: 1 });
    expect(abdeckung("material", mat.eintraege)).toMatchObject({ erwartet: 3, vorhanden: 1, fehlt: 2 });
    expect(abdeckung("lohn", lohn.eintraege)).toBeNull();
  });

  it("⑥ une source muette n'est jamais un zéro", async () => {
    const q = { ...QUELLEN(), kraftstoff: async () => { throw new Error("Netz weg"); } };
    const [ks] = await quellenLesen(DOMAENEN.slice(0, 1), q);
    expect(ks).toMatchObject({ ok: false, eintraege: null, grund: "Netz weg" });
    expect(zaehler(ks, JETZT)).toBeNull();
    const html = renderToStaticMarkup(h(DomaenenPostfachInhalt, { ansichten: ["fuel"], jetzt: JETZT, ergebnisseStart: [ks], quellen: q }));
    expect(html).toContain("Eine Quelle dieses Postfachs hat nicht geantwortet");
    expect(html).toContain("Netz weg");
  });

  it("⑦ l'écran d'un profil Material ne montre que la boîte Material", async () => {
    const sicht = sichtbareDomaenen(ansichtenVon("material"));
    const r = await quellenLesen(sicht, QUELLEN());
    const html = renderToStaticMarkup(h(DomaenenPostfachInhalt, { drole: "material", jetzt: JETZT, ergebnisseStart: r, quellen: QUELLEN() }));
    expect(html).toContain('data-domaene="material"');
    expect(html).not.toContain('data-domaene="kraftstoff"');
    expect(html).not.toContain('data-domaene="lohn"');
    expect(html).toContain('data-postfach-eintrag="mat-miete:m1"');
    expect(html).not.toContain("ks-");
  });

  it("⑧ interrupteur AUS : rien n'est monté ; le nom est celui du concept", () => {
    expect(POSTFACH_SCHALTER).toBe("postfach:domaenen");
    expect(renderToStaticMarkup(h(DomaenenPostfach, { drole: "master", an: false }))).toBe("");
    expect(renderToStaticMarkup(h(DomaenenPostfach, { drole: "master", an: true }))).toContain("Postfach");
  });
});
