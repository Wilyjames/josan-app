// ============================================================
//  Planspiel 1215 · H2 GESTEN — « Wie selbstständig bei diesem Signal » : le niveau d'autonomie 1–5 d'UNE ligne du
//  catalogue du jumeau (zwilling_katalog), demandé par la Chefin le 16.12.
//  Geste existant : reglerPorten().autonomieSetzen (src/modules/zwillingRegler/etape7/stand.js)
//    → RPC zwilling_autonomie_setzen (p_id, p_stufe, p_grund), puis le Verlauf de l'app (logEreignis « zwilling_autonomie ») ;
//      le serveur écrit aussi zwilling_regler_verlauf (art « autonomie ») et juge : 42501 (pas la Geschäftsführung),
//      23514 (au-dessus de la Grenze), 23P01 (pas assez de Verlauf mesuré), 0A000 (Stufe 5), 55000 (Regler aus).
//  Écran d'aujourd'hui : etape7/ReglerSeite.jsx (Autonomie.setze) et reglerPremium/AutonomiePremium.jsx : { id, stufe }.
//  Droit lu par l'hôte : zwilling_autonomie_lesen → darf_autonomie (Geschäftsführung seule) = rechte.autonomieDarf.
//  LE DROIT SERVEUR GAGNE : chefin seule. L'Administrator voit, mais ne règle pas.
//  Probe : la ligne déjà lue (stufe, grenze) ; rien n'est écrit. Lohn : jamais réglé ici (Grenze 1, gris chez l'hôte).
// ============================================================
import { reglerPorten, refusText, REFUS, STUFEN } from "../../zwillingRegler/etape7/stand.js";
import { darfRegeln, lokalNein } from "./rechte.js";
import { nurAnsehen } from "../../../lib/planspielRecht1223.js";

export const ID = "autonomie";
export const RECHT = "autonomieDarf";
export const PROFILE = Object.freeze(["chefin"]);   // zwilling_autonomie_setzen : zwilling_regler_leitung = 'chefin'
export const NUR_GF = "Nur die Geschäftsführung stellt das ein.";
export const LOHN_SATZ = "Lohn bleibt immer bei dir: immer Stufe 1.";

export const darf = (profil, rechte) => darfRegeln(profil, rechte, RECHT, PROFILE);

const ID_RE = /^[A-Za-z0-9_:.-]{1,120}$/;
const stufeName = (n) => (STUFEN.find((s) => s.n === n) || {}).name || "";

/** La lecture (zwilling_autonomie_lesen) : { lesen } ou la réponse elle-même ; null si pas lue ou en échec. */
export function lesungAus(quellen) {
  if (!quellen || typeof quellen !== "object") return null;
  const l = quellen.lesen !== undefined ? quellen.lesen : quellen;
  return l && !l.fehler && Array.isArray(l.zeilen) ? l : null;
}

/** La ligne lue pour cet id (ou null). */
export function zeileVon(lesen, id) {
  const l = lesungAus(lesen);
  return l ? l.zeilen.find((z) => z && z.id === id) || null : null;
}

const lohnZeile = (z) => !!z && (z.m === "lohn" || z.d === "lohn" || (Array.isArray(z.v) && z.v[0] === "lohn"));

/** { code, text } du premier contrôle qui refuse, dans l'ordre du serveur ; null si rien. */
export function pruefenMitCode({ id, stufe } = {}, lesen = null) {
  if (typeof id !== "string" || !ID_RE.test(id)) return { code: "22023", text: "Diese Zeile kennt die App nicht." };
  if (!Number.isInteger(stufe) || stufe < 1 || stufe > 5) return { code: "22023", text: "Bitte eine Stufe von 1 bis 5 wählen." };
  const z = zeileVon(lesen, id);
  if (lohnZeile(z)) return { code: "23514", text: LOHN_SATZ };
  if (stufe === 5) return { code: "0A000", text: REFUS["0A000"] };   // comme le serveur (clé Stufe 5 éteinte) et stand.js
  if (z && typeof z.grenze === "number" && stufe > z.grenze) return { code: "23514", text: REFUS["23514"] };
  if (z && z.stufe === stufe) return { code: "22023", text: "Diese Stufe gilt schon." };
  return null;
}

/** "" si le geste passerait les contrôles de l'écran ; sinon le texte du refus. */
export const pruefen = (eingabe = {}, lesen = null) => { const r = pruefenMitCode(eingabe, lesen); return r ? r.text : ""; };

/**
 * Probe : la ligne lue, avant → après ; rien n'est écrit, aucun port n'est appelé.
 * @param quellen { lesen: zwilling_autonomie_lesen() } ou la réponse elle-même ({ zeilen, darf_autonomie })
 */
export function probe(eingabe = {}, quellen = {}) {
  const lesen = lesungAus(quellen);
  const nein = pruefen(eingabe, lesen);
  if (nein) return { ok: false, geschrieben: false, nein, satz: nein };
  const z = zeileVon(lesen, eingabe.id);
  const vorher = z && typeof z.stufe === "number" ? z.stufe : null;
  const vorText = vorher == null ? "nicht gelesen" : `Stufe ${vorher} · ${stufeName(vorher)}`;
  return { ok: true, geschrieben: false, vorher, nachher: eingabe.stufe, grenze: z ? z.grenze ?? null : null,
    satz: `Probe · nichts wird gespeichert: ${vorText} → Stufe ${eingabe.stufe} · ${stufeName(eingabe.stufe)}` };
}

/** Ja : reglerPorten().autonomieSetzen({ id, stufe }), comme l'écran Regler d'aujourd'hui. */
export async function ja(eingabe = {}, { profil, rechte, porten = null, lesen = null } = {}) {
  if (!darf(profil, rechte)) return lokalNein("42501", nurAnsehen(NUR_GF));
  const nein = pruefenMitCode(eingabe, lesen);
  if (nein) return lokalNein(nein.code, nein.text);
  return (porten || reglerPorten()).autonomieSetzen({ id: eingabe.id, stufe: eingabe.stufe });
}

export const neinText = (r) => (r && r.lokal ? r.text : refusText(r));
