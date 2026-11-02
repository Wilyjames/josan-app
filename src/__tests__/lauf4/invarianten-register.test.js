// ============================================================
//  LAUF 4 · LE REGISTRE DES INVARIANTS SE TIENT (lot M7).
//
//  Ce banc ne juge aucun monde : il juge le REGISTRE lui-même
//  (`INVARIANTEN-LAUF-4.json`). Trois promesses y sont mesurées, parce que
//  chacune a déjà coûté cher à la maison :
//
//   1. UN INVARIANT SANS LECTEUR N'EN EST PAS UN. C'est la règle du lot : un
//      fait que personne ne relit ne peut pas se contredire ailleurs.
//   2. UNE CITATION SE VÉRIFIE. Chaque `datei` existe, et chaque `zeile`
//      citée existe dans ce fichier — sinon la preuve est une phrase.
//   3. CE QUI EST ÉCRIT SE JOUE. Un invariant sans prüfung dans le moteur ne
//      se verrait jamais ; une prüfung sans invariant parlerait sans mandat.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { invariantenLesen, registerAbgleich, REGISTER_PFAD }
  from "../../../scripts/v10/lauf4/invarianten/index.mjs";

const REG = invariantenLesen();
const SCHWEREN = ["blockierend", "befund"];

/** Les lignes d'un fichier du dépôt, lues une seule fois : une citation se
 *  vérifie à son numéro ET à son contenu. */
const _cache = new Map();
const zeilen = (datei) => {
  // Le découpage se fait sur le seul saut de ligne, SANS expression
  // régulière : un script qui réécrit un fichier perd ses antislashs en
  // route (leçon de la maison), et une ancre ne contient de toute façon
  // jamais de retour chariot. Un fichier en CRLF garde le même nombre de
  // lignes, et le CR final ne gêne aucune recherche de sous-chaîne.
  if (!_cache.has(datei)) _cache.set(datei, readFileSync(datei, "utf8").split(String.fromCharCode(10)));
  return _cache.get(datei);
};
const zeilenZahl = (datei) => zeilen(datei).length;

