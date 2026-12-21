// ============================================================
//  fix:fuhrpark_gleichzeitig_1218 — DEUX ONGLETS, LE MÊME CHAMP.
//
//  Vu à sec par RACCORD (recette r7, 18.12.2026) : deux onglets ouvrent le
//  même réglage du Fuhrpark (« Auto l/100 km », ou un champ d'un Fahrzeug) ;
//  A enregistre, puis B enregistre — la valeur de B écrase celle de A, sans
//  un mot. La couche storage.js fait déjà sa part : l'écriture de B est
//  conditionnelle (CAS), la collision fait RELIRE l'état frais et rejouer la
//  mutation (seriellesRepository). Mais la mutation rejouée recopiait la
//  saisie de B telle quelle : la relecture ne servait à rien.
//
//  CE QUE CE MODULE FAIT (clé AN seulement) : la saisie porte la fiche telle
//  qu'OUVERTE (`vorher`). Pour chaque champ, trois valeurs : ouverte, mienne,
//  enregistrée maintenant.
//   · je ne l'ai pas touché → la valeur enregistrée reste (fusion par champ) ;
//   · seul moi l'ai changé → ma valeur s'écrit ;
//   · nous l'avons changé tous les deux, vers deux valeurs différentes →
//     RIEN ne s'écrit ; l'erreur porte la liste, l'écran pose la question
//     « Meine behalten / Die andere behalten » (comme au Wochenplan).
//  Jamais de choix muet. Clé AUS : rien n'est lu, la fonction n'est pas
//  appelée — l'app est identique à l'octet.
//
//  Pur : aucun magasin, aucun réseau. Un nombre se compare en valeur
//  (« 9,4 », « 9.4 » et 9.4 sont le même chiffre).
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const GLEICHZEITIG_SCHALTER = "fix:fuhrpark_gleichzeitig_1218";
export const gleichzeitigAn = () => { try { return schalterAn(GLEICHZEITIG_SCHALTER) === true; } catch { return false; } };

export const GLEICHZEITIG_MELDUNG = "Gleichzeitig geändert — bitte entscheiden, welcher Wert gilt.";

const ZAHL = /^\s*-?\d+(?:[.,]\d+)?\s*$/;
/** La forme comparable d'une valeur de formulaire ou du magasin. */
export function wertNorm(v) {
  if (v == null) return "";
  if (typeof v === "boolean") return v ? "true" : "false";
  if (typeof v === "number") return Number.isFinite(v) ? String(v) : "";
  const t = String(v).trim();
  if (ZAHL.test(t)) return String(Number(t.replace(",", ".")));
  return t;
}
const gleich = (a, b) => wertNorm(a) === wertNorm(b);

/** Les champs changés des DEUX côtés vers deux valeurs différentes.
 *  `felder` : les champs à examiner ; `meins`/`vorher` : la saisie et la
 *  fiche telle qu'ouverte ; `aktuell` : ce qui est enregistré maintenant. */
export function gleichzeitigeFelder({ felder, vorher, meins, aktuell }) {
  if (!vorher || !meins || !aktuell) return [];
  const aus = [];
  for (const feld of felder || []) {
    const v = vorher[feld], m = meins[feld], a = aktuell[feld];
    if (gleich(m, v)) continue;          // je n'y ai pas touché
    if (gleich(a, v)) continue;          // personne d'autre n'y a touché
    if (gleich(a, m)) continue;          // même valeur des deux côtés
    aus.push({ feld, vorher: v ?? null, meins: m ?? null, server: a ?? null });
  }
  return aus;
}

/** L'erreur qui arrête l'écriture : message allemand + la liste. */
export function gleichzeitigFehler(konflikte, aktuell) {
  const e = new Error(GLEICHZEITIG_MELDUNG);
  e.gleichzeitig = konflikte.map((k) => ({ ...k }));
  e.gleichzeitigAktuell = aktuell ? { ...aktuell } : null;
  return e;
}
export const istGleichzeitig = (e) => !!(e && Array.isArray(e.gleichzeitig) && e.gleichzeitig.length);

/** La saisie à renvoyer après la réponse. `wahl` : feld → "meins" | "server".
 *  « meins » : la valeur enregistrée devient la base (je l'ai vue, je la
 *  remplace) ; « server » : je reprends la valeur enregistrée. Un champ sans
 *  réponse reste en conflit (l'écriture suivante redemandera). */
export function gleichzeitigAufloesen(eingabe, konflikte, wahl) {
  const neu = { ...eingabe, vorher: { ...(eingabe && eingabe.vorher) } };
  for (const k of konflikte || []) {
    const w = wahl && wahl[k.feld];
    if (w === "meins") neu.vorher[k.feld] = k.server;
    else if (w === "server") { neu[k.feld] = k.server; neu.vorher[k.feld] = k.server; }
  }
  return neu;
}
