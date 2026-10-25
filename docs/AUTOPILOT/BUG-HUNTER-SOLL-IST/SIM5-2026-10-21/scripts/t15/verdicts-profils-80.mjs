// ============================================================
//  T15 (25.10) · LES VERDICTS TENUS À LA MAIN, UN PAR CELLULE MESURÉE.
//  Un paquet à la fois ; chaque ajout est accompagné de sa preuve datée.
// ============================================================
const PASS_PORTE = (role) => ({
  resume: `menu « ${role} » exact (0 manquante, 0 en trop) ; accès interdits rabattus sans mutation métier — relu à l'écran du staging le 25.10 (build CYSAOpSH)`,
});

function pass5ParStamm(role, fichierPorte, fichierObjet) {
  const out = {};
  for (const m of ["M01", "M02", "M03", "M04", "M05"]) {
    out[m] = {
      status: "PASS",
      ist: {
        resume: `menu+interdits PASS niveau porte (${fichierPorte}) ; fiche Stammdaten de ${m} retrouvée (nom exact) dans l'écran « stamm » sous p-rolle-${role}, build CYSAOpSH, 25.10`,
      },
      evidence: [fichierPorte, fichierObjet],
    };
  }
  return out;
}

export const VERDICTS = {
  chefin: pass5ParStamm("chefin", "evidence/S1-profils/chefin.json", "evidence/T15-objet/chefin.json"),
  master: pass5ParStamm("master", "evidence/S1-profils/master.json", "evidence/T15-objet/master.json"),
  teamleiter: pass5ParStamm("teamleiter", "evidence/S1-profils/teamleiter.json", "evidence/T15-objet/teamleiter.json"),
  einsatzleiter: pass5ParStamm("einsatzleiter", "evidence/S1-profils/einsatzleiter.json", "evidence/T15-objet/einsatzleiter.json"),
  verwaltung: pass5ParStamm("verwaltung", "evidence/S1-profils/verwaltung.json", "evidence/T15-objet/verwaltung.json"),

  material: Object.fromEntries(["M01", "M02", "M03", "M04", "M05"].map((m) => [m, {
    status: "PASS",
    ist: { resume: "les 5 passent de BLOCKED_ENV à PASS : identité+période confirmées au Journal pour les 5 sujets (reconduit tel quel, cause toujours valide le 25.10)" },
    evidence: ["evidence/remesure-24-10-s4b-material"],
  }])),

  qm: Object.fromEntries(["M01", "M02", "M03", "M04", "M05"].map((m) => [m, {
    status: "BLOCKED_ENV",
    ist: { resume: "aucun Abweichung du monde SIM5 n'est encore rattaché à un salarié M01-M05 (sim5-remesure-s2b@3f37a44a3, 24.10 ; cause d'environnement, non re-vérifiée le 25.10 par T15 — reconduite)" },
    evidence: ["evidence/S2B"],
  }])),

  fuhrpark: {
    M01: {
      status: "FAILED",
      ist: { resume: "ABW-FUHRPARK-03 reconfirmé une 3e fois (sim5-remesure-s1b@0d2ae156f, 25.10, build index-BofGVxvM.js) : Übernahme signée (Alice/SIM5-VA, 100km, 21.10) mais Fahrzeugliste affiche « niemand zugeordnet »" },
      evidence: ["evidence/lot-abw-fuhrpark-03-journal"],
    },
    M02: {
      status: "BLOCKED_ENV",
      ist: { resume: "permis non saisi (FÜHRERSCHEIN FEHLT) pour Benoit/M02, aucune Übernahme tentée en son nom sur SIM5-VA — état attendu par la fixture (driver:false), pas un écart (RUN/REMESURE-24-10/S4/RENDU.md#BLANC-S4-REMESURE-05, 24.10)" },
      evidence: ["RUN/REMESURE-24-10/S4/RENDU.md"],
    },
    M03: {
      status: "BLOCKED_ENV",
      ist: { resume: "SIM5-VB « niemand zugeordnet » mais aucune Übernahme n'a jamais été tentée pour VB (un seul document photo au Datencenter, pas de protocole) — le prérequis manque, pas un écart (RUN/REMESURE-24-10/S4/RENDU.md#BLANC-S4-REMESURE-06, 24.10)" },
      evidence: ["RUN/REMESURE-24-10/S4/RENDU.md"],
    },
    M04: {
      status: "BLOCKED_ENV",
      ist: { resume: "même cause que M03 : SIM5-VB sans Übernahme jamais tentée (RUN/REMESURE-24-10/S4/RENDU.md#BLANC-S4-REMESURE-06, 24.10)" },
      evidence: ["RUN/REMESURE-24-10/S4/RENDU.md"],
    },
    M05: {
      status: "PASS",
      ist: { resume: "Fahrzeugliste montre bien SIM5-VC assigné à Elena/M05 (sim5-remesure-s4@c72f5137d, 24.10)" },
      evidence: ["RUN/REMESURE-24-10/S4/RENDU.md"],
    },
  },

  fahrgemeinschaft: {
    M01: {
      status: "FAILED",
      ist: { resume: "TRIP-A existe (Alice/M01 conductrice) mais sans le passager M02 attendu par la fixture — candidat signalé à la coordination, non arbitré (sim5-remesure-s5b@d0cc145e4, 24-25.10)" },
      evidence: ["RUN/REMESURE-24-10/S5/profile-fahrgemeinschaft.json"],
    },
    M03: {
      status: "PASS",
      ist: { resume: "TRIP-B créé et corrigé (conducteur Cem/M03), relu identique après rechargement (S065-M03, sim5-remesure-s5b@d0cc145e4)" },
      evidence: ["RUN/REMESURE-24-10/S5/profile-fahrgemeinschaft.json"],
    },
    M04: {
      status: "PASS",
      ist: { resume: "passagère Daria/M04 ajoutée à TRIP-B, relue après rechargement (S065-M04, sim5-remesure-s5b@d0cc145e4)" },
      evidence: ["RUN/REMESURE-24-10/S5/profile-fahrgemeinschaft.json"],
    },
    M05: {
      status: "PASS",
      ist: { resume: "TRIP-C créé (conducteur Elena/M05), relu identique (S065-M05, sim5-remesure-s5b@d0cc145e4)" },
      evidence: ["RUN/REMESURE-24-10/S5/profile-fahrgemeinschaft.json"],
    },
  },
};
