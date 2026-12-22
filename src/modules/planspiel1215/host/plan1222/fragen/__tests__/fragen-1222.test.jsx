// PLAN 1222 · FRAGEN — bancs sur la donnée d'essai commune (inventée).
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { probeStand } from "../../stunde/_probe.js";
import { punktFragen, linienAus, FRAGEN, menge, montagVon } from "../modell.js";
import { setzen, lesen } from "../merker.js";
import Fiche from "../Fiche.jsx";
import teil from "../teil.js";

const S = probeStand();
const ALLE = [...S.glieder.map((g) => `g${g.nr}`), ...S.bedingungen.map((b) => `bed.${b.key}`), ...S.profile.map((p) => `prof.${p.key}`), ...S.schichten.map((x) => `schicht:${x.id}`), ...S.projekte.map((p) => `projekt:${p.id}`)];
const a = (id, s = S) => punktFragen(id, s).fragen.map((f) => f.antwort);

describe("chaque point du schéma répond", () => {
  it("les cinq questions dans l'ordre ; texte lisible ou null, jamais NaN ni montant", () => {
    for (const id of ALLE) {
      const f = punktFragen(id, S); expect(f.fragen.map((x) => x.frage)).toEqual(FRAGEN);
      for (const t of [...a(id), f.ursache, f.zustaendig, f.frist, f.stunden, f.wirkung]) if (t !== null) { expect(t, id).toBeTypeOf("string"); expect(t, id).not.toMatch(/undefined|null|NaN|€|\d{4}-\d{2}-\d{2}/); }
    }
  });
  it("point inconnu ou état absent : null", () => { expect(punktFragen("g9", S)).toBe(null); expect(punktFragen("org.sinne", S)).toBe(null); expect(punktFragen("g1", null)).toBe(null); expect(punktFragen(null, S)).toBe(null); });
  it("les heures d'un maillon sont celles de l'état commun, rien n'est recalculé", () => {
    for (const g of S.glieder.filter((x) => x.verlustStunden != null)) expect(punktFragen(`g${g.nr}`, S).stunden).toBe(menge(g.verlustStunden + (g.offenStunden || 0)));
    for (const p of S.projekte) expect(punktFragen(`projekt:${p.id}`, S).stunden).toBe(menge(p.verlustStunden + p.offenStunden));
  });
  it("les heures des profils : la répartition de l'état commun, plus ce qui attend chez eux", () => {
    for (const o of S.summe.organisation.je) { const f = punktFragen(`prof.${o.profil}`, S); expect(f.fragen[3].antwort).toContain(`${menge(o.stunden)} verloren`); }
  });
  it("pas lu : null (la fiche écrit « nicht gelesen »), jamais « nichts » ni 0", () => {
    expect(a("bed.system")).toEqual([null, null, null, null, null]); expect(punktFragen("bed.system", S)).toMatchObject({ zustand: null, ursache: null, frist: null, stunden: null });
    const s = probeStand(); Object.assign(s.glieder[3], { verlustStunden: null, offenStunden: null, messung: { ...s.glieder[3].messung, soll: null, ist: null } });
    expect(a("g4", s)).toEqual([null, null, null, null, null]); expect(punktFragen("g4", s).stunden).toBe(null);
  });
  it("Lohn : visible, jamais joué, aucun écran, aucune chaîne", () => { for (const id of ["g6", "prof.lohn"]) { const f = punktFragen(id, S); expect(f.weg).toBe(null); expect(f.kette).toEqual([]); expect(f.schichten).toEqual([]); expect(f.fragen[4].antwort).toBe("Kein Schritt im Planspiel."); } });
  it("un délai passé se dit « überfällig seit »", () => { expect(punktFragen("schicht:s07", S).frist).toBe("überfällig seit 21.12.2026"); const s = probeStand(); s.schichten.find((x) => x.id === "s07").faellig = false; expect(punktFragen("schicht:s07", s).frist).toBe("vor dem 21.12.2026"); });
});

describe("une Schicht relie les trois plans ; « Warum? »", () => {
  it("maillons, profils et les huit conditions, chacune avec son état", () => {
    const f = punktFragen("schicht:s05", S);
    expect(f.verbunden).toEqual(expect.arrayContaining(["g2", "g3", "g4", "g5", "prof.verwaltung", "prof.lnb"])); expect(f.bedingungen).toHaveLength(8);
    expect(f.bedingungen.find((b) => b.id === "bed.person_regel").zustand).toBe("blockiert"); expect(f.bedingungen.find((b) => b.id === "bed.system").zustand).toBe(null);
    expect(f.weg).toMatchObject({ view: "plan", montag: "2026-12-21" });
  });
  it("la chaîne part de la condition qui bloque, passe par le maillon et saute la paie", () => {
    const f = punktFragen("schicht:s05", S); expect(f.kette.map((x) => x.id)).toEqual(["bed.person_regel", "g3", "g4", "g5", "g7"]);
    expect(linienAus(f.kette).map((l) => [l.von, l.nach])).toEqual([["bed.person_regel", "g3"], ["g3", "g4"], ["g4", "g5"], ["g5", "g7"]]);
  });
  it("sans condition bloquée : le profil du maillon ; rien d'ouvert : pas de chaîne", () => { expect(punktFragen("schicht:s09", S).kette[0].id).toBe("prof.einsatzleiter"); expect(punktFragen("schicht:s01", S).kette).toEqual([]); });
  it("la scène ne reçoit la chaîne que si « Warum? » est ouvert, et l'oublie au point suivant", () => {
    const k = { wahl: "g3", stand: S }; setzen("g1", { warum: false }); expect(teil.modell(k).linien).toEqual([]);
    setzen("g3", { warum: true }); expect(teil.modell(k).linien.length).toBeGreaterThan(0); expect(teil.modell({ ...k, wahl: "g4" }).linien).toEqual([]); setzen("g4", {}); expect(lesen("g3").warum).toBe(false);
  });
  it("semaine : lundi", () => { expect(montagVon("2026-12-27")).toBe("2026-12-21"); expect(montagVon("x")).toBe(null); });
});

describe("la fiche", () => {
  const html = (wahl, teilMerk = {}) => { setzen(wahl, teilMerk); return renderToStaticMarkup(<Fiche k={{ wahl, stand: S, waehlen: vi.fn(), frage: vi.fn(), neu: vi.fn() }} />); };
  it("tous les points se rendent, un seul bouton principal, aucun <select>", () => { for (const id of ALLE) { const h = html(id); expect((h.match(/data-art="haupt"/g) || []).length, id).toBeLessThanOrEqual(1); expect(h).not.toMatch(/<select|undefined|NaN/); for (const f of FRAGEN) expect(h).toContain(f); } });
  it("« Warum? » et « Faden » s'ouvrent ; sans cause, « Warum? » dit pourquoi il est fermé", () => { expect(html("g3")).not.toContain("data-fragen-kette"); expect(html("g3", { warum: true, faden: true })).toMatch(/data-fragen-kette[\s\S]*Faden/); expect(html("schicht:s01")).toMatch(/aria-disabled="true"[^>]*title="Hier ist keine Ursache/); });
  it("point inconnu : rien", () => { expect(html("org.sinne")).toBe(""); });
  it("aucune écriture, aucun stockage, aucun px autre que 1px", () => { for (const f of ["modell.js", "Fiche.jsx", "merker.js", "teil.js"]) expect(fs.readFileSync(new URL(`../${f}`, import.meta.url), "utf8")).not.toMatch(/supabase|\.rpc\(|upsert|Storage|<select|\b([2-9]|\d\d+)px/); });
});
