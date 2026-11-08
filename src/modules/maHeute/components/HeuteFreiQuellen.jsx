// ============================================================
//  08.11.2026 · LAUF 4 · MA-2 — « HEUTE FREI » AVEC SES FRISTEN (relecture C.rel-k4).
//
//  La phrase « Nichts mit Frist heute » ne s'écrit plus en dur : elle se lit
//  aux MÊMES sources que la liste à faire (useHeuteAufgaben, un seul calcul)
//  et que Für dich (team_fuer_dich_lesen → fuerDichAnsicht). Für dich
//  illisible (démo, hors ligne) ou vue empruntée (nurLesen = viewAs : la RPC lit
//  auth.uid(), pas le MA regardé) = « on ne sait pas », jamais « rien » ; idem tant
//  qu'une source de la liste n'est pas lue (`gelesen`).
// ============================================================
import { anforderungenRepository } from "../../anforderungen/index.js";
import { fristHeuteZahl } from "../logic.js";
import { useHeuteAufgaben, useFuerDichKarten } from "../aufgabenQuellen.js";
import { HeuteFrei } from "./HeuteKarten.jsx";

export default function HeuteFreiQuellen({ naechste = null, onPlan = null, quellen = {}, repo = anforderungenRepository }) {
  const { liste, gelesen } = useHeuteAufgaben(quellen);
  const fuerDich = useFuerDichKarten(repo, !quellen.nurLesen);   // vue empruntée : rien n'est lu au nom du compte connecté
  return <HeuteFrei naechste={naechste} onPlan={onPlan} fristHeute={fristHeuteZahl({ aufgaben: liste, fuerDich, gelesen, jetzt: quellen.jetzt })} />;
}
