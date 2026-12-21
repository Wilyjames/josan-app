// fix:projekte_kein_falsches_gruen_1219 (DOSSIER, 19.12.2026) — Projekte : une lecture tombée ou en cours n'est jamais
// montrée comme « rien facturé » / « aucun Hinweis ». Clé à part : le Chef a exclu les Projekte du « tout automatique »,
// il l'allume lui-même. Lecteur pur ; seul « an » allume.
import { schalterAn } from "./schalterKarte.js";

export const PROJEKTE_KEIN_FALSCHES_GRUEN_SCHALTER = "fix:projekte_kein_falsches_gruen_1219";
export const projekteKeinFalschesGruenAn = () => { try { return schalterAn(PROJEKTE_KEIN_FALSCHES_GRUEN_SCHALTER) === true; } catch { return false; } };
