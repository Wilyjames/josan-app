// ============================================================
//  18.11.2026 · LENTEUR (M3.lent) — UNE PIÈCE AFFICHÉE NE REDESCEND PAS À
//  CHAQUE MONTAGE.
//
//  LU DANS LE CODE : une bulle de chat avec pièce jointe (`ChatAnhang`) et les
//  photos du matériel (`UebergabeFoto`, `DokumentLink`, `PruefFoto`) appellent
//  `getFile(id)` dans un effet de montage. `getFile` lit `file:<id>` ENTIER, et
//  rien ne garde la réponse : revenir sur l'onglet Team, rouvrir un fil,
//  repasser par Kommunikation, c'est retélécharger chaque pièce (en prod, des
//  clés `file:*` de 1,5 à 2,9 Mo — mesure M6 du 18.11). Dix photos dans un
//  fil : 15 à 29 Mo à chaque retour, sur les six connexions que toutes les
//  autres lectures de l'écran attendent.
//
//  CE QUE CE MODULE FAIT, ALLUMÉ (`perf:datei_ansicht_merken` = "an") :
//   · une pièce LUE pour être affichée est gardée en mémoire, pour CE compte,
//     `DATEI_MERKEN_MS` (5 minutes), dans la limite de `DATEI_MERKEN_BYTES` ;
//   · deux lecteurs de la même pièce au même instant partagent UNE lecture ;
//   · une écriture ou une suppression LOCALE de `file:<id>` l'oublie tout de
//     suite ; un autre compte ne reçoit jamais la pièce d'un compte précédent ;
//   · une pièce introuvable, sans contenu, ou une lecture qui lève ne sont
//     JAMAIS gardées : la lecture suivante redemande, comme avant.
//  ÉTEINT (le Standard, l'état de prod) : `lesen(id)` tel quel, au bit près.
//
//  POURQUOI UNE CLÉ : allumé, une pièce supprimée sur un AUTRE appareil peut
//  rester visible jusqu'à 5 minutes dans une vignette déjà lue. Les gestes de
//  décision (ouvrir, télécharger, tourner, accepter) ne passent PAS ici : ils
//  relisent le magasin par `getFile`.
//  Fiche : docs/schalter/perf-datei-ansicht-merken.md
//  Banc : src/__tests__/lenteur-1118/datei-gemerkt.test.js
// ============================================================
import { getFile } from "./files.js";
import { aufSchreiben, kontoAktuell } from "./storage.js";
import { perfSchalterAn } from "./imLeerlauf.js";

export const DATEI_MERKEN_SCHALTER = "perf:datei_ansicht_merken";
export const DATEI_MERKEN_MS = 5 * 60 * 1000;
export const DATEI_MERKEN_BYTES = 48 * 1024 * 1024;

/** La mémoire est-elle allumée ? Sans lecteur posé ou sans la valeur « an » : non. */
export function dateiMerkenAn() {
  try { return !!perfSchalterAn(DATEI_MERKEN_SCHALTER); } catch { return false; }
}

const lager = new Map();   // id → { konto, p, wert, am, bytes } ; l'ordre d'insertion = du plus ancien au plus récent
let summe = 0;
let horcht = false;

const groesse = (f) => (f && typeof f.data === "string" ? f.data.length : 0);
const kontoJetzt = () => { try { return kontoAktuell() || null; } catch { return null; } };

function vergessen(id) {
  const e = lager.get(id);
  if (!e) return;
  summe -= e.bytes || 0;
  lager.delete(id);
}

function horchen() {
  if (horcht) return;
  horcht = true;
  try { aufSchreiben((key) => { if (typeof key === "string" && key.startsWith("file:")) vergessen(key.slice(5)); }); } catch { /* hors navigateur */ }
}

/** Tout oublier (changement de compte, banc). */
export function dateiGemerktVergessen() { lager.clear(); summe = 0; }

/** Banc : ce que la mémoire tient. */
export function _dateiGemerktStand() { return { n: lager.size, bytes: summe }; }

/**
 *  La pièce `id`, pour l'AFFICHER. Même rendu que `getFile` : la pièce, `null`
 *  si elle manque ; une lecture qui lève, lève.
 *  `lesen`, `an`, `jetzt`, `kontoLesen` n'existent que pour le banc.
 */
export async function dateiFuerAnsicht(id, { lesen = getFile, an = dateiMerkenAn(), jetzt = () => Date.now(), kontoLesen = kontoJetzt } = {}) {
  const schluessel = id == null ? "" : String(id); const konto = kontoLesen();
  if (!an || !schluessel) return lesen(id);
  horchen();
  const alt = lager.get(schluessel);
  if (alt && alt.konto !== konto) vergessen(schluessel);
  else if (alt && alt.p) return alt.p;                                   // en vol : une seule lecture
  else if (alt && jetzt() - alt.am < DATEI_MERKEN_MS) {                  // gardée et encore jeune
    lager.delete(schluessel); lager.set(schluessel, alt);                // la plus récemment servie passe en queue
    return alt.wert;
  } else if (alt) vergessen(schluessel);
  const e = { konto, p: null, wert: null, am: 0, bytes: 0 };
  e.p = Promise.resolve().then(() => lesen(id)).then((f) => {
    if (lager.get(schluessel) !== e) return f;                           // oubliée pendant le vol (écriture locale) : rendue, pas gardée
    if (!f || !f.data || kontoLesen() !== konto) { lager.delete(schluessel); return f; }
    e.p = null; e.wert = f; e.am = jetzt(); e.bytes = groesse(f);
    if (e.bytes > DATEI_MERKEN_BYTES) { lager.delete(schluessel); return f; }
    summe += e.bytes;
    for (const [k, x] of lager) {                                        // la borne : les plus anciennes partent d'abord
      if (summe <= DATEI_MERKEN_BYTES) break;
      if (x === e || x.p) continue;
      vergessen(k);
    }
    return f;
  }, (err) => { if (lager.get(schluessel) === e) lager.delete(schluessel); throw err; });
  lager.set(schluessel, e);
  return e.p;
}
