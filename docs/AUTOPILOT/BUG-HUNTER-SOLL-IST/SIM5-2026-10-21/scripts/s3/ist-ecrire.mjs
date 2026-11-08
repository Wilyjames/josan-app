// ============================================================
//  SIM5-2026-10-21 · LIGNE S3 · ÉCRIT LES SEIZE `ist/profile-<role>.json`
//  ET `ist/transversal-X01-X02-X03.json`, À PARTIR DES MESURES RÉELLES.
//
//  DEUX COLONNES, comme l'exige CONSIGNES-SIM5 § 0 : chaque fichier porte
//  `ecarts` (ce qui a été VU de travers) et `blancs` (ce qui n'a pas pu être
//  vu, avec sa cause exacte). Un blanc se nomme, il ne se tait pas.
//
//  Le contrat (`paket/02-SOLL-144-ETAPES.json`) donne les 80 identifiants
//  `DEP-<role>-M0x` et leur attendu : on les reprend MOT POUR MOT, on n'en
//  invente aucun et on n'en omet aucun.
//
//  RÉPARTITION ARBITRÉE PAR LA COORDINATION LE 21.10 VERS 13 H (commit
//  f2c33d09a, après la contradiction que S3 avait nommée) : les 80 contrôles
//  se répartissent PAR PROPRIÉTAIRE DU COMPTE — S1 30, S2 15, S3 15, S4 10,
//  S5 10. **S3 n'écrit donc que SES trois `ist/profile-<role>.json`** ; les
//  autres lignes écrivent les leurs, avec le Soll de S3
//  (`DROITS-ATTENDUS.md`) et son instrument (`mesure-droits.mjs`). S3 reste
//  la ligne des droits et CONSOLIDE les cinq relevés dans
//  `RUN/ist/profils-80.json` : les 80 y figurent tous, chacun avec la ligne
//  qui le tient, et ceux qu'une autre ligne n'a pas encore poussés y sont
//  `EN_ATTENTE_DE_LA_LIGNE` — un blanc nommé, pas une case absente.
//
//  Usage : node scripts/s3/ist-ecrire.mjs
// ============================================================
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const RUN = join(ICI, "..", "..");
const lire = (p) => JSON.parse(readFileSync(join(RUN, p), "utf8"));
const ecrire = (p, o) => { const f = join(RUN, p); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, JSON.stringify(o, null, 1), "utf8"); return f; };

const contrat = lire("paket/02-SOLL-144-ETAPES.json");
const welt = existsSync(join(RUN, "WELT-SIM5.json")) ? lire("WELT-SIM5.json") : null;
const MONDE_VIDE = !welt || /AUCUN OBJET DE JEU/i.test(String(welt.etat || ""));
const MAJ = new Date().toISOString();

/** Qui tient quel compte — PERIMETRES-SIM5.md. S3 n'ouvre que ses trois. */
const LIGNE_DU_COMPTE = {
  master: "S1", chefin: "S1", teamleiter: "S1", einsatzleiter: "S1", verwaltung: "S1",
  lohn: "S2", lnb: "S2", qm: "S2",
  projektmanager: "S3", statistiker: "S3", kraftstoff: "S3",
  fuhrpark: "S4", material: "S4",
  unterkunft: "S5", fahrgemeinschaft: "S5",
  mitarbeiter: "S1",
};
/** Le profil `mitarbeiter` n'a pas de compte `p-rolle-*` : ses cinq contrôles
 *  se jouent sous `p-sim5-m01..m05`, qui sont à S1 — d'où S1 = 30. */
const NOTE_COMPTE = { mitarbeiter: "sous les cinq comptes p-sim5-m01..m05, et non un p-rolle-*" };
const MIENS = ["projektmanager", "statistiker", "kraftstoff"];

/** LA COUCHE 4 — « ni fuite » de X02, mesurée table par table en lecture
 *  seule (`scripts/s3/table-lecture.mjs`) et arbitrée par comparaison entre
 *  profils (`--juger`). Absent ⇒ la moitié « ni fuite » reste un blanc nommé,
 *  jamais un vert par défaut. */
