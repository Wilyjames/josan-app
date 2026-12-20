// ============================================================
//  Z1 · N3 (13.12.2026) — reste de la ligne 339, part (1) : LA TRACE DU VERLAUF DANS L'ÉCRAN DE L'OBJET (clé n3:q2_reste_1213).
//  L'écran du Zwilling d'un objet, c'est le « Faden » de la bande (conceptReste/BandReste.jsx, C16) : un fait ouvre le fil
//  de sa Schicht. Ici, sous la clé, ce fil reçoit en plus les gestes du Verlauf de l'app qui touchent CETTE Schicht —
//  le lien pur de t7 (q5t7/gesteObjekt.js : spurFuerObjekt, kurzHash de « schicht:<semaine>|<bloc>|<jour> » et de la clé
//  LN « <semaine>|<bloc>|<jour> »). La Schicht du fil est désignée par son `sid` ; les cellules du plan qui portent ce
//  sid donnent la semaine, le bloc et le jour.
//  Ce qui sort, par geste : l'heure, le module, le libellé allemand de l'action. JAMAIS l'auteur, le détail, le motif,
//  l'avant/après — ni rien de la paie, des absences, du Zeitbefund, d'un accident ou d'une maladie : seuls les domaines
//  Einsatzsteuerung, Durchführung et LN sont lus, et un geste dont l'action en parle est écarté (en plus du filtre t7).
//  AUS (ou une autre sorte d'objet que la Schicht) : aucune lecture, le fil d'hier à l'octet.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { kurzHash } from "../../zwillingZustand/assistenten.js";
import { spurFuerObjekt } from "../q5t7/gesteObjekt.js";
import { aktionLabel } from "../../verlauf/aktionen.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { berlinTag } from "../../../lib/dates.js";
import { objektSchluesselAn, schichtKette } from "../../zwillingZustand/objektSchluessel1213.js";

/** Les domaines lus pour une Schicht — aucun autre (jamais lohn*, abwesenheit, zeitbefund, arbeitsunfall, personalakte). */
export const SPUR_DOMAENEN = Object.freeze(["planung", "durchfuehrung", "ln"]);
const MODUL = Object.freeze({ planung: "Einsatzsteuerung", durchfuehrung: "Durchführung", ln: "Leistungsnachweise" });
const NIE = /abwesen|urlaub|krank|(^|_)au(_|$)|zeitbefund|unfall|gesund|diagnos|lohn|gehalt|personalakte|abzug/i;
/** Le fil reste lisible : les gestes les plus récents seulement. */
export const SPUR_MAX = 12;

const txt = (x) => (typeof x === "string" || typeof x === "number" ? String(x).trim() : "");

/** Les objets du Zwilling (forme t7) d'une Schicht du fil : la Schicht et son LN, pour chaque cellule qui porte ce sid. */
export function spurObjekteFuer(objekt, schichten) {
  if (!objekt || objekt.art !== "schicht" || !txt(objekt.sid)) return [];
  const out = new Map();
  for (const s of Array.isArray(schichten) ? schichten : []) {
    if (!s || txt(s.sid) !== txt(objekt.sid)) continue;
    const k = schichtKette(s.weekTag, s.block, s.tag);
    if (!k) continue;
    const sch = { objekt_art: "schicht", objekt_ref: kurzHash(k) };
    const ln = { objekt_art: "ln", objekt_ref: kurzHash(k.slice("schicht:".length)) };
    out.set(`s:${sch.objekt_ref}`, sch);
    out.set(`l:${ln.objekt_ref}`, ln);
  }
  return [...out.values()];
}

