// ============================================================
//  Q6 (04.11.2026, décision du propriétaire) · AUD-D20-G5-009 (g5.json) —
//  « construire la liste « Meine Unterschriften » dans l'app MA ».
//
//  Mesuré : le Mitarbeiter signe dans l'app (Leistungsnachweise, Checklisten,
//  Kontrollen ; la PSA se confirme Schicht par Schicht) et ne retrouvait ses
//  signatures nulle part en liste.
//
//  CE FICHIER EST PUR et ne lit RIEN de neuf : il reçoit ce que l'écran du
//  Mitarbeiter tient déjà — `maDokumente` (les chaînes que maKatalog lui
//  rend, par ses propres droits) et `psaq` (ses confirmations PSA) — et n'en
//  garde que SES signatures :
//   · une signature à son `maId` (celui que le serveur pose, unterschriftKennung) ;
//   · sans `maId`, une signature à son nom — jamais celle donnée « auf dem
//     Gerät des Sakra » (`geraet`) : c'est le client qui signe alors.
//  `undefined` en entrée = pas encore lu → `{ gemessen: false }`, jamais une
//  liste vide qui dirait « rien signé ».
// ============================================================
import { normDokument, aktuelleVersion } from "../../lib/dokument/objekt.js";
import { wortDerVorlage } from "../../lib/sakra-mappe.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { anzeigeTag, dayDate, isoDay } from "../../lib/dates.js";
import { clean, gleicherName } from "../../lib/format.js";

/** MA-3 (23.12) : le jour de la Schicht, pas le nom interne de la semaine (« 21.12-27.12.26 »). */
const schichtAm = (f) => { const d = dayDate(f.w.monday, f.e.tag); return d ? "Schicht am " + anzeigeTag(isoDay(d)) : f.w.tag || ""; };

/** Est-ce SA signature ? */
export function istMeineUnterschrift(u, person = {}) {
  if (!u) return false;
  const maId = clean(person && person.maId);
  if (clean(u.maId)) return !!maId && clean(u.maId) === maId;
  if (clean(u.geraet)) return false;
  return !!clean(person && person.name) && !!gleicherName(u.name, person.name);
}

const zeitraumText = (z) => {
  if (!z || typeof z !== "object") return "";
  const von = anzeigeTag(z.von), bis = anzeigeTag(z.bis);
  return von && bis && von !== bis ? `${von} – ${bis}` : von || bis || "";
};

/**
 *  @returns {{ gemessen: false } | { gemessen: true, liste: Array<{
 *    id, art, titel, zusatz, datum, datumText, status, neuere, oeffnen }> }}
 *  Une ligne par document (version) signé — la date est celle de SA dernière
 *  signature sur cette version — et une ligne par confirmation PSA. Triée du
 *  plus récent au plus ancien.
 */
export function meineUnterschriften({ dokumente, person = {}, psaq = null, weeks = null, psaStreng = false } = {}) {   // FAUTE-A2-partiels-34 (13.11) : `psaStreng` = interrupteur (lu par l'écran)
  if (!Array.isArray(dokumente)) return { gemessen: false };
  const norm = dokumente.map(normDokument).filter((d) => d && d.id);
  const ketten = new Map();
  for (const d of norm) { const w = d.wurzel || d.id; if (!ketten.has(w)) ketten.set(w, []); ketten.get(w).push(d); }
  const liste = [];
  const gesehen = new Set();
  for (const d of norm) {
    if (gesehen.has(d.id)) continue;
    const meine = d.unterschriften.filter((u) => istMeineUnterschrift(u, person));
    if (!meine.length) continue;
    gesehen.add(d.id);
    const zeit = meine.map((u) => clean(u.zeit)).sort().pop() || "";
    const aktuell = aktuelleVersion(ketten.get(d.wurzel || d.id) || [d], d.wurzel || d.id);
    liste.push({
      id: d.id, art: "dokument",
      titel: wortDerVorlage(d.vorlage) || "Dokument",
      zusatz: [d.anr ? `A-Nr. ${d.anr}` : "", d.kunde || "", zeitraumText(d.zeitraum), d.version > 1 ? `Version ${d.version}` : ""].filter(Boolean).join(" · "),
      datum: zeit, datumText: anzeigeTag(zeit) || "—",
      status: d.zustand || "",
      neuere: !!(aktuell && aktuell.id !== d.id),
      oeffnen: true,
    });
  }
  if (psaq && typeof psaq === "object") {
    const einsaetze = new Map();
    for (const w of Array.isArray(weeks) ? weeks : []) for (const e of (w ? weekEinsaetze(w) : [])) einsaetze.set(e.id, { e, w });
    for (const [eid, q] of Object.entries(psaq)) {
      if (!q || !clean(q.ts)) continue;
      if (clean(q.name) && person && clean(person.name) && !gleicherName(q.name, person.name)) continue; if (psaStreng && !istMeineUnterschrift(q, person)) continue;   // FAUTE-A2-partiels-34 : sous EIN, la PSA suit la même règle que les signatures (maId d'abord, en-tête l.13-15) — une entrée sans nom ni maId ne passe plus chez tout le monde
      const f = einsaetze.get(eid);
      liste.push({
        id: "psa:" + eid, art: "psa",
        titel: "PSA-Bestätigung",
        zusatz: f ? [clean(f.e.baustelle) !== "—" ? clean(f.e.baustelle) : "", schichtAm(f)].filter(Boolean).join(" · ") : "",
        datum: clean(q.ts), datumText: anzeigeTag(clean(q.ts)) || "—",
        status: "bestätigt", neuere: false, oeffnen: false,
      });
    }
  }
  liste.sort((a, b) => String(b.datum).localeCompare(String(a.datum)) || String(a.id).localeCompare(String(b.id)));
  return { gemessen: true, liste };
}

// 13.11.2026 · FAUTE-A2-partiels-34 — interrupteur
// read_from["ma.psa_unterschrift_streng"] = "an"
// (docs/schalter/ma-psa-unterschrift-streng.md), lu par MeineUnterschriften.jsx.
export const PSA_STRENG_SCHALTER = "ma.psa_unterschrift_streng";

