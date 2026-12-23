// ============================================================
//  R3.4 · 28.10.2026 (perf boot, coordination : priorité 1) — LE MITARBEITER
//  NE TIRE QUE SES CHAÎNES DE DOCUMENTS.
//
//  La vue du Mitarbeiter (App.jsx, `maDokQ`) lisait le catalogue ENTIER
//  (boot-bank : 8 245 Ko ; Prod 4,4 Mo) pour trois lecteurs : la Mappe du jour
//  (`dokumenteDerSchicht`, `checklisteDerSchicht`), « zur Unterschrift »
//  (`dokumenteZurUnterschrift`) et la fiche ouverte (`MaDokument`, chaîne des
//  versions comprise). Tous trois ne regardent une chaîne que si sa version
//  qui fait foi (`aktuelleVersion`) touche une Schicht de CETTE personne — par
//  `einsaetzeDesDokuments` ou, pour la Mappe, par la clé de Kasten.
//
//  LA RÈGLE (un SUR-ensemble de ce que les trois gardent, jamais moins) : une
//  chaîne est lue quand sa version qui fait foi
//    · a, dans `einsaetzeDesDokuments`, une Schicht au nom de la personne
//      (`gleicherName`, ou le nom de sa fiche Stammdaten quand `maId` est su) ;
//    · ou porte la clé de Kasten (`weekTag|block`) d'une Schicht de la personne ;
//    · ou contient une fiche nommée dans `auch` (la fiche ouverte par un lien).
//  Elle se juge sur les TÊTES DE CHOIX (dokumente_wahlkoepfe_lesen,
//  20261029160620 : id, wurzel, version, zustand, vorlage, baustelle, anr,
//  zeitraum — tout ce que la règle lit), puis les chaînes retenues se lisent
//  ENTIÈRES (dokumente_ketten_lesen). Sans la porte (démo, poste seul, porte
//  absente, refus, saisie de ce poste encore en file) : le catalogue lu comme
//  avant, réduit ICI par la même règle. Le banc r34-ma-katalog tient les trois
//  lecteurs égaux, catalogue entier ou chaînes retenues.
// ============================================================
import { dokumentAblage, DOKUMENTE_KEY } from "./ablage.js";
import { normDokument, aktuelleVersion } from "./objekt.js";
import { einsaetzeDesDokuments, isoOderLeer, tagDesEinsatzes } from "../sakra-mappe.js";
import { weekEinsaetze } from "../woche.js";
import { clean, gleicherName } from "../format.js";
import { DEMO, istTeamModus, ausstehendeSchreibungen } from "../storage.js";
import { dokumenteServerGelesen, dokumenteFrisch, _dokumenteFrischVergessen } from "./dokumenteFrisch.js"; import { koepfeHolen, kettenHolen, _seitVergessen } from "./maKatalogSeit.js";   // R3638 : la lecture serveur aboutie compte comme fraîche, pour MaDokument aussi · LOT F (11.11.2026) : têtes et chaînes relues seulement si elles ont changé

export const WAHLKOPF_FELDER = Object.freeze(["id", "wurzel", "version", "zustand", "vorlage", "baustelle", "anr", "zeitraum"]);

/** La tête de choix d'UNE fiche brute (la règle de 20261029160620, mot pour mot). */
export function dokumentWahlkopf(d) {
  if (!d || typeof d !== "object" || Array.isArray(d)) return d;
  const k = {};
  for (const f of WAHLKOPF_FELDER) if (Object.prototype.hasOwnProperty.call(d, f)) k[f] = d[f];
  return k;
}

