#!/usr/bin/env node
// ============================================================
//  LAUF 4 · LOT M4 · MES QUATRE SUSPECTS, JUGÉS PAR LA MÉTHODE DE D2,
//  SUR LA BRANCHE QUI PORTE LES DEUX RELEVÉS
//
//  POURQUOI CET OUTIL EXISTE — ET IL NAÎT D'UN REFUS, PAS D'UN ACCORD.
//  J'ai fait tourner `outils/D2/eveil-ou-defaut.mjs` ailleurs que chez son
//  auteur, comme la règle l'exige. Sur MES quatre suspects, il a rendu
//  quatre fois « SANS BASCULE » et `EXIT=1`. Il a eu raison de REFUSER :
//  depuis ma branche, la bascule n'existe pas.
//
//  CE QUE LE REFUS A RÉVÉLÉ, ET QUI EST UN DÉFAUT D'INSTRUMENT, PAS DE SON
//  AUTEUR : `git log -- <chemin>` SANS RÉVISION NOMMÉE ne lit que l'ancêtrie
//  du HEAD courant. Le même geste, le même fichier de preuves, la même
//  commande :
//      origin/l4c-m4-b  10 versions   IDEMPOTENCE : PASS
//      origin/l4c-d2    11 versions   IDEMPOTENCE : PASS → FAIL
//      origin/l4c-k2    11 versions   IDEMPOTENCE : PASS → FAIL
//  Le relevé B — celui de K2 — EST dans le dépôt : c'est la tête de
//  `l4c-k2` et de `l4c-d2`. Il n'est simplement pas dans MON ancêtrie.
//  Donc « SANS BASCULE sur 10 relevés » est vrai et trompeur à la fois :
//  il ne dit pas DE QUELLE POPULATION il parle.
//  C'EST LA RÈGLE DE K12 DÉPLACÉE D'UN CRAN : un numéro de ligne sans sa
//  tête n'est pas une citation ; UN `git log` SANS SA RÉVISION N'EST PAS UN
//  HISTORIQUE. Remède chez elle, trois mots : imprimer la tête parcourue.
//
//  CE QUE CET OUTIL FAIT, ET CE QU'IL NE FAIT PAS. Il ne réécrit pas sa
//  méthode : il EMPRUNTE son `corpsDePorte` — le corps par le NOM, pas par
//  le numéro de ligne, avec son appariement des parenthèses du paramétrage
//  (le piège qu'elle a payé et publié). Il refuse de conclure dans les mêmes
//  cas qu'elle. Il ne juge QUE mes quatre suspects : il ne recense rien.
//
//  ET IL NE GARDE PAS DE COPIE DE SON OUTIL. Une copie locale serait périmée
//  le jour où elle la corrige — la leçon est de CET : un outil qui existe en
//  deux copies ne se corrige pas, il se contredit. Donc on lit son fichier
//  par `git show`, on vérifie son EMPREINTE DE BLOB contre celle déclarée
//  ici, et ON REFUSE (`EXIT=1`) si elle a dérivé, en disant d'aller relire
//  le sien plutôt que de croire le mien.
//
//  USAGE   node outils/M4/eveils-sur-la-bonne-branche.mjs [--rev origin/l4c-d2]
//  SORTIES ÉVEIL · PORTE BOUGÉE · INDÉTERMINÉ · SANS BASCULE (les siennes)
//  EXIT    0 si les quatre sont tranchés sans surprise ; 1 dès qu'un seul
//          cas devient INDÉTERMINÉ, PORTE BOUGÉE, ou que l'outil de D2 a
//          dérivé. Un instrument refuse.
// ============================================================
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const RACINE = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
const git = (...a) => execFileSync("git", a, { encoding: "utf8", cwd: RACINE, maxBuffer: 1 << 28 });
const gitMuet = (...a) => { try { return git(...a); } catch { return null; } };
const empreinte = (s) => createHash("sha256").update(String(s).replace(/\r\n/g, "\n")).digest("hex").slice(0, 12);
const arg = (n, d = null) => { const i = process.argv.indexOf(`--${n}`); return i > -1 && process.argv[i + 1] ? process.argv[i + 1] : d; };

// ── L'OUTIL EMPRUNTÉ, DÉCLARÉ PAR SON BLOB ───────────────────
// Pas un numéro de version, pas une date : l'empreinte que git calcule
// lui-même sur le contenu. Si elle bouge, mon résultat ne vaut plus rien et
// je le dis au lieu de le publier.
const EMPRUNT = {
  rev: "origin/l4c-d2",
  chemin: "docs/AUTOPILOT/VT2609/LAUF-4/outils/D2/eveil-ou-defaut.mjs",
  blob: "dceb35b45e842cbe1231f3555f2fbfbc3b7f7542",   // 15.10, 3e lecture : + le discriminateur de fleche (mon faux positif, rendu)
  quoi: "corpsDePorte(src, nom, conteneurVoulu) + objetDuDepot — le corps par le NOM, BORNE AU CONTENEUR",
};

