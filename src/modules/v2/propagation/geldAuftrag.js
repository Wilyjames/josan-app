// ============================================================
//  V2 · PROPAGATION · geldAuftrag.js (compte 2, fenêtre C2-EVENTS-FACTURES, lot F8, 19.12.2026).
//  Concept §12.1, deux lignes du catalogue (ereignisse.js) qui n'avaient AUCUN lecteur :
//   · « Facture absente ou corrigée » (id `rechnung`, stand "v2") — concept l. 899 ;
//   · « Changement de commande »      (id `auftrag_geaendert`, stand "server_ohne_emitter") — concept l. 887.
//  Complète R10 (COORDINATION 1, reprise/v2-terrain-r10-1218 : panne, material_defekt, schicht_offen/ende ; sa fiche dit
//  « facture et Auftrag geändert : hors lot, compte 2 F8 »).
//
//  LECTURE SEULE. Clé `concept:v2_events_factures_1219`, livrée AUS. Aucun fichier existant modifié (moteur aktiviert :
//  même sortie qu'avant, personne n'importe ce fichier). Aucune écriture, aucun envoi, aucune frist, aucune escalade :
//  Lohn/Projekte : manuell, auf Wunsch des Chefs (propagation/voreinstellung.js MANUELL contient déjà les deux ids).
//
//  Montants : JAMAIS dans un événement. Un montant ne sort que par `rechnungSumme` → `aggregat` (sichtbarkeit.js) :
//  profils Geld seulement, et au moins 3 factures (sinon « nicht freigegeben »). Ni client, ni nom, ni notiz lus.
//  Sources (tables existantes, SELECT seul) :
//   · rechnungen (20260717300000_p4_ln_re_tables.sql:143) : id, status, storno, datum, updated_at [+ betrag pour Geld] ;
//   · rechnung_zuordnungen (même fichier :167) : rechnung_id, baustelle_id, typ, bestaetigt_am ;
//   · nachtraege (20260912220000_projekte_statistik_doku_tabellen.sql:213) : id, projekt_id, typ ;
//   · nachtrag_verlauf (même fichier :243) : nachtrag_id, nach_status, ts.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { ereignisNormalisieren } from "./ereignisse.js";
import { GELD_PROFILE, aggregat } from "./sichtbarkeit.js";
import { berlinMinuten } from "../kern/zeit.js"; import { rechtOderListe1219 } from "../../../lib/rollenRecht1219.js";   // fix:rollen_recht_1219 (AUS : RECHNUNG_LESER / AUFTRAG_LESER .includes)

export const V2_EVENTS_FACTURES_SCHALTER = "concept:v2_events_factures_1219";
export const eventsFacturesAn = () => { try { return schalterAn(V2_EVENTS_FACTURES_SCHALTER) === true; } catch { return false; } };
// A17 (C1 diagnostic de P, compte 2, 19.12) : l'id forcé `ereignis:auftrag_geaendert:projekt:<pid>` ne rejoint pas celui du serveur
// (`ereignis:sperrpause:projekt:<pid>`, art du catalogue) → un changement de commande compté deux fois. Clé AN : l'id n'est plus
// forcé, la normalisation (ereignisNormalisieren, même règle que zwilling_ereignis_melden) donne l'id du serveur → un seul fait.
// AUS (livrée) : l'id d'hier, à l'octet. Fiche docs/schalter/concept-v2-auftrag-ein-fakt-1219.md.
export const V2_AUFTRAG_EIN_FAKT_SCHALTER = "concept:v2_auftrag_ein_fakt_1219";
export const auftragEinFaktAn = () => { try { return schalterAn(V2_AUFTRAG_EIN_FAKT_SCHALTER) === true; } catch { return false; } };