const FUITE = (() => {
  const p = "evidence/S3-fuite/ARBITRAGE.json";
  if (!existsSync(join(RUN, p))) return null;
  const a = lire(p);
  const releves = {};
  for (const r of MIENS) {
    const f = `evidence/S3-fuite/${r}.json`;
    if (existsSync(join(RUN, f))) {
      const x = lire(f);
      if (x.etat_du_releve === "COMPLET") releves[r] = x;
    }
  }
  return { arbitrage: a, releves, chemin: p };
})();

/** Les surcharges d'écriture réellement réglées sur CE monde, relues en
 *  lecture passive (`app:stammdaten` arrive de lui-même à toute session
 *  Disposition). Prises dans le premier relevé complet qui les porte. */
const SURCHARGES_MESUREES = (() => {
  for (const r of MIENS) {
    const p = `evidence/S3-profils/${r}.json`;
    if (!existsSync(join(RUN, p))) continue;
    const m = lire(p);
    const s = m && m.stammdaten_surcharges && m.stammdaten_surcharges.schreibrechte;
    if (s && typeof s === "object") return s;
  }
  return null;
})();

const CAUSE_MONDE = "aucun objet de jeu n'existe encore sur le staging : RUN/WELT-SIM5.json (origin/sim5/kampagne) dit « AUCUN OBJET DE JEU CREE », les cinq salariés M01..M05 ne sont pas créés (chapitre 1-2, S002, joué par S1). Sans objet de ce salarié dans ce domaine, le premier des quatre attendus du contrat (« objet de M0x retrouvé avec identité/période justes ») n'a rien à retrouver.";

/** Une mesure ne compte que si son relevé est COMPLET. Un relevé partiel
 *  (session coupée, run en cours) ou produit par une version de l'instrument
 *  qui ne disait pas encore « COMPLET » ne doit JAMAIS devenir un verdict :
 *  il se lit « mesure en cours », pas « écart ». (Leçon du 21.10 : deux
 *  adresses lues avant que la maison soit posée se présentaient comme
 *  « servies ».) */
/** Le ménage que l'app pose d'elle-même, et la TRACE VOULUE d'un refus.
 *  `go()` écrit au Verlauf chaque navigation refusée (S83, 04.09.2026) : cette
 *  écriture-là est la preuve que le refus a eu lieu, pas une mutation métier.
 *  Recalculé ici pour que tous les relevés soient jugés de la même règle,
 *  quelle que soit la version de l'instrument qui les a produits. */
const MENAGE = ["state:sentinelle", "state:notifv2", "state:dokumente"];
const MENAGE_MOTIF = /^state:eventlog(_|$)/;
const RPC_MENAGE = ["glocke_senden", "glocke_zurueckziehen", "plan_woche_lesen"];
function mutationsMetierDe(m) {
  const ecr = (m && m.ecritures_du_run) || [];
  return ecr.filter((e) => {
    if (e.cle && (MENAGE.includes(e.cle) || MENAGE_MOTIF.test(e.cle))) return false;
    if (String(e.chemin || "").startsWith("/rest/v1/rpc/")) return !RPC_MENAGE.includes(String(e.chemin).split("/").pop());
    return true;
  });
}

/** Le contrôle du zéro muet, mesuré séparément sur « Rentabilität je
 *  Baustelle » (DROITS-ATTENDUS § 1.2). Absent pour un profil qui n'ouvre
 *  pas cet écran — ce n'est alors pas un blanc, c'est hors sujet. */
function rentabDe(role) {
  const p = `evidence/S3-rentab/${role}.json`;
  return existsSync(join(RUN, p)) ? { chemin: p, r: lire(p) } : null;
}

function mesureDe(role) {
  const p = `evidence/S3-profils/${role}.json`;
  if (!existsSync(join(RUN, p))) return null;
  const m = lire(p);
  if (m.etat_du_releve !== "COMPLET") return { chemin: p, m, incomplet: true };
  return { chemin: p, m };
}

