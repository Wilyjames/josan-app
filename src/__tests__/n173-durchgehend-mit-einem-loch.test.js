// ============================================================
//  16.08 · TEST 13 · DÉFAUT n°173 — « DURCHGEHEND » SE DISAIT AVEC UN TROU
//  DEDANS.
//
//  Joué en production sur une Baustelle de test : jours de chantier lundi et
//  mercredi, **mardi vide**. La carte du Wochenplan affichait
//
//      « ⇥ Mo–Mi · durchgehend »
//
//  puis, mardi ajouté, elle affichait EXACTEMENT la même chose. Mesuré des
//  deux côtés : le libellé ne distingue pas les deux situations. Sur le plan,
//  on lit donc que l'équipe est là lundi, mardi et mercredi — alors qu'elle
//  ne vient pas le mardi. « Durchgehend » veut dire « sans interruption ».
//
//  CAUSE, famille (ii) — une valeur que personne ne lit : la liste des jours
//  actifs existe, complète, et l'étiquette n'en lisait que le PREMIER et le
//  DERNIER (`multi: sp.length>=2, from: sp[0], to: sp[sp.length-1]`). Le
//  nombre de jours ne sortait jamais du calcul.
//
//  RÉFÉRENCE : le mot allemand lui-même, et le Wortlaut du TEST 13 —
//  « jours de chantier (Baustellen-Tage) et Schicht durchgehend ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { tagesSpanne } from "../lib/spanne.js";

describe("n°173 · UNIT — « sans interruption » veut dire sans interruption", () => {
  it("① le défaut d'origine, REJOUÉ : lundi et mercredi ne sont pas continus", () => {
    // l'ancienne règle : deux jours suffisaient, et l'on n'affichait que
    // le premier et le dernier — d'où « Mo–Mi · durchgehend ».
    const alt = (t) => ({ multi: t.length >= 2, from: t[0], to: t[t.length - 1] });
    const a = alt([0, 2]);
    expect(a.multi && a.from === 0 && a.to === 2,
      "sans cette reproduction, le banc ne mesurerait rien").toBe(true);
    // la règle d'aujourd'hui sépare les deux cas
    expect(tagesSpanne([0, 2]).durchgehend).toBe(false);
    expect(tagesSpanne([0, 1, 2]).durchgehend).toBe(true);
  });

  it("② et elle compte les jours, ce que l'ancienne ne faisait jamais", () => {
    expect(tagesSpanne([0, 2])).toEqual({ mehrtaegig: true, von: 0, bis: 2, anzahl: 2, durchgehend: false });
    expect(tagesSpanne([0, 1, 2])).toEqual({ mehrtaegig: true, von: 0, bis: 2, anzahl: 3, durchgehend: true });
  });

  it("③ un seul jour n'est pas une plage — on n'annonce rien du tout", () => {
    const s = tagesSpanne([3]);
    expect(s.mehrtaegig).toBe(false);
    expect(s.von).toBe(3);
    expect(s.bis).toBe(3);
  });

  it("④ la semaine entière est continue ; deux extrémités ne le sont pas", () => {
    expect(tagesSpanne([0, 1, 2, 3, 4, 5, 6]).durchgehend).toBe(true);
    expect(tagesSpanne([0, 6])).toEqual({ mehrtaegig: true, von: 0, bis: 6, anzahl: 2, durchgehend: false });
  });

  it("⑤ l'ordre d'arrivée et les doublons ne changent rien", () => {
    expect(tagesSpanne([2, 0, 1])).toEqual(tagesSpanne([0, 1, 2]));
    expect(tagesSpanne([1, 1, 2, 2])).toEqual({ mehrtaegig: true, von: 1, bis: 2, anzahl: 2, durchgehend: true });
  });

  it("⑥ rien, ou n'importe quoi, ne fabrique pas de plage", () => {
    for (const rien of [[], null, undefined, ["x", -1, null]])
      expect(tagesSpanne(rien)).toEqual({ mehrtaegig: false, von: null, bis: null, anzahl: 0, durchgehend: false });
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : les DEUX écrans qui annoncent une plage.
//  Sens 1 (règle -> écran) : la carte du plan et l'en-tête du PDF doivent
//    tous deux passer par la règle. Sens 2 (écran -> règle) : aucun des deux
//    ne doit plus déduire la plage de `sp[0]`/`sp[dernier]` tout seul.
//
//  ⚠ OUTIL (n°168) : sur App.jsx, retirer les commentaires de BLOC avale du
//  code — on ne retire donc que les commentaires de LIGNE.
// ------------------------------------------------------------
const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8")
  .replace(/^\s*\/\/.*$/gm, "");

describe("n°173 · KETTE — les deux écrans disent la même vérité", () => {
  it("⑦ la carte du Wochenplan n'affiche « durchgehend » que si ça l'est", () => {
    expect(APP).toMatch(/import \{ tagesSpanne \} from "\.\.\/lib\/spanne\.js"/);
    // Wortlaut 411 (07.10.2026) : l etendue vit dans le BANDEAU de la ligne
    // (une Baustelle par ligne), plus sur chaque carte. La regle ne change pas.
    const zeile = (APP.match(/<span className="wm-band-tag wm-span">[^\n]*/) || [""])[0];
    expect(zeile, "le bandeau doit porter l etendue").toContain("wm-span");
    expect(zeile, "le mot ne peut plus être inconditionnel")
      .toMatch(/sp\.durchgehend\?" · "\+tt\("durchgehend"\)/);
    expect(zeile, "et le cas troué doit dire le NOMBRE de jours").toMatch(/sp\.anzahl/);
  });

  it("⑧ l'en-tête du PDF suit la même règle", () => {
    const bloc = (APP.match(/const sp2=tagesSpanne\(act\);[\s\S]{0,260}/) || [""])[0];
    expect(bloc, "le PDF doit passer par la règle").toContain("tagesSpanne(act)");
    expect(bloc).toMatch(/sp2\.durchgehend\?""/);
    expect(bloc).toMatch(/sp2\.anzahl/);
  });

  it("⑨ et plus personne ne déduit la plage de ses deux extrémités seules", () => {
    expect(APP, "le motif du défaut : premier et dernier, sans le compte")
      .not.toMatch(/multi:sp\.length>=2,from:sp\[0\]/);
    expect(APP).not.toMatch(/act\.length>=2\?"<span class=km>"\+DAYS_S\[act\[0\]\]/);
  });

  it("⑩ le libellé du cas troué n'invente aucune chaîne neuve — « Tage » existe déjà", async () => {
    const { ttFor } = await import("../i18n.js");
    for (const lang of ["fr", "en", "tr", "pl", "ro"]) {
      const t = ttFor(lang, "Tage");
      expect(t, `${lang} : « Tage » doit déjà être traduit`).not.toBe("Tage");
    }
  });
});
