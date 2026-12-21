// ============================================================
//  LAUF 4 · LOT K7 · LA TROISIÈME SEMAINE ET LES PERTURBATIONS (Wortlaut 542).
//
//  Wortlaut 542 : « les scenarios doivent insister sur la transversalite des
//  fonctions et le test doit simuler la vie de l entreprise sur l app pendant
//  2 ou 3 seaines ». Concept : docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md,
//  §3 point 2, §3 bis points 3 et 4, §3 ter.
//
//  Ce banc garde les fichiers du lot K7 sous docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/ :
//  <jour>.woche3.json (du jeudi 10.12 au mercredi 16.12.2026) et <jour>.stoerung.json
//  (les 21 jours, du 26.11 au 16.12). Il ne joue rien : il vérifie que le
//  scénario écrit en données est jouable par les deux joueurs, que chaque jour
//  de la troisième semaine porte le travail de chaque profil, que chaque jour
//  des trois semaines porte une perturbation qui traverse au moins trois
//  modules avec ses lecteurs dans chacun, que les chaînes T15 à T17 sont
//  complètes maillon par maillon, que T1 à T14 continuent jusqu'au 16.12, que
//  chaque porte nommée existe à la ligne dite, et que rien n'est semé hors du
//  monde VT2609 (les sept Kunden, les deux personnes U310, M15 intact).
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readdirSync, readFileSync, existsSync, mkdtempSync, copyFileSync, rmSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join } from "node:path";
import { tmpdir } from "node:os";
import { liesDrehbuch, DREHBUCH_DIR, PROFILE, RACINE } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { torOrtPruefen, signierteNamen, definitionsZeile } from "../../../scripts/v10/lauf4/torort.mjs";
import { codeAnker, ankerHerkunft, ankerPruefen } from "../../../scripts/v10/lauf4/code-anker.mjs";
import { quelle } from "../_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const WOCHE3_TAGE = ["2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13", "2026-12-14", "2026-12-15", "2026-12-16"];
const WERKTAGE_WOCHE3 = ["2026-12-10", "2026-12-11", "2026-12-14", "2026-12-15", "2026-12-16"];
const ALLE_TAGE = (() => {
  const t = [];
  for (let d = new Date(Date.UTC(2026, 10, 26)); d <= new Date(Date.UTC(2026, 11, 16)); d.setUTCDate(d.getUTCDate() + 1))
    t.push(d.toISOString().slice(0, 10));
  return t;
})();

/** Les modules qu'un geste K7 joue ou lit (champ `modul`, et `stoerung.module`). */
const MODULE = ["abschluss", "abwesenheit", "anschlaege", "antraege", "bestaetigung", "chat", "planung", "stammdaten",
  "konten", "rechte", "dateien", "datencenter", "dokumentation", "durchfuehrung", "einsatzsteuerung", "fahrgemeinschaft",
  "fuhrpark", "koordination", "kraftstoff", "dokument", "ln", "lohn", "material", "notation", "notifications", "projekte",
  "smart", "statistik", "todo", "unterkunft", "verlauf", "verwaltung", "zeitbefund", "assistent", "diagnose", "qm",
  "tutorial", "ketten", "auditmappe", "navigation", "kunden", "nachweis"];

/** Les sept Kunden semés (WELT-LAUF3-ERGAENZUNG.json, app:stammdaten.kundenStammdaten). */
const KUNDEN = ["DB InfraGO · RB Mitte", "DB InfraGO · RB Südwest", "DB InfraGO · RB Süd", "AVG Karlsruhe",
  "Saarbahn GmbH", "HEAG mobilo", "VT2609 FSG GmbH Südwest"];

/** Les maillons des trois chaînes nées de la troisième semaine (concept §3 bis, point 3). */
const MAILLONS = {
  T15: ["abnahme", "material-rueckgabe", "eigentum-saldiert", "fahrzeug-frei", "auszug", "fg-aufgeloest",
    "letzter-ln", "flotte-frei", "nachweis-paket", "kontrolle", "abnahme-geprueft", "leistungszeitraum",
    "statistik-final", "datev", "nichts-haengt"],
  T16: ["kunde-gesaet", "projekt-budget", "machbarkeit", "baustelle", "planung-naechste-woche", "unterkunft", "fuhrpark",
    "material", "checkliste", "fahrgemeinschaft", "plan-endgueltig", "ueberall", "soll-ist"],
  T17: ["einstellung", "dokumente", "konto", "unterweisung", "einfuehrung", "erste-schicht", "austritt", "letzte-lohn",
    "akte", "nicht-planbar", "ankunft-gelesen", "historie-intakt"],
};

