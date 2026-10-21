// ============================================================
//  SIM5 · S4 · X04 CLOSED MONTH, VOLET MOTEUR.
//
//  Le contrat (X04-CLOSED-MONTH) : « Acte interdit sur mois fermé refusé ;
//  Nachtrag/réouverture uniquement par voie autorisée, motif et version. »
//
//  CE BANC NE FERME PAS X04. Niveau ENGINE. Il établit que la garde de mois
//  (`monatsWache`, devant psaBestellungLiefern) suit réellement l'état du mois,
//  et il le fait sur le mois que la fixture désigne pour la variante HIST-CLOSE
//  — 2026-09, un mois DÉJÀ TERMINÉ — et non sur 2026-11, qui n'est clôturable
//  qu'à partir du 30.11 et qui ne se confond jamais avec la semaine FIN.
//
//  Aucune horloge n'est falsifiée : on ne change pas la date, on pose l'état du
//  mois dans le magasin, ce qui est exactement ce qu'une clôture fait.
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
const { verwaltungRepository, VERWALTUNG_KEY } = await importRepo("src/modules/verwaltung/repository.js");
const { ABSCHLUSS_KEY } = await importRepo("src/modules/abschluss/repository.js");
const { sGet, sSet } = await importRepo("src/lib/storage.js");

const MOIS_HIST = fixture.timeline_flags?.historical_closure_variant_month
  || JSON.parse(readFileSync(path.join(RUN, "paket", "03-FIXTURE-5-MA.json"), "utf8")).historical_closure_variant_month
  || "2026-09";
const p = fixture.psa;
const controles = [];
const verifier = (id, attendu, mesure, quoi) =>
  controles.push({ id, attendu, mesure, ok: attendu === mesure, quoi });

async function semer(datum) {
  await sSet(VERWALTUNG_KEY, {
    psaArtikel: [{ id: "art-x04", name: p.article, bestand: p.opening_stock }],
    psaBestellungen: [{ id: "best-x04", artikelId: "art-x04", artikelName: p.article,
      menge: p.ordered_quantity, betrag: p.delivery_cost_cents / 100,
      datum, status: "offen", geliefertAm: null, kostenId: null }],
    kostenPositionen: [],
  });
}
async function moisEtat(monat, statut) {
  const S = (await sGet(ABSCHLUSS_KEY, {})) || {};
  if (statut === null) { const c = { ...S }; delete c[monat]; await sSet(ABSCHLUSS_KEY, c); return; }
  await sSet(ABSCHLUSS_KEY, { ...S, [monat]: { monat, status: statut } });
}
async function tenterLivraison() {
  try { await verwaltungRepository.psaBestellungLiefern("best-x04"); return { refuse: false, message: null }; }
  catch (e) { return { refuse: true, message: e.message }; }
}

const dateHist = `${MOIS_HIST}-15`;

// 1) Mois HIST ouvert : l'acte passe. C'est le témoin — sans lui, un refus ne
//    prouverait rien (il pourrait venir d'autre chose que de la clôture).
await moisEtat(MOIS_HIST, null);
await semer(dateHist);
const ouvert = await tenterLivraison();
verifier("X04-HIST-OUVERT-PASSE", false, ouvert.refuse,
  `sur le mois ${MOIS_HIST} NON clôturé, la livraison PSA passe — témoin indispensable`);

// 2) Mois HIST fermé : l'acte interdit est refusé, et le refus se NOMME.
await moisEtat(MOIS_HIST, "geschlossen");
await semer(dateHist);
const ferme = await tenterLivraison();
verifier("X04-HIST-FERME-REFUSE", true, ferme.refuse,
  `sur le mois ${MOIS_HIST} CLÔTURÉ, la livraison PSA est refusée`);
verifier("X04-HIST-REFUS-NOMME", true,
  !!(ferme.message && ferme.message.includes(MOIS_HIST) && /geschlossen/i.test(ferme.message)),
  "le refus nomme le mois et sa cause, il ne tombe pas en silence");

