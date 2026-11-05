// ============================================================
//  LAUF 4 · BANC · LA RECHTE-MATRIX, JOUÉE (05.11.2026)
//
//  Le geste du Master « décocher / recocher une case de la matrice des
//  droits » (`rechte.schreibrechtSetzen`, kontrollen.mjs RECHTE_TOR) n'a pas
//  de porte dans le magasin : il vit dans l'écran Stammdaten (App.jsx,
//  `rechtUmschalten` → `rechteSetzen`). tore.mjs le rendait « défini dans un
//  composant » → NICHT_SPIELBAR, le droit n'était JAMAIS retiré dans le monde
//  du banc, et chaque geste « recht-entzogen » qui suit échouait (278 FAIL
//  mesurés à la course du 05.11 sur le code d'aujourd'hui).
//
//  Cet adaptateur fait EXACTEMENT ce que fait l'écran sur le chemin sans
//  table role_permissions (le banc n'en a pas, `rechteGeladen()` est faux) :
//    ① la liste courante : schreibRollen(bereich, stammdaten.schreibrechte) ;
//    ② la nouvelle : + rolle (an) ou − rolle ;
//    ③ schreibRechteFehler refuse AVANT d'écrire (Q9, unentziehbar) ;
//    ④ app:stammdaten reçoit schreibrechte[bereich] = liste ;
//    ⑤ la surcharge vivante est posée (App.jsx useEffect → setSchreibRechteAktuell) ;
//    ⑥ la cloche du profil touché part (rechteSpur, S31 : « Schreibrecht entzogen / erhalten »).
//  Rien n'est inventé : sans ces six pas, le geste de l'écran n'a pas eu lieu.
// ============================================================
import { sGet, sSet } from "../../../../src/lib/storage.js";
import { schreibRollen, schreibRechteFehler, setSchreibRechteAktuell } from "../../../../src/lib/roles.js";
import { notificationsRepository } from "../../../../src/modules/notifications/repository.js";

export const STAMM_KEY = "app:stammdaten";
export const RECHTE_ORT = "src/legacy/App.jsx (rechtUmschalten → rechteSetzen)";

/** La surcharge des droits telle que le magasin la porte (null : le standard). */
export async function schreibrechteImMagazin() {
  const sd = await sGet(STAMM_KEY, null);
  const o = sd && sd.schreibrechte;
  return o && typeof o === "object" && Object.keys(o).length ? o : null;
}

/** Rend à la garde la surcharge du magasin, comme l'effet d'App.jsx au chargement. */
export async function rechteAusMagazin() {
  setSchreibRechteAktuell(await schreibrechteImMagazin());
}

/** Le geste de la case : { bereich, rolle, an }. */
export async function schreibrechtSetzen(eingabe) {
  const { bereich, rolle } = eingabe || {};
  const an = !!(eingabe && eingabe.an);
  if (!bereich || !rolle) throw new Error("Rechte-Matrix : bereich und rolle fehlen");
  const sd = (await sGet(STAMM_KEY, null)) || {};
  const alt = sd.schreibrechte || null;
  const jetzt = schreibRollen(bereich, alt);
  const liste = an ? (jetzt.includes(rolle) ? jetzt : [...jetzt, rolle]) : jetzt.filter((r) => r !== rolle);
  const fehler = schreibRechteFehler(bereich, liste);
  if (fehler) throw new Error(fehler);
  const schreibrechte = { ...(alt || {}), [bereich]: liste };
  await sSet(STAMM_KEY, { ...sd, schreibrechte });
  setSchreibRechteAktuell(schreibrechte);
  if (rolle !== "master" && rolle !== "chefin") {
    await notificationsRepository.sende({
      an: "dispo:" + rolle, typ: "recht_geaendert", prioritaet: "kritisch",
      id: `recht-geaendert:${bereich}:${rolle}`,
      titel: an ? "Schreibrecht erhalten" : "Schreibrecht entzogen",
      text: `${bereich} — ${an ? "Du darfst hier jetzt schreiben." : "Du darfst hier nicht mehr schreiben."}`,
      ziel: { view: "konto" },
    });
  }
  return { bereich, rolle, an, liste: schreibRollen(bereich, schreibrechte) };
}
