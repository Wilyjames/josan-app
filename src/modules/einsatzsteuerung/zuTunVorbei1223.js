// ============================================================
//  A1-WOCHENPLAN · 23.12.2026 — « ZU TUN » NE COMPTE PLUS LES JOURS PASSÉS (clé planung:zutun_vorbei_1223, AUS).
//  Le mercredi, le Planungsassistent annonçait 10 points dont 4 de lundi et mardi, avec « Ersatz vorschlagen » pour une
//  Schicht déjà faite. AN : les jours d'avant aujourd'hui (Berlin) se rangent sous « Schon vorbei », ouverts (Chef, 24.12.), avec
//  leur nombre et les mêmes boutons (une correction après coup reste possible) ; le compteur dit ce qui reste à faire.
//  AUS (absente, autre valeur, carte illisible) : la liste d'hier. Rien n'est écrit.
//  Fiche : docs/schalter/planung-zutun-vorbei-1223.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const ZUTUN_VORBEI = "planung:zutun_vorbei_1223";
export function zuTunVorbeiAn() { try { return schalterAn(ZUTUN_VORBEI) === true; } catch { return false; } }
