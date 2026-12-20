// ============================================================
//  P-INNEN-ABLAUF-OEFFNEN · 20.12.2026 (ordre n°107, HOTFIX PROD) — « Ablauf öffnen » dans l'intérieur Mitarbeiter.
//  Relevé docs/plan-1217/compte3/INNEN-BRANCHEMENT-1220.md : Mitarbeiter et Zwilling n'ont aucun « Ablauf öffnen ».
//  Clé fix:planspiel_innen_ablauf_oeffnen_1220 (AUS ; fiche docs/schalter/fix-planspiel-innen-ablauf-oeffnen-1220.md),
//  lue dans quellen.karte (readFromKarte passée par l'hôte à chaque lecteur), comme fix:planspiel_gesten_null_1219.
//  · Mitarbeiter (lesen/innen/mitarbeiter.js) : le modèle portait déjà les Abläufe du Mitarbeiter (ses dossiers : kette.kontext.ma),
//    mais SANS l'id de catalogue (folge.modell.id) : la vue ne pouvait pas offrir « Ablauf öffnen ». AN : chaque ligne reçoit
//    `ablaufId` (l'id du modèle, que lesen/innen/ablauf.js#ablaufZiel traduit en « ablauf:<id 1217> », ou rien s'il n'a pas
//    d'intérieur) et `laufend` (1 si un pas est ouvert ou attend, 0 sinon) ; JAMAIS pour un Ablauf de paie ni d'absence (l'id du
//    modèle d'une absence peut dire son motif : la ligne reste « Abwesenheit », sans bouton).
//  · Zwilling : BESOIN — son modèle n'a aucun Ablauf, et aucune des 1412 maisons du relevé (fiche.gen.json) ne porte d'id de
//    catalogue (banc : ablaufInnenId = null pour toutes) : rien n'est inventé, rien ne change.
//  AUS (absente, illisible, ≠ "an") : le modèle d'avant, à l'octet.
// ============================================================
export const ABLAUF_OEFFNEN_1220_SCHALTER = "fix:planspiel_innen_ablauf_oeffnen_1220";
export const ablaufOeffnenAn = (q) => !!(q && typeof q === "object" && q.karte && typeof q.karte === "object" && q.karte[ABLAUF_OEFFNEN_1220_SCHALTER] === "an");