// G 16 / B4.2 (K11, 23.12) : l'app écrit ses Nachträge dans state:nachtraege ; les deux tables restent vides, donc jamais aucun
// changement de commande. Clé AN : la vraie source ; storniert n'est pas une commande. AUS : les tables. Fiche docs/schalter/fix-nachtrag-quelle-1223.md.
export const NACHTRAG_QUELLE_SCHALTER = "fix:nachtrag_quelle_1223";
const nachtragQuelleAn = () => { try { return schalterAn(NACHTRAG_QUELLE_SCHALTER) === true; } catch { return false; } };
/** state:nachtraege → les deux formes qu'auftragEreignisse attend. Rien d'autre n'est gardé : ni montant, ni nom, ni notiz. */
export function nachtraegeAusState(wert) {
  let l = wert; if (typeof l === "string") { try { l = JSON.parse(l); } catch { l = null; } }
  const da = (Array.isArray(l) ? l : []).filter((n) => n && txt(n.id) && n.status !== "storniert");
  return { nachtraege: da.map((n) => ({ id: n.id, projekt_id: n.projektId, typ: n.typ })),
    verlauf: da.flatMap((n) => (Array.isArray(n.verlauf) ? n.verlauf : []).filter(Boolean).map((v) => ({ nachtrag_id: n.id, nach_status: v.nach, ts: v.ts }))) };
}

/** Qui lit quoi. Rechnung : profils Geld seulement. Auftrag geändert : les profils qui réagissent (ereignisse.js, sperrpause) + chefin. */
export const RECHNUNG_LESER = GELD_PROFILE;
export const AUFTRAG_LESER = Object.freeze(["chefin", "einsatzleiter", "projektmanager", "fahrgemeinschaft", "unterkunft", "lnb"]);

/** Nachtrag-Typ (enum nachtrag_typ) → ce qui a changé dans la commande (vocabulaire de benachrichtigung.js ; « datum » = wichtig). */
export const NACHTRAG_AENDERUNG = Object.freeze({
  zeitraum: ["datum"], stunden: ["mengen"], material: ["mengen"], budget: ["mengen"],
  funktion_fremd: ["posten"], ausfall: ["posten"], frei: ["versionen"],
});

const txt = (v) => (v == null ? "" : String(v)).trim();
/** Minutes epoch d'un timestamptz ou d'une date ISO ; null si illisible (jamais inventé). */
//  C2-RELECTURE : une heure SANS fuseau est une heure de Berlin (règle du kern), jamais celle du processus.
const OHNE_ZONE = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})(:\d{2}(\.\d+)?)?$/;
export const minuten = (v) => {
  const m = OHNE_ZONE.exec(txt(v));
  if (m) { try { return berlinMinuten(m[1], m[2]); } catch { return null; } }
  const t = Date.parse(txt(v)); return Number.isFinite(t) ? Math.floor(t / 60000) : null;
};

/**
 * Les événements « Rechnung » (concept : facture absente ou corrigée). Sans montant, sans client.
 *  · storno = true → corrigée (Gutschrift) ;
 *  · status « offen » sans Zuordnung confirmée → non rapprochée (un Vorschlag non confirmé est dit tel quel) ;
 *  · `baustellen` (ids de chantiers avec des vacations, fournis par l'appelant) sans aucune facture rapprochée → absente.
 *    Sans `baustellen` : la facture absente n'est pas cherchée, `fehlend` le dit.
 */
