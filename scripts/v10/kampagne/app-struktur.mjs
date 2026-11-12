// ============================================================
//  VT2609 · LAUF 3 · LA STRUCTURE DE TOUTE L'APP, LUE DANS L'APP.
//  (le propriétaire, 08.10.2026 : « dans le test de simulation il doit y avoir toutes
//  les nouvelles fonctions, structure toute l'app et vérifie si tu n'as rien
//  oublié ».)
//
//  POURQUOI. Le registre de couverture (src/diagnose/seiten-abdeckung.json)
//  ne connaît que ce qu'on lui a déclaré : les 469 blocs du document du 05.09
//  et les écrans inscrits au registre P5. Une fonction née d'une clause sans
//  écran inscrit, un composant que personne n'a déclaré, une vue du menu
//  qu'aucune recette ne touche : rien de cela n'y paraît, et un test qui ne
//  regarde que ce registre ne voit pas ce qu'il oublie. Cet outil lit SIX
//  sources indépendantes, chacune dans le fichier qui la porte, et en fait
//  une seule liste :
//    1. les vues du menu par profil (src/lib/roles.js, DISPO_ALLOW ; libellés
//       dans NAVG de src/legacy/App.jsx) ;
//    2. les onglets de l'app Mitarbeiter (les `tab==="…"` d'App.jsx) ;
//    3. les écrans du registre P5 (src/diagnose/schirme-nach-abbildung.json) ;
//    4. les fonctions du registre de couverture (seiten-abdeckung.json) ;
//    5. les composants d'écran (tout .jsx sous src/modules, hors bancs) ;
//    6. les clauses du registre des ordres depuis la 195
//       (docs/ANFORDERUNGEN-WORTLAUT.md), la première après le lauf 1.
//  Les modules des portes du Gate Sweep (src/diagnose/gate-sweep.json) sont
//  comptés à part.
//
//  CE QU'IL NE FAIT PAS. Il ne décide pas si un élément est couvert : il
//  donne seulement un INDICE (`spur`, le nom de l'élément retrouvé dans la
//  couverture ou le registre P5). La couverture se décide dans le Drehbuch :
//  chaque élément y reçoit un geste, ou un motif écrit qui dit pourquoi il
//  ne se joue pas à l'écran (deckung-plan.mjs le vérifie).
//
//  Usage :
//    node scripts/v10/kampagne/app-struktur.mjs [--abdeckung <ref git>]
//  Écrit docs/AUTOPILOT/VT2609/APP-STRUKTUR-LAUF-3.json et imprime le bilan.
//  --abdeckung lit la couverture et le registre P5 dans une autre branche
//  (par exemple origin/w473-abdeckung-100, le lot H de la coordination).
// ============================================================
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, relative, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { REPO_WURZEL } from "../repo-wurzel.mjs";
import { eintragTitel } from "../../wortlaut-registre.mjs";

const REPO = REPO_WURZEL;
const arg = (n, d) => { const i = process.argv.indexOf(n); return i >= 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : d; };
const REF = arg("--abdeckung", "");
const ZIEL = join(REPO, "docs", "AUTOPILOT", "VT2609", "APP-STRUKTUR-LAUF-3.json");
const ERSTE_KLAUSEL = 195;

const lesen = (p) => readFileSync(join(REPO, p), "utf8");
const lesenAus = (p) => (REF
  ? execFileSync("git", ["-C", REPO, "show", `${REF}:${p}`], { maxBuffer: 1 << 28 }).toString()
  : lesen(p));

// 1. Les vues du menu, par profil.
const { DISPO_ALLOW } = await import(pathToFileURL(join(REPO, "src", "lib", "roles.js")).href);
const app = lesen("src/legacy/App.jsx");
const navAnfang = app.indexOf("const NAVG=[");
const navText = navAnfang >= 0 ? app.slice(navAnfang, app.indexOf("\n];", navAnfang) + 3) : "";
const libelle = {};
for (const m of navText.matchAll(/id:"([a-z0-9_]+)"[^{}]*?\bl(?:abel)?:"([^"]+)"/g)) libelle[m[1]] = m[2];
const ansichten = new Map();
for (const [profil, liste] of Object.entries(DISPO_ALLOW)) for (const v of liste) {
  if (!ansichten.has(v)) ansichten.set(v, []);
  ansichten.get(v).push(profil);
}

// 2. Les onglets du Mitarbeiter.
const tabs = [...new Set([...app.matchAll(/\btab==="([a-z_]+)"/g)].map((m) => m[1]))].sort();

