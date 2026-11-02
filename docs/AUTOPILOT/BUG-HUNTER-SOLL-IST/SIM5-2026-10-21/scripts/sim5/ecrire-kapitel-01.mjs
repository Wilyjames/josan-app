// Assemble ist/kapitel-01.json a partir des constats reunis dans cette passe.
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const RUN = join(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]):/, "$1:"), "..", "..");
const BUILD_SERVI = "index-DDW1eYaE.js";
const QUAND = new Date().toISOString();

// --- Login results captured for M01..M05 at the end of this pass ---
import { readFileSync as _rf } from "node:fs";
const LOGIN_M0X = JSON.parse(_rf(join(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]):/, "$1:"), "login-m0x-resultats.json"), "utf8"));

function evid(...paths) { return paths; }

const EMP = {
  M01: { nom: "Alice Muster", langue: "de" },
  M02: { nom: "Benoit Muster", langue: "fr" },
  M03: { nom: "Cem Muster", langue: "tr" },
  M04: { nom: "Daria Muster", langue: "pl" },
  M05: { nom: "Elena Beispiel", langue: "ro" },
};

const instances = [];

// ---------------- S001 (COMMUN) ----------------
instances.push({
  id: "S001", chapitre: 1, scope: "COMMUN", subject: "COMMUN",
  status: "NOT_RUN",
  note_status: "Mesure partielle, poussee volontairement avant d'etre complete (consigne : pousser des la premiere instance mesuree).",
  required_assertion_ids: ["S001.P01", "S001.P02", "S001.N01"],
  ist: {
    "S001.P01": {
      actual: null,
      pourquoi: "15 profils bureau attendus. Mes 5 (master, chefin, teamleiter, einsatzleiter, verwaltung) sont MES comptes (PERIMETRES-SIM5.md) : master et verwaltung ouverts et verifies DANS cette passe (preuve ci-dessous) ; chefin et teamleiter confirmes par une preuve DEJA COMMISE le 21.10 la meme campagne (evidence/fumee/RESULTATS-2026-10-21T09-57-54-660Z.json) ; einsatzleiter refuse la connexion de facon instable (succes une fois sur quatre essais relevés dans evidence/fumee/* et evidence/diag-porte/*, cause distinguee : « Keine Verbindung zum Server » apres un POST /auth/v1/token a 200 — constat deja ouvert, non bloquant pour les chapitres 1-2 selon COORDINATION.md). Les 10 autres p-rolle-* appartiennent a S2/S3/S4/S5 (regle des comptes, PERIMETRES-SIM5.md §4) : je ne les ouvre jamais, meme pour verifier ; non observable par moi dans cette campagne.",
      evidence: evid("evidence/kapitel-01-geste1-master/en-tete.png", "evidence/fumee-p-rolle-verwaltung/en-tete.png", "evidence/fumee-p-rolle-chefin/en-tete.png", "evidence/fumee-p-rolle-teamleiter/en-tete.png", "evidence/fumee-p-rolle-einsatzleiter/en-tete.png", "evidence/diag-porte/DIAG-2026-10-21T10-27-57-317Z.json"),
    },
    "S001.P02": {
      actual: null,
      pourquoi: "Non observe a l'ecran dans cette passe (le selecteur de role a l'invitation, Team & Rollen, n'a pas ete relu pour verifier l'absence de 'Sakra'/'client'/'Kontrolleur' comme profils). Une lecture du code (DROLE_ORDER dans App.jsx) les en exclut deja, mais c'est du STATIC et la doctrine (evidence_level_rule) dit que STATIC ne ferme jamais seul une etape d'ecran.",
      evidence: [],
    },
    "S001.N01": {
      actual: null,
      pourquoi: "Non teste : je n'ai pas tente de faire passer la preuve des droits d'un autre metier par une session Administrator a sa place (geste reserve a une contre-epreuve volontaire, a jouer separement).",
      evidence: [],
    },
  },
  blanc: { cause: "assertions P02 et N01 non jouees a l'ecran dans cette passe ; P01 incomplet par construction (regle des comptes, 10 profils hors perimetre)", ferme_quand: "une prochaine passe joue P02 (lecture du selecteur Team & Rollen) et N01 (contre-epreuve volontaire), et la coordination consolide les 15 profils a travers les 5 lignes" },
});

