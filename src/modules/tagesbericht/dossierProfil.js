// ============================================================
//  LOT DP (M3, 08.12) — « CHAQUE PROFIL REÇOIT SA PART D'ABLAUF » : LES DOSSIERS FIGÉS AVANT LES PROFILS, CÔTÉ CLIENT.
//  Clé netz:dossier_profil_aktuell_1208 (read_from ; absente = AUS). Serveur : 20261208023000 (netz_dossier_profil_lesen).
//  Un dossier ouvert avant les lots 1 / 2 a une copie FIGÉE de ses étapes sans `profil` ni `teile`. Clé AN : à la lecture, une
//  telle étape prend ceux de l'étape du MODÈLE À JOUR, reconnue par son IDENTITÉ (funktion_id + titel) — le serveur juge
//  (identité, garde Lohn d'un dossier neuf, tâche déjà posée à une personne) et ne rend que ce qu'il ajoute ; ici on l'applique.
//  Rien n'est réécrit : ni la copie figée, ni les tâches. Clé AUS, réponse illisible, étape non reconnue : le dossier d'hier.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { profilEmpfangAn, profilTeileAn, istAblaufProfil, TEILE_MIN, TEILE_MAX } from "./profilEmpfang.js";

export const DOSSIER_PROFIL_SCHALTER = "netz:dossier_profil_aktuell_1208";

/** La clé du lot. Carte illisible : faux (AUS). */
export function dossierProfilAn() {
  try { return schalterAn(DOSSIER_PROFIL_SCHALTER) === true; } catch { return false; }
}

const istObjekt = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const txt = (v) => (v == null ? "" : String(v).trim());

function teileAus(tt) {
  if (!profilTeileAn() || !Array.isArray(tt) || tt.length < TEILE_MIN || tt.length > TEILE_MAX) return null;
  const gesehen = new Set();
  for (const t of tt) {
    if (!istObjekt(t) || !istAblaufProfil(t.profil) || gesehen.has(t.profil)) return null;
    gesehen.add(t.profil);
  }
  return Object.freeze(tt.map((t) => Object.freeze({ profil: t.profil, titel: txt(t.titel),
    frist_werktage: Number.isFinite(Number(t.frist_werktage)) ? Number(t.frist_werktage) : 0 })));
}

/**
 * Le dossier lu avec ce que le modèle à jour ajoute à ses étapes (réponse de netz_dossier_profil_lesen :
 * `{ ketten: [{ kette_id, schritte: [{ nr, profil } | { nr, teile }] }] }`). Une étape qui porte déjà `profil` ou `teile`
 * n'est jamais touchée. Rien à ajouter (ou clé AUS) : le MÊME objet.
 */
export function ketteMitModell(kette, antwort) {
  if (!dossierProfilAn() || !istObjekt(kette) || !istObjekt(antwort) || !Array.isArray(antwort.ketten)) return kette;
  const folge = istObjekt(kette.kontext) && istObjekt(kette.kontext.folge) ? kette.kontext.folge : null;
  if (!folge || !Array.isArray(folge.schritte)) return kette;
  const e = antwort.ketten.find((x) => istObjekt(x) && x.kette_id === kette.id);
  if (!e || !Array.isArray(e.schritte) || !e.schritte.length) return kette;
  const nachNr = new Map(e.schritte.filter(istObjekt).map((x) => [Number(x.nr), x]));
  let neu = false;
  const schritte = folge.schritte.map((s) => {
    const x = istObjekt(s) ? nachNr.get(s.nr) : null;
    if (!x || s.profil != null || s.teile != null) return s;
    const tt = teileAus(x.teile);
    if (tt) { neu = true; return Object.freeze({ ...s, teile: tt }); }
    if (profilEmpfangAn() && istAblaufProfil(x.profil)) { neu = true; return Object.freeze({ ...s, profil: x.profil }); }
    return s;
  });
  if (!neu) return kette;
  return { ...kette, kontext: { ...kette.kontext, folge: Object.freeze({ ...folge, schritte: Object.freeze(schritte) }) } };
}