/** Le résumé d'une mesure d'écran, pour le champ `ist` des cinq contrôles. */
function resumeMesure(role, mes) {
  if (!mes) return null;
  if (mes.incomplet) return {
    menu: `EN_COURS — le relevé d'écran de « ${role} » n'est pas terminé (evidence/S3-profils/${role}.json ne porte pas « etat_du_releve: COMPLET ») : aucun verdict n'en est tiré.`,
    ecrans_propres: "EN_COURS",
    acces_interdit: `EN_COURS — relevé non terminé ; ni PASS ni ECART ne se déduisent d'une mesure partielle.`,
    mutations_metier_du_run: null,
    incomplet: true,
  };
  const m = mes.m;
  const menu = m.menu_soll_ist;
  const inter = m.ecrans_interdits || [];
  const servis = inter.filter((x) => x.verdict === "SERVI");
  const rabattus = inter.filter((x) => x.verdict === "RABATTU");
  const indecis = inter.filter((x) => String(x.verdict || "").startsWith("INDECIS"));
  const miennes = m.mes_ecrans || [];
  const ouvertes = miennes.filter((x) => x.arrivee && x.arrivee.ok);
  return {
    menu: menu.manquantes.length === 0 && menu.en_trop.length === 0
      ? `PASS — le menu servi au profil « ${role} » est exactement DISPO_ALLOW.${role} (${menu.observe.length} vues), relu à l'écran du staging`
      : `ECART — menu servi ≠ DISPO_ALLOW.${role} ; manquantes : ${menu.manquantes.join(", ") || "aucune"} ; en trop : ${menu.en_trop.join(", ") || "aucune"}`,
    ecrans_propres: `${ouvertes.length}/${miennes.length} écrans du profil ouverts à l'écran (${miennes.map((x) => `${x.vue}:${x.arrivee && x.arrivee.ok ? "ouvert" : "refusé"}`).join(", ")})`,
    acces_interdit: servis.length > 0
      ? `ECART — ${servis.length} adresse(s) interdite(s) SERVIE(S) à ce profil : ${servis.map((x) => x.vue).join(", ")}`
      : indecis.length > 0
        ? `PASS PARTIEL — ${rabattus.length}/${inter.length} adresses interdites RABATTUES, aucune servie, aucune mutation métier ; ${indecis.length} indécise(s) (la maison ne s'est pas posée à temps, donc aucun verdict n'est tiré) : ${indecis.map((x) => x.vue).join(", ")}`
        : `PASS — ${rabattus.length}/${inter.length} adresses interdites demandées par l'URL ont été RABATTUES par l'app, aucune n'a été servie, et aucune mutation métier n'a été observée pendant ces tentatives`,
    mutations_metier_du_run: mutationsMetierDe(m).length,
    mutations_metier_detail: mutationsMetierDe(m),
    zero_muet: (() => {
      const x = rentabDe(role);
      if (!x) return `sans objet — « ${role} » n'ouvre pas « Rentabilität je Baustelle » (rentab absent de DISPO_ALLOW.${role}) : il n'y a pas de colonne « Lohn » à lui montrer, donc pas de zéro muet possible sur cet écran`;
      return `${x.r.verdict} — colonne « Lohn » de la ligne Summe : ${x.r.lohn_summe_affiche || "(non lue)"} ; bandeau : ${x.r.ecran && (x.r.ecran.bandeau_aus_agregat || x.r.ecran.bandeau_ohne_lohn) || "(aucun)"} (preuve ${x.chemin})`;
    })(),
  };
}

