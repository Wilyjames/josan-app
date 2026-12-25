// ============================================================
//  12.08 · DÉFAUT n°91 — LES PHRASES FABRIQUÉES DANS LE MOTEUR PORTAIENT
//  DES NOMBRES BRUTS.
//
//  Le n°90 a corrigé les pourcentages AFFICHÉS par les composants. Restait la
//  moitié qu'on ne voit pas en lisant du JSX : les textes que la logique
//  compose elle-même — alarmes, causes, timelines, notifications.
//
//  Mesuré en production, panneau URSACHEN de FINALTEST-BAU-002, à dix
//  centimètres d'un « 171,30 € » correctement formaté :
//
//      Material: 480 € — ohne Vergleichsbasis
//      Sonstige Kosten: 0.42 € — ohne Vergleichsbasis
//      Pauschal-Umlage: +0.01 € über Plan
//        — Median vergleichbarer Baustellen: 3348.27 €
//
//  Des euros au point décimal, sans les deux décimales, dans le panneau qui
//  explique POURQUOI un chantier est rouge. `euro()` existe depuis toujours et
//  **les quinze fichiers concernés importaient déjà `format.js`** — la
//  fonction était à portée de main, ligne du dessus.
//
//  74 occurrences, 22 fichiers, de la paie au carburant. Ce banc garde la
//  règle : **aucun euro ne se compose à la main.**
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import { join } from "node:path";
import { ursachenAnalyse, wirtschaftsAlarme, baustellenStatus } from "../../modules/statistik/wirtschaft.js";

/** Tous les .js de src, hors bancs — la logique, pas les composants. */
function quellen(dir = "src", out = []) {
  for (const nom of readdirSync(dir)) {
    const p = join(dir, nom);
    if (statSync(p).isDirectory()) { if (nom !== "__tests__") quellen(p, out); }
    else if (nom.endsWith(".js") && !nom.endsWith(".test.js")) out.push(p.replace(/\\/g, "/"));
  }
  return out;
}

// ------------------------------------------------------------
//  LES EXEMPTÉS, NOMMÉS (chemins exacts, jamais un motif) :
//  · src/lib/format.js — la définition d'euro() et d'euroSatz() (fix:n91_euro_texte_1220).
//  · src/modules/v2/ziel/geldText.js — n°91 option A (posé dans ziel, pas kern : kern.test.js fige la liste du kern) (décision COORD3 du 20.12.2026, 22:24Z ; déclarée à COORD2) : les moteurs purs
//    ziel et gedaechtnis ne peuvent ni lire une clé ni importer lib/format.js (bancs ziel/__tests__/reinheit.test.js et
//    gedaechtnis/__tests__/reinheit.test.js) ; leurs trois textes d'argent gardent donc leurs octets d'hier par ce seul composeur,
//    sans clé et sans import. Cause : ziel/kosten.js, gedaechtnis/baustelleAbschluss.js et gedaechtnis/profil.js (gabarits du socle).
//  Le test ⓪ prouve que ces trois fichiers sont les SEULS exemptés, qu'ils existent, et que geldText.js n'importe rien.
// ------------------------------------------------------------
//  · src/lib/ki/pseudonym.js — « ab januar 19,50 » : le nombre SANS « € » que la personne a tapé part en jeton et lui revient avec son « € » ; aucun calcul,
//    aucun arrondi. Le fichier ne peut rien importer (banc ki-umschreiben ⑥ : rien qui parle au serveur ne part sans lui) : même cas que geldText.js.
const AUSNAHMEN = new Set(["src/lib/format.js", "src/modules/v2/ziel/geldText.js", "src/lib/ki/pseudonym.js"]);

