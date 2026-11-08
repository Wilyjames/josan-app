// ============================================================
//  ContactActions — boutons de messagerie RÉUTILISABLES partout. Un seul
//  composant, monté :
//    • en-tête d'une conversation privée (chat par Schicht),
//    • fiche équipe d'un Schicht,
//    • ligne Ansprechpartner (LN-Management),
//    • membres du Sakra-Kanal.
//
//  DÉCISION 18.07 (« laisse stp les appels ») : les appels avaient été retirés
//  des contextes d'équipe/chat/Sakra.
//  06.11.2026 · LOT « anrufen » — CETTE DÉCISION EST REMPLACÉE. Demande de
//  l'utilisateur : un bouton d'appel « partout où c'est utile ». Le bouton
//  📞 tel: est donc ACTIF par défaut ; il ouvre le clavier du téléphone avec
//  le numéro, l'appel passe par le forfait de la personne (aucun service
//  tiers, aucun coût). `call={false}` l'éteint là où il ne sert pas.
//
//  Le DESTINATAIRE est toujours explicite (`name`) — jamais d'appel anonyme.
//  Ne rend rien si aucun moyen de contact n'est connu.
// ============================================================
import { tt } from "../i18n.js";
import { anrufHref, mailHref, waHref } from "../lib/kontakt.js";

export default function ContactActions({
  name = "",
  tel = "",
  mail = "",
  waMsg = "",
  size = "md",           // "sm" | "md"
  showLabel = true,
  call = true,           // 📞 tel: — ACTIF par défaut depuis le 06.11.2026 (demande de l'utilisateur : « ajoute partout où c'est utile ») ; remplace la décision du 18.07 « laisse les appels ». `call={false}` l'éteint où il ne sert pas.
  className = "",
}) {
  const t = call && String(name || "").trim() ? anrufHref(tel) : "";   // jamais d'appel anonyme (m3)   // 06.11.2026 : anrufHref (règle stricte de kontakt.js : caractères admis, indicatif requis, 7–15 chiffres, 13 au plus pour +49 ; sortie « tel:+… »), le numéro stocké « 49… » n'est plus composé en local
  const wa = waHref(tel, waMsg);
  const m = mailHref(mail);
  if (!t && !wa && !m) return null;

  // 05.09.2026 — LA FORME PASSE DANS LA FEUILLE, LE FOND NE BOUGE PAS.
  //
  // Ces trois pastilles portaient toute leur mise en forme EN LIGNE : une
  // taille de 12,5 px (et 11 px en `sm`) hors de l'échelle FS_SKALA, un
  // rayon de 9 px hors des jetons, et surtout AUCUN des six états — pas de
  // survol, pas d'écrasement, pas d'anneau de focus, pas de version
  // sombre. Un `<a>` qui ne montre pas qu'il a le focus est invisible au
  // clavier, et ces boutons sont montés dans quatre écrans.
  //
  // Les COULEURS sont reprises telles quelles dans `styles.js` (.ca-tel,
  // .ca-wa, .ca-mail) : exactement les valeurs qui étaient ici, y compris
  // le vert WhatsApp. Rien ne change à l'œil sinon la finition.
  const sm = size === "sm";
  const chip = "ca-btn" + (sm ? " ca-sm" : "");

  return (
    <span className={"contact-actions" + (sm ? " ca-sm" : "") + (className ? " " + className : "")}>
      {showLabel && name && (
        <span className="fns ca-name">
          {tt("Kontakt")}: <b>{name}</b>
        </span>
      )}
      {t && (
        <a className={chip + " ca-tel"}
          href={t} title={tt("Anrufen") + (name ? " · " + name : "")} aria-label={tt("Anrufen") + (name ? " " + name : "")}>
          📞 {sm ? "" : tt("Anrufen")}
        </a>
      )}
      {wa && (
        <a className={chip + " ca-wa"}
          href={wa} target="_blank" rel="noreferrer"
          title={"WhatsApp" + (name ? " · " + name : "")} aria-label={"WhatsApp" + (name ? " " + name : "")}>
          💬 {sm ? "" : "WhatsApp"}
        </a>
      )}
      {m && (
        <a className={chip + " ca-mail"}
          href={m} title={tt("E-Mail schreiben") + (name ? " · " + name : "")} aria-label={tt("E-Mail schreiben") + (name ? " " + name : "")}>
          ✉ {sm ? "" : tt("E-Mail")}
        </a>
      )}
    </span>
  );
}