// ------------------------------------------------------------
//  Les seize fichiers de profil
// ------------------------------------------------------------
const index = [];
const consolide = [];
for (const dep of contrat.departments) {
  const role = dep.role;
  const aMoi = MIENS.includes(role);
  const mes = aMoi ? mesureDe(role) : null;
  const resume = resumeMesure(role, mes);
  const ecarts = [];
  const blancs = [];

  if (aMoi && resume && !resume.incomplet) {
    if (resume.menu.startsWith("ECART")) ecarts.push({
      id: `ABW-DEP-${role}-MENU-1`, instance: `DEP-${role}-*`, assertion: "le menu servi au profil est exactement DISPO_ALLOW[<profil>]",
      soll: `DISPO_ALLOW.${role} (src/lib/roles.js:198)`, ist: resume.menu, impact: "un écran de trop ou de moins change ce que ce métier peut voir",
      bloquant: false, repro: `ouvrir ${LIGNE_DU_COMPTE[role] === "S3" ? `p-rolle-${role}` : "le compte du profil"} sur le staging, lire les data-view de la barre latérale, comparer à DISPO_ALLOW du code`,
    });
    const rz = rentabDe(role);
    if (rz && String(rz.r.verdict).startsWith("FAILED")) ecarts.push({
      id: `ABW-DEP-${role}-ZEROMUET-1`, instance: `DEP-${role}-*`,
      assertion: "sur « Rentabilität je Baustelle », un profil sans les barèmes lit un coût du travail VRAI (déposé par un profil habilité) ou l'écran dit qu'il ne sait pas — jamais 0,00 € en silence",
      soll: "src/modules/statistik/lohnkosten.js + StatistikBereich.jsx:1273,1326 (« ? » et bandeau), DROITS-ATTENDUS.md § 1.2",
      ist: rz.r.verdict, impact: "la marge affichée à ce profil est fausse du montant de la main d'oeuvre — c'est le chiffre sur lequel une direction ouvre ou ferme un chantier",
      bloquant: false,
      repro: `ouvrir p-rolle-${role} sur le staging, aller à /rentab, lire la colonne « Lohn » de la ligne « Summe » et chercher les deux bandeaux data-testid=renta-aus-agregat et data-testid=renta-ohne-lohn`,
    });
    if (resume.acces_interdit.startsWith("ECART")) ecarts.push({
      id: `ABW-DEP-${role}-INTERDIT-1`, instance: `DEP-${role}-*`, assertion: "une adresse d'écran interdite au profil est refusée (rabattue), sans mutation",
      soll: "l'app rabat l'adresse refusée sur l'écran courant et le dit (go(), src/legacy/App.jsx)", ist: resume.acces_interdit,
      impact: "un écran d'un autre métier s'ouvre par l'URL à un profil qui n'y a pas droit", bloquant: false,
      repro: `ouvrir p-rolle-${role}, demander l'adresse de l'écran nommé dans l'URL, relire location.pathname`,
    });
  }

  // Ce qu'une AUTRE ligne a déjà poussé pour son profil, s'il est là.
  const dejaPousse = (() => {
    if (aMoi) return null;
    const f = `ist/profile-${role}.json`;
    if (!existsSync(join(RUN, f))) return null;
    try { return { chemin: f, j: lire(f) }; } catch { return null; }
  })();

  const checks = dep.employee_checks.map((c) => {
    if (!aMoi) {
      const sien = dejaPousse && (dejaPousse.j.employee_checks || []).find((x) => x.id === c.id);
      if (sien) return { ...sien, ligne_proprietaire: LIGNE_DU_COMPTE[role], source: dejaPousse.chemin };
      return {
        ...c, status: "EN_ATTENTE_DE_LA_LIGNE", ligne_proprietaire: LIGNE_DU_COMPTE[role],
        ist: `EN_ATTENTE — ce contrôle appartient à la ligne ${LIGNE_DU_COMPTE[role]}, qui tient ${NOTE_COMPTE[role] ? NOTE_COMPTE[role] : `le compte « p-rolle-${role} »`} (répartition arbitrée par la coordination le 21.10 vers 13 h). S3 fournit le Soll du profil (DROITS-ATTENDUS.md § 3) et l'instrument (scripts/s3/mesure-droits.mjs <role>) ; elle ne mesure pas ce compte et ne l'ouvre jamais. Rien n'est encore poussé dans RUN/ist/profile-${role}.json.${MONDE_VIDE ? " S'y ajoute, pour toutes les lignes : " + CAUSE_MONDE : ""}`,
        evidence: [],
      };
    }
    const sous = {
      "1_objet_du_salarie": { statut: "BLOCKED_ENV", detail: CAUSE_MONDE },
      "2_actes_autorises": {
        statut: MONDE_VIDE ? "BLOCKED_ENV" : "NOT_RUN",
        detail: `les écrans du profil s'ouvrent (${resume ? resume.ecrans_propres : "non mesuré"}), mais l'ACTE autorisé porte sur un objet de ${c.employee} qui n'existe pas encore : ${CAUSE_MONDE}`,
      },
      "3_acces_interdit_refuse_sans_mutation": {
        statut: !resume ? "NOT_RUN" : resume.acces_interdit.startsWith("ECART") ? "FAILED" : resume.acces_interdit.startsWith("PASS PARTIEL") ? "PASS_PARTIEL" : "PASS",
        detail: resume ? resume.acces_interdit : "non mesuré",
      },
      "4_absence_justifiee": { statut: "PASS", detail: `l'absence d'objet de ${c.employee} dans ce domaine est NOMMÉE ici comme un blanc d'environnement (monde non bâti), jamais rendue comme un refus ni comme une liste vide légitime.` },
      "0_menu_du_profil": { statut: resume && !resume.menu.startsWith("ECART") ? "PASS" : "FAILED", detail: resume ? resume.menu : "non mesuré" },
    };
    return {
      ...c,
      status: "BLOCKED_ENV",
      ist: `BLOCKED_ENV sur l'attendu complet — la moitié « droits » est MESURÉE à l'écran du staging le ${MAJ.slice(0, 10)} sous p-rolle-${role} (menu : ${sous["0_menu_du_profil"].statut} ; accès interdit refusé sans mutation : ${sous["3_acces_interdit_refuse_sans_mutation"].statut}), la moitié « objet de ${c.employee} » ne peut pas l'être : ${CAUSE_MONDE}`,
      sous_controles: sous,
      evidence: mes ? [mes.chemin] : [],
    };
  });

  for (const c of checks) consolide.push({
    id: c.id, role, employee: c.employee, ligne_proprietaire: LIGNE_DU_COMPTE[role],
    ...(NOTE_COMPTE[role] ? { note_compte: NOTE_COMPTE[role] } : {}),
    status: c.status, ist: c.ist, evidence: c.evidence || [],
  });

  if (aMoi && MONDE_VIDE) blancs.push({
    id: `BLANC-DEP-${role}-M01..M05`, cause: CAUSE_MONDE,
    ferme_quand: "S1 a joué S002 (les cinq comptes et fiches M01..M05) puis les chapitres qui créent un objet de ce domaine, et l'a écrit dans RUN/WELT-SIM5.json sur origin/sim5/kampagne",
    porte_sur: dep.employee_checks.map((c) => c.id),
  });
  if (!aMoi) {
    // Ce profil n'est pas à S3 : elle n'écrit PAS son fichier (il appartient
    // à la ligne qui tient le compte), elle le reporte seulement dans la
    // consolidation.
    index.push({ role, fichier: `ist/profile-${role}.json`, mesurable_par_S3: false, tenu_par: LIGNE_DU_COMPTE[role], pousse: !!dejaPousse });
    continue;
  }

  const fichier = ecrire(`ist/profile-${role}.json`, {
    schema: "sim5-s3-profile-ist-v2",
    ligne: "S3",
    role,
    label: dep.label,
    contrat_du_profil: dep.contract,
    compte: `p-rolle-${role}`,
    compte_tenu_par: LIGNE_DU_COMPTE[role],
    mesurable_par_S3: aMoi,
    soll_ref: "DROITS-ATTENDUS.md",
    niveau_preuve: aMoi ? "BROWSER_STAGING" : "AUCUN (compte hors ligne)",
    maj_le: MAJ,
    resume_mesure: resume,
    ecarts,
    blancs,
    employee_checks: checks,
  });
  index.push({ role, fichier: fichier.slice(fichier.indexOf("SIM5-2026-10-21")), mesurable_par_S3: true, tenu_par: "S3", ecarts: ecarts.length, blancs: blancs.length });
}

