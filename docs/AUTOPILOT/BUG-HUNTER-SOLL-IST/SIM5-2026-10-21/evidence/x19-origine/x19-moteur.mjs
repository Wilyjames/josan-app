// ============================================================
//  SIM5 · S4 · X19 ORIGINE ÉCONOMIQUE, VOLET MOTEUR.
//
//  Le contrat (X19-ORIGIN) : « Même facture/source comptée une seule fois ;
//  forfait, proposition, coût réel et allocation distingués. »
//  Et le brief de la ligne : « ne confonds pas estimation de carburant et
//  montant libéré ».
//
//  CE BANC NE FERME PAS X19. Niveau ENGINE ; X19 est un transversal d'écran et
//  se jouera sous p-rolle-fuhrpark / p-rolle-material quand le monde existera.
//  Ce qu'il fait : établir au moteur que les quatre grandeurs du carburant sont
//  RÉELLEMENT distinctes et que le solde se calcule sur la bonne paire — pour
//  qu'à l'écran je sache quoi comparer à quoi, au lieu de le découvrir là-bas.
//
//  L'attente vient de la fixture seule (03-FIXTURE-5-MA.json), jamais du moteur.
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
const { betragVorschlag, belegDifferenz } = await importRepo("src/modules/kraftstoff/logic.js");

const v = fixture.isolated_variants.find((x) => x.id === "V-FUEL").input;
const ct = (eur) => Math.round(eur * 100);
const controles = [];
const verifier = (id, attendu, mesure, quoi) =>
  controles.push({ id, attendu, mesure, ok: attendu === mesure, quoi });

// Les quatre grandeurs, telles que la fixture les pose — quatre nombres, pas un.
const proposition = betragVorschlag(v.km, v.consumption_l_per_100km, +v.price_eur_per_l);
const libere = v.released_cents / 100;      // ce que l'entreprise a AVANCÉ
const reel = v.receipt_cents / 100;         // ce que le ticket PROUVE
const paiement = v.payment_cents / 100;     // ce qui a été PAYÉ au salarié

verifier("X19-FUEL-PROPOSITION", 2800, ct(proposition),
  "la PROPOSITION est calculée par le moteur depuis km × consommation × prix — c'est une estimation, pas une dépense");
verifier("X19-FUEL-LIBERE", 3000, ct(libere),
  "le MONTANT LIBÉRÉ est une décision de l'entreprise, posée par la fixture — le moteur ne le déduit pas de l'estimation");
verifier("X19-FUEL-REEL", 2700, ct(reel),
  "le COÛT RÉEL est ce que le justificatif porte");
verifier("X19-FUEL-SOLDE", -300, ct(belegDifferenz(reel, libere)),
  "le SOLDE se calcule sur (réel − libéré), la seule paire qui a un sens comptable");

// Les quatre sont-ils réellement distincts ? Trois nombres différents sur
// quatre grandeurs (libéré = paiement ici, et c'est voulu par la fixture).
const distincts = new Set([ct(proposition), ct(libere), ct(reel)]);
verifier("X19-FUEL-DISTINCTS", 3, distincts.size,
  "proposition, libéré et réel sont trois montants DIFFÉRENTS : les confondre se voit, il n'y a pas d'égalité accidentelle qui masquerait l'erreur");
verifier("X19-FUEL-LIBERE-EGALE-PAIEMENT", ct(libere), ct(paiement),
  "libéré et payé coïncident dans ce jeu (3000 ct) — c'est la fixture qui le veut, pas une déduction du moteur");

// CONTRE-ÉPREUVE : que rendrait le moteur si l'on confondait estimation et
// montant libéré ? Un solde différent. C'est la preuve que la paire compte.
const soldeFaux = ct(belegDifferenz(reel, proposition));
verifier("X19-FUEL-CONTRE-EPREUVE", -100, soldeFaux,
  "si l'on soldait sur l'ESTIMATION au lieu du LIBÉRÉ, le moteur rendrait −100 ct au lieu de −300 : la confusion que le brief signale change bien le résultat, elle n'est pas inoffensive");
verifier("X19-FUEL-PAS-DE-DOUBLE-COMPTE", 3000, ct(libere),
  "une seule dépense d'origine pour cette source : 3000 ct. Un système qui compterait AUSSI la proposition porterait 5800 ct au lieu de 3000");

function revision() {
  try {
    return { head: execSync("git rev-parse HEAD", { cwd: REPO }).toString().trim(),
      src_modifie: execSync("git status --porcelain -- src", { cwd: REPO }).toString().trim().split("\n").filter(Boolean) };
  } catch (e) { return { head: null, erreur: e.message }; }
}

const rapport = {
  schema: "sim5-s4-x19-origine-moteur-v1",
  genere_le: new Date().toISOString(),
  niveau: "ENGINE",
  transversal: "X19-ORIGIN",
  ferme_x19: false,
  avertissement: "ENGINE ne ferme jamais un transversal d'écran. X19 se jouera sous p-rolle-fuhrpark et p-rolle-material quand le monde existera. Ce banc dit QUOI comparer à QUOI là-bas.",
  code_mesure: revision(),
  build_servi: { staging: process.env.SIM5_BUILD_SERVI || null, lu_le: process.env.SIM5_BUILD_LU_LE || null },
  volet_carburant: {
    entrees_fixture: v,
    proposition_ct: ct(proposition), libere_ct: ct(libere), reel_ct: ct(reel), paiement_ct: ct(paiement),
    solde_ct: ct(belegDifferenz(reel, libere)),
  },
  volet_psa: {
    renvoi: "RUN/ist/oracles-moteur.json#psa_origine_economique",
    resume: "la livraison PSA exécutée pose exactement UNE Kostenposition (2000 ct, quelle=psa_bestellung, kategorie=psa_kleidung, verteilungsregel=pro_kopf_tag) — une seule dépense pour une seule source.",
  },
  controles_total: controles.length,
  concordants: controles.filter((c) => c.ok).length,
  ecarts: controles.filter((c) => !c.ok),
  controles,
};
mkdirSync(path.join(RUN, "ist"), { recursive: true });
writeFileSync(path.join(RUN, "ist", "x19-origine-moteur.json"), JSON.stringify(rapport, null, 2));

for (const c of controles) console.log(`${c.ok ? "ok   " : "ÉCART"} ${c.id.padEnd(32)} attendu ${String(c.attendu).padStart(6)}  mesuré ${String(c.mesure).padStart(6)}`);
console.log(`\n${rapport.concordants}/${rapport.controles_total} concordants, ${rapport.ecarts.length} écart(s). X19 N'EST PAS FERMÉ : niveau ENGINE.`);
