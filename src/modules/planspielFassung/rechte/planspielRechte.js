// ============================================================
//  PLANSPIEL-FASSUNG · RECHTE — QUI PEUT QUOI DANS LE PLANSPIEL (ordre du Chef, 23.12.2026 ; contrat RECHTE-PLANSPIEL-1223.md, C2-ANTWORTEN).
//  Une seule source pour les portes de l'app (geste/, antwort/, regeln/) et pour la page (RECHTE.planspiel) : la table vivante des droits
//  (lib/rechte.js : role_permissions, relue en temps réel). STANDARD ne sert que tant que le serveur ne connaît pas ces quatre droits.
//    lesen       voir la page entière            simulieren  « Übernehmen », répondre aux propositions
//    einstellen  régler, sauf ce qui est « tief »  tief       Soll, Abläufe, Motoren, Stufen : l'Administrator, et personne d'autre
//  Un geste garde en plus ses propres droits dans l'app ; le serveur juge chaque écriture. Ici rien n'est écrit.
// ============================================================
import { hatRecht, rechteAbonnieren, rechteGeladen } from "../../../lib/rechte.js";
import { verlaufAkteur } from "../../../lib/akteurKarte.js";
import { BUERO, LEITUNG } from "../direkt/rechte.js";
import { schalterAn } from "../../../lib/schalterKarte.js";
import { darfPlanen as regel, ENTSCHEIDET, PLANUNG_NUR } from "../../../lib/zwilling/planungNur1225.js";

const DREI = Object.freeze(["master", "chefin", "einsatzleiter"]);
export const STANDARD = Object.freeze({ lesen: Object.freeze([...LEITUNG, ...BUERO]), simulieren: DREI, einstellen: DREI, tief: Object.freeze(["master"]) });
export const NUR_ANSEHEN = "Nur ansehen. Freigeben kann der Administrator.";
export const NUR_ADMIN = "Das stellt nur der Administrator ein.";
export const ENTZOGEN = "Dein Recht wurde gerade geändert. Nichts wurde geschrieben. Freigeben kann der Administrator.";
export const UNGELESEN = "Dein Recht ist gerade nicht gelesen. Nichts wurde geschrieben. Bitte versuche es noch einmal.";

/** Ordre du Chef, 25.12. 13:18 : seule l'Einsatzleitung (et l'Administrator) planifie ; le Zwilling propose, les autres lui donnent une Aufgabe. La même clé que le serveur (migration 20261224019800) ; éteinte : comme hier. */
export const PLANUNG_SCHALTER = PLANUNG_NUR, PLANT_NUR = ENTSCHEIDET;   // eine Regel für die ganze App : lib/zwilling/planungNur1225.js
export function darfPlanen(profil = werJetzt(), an = schalterAn) { return regel(profil, an); }

/** Le profil connecté, jamais celui que la page montre. */
export const werJetzt = () => (verlaufAkteur() || {}).drole || null;

/** RECHTE.planspiel, le même objet que la page reçoit. Sans « lesen », rien d'autre ne vaut ; « tief » est à l'Administrator et ne se donne à personne (le serveur le refuse aussi). */
export function planspielRechte(profil = werJetzt(), recht = hatRecht) {
  const hat = (n) => { try { return !!profil && recht(`planspiel.${n}`, profil, STANDARD[n]) === true; } catch { return false; } };
  if (profil === "master") return { lesen: true, simulieren: true, einstellen: true, tief: true };   // l'Administrator a toujours les quatre, comme au serveur (planspiel_darf_fuer)
  const lesen = hat("lesen") && STANDARD.lesen.includes(profil);   // un Mitarbeiter garde sa version en texte
  return { lesen, simulieren: lesen && hat("simulieren"), einstellen: lesen && hat("einstellen"), tief: false, ...(darfPlanen(profil) ? null : { planen: false }) };   // `planen: false` : la page met « Aufgabe an Einsatzleitung » à la place
}
export const darfPlanspiel = (was, profil) => planspielRechte(profil)[was] === true;

