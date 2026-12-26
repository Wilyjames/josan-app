// ============================================================
//  S8 · 01.10.2026 — LE GESTE DU JOSAN-ASSISTENT, TROISIÈME ÉTAGE.
//  (Concept « entreprise vivante » v1 §11 : « Geste : prépare une
//   proposition acceptée, puis appelle la porte compétente après les
//   validations requises. » Wortlaut 268 et Wortlaut 274 ; décision 56.)
//
//  L'ASSISTANT N'ÉCRIT JAMAIS LUI-MÊME. Ce fichier n'importe aucun magasin,
//  aucun repository : il reçoit de l'hôte les PORTES de la maison
//  (`tueren.sende` = `notificationsRepository.sende`, gardée par
//  `torWache("meldungen")` ; `tueren.gehZu` = la navigation de l'écran ;
//  `tueren.logEreignis` = `logEreignis` du Verlauf) et n'appelle que celle que le geste
//  nomme. Une porte absente refuse le geste en le disant ; une porte qui
//  refuse (droit retiré, garde) rend son motif tel quel.
//
//  QUI AGIT A UN NOM. La trace porte la PERSONNE de la session, jamais un
//  libellé de rôle : un geste sans nom de personne se refuse (n°159, et la
//  règle du 01.10 : jamais `DROLE_LABEL[...]` seul dans un `akteur`).
// ============================================================

const txt = (v) => String(v == null ? "" : v).trim();

/** Les refus du geste — une phrase allemande chacun, traduite à l'écran. */
import { zielWuenschen } from "../navigation/zielWunsch1226.js";
export const GESTE_REFUS = Object.freeze({
  kein_geste: { code: "kein_geste", text: "Kein Schritt ausgewählt." },
  ohne_akteur: { code: "ohne_akteur", text: "Wer handelt, braucht einen Namen: ein Profil allein ist keine Person." },
  ohne_tuer: { code: "ohne_tuer", text: "Dieser Bildschirm kann diesen Schritt nicht ausführen." },
  unbekannt: { code: "unbekannt", text: "Unbekannte Art von Schritt: es wird nichts ausgeführt." },
});

/** Le code d'action de la trace (AKTION_LABEL, k1676). */
export const ASSISTENT_AKTION = "assistent_anfrage_gesendet";

/** Le nom de la personne qui agit — une chaîne, ou le champ `name` d'un
 *  objet personne. Un rôle nu (`{ rolle }` sans nom) ne compte pas. */
export const akteurName = (akteur) => txt(akteur && typeof akteur === "object" ? akteur.name : akteur);

/**
 *  Exécute UN geste accepté.
 *
 *  @param geste   une description rendue par le Faktenraum (`art` :
 *                 `anzeigen` | `navigation` | `meldung`).
 *  @param opt.akteur  `{ name, rolle }` — la personne de la session.
 *  @param opt.tueren  `{ sende, gehZu, logEreignis }` — les portes de l'hôte.
 *  @param opt.frage   l'identifiant de la question (`frageSchluessel`), pour
 *                     la trace.
 *  @returns `{ ok, art, refus?, meldung?, spur? }` — `spur: false` quand la
 *           trace a échoué : la cloche est partie, et l'écran doit le dire.
 */
export async function gesteAusfuehren(geste, { akteur = null, tueren = null, frage = null, pannenUrteil = null } = {}) {
  const nein = (refus) => ({ ok: false, art: geste ? geste.art : null, refus });
  if (!geste || !geste.art) return nein(GESTE_REFUS.kein_geste);
  if (geste.refus) return nein(geste.refus);
  const t = tueren && typeof tueren === "object" ? tueren : null;

  if (geste.art === "anzeigen") return { ok: true, art: "anzeigen" };

  if (geste.art === "navigation") {
    if (!t || typeof t.gehZu !== "function") return nein(GESTE_REFUS.ohne_tuer);
    t.gehZu(zielWuenschen(geste.ziel));
    return { ok: true, art: "navigation", ziel: geste.ziel };
  }

  if (geste.art === "meldung") {
    const name = akteurName(akteur);
    if (!name) return nein(GESTE_REFUS.ohne_akteur);
    // La trace n'est pas facultative : une cloche partie sans trace serait un
    // acte que le Verlauf ne sait pas raconter. Sans la porte du journal, le
    // geste se refuse AVANT d'écrire quoi que ce soit.
    if (!t || typeof t.sende !== "function" || typeof t.logEreignis !== "function" || !geste.meldung) {
      return nein(GESTE_REFUS.ohne_tuer);
    }
    let n; const pruefen = typeof pannenUrteil === "function" ? pannenUrteil() : null;   // 24.12 : l'hôte donne le juge des pannes (lib/assistent/antwortFehlt.js)
    try {
      n = await t.sende({ ...geste.meldung, von: name });
    } catch (err) {
      return nein((pruefen && pruefen(err).refus) || { code: "tuer_verweigert", text: txt(err && err.message) || GESTE_REFUS.ohne_tuer.text });
    }
    // La porte du journal garde SON nom (`logEreignis`) et le code est écrit
    // en littéral dans l'appel : c'est ainsi que le balayage k1676 le voit
    // émis. Une constante passée ici le ferait déclarer mort.
    const { logEreignis } = t;
    let spur;
    try {
      await logEreignis({
        domaene: "assistent", aktion: "assistent_anfrage_gesendet",
        akteur: name, rolle: akteur && typeof akteur === "object" ? txt(akteur.rolle) || null : null,
        ref: { meldung: (n && n.id) || geste.meldung.id, frage },
        details: { an: geste.meldung.an, typ: geste.meldung.typ, person: geste.person || null },
      });
      spur = true;
    } catch { spur = false; }
    return { ok: true, art: "meldung", meldung: (n && n.id) || geste.meldung.id, spur };
  }
  return nein(GESTE_REFUS.unbekannt);
}
