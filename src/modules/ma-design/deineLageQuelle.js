// ============================================================
//  09.11.2026 · FIX-TEAM — DÉCISION A 03:25Z : au téléphone, « Deine Lage » n'est plus une carte de Heute (elle mettait la porte
//  Heute 390 au rouge) mais une ligne du menu de l'en-tête (avatar) qui ouvre une feuille avec la carte. L'en-tête et Heute sont
//  deux arbres d'App.jsx : MaHeuteTor dépose ici les props qu'il passait à la carte, le menu les lit à l'ouverture. Rien n'est
//  calculé ici. Sans Heute monté (ou sans lage) : pas de ligne.
// ============================================================
let quelle = null;
export function deineLageSetzen(q) { quelle = q && q.lage ? q : null; }
export function deineLageQuelle() { return quelle; }
