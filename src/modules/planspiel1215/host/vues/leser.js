// ============================================================
//  PLANSPIEL 1215 · O6 VUES — les lecteurs lesen/*.js (lots O1–O4), et leurs FACTICES tant qu'ils ne sont pas fusionnés.
//  Interface du contrat : lesen<Nom>(quellen, { profil, heute }) → { stand, eintraege: [...], nichtGemessen: [...] }.
//  Les vrais lecteurs sont pris d'eux-mêmes dès qu'ils existent (import.meta.glob, eager : aucun chunk nouveau) ; sinon le
//  factice tient la place. Un factice ne rend que ce que les lectures existantes de l'écran donnent déjà ; le reste est
//  « nicht gemessen », jamais 0.
//  quellen attendues par les factices (celles que l'écran a déjà chargées, rien de neuf côté serveur) :
//   · regler    : la réponse de reglerPorten().lesen() (zwilling_regler_lesen) — fristen, ziele, darf_regeln
//   · leitstand : la réponse de useLeitstandDaten (leitstand/laden.js) — non lue par les factices (« nicht gemessen »)
//   · karte     : readFromKarte() (lib/schalterKarte.js), pour les lecteurs qui lisent la carte des clés
//  Avec l'hôte H1 fusionné, host/leser.js#alleLesen → quellenFuer donne à chaque vrai lecteur la forme qu'il attend.
// ============================================================

const FAKTISCH = "faktisch";
const zahl = (x) => (x == null || x === "" || !Number.isFinite(Number(x)) ? null : Number(x));

export const lesenAblaeufeFaktisch = () => ({ stand: FAKTISCH, eintraege: [], nichtGemessen: ["ablaeufe", "dran"] });
export const lesenSignaleFaktisch = () => ({ stand: FAKTISCH, eintraege: [], nichtGemessen: ["signale", "ereignisse"] });
export const lesenWasWaereFaktisch = () => ({ stand: FAKTISCH, eintraege: [], nichtGemessen: ["wasWaere"] });

/** Factice O3 : les Fristen du Betrieb telles que le Regler les a lues (portée « firma ») ; le reste « nicht gemessen ». */
export function lesenRegelkreisFaktisch(quellen = {}) {
  const r = quellen && quellen.regler;
  if (!r || r.fehler || !Array.isArray(r.fristen)) return { stand: FAKTISCH, eintraege: [], nichtGemessen: ["regelkreis", "fristen"] };
  const eintraege = r.fristen
    .filter((f) => f && f.aktiv !== false && (!f.portee || f.portee === "firma") && f.art && f.element)
    .map((f) => ({ art: "frist", id: `frist.${f.art}.${f.element}`, titel: f.titel || f.element, wert: zahl(f.wert), einheit: "Werktage", geste: "fristen" }));
  return { stand: FAKTISCH, eintraege, nichtGemessen: ["regelkreis"] };
}

import * as LA from "../../lesen/ablaeufe.js";
import * as LS from "../../lesen/signale.js";
import * as LR from "../../lesen/regelkreis.js";
import * as LW from "../../lesen/wasWaere.js";
import * as HOST from "../leser.js";
export const LESER_FAKTISCH = Object.freeze({
  ablaeufe: lesenAblaeufeFaktisch,
  signale: lesenSignaleFaktisch,
  regelkreis: lesenRegelkreisFaktisch,
  wasWaere: lesenWasWaereFaktisch,
});
const NAMEN = Object.freeze({ ablaeufe: "lesenAblaeufe", signale: "lesenSignale", regelkreis: "lesenRegelkreis", wasWaere: "lesenWasWaere" });

/** Les vrais lecteurs (fusion des lots O1–O4) remplacent leur factice, nom par nom. `module` : les modules lesen/*.js. */
export function leserWaehlen(module = {}) {
  const echt = {};
  for (const m of Object.values(module || {})) for (const [n, f] of Object.entries(NAMEN)) if (m && typeof m[f] === "function") echt[n] = m[f];
  return Object.freeze({ ...LESER_FAKTISCH, ...echt });
}
// 15.12 (intégration H1) : O1–O4 fusionnés → imports directs des QUATRE lecteurs nommés dans NAMEN (plus de glob : il
//  tirait aussi lesen/fiche.js et son fiche.gen.json de 1,3 Mo dans les écrans Regler et Leitstand, même clé AUS).
export const LESER_VUES = leserWaehlen({ ablaeufe: LA, signale: LS, regelkreis: LR, wasWaere: LW });

// L'hôte H1 (host/leser.js · alleLesen) donne à chaque vrai lecteur SES quellen (quellenFuer) ; pris s'il existe.
export function hostWaehlen(module = {}) {
  for (const m of Object.values(module || {})) if (m && typeof m.alleLesen === "function") return m.alleLesen;
  return null;
}
const HOST_LESEN = hostWaehlen({ host: HOST });

/** Chaque lecteur ; un lecteur qui jette = tout « nicht gemessen » pour lui. Sans `leser` explicite et avec l'hôte H1 :
 *  host.alleLesen (chaque lecteur reçoit la forme de son en-tête) ; sinon chaque lecteur reçoit `quellen` tel quel. */
export function vuesLesen(quellen, { profil = null, heute = null } = {}, leser = undefined, host = HOST_LESEN) {
  if (leser === undefined && host) {
    try { return host(quellen || {}, { profil, heute }); } catch { /* repli : les lecteurs un par un */ }
  }
  leser = leser || LESER_VUES;
  const aus = {};
  for (const [n, f] of Object.entries(leser)) {
    try {
      const r = f(quellen || {}, { profil, heute });
      aus[n] = r && Array.isArray(r.eintraege) ? { ...r, nichtGemessen: Array.isArray(r.nichtGemessen) ? r.nichtGemessen : [] } : { stand: "fehler", eintraege: [], nichtGemessen: [n] };
    } catch { aus[n] = { stand: "fehler", eintraege: [], nichtGemessen: [n] }; }
  }
  return aus;
}