// 3) L'acte n'a RIEN écrit malgré le refus : ni stock, ni coût.
const apres = await sGet(VERWALTUNG_KEY, null);
verifier("X04-REFUS-SANS-EFFET-STOCK", p.opening_stock, +apres.psaArtikel[0].bestand,
  "le refus ne laisse aucun effet de bord sur le stock");
verifier("X04-REFUS-SANS-EFFET-COUT", 0, apres.kostenPositionen.length,
  "le refus ne pose aucune Kostenposition — un mois clos n'en reçoit plus");
verifier("X04-REFUS-SANS-EFFET-STATUT", "offen", apres.psaBestellungen[0].status,
  "la commande reste « offen » : elle n'est pas passée à moitié");

// 4) Réouverture : la garde suit l'état, l'acte redevient possible.
await moisEtat(MOIS_HIST, "offen");
await semer(dateHist);
const rouvert = await tenterLivraison();
verifier("X04-REOUVERT-PASSE", false, rouvert.refuse,
  `le mois ${MOIS_HIST} rouvert, l'acte redevient possible : la garde suit l'état du mois, elle ne mémorise pas un refus`);

// 5) Un AUTRE mois fermé ne bloque pas celui-ci : la garde vise le bon mois.
await moisEtat(MOIS_HIST, null);
await moisEtat("2026-08", "geschlossen");
await semer(dateHist);
const autreMois = await tenterLivraison();
verifier("X04-GARDE-VISE-LE-BON-MOIS", false, autreMois.refuse,
  "2026-08 clôturé ne bloque pas un acte daté de " + MOIS_HIST + " : la garde ne refuse pas trop large");

function revision() {
  try {
    return { head: execSync("git rev-parse HEAD", { cwd: REPO }).toString().trim(),
      src_modifie: execSync("git status --porcelain -- src", { cwd: REPO }).toString().trim().split("\n").filter(Boolean) };
  } catch (e) { return { head: null, erreur: e.message }; }
}

const rapport = {
  schema: "sim5-s4-x04-mois-ferme-moteur-v1",
  genere_le: new Date().toISOString(),
  niveau: "ENGINE",
  transversal: "X04-CLOSED-MONTH",
  ferme_x04: false,
  mois_mesure: MOIS_HIST,
  pourquoi_ce_mois: "La fixture désigne 2026-09 comme historical_closure_variant_month : la variante HIST-CLOSE se joue sur un mois DÉJÀ TERMINÉ. Le mois 2026-11 n'est clôturable qu'à partir du 30.11 et ne se confond jamais avec la semaine FIN (02-06.11) ; ses montants ne se mélangent pas à ceux de HIST-CLOSE.",
  aucune_horloge_falsifiee: "La date n'est jamais changée. L'état du mois est posé dans le magasin (state:monatsabschluss), ce qui est exactement ce qu'une clôture fait.",
  avertissement: "ENGINE ne ferme jamais un transversal d'écran. X04 devra être rejoué à l'écran : le refus doit s'y VOIR, et la réouverture comme le Nachtrag doivent passer par la voie autorisée, avec motif et version — ce banc ne mesure ni le motif, ni la version, ni le droit du rôle qui rouvre.",
  code_mesure: revision(),
  build_servi: { staging: process.env.SIM5_BUILD_SERVI || null, lu_le: process.env.SIM5_BUILD_LU_LE || null },
  controles_total: controles.length,
  concordants: controles.filter((c) => c.ok).length,
  ecarts: controles.filter((c) => !c.ok),
  controles,
  refus_lu: ferme.message || null,
};
mkdirSync(path.join(RUN, "ist"), { recursive: true });
writeFileSync(path.join(RUN, "ist", "x04-mois-ferme-moteur.json"), JSON.stringify(rapport, null, 2));

for (const c of controles) console.log(`${c.ok ? "ok   " : "ÉCART"} ${c.id.padEnd(30)} attendu ${String(c.attendu).padStart(7)}  mesuré ${String(c.mesure).padStart(7)}`);
console.log(`\nrefus lu : ${ferme.message}`);
console.log(`\n${rapport.concordants}/${rapport.controles_total} concordants, ${rapport.ecarts.length} écart(s). X04 N'EST PAS FERMÉ : niveau ENGINE.`);
