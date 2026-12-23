// ============================================================
//  AUDIT 05.11.2026 · LOT E6 · ③ — « LEISTUNGSNACHWEIS ZUR UNTERSCHRIFT »
//  SONNE CHEZ LE MITARBEITER QUAND LA SIGNATURE LUI EST DEMANDÉE.
//
//  Décision (propriétaire → proposition du coordinateur, 05.11.2026) :
//  « cloche MA à la demande de signature, rappel à J+2 puis J+4, deux rappels
//  au plus, retirée dès que signé/refusé ».
//
//  Mesuré (E5, CIRCUIT.md §2) : la Fassung libérée « Bereit zur Unterschrift »
//  n'était dite à personne ; l'homme la trouvait s'il ouvrait sa Mappe sur
//  Heute. La demande de signature EST la libération : à l'instant où le
//  LN-Manager (Postfach) ou un profil du Dokument-Schirm (Phase C) la pose, une
//  cloche part à chaque DESTINATAIRE de la Fassung qui a une fiche
//  (`dokumentEmpfaenger` — le Sakra de chaque Schicht, à défaut l'équipe : la
//  règle même que Heute lit pour « zur Unterschrift », `dokumenteZurUnterschrift`).
//
//  L'id est déterministe (racine, version, destinataire) : une libération
//  rejouée ne fait pas deux cloches. Les rappels (J+2, J+4) et le retrait (signé,
//  refusé, archivé, remplacé, libération retirée) sont l'affaire du SERVEUR
//  (migration 20261105040200, tâche quotidienne `ma-fristen-glocken`) : il lit
//  la Fassung, l'écran n'a pas à rester ouvert.
//
//  Best-effort : une cloche muette ne fait jamais échouer la libération.
// ============================================================
import { dokumentEmpfaenger } from "../../lib/dokument/teilen.js";
import { einsaetzeDesDokuments, wortDerVorlage } from "../../lib/sakra-mappe.js";
import { anzeigeTag } from "../../lib/dates.js";
import { notificationsRepository } from "../notifications/repository.js";

const txt = (v) => String(v == null ? "" : v).trim();
export const ZUR_UNTERSCHRIFT_PRAEFIX = "ln-zur-unterschrift:";
export const ZUR_UNTERSCHRIFT_TITEL = "Leistungsnachweis zur Unterschrift";

const zeitraumText = (z) => {
  if (!z || typeof z !== "object") return "";
  const von = anzeigeTag(z.von), bis = anzeigeTag(z.bis);
  return von && bis && von !== bis ? `${von} – ${bis}` : von || bis || "";
};

/** Les cloches, pures : une par destinataire qui a une fiche (`ma:<id>`). */
export function zurUnterschriftGlocken(dokument, empfaenger = []) {
  const d = dokument && typeof dokument === "object" ? dokument : null;
  if (!d || !txt(d.id)) return [];
  const wurzel = txt(d.wurzel) || txt(d.id);
  const version = Number(d.version) > 0 ? Number(d.version) : 1;
  const felder = d.felder && typeof d.felder === "object" ? d.felder : {};
  const was = [wortDerVorlage(d.vorlage) || "Leistungsnachweis", txt(felder.baustelle && typeof felder.baustelle === "object" ? felder.baustelle.wert : felder.baustelle) || txt(d.kunde),   // MOD-LN 1111 · 31 : la Vorbereitung range { wert, schicht } — la cloche disait « [object Object] »
    txt(d.anr) ? `A-Nr. ${txt(d.anr)}` : "", zeitraumText(d.zeitraum), version > 1 ? `Version ${version}` : ""]
    .filter(Boolean).join(" · ");
  const gesehen = new Set();
  const out = [];
  for (const p of Array.isArray(empfaenger) ? empfaenger : []) {
    const an = txt(p && p.an);
    if (!an.startsWith("ma:") || an.length < 4 || gesehen.has(an)) continue;
    gesehen.add(an);
    out.push({
      id: `${ZUR_UNTERSCHRIFT_PRAEFIX}${wurzel}:v${version}:${an}`,
      an, typ: "ln_unterschrift_angefordert", prioritaet: "wichtig",
      titel: ZUR_UNTERSCHRIFT_TITEL,
      text: `${was} — bitte in der App unterschreiben.`,
      ziel: { tab: "heute" },
      dokumentId: txt(d.id), wurzel, version,
    });
  }
  return out;
}

/** Après `dokumentAblage.freigeben` : sonne si la libération vient d'être posée
 *  (pas un refus, pas « unveraendert »). `empfaenger` donné (Phase C) ou calculé
 *  depuis le plan (`data`). Rend le nombre de cloches parties (0 en cas d'échec). */
export async function zurUnterschriftMelden(ergebnis, { data = null, empfaenger = null,
  sende = (lot) => notificationsRepository.sendeAlle(lot) } = {}) {
  try {
    if (!ergebnis || ergebnis.refus || ergebnis.unveraendert || !ergebnis.dokument) return 0;
    const dok = ergebnis.dokument;
    if (txt(dok.variante) === "infrago_buero" || txt(dok.lnProjekt)) return 0;   // 23.12.2026 : personne du terrain ne signe un LN Büro, il part par e-mail — « bitte in der App unterschreiben » serait faux
    const leute = Array.isArray(empfaenger) ? empfaenger
      : dokumentEmpfaenger(einsaetzeDesDokuments(data, dok) || [], data && data.stammdaten);
    const lot = zurUnterschriftGlocken(dok, leute);
    if (lot.length) await sende(lot);
    return lot.length;
  } catch (e) {
    console.warn("[ln] zur Unterschrift — Glocke", e);
    return 0;
  }
}
