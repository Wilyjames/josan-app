// PLAN 1222 · HAND — les gestes du Wochenplan que l'app a déjà, réunis pour « Person einplanen » (chargé à la demande). Rien de neuf n'écrit ici.
import { planSchreibenTuer } from "../../../../../lib/assistent/planTuer.js";
import { planZuruecknehmenTuer } from "../../../../../lib/assistent/planZurueck.js";
import { planBestaetigungTuer } from "../../../../assistent/planBestaetigt.js";
import { arbzgZelle, wocheMitZelle } from "../../../../assistent/arbzgZelle.js";
import { arbzgSchreibPruefung, wochenNachbarn } from "../../../../../lib/arbzgSchreiben.js";
import { kontingentZelle } from "../../../../../lib/planung/vertragsKontingent.js";
import { schonEingeplantAmTag } from "../../../../antraege/logic.js";
import { ausstehendeSchreibungen, schreibFehlerText } from "../../../../../lib/storage.js";
import { abschlussRepository } from "../../../../abschluss/repository.js";
import { notificationsRepository, schichtGlockenErledigen } from "../../../../notifications/repository.js";
import { bestaetigungRepository } from "../../../../bestaetigung/repository.js";
import { wochenStatus } from "../../../../bestaetigung/logic.js";
import { wKeySuchen } from "../../../../bestaetigung/homonymSchluessel.js";
import { logEreignis } from "../../../../../lib/verlauf.js";
import { idFuerName } from "../../../../einsatzsteuerung/logic.js";

const hilfe = { logEreignis, istGeschlossen: (mk) => abschlussRepository.istGeschlossen(mk), sende: (n) => notificationsRepository.sende(n) };
export const planSchreiben = (h) => planSchreibenTuer({ ...hilfe, ...h });
export const zurueck = (h) => planZuruecknehmenTuer({ ...hilfe, ...h });
export const bestaetigung = (fertig) => planBestaetigungTuer({ fertig, ausstehend: ausstehendeSchreibungen, text: schreibFehlerText });
export const schonDa = (woche, o, name) => !!schonEingeplantAmTag(woche, o, name);
export const monatZu = (iso) => abschlussRepository.istGeschlossen(iso.slice(0, 7));
export const idVon = (sd, name, maId) => String(maId || idFuerName(sd, name) || "");
/** Arbeitszeit et Vertrag : les deux juges du Wochenplan ; "" = passt. */
export function stundenNein({ week, block, tag, pi, name, stammdaten, drole, wochen, feld }) {
  const o = { week, bi: block, pi, d: tag, feld, wert: name, drole }, a = arbzgZelle({ ...o, wochen });
  if (!a.erlaubt) return a.grund;
  const k = kontingentZelle({ ...o, sd: stammdaten });
  return k.erlaubt ? "" : k.freigabeMoeglich ? `${k.text} Eine Freigabe gibt es nur im Wochenplan.` : k.text;
}
/** Moins de 11 h de repos avec ce geste, selon le juge de l'app (arbzgSchreiben.js) : dit AVANT le Ja, aussi à qui a droit à l'exception ou quand la porte est éteinte.
 *  "" = rien à dire. N'empêche rien de plus que l'app. */
export function ruheAchtung({ week, block, tag, pi, name, wochen, feld }) {
  const neu = wocheMitZelle(week, block, pi, tag, feld, name); if (!neu) return "";
  const { verstoesse } = arbzgSchreibPruefung({ alt: week, neu, ...wochenNachbarn(wochen, week) });
  return verstoesse.some((v) => v.name.trim().toLowerCase() === String(name).trim().toLowerCase() && v.regeln.includes("ruhe")) ? `Achtung: ${name} hat dann weniger als 11 Stunden Ruhe zwischen zwei Schichten.` : "";
}
/** Cette personne a-t-elle déjà refusé CETTE place ? → { am, grund } | null. Un refus qui porte l'empreinte d'une autre Schicht (heure, lieu changés) ne compte plus : le juge de l'app décide. */
export async function hatAbgelehnt(week, w, name, feld) {
  if (!week) return null;
  const d = (await bestaetigungRepository.list(week.tag)) || {}, O = [Number(w.block), Number(w.pi), Number(w.tag)], e = (((d.conf2 || {})[wKeySuchen(d.conf2 || {}, week.tag, name, w.maId || w.ersatzMaId || "")] || {}).schichten || {})[`b${O[0]}:t${O[2]}:p${O[1]}`];
  if (!e || e.st !== "abgelehnt") return null;
  if (e.snap) { const neu = wocheMitZelle(week, ...O, feld, name), s = neu && wochenStatus(neu, d.conf || {}, d.conf2).get(`${week.tag}_${O[0]}_${O[2]}_${O[1]}`); if (!s || s.st !== "abgelehnt") return null; }
  return { am: String(e.ts || "").slice(0, 10), grund: String(e.grund || "").trim() };
}
export async function hatZugesagt(week, w) {
  const d = (await bestaetigungRepository.list(week.tag)) || {}, s = wochenStatus(week, d.conf || {}, d.conf2 || {}).get(`${week.tag}_${Number(w.block)}_${Number(w.tag)}_${Number(w.pi)}`);
  return !!s && (s.st === "bestaetigt" || s.st === "geaendert");
}
/** Comme le Wochenplan : la demande de confirmation tombe ; l'avis « nicht mehr eingeplant » va seulement à qui avait zugesagt. */
export async function nichtMehrDabei({ maId, zugesagt, weekTag, block, tag, pi, baustelle, wi }) {
  await schichtGlockenErledigen(maId, { weekTag, block, tag });
  if (!zugesagt) return;
  await notificationsRepository.sende({ id: `schicht-entfernt:${weekTag}:${block}:${tag}:${pi}:${maId}`, an: `ma:${maId}`, typ: "schicht_entfernt", prioritaet: "kritisch", titel: "Aus Schicht entfernt",
    text: `${baustelle || "—"} — du bist für diesen Einsatz NICHT mehr eingeplant.`, ziel: { tab: "plan", wi, weekTag, block, tag } });
}