/** Relu au serveur au moment du geste. "" : oui ; sinon la phrase, et rien ne part. Pas de réponse : non (le geste aurait besoin du même réseau). */
export async function rechtJetzt(was, { lesen = neuLesen, darf = darfPlanspiel } = {}) {
  try { if ((await lesen()) === false) return UNGELESEN; } catch (e) { console.warn("[planspiel-rechte]", e && e.message); return UNGELESEN; }
  return darf(was) ? "" : ENTZOGEN;
}
/** Quarante réglages d'un même « Übernehmen » : une lecture, pas quarante. Un échec n'est jamais gardé. */
const GILT_MS = 2000; let gelesenAm = -GILT_MS;
async function neuLesen() {
  if (Date.now() - gelesenAm < GILT_MS && rechteGeladen()) return true;
  await (await import("../../planspiel1215/host/plan1222/ville-fristen/rechte.js")).rechteNeuLesen();
  if (!rechteGeladen()) return false;
  gelesenAm = Date.now(); return true;
}

/**
 * Un réglage du catalogue (plan1222/regler) est-il « tief » ? Objectifs, Abläufe, autonomie, seuils et conduite du réseau : oui.
 * Délais, remplaçants, responsables et répartition : non. Une sorte inconnue est « tief » : une porte neuve s'ouvre exprès, jamais par oubli.
 */
export const EINFACH = Object.freeze(["frist", "vertretung", "traeger", "verteilung"]);
export const istTief = (id) => !EINFACH.includes(String(id || "").split(".")[0]);

/** Appelle `f` quand les quatre droits de `profil()` ont vraiment changé (une lecture pose le catalogue, puis la table : on attend la fin). */
export function aufAenderung(f, profil = werJetzt, { abonnieren = rechteAbonnieren, rechte = planspielRechte } = {}) {
  let alt = JSON.stringify(rechte(profil())), wartet = false, lebt = true;
  const ab = abonnieren(() => { if (wartet) return; wartet = true; queueMicrotask(() => { wartet = false; if (!lebt) return; const r = rechte(profil()), t = JSON.stringify(r); if (t === alt) return; alt = t; f(r); }); });
  return () => { lebt = false; ab(); };
}

/** La marque « l'app écoute » dans sessionStorage suit le droit : la page dessine son bouton avec elle. Rend la fonction qui l'enlève. */
export function markeFolgen(marke, was, { rechte = planspielRechte, abonnieren = rechteAbonnieren } = {}) {
  const setz = (an) => { try { if (an) window.sessionStorage.setItem(marke, "1"); else window.sessionStorage.removeItem(marke); } catch { /* sans mémoire : la page garde son bouton caché */ } };
  setz(rechte(werJetzt())[was]); return aufAenderung((r) => setz(r[was]), werJetzt, { rechte, abonnieren });
}

/** L'hôte → la page : { von: 'josan-app', art: 'rechte', planspiel } dès qu'elle est prête, puis à chaque changement, sans recharger. */
export function rechteAnschliessen({ rahmen, profil, fenster = window, rechte = planspielRechte, abonnieren = rechteAbonnieren }) {
  const senden = () => { const s = rahmen(); try { if (s) s.postMessage({ von: "josan-app", art: "rechte", planspiel: rechte(profil) }, fenster.location.origin); } catch { /* la page est partie */ } };
  const hoeren = (e) => { if (e.origin === fenster.location.origin && e.data && e.data.von === "josan-planspiel" && e.data.art === "bereit" && e.source === rahmen()) senden(); };
  fenster.addEventListener("message", hoeren);
  const ab = aufAenderung(senden, () => profil, { abonnieren, rechte });
  return () => { fenster.removeEventListener("message", hoeren); ab(); };
}
