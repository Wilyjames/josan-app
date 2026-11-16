// ============================================================
//  P053-5 (11.11.2026) — QUI SIGNE UNE RETENUE TRANCHÉE PAR LA PAIE.
//
//  Wortlaut 24.07 : « dans tout les zuordnung il doit avoir le nom et la
//  date ». Lohn › Abzüge signait du MOT « Lohnbuchhaltung » (`bestaetigtVon`,
//  `storniertVon`, Verlauf `wer`) : master, chefin et lohn ont le droit de
//  couper — on ne lisait plus QUI. La proposition du même objet portait déjà
//  le nom (KraftstoffBereich reçoit `wer`).
//
//  L'ordre : ① le nom que l'hôte passe (`wer`, App.jsx) ; ② la personne de
//  la session (`setVerlaufAkteur`, posé à chaque login — même source que la
//  Freigabe, LohnBereich `freigabeAkteur`) ; ③ le mot, en repli seulement.
//  `akteurPerson` écarte un rôle ou un objet déguisé en personne.
// ============================================================
import { tt } from "../../i18n.js";
import { verlaufAkteur, akteurPerson } from "../../lib/verlauf.js";

export function abzugBearbeiter(wer) {
  return akteurPerson(wer) || akteurPerson(verlaufAkteur()) || tt("Lohnbuchhaltung");
}
