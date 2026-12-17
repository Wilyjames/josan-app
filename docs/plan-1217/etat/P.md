# État P (fenêtre P, pupitre Planspiel 1217) — 17.12.2026

Branche : reprise/p1-pupitre-1217, depuis reprise/pose-1217-i (f0f94a710b).

## Mission
Le Planspiel (src/modules/planspiel1215/**) devient le PUPITRE du jumeau, derrière la clé neuve
`planspiel:pupitre_1217`, livrée AUS (AUS = app identique à l'octet).
- P1 VOIR : par Ablauf des 10 domaines (verw, plan, terrain, res, komm, netz, geld, ln, projekte, notation ; lohn à part) :
  niveau réglé / plafond ; ce qui tourne seul (ereignis, kette, luecken, Rückgängig, attente de Ja) ; signaux et destinataires.
  Sources : RPC existants + src/lib/vernetzung/**. « nicht gemessen » si non lu. Coordination avec V2 (lecteur « tourne seul »).
- P2 RÉGLER par Ablauf / domaine / « Alles auf Maximum » (Lohn: manuell), borné au plafond, portes existantes, chefin seule.
- P3 RÉGLER le moteur (Netz-Motor, Daueraufträge, Fristen, Soll/Ziele, Kanäle) par les portes existantes.

## Étape exacte (13:55 UTC)
Lecture faite : PlanspielTor.jsx (non épinglé), gardes H4 (rpc limités au relevé 6346443653 → les RPC V4/V5 passent par des
modules de l'app hors planspiel1215), gestes existants (autonomie, selbst, netz, soll, fristen), vernetzung (stufe.js, leser.js,
gesten.js plafonds par pas, ausfuehren.js ordres, ketten/ereignisse/luecken .gen), KettenRegler.jsx (zwilling_ablauf_stufe_setzen,
zwilling_kette_stufe_setzen), KATALOG.json (endSignal → destinataires).
TRANCHÉ : panneau « Steuerpult » sous la ville dans l'onglet Planspiel (clé planspiel:pupitre_1217), chargé dans le morceau
spaet.js (aucun asset de plus) ; lecteur pur lesen/pupitre.js ; ports d'écriture = ceux de KettenRegler (module voisin
zwillingRegler/vernetzung/kettenPorten.js), Selbstständigkeit (geste selbst) pour le domaine.
En cours : écriture du lot P1.

## Fichiers non commités
aucun

## Suite
Lecture → plan détaillé P1 → lot 1.
