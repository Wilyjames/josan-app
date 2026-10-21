// ============================================================
//  SIM5 · S4 · LA BASCULE DU LOT 554 ÉPARGNE-T-ELLE VRAIMENT NOTRE FIXTURE ?
//
//  Les consignes (§0 ter, point 2) écrivent : « Nos cinq salariés jouent
//  150 SA, 100 SI, 250 BE, 300 SAS et 400 ATWS B — PAS 200 — donc l'effet
//  devrait nous épargner ; VÉRIFIE-LE PLUTÔT QUE DE LE SUPPOSER. »
//
//  Ce banc fait cette vérification, au moteur, sur le code que l'écran sert.
//  Niveau ENGINE. Il ne ferme aucune étape d'écran.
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
const { normFunktion } = await importRepo("src/lib/funktionen.js");
const { normFin } = await importRepo("src/lib/geld.js");

const codes = [...new Set(fixture.employees.flatMap((e) => [e.function, ...(e.functions || [])]))].filter(Boolean);
const sigles = codes.map((c) => ({ code: c, normalise: normFunktion(c), change: normFunktion(c) !== c }));
const temoins = ["200 ARB", "200", "200 HELFER"].map((c) => ({ code: c, normalise: normFunktion(c) }));

// L'effet réel de normFin sur un Kostenmodell qui porterait nos codes.
const km = codes.map((c) => ({ funktion: c, betrag: 10, einheit: "tag" }));
const apres = normFin({ kostenmodell: km }).kostenmodell.map((x) => x.funktion);
const kmChange = JSON.stringify(codes) !== JSON.stringify(apres);

// La fixture porte-t-elle seulement un Kostenmodell / une Pauschale ?
const brut = JSON.stringify(fixture);
const porteKostenmodell = /kostenmodell|pauschale|forfait/i.test(brut);

const porteurs = fixture.employees
  .map((e) => ({ id: e.id, nom: e.name, fonction_active: e.function,
    qualifications_renommees: [e.function, ...(e.functions || [])].filter((c) => c && normFunktion(c) !== c) }))
  .filter((x) => x.qualifications_renommees.length);

function revision() {
  try {
    return { head: execSync("git rev-parse HEAD", { cwd: REPO }).toString().trim(),
      src_modifie: execSync("git status --porcelain -- src", { cwd: REPO }).toString().trim().split("\n").filter(Boolean) };
  } catch (e) { return { head: null, erreur: e.message }; }
}

const rapport = {
  schema: "sim5-s4-bascule554-sigles-v1",
  genere_le: new Date().toISOString(),
  niveau: "ENGINE",
  question: "Les consignes §0 ter point 2 affirment que la fixture est épargnée par la clause 553/554 « parce que nos salariés ne jouent pas 200 », et demandent de le vérifier.",
  reponse_courte: "La RAISON donnée est fausse : deux de nos cinq codes sont eux aussi renommés par normFunktion. La CONCLUSION tient tout de même pour les oracles de rentabilité, mais pour une autre raison : la fixture ne porte aucun Kostenmodell ni aucune Pauschale, donc il n'y a rien à ré-appliquer.",
  code_mesure: revision(),
  build_servi: { staging: process.env.SIM5_BUILD_SERVI || null, lu_le: process.env.SIM5_BUILD_LU_LE || null },
  sigles_de_la_fixture: sigles,
  sigles_renommes: sigles.filter((s) => s.change).map((s) => `${s.code} → ${s.normalise}`),
  temoins_du_sigle_200: temoins,
  kostenmodell_portant_nos_codes_change: kmChange,
  kostenmodell_avant: codes,
  kostenmodell_apres: apres,
  fixture_porte_un_kostenmodell: porteKostenmodell,
  salaries_portant_un_sigle_renomme: porteurs,
  portee: "Mesure ENGINE sur normFunktion et normFin. Elle ne dit PAS ce que l'écran affiche : la Sollbesetzung (chapitre 6) et le Gewinn je Baustelle (chapitre 25) se relisent à l'écran, et src/lib/sollBesetzung.js a lui aussi changé dans cette bascule.",
};
mkdirSync(path.join(RUN, "ist"), { recursive: true });
writeFileSync(path.join(RUN, "ist", "bascule-554-sigles.json"), JSON.stringify(rapport, null, 2));

console.log("Sigles de la fixture :");
for (const s of sigles) console.log(`  ${s.change ? "RENOMMÉ " : "inchangé"} ${JSON.stringify(s.code)} -> ${JSON.stringify(s.normalise)}`);
console.log(`\nKostenmodell portant nos codes modifié par normFin : ${kmChange ? "OUI" : "non"}`);
console.log(`La fixture porte-t-elle un Kostenmodell / une Pauschale : ${porteKostenmodell ? "OUI" : "NON"}`);
console.log(`\nSalariés portant un sigle renommé : ${porteurs.map((p) => p.id + " (" + p.qualifications_renommees.join(", ") + ")").join(" ; ")}`);
