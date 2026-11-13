// T45 · M3 · 12.11.2026 — banc « chiffres = fonction ». Rouge sur la 33a @bcf6e6d236
// (le module n'existe pas), vert avec lui. Données inventées, aucun nom réel.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { auditKennzahlen } from "../../../lib/audit/kennzahlen.js";
import { zustaendigkeitLesen, zustaendigkeitLuecken, prozessRechte, PROZESSE, ROLLEN } from "../../../lib/zustaendigkeit.js";
import { kennzahlenSeite, nkFuerKennzahlen, darfKennzahlenSchirm } from "../logik.js";
import KennzahlenSchirm, { KennzahlenAnsicht } from "../KennzahlenSchirm.jsx";
import { kennzahlenSchirmAn, KENNZAHLEN_SCHIRM_SCHALTER } from "../schalter.js";

const JETZT = "2026-11-12T08:00:00.000Z";
const QUELLEN = {
  lnDeckung: [{ sid: "s1", festgestelltAm: "2026-11-02", akzeptiertAm: "2026-11-05T10:00:00Z" },
    { sid: "s2", festgestelltAm: "2026-11-03", akzeptiertAm: "2026-11-10T10:00:00Z" }, { sid: "s3", festgestelltAm: "2026-11-04" }],
  rueckstaende: [{ art: "rueckgabe", faellig: "2026-11-01" }, { art: "pflicht", faellig: "2026-11-20" }, { art: "kontrolle", faellig: "2026-11-02", erledigtAm: "2026-11-03" }],
  vorschlaege: [{ id: "v1", stand: "angenommen" }, { id: "v2", stand: "abgelehnt", grund: "x" }],
  nichtkonformitaeten: [{ id: "n1", erfasstAm: "2026-11-01", wirksamkeitGeprueftAm: "2026-11-09", wirksam: true }],
};
const MATRIX = { planung: { entscheidet: { personId: "p-1", name: "X-1" } }, abrechnung: { fuehrtAus: { personId: "p-2", name: "" } } };

describe("T45 chiffres = fonction", () => {
  it("chaque indicateur de la page = la sortie de auditKennzahlen (comptage : anzahl ; durée : median, mittel, schlechtester)", () => {
    const seite = kennzahlenSeite({ quellen: QUELLEN, jetzt: JETZT });
    const k = auditKennzahlen({ quellen: QUELLEN, jetzt: JETZT });
    expect(seite.kennzahlen.map((z) => z.schluessel)).toEqual(k.messungen.map((m) => m.schluessel));
    for (const m of k.messungen) {
      const z = seite.kennzahlen.find((x) => x.schluessel === m.schluessel);
      if (m.nichtGemessen) { expect(z.wert).toBeNull(); expect(z.nichtGemessen).toBe(true); continue; }
      expect(z.wert).toBe(m.einheit === "anzahl" ? m.anzahl : m.median);
      if (m.einheit !== "anzahl") { expect(z.mittel).toBe(m.mittel); expect(z.schlechtester).toBe(m.schlechtester); }
      expect(z.gesamt).toBe(m.population.gesamt);
    }
    const ln = seite.kennzahlen.find((x) => x.schluessel === "ln_annahme");
    expect(ln.wert).not.toBeNull();
    expect(seite.kennzahlen.find((x) => x.schluessel === "rueckstaende").wert).toBe(1);
  });

  it("une source non lue reste « nicht gemessen », jamais 0", () => {
    const seite = kennzahlenSeite({ quellen: {}, jetzt: JETZT });
    expect(seite.kennzahlen.length).toBe(7);
    for (const z of seite.kennzahlen) { expect(z.wert).toBeNull(); expect(z.nichtGemessen).toBe(true); }
    const html = renderToStaticMarkup(<KennzahlenAnsicht seite={seite} />);
    expect(html).not.toMatch(/data-wert="0"/);
  });

  it("la matrice de la page = zustaendigkeitLesen / Luecken / prozessRechte", () => {
    const seite = kennzahlenSeite({ matrixRoh: MATRIX, jetzt: JETZT });
    const m = zustaendigkeitLesen(MATRIX);
    expect(seite.luecken).toBe(zustaendigkeitLuecken(m).length);
    expect(seite.luecken).toBe(PROZESSE.length * ROLLEN.length - 2);
    for (const p of seite.prozesse) {
      expect(p.rechte).toEqual(prozessRechte(p.prozess, null));
      for (const r of p.rollen) expect(r.slot).toEqual(m[p.prozess].rollen[r.rolle]);
    }
    const html = renderToStaticMarkup(<KennzahlenAnsicht seite={seite} />);
    expect(html).toContain(`data-luecken="${seite.luecken}"`);
    expect(html).toContain("X-1");
    expect(html).not.toMatch(/<(input|textarea|select|form|button)\b/);
  });

  it("le registre NK : seul le renommage de wirksamkeit.{am,wirksam}", () => {
    expect(nkFuerKennzahlen(null)).toBeNull();
    expect(nkFuerKennzahlen([{ id: "n", erfasstAm: "2026-11-01", wirksamkeit: { am: "2026-11-04", wirksam: false } }, { id: "o", erfasstAm: "2026-11-02" }]))
      .toEqual([{ id: "n", erfasstAm: "2026-11-01", wirksamkeitGeprueftAm: "2026-11-04", wirksam: false },
        { id: "o", erfasstAm: "2026-11-02", wirksamkeitGeprueftAm: null, wirksam: undefined }]);
  });

  it("GF et Admin seulement ; interrupteur AUS par défaut : rien ne se monte", () => {
    expect(["chefin", "master"].every(darfKennzahlenSchirm)).toBe(true);
    for (const p of ["qm", "teamleiter", "lohn", "ma", ""]) expect(darfKennzahlenSchirm(p)).toBe(false);
    expect(KENNZAHLEN_SCHIRM_SCHALTER).toBe("audit:kennzahlen_schirm");
    expect(kennzahlenSchirmAn()).toBe(false);
    expect(renderToStaticMarkup(<KennzahlenSchirm drole="chefin" />)).toBe("");
    expect(renderToStaticMarkup(<KennzahlenSchirm drole="qm" an />)).toBe("");
  });
});
