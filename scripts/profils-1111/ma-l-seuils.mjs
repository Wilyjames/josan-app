#!/usr/bin/env node
// ============================================================
//  PROFILS-1111 · M2.p-ma-l (11.11.2026) — LE JUGE : relevés de ma-l-sonde / ma-l-serveur → fautes PR-ma-l-NN.
//
//    node scripts/profils-1111/ma-l-seuils.mjs --mesures <ma-l-ecrans-*.json> [--serveur <ma-l-serveur-*.json>] [--faute PR-ma-l-03]
//
//  Sortie 1 tant qu'une faute est ROUGE (c'est le banc .rouge des lenteurs mesurées au navigateur) ; 0 = tout vert ; 2 = relevé illisible.
//  Rejouer à chaque train :  ma-l-sonde.mjs --json <relevé>  puis ce script sur le relevé.
//
//  LES SEUILS, ET D'OÙ ILS VIENNENT (aucun n'est une borne de banc existante ; aucun n'est monté) :
//   S1  démarrage → Plan utilisable, médiane : à chaud ≤ 3 000 ms, à froid ≤ 5 000 ms (téléphone, CPU ×4).
//       Ordre du coordinateur du 28.10 (scripts/r355/ma-boot-bank.mjs:5 « MA bedienbar ≤ 3 s warm, ≤ 5 s kalt »).
//   S2  poids statique avant le Plan utilisable, cache vide : ≤ 600 Ko gzip (budget écrit dans ma-boot-bank.mjs:14 :
//       « à 200 Ko/s ce sont 3 s de ligne »).
//   S3  ouvrir un écran depuis le Plan : à chaud ≤ 300 ms, à froid (1re ouverture) ≤ 1 000 ms, médiane.
//       RAIL : au-delà de 100 ms le geste n'est plus « immédiat », au-delà de 1 s l'attention décroche ; 300 ms = le
//       délai au-delà duquel un changement d'onglet se voit comme une attente (3 images à 100 ms).
//   S4  aucune tâche longue > 200 ms après un geste (INP « bon » ≤ 200 ms) ; au démarrage : blocage total (TBT) ≤ 600 ms
//       (Lighthouse mobile : « bon » ≤ 200 ms, « à améliorer » ≤ 600 ms).
//   S5  aucune requête en double exact dans la fenêtre d'un écran ; aucune requête répétée ≥ 3 fois (N+1).
//   S6  une 1re ouverture d'écran ne télécharge pas plus de 150 Ko gzip de code (à 200 Ko/s : 0,75 s de ligne).
//   S7  au repos, le téléphone du Mitarbeiter ne télécharge aucun écran qu'il ne peut pas ouvrir.
//   S8  lectures : pas de requête « toujours vide » sur le chemin d'un écran ; une cascade (requêtes l'une après
//       l'autre) ≤ 2 par écran, ≤ 6 au démarrage.
//   S9  serveur : aucune lecture sans index utilisable sur une table qui grossit avec l'usage ; aucune RPC > 100 ms
//       de base sur le monde du banc (petit : c'est un plancher).
// ============================================================
import fs from "node:fs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
let M, SRV = null;
try { M = JSON.parse(fs.readFileSync(arg("mesures"), "utf8")); if (arg("serveur")) SRV = JSON.parse(fs.readFileSync(arg("serveur"), "utf8")); }
catch (e) { console.error("relevé illisible : " + e.message); process.exit(2); }
const E = M.ecrans || {};
const med = (id, art, f) => (E[id] && E[id][art] && E[id][art][f] ? E[id][art][f].med : null);
const pire = (id, art, f) => (E[id] && E[id][art] && E[id][art][f] ? E[id][art][f].pire : null);
const fichiers = (id, art = "froid") => ((E[id] && E[id][art] && E[id][art].fichiers) || []);
const requetes = (id, art = "froid") => ((E[id] && E[id][art] && E[id][art].requetes) || []);
const GESTES = Object.keys(E).filter((id) => !/^(demarrage|connexion|repos|demarrage-session)$/.test(id));
// Écrans que le Mitarbeiter ne peut pas ouvrir (rôles Dispo / Büro) : leur morceau n'a rien à faire sur son téléphone.
const PAS_MA = /^assets\/(AssistentPanel|DurchfuehrungBoard|KatalogSchirm|DossierSchirm|ImportVorschau|SaatPanel|GeoLauf|AdressenErfassen|VertragsWochenstunden|LagerAbgleich|BueroPersonal|TeamChat|FahrzeugProtokollSheet)-/;

const FAUTES = [];
const faute = (n, titre, rouge, mesure) => FAUTES.push({ n, titre, rouge: !!rouge, mesure });

