// ============================================================
//  V4.f (16.11.2026, DIAG, R9) — CÔTÉ CLIENT, sous la carte read_from ENTIÈRE.
//  ① Chaque lecteur des 33 clés accepte la valeur posée (« an ») : AVANT = AUS,
//     APRÈS = EIN, par les DEUX portes (backendFlag.schalterAn et schalterKarte).
//  ② Le point ouvert de M5 : C (lohn:entscheide_1111_uhrzeit) contre ⑦
//     (lohn:minuten_seit_basis_berlin), la nuit du 24 au 25.10.2026 (passage à
//     l'heure d'hiver, 25 h), en heure de Berlin. MESURE : sous la carte entière,
//     C PASSE DEVANT ⑦ — la nuit se paie à l'heure d'horloge, comme une nuit
//     ordinaire ; et A (nz6h) plafonne le Nachtzuschlag à 6 h.
//  ③ Deux gestes de V4 qui changent une écriture ou un destinataire :
//     lohn:glocken_nur_lohn (la cloche Lohn-Klärung) et zeitbefund:ist_folgt_person.
//  ④ L'edge ks-schaetz-waechter : elle ne pose QUE schalterKarte ; C, A et ⑦ y
//     restent AUS, et sa règle n'appelle aucun calcul de paie (épinglé ici).
//  DONNÉES INVENTÉES. TZ=Europe/Berlin (le banc change TZ seulement là où il le dit).
// ============================================================
import { describe, it, expect, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { DA, KARTEN, clientKarte, V4_KLEFS, MD5 } from "./_karte.js";
import { schalterAn } from "../../data/backendFlag.js";
import { schalterAn as karteSchalterAn } from "../../lib/schalterKarte.js";
import { netMinutes, zuschlaegeFuer, ZUSCHLAG_DEF, gelebteMinuten } from "../../lib/lohn.js";
import { lohnEntscheidAn, LOHN_ENTSCHEIDE_SCHALTER } from "../../lib/lohnEntscheide1111.js";
import { lohnMineurAn, LOHN_MINEURS } from "../../lib/lohnMineurs.js";
import { datesSchalterAn, MINUTEN_BERLIN } from "../../lib/dates.js";
import { istGehoertZu } from "../../modules/zeitbefund/adapter.js";

const WARUM = "V4F_KARTEN absent (dossier des cartes cibles V3/V4) : banc sauté, aucun vert inventé";
const C = "lohn:entscheide_1111_uhrzeit", A = "lohn:entscheide_1111_nz6h";   // (S7 = lohn:minuten_seit_basis_berlin : nommée nulle part dans les cas ; constante retirée, eslint no-unused-vars)
const TZ0 = process.env.TZ;
afterAll(() => { process.env.TZ = TZ0; clientKarte(null); });

/** La nuit 22:00 → 06:00 (pause du plan), et ses majorations, sous la carte posée. */
const nacht = (tag, von = "22:00", bis = "06:00") => {
  const net = netMinutes(von, bis, tag);
  const z = Object.fromEntries(zuschlaegeFuer({ zuschlaege: ZUSCHLAG_DEF }, { von, bis, net }, new Date(`${tag}T10:00:00Z`), 20).list.map((x) => [x.name, x.h]));
  return { net, nacht: z.Nachtzuschlag ?? 0, sonntag: z.Sonntagszuschlag ?? 0 };
};
const ohne = (karte, ...ks) => { const m = { ...karte }; for (const k of ks) delete m[k]; return m; };

describe.skipIf(!DA)(`V4.f · client, carte ENTIÈRE (${DA ? `V3 ${MD5.V3} → V4 ${MD5.V4}` : WARUM})`, () => {
  it("les cartes sont celles du FEU : V3 aaab743c486c, V4 6ec8b969c1db, 33 clés", () => {
    expect(MD5).toEqual({ V3: "aaab743c486c", V4: "6ec8b969c1db" });
    expect(V4_KLEFS).toHaveLength(33);
  });

  it("① chaque clé : AUS sous AVANT, EIN sous APRÈS, par les deux portes", () => {
    clientKarte(KARTEN.AVANT);
    expect(V4_KLEFS.filter((k) => schalterAn(k) || karteSchalterAn(k))).toEqual([]);
    clientKarte(KARTEN.APRES);
    expect(V4_KLEFS.filter((k) => !schalterAn(k) || !karteSchalterAn(k))).toEqual([]);
    //  Les lecteurs spécialisés suivent la même carte.
    for (const k of Object.values(LOHN_ENTSCHEIDE_SCHALTER).filter((k) => V4_KLEFS.includes(k))) expect(lohnEntscheidAn(k), k).toBe(true);
    for (const k of Object.values(LOHN_MINEURS).filter((k) => V4_KLEFS.includes(k))) expect(lohnMineurAn(k), k).toBe(true);
    expect(datesSchalterAn(MINUTEN_BERLIN)).toBe(true);
    clientKarte(KARTEN.AVANT);
    expect(lohnEntscheidAn(C)).toBe(false); expect(datesSchalterAn(MINUTEN_BERLIN)).toBe(false);
  });

  it("① aucun fichier de src/ qui nomme une des 33 clés ne la compare à « ein » (la carte dit « an »)", () => {
    const { execSync } = require("node:child_process");
    const dateien = execSync(`git grep -l -E "${V4_KLEFS.map((k) => k.replace(/[.]/g, "\\.")).join("|")}" -- src ':!src/__tests__' ':!**/__tests__/**'`, { encoding: "utf8" }).trim().split("\n");
    const falsch = dateien.filter((f) => V4_KLEFS.some((k) => new RegExp(`${k}["'\`]\\s*\\]?\\s*===?\\s*["']ein["']`).test(fs.readFileSync(f, "utf8"))));
    expect(dateien.length).toBeGreaterThan(10);
    expect(falsch).toEqual([]);
  });

  describe("② C contre ⑦ — la nuit du 24 au 25.10.2026, heure de Berlin", () => {
    it("AVANT (C, A, ⑦ AUS) : la nuit de 25 h se paie VÉCUE — 510 min nettes, NZ 8,5 h, SZ 6,5 h", () => {
      process.env.TZ = "Europe/Berlin"; clientKarte(KARTEN.AVANT);
      expect(nacht("2026-10-24")).toEqual({ net: 510, nacht: 8.5, sonntag: 6.5 });
      expect(nacht("2026-10-14")).toEqual({ net: 450, nacht: 7.5, sonntag: 0 });
    });
    it("APRÈS (carte entière) : C passe devant ⑦ — 450 min, comme une nuit ordinaire ; NZ plafonné à 6 h (A) ; SZ 5,5 h", () => {
      process.env.TZ = "Europe/Berlin"; clientKarte(KARTEN.APRES);
      expect(nacht("2026-10-24")).toEqual({ net: 450, nacht: 6, sonntag: 5.5 });
      expect(nacht("2026-10-24", "20:00", "04:00")).toEqual({ net: 450, nacht: 5.5, sonntag: 3.5 });
      expect(nacht("2026-10-14")).toEqual({ net: 450, nacht: 6, sonntag: 0 });
      //  Les minutes vécues suivent C : 480 minutes d'horloge, l'heure 02:00 n'est PAS comptée deux fois.
      const g = gelebteMinuten(new Date(Date.UTC(2026, 9, 24, 10)), 1320, 360, 480);
      expect([g.length, g.filter((m) => m.t === 150).length]).toEqual([480, 1]);
    });
    it("APRÈS sans C (attribution) : ⑦ reprend la main — 510 min ; sans A : NZ 7,5 h. Les deux décisions sont bien celles qui jouent", () => {
      process.env.TZ = "Europe/Berlin";
      clientKarte(ohne(KARTEN.APRES, C)); expect(nacht("2026-10-24").net).toBe(510);
      clientKarte(ohne(KARTEN.APRES, A)); expect(nacht("2026-10-24")).toEqual({ net: 450, nacht: 7.5, sonntag: 5.5 });
    });
    it("APRÈS : avant le 01.10.2026 rien ne bouge (nuit du 26.09 = AVANT)", () => {
      process.env.TZ = "Europe/Berlin";
      clientKarte(KARTEN.AVANT); const a = nacht("2026-09-26");
      clientKarte(KARTEN.APRES); expect(nacht("2026-09-26")).toEqual(a);
      expect(a).toEqual({ net: 450, nacht: 7.5, sonntag: 5.5 });
    });
    it("APRÈS : la nuit de fin mars 2027 (23 h) se paie aussi à l'horloge — 450 au lieu de 390", () => {
      process.env.TZ = "Europe/Berlin";
      clientKarte(KARTEN.AVANT); expect(nacht("2027-03-27").net).toBe(390);
      clientKarte(KARTEN.APRES); expect(nacht("2027-03-27").net).toBe(450);
    });
    it("APRÈS : le montant net ne dépend pas du fuseau de l'appareil (UTC = Berlin)", () => {
      clientKarte(KARTEN.APRES);
      process.env.TZ = "UTC"; const u = nacht("2026-10-24");
      process.env.TZ = "Europe/Berlin"; const b = nacht("2026-10-24");
      expect([u.net, u.nacht]).toEqual([b.net, b.nacht]);
    });
  });

  describe("③ gestes qui changent un destinataire ou une lecture d'écriture", () => {
    it("lohn:glocken_nur_lohn : AVANT la Lohn-Klärung sonne chez « dispo:chefin », APRÈS chez « dispo:lohn »", () => {
      const ziel = () => (lohnMineurAn(LOHN_MINEURS.GLOCKEN_NUR_LOHN) ? "dispo:lohn" : "dispo:chefin");
      clientKarte(KARTEN.AVANT); expect(ziel()).toBe("dispo:chefin");
      clientKarte(KARTEN.APRES); expect(ziel()).toBe("dispo:lohn");
      //  Le geste réel (modules/lohn/klaerung.js) porte exactement cette alternative.
      expect(fs.readFileSync("src/modules/lohn/klaerung.js", "utf8")).toContain('an: lohnMineurAn(LOHN_MINEURS.GLOCKEN_NUR_LOHN) ? "dispo:lohn" : "dispo:chefin"');
    });
    it("zeitbefund:ist_folgt_person : APRÈS, le relevé d'un ancien occupant n'est plus rendu au nouveau ; un relevé sans nom reste lu", () => {
      const roh = { von: "07:00", bis: "18:00", maId: "anna-a", name: "Anna Arndt" };
      const neu = { maId: "bert-b", name: "Bert Brandt" };
      clientKarte(KARTEN.AVANT); expect(istGehoertZu(roh, neu)).toBe(true);
      clientKarte(KARTEN.APRES); expect(istGehoertZu(roh, neu)).toBe(false);
      expect(istGehoertZu(roh, { maId: "anna-a", name: "Anna Arndt" })).toBe(true);
      expect(istGehoertZu({ von: "07:00", bis: "15:00" }, neu)).toBe(true);
    });
  });

  describe("④ edge ks-schaetz-waechter (lit la carte en base, à l'exécution)", () => {
    const index = fs.readFileSync("supabase/functions/ks-schaetz-waechter/index.ts", "utf8");
    it("elle ne pose que le lecteur schalterKarte : C, A et ⑦ y restent AUS, quelle que soit la carte", () => {
      expect(index).toContain("schalterLeserSetzen");
      expect(index).not.toMatch(/lohnEntscheideQuelle|datesSchalterLeserSetzen/);
    });
    it("sa règle n'appelle aucun calcul de paie (de lib/lohn.js : seulement normSd)", () => {
      for (const f of ["src/modules/kraftstoff/schaetzQuellen.js", "src/modules/kraftstoff/verbrauchSchaetzung.js", "src/modules/kraftstoff/schaetzLauf.js"]) {
        const t = fs.readFileSync(f, "utf8");
        expect(t, f).not.toMatch(/\b(netMinutes|gelebteMinuten|zuschlaegeFuer|lohnEntscheidAn)\b/);
        const imp = [...t.matchAll(/import\s*\{([^}]*)\}\s*from\s*["'][^"']*lib\/lohn\.js["']/g)].flatMap((m) => m[1].split(",").map((x) => x.trim()).filter(Boolean));
        expect(imp.filter((n) => n !== "normSd"), f).toEqual([]);
      }
    });
  });
});
