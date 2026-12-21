// ============================================================
//  V2 · AUSFÜHRUNG · wiederaufnahme1220.js — LOT concept:v2_wiederaufnahme_1220 (20.12.2026, compte 3), concept 14.4 (l. 1043, l. 1045).
//  Fichier VOISIN de wiederaufnahme.js (qui ne change pas, et ausfuehrung/index.js non plus : ses exports restent ceux d'avant).
//  Appelé par l'écran d'exécution (ansicht/ausfuehrung/wieder1220.js) seulement quand sa clé est « an ».
//  Le stockage réel (R6) porte UN ordre par dossier : les dossiers d'un même objet sont lus comme les opérations d'une même
//  exécution (un dossier = une opération). Ce que le stockage ne porte pas — les dépendances entre ordres, un ordre « suspendu »,
//  la réception d'un message — reste « nicht gelesen » : rien n'est déduit, rien n'est suspendu en base (il faudrait une migration).
//  PUR : importe seulement wiederaufnahme.js (teilStand, wasRueckgaengig).
// ============================================================
import { teilStand, wasRueckgaengig } from "./wiederaufnahme.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const STATUS_OP = Object.freeze({ ausgefuehrt: "bestaetigt", fehler: "abgelehnt", abgelehnt: "abgelehnt", einspruch: "abgelehnt", verworfen: "abgelehnt",
  rueckgaengig: "storniert", vorschlag: "geplant", wartet_ja: "geplant", einspruch_frist: "geplant", faellig: "geplant" });

/** L'opération lue d'un dossier stocké : son statut, son retour (selon le geste : défaisable ou non ; geste inconnu → null). */
export function operationAusDossier(d, geste = null) {
  const a = d && d.auftrag && typeof d.auftrag === "object" ? d.auftrag : null;
  const status = a && STATUS_OP[a.status] ? STATUS_OP[a.status] : null;
  const art = geste && typeof geste === "object" ? (typeof geste.rueckgaengig === "function" ? "umkehrbar" : "unumkehrbar") : null;
  return { id: d && d.id ? String(d.id) : "", status, art, modul: "", abhaengig: [], schritt: "" };
}

/**
 * La reprise d'un dossier dont l'ordre est tombé, parmi les dossiers du MÊME objet (14.4) :
 *  behalten = les ordres exécutés du même objet (ils tiennent) ; ausgesetztOffen = les ordres qui attendent encore, dont la
 *  dépendance n'est pas stockée (« nicht gelesen ») ; optionen = les autres options du dossier tombé (proposer une autre voie).
 * @returns null si le dossier n'est pas tombé ; sinon { behalten: [d], wartend: [d], optionen: [name], abhaengigGelesen: false, vorschlag }
 */
export function teilStandAusDossiers(d, alle = []) {
  const op = operationAusDossier(d);
  if (op.status !== "abgelehnt") return null;
  const objekt = txt(d.objekt);
  const andere = (Array.isArray(alle) ? alle : []).filter((x) => x && x.id !== d.id && objekt && txt(x.objekt) === objekt && x.phase === "entschieden");
  const dossier = { operationen: [op, ...andere.map((x) => operationAusDossier(x)).filter((o) => o.status)] };
  const st = teilStand(dossier);
  const byId = new Map(andere.map((x) => [x.id, x]));
  const optionen = (Array.isArray(d.optionen) ? d.optionen : []).filter((o) => o && o.id !== d.gewaehlt).map((o) => txt(o.name || o.id)).filter(Boolean);
  const alt = st.vorschlaege.find((v) => v.art === "alternative" && v.fuer === op.id);
  return { behalten: st.behalten.map((id) => byId.get(id)).filter(Boolean),
    wartend: st.offen.map((id) => byId.get(id)).filter(Boolean),
    optionen, abhaengigGelesen: false, vorschlag: alt ? alt.text : "" };
}

/**
 * Un effet qui a déjà atteint quelqu'un (un message reçu) ne se retire pas en silence : une correction EXPLICITE (14.4).
 * Rien n'est envoyé : rend la situation et le texte de la correction à envoyer par un humain.
 * @returns null (rien à corriger) | { art: "korrektur_noetig"|"vor_rueckgaengig"|"nach_rueckgaengig"|"nicht_gelesen", text, zuSenden }
 */
export function korrekturStattRueckzug(d, geste = null, { wann = "" } = {}) {
  const a = d && d.auftrag && typeof d.auftrag === "object" ? d.auftrag : null;
  if (!a || (a.status !== "ausgefuehrt" && a.status !== "rueckgaengig")) return null;
  if (!geste || !txt(geste.text)) return { art: "nicht_gelesen", text: "Korrektur: nicht gelesen (Geste nicht gelesen)", zuSenden: "" };
  const zuSenden = `Korrektur: „${txt(geste.text)}“${wann ? ` vom ${wann}` : ""} gilt nicht mehr.`;
  if (a.status === "rueckgaengig") return { art: "nach_rueckgaengig", text: "Zurückgenommen; schon empfangen: nicht gelesen — was angekommen ist, braucht eine ausdrückliche Korrektur", zuSenden };
  const w = wasRueckgaengig(operationAusDossier(d, geste));
  if (w.art === "korrektur_noetig") return { art: "korrektur_noetig", text: w.text, zuSenden };
  return { art: "vor_rueckgaengig", text: "Schon empfangen: nicht gelesen — Rückgängig zieht nichts still zurück, was angekommen ist: Korrektur ausdrücklich senden", zuSenden };
}