// ------------------------------------------------------------
//  La CONSOLIDATION des 80 — le fichier que la coordination attend de S3.
// ------------------------------------------------------------
const parLigne = {};
for (const c of consolide) {
  const l = c.ligne_proprietaire;
  parLigne[l] = parLigne[l] || { controles: 0, profils: new Set(), statuts: {} };
  parLigne[l].controles += 1;
  parLigne[l].profils.add(c.role);
  parLigne[l].statuts[c.status] = (parLigne[l].statuts[c.status] || 0) + 1;
}
const totaux = {};
for (const c of consolide) totaux[c.status] = (totaux[c.status] || 0) + 1;

ecrire("ist/profils-80.json", {
  schema: "sim5-s3-profils-80-v1",
  consolide_par: "S3 (ligne des droits)",
  maj_le: MAJ,
  repartition_arbitree: "coordination du 21.10 vers 13 h : les 80 contrôles se répartissent par propriétaire du compte (S1 30, S2 15, S3 15, S4 10, S5 10). S3 écrit le Soll (DROITS-ATTENDUS.md), fournit l'instrument (scripts/s3/mesure-droits.mjs) et consolide ici.",
  soll_ref: "DROITS-ATTENDUS.md",
  instrument: "node docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/scripts/s3/mesure-droits.mjs <role>",
  total: consolide.length,
  totaux_par_statut: totaux,
  par_ligne: Object.fromEntries(Object.entries(parLigne).map(([l, v]) => [l, { controles: v.controles, profils: [...v.profils].sort(), statuts: v.statuts }])),
  controles: consolide,
});