describe("n°91 · aucun euro ne se compose à la main", () => {
  it("⓪ les exemptés : trois chemins exacts, présents ; geldText.js sans import, et sans eux la règle les verrait", () => {
    expect([...AUSNAHMEN].sort()).toEqual(["src/lib/format.js", "src/lib/ki/pseudonym.js", "src/modules/v2/ziel/geldText.js"]);
    const jeton = readFileSync("src/lib/ki/pseudonym.js", "utf8");
    expect(jeton, "pseudonym.js n'importe rien").not.toMatch(/^\s*import\b|\bimport\s*\(|\brequire\s*\(/m);
    expect(jeton.match(/\$\{([^}]+)\}([ \u00a0]?)(€|(?:EUR|EURO|Euro|eur)\b)/g), "un seul gabarit : le nombre tapé").toEqual(["${zahl} €"]);
    const alle = quellen();
    for (const a of AUSNAHMEN) expect(alle, a).toContain(a);
    const geld = readFileSync("src/modules/v2/ziel/geldText.js", "utf8");
    expect(geld, "geldText.js n'importe rien").not.toMatch(/^\s*import\b|\bimport\s*\(|\brequire\s*\(/m);
    expect(geld, "geldText.js ne lit aucune clé").not.toMatch(/schalter|read_from/i);
    expect(geld.match(/\$\{([^}]+)\}([ \u00a0]?)(€|(?:EUR|EURO|Euro|eur)\b)/g), "un seul gabarit, celui qu'il remplace").toEqual(["${text} €"]);
  });


  // ============================================================
  //  LA LACUNE DE CE BANC, MESURÉE (K3-FEHLER-49, DELTA #36 6537189424)
  // ============================================================
  //  L'exemption sortait de la liste des coupables TOUT `${euro(…)}`, sans
  //  regarder ce qui SUIT l'accolade. Or `euro()` REND DÉJÀ SON €
  //  (lib/format.js) : `${euro(x)} €` s'affiche donc « 12,50 € € », et ce
  //  banc le déclarait vert. Il gardait une moitié de la règle (pas d'euro
  //  composé à la main) en laissant passer l'autre (pas d'euro EN DOUBLE).
  //
  //  Les deux fautes se mesurent d'un seul motif : un `${…}` suivi d'un €,
  //  avec ou sans l'espace. Le NOM de la faute diffère, parce que la main
  //  qui corrige ne fait pas le même geste : l'une veut `euro(…)`, l'autre
  //  veut qu'on RETIRE le second €.
  //
  //  L'espace insécable (\u00a0) compte comme l'espace : un montant suivi
  //  d'un € à travers un insécable se lit « 12,50 € € » à l'écran, et
  //  c'est l'écran qui juge. Le motif l'écrit en échappement, jamais en clair :
  //  un insécable littéral dans la source est lui-même une faute (eslint,
  //  no-irregular-whitespace).
  // ============================================================
  //  LA SECONDE BLINDSTELLE (K3-PRUEFER-W, GRUEN zu FEHLER 49/52, #43 6537462232) :
  //  le banc ne regardait QUE le signe €. La mutation `${x} EUR` le laissait
  //  vert — 6/6 — et 198 fichiers de paie verts avec lui. Or « EUR »,
  //  « Euro » et « EURO » sont la MÊME faute : une monnaie écrite à la main
  //  à côté d'un montant que `euro()` sait déjà rendre. Le motif les prend
  //  toutes, et `\b` évite d'attraper « Europa » ou « europäisch ».
  //  Mesuré sur le socle avant d'élargir : 0 occurrence des quatre formes.
  it("① la règle, sur tout le moteur : aucune monnaie composée à la main, et aucune EN DOUBLE", () => {
    const coupables = [];
    for (const f of quellen()) {
      if (AUSNAHMEN.has(f)) continue;                     // chemins EXACTS : la définition d'euro(), et kern/geldText.js (voir AUSNAHMEN)
      const src = readFileSync(f, "utf8");
      for (const m of src.matchAll(/\$\{([^}]+)\}([ \u00a0]?)(€|(?:EUR|EURO|Euro|eur)\b)/g)) {
        const [, ausdruck, raum, waehrung] = m;
        if (/^\s*euro\(/.test(ausdruck)) {
          coupables.push(`${f} → ${m[0]}   (euro() porte déjà son € : retirer le « ${waehrung} », sinon « 12,50 € ${waehrung} »)`);
        } else {
          coupables.push(`${f} → ${m[0]}   (monnaie composée à la main${raum ? "" : ", sans même l'espace"} : passer par euro(…))`);
        }
      }
    }
    expect(coupables, coupables.join("\n")).toEqual([]);
  });

  it("② le cas mesuré : la cause d'un rouge se lit en euros allemands", () => {
    const u = ursachenAnalyse({ zeilen: [
      { kostenart: "Sonstige Kosten", soll: 0, ist: 0.42, unsicher: true },
      { kostenart: "Material", soll: 0, ist: 480, unsicher: true },
    ] });
    const txt = u.map((x) => x.text).join(" | ");
    expect(txt).toContain("0,42 €");
    expect(txt).toContain("480,00 €");
    expect(txt, "plus de point décimal dans une phrase de montant").not.toMatch(/\d\.\d+ €/);
  });

  it("③ la médiane comparable aussi — c'est elle qu'on oppose au chiffre", () => {
    const u = ursachenAnalyse({ zeilen: [
      { kostenart: "Pauschal-Umlage", soll: 3348.26, ist: 3348.27,
        hinweis: "Median vergleichbarer Baustellen: " },
    ] });
    expect(u[0].text).toContain("0,01 €");
  });

  it("④ les alarmes portent le même format que les écrans", () => {
    const a = wirtschaftsAlarme({ rows: [], regeln: null, nichtZugeordnet: 1200 });
    const t = a.map((x) => x.text).join(" | ");
    expect(t).toContain("1.200,00 €");   // 04.11.2026 · AUD-D17-301 : point de milliers (de-DE)
    expect(t).not.toContain("1200 €");
  });

  it("⑤ le motif d'un statut rouge dit sa marge en virgule", () => {
    const s = baustellenStatus({ marge: 4.28 });
    expect(s.stufe).toBe("rot");
    expect(s.gruende.join(" ")).toContain("4,3 %");
    expect(s.gruende.join(" "), "et jamais le point").not.toMatch(/\d\.\d/);
  });

  it("⑥ une marge absente reste absente — pas de « 0 % » inventé", () => {
    const s = baustellenStatus({ marge: null });
    expect(s.stufe).toBe("unvollstaendig");
    expect(s.gruende.join(" ")).not.toContain("0 %");
  });
});
