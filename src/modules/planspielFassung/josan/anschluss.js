// ============================================================
//  PLANSPIEL-FASSUNG · « FRAGE AN JOSAN » (ligne 28, lot L7, 23.12.2026) — le côté de l'app.
//  La page (iframe de la même origine) envoie UNE phrase ; l'app ouvre son vrai assistant, la phrase écrite dans le champ. La personne la
//  relit et touche « Fragen » : rien n'est envoyé ni exécuté d'ici, les droits et les réponses restent ceux de l'assistant.
//  Le Retour du navigateur ramène à la page. Reprend planspiel:karte_josan_frage_1222.
//
//  L'hôte (ligne 2) appelle `josanAnschliessen({ rahmen: () => iframe.contentWindow })` quand il monte la page, et la fonction rendue quand il la quitte.
//  Aller  : { art: 'josan-frage', nr, text }          (page → app)
//  Retour : { art: 'josan-antwort', nr, ok, grund? }  (app → page, pour que la page dise ce qui s'est passé)
//  EIN KOPF (S7-EINS, clé josan:zwilling_eins_1223 ; AUS : rien de ceci) :
//   · la question porte aussi le cas ouvert, `fall: { id, titel }` : la réponse en parle (./post.js, ./kopf.js) ;
//   · Josan ouvre UN cas : après chaque 'gezeigt' de la page, { von: 'josan-app', art: 'josan-ziel', ziel } jusqu'à ce qu'elle réponde { art: 'josan-ziel-da' }.
// ============================================================
import { harmlos } from "../host/harmlos.js";
import { startFrageLegen } from "../../assistent/startFrage.js";
import { adresseBauen } from "../../../lib/navigation/adresse.js";
import { zwillingEinsAn } from "./schalter.js";
import { auftragLegen } from "../../assistent/auftragPost.js";
import { loesungAn } from "../../../lib/assistent/wissen/fragen/loesungSchalter1224.js";
import { vorschlagNehmen, fallAus, fallLegen, zielSehen, zielErledigt, ZIEL_ART, ZIEL_DA } from "./post.js";
import { stadtStimmeAn } from "../stadtStimme/schalter.js";
import { stadtFrageStellen, stadtFrageWeg } from "../../wilyPlattform1224/stadtFrage.js";
import { durch } from "../../../lib/appRuht.js";
import { dossierAn, dossierHeim, DOSSIER_ZURUECK } from "./dossierPost.js";

export const JOSAN_FRAGE = "josan-frage";
export const JOSAN_ANTWORT = "josan-antwort";
export const FRAGE_MAX = 300;

/** Une phrase propre, ou "" : du texte, pas vide, pas plus long que le maximum. */
export function frageAus(d) {
  if (!d || typeof d !== "object" || d.art !== JOSAN_FRAGE || typeof d.text !== "string") return "";
  const t = d.text.replace(/\s+/g, " ").trim();
  return t.length <= FRAGE_MAX ? t : "";
}

/** Ouvre l'assistant de l'app, la phrase dans son champ. false : rien n'est ouvert et rien ne reste déposé. */
export function assistentOeffnen(text, fenster, legen = startFrageLegen) {
  if (!legen(text)) return false;
  try {
    fenster.history.pushState(fenster.history.state, "", adresseBauen({ view: "assistent" }));
    fenster.dispatchEvent(new fenster.PopStateEvent("popstate", { state: null }));
    return true;
  } catch { legen(""); return false; }
}

/** Écoute la page. Seuls comptent un message de NOTRE origine et venu de NOTRE iframe. Rend la fonction qui arrête l'écoute. */
export function josanAnschliessen({ rahmen, fenster = window, oeffnen = assistentOeffnen, einsAn = zwillingEinsAn, aelter = null, stimmeAn = stadtStimmeAn, ueberStadt = stadtFrageStellen }) {
  const zielHoeren = (e) => {
    const d = e.data, seite = rahmen(); if (!seite || e.source !== seite) return;
    if (d.art === ZIEL_DA) { const z = zielSehen(); zielErledigt(); if (z && z.dossier && d.dossier !== true && aelter) aelter(z.dossier); return; }   // une page restée ouverte d'avant accuse le dossier sans le connaître : l'app le dit (LOTS-VILLE, 25.12.)
    const ziel = d.von === "josan-planspiel" && d.art === "gezeigt" ? zielSehen() : null; if (!ziel) return;
    try { seite.postMessage(harmlos({ von: "josan-app", art: ZIEL_ART, ziel }), fenster.location.origin); } catch { /* la page est déjà partie */ }
  };
  /** FONCTIONS-2 25.12 : was die Stadt nicht weiß, fragt das Fenster « Wily » über ihr ; der Fall reist mit. false : kein Fenster da, der Weg von vorher. */
  const ueber = (text, d) => { if (einsAn()) fallLegen(fallAus(d)); if (ueberStadt(text, d.gesprochen === true) !== true) return false; durch(8000); return true; };
  const hoeren = (e) => {
    if (e.origin === fenster.location.origin && e.data && (e.data.art === ZIEL_DA || e.data.art === "gezeigt")) { if (einsAn() || (zielSehen() || {}).dossier || (zielSehen() || {}).sache) zielHoeren(e); return; }   // un dossier part avec sa propre clé (zwilling:dossier_1225), sans attendre celle du « seul Josan »
    if (e.origin === fenster.location.origin && e.data && e.data.kanal === "josan-planspiel" && e.data.art === DOSSIER_ZURUECK) { const r = rahmen(); if (r && e.source === r && dossierAn()) import("../../../lib/zwilling/loesen/ausfuehren.js").then((m) => m.werJetzt(), () => null).then(async (w) => { const { fallHeim } = await import("../../../lib/vierApps/oeffnen.js"); if (!fallHeim(e.data.dossier, w)) dossierHeim(e.data.dossier, fenster, w); }); return; }
    if (e.origin !== fenster.location.origin || !e.data || e.data.art !== JOSAN_FRAGE) return;
    const seite = rahmen(); if (!seite || e.source !== seite) return;
    const text = frageAus(e.data), auftrag = text && loesungAn() ? vorschlagNehmen(text) : "", ok = !!text && ((stimmeAn() && ueber(auftrag || text, e.data)) || (auftrag ? oeffnen(auftrag, fenster, (satz) => auftragLegen({ satz })) : oeffnen(text, fenster)) === true); if (ok && einsAn()) fallLegen(fallAus(e.data));
    try { seite.postMessage(harmlos({ art: JOSAN_ANTWORT, nr: e.data.nr, ok, ...(ok ? {} : { grund: text ? "nicht_geoeffnet" : "frage_ungueltig" }) }), fenster.location.origin); } catch { /* la page est déjà partie */ }
  };
  fenster.addEventListener("message", hoeren);
  return () => { fenster.removeEventListener("message", hoeren); stadtFrageWeg(); };
}
