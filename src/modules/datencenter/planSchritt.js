// ============================================================
//  K3/fn-datencenter : EINE ETAPPE EINES PLANS, MIT IHREM OUI.
//  (Concept Datencenter v3 §10 « Agir sur accord humain » ; décision 55.)
//
//  Le panneau (`components/DatencenterPlan.jsx`) montre un plan ; ce module
//  joue UNE étape à la fois : la question est posée (`frage`), et seulement
//  après le oui de CETTE étape, `planAusfuehren` reçoit un plan réduit à
//  cette étape avec son identifiant pour seul `bestaetigt`. Aucune chaîne ne
//  part sur un seul oui ; rien n'est exécuté sans clic.
//
//  Les portes gardent leurs droits, leur motif et leur trace ; un refus (réponse
//  `refus` ou exception de la garde du droit) revient NOMMÉ, jamais muet.
// ============================================================
import { tt } from "../../i18n.js";
import { frage } from "../../lib/frage.js";
import { TOR } from "../../lib/dokument/aktionsplan.js";
import { planAusfuehren, PLAN_STAND } from "./planAusfuehrung.js";
import { registerRepository } from "./registerRepository.js";

export const RUECKWEG_LABEL = Object.freeze({
  zeigerSchliessen: "Zeiger schließen", zeigerWiederOeffnen: "Zeiger wieder öffnen",
});

/** erledigt | bereit (la prochaine) | wartet (une étape avant n'est pas faite). */
export function schrittZustand(plan, schritt, erledigt = []) {
  const fertig = new Set(erledigt);
  if (fertig.has(schritt.id)) return "erledigt";
  const offen = (plan.schritte || []).find((s) => !fertig.has(s.id));
  return offen && offen.id === schritt.id ? "bereit" : "wartet";
}

const STAND_TEXT = {
  [PLAN_STAND.WARTET]: "Der Schritt wartet auf dein Ja.",
  [PLAN_STAND.VORBEDINGUNG]: "Die Voraussetzung gilt nicht mehr (schon erledigt oder geändert) — nichts wurde geschrieben.",
  [PLAN_STAND.TOR_NICHT_ERLAUBT]: "Diese Tür ist für Pläne nicht erlaubt — nichts wurde geschrieben.",
  [PLAN_STAND.GRUND_FEHLT]: "Ohne Grund wird nichts geschlossen.",
  [PLAN_STAND.REFUS]: "Die Tür hat den Schritt abgelehnt.",
};