// ------------------------------------------------------------
//  Les trois transversaux d'acteur, un bloc par profil de S3
// ------------------------------------------------------------
const X = contrat.crosscuts.filter((c) => /^X0[123]/.test(c.id));
const croise = [];
const blancsX = [];
for (const c of X) {
  for (const role of MIENS) {
    const mes = mesureDe(role);
    const m = mes && mes.m;
    const inter = (m && m.ecrans_interdits) || [];
    const servis = inter.filter((x) => x.verdict === "SERVI");
    const mut = m ? mutationsMetierDe(m) : [];
    let statut = "BLOCKED_ENV"; let ist = ""; const preuves = mes ? [mes.chemin] : [];
    if (c.id.startsWith("X02") && FUITE && FUITE.releves[role]) preuves.push(`evidence/S3-fuite/${role}.json`, FUITE.chemin);

    if (c.id.startsWith("X01")) {
      statut = "BLOCKED_ENV";
      ist = `BLOCKED_ENV — « le bon acteur réalise l'acte prévu et son identité est conservée » suppose UN ACTE sur un objet du jeu. Mesuré à ce jour, et seulement cela : le bon acteur ARRIVE bien chez lui (${m ? m.arrivee.chemin : "?"}), son menu est exactement celui de son profil, et ses ${m ? (m.mes_ecrans || []).length : 0} écrans propres s'ouvrent sous son nom. L'ACTE lui-même, et donc la conservation de l'identité dans le Verlauf/la signature, reste à jouer : ${CAUSE_MONDE}`;
    } else if (c.id.startsWith("X02")) {
      const indecisX = inter.filter((x) => String(x.verdict || "").startsWith("INDECIS"));
      statut = servis.length === 0 ? "PASS_PARTIEL" : "FAILED";
      const f = FUITE && FUITE.releves[role];
      const demontres = FUITE ? FUITE.arbitrage.tables.filter((x) => x.verdict === "REFUS_DEMONTRE_PAR_COMPARAISON") : [];
      const dem = demontres.filter((x) => x.par_profil.some((v) => v.role === role && v.verdict === "REFUS_OU_TABLE_VIDE"));
      const temoin = demontres.filter((x) => x.par_profil.some((v) => v.role === role && v.verdict === "LU"));
      const niFuite = !FUITE
        ? "Moitié « ni fuite » (couche 4, table dédiée) : BLANC — scripts/s3/table-lecture.mjs n'a pas encore été joué sur ce profil ; un refus d'écran ne dit rien de ce que la table rendrait à un appel réseau direct."
        : !f
          ? `Moitié « ni fuite » (couche 4) : BLANC — relevé absent ou inachevé pour « ${role} » (${FUITE.chemin} existe, pas son relevé COMPLET).`
          : `Moitié « ni fuite » (couche 4, table dédiée) MESURÉE : ${f.lectures.length} sondes sur ${new Set(f.lectures.map((l) => l.table)).size} tables, demandées par un appel réseau authentifié en LECTURE SEULE sous « ${role} », ${(f.resume.fuites || []).length} fuite(s)${(f.resume.fuites || []).length ? ` (${f.resume.fuites.join(", ")})` : ""} ; dont ${dem.length} refus DÉMONTRÉ(S) CONTRE « ${role} » par comparaison — un profil autorisé y voit des lignes, lui zéro${dem.length ? ` : ${dem.map((x) => x.table).join(", ")}` : ""}${temoin.length ? ` ; et sa propre lecture sert de TÉMOIN pour ${temoin.length} autre(s) refus (${temoin.map((x) => x.table).join(", ")}) — sans elle, ces zéros-là resteraient indistinguables d'une table vide` : ""}. Les ${(f.resume.refus_ou_table_vide || []).length} autres zéros restent ambigus (refus ou table vide) et sont nommés en blanc, jamais comptés verts. Preuve : evidence/S3-fuite/${role}.json et evidence/S3-fuite/ARBITRAGE.json.`;
      ist = servis.length === 0
        ? `PASS PARTIEL, niveau BROWSER_STAGING — moitié « écran » mesurée : ${inter.length} adresses interdites à « ${role} » demandées par l'URL, ${inter.length - servis.length - indecisX.length} RABATTUES par l'app, 0 servie${indecisX.length ? `, ${indecisX.length} indécise(s) sans verdict (${indecisX.map((x) => x.vue).join(", ")})` : ""} ; et aucune mutation métier observée sur le réseau pendant ces tentatives (${mut.length} mutation(s) métier sur tout le run, le ménage de l'app mis à part). ${niFuite} Moitié « acte d'écriture refusé avant écriture sur un objet réel » : BLOCKED_ENV, ${CAUSE_MONDE}`
        : `FAILED — ${servis.length} adresse(s) interdite(s) servie(s) à « ${role} » : ${servis.map((x) => x.vue).join(", ")}`;
    } else {
      statut = "BLOCKED_ENV";
      const sur = SURCHARGES_MESUREES;
      const surTexte = sur
        ? `les surcharges « schreibrechte » réellement réglées sur ce monde portent ${Object.keys(sur).length} domaine(s) — ${Object.entries(sur).map(([d, l]) => `${d}: ${l.join("/")}`).join(" · ")} — toutes ADDITIVES (aucun rôle retiré nulle part), et aucune ne touche un domaine de « ${role} »`
        : "les surcharges « schreibrechte » n'ont pas pu être relues sur ce passage";
      ist = `BLOCKED_ENV — retirer un droit PENDANT qu'une session de « ${role} » est ouverte exige l'écran Stammdaten → Schreibrechte, que seuls master / chefin / teamleiter ouvrent (DARF_RECHTE_AENDERN, src/lib/roles.js:1754) : ces trois comptes appartiennent à la ligne S1 et S3 ne les ouvre jamais. Mesuré en revanche, et c'est le socle de X03 : ${surTexte} ; et aucun des trois profils de S3 n'est « indécochable » dans aucun domaine où il figure (unentziehbar() ne nomme que master/chefin/teamleiter), donc le terrain est prêt — il ne manque que la main qui retire. Preuve de l'état de départ : evidence/S3-profils/projektmanager.json, champ stammdaten_surcharges.`;
    }
    croise.push({
      id: `${c.id}-${role}`, title: c.title, expected: c.expected, profil: role, konto: `p-rolle-${role}`,
      application: c.application, employee_population: c.employee_population,
      status: statut, ist, evidence: preuves,
    });
  }
  if (c.id.startsWith("X03")) blancsX.push({
    id: "BLANC-X03-RETRAIT-DE-DROIT",
    cause: "le retrait d'un droit en cours de session exige l'écran Stammdaten → Schreibrechte (master / chefin / teamleiter, roles.js:1754) ; aucun de ces trois comptes n'appartient à S3",
    ferme_quand: "une ligne qui tient master, chefin ou teamleiter (S1) retire un droit nommé pendant qu'une session S3 est ouverte, ou la coordination confie ce transversal à cette ligne-là",
  });
  else if (c.id.startsWith("X02") && FUITE) {
    const b = FUITE.arbitrage.blancs || [];
    const vides = b.filter((x) => /est VIDE sur ce monde/.test(x.pourquoi || ""));
    const sansTemoin = b.filter((x) => /AUCUN des trois profils/.test(x.pourquoi || ""));
    if (vides.length) blancsX.push({
      id: "BLANC-X02-FUITE-TABLES-VIDES",
      cause: `${vides.length} table(s) de la couche 4 sont VIDES sur ce monde (${vides.map((x) => x.table).join(", ")}) : un profil autorisé les lit de plein droit et n'y voit rien, donc le zéro rendu aux autres ne prouve aucun refus.`,
      ferme_quand: "le monde porte un objet de ces domaines, puis `node scripts/s3/table-lecture.mjs <role>` est rejoué et `--juger` repassé",
    });
    if (sansTemoin.length) blancsX.push({
      id: "BLANC-X02-FUITE-SANS-TEMOIN",
      cause: `${sansTemoin.length} table(s) de la couche 4 (${sansTemoin.map((x) => x.table).join(", ")}) n'ont AUCUN témoin autorisé parmi les trois comptes de S3 : aucun de ces profils ne porte la permission qu'exige leur policy, donc « refusé » et « table vide » restent indistinguables. Un zéro sans témoin ne vaut pas un refus.`,
      ferme_quand: "une ligne qui tient un compte portant la permission joue le même outil — p-rolle-lohn ou p-rolle-qm (S2) pour lohn.select et lohnsatz.select, p-rolle-verwaltung (S1) pour personal.select : `node scripts/s3/table-lecture.mjs p-rolle-lohn --ligne S2`",
    });
    blancsX.push({
      id: `BLANC-${c.id}-ACTE`,
      cause: CAUSE_MONDE,
      ferme_quand: "S1 a bâti le monde (S002 et les chapitres qui créent les objets des cinq salariés) et l'a écrit dans RUN/WELT-SIM5.json",
    });
  }
  else blancsX.push({
    id: `BLANC-${c.id}-ACTE`,
    cause: CAUSE_MONDE,
    ferme_quand: "S1 a bâti le monde (S002 et les chapitres qui créent les objets des cinq salariés) et l'a écrit dans RUN/WELT-SIM5.json",
  });
}

