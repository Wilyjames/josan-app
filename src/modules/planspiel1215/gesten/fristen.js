// ============================================================
//  Planspiel 1215 · H2 GESTEN — « Fristen » (une Frist : sorte, élément, portée, valeur, unité ; ou l'enlever).
//  Geste existant : reglerPorten().fristSetzen (src/modules/zwillingRegler/etape7/stand.js)
//    → RPC zwilling_frist_setzen, puis le Verlauf de l'app (logEreignis « zwilling_frist ») ; le serveur juge
//      (zwilling_regler_leitung : 42501 ; valeur hors bornes : 22023).
//  Écrans d'aujourd'hui : leitstand/ReglerVoll.jsx (FristenTab.setzen) et reglerPremium/FristenPremium.jsx — mêmes arguments,
//  dont grund « Regler · Fristen ».
//  Droit lu par l'hôte : zwilling_regler_lesen → darf_regeln = rechte.reglerRegeln.
//  Probe : fristGefunden (leitstand/fristenWirken.js), la règle « la plus précise gagne », sur la liste lue + l'essai.
// ============================================================
import { reglerPorten, refusText } from "../../zwillingRegler/etape7/stand.js";
import { fristGefunden } from "../../zwillingRegler/leitstand/fristenWirken.js";
import { zielOhneHebelGrund } from "../../zwillingRegler/leitstand/ziele.js";
import { darfRegeln, lokalNein } from "./rechte.js"; import { fristKundeAn } from "../../../lib/fristKunde1222.js";

export const ID = "fristen";
export const RECHT = "reglerRegeln";
export const ARTEN = Object.freeze(["objektiv", "schritt", "relance", "vorwarnung", "veraltet"]);
export const PORTEES = Object.freeze(["firma", "projekt", "profil"]);
export const EINHEITEN = Object.freeze(["werktage", "tage", "stunden"]);
export const GRUND = "Regler · Fristen";   // le motif que l'écran d'aujourd'hui envoie

export const darf = (profil, rechte) => darfRegeln(profil, rechte, RECHT);

const norm = ({ art, element = "", portee = "firma", ref = "", wert = null, einheit = "werktage" } = {}) =>
  ({ art, element: String(element || "").trim(), portee, ref: portee === "firma" ? "" : String(ref || "").trim(), wert, einheit });

/** Les contrôles de FristenTab (dans le même ordre) ; "" si rien. wert null = enlever. */
export function pruefen(eingabe = {}) {
  const e = norm(eingabe);
  if (/lohn|paie/i.test(e.element)) return "Lohn bleibt außen: hier wird nichts eingestellt.";
  if (!ARTEN.includes(e.art) || !(PORTEES.includes(e.portee) || (e.portee === "kunde" && (e.wert == null || fristKundeAn()))) || !EINHEITEN.includes(e.einheit)) return "Diese Angabe ist nicht gültig — bitte die Auswahl prüfen.";
  if (!/^[A-Za-z0-9_#:.-]{1,120}$/.test(e.element)) return "Zuerst ein Element wählen oder eingeben.";
  if (e.portee !== "firma" && !e.ref) return "Zuerst Profil oder Projekt wählen.";
  if (e.wert == null) return "";
  const hebel = zielOhneHebelGrund(e.art, e.element);
  if (hebel) return hebel;
  const n = Number(e.wert);
  return Number.isFinite(n) && n > 0 && n <= 3650 ? "" : "Bitte einen Wert über 0 eingeben.";
}

/** La liste après l'essai (même forme que zwilling_fristen_wirksam / zwilling_regler_lesen → fristen). */
export function listeNach(liste, eingabe) {
  const e = norm(eingabe);
  const gleich = (f) => f && f.art === e.art && f.element === e.element && (f.portee || "firma") === e.portee && String(f.portee_ref || "") === e.ref;
  const rest = (Array.isArray(liste) ? liste : []).filter((f) => !gleich(f));
  return e.wert == null ? rest : [...rest, { art: e.art, element: e.element, portee: e.portee, portee_ref: e.ref, wert: Number(e.wert), einheit: e.einheit, aktiv: true, herkunft: "probe" }];
}

const EINHEIT_WORT = { werktage: "Werktage", tage: "Tage", stunden: "Std." };
const fristText = (f) => (f ? `${String(f.wert).replace(".", ",")} ${EINHEIT_WORT[f.einheit] || f.einheit}` : "Standard der App");

/**
 * Probe : quelle Frist vaudrait là où elle s'applique, avant et après — rien n'est écrit.
 * @param quellen { fristen: zwilling_regler_lesen().fristen (ou zwilling_fristen_wirksam().fristen) }
 */
export function probe(eingabe = {}, quellen = {}) {
  const nein = pruefen(eingabe);
  if (nein) return { ok: false, geschrieben: false, nein, satz: nein };
  const e = norm(eingabe);
  const liste = Array.isArray(quellen.fristen) ? quellen.fristen : [];
  const ort = e.portee === "profil" ? { profil: e.ref } : e.portee === "projekt" ? { projekt: e.ref } : e.portee === "kunde" ? { kunde: e.ref } : {};
  const vorher = fristGefunden(e.art, e.element, ort, liste);
  const nachher = fristGefunden(e.art, e.element, ort, listeNach(liste, e));
  return { ok: true, geschrieben: false, vorher, nachher, satz: `Probe · nichts wird gespeichert: ${fristText(vorher)} → ${fristText(nachher)}` };
}

/** Ja : reglerPorten().fristSetzen, avec les arguments de FristenTab.setzen. */
export async function ja(eingabe = {}, { profil, rechte, porten = null } = {}) {
  if (!darf(profil, rechte)) return lokalNein("42501", "Nur die Leitung stellt Fristen ein.");
  const nein = pruefen(eingabe);
  if (nein) return lokalNein("22023", nein);
  const e = norm(eingabe);
  return (porten || reglerPorten()).fristSetzen({ art: e.art, element: e.element, portee: e.portee, ref: e.ref, wert: e.wert, einheit: e.einheit, grund: GRUND });
}

export const neinText = (r) => (r && r.lokal ? r.text : refusText(r));