export async function planSchrittAusfuehren({ plan, schritt, von = null, drole = "", neuBerechnen = null,
  fragen = frage, ausfuehren = planAusfuehren, register = registerRepository }) {
  if (!plan || !schritt) return { ausgefuehrt: false, stand: null, text: tt("Kein Schritt."), ton: "warn" };
  // Rattacher : la pièce est RELUE avant même de poser la question — absente ou
  // close, la question n'aurait pas d'objet.
  if (schritt.tor === TOR.ZEIGER_SETZEN) {
    let f;
    try { f = await register.fuerWurzel(schritt.args && schritt.args.wurzel); } catch { f = null; }
    if (!f) return { ausgefuehrt: false, stand: PLAN_STAND.VORBEDINGUNG, ton: "warn", text: tt("Das Dokument steht nicht im Register — nichts wurde geschrieben.") };
    if (f.geloescht) return { ausgefuehrt: false, stand: PLAN_STAND.VORBEDINGUNG, ton: "warn", text: tt("Das Dokument ist gelöscht — keine Zuordnung mehr möglich.") };
  }
  const braucheGrund = schritt.tor === TOR.ZEIGER_SCHLIESSEN && !String((schritt.args && schritt.args.grund) || "").trim();
  const antwort = await fragen({
    titel: tt("Schritt ausführen?"),
    text: tt(schritt.text),
    details: [schritt.vorbedingung ? `${tt("Vorher geprüft")}: ${tt(schritt.vorbedingung)}` : "",
      schritt.tor === TOR.NEU_BERECHNEN ? "" : schritt.umkehrbar ? `${tt("Rückweg")}: ${tt(RUECKWEG_LABEL[schritt.rueckweg] || schritt.rueckweg)}` : tt("Nicht umkehrbar.")]
      .filter(Boolean).join("\n"),
    gefahr: schritt.tor === TOR.ZEIGER_SCHLIESSEN,
    okLabel: tt("Ja, diesen Schritt"),
    ...(braucheGrund ? { eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, mehrzeilig: true } } : {}),
  });
  const ja = typeof antwort === "boolean" ? antwort : !!(antwort && antwort.ok);
  if (!ja) return { ausgefuehrt: false, stand: PLAN_STAND.WARTET, text: "", ton: "info" };
  const grund = braucheGrund ? { [schritt.id]: String((antwort && antwort.text) || "").trim() } : {};
  if (braucheGrund && !grund[schritt.id]) return { ausgefuehrt: false, stand: PLAN_STAND.GRUND_FEHLT, text: tt(STAND_TEXT[PLAN_STAND.GRUND_FEHLT]), ton: "warn" };
  try {
    const r = await ausfuehren({ ...plan, schritte: [schritt] },
      { bestaetigt: [schritt.id], von, drole, neuBerechnen, grund });
    if (r.stand !== PLAN_STAND.FERTIG) {
      const refus = r.refus && (r.refus.text || r.refus.code);
      return { ausgefuehrt: false, stand: r.stand, ton: "warn",
        text: tt(STAND_TEXT[r.stand] || "Der Schritt wurde nicht ausgeführt.") + (refus ? ` (${tt(refus)})` : "") };
    }
    const e = r.erledigt[0] || {};
    const text = schritt.tor === TOR.NEU_BERECHNEN
      ? (e.gemessen ? tt("Neu berechnet — der Stand oben ist neu gelesen.") : tt("Nicht gemessen: hier ist keine Neuberechnung angeschlossen."))
      : tt("Schritt ausgeführt — im Verlauf dokumentiert.");
    return { ausgefuehrt: true, stand: r.stand, text, ton: schritt.tor === TOR.NEU_BERECHNEN && !e.gemessen ? "warn" : "ok", ergebnis: r.ergebnis };
  } catch (e) {
    return { ausgefuehrt: false, stand: PLAN_STAND.REFUS, ton: "warn",
      text: tt((e && e.message) || "Speichern fehlgeschlagen") };
  }
}

/** zeigerWiederOeffnen (le Rückweg nommé de zeigerSchliessen) : question avec
 *  motif obligatoire, puis la porte du registre, qui trace et prévient. */
export async function zeigerWiederOeffnenAusfuehren({ id, von = null, fragen = frage, repo = registerRepository }) {
  const a = await fragen({
    titel: tt("Zuordnung wieder öffnen?"),
    text: tt("Die geschlossene Zuordnung wird wieder offen."),
    details: tt("Der Zeiger bekommt seinen Autor und sein Datum zurück; wer sich darauf stützt, wird benachrichtigt. Der Grund bleibt im Verlauf."),
    eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, mehrzeilig: true },
    okLabel: tt("Wieder öffnen"),
  });
  const grund = String((a && a.text) || "").trim();
  if (!a || !a.ok) return { ausgefuehrt: false, text: "", ton: "info" };
  if (!grund) return { ausgefuehrt: false, text: tt(STAND_TEXT[PLAN_STAND.GRUND_FEHLT]), ton: "warn" };
  try {
    const r = await repo.zeigerWiederOeffnen(id, { von, grund });
    if (r && r.refus) return { ausgefuehrt: false, ton: "warn", text: tt(r.refus.text || r.refus.code || "Speichern fehlgeschlagen") };
    return { ausgefuehrt: true, ton: "ok", text: tt("Zuordnung wieder offen — im Verlauf dokumentiert.") };
  } catch (e) {
    return { ausgefuehrt: false, ton: "warn", text: tt((e && e.message) || "Speichern fehlgeschlagen") };
  }
}