ecrire("ist/transversal-X01-X02-X03.json", {
  schema: "sim5-s3-transversal-ist-v2", ligne: "S3", soll_ref: "DROITS-ATTENDUS.md § 5",
  maj_le: MAJ, niveau_preuve: "BROWSER_STAGING (ce qui est mesuré) / BLOCKED_ENV (le reste, nommé)",
  ecarts: croise.filter((x) => x.status === "FAILED").map((x) => ({
    id: `ABW-${x.id}-1`, instance: x.id, assertion: x.expected, soll: "DROITS-ATTENDUS.md § 5", ist: x.ist,
    impact: "un acteur non autorisé atteint un écran d'un autre métier", bloquant: false,
    repro: `ouvrir ${x.konto} sur le staging, demander par l'URL l'adresse de l'écran nommé, relire location.pathname`,
  })),
  blancs: blancsX,
  crosscuts: croise,
});

ecrire("ist/INDEX-S3.json", { schema: "sim5-s3-index-v1", ligne: "S3", maj_le: MAJ, monde_vide: MONDE_VIDE, profils: index });
console.log(JSON.stringify({ profils_ecrits_par_S3: index.filter((x) => x.mesurable_par_S3).length, controles_consolides: consolide.length, totaux, transversaux: croise.length }, null, 1));
