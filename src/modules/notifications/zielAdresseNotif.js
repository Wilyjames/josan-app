// ============================================================
//  30.10.2026 · HOTFIX Nr. 3 (#43) — MODULE PROPRE, ET NON PAS À LA FIN DE
//  `ereignisse.js` : les registres SIM5 citent `ereignisse.js` ligne à ligne
//  et comptent ses lignes (2081). Ce module ne fait qu'IMPORTER de là le
//  libellé de période et la vue des Ziele — aucune ligne n'y bouge.
// ============================================================
import { clean } from "../../lib/format.js";
import { zielPeriodeLabel, ZIEL_VIEW } from "./ereignisse.js";

// ============================================================
//  30.10.2026 · HOTFIX Nr. 3 (#43) — LA CLOCHE D'UN ZIEL ENVOYÉ À UNE ADRESSE
//  QUI N'EST PAS UNE ABTEILUNG : un MA nommé (`ma:<id>`), tous les MA
//  (`ma:*`) ou tout le Dispo-Personal (`dispo`). Même type et même forme que
//  `zielZugewiesenNotif` ; l'id reste déterministe (`ziel:<id>:<adresse>`),
//  une seule cloche par Ziel et par adresse — chaque destinataire la lit une
//  fois, par la règle de lecture de la maison (`passtZuWho`). Côté MA, aucun
//  écran Ziele n'existe : la cloche porte tout le texte et n'ouvre rien
//  (pas de clic mort). Une adresse Abteilung passe par `zielZugewiesenNotif`.
// ============================================================
export function zielGesendetNotif(an, { zielId, titel, periode = null, datum = null,
  status = null, urteil = false, nachbesserung = null } = {}) {
  const adr = clean(an);
  const zid = clean(zielId);
  if (!zid || !(adr === "dispo" || adr === "ma:*" || /^ma:[^*]+$/.test(adr))) return null;
  const was = clean(titel) || "Ziel";
  const wann = String(datum || "").slice(0, 10);
  const fuerDispo = adr === "dispo";
  const kopf = `${was} (${zielPeriodeLabel(periode)})${wann ? ` — ${wann}` : ""}`;
  const lesen = fuerDispo ? " Nachzulesen unter „Meine Ziele“." : "";
  const ziel = fuerDispo ? { ziel: { view: ZIEL_VIEW } } : {};
  // Le VERDICT (`zielStatus`) : son propre id `ziel:<id>:<adresse>:status`,
  // il n'efface pas l'avis de pose — même règle que pour une Abteilung.
  if (urteil) {
    const nb = clean(nachbesserung);
    if (status === "unzureichend") {
      return { id: `ziel:${zid}:${adr}:status`, an: adr, typ: "ziel_unzureichend", prioritaet: "wichtig",
        titel: "Ziel zurückgegeben — nachbessern",
        text: `Ziel „${was}“ (${zielPeriodeLabel(periode)})${wann ? ` — ${wann}` : ""} unzureichend`
          + (nb ? ` — nachzubessern: ${nb}` : "") + " — bitte nachbessern und erneut melden.", ...ziel };
    }
    const bewertet = status === "erreicht" || status === "verfehlt";
    return { id: `ziel:${zid}:${adr}:status`, an: adr, typ: "ziel_bewertet", prioritaet: "wichtig",
      titel: "Dein Ziel wurde bewertet",
      text: `${kopf} — ` + (bewertet ? `Ergebnis: ${status}.` : "wieder offen.") + lesen, ...ziel };
  }
  return {
    id: `ziel:${zid}:${adr}`,
    an: adr,
    typ: "ziel_zugewiesen",
    prioritaet: "wichtig",
    titel: "Neues Ziel für dich",
    text: `${kopf} — dieses Ziel wurde für dich gesetzt.` + lesen,
    ...ziel,
  };
}
