// ============================================================
//  A3-PERSONAL (23.12.2026) — L'ÄNDERUNG D'UN CONGÉ ACCORDÉ NE SONNAIT CHEZ PERSONNE.
//
//  Le Mitarbeiter demande à raccourcir ou annuler son congé : aucun bureau ne l'apprenait, sauf en ouvrant l'écran des
//  absences. Le bureau refuse : la personne ne l'apprenait qu'en rouvrant sa liste. (Accepté : `urlaubStornieren` sonne déjà.)
//
//  Le bureau lit qui et quand, JAMAIS le motif : il reste à l'écran de qui décide. La personne lit le motif de son refus.
//  INTERRUPTEUR `abwesenheit:aenderung_glocke_1223`, AUS (une cloche neuve se voit) : absent, autre valeur ou lecture en
//  erreur = rien. Fiche docs/schalter/abwesenheit-aenderung-glocke-1223.md. Ne lève jamais.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { berlinDatum } from "../../lib/dates.js";
import { gleicherName } from "../../lib/format.js";
import { antragEntscheider } from "../antraege/logic.js";
import { notificationsRepository } from "../notifications/repository.js";

export const AENDERUNG_GLOCKE = "abwesenheit:aenderung_glocke_1223";
export function aenderungGlockeAn() { try { return schalterAn(AENDERUNG_GLOCKE) === true; } catch { return false; } }

const zeit = (von, bis) => berlinDatum(von) + (bis && bis !== von ? " – " + berlinDatum(bis) : "");

/** Une cloche par profil qui décide les congés. Pure. */
export function aenderungBeantragtGlocken(antrag) {
  const ae = antrag && antrag.aenderung;
  if (!antrag || !antrag.id || !ae || ae.status !== "offen") return [];
  const was = ae.art === "storno" ? "ganz stornieren" : `verkürzen auf ${zeit(ae.von, ae.bis)}`;
  return antragEntscheider("urlaub").map((d) => ({ an: "dispo:" + d, typ: "antrag_neu", prioritaet: "wichtig",
    id: `urlaub-aenderung:${antrag.id}:p:${d}`, titel: "Urlaub: Änderung beantragt",
    text: `${antrag.name || "Mitarbeiter"} · ${zeit(antrag.von, antrag.bis || antrag.von)} — ${was}`, ziel: { view: "abwesenheiten" } }));
}

/** La cloche du refus pour la personne ; sans fiche sûre (deux personnes du même nom), aucune. Pure. */
export function aenderungAbgelehntGlocke(antrag, { grund = "", stammdaten = null } = {}) {
  if (!antrag || !antrag.id) return null;
  const gleiche = ((stammdaten && stammdaten.mitarbeiter) || []).filter((m) => m && m.id && gleicherName(m.name, antrag.name));
  const maId = antrag.maId || (gleiche.length === 1 ? gleiche[0].id : null);
  if (!maId) return null;
  return { an: "ma:" + maId, typ: "antrag_entschieden", prioritaet: "wichtig", id: `urlaub-aenderung:${antrag.id}:ma`,
    titel: "Urlaub: Änderung abgelehnt", text: `${zeit(antrag.von, antrag.bis || antrag.von)} bleibt wie genehmigt${grund ? " — " + String(grund).trim() : ""}`,
    ziel: { tab: "antr" } };
}

const senden = (l) => Promise.resolve().then(() => notificationsRepository.sendeAlle(l)).catch((e) => console.warn("[abwesenheit] Änderung: Glocke", e));
export function aenderungBeantragtMelden(antrag, { an = aenderungGlockeAn() } = {}) {
  const l = an ? aenderungBeantragtGlocken(antrag) : [];
  return l.length ? senden(l) : null;
}
export function aenderungEntschiedenMelden(antrag, { grund = "", stammdaten = null, an = aenderungGlockeAn() } = {}) {
  const g = an ? aenderungAbgelehntGlocke(antrag, { grund, stammdaten }) : null;
  return g ? senden([g]) : null;
}