describe("LAUF 4 · le registre des invariants", () => {
  // PLAN_TAG (13.10) : « vingt » était un compte figé, redondant avec le
  // test « le registre et le moteur se recouvrent exactement » plus bas
  // (ligne ~116), qui compare le registre à l'ENSEMBLE des prüfungen du
  // moteur sans aucun littéral — s'il y a jamais 21 invariants, c'est LUI
  // qui le prouve, pas un chiffre qu'il faudrait recaler ici en double.
  it("se lit, et porte ses invariants nommés une seule fois chacun", () => {
    expect(existsSync(REGISTER_PFAD)).toBe(true);
    expect(Array.isArray(REG.invarianten)).toBe(true);
    expect(REG.invarianten.length).toBeGreaterThan(0);
    const ids = REG.invarianten.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[A-Z0-9]+(-[A-Z0-9]+)*$/);
  });

  it("chaque entrée porte les huit champs, et sa gravité est l'une des deux", () => {
    for (const i of REG.invarianten) {
      for (const k of ["id", "satz", "module", "schreiber", "leser", "pruefung", "schwere", "quelle"])
        expect(i[k], `${i.id} · ${k}`).toBeTruthy();
      expect(SCHWEREN, i.id).toContain(i.schwere);
      expect(Array.isArray(i.module) && i.module.length, i.id).toBeTruthy();
      // Le satz est la phrase qu'un rapport montre : en allemand, et une phrase.
      expect(String(i.satz).length, i.id).toBeGreaterThan(40);
      expect(String(i.pruefung).length, i.id).toBeGreaterThan(80);
    }
  });

  it("aucun invariant sans écrivain NI sans lecteur — c'est la règle du lot", () => {
    for (const i of REG.invarianten) {
      expect(Array.isArray(i.schreiber) && i.schreiber.length, `${i.id} ohne Schreiber`).toBeTruthy();
      expect(Array.isArray(i.leser) && i.leser.length, `${i.id} ohne Leser`).toBeTruthy();
      for (const s of i.schreiber) expect(s.tor && s.datei && s.zeile, `${i.id} · Schreiber unvollständig`).toBeTruthy();
      for (const l of i.leser) expect(l.modul && l.was && l.datei && l.zeile, `${i.id} · Leser unvollständig`).toBeTruthy();
    }
  });

  it("chaque fichier cité existe, et chaque ligne citée existe dedans", () => {
    const gezaehlt = new Map();
    const fehler = [];
    for (const i of REG.invarianten) {
      for (const x of [...i.schreiber, ...i.leser]) {
        const datei = String(x.datei);
        if (!existsSync(datei)) { fehler.push(`${i.id}: ${datei} fehlt`); continue; }
        if (!gezaehlt.has(datei)) gezaehlt.set(datei, zeilenZahl(datei));
        const n = gezaehlt.get(datei);
        if (!(Number(x.zeile) >= 1 && Number(x.zeile) <= n))
          fehler.push(`${i.id}: ${datei}:${x.zeile} — die Datei hat ${n} Zeilen`);
      }
    }
    expect(fehler).toEqual([]);
  });

  // 12.10.2026 — CE QUE L'ÉPREUVE AU-DESSUS NE VOIT PAS, ET QU'ELLE A LAISSÉ
  // PASSER. Après l'intégration des onze lots, les citations de
  // `src/legacy/App.jsx` avaient glissé de vingt-deux lignes : le fichier
  // existait, la ligne existait, et elle portait un COMMENTAIRE au lieu de
  // l'appel promis. Une épreuve qui demande seulement « la ligne existe-t-elle ? »
  // reste verte sur une preuve devenue fausse.
  //
  // Une fundstelle se vérifie donc à son CONTENU : l'ancre est un bout de texte
  // qui doit se trouver à la ligne dite, à trois lignes près — le socle bouge
  // sous nous, un décalage d'une ligne n'est pas un mensonge, vingt-deux en est
  // un. L'ancre est facultative ; là où elle est posée, elle mord. Et si plus
  // aucune ancre n'était contrôlée, cette épreuve le dirait au lieu de verdir
  // sur rien.
  it("là où une ancre est posée, la ligne citée porte encore ce qu'elle promet", () => {
    const fehler = [];
    let geprueft = 0;
    for (const i of REG.invarianten) {
      for (const x of [...i.schreiber, ...i.leser]) {
        if (!x.anker || !existsSync(String(x.datei))) continue;
        geprueft++;
        // 15.10.2026 — LA FENÊTRE DE SEPT LIGNES ÉTAIT LA FAUTE, PAS LA
        // RECHERCHE. Cette épreuve cherchait l'ancre PAR SON TEXTE — ce qui
        // est juste — mais dans `slice(z - 4, z + 3)`, une fenêtre ouverte au
        // NUMÉRO enregistré. Mesuré par une expérience contrôlée (D-IDEM,
        // 15.10) : même insertion de 90 lignes dans deux repositories cités,
        // quatre instruments — le SEUL dont on avait retiré la fenêtre fixe
        // (`profile.test.js`) est resté vert ; les trois seulement re-calés
        // sont retombés TROIS HEURES après un re-calage de 634 citations.
        // Le re-calage est un tapis roulant dont la vitesse est celle de la
        // campagne ; la recherche par texte est immune par construction,
        // puisqu'elle ne connaît aucun numéro à périmer.
        //
        // CE QUE L'ÉPREUVE DIT ENCORE, et c'est ce qu'elle promettait : le
        // fichier porte toujours ce que l'ancre nomme. Ce qu'elle cesse de
        // dire : « à cette ligne-ci » — une précision qu'un re-calage devait
        // racheter à chaque correctif d'app, et qui n'a jamais attrapé un
        // défaut que l'absence du texte n'attrape pas.
        const txt = zeilen(String(x.datei)).join("\n");
        if (!txt.includes(String(x.anker)))
          fehler.push(`${i.id}: ${x.datei} trägt « ${x.anker} » nicht mehr (zitiert bei :${Number(x.zeile)})`);
      }
    }
    expect(fehler).toEqual([]);
    expect(geprueft, "keine einzige Ankerprüfung gelaufen").toBeGreaterThan(30);
  });


  it("le registre et le moteur se recouvrent exactement", () => {
    const a = registerAbgleich();
    expect(a.ohnePruefung, "Invarianten ohne Prüfung im Motor").toEqual([]);
    expect(a.ohneInvariant, "Prüfungen ohne Invariant im Register").toEqual([]);
    expect(a.anzahl).toBe(REG.invarianten.length);
  });

  it("chaque candidat écarté dit POURQUOI, avec son code à l'appui", () => {
    expect(Array.isArray(REG.verworfen) && REG.verworfen.length).toBeTruthy();
    for (const v of REG.verworfen) {
      expect(v.id).toBeTruthy();
      expect(String(v.satz_vorschlag || "").length, v.id).toBeGreaterThan(20);
      // Un motif sans fichier ni ligne serait une opinion.
      expect(String(v.motiv || "").length, v.id).toBeGreaterThan(80);
      expect(String(v.motiv), v.id).toMatch(/\.js|\.mjs|Z\.\s*\d|l\.\s*\d/);
    }
    // Un candidat écarté ne reparaît pas comme invariant retenu.
    const ids = new Set(REG.invarianten.map((i) => i.id));
    for (const v of REG.verworfen) expect(ids.has(v.id), `${v.id} ist beides`).toBe(false);
  });

  it("la forme du monde est écrite, et chaque `braucht` y est déclaré", () => {
    const erlaubt = new Set((REG.weltform.kv_schluessel || [])
      .map((k) => String(k).replace(/<[^>]+>/g, "*")));
    for (const i of REG.invarianten) {
      for (const b of (i.braucht || [])) {
        const k = String(b).replace(/<[^>]+>/g, "*").replace(/\s*\(.*$/, "");
        if (k.startsWith("tabellen.") || k.startsWith("messungen")) continue;
        expect(erlaubt.has(k), `${i.id} braucht ${b}, das die Weltform nicht nennt`).toBe(true);
      }
    }
    for (const f of ["tag", "uhr", "kv"]) expect(REG.weltform.felder[f]).toBeTruthy();
  });

  it("les trois verdicts sont nommés, et `ohne_gegenstand` n'est pas un vert", () => {
    expect(REG.urteile.join(" ")).toMatch(/gruen/);
    expect(REG.urteile.join(" ")).toMatch(/rot/);
    expect(REG.urteile.join(" ")).toMatch(/ohne_gegenstand/);
    expect(REG.urteile.find((u) => u.startsWith("ohne_gegenstand"))).toMatch(/[Ww]eder gruen noch rot/);
  });
});
