// ============================================================
//  26.10.2026 · Audit W2, S04 — LES DEUX REPRÉSENTATIONS DU PERSONNEL,
//  RAPPROCHÉES PAR CAS, SANS RIEN CORRIGER.
//
//  Le bloc `app:stammdaten` (fiches + registre `austritte`) et la table
//  `mitarbeiter` (une ligne par `source_key` = id de fiche). Les deux règles
//  qui posent une ligne — le client (`stammdatenTabellen.js`, `MA_SPALTEN` /
//  `passtZurSpalte`) et le SQL (`sd_*`, `sd_fiche_ablegen`,
//  `uebernahme_stammdaten`, migrations 20260929004000 et 20261010130000) —
//  sont les mêmes vingt champs, les mêmes types. Mesuré en production le 26.10 ;
//  il reste deux écarts de RÈGLE, épinglés ici et au banc
//  `s04-stammdaten-paritaet` :
//
//   (①② ALIGNÉS le 26.10 par 20261026231000, décision S04 : le SQL rogne le nom
//   et prend l'id nombre. Le texte ci-dessous dit l'écart tel qu'il était.)
//   ① UN NOM FAIT D'ESPACES. Le client l'écarte (`trim` : `fichenAbgleichen`,
//     `maZeileBauen`, `austrittZeileBauen` par `clean`) ; le SQL l'accepte
//     (`coalesce(sd_text(f,'name'),'') = ''` ne rogne pas). Effet : seule la
//     reprise manuelle (`uebernahme_stammdaten`) poserait une ligne pour une
//     telle fiche. Aligner le SQL demande une migration : décision du Inhaber.
//   ② L'ID. Le client prend tout id non nul (`String(m.id)`) ; le SQL ne prend
//     qu'une CHAÎNE (`sd_text(f,'id')`) et refuse le geste entier
//     (`Fiche ohne id`) pour un id nombre. Compté, pas corrigé.
//   ③ `getragene_felder` D'UN DÉPART nomme `datum` (le champ du registre) et
//     non `austritt` (la colonne), des deux côtés à l'identique
//     (`austrittZeileBauen` copie `sd_austritt_ablegen`). `ficheAusZeile` d'une
//     telle ligne ne rend donc pas `austritt` : le diagnostic lit la COLONNE.
//
//  Ce module est PUR : il reçoit le bloc et les lignes, il rend un bilan.
//  Aucune requête, aucune écriture, aucune réactivation ni désactivation.
// ============================================================
import { ficheAusZeile, ficheGleich } from "./repositories/stammdatenTabellen.js";

/** ① — la règle du nom, côté client et côté SQL. Alignées par
 *  20261026231000 (décision S04 du 26.10) : `btrim` des deux côtés. */
export function nameZeilenfaehig(name) {   // la règle est la même des deux côtés (btrim) : un second argument, s'il vient, ne change rien
  if (typeof name !== "string") return false;
  return name.trim() !== "";
}
/** ② — la règle de l'id. Le SQL (`sd_id`, 20261026231000) prend la chaîne ou
 *  le nombre écrit en texte ; le client prend tout id non nul. Ils diffèrent
 *  encore pour un id objet ou booléen — que le bloc ne porte pas. */
export function idZeilenfaehig(id, regel = "client") {
  if (regel === "sql") return (typeof id === "string" || typeof id === "number") && String(id) !== "";
  return id != null && String(id) !== "";
}

const PLATZHALTER = /^neuer mitarbeiter$/i;

/** LE BILAN PAR CAS. `sd` = le bloc (`{ mitarbeiter, austritte }`), `zeilen`
 *  = les lignes `mitarbeiter` (au moins `source_key, name, aktiv, austritt,
 *  deleted_at, getragene_felder, weitere` et les colonnes de `MA_SPALTEN`).
 *  Rend des COMPTES et des clés techniques (`source_key`) ; les noms ne
 *  sortent que si `mitNamen` est vrai (fichier qui ne quitte pas le poste). */
