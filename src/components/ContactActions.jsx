// ============================================================
//  ContactActions — boutons de messagerie RÉUTILISABLES partout. Un seul
//  composant, monté :
//    • en-tête d'une conversation privée (chat par Schicht),
//    • fiche équipe d'un Schicht,
//    • ligne Ansprechpartner (LN-Management),
//    • membres du Sakra-Kanal.
//
//  DÉCISION 18.07 (« laisse stp les appels ») : la fonctionnalité d'APPELS
//  dans l'app est abandonnée — pas de bouton d'appel dans les contextes
//  d'équipe/chat/Sakra. La messagerie reste (WhatsApp + E-Mail). Le bouton
//  📞 tel: n'apparaît QUE si `call` est explicitement demandé (réservé au
//  contact direct de l'Ansprechpartner, que Wilfrid a explicitement voulu).
//
//  Le DESTINATAIRE est toujours explicite (`name`) — jamais d'appel anonyme.
//  Ne rend rien si aucun moyen de contact n'est connu.
// ============================================================
import { tt } from "../i18n.js";
import { telHref, mailHref, waHref } from "../lib/kontakt.js";

export default function ContactActions({
  name = "",
  tel = "",
  mail = "",
  waMsg = "",
  size = "md",           // "sm" | "md"
  showLabel = true,
  call = false,          // 📞 tel: — off par défaut (décision « laisse les appels »)
  className = "",
}) {
  const t = call ? telHref(tel) : "";
  const wa = waHref(tel, waMsg);
  const m = mailHref(mail);
  if (!t && !wa && !m) return null;

  const sm = size === "sm";
  const chip = {
    display: "inline-flex", alignItems: "center", gap: 5,
    padding: sm ? "3px 8px" : "5px 10px", borderRadius: 9,
    fontWeight: 800, fontSize: sm ? 11 : 12.5, lineHeight: 1.1,
    whiteSpace: "nowrap", textDecoration: "none",
  };

  return (
    <span className={"contact-actions" + (className ? " " + className : "")}
      style={{ display: "inline-flex", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
      {showLabel && name && (
        <span className="fns" style={{ fontSize: sm ? 10 : 11 }}>
          {tt("Kontakt")}: <b>{name}</b>
        </span>
      )}
      {t && (
        <a className="ca-btn ca-tel" style={{ ...chip, background: "var(--c-primPale,#F4EBD6)", color: "var(--c-primDeep,#8F7434)" }}
          href={t} title={tt("Anrufen") + (name ? " · " + name : "")} aria-label={tt("Anrufen") + (name ? " " + name : "")}>
          📞 {sm ? "" : tt("Anrufen")}
        </a>
      )}
      {wa && (
        <a className="ca-btn ca-wa" style={{ ...chip, background: "#25D366", color: "#fff" }}
          href={wa} target="_blank" rel="noreferrer"
          title={"WhatsApp" + (name ? " · " + name : "")} aria-label={"WhatsApp" + (name ? " " + name : "")}>
          💬 {sm ? "" : "WhatsApp"}
        </a>
      )}
      {m && (
        <a className="ca-btn ca-mail" style={{ ...chip, background: "var(--c-lineSoft,#F1ECE2)", color: "var(--c-ink,#1A2738)" }}
          href={m} title={tt("E-Mail schreiben") + (name ? " · " + name : "")} aria-label={tt("E-Mail schreiben") + (name ? " " + name : "")}>
          ✉ {sm ? "" : tt("E-Mail")}
        </a>
      )}
    </span>
  );
}
