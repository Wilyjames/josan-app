// ============================================================
//  30.10.2026 · Audit 07-B-01 — DIE EIGENEN FAHRTEN DES HANDWEGS.
//
//  Die MA-Karte « Meine Fahrgemeinschaft » las nur die bestätigten
//  Fahrgemeinschaften (`state:fahrgemeinschaften`). Eine Fahrt, in die die
//  Dispo jemanden VON HAND setzt (Bereich « Fahrten », `state:fahrgemeinschaft`),
//  erschien dort nie : der Mann las « Aktuell bist du in keiner bestätigten
//  Fahrgemeinschaft », während er im Auto eingetragen war.
//
//  Der Server liefert dem MA-Konto schon nur SEINE Fahrten (Migration
//  `20261029180700`, Projektor « fahrt ») ; hier wird nur noch ausgewählt,
//  geordnet und auf das reduziert, was die Karte zeigt — Ziel, Tag, Abfahrt,
//  Treffpunkt, ob er fährt. Keine Namen anderer, keine Adressen.
// ============================================================
import { clean, gleicherName } from "../../lib/format.js";

/** Die kommenden Fahrten, in denen `me` fährt oder mitfährt — höchstens `max`. */
export function meineHandFahrten(fahrten, { maId = null, name = "" } = {}, heuteIso = "", max = 4) {
  const id = clean(maId), n = clean(name);
  const ich = (mId, mName) => (id && clean(mId) === id) || (n && mName && gleicherName(mName, n));
  return (Array.isArray(fahrten) ? fahrten : [])
    .filter((f) => f && !f.geloescht && String(f.datum || "") >= heuteIso
      && (ich(f.fahrerId, f.fahrerName) || (f.mitfahrer || []).some((m) => m && ich(m.maId, m.name))))
    .sort((a, b) => String(a.datum).localeCompare(String(b.datum)))
    .slice(0, max)
    .map((f) => ({
      id: f.id, datum: f.datum, baustelle: f.zielOrt || f.baustelle || "",
      abfahrtZeit: f.abfahrtZeit || "", treffpunkt: f.abfahrtOrt || "",
      binFahrer: !!ich(f.fahrerId, f.fahrerName),
    }));
}