export function stammdatenParitaet({ sd, zeilen }, { mitNamen = false } = {}) {
  const fichen = sd && Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter : [];
  const austritte = sd && sd.austritte && typeof sd.austritte === "object" && !Array.isArray(sd.austritte) ? sd.austritte : {};
  const liste = Array.isArray(zeilen) ? zeilen : [];
  const nachKey = new Map(liste.filter((z) => z && z.source_key).map((z) => [String(z.source_key), z]));
  const faelle = {
    fiche_ohne_zeile: [], fiche_abweichend: [], fiche_aktiv_zeile_inaktiv: [],
    zeile_ohne_fiche_aktiv_ohne_register: [], zeile_ohne_fiche_aktiv_im_register: [],
    zeile_ohne_fiche_inaktiv_im_register: [], zeile_ohne_fiche_inaktiv_ohne_register: [],
    zeile_ohne_fiche_geloescht: [],
    regel_name_nur_leerzeichen: [], regel_id_kein_text: [],
    austritt_traegt_datum: 0, zeilen_ohne_source_key: liste.filter((z) => z && !z.source_key).length,
  };
  const eintrag = (ref, z, extra = {}) => ({ source_key: ref, ...(mitNamen && z ? { name: z.name ?? null } : {}),
    platzhalter: PLATZHALTER.test(String((z && z.name) || "").trim()), ...extra });
  const gesehen = new Set();
  for (const m of fichen) {
    if (!m || typeof m !== "object") continue;
    // Les écarts de RÈGLE d'abord : ce que l'un des deux côtés ne prend pas.
    if (idZeilenfaehig(m.id) && !idZeilenfaehig(m.id, "sql")) faelle.regel_id_kein_text.push(String(m.id));
    if (nameZeilenfaehig(m.name, "sql") && !nameZeilenfaehig(m.name)) faelle.regel_name_nur_leerzeichen.push(String(m.id));
    if (!idZeilenfaehig(m.id) || !nameZeilenfaehig(m.name)) continue;   // la règle de `fichenAbgleichen`
    const ref = String(m.id); gesehen.add(ref);
    const z = nachKey.get(ref);
    if (!z) { faelle.fiche_ohne_zeile.push(ref); continue; }
    if (!ficheGleich(ficheAusZeile(z), m)) faelle.fiche_abweichend.push(ref);
    if (m.aktiv !== false && (z.aktiv === false || z.deleted_at)) faelle.fiche_aktiv_zeile_inaktiv.push(ref);
  }
  for (const [ref, z] of nachKey) {
    if (Array.isArray(z.getragene_felder) && z.getragene_felder.includes("datum")) faelle.austritt_traegt_datum++;
    if (gesehen.has(ref)) continue;
    const imRegister = Object.prototype.hasOwnProperty.call(austritte, ref);
    const extra = { austritt: z.austritt ?? null };
    if (z.deleted_at) faelle.zeile_ohne_fiche_geloescht.push(eintrag(ref, z, extra));
    else if (z.aktiv !== false) faelle[imRegister ? "zeile_ohne_fiche_aktiv_im_register" : "zeile_ohne_fiche_aktiv_ohne_register"].push(eintrag(ref, z, extra));
    else faelle[imRegister ? "zeile_ohne_fiche_inaktiv_im_register" : "zeile_ohne_fiche_inaktiv_ohne_register"].push(eintrag(ref, z, extra));
  }
  const anzahl = Object.fromEntries(Object.entries(faelle).map(([k, v]) => [k, Array.isArray(v) ? v.length : v]));
  return {
    fichen: fichen.length, austritte: Object.keys(austritte).length, zeilen: liste.length,
    // Le chiffre du relevé S04 : lignes actives, non supprimées, sans fiche ni départ.
    aktive_zeilen_ohne_fiche: anzahl.zeile_ohne_fiche_aktiv_ohne_register,
    anzahl, faelle,
  };
}
