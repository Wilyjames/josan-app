// ============================================================
//  LE VERROU DES DOCUMENTS DOIT LIRE LE MÊME RÉGLAGE PARTOUT (06.08.2026).
//
//  Décision du 24.07 : « on doit pouvoir einstellen la regle par rapport au
//  document .. dans les reglages ». Deux régimes existent :
//    · 'nur_abgelaufen' (défaut) — seul un document présent et périmé bloque ;
//    · 'auch_fehlend'            — un document exigé et jamais déposé bloque aussi.
//
//  Défaut trouvé (JOSAN-P1-005) : `planbarGrund` dans App.jsx — que le code
//  désigne lui-même comme « le point de passage de TOUTE affectation (cellule,
//  1-Klick, Team vom Vortag) » — appelait maPlanbar SANS le réglage, donc
//  toujours au régime permissif. Verwaltung, GF, Teamleiter et Lohn le
//  passaient, eux.
//
//  Conséquence : en régime strict, quatre écrans annonçaient « bloqué » et
//  l'écran de planification acceptait quand même. Le seul endroit qui verrouille
//  réellement était le plus laxiste — un chef d'équipe pouvait envoyer sur la
//  voie quelqu'un dont l'habilitation n'a jamais été déposée, en croyant que
//  l'app l'en empêcherait.
// ============================================================
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { describe, expect, it } from "vitest";
import { maPlanbar } from "../modules/verwaltung/logic.js";

const SRC = path.resolve(process.cwd(), "src");

const TYPES = [{ id: "t-si", name: "Prüfungsschein", pflicht: true }];
const AUCUN = [];                                   // le document n'a jamais été déposé
const STRICT = { dokumentRegel: "auch_fehlend" };
const SOUPLE = { dokumentRegel: "nur_abgelaufen" };

describe("les deux régimes de blocage font bien deux choses différentes", () => {
  it("régime souple : un document jamais déposé ne bloque pas", () => {
    expect(maPlanbar(AUCUN, TYPES, [], new Date(), SOUPLE).planbar).toBe(true);
  });

  it("régime strict : un document jamais déposé BLOQUE", () => {
    expect(maPlanbar(AUCUN, TYPES, [], new Date(), STRICT).planbar).toBe(false);
  });

  it("sans réglage, on retombe sur le régime souple — jamais sur « personne ne passe »", () => {
    expect(maPlanbar(AUCUN, TYPES, [], new Date(), null).planbar).toBe(true);
  });
});

describe("tous les écrans lisent le même réglage", () => {
  function fichiers(dir) {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) return e.name === "__tests__" ? [] : fichiers(p);
      return /\.jsx?$/.test(e.name) ? [p] : [];
    });
  }
  const TOUS = fichiers(SRC).map((f) => ({ f, s: fs.readFileSync(f, "utf8") }));

  /** Nombre d'arguments d'un appel (approximation suffisante : les appels du
   *  projet tiennent sur une à trois lignes, sans virgule dans une chaîne). */
  function args(appel) {
    let prof = 0, n = 1;
    for (const c of appel) {
      if ("([{".includes(c)) prof++;
      else if (")]}".includes(c)) { if (prof === 0) break; prof--; }
      else if (c === "," && prof === 0) n++;
    }
    return n;
  }

  it("maPlanbar et nichtPlanbar reçoivent TOUJOURS le réglage", () => {
    const courts = [];
    for (const { f, s } of TOUS) {
      if (f.endsWith(path.join("verwaltung", "logic.js"))) continue;  // la définition
      for (const nom of ["maPlanbar", "nichtPlanbar"]) {
        const re = new RegExp(nom + String.raw`\s*\(([\s\S]{0,300})`, "g");
        let m;
        while ((m = re.exec(s))) {
          const avant = s.slice(Math.max(0, m.index - 40), m.index);
          if (/import|export|function\s+$/.test(avant)) continue;     // déclaration
          const attendu = nom === "maPlanbar" ? 5 : 6;                // …, now, einstellungen
          if (args(m[1]) < attendu)
            courts.push(`${nom} sans réglage — ${path.relative(SRC, f)}:${s.slice(0, m.index).split("\n").length}`);
        }
      }
    }
    expect([...new Set(courts)],
      "cet écran juge au régime par défaut pendant que les autres appliquent le réglage")
      .toEqual([]);
  });
});