/** Le dernier maillon de T1 à T14 au 09.12, dans le Drehbuch v3 (DREHBUCH-14-TAGE.json). */
const V3_LETZTES_GLIED = { T1: 14, T2: 11, T3: 11, T4: 7, T5: 9, T6: 8, T7: 10, T8: 11, T9: 9, T10: 8, T11: 8, T12: 9, T13: 9, T14: 6 };

function k7Dateien() {
  return existsSync(DREHBUCH_DIR)
    ? readdirSync(DREHBUCH_DIR).filter((n) => /^\d{4}-\d{2}-\d{2}\.(woche3|stoerung)\.json$/.test(n)).sort()
    : [];
}
function lies() {
  const dateien = k7Dateien();
  const gesten = [];
  for (const d of dateien) {
    const inhalt = JSON.parse(readFileSync(join(DREHBUCH_DIR, d), "utf8"));
    for (const g of inhalt.gesten || []) gesten.push({ ...g, _datei: d });
  }
  return { dateien, gesten };
}
const { dateien: DATEIEN, gesten: GESTEN } = lies();
const WOCHE3 = GESTEN.filter((g) => g.quelle === "woche3");
const STOERUNG = GESTEN.filter((g) => g.quelle === "stoerung");

const gate = JSON.parse(readFileSync(join(RACINE, "src", "diagnose", "gate-sweep.json"), "utf8"));
const TORE = new Set(gate.tore.map((t) => t.porte));
const abdeckung = JSON.parse(readFileSync(join(RACINE, "src", "diagnose", "seiten-abdeckung.json"), "utf8"));
const FUNKTIONEN = new Set(abdeckung.zeilen.map((z) => z.szenario));
const struktur = JSON.parse(readFileSync(join(RACINE, "docs", "AUTOPILOT", "VT2609", "APP-STRUKTUR-LAUF-3.json"), "utf8"));
const ELEMENTE = new Set(struktur.elemente.map((e) => `${e.art}:${e.id}`));
const SCHIRME = new Set([
  ...struktur.elemente.filter((e) => e.art === "ansicht" || e.art === "schirm-p5").map((e) => e.id),
  ...struktur.elemente.filter((e) => e.art === "ma-tab").map((e) => `ma:${e.id}`),
]);

/** Les mots du code de l'app (hors bancs) : une ancre lue par un geste doit y exister. */
function quellTokens() {
  const tokens = new Set();
  const lauf = (dir) => {
    for (const d of readdirSync(dir, { withFileTypes: true })) {
      if (d.name === "__tests__" || d.name === "node_modules") continue;
      const p = join(dir, d.name);
      if (d.isDirectory()) lauf(p);
      else if (/\.(jsx?|mjs)$/.test(d.name))
        for (const m of readFileSync(p, "utf8").matchAll(/[A-Za-z0-9_][A-Za-z0-9_.-]*/g)) tokens.add(m[0]);
    }
  };
  lauf(join(RACINE, "src"));
  for (const z of abdeckung.zeilen) if (z.anker) tokens.add(z.anker);
  return tokens;
}