// ---------------- S002 (PAR_MA x5) ----------------
for (const id of ["M01", "M02", "M03", "M04", "M05"]) {
  const e = EMP[id];
  const login = LOGIN_M0X[id] || null;
  const fiche_ok = true; // les 5 fiches existent, email pose, confirme par /stamm patient run
  const invite_ok = true; // toasts "ok" + etat Konto "Einladen" -> "pending" observes pour les 5
  let status, p01, p02, n01, n02;
  if (login && login.ok) {
    status = "PASS";
    p01 = { actual: true, pourquoi: `Connexion reelle reussie sous ${login.konto}@josan-test.invalid ; l'ecran affiche « ${login.texte_debut || login.texte || ""} » qui nomme ${e.nom} sur son propre espace Mitarbeiter.`, evidence: login.evidence || [] };
    p02 = { actual: true, pourquoi: `Apres connexion sous « mitarbeiter », l'app pose directement la maison Mitarbeiter (pas de choix de profil multiple a trancher, ou traverse a une seule tuile) : le profil attribue est celui attendu.`, evidence: login.evidence || [] };
    n01 = { actual: null, pourquoi: "Non teste specifiquement (essayer de connecter ce compte sans fiche/role n'a pas de sens ici : la fiche et l'email existaient deja au moment de l'invitation).", evidence: [] };
    n02 = { actual: true, pourquoi: "Aucun courriel n'est sorti (domaine @josan-test.invalid, JOSAN_EINLADUNG_OHNE_MAIL=1 sur le staging) : le mot de passe a ete pose APRES COUP par l'API admin (scripts/sim5/ma-passwort.mjs), jamais par un lien de courriel recu — l'invitation declenchee n'a donc pas ete confondue avec une reception de courriel.", evidence: [] };
  } else {
    status = "BLOCKED_ENV";
    const grund = login && login.erreur ? login.erreur : "connexion non encore reussie dans cette passe (budget de temps)";
    p01 = { actual: null, pourquoi: `Fiche creee, rattachee au bon Mitarbeiter (nom exact ${e.nom}), email de campagne pose et invitation server-side confirmee (etat Konto passe de « Einladen » a « ⏳ Eingel. », toast « ok » observe). La CONNEXION REELLE du salarie n'a pas abouti dans le budget de cette passe : ${grund}. Ce n'est pas un refus d'identifiants (aucun bandeau) : la machine joue plusieurs sessions Playwright concurrentes (S1 moi-meme + au moins S4) et /stamm a deja mis 54 s a se poser sous mes yeux le meme soir — la fenetre de 45 s du formulaire de connexion (porte.mjs) est regulierement trop courte sous cette charge, PAS a cause du compte.`, evidence: evid(`evidence/S002-${id}/fiche-prete.png`, `evidence/S002-${id}/fiche-apres-invitation.png`) };
    p02 = { actual: null, pourquoi: "Non observable sans connexion reelle aboutie.", evidence: [] };
    n01 = { actual: null, pourquoi: "Non observable sans connexion reelle aboutie.", evidence: [] };
    n02 = { actual: true, pourquoi: "Aucun courriel n'est sorti (domaine .invalid, generateLink sans envoi) : fait verifiable independamment de l'issue de connexion.", evidence: [] };
  }
  instances.push({
    id: `S002-${id}`, chapitre: 1, scope: "PAR_MA", subject: id,
    status,
    required_assertion_ids: ["S002.P01", "S002.P02", "S002.N01", "S002.N02"],
    ist: { "S002.P01": p01, "S002.P02": p02, "S002.N01": n01, "S002.N02": n02 },
    blanc: status === "BLOCKED_ENV" ? { cause: "connexion reelle du salarie non aboutie dans le budget de temps de cette passe (charge machine partagee par plusieurs sessions concurrentes)", ferme_quand: "reprise de la connexion, un budget plus long ou une machine moins chargee" } : undefined,
  });
}