// 3. et 4. Le registre P5 et la couverture.
const p5 = JSON.parse(lesenAus("src/diagnose/schirme-nach-abbildung.json"));
const ab = JSON.parse(lesenAus("src/diagnose/seiten-abdeckung.json"));
const spurText = (JSON.stringify(ab.zeilen) + JSON.stringify(p5.schirme)).toLowerCase();
const spur = (...woerter) => woerter.filter(Boolean).some((w) => spurText.includes(String(w).toLowerCase()));

// 5. Les composants d'écran.
const komponenten = [];
const gehen = (d) => {
  for (const f of readdirSync(join(REPO, d))) {
    const p = d + "/" + f;
    if (statSync(join(REPO, p)).isDirectory()) { if (f !== "__tests__") gehen(p); }
    else if (f.endsWith(".jsx")) komponenten.push(p);
  }
};
gehen("src/modules");

// 6. Les clauses depuis la 195.
const reg = lesen("docs/ANFORDERUNGEN-WORTLAUT.md").replace(/\r\n/g, "\n");
const klauseln = [];
// Le motif du registre vit dans scripts/wortlaut-registre.mjs (banc n298 ⑭).
for (const e of eintragTitel(reg)) {
  const nr = e.nummer;
  if (nr < ERSTE_KLAUSEL) continue;
  klauseln.push({ id: `${nr}${e.zusatz}`.replace(" ", ""), nr, titel: e.titel.replace(/\s+/g, " ").trim().slice(0, 220) });
}

// Les modules des portes.
const gs = JSON.parse(lesen("src/diagnose/gate-sweep.json"));
const portesParModule = {};
for (const t of gs.tore || []) portesParModule[t.modul] = (portesParModule[t.modul] || 0) + 1;

const elemente = [
  ...[...ansichten.entries()].map(([v, profile]) => ({ art: "ansicht", id: v, titel: libelle[v] || v, profile, spur: spur(`"${v}"`, libelle[v]) })),
  ...tabs.map((t) => ({ art: "ma-tab", id: t, titel: `Mitarbeiter › ${t}`, profile: ["mitarbeiter"], spur: spur(`tab ${t}`, `onglet ${t}`, `${t}`) })),
  ...p5.schirme.map((s) => ({ art: "schirm-p5", id: s.id, titel: s.titel, profile: s.profile || [], klausel: s.klausel, rezepte: (s.rezepte || []).length, spur: true })),
  ...ab.zeilen.map((z) => ({ art: "funktion", id: z.szenario || z.funktion, titel: z.funktion, profile: [z.profil], ergebnis: z.result, spur: true })),
  ...komponenten.map((k) => { const name = k.split("/").pop().replace(".jsx", ""); return { art: "komponente", id: k, titel: name, modul: k.split("/")[2], spur: spur(name, k) }; }),
  ...klauseln.map((k) => ({ art: "klausel", id: k.id, titel: k.titel, spur: spur(`(${k.nr}`, ` ${k.nr} `, `${k.nr},`) })),
];

const zaehlen = (art) => { const l = elemente.filter((e) => e.art === art); return { gesamt: l.length, ohneSpur: l.filter((e) => !e.spur).length }; };
const out = {
  _: "La structure de toute l'app, lue dans l'app (scripts/v10/kampagne/app-struktur.mjs). Chaque élément reçoit dans le Drehbuch du lauf 3 un geste, ou un motif écrit ; `spur` n'est qu'un indice.",
  quellen: { abdeckung: REF || "socle", abdeckungErzeugt: ab.erzeugtAm, p5Erzeugt: p5.erzeugtAm, gateSweepErzeugt: gs.erzeugtAm, ersteKlausel: ERSTE_KLAUSEL },
  summe: {
    ansicht: zaehlen("ansicht"), maTab: zaehlen("ma-tab"), schirmP5: zaehlen("schirm-p5"), funktion: zaehlen("funktion"),
    komponente: zaehlen("komponente"), klausel: zaehlen("klausel"),
    funktionErgebnis: ab.summe, portes: (gs.tore || []).length, portesParModule,
  },
  elemente,
};
writeFileSync(ZIEL, JSON.stringify(out, null, 1) + "\n");
console.log(`APP-STRUKTUR : ${elemente.length} éléments → ${relative(REPO, ZIEL).split(sep).join("/")}`);
for (const [k, v] of Object.entries(out.summe)) if (v && v.gesamt !== undefined) console.log(`  ${k.padEnd(11)} ${String(v.gesamt).padStart(4)}   sans indice dans la couverture : ${v.ohneSpur}`);
console.log(`  portes      ${String(out.summe.portes).padStart(4)}   dans ${Object.keys(portesParModule).length} modules`);