export function rechnungEreignisse({ rechnungen = [], zuordnungen = [], baustellen = null } = {}) {
  const roh = [];
  const zu = Array.isArray(zuordnungen) ? zuordnungen : [];
  const bestaetigt = (rid) => zu.some((z) => txt(z.rechnung_id) === rid && txt(z.bestaetigt_am));
  const vorschlag = (rid) => zu.some((z) => txt(z.rechnung_id) === rid && !txt(z.bestaetigt_am));
  for (const r of Array.isArray(rechnungen) ? rechnungen : []) {
    const id = txt(r && r.id);
    if (!id) continue;
    const zeit = minuten(r.updated_at) ?? minuten(r.datum);
    if (r.storno === true) {
      roh.push({ typ: "rechnung", id: `ereignis:rechnung:rechnung:${id}`, objektArt: "rechnung", objektRef: id, aenderung: ["storno"],
        text: "Rechnung storniert: Gutschrift und Zuordnung prüfen", zeit, kanal: "lesen" });
    } else if (txt(r.status) === "offen" && !bestaetigt(id)) {
      roh.push({ typ: "rechnung", id: `ereignis:rechnung:rechnung:${id}`, objektArt: "rechnung", objektRef: id, aenderung: ["zuordnung"],
        text: vorschlag(id) ? "Rechnung offen: Zuordnungsvorschlag wartet auf Bestätigung" : "Rechnung offen: keiner Baustelle zugeordnet", zeit, kanal: "lesen" });
    }
  }
  const fehlend = [];
  if (Array.isArray(baustellen)) {
    const gedeckt = new Set(zu.filter((z) => txt(z.bestaetigt_am)).map((z) => txt(z.baustelle_id)));
    for (const b of [...new Set(baustellen.map(txt).filter(Boolean))].sort()) {
      if (!gedeckt.has(b)) roh.push({ typ: "rechnung", id: `ereignis:rechnung:baustelle:${b}`, objektArt: "baustelle", objektRef: b, aenderung: ["fehlt"],
        text: "Baustelle mit Schichten ohne bestätigte Rechnung", zeit: null, kanal: "lesen" });
    }
  } else fehlend.push("Baustellen mit Schichten nicht gelesen: fehlende Rechnungen nicht gesucht");
  return { ereignisse: roh.map(ereignisNormalisieren).filter(Boolean), fehlend };
}

/**
 * Les événements « Auftrag geändert » (concept : changement de commande). Un Nachtrag passé à « genehmigt » = une nouvelle
 * version de la commande. Un événement par projet : la dernière version (1 + nombre de Nachträge genehmigt), ce qui a changé,
 * le moment. Sans montant, sans nom, sans notiz.
 */
export function auftragEreignisse({ nachtraege = [], verlauf = [], einFakt = auftragEinFaktAn() } = {}) {
  const nt = new Map((Array.isArray(nachtraege) ? nachtraege : []).filter((n) => n && txt(n.id) && txt(n.projekt_id)).map((n) => [txt(n.id), n]));
  const jeProjekt = new Map();
  const zeilen = (Array.isArray(verlauf) ? verlauf : []).filter((v) => v && txt(v.nach_status) === "genehmigt" && nt.has(txt(v.nachtrag_id)))
    .map((v) => ({ n: nt.get(txt(v.nachtrag_id)), zeit: minuten(v.ts) }))
    .sort((a, b) => (a.zeit ?? 0) - (b.zeit ?? 0) || txt(a.n.id).localeCompare(txt(b.n.id)));
  for (const { n, zeit } of zeilen) {
    const pid = txt(n.projekt_id);
    const p = jeProjekt.get(pid) || { nachtraege: new Set(), aenderung: new Set(), zeit: null };
    if (p.nachtraege.has(txt(n.id))) continue;   // genehmigt deux fois : une seule version
    p.nachtraege.add(txt(n.id));
    for (const a of NACHTRAG_AENDERUNG[txt(n.typ)] || ["versionen"]) p.aenderung.add(a);
    if (zeit != null && (p.zeit == null || zeit > p.zeit)) p.zeit = zeit;
    jeProjekt.set(pid, p);
  }
  const out = [];
  for (const pid of [...jeProjekt.keys()].sort()) {
    const p = jeProjekt.get(pid);
    out.push(ereignisNormalisieren({ typ: "auftrag_geaendert", ...(einFakt ? {} : { id: `ereignis:auftrag_geaendert:projekt:${pid}` }), objektArt: "projekt", objektRef: pid,
      version: 1 + p.nachtraege.size, aenderung: [...p.aenderung].sort(), zeit: p.zeit, kanal: "lesen",
      text: `Auftrag geändert: ${p.nachtraege.size} genehmigte${p.nachtraege.size === 1 ? "r" : ""} ${p.nachtraege.size === 1 ? "Nachtrag" : "Nachträge"}` }));
  }
  return out.filter(Boolean);
}