/** Les racines des chaînes que la personne peut voir (sur-ensemble, voir en tête). */
export function maRelevanteWurzeln(data, koepfe, person = {}, auch = []) {
  const name = clean(person && person.name);
  const maId = clean(person && person.maId);
  const weeks = data && Array.isArray(data.weeks) ? data.weeks : [];
  const ma = data && data.stammdaten && Array.isArray(data.stammdaten.mitarbeiter) ? data.stammdaten.mitarbeiter : [];
  const namen = [name, ...(maId ? ma.filter((m) => m && clean(m.id) === maId).map((m) => clean(m.name)) : [])].filter(Boolean);
  const istIch = (e) => !!(e && clean(e.name) && namen.some((n) => gleicherName(e.name, n)));
  const kaesten = new Set();
  for (const w of weeks) for (const e of (w ? weekEinsaetze(w) : [])) if (istIch(e)) kaesten.add(`${clean(w.tag)}|${e.block}`);
  const offen = new Set((Array.isArray(auch) ? auch : [auch]).map(clean).filter(Boolean));
  const gruppen = new Map();
  for (const roh of Array.isArray(koepfe) ? koepfe : []) {
    const n = normDokument(roh);
    if (!n || !n.id) continue;
    const w = n.wurzel || n.id;
    if (!gruppen.has(w)) gruppen.set(w, []);
    gruppen.get(w).push(n);
  }
  const raus = new Set();
  for (const [w, kette] of gruppen) {
    if (kette.some((d) => offen.has(d.id))) { raus.add(w); continue; }
    const dok = aktuelleVersion(kette, w);
    if (!dok) continue;
    if (kaesten.has(clean(dok.baustelle))) { raus.add(w); continue; }
    const ein = einsaetzeDesDokuments(data, dok);
    if (Array.isArray(ein) && ein.some(istIch)) raus.add(w);
  }
  return raus;
}

// MA-2 · 23.12.2026 — die Wurzeln, die am KOPF nicht zu entscheiden sind. Der Plan des Mitarbeiters trägt nur seine Kästen ;
// ein Dokument am anderen Kasten derselben Baustelle nennt seine Kästen (`baustellen`) erst in der ganzen Kette, nicht im Kopf.
// Solche Ketten werden mitgelesen und DANN nach derselben Regel behalten oder weggelassen. Eng gehalten : nur ein Kasten, der
// hier leer ist, nur Tage mit eigener Schicht, nur seine A-Nummer (wenn der Kopf eine nennt), nur die letzten UNKLAR_TAGE.
export const UNKLAR_TAGE = 21;
export function maUnklareWurzeln(data, koepfe, person = {}, jetzt = new Date()) {
  const name = clean(person && person.name), seit = isoOderLeer(new Date(jetzt.getTime() - UNKLAR_TAGE * 86400000));
  const belegt = new Set(), meine = [];
  for (const w of data && Array.isArray(data.weeks) ? data.weeks : []) for (const e of (w ? weekEinsaetze(w) : [])) {
    belegt.add(`${clean(w.tag)}|${e.block}`);
    if (e && clean(e.name) && gleicherName(e.name, name)) meine.push({ tag: tagDesEinsatzes(w, e), anr: clean(e.anr).toUpperCase() });
  }
  const gruppen = new Map();
  for (const roh of Array.isArray(koepfe) ? koepfe : []) { const n = normDokument(roh); if (!n || !n.id) continue; const k = n.wurzel || n.id; if (!gruppen.has(k)) gruppen.set(k, []); gruppen.get(k).push(n); }
  const raus = new Set();
  for (const [w, kette] of gruppen) {
    const d = aktuelleVersion(kette, w), z = d && d.zeitraum;
    if (!d || !z || Array.isArray(z.tage) || !clean(d.baustelle) || belegt.has(clean(d.baustelle)) || Array.isArray(d.baustellen)) continue;
    const von = isoOderLeer(z.von), bis = isoOderLeer(z.bis), anr = clean(d.anr).toUpperCase();
    if (von && bis && bis >= seit && meine.some((e) => e.tag >= von && e.tag <= bis && (!anr || e.anr === anr))) raus.add(w);
  }
  return raus;
}

let tuerFehlt = false;
const standardRpc = async (name, args) => (await import("../../supabase.js")).supabase.rpc(name, args);