// ── MES QUATRE SUSPECTS, DÉCLARÉS ────────────────────────────
// Écrits avant de les mesurer, et pas recalculés depuis une sortie : ce sont
// les quatre lignes PASS→FAIL que `outils/M4/eveils.mjs` a posées comme
// portant un éveil sur la même ligne.
const SUSPECTS = [
  { jour: "2026-11-26", geste: "2026-11-26|lohn|passage|lohnExportRepository.hinterlegen#kontrolle" },
  { jour: "2026-12-04", geste: "2026-12-04|lohn|datev-november|2026-11#v3" },
  { jour: "2026-12-06", geste: "2026-12-06|lohn|t8-10-datev-november|2026-11#v3" },
  { jour: "2026-12-16", geste: "2026-12-16|lohn|datev-dezember|B03#woche3" },
];
const KONTROLLE = "IDEMPOTENCE";

async function corpsDePorteEmprunte() {
  const vu = gitMuet("rev-parse", `${EMPRUNT.rev}:${EMPRUNT.chemin}`);
  const blob = vu && vu.trim();
  if (blob !== EMPRUNT.blob) {
    console.log("REFUS  l'outil emprunté a dérivé — je ne publie pas un résultat fondé sur un outil que je n'ai pas lu.");
    console.log(`       ${EMPRUNT.rev}:${EMPRUNT.chemin}`);
    console.log(`       déclaré ${EMPRUNT.blob}`);
    console.log(`       trouvé  ${blob || "(absent)"}`);
    console.log("       Relire le sien, puis remettre le blob déclaré ici. Ne pas copier son fichier.");
    process.exit(1);
  }
  const source = git("show", `${EMPRUNT.rev}:${EMPRUNT.chemin}`);
  const d = mkdtempSync(join(tmpdir(), "m4-emprunt-"));
  const f = join(d, "eveil-ou-defaut.mjs");
  writeFileSync(f, source);            // le temps de l'import, jamais dans l'arbre
  const mod = await import(`file://${f}`);
  for (const n of ["corpsDePorte", "objetDuDepot"]) {
    if (typeof mod[n] !== "function") {
      console.log(`REFUS  l'outil emprunté n'exporte plus \`${n}\`.`);
      process.exit(1);
    }
  }
  return { corpsDePorte: mod.corpsDePorte, objetDuDepot: mod.objetDuDepot, blob };
}

/** Les versions du fichier de preuves DANS L'ANCÊTRIE NOMMÉE — jamais HEAD. */
function versions(rev, chemin) {
  return (gitMuet("log", "--format=%H", rev, "--", chemin) || "").split("\n").filter(Boolean).reverse();
}

function ligneDe(texte, geste) {
  for (const l of String(texte).split("\n")) {
    if (!l.trim() || !l.includes(geste)) continue;
    let o; try { o = JSON.parse(l); } catch { continue; }
    if (o.id === geste) return o;
  }
  return null;
}

function fichierDePorte(tor) {
  const nom = String(tor || "").split(".").pop();
  const depot = String(tor || "").split(".")[0];
  const estBanc = (f) => /(^|\/)__tests__\//.test(f) || /\.test\.[jt]sx?$/.test(f);
  const cands = (gitMuet("grep", "-l", "-E", `(async +${nom} *\\(|function +${nom} *\\(|${nom} *: *(async *)?\\()`, "--", "src") || "")
    .split("\n").filter(Boolean).filter((f) => !estBanc(f));
  if (cands.length === 1) return cands[0];
  const serre = cands.filter((f) => {
    const t = gitMuet("show", `HEAD:${f}`);
    return t && new RegExp(`export (const|function|async function) ${depot}\\b`).test(t);
  });
  return serre.length === 1 ? serre[0] : null;
}