// PR-ma-l-01 — S2 : poids avant le Plan utilisable (cache vide)
{ const gz = med("demarrage-session", "froid", "stat_gz_kb"); const brut = med("demarrage-session", "froid", "stat_roh_kb");
  faute("PR-ma-l-01", "poids du code avant le Plan utilisable (cache vide) ≤ 600 Ko gzip", gz != null && gz > 600, `${gz} Ko gzip, ${brut} Ko brut, ${med("demarrage-session", "froid", "stat_n")} fichiers ; Plan utilisable à ${med("demarrage-session", "froid", "nutzbar")} ms (pire ${pire("demarrage-session", "froid", "nutzbar")})`); }

// PR-ma-l-02 — S8 : GET vide PUIS part, en série (lecture d'une seule clé)
{ const serie = [];
  for (const id of Object.keys(E)) for (const art of ["froid"]) { const l = requetes(id, art);
    for (const q of l) { const m = /^(\d+)-(\d+) 200 GET app_state \?key=eq\.([^ &]+)(?:&\S*)? 2o/.exec(q); if (!m) continue;
      const apres = l.find((x) => new RegExp("^(\\d+)-\\d+ 200 POST rpc/app_state_eigen_lesen \\[" + m[3].replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\]").test(x) && Number(x.split("-")[0]) >= Number(m[2]));
      if (apres) serie.push(`${id}: ${m[3]}`); } }
  faute("PR-ma-l-02", "lecture d'une clé partagée : la part part AVEC la ligne (pas après sa réponse vide)", serie.length > 0, `${serie.length} lecture(s) en série — ${[...new Set(serie)].slice(0, 8).join(" ; ")}`); }

// PR-ma-l-03 — S7 : préchargement au repos d'écrans que le MA ne peut pas ouvrir
{ const f = fichiers("repos").filter((x) => PAS_MA.test(x)); const tous = fichiers("repos");
  faute("PR-ma-l-03", "au repos, aucun écran Dispo/Büro téléchargé sur le téléphone du Mitarbeiter", f.length > 0, `${f.length} morceaux Dispo/Büro sur ${tous.length} fichiers préchargés, ${med("repos", "froid", "stat_gz_kb")} Ko gzip / ${med("repos", "froid", "stat_roh_kb")} Ko brut en tout — ${f.map((x) => x.replace(/^assets\//, "").replace(/-[\w-]{8}\.js/, "")).slice(0, 12).join(", ")}`); }

// PR-ma-l-04 — S3 + S6 : 1re ouverture d'un écran (temps et code téléchargé)
{ const lents = GESTES.filter((id) => med(id, "froid", "nutzbar") > 1000 || med(id, "froid", "stat_gz_kb") > 150)
    .map((id) => `${id} ${med(id, "froid", "nutzbar")} ms (pire ${pire(id, "froid", "nutzbar")}), ${med(id, "froid", "stat_gz_kb")} Ko gzip / ${med(id, "froid", "stat_roh_kb")} Ko brut [${fichiers(id).filter((x) => /\.js /.test(x)).map((x) => x.replace(/^assets\//, "").replace(/-[\w-]{8}\.js/, "")).slice(0, 3).join(" ; ")}]`);
  faute("PR-ma-l-04", "1re ouverture d'un écran : ≤ 1 000 ms et ≤ 150 Ko gzip de code", lents.length > 0, lents.join(" · ") || "aucun écran au-dessus"); }

// PR-ma-l-05 — droits : la table entière de tous les rôles lue au démarrage du Mitarbeiter
{ const l = requetes("connexion").filter((x) => / GET role_permissions /.test(x)); const o = l.reduce((a, x) => a + Number((/ (\d+)o db/.exec(x) || [0, 0])[1]), 0);
  faute("PR-ma-l-05", "droits au démarrage : seulement les lignes du rôle connecté (1 requête, < 10 Ko)", l.length > 1 || o > 10240, `${l.length} requêtes role_permissions, ${Math.round(o / 1024)} Ko brut (tous les rôles), sur ${med("connexion", "froid", "req_kb")} Ko de lectures à la connexion`); }

// PR-ma-l-06 — S5 : doublons exacts par écran
{ const d = []; for (const id of Object.keys(E)) for (const art of ["froid", "chaud"]) { const z = E[id][art]; if (z && z.req_dup && z.req_dup.med > 0) d.push(`${id} ${art}: ${(z.doublons || []).join(" | ")}`); }
  faute("PR-ma-l-06", "aucune requête en double exact dans la fenêtre d'un écran", d.length > 0, d.join(" · ") || "aucun doublon"); }

// PR-ma-l-07 — S1 + S4 : démarrage à chaud et blocage du fil principal
{ const c = med("demarrage", "chaud", "nutzbar"); const f = med("demarrage-session", "froid", "nutzbar"); const tbt = med("demarrage", "chaud", "tbt"); const lt = med("demarrage", "chaud", "lt_max");
  faute("PR-ma-l-07", "démarrage : chaud ≤ 3 000 ms, froid ≤ 5 000 ms, blocage (TBT) ≤ 600 ms", (c != null && c > 3000) || (f != null && f > 5000) || (tbt != null && tbt > 600),
    `chaud ${c} ms (pire ${pire("demarrage", "chaud", "nutzbar")}), froid avec session ${f} ms (pire ${pire("demarrage-session", "froid", "nutzbar")}) ; à chaud : TBT ${tbt} ms, tâche la plus longue ${lt} ms, ${med("demarrage", "chaud", "lt_n")} tâches longues, script ${med("demarrage", "chaud", "script_ms")} ms, ${med("demarrage", "chaud", "commits")} commits React`); }

// PR-ma-l-08 — S8 : lectures « toujours vides » et cascade
{ const v = med("connexion", "froid", "req_leer"); const k = med("connexion", "froid", "kette"); const vg = GESTES.filter((id) => med(id, "froid", "req_leer") > 0).map((id) => `${id} ${med(id, "froid", "req_leer")}`);
  faute("PR-ma-l-08", "aucune lecture de ligne « toujours vide » (clé partagée, RLS) ; cascade au démarrage ≤ 6", (v != null && v > 0) || (k != null && k > 6), `connexion : ${v} GET app_state vides sur ${med("connexion", "froid", "req_n")} requêtes, cascade de ${k} ; par écran (1re ouverture) : ${vg.join(", ") || "0"}`); }

// PR-ma-l-09 — S4 : tâche longue après un geste
{ const l = GESTES.flatMap((id) => ["froid", "chaud"].filter((a) => med(id, a, "lt_max") > 200).map((a) => `${id} ${a} ${med(id, a, "lt_max")} ms (pire ${pire(id, a, "lt_max")})`));
  faute("PR-ma-l-09", "aucune tâche longue > 200 ms après un geste (médiane)", l.length > 0, l.join(" · ") || "aucune"); }

// PR-ma-l-10 — S3 : à chaud
{ const l = GESTES.filter((id) => med(id, "chaud", "nutzbar") > 300).map((id) => `${id} ${med(id, "chaud", "nutzbar")} ms (pire ${pire(id, "chaud", "nutzbar")}), ${med(id, "chaud", "req_n")} req, ${med(id, "chaud", "commits")} commits`);
  faute("PR-ma-l-10", "réouverture d'un écran (à chaud) ≤ 300 ms", l.length > 0, l.join(" · ") || "aucun écran au-dessus"); }

// PR-ma-l-11… — serveur (S9)
if (SRV) {
  const seq = (SRV.lignes || []).filter((l) => (l.seq || []).length).map((l) => `${l.quoi} → ${l.seq.map((s) => `${s.table} (${s.lignes_table} l., ×${s.fois})`).join(", ")}`);
  faute("PR-ma-l-11", "serveur : aucune lecture sans index utilisable (rejeu enable_seqscan = off)", seq.length > 0, seq.slice(0, 12).join(" · ") || "aucune");
  const lent = (SRV.lignes || []).filter((l) => l.ms_med > 100).map((l) => `${l.quoi} ${l.corps || ""} ${l.ms_med} ms (pire ${l.ms_pire})`);
  faute("PR-ma-l-12", "serveur : aucune lecture > 100 ms de base (monde du banc)", lent.length > 0, lent.join(" · ") || "aucune");
  faute("PR-ma-l-13", "serveur : aucune requête répétée ≥ 3 fois sur un même écran (N+1)", (SRV.repetes_par_ecran || []).length > 0, (SRV.repetes_par_ecran || []).join(" · ") || "aucune");
}

const nur = arg("faute", "");
const liste = FAUTES.filter((f) => !nur || f.n === nur);
console.log(`relevé : ${arg("mesures")} · tête ${M.tete || "?"} · ${M.variante || ""} · ${M.appareil || ""} · ${M.reseau || ""} · ${M.passages || "?"} passages`);
for (const f of liste) console.log(`${f.rouge ? "ROUGE" : "vert "}  ${f.n}  ${f.titre}\n        ${f.mesure}`);
console.log(`\nrequêtes hors 127.0.0.1 : ${M.etranger} (attendu 0)`);
const rouges = liste.filter((f) => f.rouge).length;
console.log(`${rouges} rouge(s) sur ${liste.length}`);
process.exit(rouges > 0 || M.etranger > 0 ? 1 : 0);