// R3.5.5 · EXT-27 · H6b (28.10.2026) — die Köpfe (ohne Argument) laufen mit dem Profil
// (lib/maStartVorladen.js) ; der ERSTE Lesevorgang nimmt sie, höchstens 15 s alt. Gleiche
// Lesung, nur früher : vorher wartete sie auf den Chunk dieses Moduls NACH dem Menü.
// Banc : __tests__/r355-ma-koepfe-vorlesen.test.js
const KOPF_FRIST_MS = 15000;
let vorgelesen = null;   // { p, am }
export function kopfVorlesen({ rpc = standardRpc } = {}) {
  if (DEMO || !istTeamModus() || tuerFehlt || vorgelesen) return false;
  const p = Promise.resolve().then(() => rpc("dokumente_wahlkoepfe_lesen")).catch((e) => ({ data: null, error: e || { message: "netz" } }));
  vorgelesen = { p, am: Date.now() };
  return true;
}
function kopfNehmen() { const v = vorgelesen; vorgelesen = null; return v && Date.now() - v.am <= KOPF_FRIST_MS ? v.p : null; }

/** Les documents du Mitarbeiter, sous la forme de `dokumentAblage.liste()`. */
export async function maDokumenteLesen({ data, person, auch = [], rpc = standardRpc } = {}) {
  const ausServer = !DEMO && istTeamModus() && !tuerFehlt
    && !ausstehendeSchreibungen().some((x) => x && x.key === DOKUMENTE_KEY);
  const vor = kopfNehmen();
  if (ausServer) {
    try {
      const kk = await koepfeHolen(rpc, vor); const k = kk.k;   // LOT F (11.11.2026) : première lecture = les portes d'avant ; ensuite la marque (maKatalogSeit.js)
      // r363.8 (Datenschutz, Schalter e16_01 EIN) : die Zeile ist der MA-Sitzung verborgen (NULL, kein Fehler) →
      // die Köpfe der EIGENEN Ketten (dokumente_ma_koepfe_lesen), die Ketten über ihre Wurzel-Ids (dokumente_ketten_der_ids).
      const ma = kk.ma;
      // (dokumente_ma_koepfe_lesen se lit dans koepfeHolen — même ordre qu'avant à la première lecture)
      if (k.error) { if (!ma && (k.status === 404 || /PGRST202|42883/.test(String(k.error.code || "")))) tuerFehlt = true; }
      else if (k.data && Array.isArray(k.data.liste)) {
        const sicher = maRelevanteWurzeln(data, k.data.liste, person, auch), unklar = maUnklareWurzeln(data, k.data.liste, person);
        const wurzeln = [...new Set([...sicher, ...unklar])];
        if (!wurzeln.length) { dokumenteServerGelesen(true); return []; }
        const v = await kettenHolen(rpc, kk, wurzeln);   // ma → dokumente_ketten_der_ids, sinon dokumente_ketten_lesen ; rien de neuf et mêmes racines → les chaînes gardées
        if (!v.error && v.data && Array.isArray(v.data.liste)) {
          dokumenteServerGelesen(true); const liste = v.data.liste.map(normDokument).filter(Boolean);
          if (wurzeln.length === sicher.size) return liste;
          const doch = maRelevanteWurzeln(data, liste, person, auch);   // jetzt mit `baustellen`
          return liste.filter((d) => { const w = d.wurzel || d.id; return sicher.has(w) || doch.has(w); });
        }
      }
    } catch { /* réseau : le catalogue, comme avant */ }
  }
  dokumenteServerGelesen(false);
  const alle = await dokumentAblage.liste();
  const wurzeln = maRelevanteWurzeln(data, alle, person, auch);
  return alle.filter((d) => { const n = normDokument(d); return n && wurzeln.has(n.wurzel || n.id); });
}

/** Lu frais : par la porte, ou par le catalogue lu frais (règle d'avant). */
export function maKatalogFrisch() { return dokumenteFrisch(); }   // R3638 : même témoin que MaDokument (dokumenteFrisch.js), lié au compte

/** Pour les bancs. */
export function _maKatalogVergessen() { tuerFehlt = false; _dokumenteFrischVergessen(); vorgelesen = null; _seitVergessen(); }
