// ============================================================
//  K3-LN-MITTEL · 30.10.2026 (Audit 13-K1) — « FEHLENDE UNTERSCHRIFT
//  ANFORDERN » ATTEINT LE SAKRA DANS L'APP.
//
//  La demande préparée du LN-Postfach (§9, `anfrageEntwurf`) ne faisait qu'un
//  texte à copier : rien n'arrivait dans l'app. Elle part maintenant, en
//  cloche, aux DESTINATAIRES DE LA FASSUNG — la règle de la maison
//  (`dokumentEmpfaenger`, lib/dokument/teilen.js : le Sakra de chaque
//  Schicht, à défaut toute l'équipe), sur les Schichten du document
//  (`einsaetzeDesDokuments`, lib/sakra-mappe.js). Une personne sans fiche
//  (pas d'adresse de cloche) n'est pas inventée : elle est nommée.
//
//  L'id de la cloche est déterministe (dossier, version, destinataire) : une
//  relance REMPLACE la cloche, elle ne l'empile pas. Aucun droit neuf : le
//  bouton suit le droit « Korrektur anfordern » du Postfach (`postfachRechte`).
// ============================================================
import { dokumentEmpfaenger } from "../../lib/dokument/teilen.js";
import { einsaetzeDesDokuments } from "../../lib/sakra-mappe.js";
import { notificationsRepository } from "../notifications/repository.js"; import { lnAuditFixAn } from "./auditFix1208.js";   // M3 AUDIT C24

const txt = (v) => String(v == null ? "" : v).trim();
export const KEIN_EMPFAENGER = "Für diese Fassung ist kein Empfänger mit Personalakte bekannt — bitte den Text kopieren und über den Kanal senden.";

/** Les cloches, pures : une par destinataire qui a une adresse. */
export function unterschriftGlocken({ empfaenger = [], dossier, text, dokument = null }) {
  const dokId = txt(dokument && dokument.id) || txt(dossier && dossier.dokumentId);   // M3 AUDIT C24
  const wurzel = txt(dossier && (dossier.wurzel || dossier.id));
  const version = dossier && dossier.version != null ? dossier.version : "";
  const mit = (Array.isArray(empfaenger) ? empfaenger : []).filter((p) => p && txt(p.an));
  return mit.map((p) => ({
    id: `ln-unterschrift:${wurzel}:v${version}:${txt(p.an)}`,
    an: txt(p.an), typ: "ln_unterschrift_angefordert", prioritaet: "wichtig",
    titel: "Leistungsnachweis: Unterschrift fehlt",
    text: txt(text),
    ziel: lnAuditFixAn() && dokId ? { tab: "heute", dokumentId: dokId, wurzel: txt(dokument && (dokument.wurzel || dokument.id)) || wurzel } : { tab: "heute" },   // M3 AUDIT C24 (clé ln:audit_fix_1208) : la cloche nomme LE document ; l'ouverture directe attend App.jsx (onOpen MA : z.dokumentId → setMaDokId), hors de ce lot
  }));
}

/** Envoie. Rend `{ gesendet, an, ohneAdresse }`, ou `{ refus }` sans destinataire joignable. */
export async function unterschriftAnfordern({ dossier, dokument, data, text }, {
  sende = (n) => notificationsRepository.sende(n),
  empfaengerVon = (d, dok) => dokumentEmpfaenger(einsaetzeDesDokuments(d, dok) || [], d && d.stammdaten),
} = {}) {
  if (!dossier || !dokument) return { refus: { code: "kein_dokument", text: "Dieser Eintrag hat noch kein Dokument." } };
  if (!txt(text)) return { refus: { code: "ohne_text", text: "Ohne Text wird nichts gesendet." } };
  const empfaenger = empfaengerVon(data, dokument) || [];
  const glocken = unterschriftGlocken({ empfaenger, dossier, text, dokument });
  const ohneAdresse = empfaenger.filter((p) => p && !txt(p.an)).map((p) => txt(p.name)).filter(Boolean);
  // Nachtrag ② (K3-PRÜFER-B) : les personnes connues sans adresse de cloche sont NOMMÉES dans le refus.
  if (!glocken.length) return { refus: { code: "kein_empfaenger", text: KEIN_EMPFAENGER + (ohneAdresse.length ? ` Ohne Personalakte: ${ohneAdresse.join(", ")}` : "") }, ohneAdresse };
  for (const g of glocken) await sende(g);
  return { gesendet: glocken.length, an: empfaenger.filter((p) => txt(p.an)).map((p) => txt(p.name)), ohneAdresse };
}

/** Nachtrag ② (K3-PRÜFER-B 6527176968) : la phrase après l'envoi — qui a reçu la cloche, et qui ne
 *  l'a pas (pas de fiche, donc pas d'adresse) : à celui-là, le texte se copie. */
export function anforderungMeldung(r) {
  if (!r || r.refus) return "";
  const an = Array.isArray(r.an) ? r.an : [];
  const ohne = Array.isArray(r.ohneAdresse) ? r.ohneAdresse : [];
  const teil = `An ${Number(r.gesendet) || an.length} Empfänger gesendet${an.length ? `: ${an.join(", ")}` : ""}`;
  return ohne.length ? `${teil} — ohne Glocken-Adresse (bitte den Text kopieren): ${ohne.join(", ")}` : teil;
}
