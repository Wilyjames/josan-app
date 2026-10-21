// ============================================================
//  SIM5 · S4 · LA CONSERVATION DU STOCK, MESURÉE AU MOTEUR — ÉTAT DE RÉFÉRENCE
//  AVANT LA BASCULE DU LOT « Lager et unités » (clause 555).
//
//  POURQUOI CE BANC EXISTE. Les consignes (§0 ter) annoncent un lot qui touche
//  le chapitre 14 et nomme ce qui NE DOIT PAS bouger : les mouvements,
//  `artikelStand`, `imLager`, les Rückgaben, les retours partiels, et la
//  conservation du stock. Elles ajoutent l'avertissement qui compte : si une
//  saisie se calait sur le MAUVAIS article, « la conservation du stock
//  casserait sans que rien ne le dise — et cela ne ressemblera pas à un
//  message d'erreur ». Un défaut muet ne se voit qu'en comparant à un état
//  mesuré AVANT. C'est cet état-là que ce banc fige.
//
//  CE QU'IL MESURE EN PLUS DES TROIS ORACLES. Les oracles MATERIAL-STOCK-*
//  ne lisent que `imLager` (3, 5, 10). La fixture, elle, pose aussi les
//  quantités DEHORS (7, 5, 0), la répartition par chantier, l'égalité de
//  conservation et la règle « un retour répété ne crée pas de stock ».
//  Rien de tout cela n'était mesuré.
//
//  NIVEAU : ENGINE. Ne ferme aucune étape d'écran.
//  L'attente vient de la fixture (03-FIXTURE-5-MA.json), jamais du moteur.
// ============================================================
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execSync } from "node:child_process";

const ICI = path.dirname(fileURLToPath(import.meta.url));
const RUN = path.join(ICI, "..", "..");
const REPO = path.join(RUN, "..", "..", "..", "..");
// 21.10 soir (poste Windows) : import() exige file://, path.join seul rend
// "C:\..." refuse par l'ESM loader.
const importRepo = (rel) => import(pathToFileURL(path.join(REPO, rel)).href);
const fixture = JSON.parse(readFileSync(path.join(RUN, "paket", "03-FIXTURE-5-MA.json"), "utf8"));
const { artikelStand } = await importRepo("src/modules/material/logic.js");

const m = fixture.material;
const emp = Object.fromEntries(fixture.employees.map((e) => [e.id, e]));
const ART = { id: m.durable_article, bestand: m.opening_stock };
const sortie = (maId, menge) => ({ artikelId: m.durable_article, typ: "ausgabe", menge, baustelle: emp[maId].site });
const retour = (maId, menge) => ({ artikelId: m.durable_article, typ: "rueckgabe", menge, baustelle: emp[maId].site });

const controles = [];
function verifier(id, attendu, mesure, chemin) {
  const ok = JSON.stringify(attendu) === JSON.stringify(mesure);
  controles.push({ id, attendu, mesure, ok, chemin });
}

// Répartition attendue par chantier, dérivée de la fixture seule.
const dehorsParSite = (restes) => {
  const o = {};
  for (const [ma, n] of Object.entries(restes)) if (n > 0) o[emp[ma].site] = (o[emp[ma].site] || 0) + n;
  return o;
};

// ---- 1) Après les cinq sorties : 3 au Lager, 7 dehors, somme 10 ----
const issues = Object.entries(m.issues).map(([ma, n]) => sortie(ma, n));
const s1 = artikelStand(ART, issues, {});
verifier("CONS-1-LAGER", m.after_all_issues.stock, s1.imLager, "artikelStand(5 ausgabe).imLager");
verifier("CONS-1-DEHORS", m.after_all_issues.outside, s1.draussen, "artikelStand(5 ausgabe).draussen");
verifier("CONS-1-SOMME", m.opening_stock, Math.round((s1.imLager + s1.draussen + s1.defekt) * 100) / 100,
  "imLager + draussen + defekt = stock initial");
verifier("CONS-1-PAR-SITE", dehorsParSite(m.issues), s1.jeBaustelle, "artikelStand(5 ausgabe).jeBaustelle");

// ---- 2) Après le retour partiel de 2 par M01 : 5 au Lager, 5 dehors ----
const partiel = [...issues, retour("M01", 2)];
const s2 = artikelStand(ART, partiel, {});
verifier("CONS-2-LAGER", m.after_M01_partial_return_2.stock, s2.imLager, "artikelStand(+rueckgabe 2 de M01).imLager");
verifier("CONS-2-DEHORS", m.after_M01_partial_return_2.outside, s2.draussen, "artikelStand(+rueckgabe 2 de M01).draussen");
verifier("CONS-2-SOMME", m.opening_stock, Math.round((s2.imLager + s2.draussen + s2.defekt) * 100) / 100,
  "imLager + draussen + defekt = stock initial");