/** Les lignes du fil (forme objektFaden) pour les gestes du Verlauf qui touchent ces objets — sans auteur, sans détail. */
export function verlaufSpurZeilen(eintraege, ziele, uebersetzen = (x) => x) {
  const l = Array.isArray(eintraege) ? eintraege.filter((e) => e && SPUR_DOMAENEN.includes(txt(e.domaene).toLowerCase()) && !NIE.test(txt(e.aktion))) : [];
  const gesehen = new Set();
  const out = [];
  for (const z of Array.isArray(ziele) ? ziele : []) {
    for (const g of spurFuerObjekt(l, z)) {
      const k = `${g.domaene}|${g.aktion}|${g.ts}`;
      if (gesehen.has(k) || !g.ts) continue;
      gesehen.add(k);
      const text = aktionLabel(g.aktion, uebersetzen);
      if (!text) continue;
      out.push({ zeit: g.ts, tag: berlinTag(g.ts) || String(g.ts).slice(0, 10), art: "verlauf", modul: `Verlauf · ${MODUL[g.domaene] || "App"}`, text });
    }
  }
  out.sort((a, b) => (a.zeit < b.zeit ? 1 : a.zeit > b.zeit ? -1 : 0));
  return out.slice(0, SPUR_MAX);
}

/** Le fil d'hier + les gestes du Verlauf, dans l'ordre du temps. `zeilen` null → le fil d'hier, tel quel. */
export function mitVerlaufSpur(faden, zeilen) {
  if (!faden || !Array.isArray(zeilen)) return faden;
  const t = (x) => { const v = Date.parse(String(x.zeit || "")); return Number.isFinite(v) ? v : 0; };
  const eintraege = [...faden.eintraege, ...zeilen].sort((a, b) => (t(b) - t(a)) || String(a.art).localeCompare(String(b.art)));
  return { ...faden, eintraege, verlauf: { gelesen: true, anzahl: zeilen.length } };
}

// ---- lecture (sous la clé) -------------------------------------------------------------------------------------------
let CACHE = null;   // { [domaene]: entrées } — la dernière lecture, partagée par les fils ouverts
/** Banc et scène : poser le Verlauf lu (null : vider). */
export function _verlaufSpurSetzen(nachDomaene) { CACHE = nachDomaene && typeof nachDomaene === "object" ? { ...nachDomaene } : null; }
let LESER = null;   // banc et scène : un lecteur posé à la place de verlaufListe (null : le vrai)
export function _verlaufSpurLeserFuerBank(fn) { LESER = typeof fn === "function" ? fn : null; }
const ausCache = () => (CACHE ? SPUR_DOMAENEN.flatMap((d) => (Array.isArray(CACHE[d]) ? CACHE[d] : [])) : null);

/** Lit les trois domaines (le serveur reste juge des droits : verlauf_seite) ; une lecture qui échoue compte pour vide. */
export async function verlaufSpurLesen({ lesen = LESER || verlaufListe } = {}) {
  const teile = await Promise.all(SPUR_DOMAENEN.map((d) => Promise.resolve().then(() => lesen(d)).then((x) => (Array.isArray(x) ? x : []), () => [])));
  CACHE = Object.fromEntries(SPUR_DOMAENEN.map((d, i) => [d, teile[i]]));
  return ausCache();
}

/**
 * Les lignes de trace d'un objet du fil, ou null (clé AUS, pas une Schicht, rien lu encore : le fil d'hier).
 * @param objekt     l'objet ouvert du fil ({ art, sid, name }) ou null
 * @param schichten  planSchichten(...) — pour retrouver semaine / bloc / jour du sid
 */
export function useObjektVerlaufSpur(objekt, schichten, { an = objektSchluesselAn, lesen = null, uebersetzen } = {}) {
  const ein = !!an() && !!objekt && objekt.art === "schicht";
  const ziele = useMemo(() => (ein ? spurObjekteFuer(objekt, schichten) : []), [ein, objekt && objekt.sid, schichten]); // eslint-disable-line react-hooks/exhaustive-deps
  const [eintraege, setEintraege] = useState(() => ausCache());
  const schluessel = ziele.map((z) => z.objekt_ref).join(",");
  useEffect(() => {
    if (!ein || !schluessel) return undefined;
    let aus = false;
    verlaufSpurLesen(lesen ? { lesen } : {}).then((l) => { if (!aus) setEintraege(l); }, () => {});
    return () => { aus = true; };
  }, [ein, schluessel]); // eslint-disable-line react-hooks/exhaustive-deps
  return useMemo(() => (ein && ziele.length && Array.isArray(eintraege) ? verlaufSpurZeilen(eintraege, ziele, uebersetzen) : null), [ein, ziele, eintraege, uebersetzen]);
}