describe("LAUF 4 · K7 · la troisième semaine et les perturbations (Wortlaut 542)", () => {
  it("① les fichiers du lot existent : sept jours woche3 (10.12 au 16.12) et vingt et un jours stoerung", () => {
    const woche3 = DATEIEN.filter((d) => d.endsWith(".woche3.json")).map((d) => d.slice(0, 10));
    const stoerung = DATEIEN.filter((d) => d.endsWith(".stoerung.json")).map((d) => d.slice(0, 10));
    expect(woche3).toEqual(WOCHE3_TAGE);
    expect(stoerung).toEqual(ALLE_TAGE);
    expect(ALLE_TAGE.length).toBe(21);
  });

  it("② le schéma du LAUF 4 passe sur les seuls fichiers de K7 : zéro faute, et chaque `nach` reste dans K7", () => {
    const tmp = mkdtempSync(join(tmpdir(), "k7-"));
    try {
      for (const d of DATEIEN) copyFileSync(join(DREHBUCH_DIR, d), join(tmp, d));
      const { gesten, fehler } = liesDrehbuch(tmp);
      expect(fehler).toEqual([]);
      expect(gesten.length).toBe(GESTEN.length);
    } finally { rmSync(tmp, { recursive: true, force: true }); }
  });

  it("③ chaque id commence par son tag et finit par #woche3 ou #stoerung ; chaque geste nomme son module", () => {
    const fautes = [];
    for (const g of GESTEN) {
      if (!String(g.id).startsWith(`${g.tag}|`)) fautes.push(`${g.id} : tag`);
      if (!String(g.id).endsWith(`#${g.quelle}`)) fautes.push(`${g.id} : suffixe #${g.quelle}`);
      if (!g._datei.startsWith(g.tag) || !g._datei.includes(`.${g.quelle}.`)) fautes.push(`${g.id} : fichier ${g._datei}`);
      if (!MODULE.includes(g.modul)) fautes.push(`${g.id} : modul ${g.modul}`);
      const k = g.akteur || {};
      const kontoOk = k.profil === "mitarbeiter" ? /^p-vt2609-m(0[1-9]|1[0-4]|16)$/.test(k.konto)
        : k.profil === "gf" ? k.konto === "p-rolle-chefin" : k.konto === `p-rolle-${k.profil}`;
      if (!kontoOk) fautes.push(`${g.id} : konto ${k.konto} pour ${k.profil}`);
    }
    expect(fautes).toEqual([]);
  });

  it("④ chaque jour du 10.12 au 16.12 a ses gestes, et la semaine en porte au moins quatre cents", () => {
    const parTag = Object.fromEntries(WOCHE3_TAGE.map((t) => [t, WOCHE3.filter((g) => g.tag === t).length]));
    for (const t of WOCHE3_TAGE) expect(parTag[t], `woche3 du ${t}`).toBeGreaterThanOrEqual(WERKTAGE_WOCHE3.includes(t) ? 40 : 15);
    expect(WOCHE3.length).toBeGreaterThanOrEqual(400);
  });

  it("⑤ chaque profil fait son travail : les seize profils jouent chaque jour ouvré de la troisième semaine", () => {
    const manque = [];
    for (const t of WERKTAGE_WOCHE3)
      for (const p of PROFILE)
        if (!WOCHE3.some((g) => g.tag === t && g.akteur && g.akteur.profil === p)) manque.push(`${t} ${p}`);
    expect(manque).toEqual([]);
    const mitarbeiter = new Set(WOCHE3.filter((g) => g.akteur && g.akteur.profil === "mitarbeiter").map((g) => g.akteur.konto));
    expect(mitarbeiter.size, "Mitarbeiter qui jouent sous leur propre compte").toBeGreaterThanOrEqual(10);
    expect(mitarbeiter.has("p-vt2609-m16"), "la personne embauchée joue sous son compte").toBe(true);
  });

  it("⑥ chacun des 21 jours porte une perturbation qui traverse au moins trois modules, avec un lecteur dans chacun", () => {
    const fautes = [];
    for (const t of ALLE_TAGE) {
      const gs = STOERUNG.filter((g) => g.tag === t);
      const gruppen = new Map();
      for (const g of gs) {
        const s = g.stoerung;
        if (!s || !s.id || !s.art || !s.titel || !Array.isArray(s.module)) { fautes.push(`${g.id} : stoerung incomplet`); continue; }
        if (!gruppen.has(s.id)) gruppen.set(s.id, []);
        gruppen.get(s.id).push(g);
      }
      const gut = [...gruppen.values()].some((liste) => {
        const decl = liste[0].stoerung.module;
        return decl.length >= 3
          && decl.every((m) => MODULE.includes(m))
          && new Set(liste.map((g) => g.modul)).size >= 3
          && decl.every((m) => liste.some((g) => g.modul === m && Array.isArray(g.lesen) && g.lesen.length))
          && liste.some((g) => g.tor);
      });
      if (!gut) fautes.push(`${t} : aucune perturbation sur trois modules avec un lecteur dans chacun et un geste qui écrit`);
    }
    expect(fautes).toEqual([]);
  });

  it("⑦ T15, T16 et T17 sont complètes maillon par maillon, dans la troisième semaine", () => {
    for (const [kette, keys] of Object.entries(MAILLONS)) {
      const gs = WOCHE3.filter((g) => g.kette === kette).sort((a, b) => (a.uhr < b.uhr ? -1 : a.uhr > b.uhr ? 1 : 0));
      expect(gs.length, kette).toBeGreaterThan(0);
      const glieder = [...new Set(gs.map((g) => g.glied))].sort((a, b) => a - b);
      expect(glieder, `${kette} : maillons contigus depuis 1`).toEqual(glieder.map((_, i) => i + 1));
      for (const k of keys) expect(gs.some((g) => g.maillon === k), `${kette} : maillon « ${k} »`).toBe(true);
      for (let i = 1; i < gs.length; i++)
        expect(gs[i].glied >= gs[i - 1].glied, `${kette} : le rang suit l'horloge (${gs[i].id})`).toBe(true);
      for (const g of gs) expect(g.tor || (g.lesen && g.lesen.length), `${g.id} : porte ou lecteur`).toBeTruthy();
      expect(STOERUNG.some((g) => g.kette === kette), `${kette} vit dans woche3`).toBe(false);
    }
  });

  it("⑧ T1 à T14 continuent jusqu'au 16.12 : leurs maillons reprennent après le 09.12 sans trou", () => {
    for (const [kette, letztes] of Object.entries(V3_LETZTES_GLIED)) {
      const gs = WOCHE3.filter((g) => g.kette === kette);
      expect(gs.length, kette).toBeGreaterThan(0);
      const glieder = [...new Set(gs.map((g) => g.glied))].sort((a, b) => a - b);
      expect(glieder, `${kette} reprend à ${letztes + 1}`).toEqual(glieder.map((_, i) => letztes + 1 + i));
      expect(gs.map((g) => g.tag).sort().pop() >= "2026-12-14", `${kette} vit encore la dernière semaine`).toBe(true);
    }
    expect(WOCHE3.some((g) => /^T([1-9]|1[0-4])$/.test(g.kette || "") && g.tag === "2026-12-16")).toBe(true);
  });

  it("⑨ chaque porte nommée existe dans le code du fichier cité ; une ligne qui a glissé ne rougit pas", () => {
    // 13.10.2026 — CE TEST EXIGEAIT LA LIGNE, ET C'ÉTAIT UNE FAUTE DE BANC.
    // `src/legacy/App.jsx` a glissé de 25 lignes entre la base de cette
    // branche et la tête v2-socle 877cbd7c1 : quatre des 271 citations de ce
    // lot devenaient fausses sans qu'un seul geste ait changé, et le banc
    // rougissait à chaque train en ne disant rien (la porte est là). La
    // coordination demande la même chose pour les 85 assertions de chiffre en
    // dur du LAUF 4 : affirmer la CHOSE qu'on veut dire, et laisser le nombre
    // qui dérive être une donnée qu'on rafraîchit.
    //   · ce qui rougit : l'écrivain de la porte n'est plus dans le fichier
    //     cité (porte renommée, déplacée, supprimée) : une vraie régression ;
    //   · ce qui ne rougit pas : il y est, à une autre ligne. La dérive est
    //     NOMMÉE avec sa correction, et se recale par
    //     `node scripts/v10/lauf4/torort.mjs --recaler --lot woche3`.
    const signiert = signierteNamen();
    const regressions = [], derive = [];
    for (const g of GESTEN.filter((x) => x.tor)) {
      const r = torOrtPruefen(g, signiert);
      if (r.art === "ok" || r.art === "paie") continue;   // paie : hors relevé, jamais lue (garde de paie, C 19.12)
      if (r.art === "derive") { derive.push(`${g.id} : ${g.torOrt} devient ${g.torOrt.split(":")[0]}:${r.zeile}`); continue; }
      regressions.push(`${g.id} : ${r.grund || r.art}`);
    }
    expect(regressions, "portes qui ne sont plus dans le fichier cité").toEqual([]);
    // La dérive se voit dans le compte rendu du test, elle ne le fait pas échouer.
    if (derive.length) console.warn(`⑨ ${derive.length} citation(s) de torOrt ont glissé :\n  ${derive.join("\n  ")}`);
  });

  it("⑨ bis une citation doit tomber sur la DÉFINITION de l'écrivain : une mention, un commentaire ou un bout de nom ne suffisent pas (FEHLER 91)", () => {
    // 31.10.2026 · FEHLER 91 (#43 6543267558, auflage N1 de K1-PRÜFER-R21
    // 6543053954 ; sa mutation MA3 : torOrt = mitarbeiterAnlegen.js:23, une
    // ligne de COMMENTAIRE, rendait ⑨ vert). `torOrtPruefen` jugeait par
    // `includes` : dans la fenêtre de la ligne citée, puis « n'importe où dans
    // le fichier ». Une porte renommée, déplacée ou supprimée restait verte
    // tant qu'un commentaire portait son ancien nom, ou qu'un autre nom le
    // contenait. Ce qui compte maintenant, c'est la définition (const, let,
    // function, class, méthode, `nom: (…) =>`, `as nom`, branche d'action).
    const signiert = signierteNamen();
    const TUER = "src/modules/verwaltung/mitarbeiterAnlegen.js";
    const tuerZeilen = readFileSync(join(RACINE, TUER), "utf8").split("\n");
    const kommentar = tuerZeilen.findIndex((l) => l.includes("mutiereStammdaten") && /^\s*\/\//.test(l)) + 1;
    expect(kommentar, "le module NOMME l'écrivain signé dans un commentaire").toBeGreaterThan(0);
    const wurzel = GESTEN.find((g) => g.id === "2026-12-10|verwaltung|mitarbeiter-anlegen|M16#woche3");
    expect(wurzel.tor).toBe("stammdaten.neuerMitarbeiterMitSpur");
    const app = quelle().split("\n");
    const defZeile = app.findIndex((l) => /const mutiereStammdaten=/.test(l)) + 1;
    expect(defZeile).toBeGreaterThan(0);
    const probe = (torOrt, tor = wurzel.tor) => torOrtPruefen({ id: "probe", tor, torOrt }, signiert);
    // MA3 : la ligne citée est un commentaire, et le fichier ne DÉFINIT pas l'écrivain → rouge
    expect(probe(`${TUER}:${kommentar}`).art, "MA3 : une mention en commentaire n'est pas une porte").toBe("regression");
    // la citation juste (FEHLER 82, voie (a)) tient
    expect(probe(wurzel.torOrt).art, `${wurzel.torOrt} : la définition de mutiereStammdaten`).toBe("ok");
    expect(probe(`src/legacy/App.jsx:${defZeile}`).art).toBe("ok");
    // une ligne qui a glissé reste une DÉRIVE, et elle pointe la définition, pas la première mention
    const glisse = probe("src/legacy/App.jsx:1");
    expect([glisse.art, glisse.zeile]).toEqual(["derive", defZeile]);
    // un bout de nom n'est pas le nom : « Stammdaten » est dans « mutiereStammdaten »,
    // mais sa définition (function Stammdaten) est ailleurs → dérive, pas « ok »
    // T36 : `function Stammdaten` vit dans son module ; la ligne citée y porte « mutiereStammdaten » (un appel), pas la définition
    const STAMM = "src/modules/stammdaten/StammdatenSchirm.jsx";
    const stammAufruf = readFileSync(join(RACINE, STAMM), "utf8").split("\n").findIndex((l) => l.includes("await mutiereStammdaten(")) + 1;
    expect(probe(`${STAMM}:${stammAufruf}`, "probe.Stammdaten").art).toBe("derive");
  });

  it("⑨ ter le motif de définition, sur des lignes synthétiques : ce qui définit compte, un commentaire, un appel, une chaîne ou un import ne comptent pas (FEHLER 91, auflagen N1/N2 de K1-PRÜFER-R32)", () => {
    // 31.10.2026 · K1-BAU-R3637B (r363.7) — K1-PRÜFER-R32 (#43 6543463427) a
    // mesuré que ⑨ bis restait vert sous M1 (`codeTeil` garde les
    // commentaires) et M2 (`case "x":` retiré du motif) : rien ne gardait ces
    // deux branches (N1). Il a aussi relevé 11 négatifs sur 22 que le motif
    // prenait pour une définition (N2). Ces lignes ne dépendent d'aucun
    // Drehbuch : la clause se mesure aussi dans un arbre où docs/AUTOPILOT est
    // un autre état (N4).
    const def = (zeile) => definitionsZeile([zeile], "foo");
    // N1 — commentaires et branches d'action
    expect(def("  // const foo = () => {}"), "N1 : une ligne de commentaire").toBe(-1);
    expect(def("  x(); // function foo(){}"), "N1 : un commentaire de fin de ligne").toBe(-1);
    expect(def("  x(/* const foo = 1 */);"), "N1 : un commentaire en ligne").toBe(-1);
    expect(def('    case "foo": {'), "N1 : la branche d'action case").toBe(1);
    expect(def("    case 'foo':"), "N1 : case entre apostrophes").toBe(1);
    expect(def('  if (action === "foo") {'), "N1 : la branche d'action action ===").toBe(1);
    expect(def('  if (aktion === "foo") {'), "N1 : la branche d'action aktion ===").toBe(1);
    // ce qui DÉFINIT reste une définition
    const vrais = [
      "export async function foo(a) {", "function foo() {", "const foo = (a, b) => {", "let foo = async (x) => x;",
      "const foo = x => x;", "const foo = async x => x;", "const foo = useCallback(() => {", "const foo = function () {",
      "class foo {", "  foo(a, b) {", "  async foo(x) {", "  static foo() {", "  get foo() {",
      "  foo: async (x) => {", "  foo: function (x) {", "  foo: (x) => x,", '  "foo": (x) => x,', "  foo: x => x,",
      "  const foo = (", "  foo({ a, b } = {}) {", "export { bar as foo };", "export { bar as foo } from \"./x.js\";",
    ];
    for (const z of vrais) expect(def(z), `définition : ${z}`).toBe(1);
    // N2 — ce que le motif prenait à tort pour une définition
    const faux = [
      "  if (a && foo(b)) {", "  if ( foo(b)) {", "  foo(items, function (x) {", "  } else if (foo(b)) {", "  <code>foo(a) {x}</code>",
      "  x.foo = (a || b);", "  foo = (a + b);", "  const o = { foo: (a + b) };", "  x.foo = (a) => a;",
      "import { bar as foo } from \"./x.js\";", "import * as foo from \"./x.js\";", "  import { bar as foo } from \"./x.js\";",
      '  if (r.type === "foo") return;', '  if (g.art === "foo") return;', "  if (t.typ == 'foo') return;",
      '  log("const foo = weg");', "  log('function foo() {}');", "  log(`foo: (a) => b`);",
      // et ce qui était déjà juste le reste
      "  foo(x);", "  await foo(a, b);", "  x.foo = 1;", "import { foo } from \"./x.js\";", "import foo from \"./x.js\";",
      "  festfoo(a) {", "  const fooAlle = () => {};", "  barfoo: (x) => x,",
    ];
    for (const z of faux) expect(def(z), `pas une définition : ${z}`).toBe(-1);
    // la fenêtre et la ligne rendue (1-based) ne changent pas
    expect(definitionsZeile(["// foo", "foo(1);", "const foo = () => 1;"], "foo")).toBe(3);
    expect(definitionsZeile(["const foo = () => 1;", "x"], "foo", 1)).toBe(-1);
  });

  it("⑩ ce que chaque geste couvre et lit existe : registres, écrans, ancres du code", () => {
    const tokens = quellTokens();
    const fautes = [];
    for (const g of GESTEN) {
      for (const d of g.deckt || []) {
        const [art, ...rest] = String(d).split(":");
        const wert = rest.join(":");
        if (art === "funktion" && !FUNKTIONEN.has(wert)) fautes.push(`${g.id} : ${d}`);
        if (art === "tor" && !TORE.has(wert)) fautes.push(`${g.id} : ${d}`);
        if (["ansicht", "schirm-p5", "ma-tab", "komponente", "klausel"].includes(art) && !ELEMENTE.has(d)) fautes.push(`${g.id} : ${d}`);
        if (art === "kette" && !/^T([1-9]|1[0-7])(\|[1-9][0-9]?)?$/.test(wert)) fautes.push(`${g.id} : ${d}`);
      }
      for (const l of g.lesen || []) {
        if (!SCHIRME.has(String(l.schirm).split("\u203a")[0].trim())) fautes.push(`${g.id} : écran ${l.schirm}`);
        if (!tokens.has(l.anker)) fautes.push(`${g.id} : ancre ${l.anker}`);
      }
    }
    expect(fautes).toEqual([]);
  });

  it("⑪ seul ce qui est semé : B08 chez un des sept Kunden, l'Austritt sur une personne U310, M15 jamais touché", () => {
    for (const g of GESTEN) {
      const k = g.eingabe && g.eingabe.kunde;
      if (k) expect(KUNDEN, `${g.id} : Kunde`).toContain(k);
      const roh = JSON.stringify(g.eingabe || {}) + JSON.stringify(g.akteur || {});
      expect(/\bM15\b|\bm15\b|Burak/.test(roh), `${g.id} : M15`).toBe(false);
    }
    const projekt = WOCHE3.find((g) => g.kette === "T16" && g.maillon === "projekt-budget" && g.tor);
    expect(projekt, "le Projekt de B08 est créé par sa porte").toBeTruthy();
    expect(KUNDEN).toContain(projekt.eingabe.kunde);
    const austritt = WOCHE3.filter((g) => g.kette === "T17" && g.maillon === "austritt");
    expect(austritt.length).toBeGreaterThan(0);
    for (const g of austritt) expect(JSON.stringify(g.eingabe || {})).toMatch(/u310-[ab]|U310 Person [AB]/);
  });

  it("⑫ décembre vit après la clôture de novembre : un Nachtrag sur le mois clos, et un mois clos qui refuse", () => {
    expect(WOCHE3.some((g) => g.tor === "zeitbefundRepository.abrechnungNachtragen" && g.erwartet.ergebnis === "ok")).toBe(true);
    const zu = GESTEN.filter((g) => (g.kontrollen || []).includes("CLOSED MONTH") && g.erwartet.ergebnis === "refus");
    expect(zu.length).toBeGreaterThan(0);
    for (const g of zu) expect(g.erwartet.motif, g.id).toBeTruthy();
  });

  it("⑬ les textes suivent la règle de la maison : aucun tiret long, sauf dans un motif CITÉ de la source", () => {
    // 13.10.2026 — CETTE RÈGLE A FAIT ÉCHOUER TROIS GESTES AU BANC, et c'était
    // ma faute de banc. La règle de la maison vaut pour la PROSE que ce lot
    // écrit ; elle ne vaut pas pour une phrase de refus CITÉE de l'app, qui
    // doit l'être octet pour octet, parce que le banc compare des chaînes.
    // Mesuré : `antraege/repository.js:1515` et
    // `fahrgemeinschaft/repository.js:1226` écrivent un tiret long, et
    // `fuhrpark/repository.js:148` aussi (son gabarit écrit d'ailleurs
    // « moeglich » et « oeffnen » sans tréma : on le cite tel quel). Mes
    // motifs portaient un trait d'union à la place, et le banc rendait
    // « refus attendu pour X, obtenu X » avec deux textes qui ne diffèrent
    // que par ce signe. `erwartet.motif` est donc exempté, et lui seul : la
    // prose du geste, son texte, ses valeurs et les motifs que ce lot RÉDIGE
    // (banc.motif, ecran.motif) restent sans tiret long.
    const ohneZitat = (g) => {
      const c = JSON.parse(JSON.stringify(g));
      if (c.erwartet) { delete c.erwartet.motif; delete c.erwartet.motifQuelle; }
      return c;
    };
    const mit = GESTEN.filter((g) => JSON.stringify(ohneZitat(g)).includes("—")).map((g) => g.id);
    expect(mit).toEqual([]);
    // et un motif cité porte sa source, pour qu'on sache d'où vient son texte
    const zitate = GESTEN.filter((g) => g.erwartet && typeof g.erwartet.motif === "string" && g.erwartet.motif.includes("—"));
    expect(zitate.length).toBeGreaterThan(0);
    for (const g of zitate) expect(g.erwartet.motifQuelle, g.id).toMatch(/\.js:\d+/);
  });

  it("⑭ une ancre posée en prop est une ancre : le relevé dit CHAQUE provenance, et refuse la suivante sans preuve", () => {
    // 13.10.2026 — POURQUOI CE BANC EXISTE. Mon relevé ne lisait que l'attribut
    // littéral `data-anker="…"`. La maison en rend deux autres, et ce sont de
    // vraies ancres du DOM : un littéral DANS l'expression, et le prop `anker`
    // passé à un composant qui le rend. Une ancre que la regex ne voit pas était
    // déclarée « vocabulaire des fiches », et la doctrine du module l'aurait
    // poussée sous `rezept.ankerVorschlag` : une VRAIE ancre dégradée en
    // proposition, un geste jouable déclaré injouable. Ce banc fixe les trois
    // façons ET la frontière, parce que la frontière est ce qui rend la
    // troisième sûre.
    //
    // 14.10.2026 — QUATRE, ET C'EST LE JOUEUR QUI L'A DIT. La fenêtre « Ancres
    // d'app » a mesuré que le joueur et le juge cherchent sous QUATRE écritures
    // (ecran/seite.mjs:5 et :52) quand ce relevé en lisait trois, ET PAS LES
    // MÊMES : il voyait `data-anker={…}` mais pas `data-testid={…}` (52 dans
    // src/), et ignorait `data-geste` (9 + 1) — 62 attributs jouables et
    // invisibles sur 17 fichiers. Même sens dangereux qu'au 13.10, à l'envers :
    // un objet que le joueur SAIT atteindre, déclaré sans ancre, fait poser une
    // SECONDE ancre à côté de celle qui marchait. Le banc fixe donc quatre
    // façons, et la frontière reste la même : ce qui n'a pas de preuve locale
    // n'entre pas.
    //
    // 14.10.2026 (push 29) — CINQ PROVENANCES, PARCE QU'UNE TABLE GELÉE QUE
    // L'ARBRE REND EST UNE ANCRE. `D4_ANKER` (sichten.js:70-74) et `BEFEHLE`
    // (aufgabe.js:391-396) posent 16 noms que ce relevé déclarait « vocabulaire
    // des fiches » — 56 lectures du Drehbuch, et pas une seule recette : la
    // jouabilité ne bouge pas, c'est le TAS DU LECTEUR qui maigrit. La
    // frontière, elle, se déplace du mot « import » au mot « RENDU » :
    // `REF_TABELLEN` reste dehors, personne ne la rend. Ce banc ne fixe donc
    // plus un NOMBRE de façons — il fixe que chaque provenance existe et que
    // la liste est close.
    const H = ankerHerkunft();
    const par = {};
    for (const w of H.values()) par[w] = (par[w] || 0) + 1;
    expect(Object.keys(par).sort()).toEqual(["attribut", "ausdruck", "geste", "prop", "tabelle"]);
    for (const w of ["attribut", "ausdruck", "geste", "prop", "tabelle"]) expect(par[w], w).toBeGreaterThan(0);
    expect(codeAnker().size).toBe(H.size);

    // ① l'attribut littéral : la façon par défaut, qui ne nomme pas sa façon
    const a = ankerPruefen("kondition.version");
    expect(a.anker).toEqual(["kondition.version"]);
    expect(a.quelle).toMatch(/KonditionenGueltigAb\.jsx:\d+$/);
    expect(a.wie).toBeUndefined();

    // ② le littéral DANS l'expression (TutorialStart.jsx : un ternaire)
    const b = ankerPruefen("tutorial.kapitel");
    expect(b.anker).toEqual(["tutorial.kapitel"]);
    expect(b.wie).toBe("ausdruck");

    // ④ `data-geste`, que l'APP POSE et que le joueur résout depuis le 13.10
    //    (décision de la coordination, trouvaille de K16V)
    const geste = ankerPruefen("durchgefuehrt");
    expect(geste.vorschlag, "`data-geste` est une ancre que le joueur sait atteindre").toBeUndefined();
    expect(geste.wie).toBe("geste");

    // ③ le prop rendu DANS LE MÊME FICHIER : `<Geste anker="nk.geste.schliessen">`
    //    et `data-anker={anker}` douze lignes plus haut (NkRegister.jsx:115)
    const c = ankerPruefen("nk.geste.schliessen");
    expect(c.anker).toEqual(["nk.geste.schliessen"]);
    expect(c.wie).toBe("prop");
    expect(c.quelle).toMatch(/NkRegister\.jsx:\d+$/);

    // ④ la table gelée RENDUE (push 29) : `aufgabe-panel-pruefen` vient de
    //    `BEFEHLE` (src/modules/todo/aufgabe.js:396) et la balise la rend —
    //    `BEFEHLE.map((b) => … data-anker={b.anker})`, AufgabePanel.jsx:255.
    //    La source citée est la ligne de la TABLE : c'est là que la chaîne est
    //    écrite, et c'est elle qu'un lecteur grep.
    const d = ankerPruefen("aufgabe-panel-pruefen");
    expect(d.anker).toEqual(["aufgabe-panel-pruefen"]);
    expect(d.wie).toBe("tabelle");
    expect(d.quelle).toMatch(/aufgabe\.js:\d+$/);

    // LA FRONTIÈRE N'EST PAS TOMBÉE, ELLE A CHANGÉ DE MOT. Elle disait
    // « import » et devait pour cela refuser une vraie ancre ; elle dit
    // maintenant « RENDU », et refuse toujours ce qu'elle refusait :
    // `REF_TABELLEN` (aufgabe.js:102-120), dont les `anker` nomment les FICHES
    // et non le DOM, n'est lue que par `refTabelleInfo` — aucune balise ne la
    // consomme, et ses deux ancres que personne ne pose ailleurs restent
    // dehors. Ce n'est plus l'ignorance que le banc exige, c'est la preuve.
    // Sur les 9 ancres de REF_TABELLEN, 8 sont désormais rendues ailleurs
    // (ANC, 15.10 — `verwaltung-kosten-erfassen` compte, posé par ANC3) ; seul
    // `teamleiter-ln-anfordern` reste un témoin valide de « personne ne la pose ».
    const r = ankerPruefen("teamleiter-ln-anfordern");
    expect(r.anker, "teamleiter-ln-anfordern").toBeUndefined();
    expect(r.grund).toMatch(/soit c'est le vocabulaire des fiches, soit/);
    // le motif OFFRE les deux possibilités au lieu d'en CONCLURE une, et il
    // dit l'ignorance QUI RESTE : la chaîne qui traverse une fonction.
    expect(r.grund).toContain("traverse une FONCTION avant d'atteindre la balise");
    expect(r.grund).toContain("ce que ce relevé ne suit pas");
    // et une ancre franchement inventée reste refusée
    expect(ankerPruefen("ancre-qui-n-existe-nulle-part").anker).toBeUndefined();
  });
});