const restes2 = { ...m.issues, M01: m.issues.M01 - 2 };
verifier("CONS-2-PAR-SITE", dehorsParSite(restes2), s2.jeBaustelle, "artikelStand(...).jeBaustelle après retour partiel");

// ---- 3) Après tous les retours : 10 au Lager, 0 dehors ----
const tousRetours = Object.entries(m.issues).flatMap(([ma, n]) => {
  const reste = n - (ma === "M01" ? 2 : 0);
  return reste > 0 ? [retour(ma, reste)] : [];
});
const complet = [...partiel, ...tousRetours];
const s3 = artikelStand(ART, complet, {});
verifier("CONS-3-LAGER", m.after_all_returns.stock, s3.imLager, "artikelStand(tous retours).imLager");
verifier("CONS-3-DEHORS", m.after_all_returns.outside, s3.draussen, "artikelStand(tous retours).draussen");
verifier("CONS-3-SOMME", m.opening_stock, Math.round((s3.imLager + s3.draussen + s3.defekt) * 100) / 100,
  "imLager + draussen + defekt = stock initial");

// ---- 4) « Un retour répété ne crée pas de stock » (règle écrite de la fixture) ----
// On rejoue TOUS les retours une seconde fois : le patrimoine ne doit pas monter.
const doublon = [...complet, retour("M01", 2), ...tousRetours];
const s4 = artikelStand(ART, doublon, {});
verifier("CONS-4-RETOUR-REPETE-LAGER", m.opening_stock, s4.imLager,
  "artikelStand(tous les retours joués DEUX fois).imLager — ne doit pas dépasser le stock initial");
verifier("CONS-4-RETOUR-REPETE-DEHORS", 0, s4.draussen,
  "artikelStand(retours doublés).draussen — un retour de trop ne crée pas du « dehors » négatif ni positif");
verifier("CONS-4-RETOUR-REPETE-SOMME", m.opening_stock,
  Math.round((s4.imLager + s4.draussen + s4.defekt) * 100) / 100, "conservation tenue malgré le doublon");

// ---- 5) La perte documentée sort du patrimoine, le dégât va au défectueux ----
const avecVerlust = [...issues, { artikelId: m.durable_article, typ: "verlust", menge: 1, baustelle: emp.M01.site }];
const s5 = artikelStand(ART, avecVerlust, {});
verifier("CONS-5-VERLUST-DEHORS", m.after_all_issues.outside - 1, s5.draussen,
  "une perte documentée solde ce qui est dehors (l'homme n'en est plus comptable)");
const avecSchaden = [...issues, { artikelId: m.durable_article, typ: "schaden", menge: 1, baustelle: emp.M01.site, zustand: "defekt" }];
const s6 = artikelStand(ART, avecSchaden, {});
verifier("CONS-5-SCHADEN-DEFEKT", 1, s6.defekt, "un dégât nommé entre au compteur défectueux");

function revision() {
  try {
    return { head: execSync("git rev-parse HEAD", { cwd: REPO }).toString().trim(),
      src_modifie: execSync("git status --porcelain -- src", { cwd: REPO }).toString().trim().split("\n").filter(Boolean) };
  } catch (e) { return { head: null, erreur: e.message }; }
}

const rapport = {
  schema: "sim5-s4-conservation-stock-v1",
  genere_le: new Date().toISOString(),
  niveau: "ENGINE",
  raison: "État de référence AVANT la bascule du lot « Lager et unités » (clause 555), qui touche le chapitre 14 et les oracles de matériel. Les consignes nomment la conservation du stock parmi ce qui NE DOIT PAS bouger, et préviennent qu'un mauvais rattachement d'article la casserait « sans que rien ne le dise ». Un défaut muet ne se voit qu'en comparant à un état mesuré avant.",
  avertissement: "ENGINE ne ferme aucune étape d'écran. L'attente vient de 03-FIXTURE-5-MA.json, jamais du moteur.",
  code_mesure: revision(),
  build_servi: { staging: process.env.SIM5_BUILD_SERVI || null, lu_le: process.env.SIM5_BUILD_LU_LE || null },
  controles_total: controles.length,
  concordants: controles.filter((c) => c.ok).length,
  ecarts: controles.filter((c) => !c.ok),
  controles,
};
mkdirSync(path.join(RUN, "ist"), { recursive: true });
writeFileSync(path.join(RUN, "ist", "conservation-materiel.json"), JSON.stringify(rapport, null, 2));

for (const c of controles) console.log(`${c.ok ? "ok   " : "ÉCART"} ${c.id.padEnd(28)} attendu ${JSON.stringify(c.attendu)}  mesuré ${JSON.stringify(c.mesure)}`);
console.log(`\n${rapport.concordants}/${rapport.controles_total} concordants, ${rapport.ecarts.length} écart(s).`);