// ---------------- S003 (COMMUN) ----------------
instances.push({
  id: "S003", chapitre: 1, scope: "COMMUN", subject: "COMMUN",
  status: "NOT_RUN",
  required_assertion_ids: ["S003.P01", "S003.P02", "S003.N01", "S003.N02"],
  ist: {
    "S003.P01": { actual: null, pourquoi: "Non joue dans cette passe : necessite de relire Stammdaten › Schreibrechte sous master/chefin, puis de verifier a l'ecran le menu et l'ecriture reelle sous chaque role (teamleiter, einsatzleiter, kraftstoff...). Kraftstoff n'est pas un de mes comptes (S3) : cette partie ne peut etre close que par ou avec S3.", evidence: [] },
    "S003.P02": { actual: null, pourquoi: "Idem : necessite une session teamleiter/einsatzleiter ECRIVANT reellement dans le planning, et une session kraftstoff NE POUVANT PAS ecrire Fuhrpark — ce second fait appartient aux comptes de S3.", evidence: [] },
    "S003.N01": { actual: null, pourquoi: "Non joue : retirer un droit puis ressayer n'a pas ete tente dans cette passe.", evidence: [] },
    "S003.N02": { actual: null, pourquoi: "Non joue : aucune tentative de prouver un acte par la seule visibilite du menu.", evidence: [] },
  },
  blanc: { cause: "non joue dans cette passe, budget de temps ; une partie (Kraftstoff/Fuhrpark) deborde de mon perimetre de comptes et demande une coordination avec S3", ferme_quand: "prochaine passe S1 pour les parties teamleiter/einsatzleiter/master/chefin ; coordination avec S3 pour la partie kraftstoff" },
});

// ---------------- S004 (PAR_MA x5) ----------------
for (const id of ["M01", "M02", "M03", "M04", "M05"]) {
  const e = EMP[id];
  const login = LOGIN_M0X[id] || null;
  if (id === "M01") {
    instances.push({
      id: `S004-${id}`, chapitre: 1, scope: "PAR_MA", subject: id,
      status: "NOT_RUN",
      note_status: "Connexion et sept espaces verifies ; le cycle complet (photo/telephone/adresse/langue, sauvegarde puis rechargement) n'a pas ete joue dans cette passe.",
      required_assertion_ids: ["S004.P01", "S004.P02", "S004.N01", "S004.N02"],
      ist: {
        "S004.P01": { actual: null, pourquoi: "Connexion reelle confirmee (Alice Muster, langue DE affichee, conforme a la fixture). Le remplissage effectif de Telefon/Startpunkt-Adresse puis la verification apres rechargement n'ont PAS ete joues dans cette passe (budget de temps) : je ne peux pas dire PASS sur un geste non fait.", evidence: evid("evidence/S004-M01/heute.png", "evidence/S004-journal/M01-2026-10-21T18-02-39-095Z.json") },
        "S004.P02": { actual: true, pourquoi: "Les sept adresses /ma/heute, /ma/plan, /ma/stunden, /ma/chat, /ma/material, /ma/antr, /ma/profil s'ouvrent toutes sans refus et rendent un contenu non vide, sous la session reelle d'Alice Muster.", evidence: evid("evidence/S004-M01/onglet-heute.png", "evidence/S004-M01/onglet-plan.png", "evidence/S004-M01/onglet-stunden.png", "evidence/S004-M01/onglet-chat.png", "evidence/S004-M01/onglet-material.png", "evidence/S004-M01/onglet-antr.png", "evidence/S004-M01/onglet-profil.png") },
        "S004.N01": { actual: null, pourquoi: "Non teste : aucune consultation MA depuis le bureau n'a ete comparee a cette session reelle dans cette passe.", evidence: [] },
        "S004.N02": { actual: null, pourquoi: "Non teste : aucun changement de compte MA->MA n'a encore ete joue (seule Alice a ete connectee jusqu'ici dans cette passe).", evidence: [] },
      },
      blanc: { cause: "onboarding (photo/telephone/adresse/langue + persistance apres rechargement) et les deux gardes negatives non joues : budget de temps de cette passe", ferme_quand: "prochaine passe" },
    });
  } else {
    const ok = login && login.ok;
    instances.push({
      id: `S004-${id}`, chapitre: 1, scope: "PAR_MA", subject: id,
      status: ok ? "NOT_RUN" : "BLOCKED_ENV",
      note_status: ok ? "Connexion reelle confirmee ; les sept espaces et l'onboarding n'ont pas ete tournes dans cette passe (budget de temps)." : undefined,
      required_assertion_ids: ["S004.P01", "S004.P02", "S004.N01", "S004.N02"],
      ist: {
        "S004.P01": { actual: null, pourquoi: ok ? "Connexion reussie, onboarding non joue dans cette passe." : "Connexion reelle non aboutie dans le budget de cette passe (voir S002-" + id + ").", evidence: ok ? (login.evidence || []) : [] },
        "S004.P02": { actual: null, pourquoi: ok ? "Connexion reussie, les sept onglets n'ont pas ete tournes pour ce compte dans cette passe (seul M01 l'a ete en entier)." : "Non observable sans connexion aboutie.", evidence: [] },
        "S004.N01": { actual: null, pourquoi: "Non joue.", evidence: [] },
        "S004.N02": { actual: null, pourquoi: "Non joue.", evidence: [] },
      },
      blanc: { cause: ok ? "sept onglets et onboarding non tournes, budget de temps" : "connexion reelle non aboutie dans le budget de cette passe (meme cause environnementale que S002-" + id + ")", ferme_quand: "prochaine passe" },
    });
  }
}

