// C2-PAIE-JSX (compte 2, lot interne I40 ; recalé sur la tête de la pose n par I135 KEINE-PAIE-JSX-TETE) · Les ÉCRANS V2 (.jsx/.tsx) et la paie, même transitivement.
// Même règle que keine-paie.test.js (même expression PAIE, imports statiques ET dynamiques, __tests__ exclus), étendue aux
// .jsx/.tsx de src/modules/v2/** — le trou relevé par LANGSAM-C1 (P6) : keine-paie.test.js:11 ne prend que .m?js.
// Garde paie : l'aide voisine _reinheitJsx.js reconnaît un fichier de paie par son CHEMIN et ne l'ouvre JAMAIS
// (kern/__tests__/reinheit.js n'est pas modifié).
//
// Une « sortie » = un import d'un fichier de src/modules/v2 vers un fichier hors v2 dont la suite atteint la paie.
//   A · compte 2 : aucun écran n'a de sortie posée par un fichier du compte 2. Les écrans qui en ont encore une attendent le
//       patch docs/plan-1217/compte2/besoins/paie-jsx/ (l'inscription vit dans un fichier du compte 1) : `it.fails` nommés ;
//       une fois le patch appliqué, ils deviennent rouges → les passer en `it`.
//   B · compte 1 : UN cas `it.fails` par TUYAU (pas par fichier), avec le nombre d'écrans qu'il entraîne aujourd'hui. Une fois
//       coupé, le cas devient rouge → le passer en `it`.
//   Garde : toute sortie vient d'un fichier connu du compte 1 ou de la liste A, et tombe dans un tuyau connu. Une sortie
//       nouvelle est ROUGE tout de suite. Aucun seuil, aucune exclusion : les listes ne peuvent que rétrécir.
import { describe, it, expect } from "vitest";
import { readdirSync, statSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { reinheitJsx } from "./_reinheitJsx.js";

const V2 = resolve(__dirname, "..");
const SRC = resolve(V2, "../..");
const rel = (p) => p.slice(SRC.length + 1).replace(/\\/g, "/");
const ecrans = (d) => readdirSync(d).flatMap((n) => {
  const p = join(d, n);
  if (statSync(p).isDirectory()) return n === "__tests__" ? [] : ecrans(p);
  return /\.(jsx|tsx)$/.test(n) ? [p] : [];
});

// Fichiers v2 du COMPTE 1 qui font aujourd'hui un pas hors v2 vers la paie (relevé du 19.12 sur pose-1218-m,
// c2-integration-1219 et pose-1218-n-essai ; créateur par git log --follow). Liste fermée.
const QUELLEN_C1 = new Set([
  "modules/v2/anschluss/QuellenBand.jsx", "modules/v2/anschluss/SignalMarken.jsx", "modules/v2/ansicht/V2Krise.jsx",
  "modules/v2/ansicht/V2LageKopf.jsx", "modules/v2/ansicht/V2Selbst.jsx", "modules/v2/ansicht/ergebnis/ergebnisHost.jsx",
  "modules/v2/ansicht/lage/V2LageVoll.jsx", "modules/v2/ansicht/libellen/PlanAbdeckung.jsx", "modules/v2/ansicht/mz/V2MeinZwilling.jsx",
  "modules/v2/ansicht/planHost.jsx", "modules/v2/ansicht/selbst/SelbstFaelle.jsx", "modules/v2/ansicht/stadt/stadtHost.jsx",
  "modules/v2/ansicht/terrain/V2TerrainMa.jsx", "modules/v2/ansicht/ueberwachung/V2Ueberwachung.jsx",
  "modules/v2/ansicht/zwilling/BueroEcht.jsx", "modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx",
]);
// Fichiers du COMPTE 2 dont la sortie se coupe par le patch paie-jsx (inscription dans un fichier du compte 1).
// I135 (19.12, tête pose-1218-n-essai 82b71f3272) : coupé — plus aucune sortie posée par ces fichiers (patch paie-jsx appliqué
// par le compte 1). Liste vidée (elle ne peut que rétrécir) : fristenHost, nachweisHost, stammHost, tafelHost, pilotHost, ReelModi.
const C2_PATCH = new Map([]);
// I135 · sources du COMPTE 1 apparues APRÈS le relevé du 19.12 (QUELLEN_C1 est fermée) ; chacune a une sortie vers la paie sur la
// tête. Coupées par le patch docs/plan-1217/compte2/besoins/keine-paie-jsx/ (lecteur pur lib/rechteKarte.js, inscription compte 1).
// Une fois le patch appliqué, retirer la ligne (la liste ne peut que rétrécir).
const C1_NEU = new Map([]);   // I135-492 : EntscheidungAnlegen.jsx coupé lui aussi sur 492ef8c0d9 (porte kern/appTor.js) — liste vidée   // QUELLEN (essai 99059646f0) : zweiterStand.js (coupé par A60 8441930cb9) et V2Pilot.jsx (coupé par #167 cead9902aa, porte kern/appTor.js) retirés — plus aucune sortie

// Les tuyaux du compte 1, dans l'ordre où l'on classe une sortie (première règle qui va). T6 (styles/refonte/index → lohn.js)
// ne touche qu'une aide de banc (_c2-maquette-gemeinsam.js), aucun écran : pas de cas ici (rapport PAIE-JSX.md).
const letzte = (a) => a.kette.slice(-2).map(rel).join(" → ");
const TUYAUX = [
  ["T1 QuellenBand → logic.js → woche.js", (a) => rel(a.von).endsWith("anschluss/QuellenBand.jsx")],
  ["T4 leitstandPremium/modell → woche.js", (a) => rel(a.nach).endsWith("leitstandPremium/modell.js")],
  ["T5 AppZwilling, bestaetigung, autres → woche.js", (a) => /verhalten\/AppZwilling\.jsx$|modules\/bestaetigung\//.test(rel(a.nach)) || /→ lib\/woche\.js$/.test(letzte(a))],
  ["T2 supabase.js / backendFlag → lohnEntscheide1111", (a) => rel(a.nach) === "supabase.js" || /^data\/backendFlag\.js → /.test(letzte(a))],
  ["T3 roles.js → lohnKontoProfile", (a) => letzte(a) === "lib/roles.js → lib/lohnKontoProfile.js"],
  ["T8 rechte.js → lohnKontoProfile", (a) => letzte(a) === "lib/rechte.js → lib/lohnKontoProfile.js"],   // QUELLEN (essai 99059646f0) : V2Ausfuehrung.jsx → lib/rechte.js, chemin exact, rouge attendu (it.fails) jusqu'à sa coupe (DOSSIER, porte kern/appTor.js)
  ["T7 planungsAssistent → lib/lohn.js", (a) => letzte(a) === "lib/planungsAssistent.js → lib/lohn.js"],
];
const tuyau = (a) => (TUYAUX.find(([, t]) => t(a)) || ["?"])[0];

// Écrans qui ont AUJOURD'HUI une sortie posée par un fichier de C2_PATCH (relevé c2-integration-1219 et pose-1218-n-essai).
// I135 : vidée — sur la tête 82b71f3272 aucun de ces écrans n'a plus de sortie posée par un fichier de C2_PATCH (it.fails devenus
// rouges : passés en `it`, règle de l'en-tête).
const A_OFFEN = new Set([]);
// I135 : écrans dont la seule sortie hors QUELLEN_C1 vient d'une source C1_NEU (attendent le patch keine-paie-jsx, compte 1).
const C1_OFFEN = new Set([]);   // I135-492 : EntscheidungAnlegen.jsx guéri (0 sortie hors QUELLEN_C1) — cas passé en `it`   // QUELLEN (essai 99059646f0) : V2Pilot, pilotHost, V2Zweiter guéris (#167, A60) ; V2Ausfuehrung n'est plus atteint par une source C1_NEU (sa sortie est la sienne, QUELLEN_C1, tuyau T8)
// I135 : tuyaux du compte 1 coupés sur la tête (0 écran) — cas passés en `it`.
const COUPES = new Set(["T1 QuellenBand → logic.js → woche.js", "T8 rechte.js → lohnKontoProfile", "T4 leitstandPremium/modell → woche.js"]);   // + T4 : coupé par QUELLEN (la Lage reçoit le résultat, leitstandPremium/lageErgebnis.js)   // I135-492 : T8 coupé (0 écran sur 492ef8c0d9)

// I135 · la classification, utilisée par les cas réels ET par la contre-épreuve (une seule règle) :
//   · inconnuesVon : sorties dont la source n'est ni dans QUELLEN_C1, ni dans C2_PATCH, ni dans C1_NEU (chemins EXACTS) ;
//   · artDesFalls : `it` pour tout écran, `it.fails` SEULEMENT pour un chemin exact de A_OFFEN ou de C1_OFFEN.
const inconnuesVon = (liste, relF = rel) => [...new Set(liste.filter((a) => !QUELLEN_C1.has(relF(a.von)) && !C2_PATCH.has(relF(a.von)) && !C1_NEU.has(relF(a.von))).map((a) => `${relF(a.von)} → ${relF(a.nach)}`))];
const artDesFalls = (r) => (A_OFFEN.has(r) ? "fails:A" : C1_OFFEN.has(r) ? "fails:C1" : "it");
const LISTE = ecrans(V2).map((f) => ({ f, r: rel(f), aus: reinheitJsx(f, V2).ausgaenge }));
const sorties = LISTE.flatMap((e) => e.aus.map((a) => ({ ...a, ecran: e.r })));
const c1 = sorties.filter((a) => QUELLEN_C1.has(rel(a.von)));

describe("V2 · écrans .jsx sans paie, même transitivement (concept 16.1 · règle dure)", () => {
  it("il y a des écrans à contrôler ; chaque chaîne finit sur un chemin de paie (jamais ouvert)", () => {
    expect(LISTE.length).toBeGreaterThan(40);
    for (const a of sorties) expect(/lohn|woche\.js$|vertretungQuelle|AbwesenheitenView/.test(rel(a.kette.at(-1))), rel(a.kette.at(-1))).toBe(true);
  });
  it("garde : chaque sortie vient du compte 1 connu ou de la liste A, et tombe dans un tuyau connu", () => {
    expect(inconnuesVon(sorties)).toEqual([]);
    expect([...new Set(c1.filter((a) => tuyau(a) === "?").map((a) => `${rel(a.von)} → ${rel(a.nach)} ⇒ ${letzte(a)}`))]).toEqual([]);
    // I135 : C1_OFFEN = exactement les écrans qu'une source C1_NEU atteint (ni plus, ni moins) ; chaque source C1_NEU a encore une sortie
    expect([...new Set(sorties.filter((a) => C1_NEU.has(rel(a.von))).map((a) => a.ecran))].sort()).toEqual([...C1_OFFEN].sort());
    for (const q of C1_NEU.keys()) expect(sorties.some((a) => rel(a.von) === q), q).toBe(true);
  });
});

describe("A · compte 2 : aucune sortie posée par un fichier du compte 2", () => {
  for (const { r, aus } of LISTE) {
    const c2 = () => [...new Set(aus.filter((a) => !QUELLEN_C1.has(rel(a.von))).map((a) => `${rel(a.von)} → ${rel(a.nach)}`))];
    const art = artDesFalls(r);
    if (art === "fails:A") it.fails(`${r} · attend le patch paie-jsx (faulKarte / supabaseKarte, inscription compte 1)`, () => { expect(c2()).toEqual([]); });
    else if (art === "fails:C1") it.fails(`${r} · attend le patch keine-paie-jsx (source C1_NEU, inscription compte 1)`, () => { expect(c2()).toEqual([]); });
    else it(r, () => { expect(c2()).toEqual([]); });
  }
});

describe("B · compte 1 : un cas par tuyau (rouge attendu tant qu'il n'est pas coupé)", () => {
  for (const [nom] of TUYAUX) {
    const n = new Set(c1.filter((a) => tuyau(a) === nom).map((a) => a.ecran)).size;
    (COUPES.has(nom) ? it : it.fails)(`${nom} · entraîne ${n} écran(s) .jsx`, () => {
      expect(c1.filter((a) => tuyau(a) === nom).map((a) => `${rel(a.von)} → ${rel(a.nach)}`)).toEqual([]);
    });
  }
});

describe("I135 · contre-épreuve : aucune garde affaiblie", () => {
  it("chaque it.fails nomme UN chemin exact (A_OFFEN, C1_OFFEN : des fichiers .jsx qui existent) ; C1_NEU : des fichiers qui existent", () => {
    const da = new Set(LISTE.map((e) => e.r));
    for (const r of [...A_OFFEN, ...C1_OFFEN]) { expect(r, r).toMatch(/^modules\/v2\/[\w/.-]+\.(jsx|tsx)$/); expect(da.has(r), r).toBe(true); }
    for (const q of C1_NEU.keys()) expect(statSync(resolve(SRC, q)).isFile(), q).toBe(true);
  });
  it("un NOUVEAU .jsx qui atteint la paie reste ROUGE (cas `it`, garde rouge), même à côté d'une entrée des listes", () => {
    const tmp = mkdtempSync(join(tmpdir(), "i135-"));
    try {
      const v2 = join(tmp, "src/modules/v2");
      // faux chemin de paie (fichier vide créé ici, aucun contenu réel ; reconnu par son NOM, jamais ouvert)
      mkdirSync(join(tmp, "src/lib"), { recursive: true }); writeFileSync(join(tmp, "src/lib/lohnZeugeI135.js"), "");
      mkdirSync(join(v2, "ansicht/pilot"), { recursive: true });
      writeFileSync(join(v2, "ansicht/pilot/V2PilotNeu.jsx"), 'import { x } from "../../../../lib/lohnZeugeI135.js";\nexport const N = () => x;\n');
      const relT = (p) => p.slice(join(tmp, "src").length + 1);
      const aus = reinheitJsx(join(v2, "ansicht/pilot/V2PilotNeu.jsx"), v2).ausgaenge;
      expect(aus.map((a) => relT(a.nach))).toEqual(["lib/lohnZeugeI135.js"]);
      expect(inconnuesVon(aus, relT)).toEqual(["modules/v2/ansicht/pilot/V2PilotNeu.jsx → lib/lohnZeugeI135.js"]);
      expect(artDesFalls("modules/v2/ansicht/pilot/V2PilotNeu.jsx")).toBe("it");
      // un voisin d'une entrée (même nom, autre extension ou autre dossier) n'est pas couvert non plus
      for (const r of ["modules/v2/ansicht/pilot/V2Pilot.tsx", "modules/v2/ansicht/pilot/x/V2Pilot.jsx", "modules/v2/ansicht/zweiter/V2ZweiterNeu.jsx"]) expect(artDesFalls(r), r).toBe("it");
    } finally { rmSync(tmp, { recursive: true, force: true }); }
  });
});