/** Ce qu'un profil voit : Rechnung pour les profils Geld seulement, Auftrag geändert pour AUFTRAG_LESER. Jamais de montant. */
export function fuerLeser(ereignisse = [], profil) {
  const p = txt(profil);
  return (Array.isArray(ereignisse) ? ereignisse : []).filter((e) => e && (e.def === "rechnung" ? rechtOderListe1219("sonder.v2_betraege_sehen", p, RECHNUNG_LESER) : e.def === "auftrag_geaendert" ? rechtOderListe1219("sonder.v2_auftrag_aenderung_sehen", p, AUFTRAG_LESER) : false));
}

/** La somme des factures lues : profils Geld et ≥ 3 factures, sinon « nicht freigegeben » (aggregat, R32). Storno exclu. */
export const rechnungSumme = (rechnungen = [], profil) =>
  aggregat((Array.isArray(rechnungen) ? rechnungen : []).filter((r) => r && r.storno !== true && txt(r.betrag) !== "").map((r) => Number(r.betrag)).filter(Number.isFinite), txt(profil));   // C2-RELECTURE : montant absent ≠ 0 €

/**
 * La lecture (SELECT seul) par le client Supabase donné. AUS : le client n'est JAMAIS touché → { aus: true }.
 * Un profil sans droit ne lit rien. Une table illisible donne « nicht gelesen », jamais 0.
 * → { aus, ereignisse, nichtGelesen[], fehlend[], summe|null }
 */
export async function geldAuftragLesen(client, { profil, baustellen = null } = {}) {
  if (!eventsFacturesAn()) return { aus: true, ereignisse: [], nichtGelesen: [], fehlend: [], summe: null };
  const p = txt(profil);
  const nichtGelesen = [];
  const sel = async (tabelle, spalten) => {
    try {
      const { data, error } = await client.from(tabelle).select(spalten);
      if (error || !Array.isArray(data)) { nichtGelesen.push(`${tabelle}: nicht gelesen`); return null; }
      return data;
    } catch { nichtGelesen.push(`${tabelle}: nicht gelesen`); return null; }
  };
  const ereignisse = [];
  const fehlend = [];
  let summe = null;
  if (rechtOderListe1219("sonder.v2_betraege_sehen", p, RECHNUNG_LESER)) {
    const rechnungen = await sel("rechnungen", "id,status,storno,datum,updated_at,betrag");
    const zuordnungen = await sel("rechnung_zuordnungen", "rechnung_id,baustelle_id,typ,bestaetigt_am");
    if (rechnungen && zuordnungen) {
      const r = rechnungEreignisse({ rechnungen, zuordnungen, baustellen });
      ereignisse.push(...r.ereignisse); fehlend.push(...r.fehlend);
      summe = rechnungSumme(rechnungen, p);
    }
  }
  if (rechtOderListe1219("sonder.v2_auftrag_aenderung_sehen", p, AUFTRAG_LESER)) {
    if (nachtragQuelleAn()) {
      let r; try { r = await client.from("app_state").select("value").eq("key", "state:nachtraege").maybeSingle(); } catch { r = null; }
      if (!r || r.error) nichtGelesen.push("state:nachtraege: nicht gelesen"); else ereignisse.push(...auftragEreignisse(nachtraegeAusState(r.data && r.data.value)));
      return { aus: false, ereignisse: fuerLeser(ereignisse, p), nichtGelesen, fehlend, summe };
    }
    const nachtraege = await sel("nachtraege", "id,projekt_id,typ");
    const verlauf = await sel("nachtrag_verlauf", "nachtrag_id,nach_status,ts");
    if (nachtraege && verlauf) ereignisse.push(...auftragEreignisse({ nachtraege, verlauf }));
  }
  return { aus: false, ereignisse: fuerLeser(ereignisse, p), nichtGelesen, fehlend, summe };
}
