// ============================================================
//  08.11.2026 · MA-DESIGN — L'EN-TÊTE DE L'APP MA d'après la palette (.mx-top), le même pour
//  tous les écrans MA (heute-*.png, plan.png, stunden.png…) : date · KW, salut, cloche, avatar.
//  La cloche est celle de l'hôte (NotificationBell), passée telle quelle (`glocke`) : aucun
//  second chemin de notification. Sans `glocke`, un bouton de cloche nu avec son compte.
// ============================================================
import { tt } from "../../i18n.js";
import { kopfDatum } from "../maHeute/logic.js";
import { Ic } from "./MaHeute.jsx";
import { kopfGruss, initialen } from "./kopfLogik.js";

export default function MaKopf({ name = "", jetzt = null, phase = null, glocke = null, glockeZahl = 0, onGlocke = null, onProfil = null, zusatz = "" }) {
  const zeit = jetzt instanceof Date && !isNaN(jetzt) ? jetzt : new Date();
  return (
    <header className="mx-top" data-anker="ma-kopf">
      <span className="mx-hi">
        <small>{kopfDatum(zeit)}{zusatz ? ` · ${zusatz}` : ""}</small>
        <b data-anker="ma-gruss">{tt(kopfGruss(zeit, phase))}{name ? `, ${String(name).split(" ")[0]}` : ""}</b>
      </span>
      {glocke || <button type="button" className="mx-ib" aria-label={tt("Benachrichtigungen")} onClick={onGlocke || undefined}>
        <Ic n="bell" />{glockeZahl > 0 ? <i className="mx-dotn">{glockeZahl}</i> : null}</button>}
      <button type="button" className="mx-avb" data-anker="ma-avatar" aria-label={tt("Profil")} onClick={onProfil || undefined}>
        <span className="mx-av">{initialen(name)}</span></button>
    </header>);
}