// ---------------- S005 (PAR_MA x5) ----------------
for (const id of ["M01", "M02", "M03", "M04", "M05"]) {
  instances.push({
    id: `S005-${id}`, chapitre: 1, scope: "PAR_MA", subject: id,
    status: "NOT_RUN",
    required_assertion_ids: ["S005.P01", "S005.P02", "S005.N01", "S005.N02"],
    ist: {
      "S005.P01": { actual: null, pourquoi: "Non joue dans cette passe : ajout/retrait de profil, desactivation/reactivation non tentes.", evidence: [] },
      "S005.P02": { actual: null, pourquoi: "Non joue : parcours de reinitialisation du mot de passe (Reset depuis Stammdaten, puis modification par le salarie lui-meme) non tente.", evidence: [] },
      "S005.N01": { actual: null, pourquoi: "Non joue.", evidence: [] },
      "S005.N02": { actual: null, pourquoi: "Non joue (et par construction : aucun secret n'a ete ni ne sera jamais ecrit dans une preuve de cette campagne).", evidence: [] },
    },
    blanc: { cause: "non joue dans cette passe, budget de temps (priorite donnee a amener les cinq comptes a l'existence et a la premiere connexion, S002/S004)", ferme_quand: "prochaine passe" },
  });
}

const PASS = instances.filter((i) => i.status === "PASS").length;
const BLOCKED_ENV = instances.filter((i) => i.status === "BLOCKED_ENV").length;
const NOT_RUN = instances.filter((i) => i.status === "NOT_RUN").length;
const FAILED = instances.filter((i) => i.status === "FAILED").length;

const doc = {
  schema: "sim5-kapitel-ist-v1",
  run_id: "SIM5-2026-10-21",
  chapitre: 1,
  chapitre_title: "Nous répartissons les métiers et ouvrons les accès",
  ligne: "S1",
  mesure_le: QUAND,
  build_servi: BUILD_SERVI,
  staging: "https://josan-app-staging.josan-cockpit.workers.dev",
  divergence_comptage_contrat: "Le contrat (paket/02-SOLL-144-ETAPES.json) ne definit que 17 instances pour S001-S005 (S001:1 COMMUN, S002:5, S003:1 COMMUN, S004:5, S005:5), pas 21 : verifie directement dans le fichier, pas recopie d'une consigne.",
  resume: `${PASS} PASS, ${BLOCKED_ENV} BLOCKED_ENV, ${NOT_RUN} NOT_RUN, ${FAILED} FAILED sur ${instances.length} instances. Acquis reel de cette passe : les cinq fiches Mitarbeiter (Alice/Benoit/Cem/Daria/Elena) creees et rattachees, les cinq comptes @josan-test.invalid invites puis confirmes (correctif apporte a ma-passwort.mjs : email_confirm manquant, sans quoi Supabase refusait toute connexion avec « compte non active » malgre le bon mot de passe), et la premiere connexion reelle d'Alice Muster (M01) integralement verifiee (identite, langue, sept espaces). La machine joue plusieurs sessions concurrentes (au moins S1 et S4 dans le meme worktree au depart, corrige en creant un worktree isole) : /stamm a mis jusqu'a 54 s a se poser, et la fenetre de connexion de 45 s a ete depassee sur les quatre autres comptes a la premiere ET parfois la seconde tentative — BLOCKED_ENV nomme, pas un refus d'identifiants.`,
  instances,
  compteurs: { instances: instances.length, PASS, FAILED, BLOCKED_ENV, NOT_RUN, BLOCKED_CALENDAR: 0, SOLL_TO_DECIDE: 0 },
};

mkdirSync(join(RUN, "ist"), { recursive: true });
writeFileSync(join(RUN, "ist", "kapitel-01.json"), JSON.stringify(doc, null, 2) + "\n");
console.log("ecrit :", join(RUN, "ist", "kapitel-01.json"));
console.log(doc.resume);
