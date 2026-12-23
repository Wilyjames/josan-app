// ============================================================
//  Planspiel 1215 · H2 GESTEN — « Vertretung » (qui reprend un profil quand personne n'est là).
//  Geste existant : vertretungSetzen (src/modules/zwillingRegler/laden.js)
//    → RPC zwilling_vertretung_setzen, puis le Verlauf de l'app (logEreignis « zwilling_vertretung ») et la relecture de la
//      file (verteilungNeuLesen) ; le serveur juge (zwilling_darf_regeln : 42501 ; profil inconnu : 22023).
//  Écrans d'aujourd'hui : q6/Einstellen.jsx (VertretungElement.wahl), components/VerteilungRegler.jsx, eineSeite (TORE.vSetzen).
//  Droit lu par l'hôte : zwilling_regler_lesen → darf_regeln = rechte.reglerRegeln.
//  Probe : la matrice lue (zwilling_regler_lesen → matrix) + vorschlagFuer (vertretungVorschlag.js). Rien n'est écrit.
//  Comme la maquette V23 : la Lohnbuchhaltung reste grise ici, ni réglée ni choisie comme Vertretung (Lohn bleibt außen).
// ============================================================
import { vertretungSetzen, refusText } from "../../zwillingRegler/laden.js";
import { vorschlagFuer, VERTRETUNG_VORSCHLAG } from "../../zwillingRegler/vertretungVorschlag.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { darfRegeln, lokalNein } from "./rechte.js";
import { nurAnsehen } from "../../../lib/planspielRecht1223.js";

export const ID = "vertretung";
export const RECHT = "reglerRegeln";

export const darf = (profil, rechte) => darfRegeln(profil, rechte, RECHT);

const name = (p) => DROLE_LABEL[p] || p;
const ziel = (v) => (v == null || v === "" || v === "keine" ? null : v);

/** "" si le choix passerait ; sinon le refus. eingabe : { profil, vertretung: profil | "keine" | null } */
export function pruefen({ profil, vertretung = null } = {}) {
  const v = ziel(vertretung);
  if (!profil || !Object.prototype.hasOwnProperty.call(VERTRETUNG_VORSCHLAG, profil)) return "Dieses Profil kennt die App nicht.";
  if (profil === "lohn") return "Lohn bleibt außen: hier wird nichts eingestellt und nichts durchgespielt.";
  if (v == null) return "";
  if (!Object.prototype.hasOwnProperty.call(VERTRETUNG_VORSCHLAG, v)) return "Dieses Profil kennt die App nicht.";
  if (v === profil) return "Ein Profil vertritt sich nicht selbst.";
  if (v === "lohn") return "Lohn bleibt außen: hier wird nichts eingestellt und nichts durchgespielt.";
  return "";
}

/**
 * Probe : qui reprendrait le profil, avant et après — rien n'est écrit.
 * @param quellen { matrix: zwilling_regler_lesen().matrix ([{ profil, vertretung, abwesend }]) }
 */
export function probe(eingabe = {}, quellen = {}) {
  const nein = pruefen(eingabe);
  if (nein) return { ok: false, geschrieben: false, nein, satz: nein };
  const zeile = (Array.isArray(quellen.matrix) ? quellen.matrix : []).find((m) => m && m.profil === eingabe.profil) || null;
  const vorher = zeile ? zeile.vertretung || null : null;
  const nachher = ziel(eingabe.vertretung);
  const heute = zeile && zeile.abwesend
    ? (nachher ? ` · heute ist niemand da: ${name(nachher)} bekommt die Aufgaben` : " · heute ist niemand da: die Aufgaben bleiben ohne Vertretung")
    : "";
  return { ok: true, geschrieben: false, vorher, nachher, gelesen: !!zeile, vorschlag: zeile ? vorschlagFuer(zeile) : null,
    satz: `Probe · nichts wird gespeichert: ${name(eingabe.profil)} · ${zeile ? (vorher ? name(vorher) : "keine") : "nicht gelesen"} → ${nachher ? name(nachher) : "keine"}${heute}` };
}

/** Ja : vertretungSetzen, avec les arguments de VertretungElement.wahl (« keine » → null). */
export async function ja(eingabe = {}, { profil, rechte, setzen = null } = {}) {
  if (!darf(profil, rechte)) return lokalNein("42501", nurAnsehen("Nur die Geschäftsführung oder der Administrator kann das festlegen."));
  const nein = pruefen(eingabe);
  if (nein) return lokalNein("22023", nein);
  return (setzen || vertretungSetzen)({ profil: eingabe.profil, vertretung: ziel(eingabe.vertretung) });
}

export const neinText = (r) => (r && r.lokal ? r.text : refusText(r));
