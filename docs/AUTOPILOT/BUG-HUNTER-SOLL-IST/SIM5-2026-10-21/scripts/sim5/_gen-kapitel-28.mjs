import { readFileSync, writeFileSync } from "node:fs";

const plan = JSON.parse(readFileSync("../../PLAN-DE-JEU.json", "utf8"));
const insts = plan.instances.filter((i) => i.chapitre.numero === 28);

function build(inst) {
  const mine = inst.compte.startsWith("p-rolle-lohn");
  if (!mine) {
    return {
      id: inst.id, chapitre: 28, scope: inst.sujet === "COMMUN" ? "COMMUN" : "PAR_MA", subject: inst.sujet,
      status: "NOT_RUN", required_assertion_ids: inst.required_assertion_ids, ist: {},
      blanc: { cause: "Compte " + inst.compte + " hors perimetre Lohn.", ferme_quand: "la ligne proprietaire de ce compte joue cette instance" },
    };
  }
  return {
    id: inst.id, chapitre: 28, scope: "COMMUN", subject: inst.sujet,
    ligne: "Lohn (TRAIN LOHN, 22.10, compte p-rolle-lohn prete par S2)",
    status: "BLOCKED_CALENDAR", required_assertion_ids: inst.required_assertion_ids, ist: {},
    blanc: {
      cause: (inst.note_calendrier || "").trim() || "Futur au 22.10.2026.",
      ferme_quand: inst.id === "S137" ? "le calendrier reel atteint le 30.11.2026 (cloture du mois ouverte des ce jour)" : "S137 est cloture, puis cette instance (reouverture/Nachtrag) se rejoue",
    },
  };
}

const instances = insts.map(build);
const compteurs = {
  instances: instances.length, PASS: 0, FAILED: 0, BLOCKED_ENV: 0,
  NOT_RUN: instances.filter((i) => i.status === "NOT_RUN").length,
  BLOCKED_CALENDAR: instances.filter((i) => i.status === "BLOCKED_CALENDAR").length,
  SOLL_TO_DECIDE: 0,
};

const out = {
  schema: "sim5-kapitel-ist-v1",
  run_id: "SIM5-2026-10-21",
  chapitre: 28,
  chapitre_title: "Nous terminons la semaine puis le mois",
  ligne: "Lohn (TRAIN LOHN) pour S137/S138 ; non joue pour S136/S139/S140 (hors perimetre)",
  mesure_le: "2026-10-22T06:00:00+02:00",
  build_servi: "index-DDW1eYaE.js",
  staging: "https://josan-app-staging.josan-cockpit.workers.dev",
  resume: "S137 (Monatsabschluss, lohn) : le mois 2026-11 n est cloturable qu a partir du 30.11.2026, futur au 22.10 -> BLOCKED_CALENDAR. S138 (reouverture/Nachtrag apres cloture) depend de S137 -> BLOCKED_CALENDAR en cascade. S136, S139, S140 (chefin/verwaltung) hors du perimetre de cette ligne.",
  instances,
  compteurs,
};
writeFileSync("../../ist/kapitel-28.json", JSON.stringify(out, null, 2) + "\n");
console.log("ecrit ist/kapitel-28.json", instances.length, "instances, BLOCKED_CALENDAR=", compteurs.BLOCKED_CALENDAR, "NOT_RUN=", compteurs.NOT_RUN);