async function principal() {
  const rev = arg("rev", "origin/l4c-d2");
  const { corpsDePorte, objetDuDepot, blob } = await corpsDePorteEmprunte();
  const tete = (gitMuet("rev-parse", "--short=9", rev) || "?").trim();
  const mienne = (gitMuet("rev-parse", "--abbrev-ref", "HEAD") || "?").trim();

  console.log(`ANCÊTRIE LUE   ${rev} @ ${tete}     (ma branche de travail : ${mienne})`);
  console.log(`MÉTHODE        corpsDePorte emprunté à ${EMPRUNT.rev}:${EMPRUNT.chemin}`);
  console.log(`               blob ${blob}  — vérifié, non copié`);
  console.log("");

  const compte = { ÉVEIL: 0, "PORTE BOUGÉE": 0, INDÉTERMINÉ: 0, "SANS BASCULE": 0 };
  for (const s of SUSPECTS) {
    const chemin = `docs/AUTOPILOT/VT2609/LAUF-4/BEWEIS-BANC-${s.jour}.jsonl`;
    const commits = versions(rev, chemin);
    const vus = [];
    for (const c of commits) {
      const t = gitMuet("show", `${c}:${chemin}`);
      if (t == null) continue;
      const o = ligneDe(t, s.geste);
      if (!o) continue;
      const par = {};
      for (const k of o.kontrollen || []) par[k.kontrolle] = k.verdict;
      vus.push({ commit: c, tous: par, verdict: par[KONTROLLE] || null, tor: o.tor || null });
    }
    let avant = null, apres = null;
    for (let i = 1; i < vus.length; i++) if (vus[i].verdict !== vus[i - 1].verdict) { avant = vus[i - 1]; apres = vus[i]; }

    const court = s.geste.length > 62 ? s.geste.slice(0, 59) + "…" : s.geste;
    if (!avant) {
      compte["SANS BASCULE"]++;
      console.log(`SANS BASCULE   ${court}`);
      console.log(`   ${KONTROLLE} reste « ${vus[0] ? vus[0].verdict : "?"} » sur ${vus.length} relevés de ${rev}`);
      continue;
    }

    const fichier = fichierDePorte(apres.tor);
    const nom = String(apres.tor || "").split(".").pop();
    const sa = fichier && gitMuet("show", `${avant.commit}:${fichier}`);
    const sp = fichier && gitMuet("show", `${apres.commit}:${fichier}`);
    // LE TROISIÈME ARGUMENT, ET IL EST LE CORRECTIF QUE JE LUI AI RENDU : sans
    // le conteneur, une porte homonyme rend désormais `null` au lieu de la
    // première déclaration. C'est voulu de sa part, et c'est ce qu'il faut.
    const dep = String(apres.tor || "").split(".")[0];
    const ka = sa && objetDuDepot(sa, dep), kp = sp && objetDuDepot(sp, dep);
    const ca = sa && corpsDePorte(sa, nom, ka), cp = sp && corpsDePorte(sp, nom, kp);
    const na = ca ? ca.split("\n").length : 0, np = cp ? cp.split("\n").length : 0;

    console.log(`${s.geste}`);
    console.log(`   PORTE       ${apres.tor}   ${fichier || "(non résolue)"}   conteneur « ${kp || "(aucun)"} »`);
    console.log(`   BASCULE     ${KONTROLLE} ${avant.verdict} → ${apres.verdict}   ${avant.commit.slice(0, 9)} → ${apres.commit.slice(0, 9)}`);

    if (!fichier || !ca || !cp) {
      compte.INDÉTERMINÉ++;
      console.log("   INDÉTERMINÉ la porte ou son corps n'a pas pu être borné dans les deux versions.");
      continue;
    }
    // Le garde-fou de D2, repris tel quel : un corps d'une ligne est un
    // paramétrage pris pour un corps, et on ne conclut pas dessus.
    if (na < 2 || np < 2) {
      compte.INDÉTERMINÉ++;
      console.log(`   INDÉTERMINÉ corps d'une seule ligne (${na} → ${np}) : extraction douteuse.`);
      continue;
    }
    const ea = empreinte(ca), ep = empreinte(cp);
    console.log(`   CORPS       ${ea} → ${ep}   (${na} → ${np} lignes)`);
    if (ea !== ep) {
      compte["PORTE BOUGÉE"]++;
      console.log("   PORTE BOUGÉE le corps a changé : la règle de l'éveil NE S'APPLIQUE PAS, instruire comme défaut d'app.");
      continue;
    }
    const sorties = Object.keys(apres.tous).filter((k) => avant.tous[k] === "NICHT_SPIELBAR" && apres.tous[k] !== "NICHT_SPIELBAR");
    if (!sorties.length) {
      compte.INDÉTERMINÉ++;
      console.log("   INDÉTERMINÉ corps identique, mais aucun contrôle ne quitte NICHT_SPIELBAR : la cause est ailleurs.");
      continue;
    }
    compte.ÉVEIL++;
    console.log(`   ÉVEIL       corps immobile (${ea}) ET ${sorties.map((k) => `${k} NICHT_SPIELBAR→${apres.tous[k]}`).join(", ")}`);
  }

  console.log("");
  console.log(`BILAN  ÉVEIL ${compte.ÉVEIL}   PORTE BOUGÉE ${compte["PORTE BOUGÉE"]}   INDÉTERMINÉ ${compte.INDÉTERMINÉ}   SANS BASCULE ${compte["SANS BASCULE"]}   (sur ${SUSPECTS.length} suspects déclarés)`);
  const dur = compte["PORTE BOUGÉE"] + compte.INDÉTERMINÉ + compte["SANS BASCULE"];
  if (dur) {
    console.log("ROUGE  au moins un suspect n'est pas tranché en éveil : il reste à instruire, PAS à classer.");
    process.exit(1);
  }
  console.log("VERT   les quatre suspects sont des éveils, les deux moitiés prouvées pour chacun.");
  process.exit(0);
}

principal();
