// ============================================================
//  T39 · 12.11.2026 — LES SOURCES DES DOMAINES (concept §4, §5).
//
//  Chaque source LIT ce que l'écran du domaine lit déjà aujourd'hui, par la
//  même porte de lecture (`nurLesen`) : aucune clé nouvelle, aucune écriture,
//  aucun droit de plus. Les adaptateurs (`…Eintraege`) sont purs : ils
//  traduisent le modèle de lecture du domaine en entrées communes (§3.2).
//
//   kraftstoff ← kraftstoffRepository.leitstand()  (écran « fuel »)
//   material   ← materialRepository.uebersicht().miete  (écran « material »)
//   lohn       ← kraftstoffRepository.lohnabzuege()  (onglet Lohnabzüge de « lohn »)
// ============================================================
import { berlinTag } from "../../lib/dates.js";
import { mieteHinweise, istArchiviert, mieteHeute } from "../material/miete.js";

const txt = (v) => String(v == null ? "" : v).trim();
const euro = (n) => (Number.isFinite(Number(n)) && n !== null && n !== ""
  ? Number(n).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €" : null);

// ------------------------------------------------------------
//  KRAFTSTOFF — demandes de Tankgeld et leurs Tankbelege.
// ------------------------------------------------------------
// N4 (13.12, app-B BAS) : les statuts se disent en mots, jamais en code brut (« beleg_erhalten », « bestaetigt »).
export const KS_STATUS_WORT = Object.freeze({ eingereicht: "eingereicht", angenommen: "angenommen", ausgezahlt: "ausgezahlt",
  beleg_erhalten: "Beleg erhalten", abgeschlossen: "abgeschlossen", abgelehnt: "abgelehnt" });
export const BELEG_STATUS_WORT = Object.freeze({ eingereicht: "eingereicht", geprueft: "geprüft", fehlt: "fehlt" });
export const LOHNABZUG_STATUS_WORT = Object.freeze({ vorgeschlagen: "prüfen", bestaetigt: "bestätigt", abgelehnt: "abgelehnt", storniert: "storniert" });
const wort = (tafel, s, sonst) => tafel[s] || sonst;

const belegDeckung = (beleg) => {
  const s = txt(beleg && beleg.status);
  if (!beleg || !s || s === "fehlt") return "fehlt";
  return s === "geprueft" ? "vorhanden" : "teilweise";
};

/** Les statuts où l'argent est accordé et où le Tankbeleg décide de la suite (kraftstoff/logic.js#transaktionsPhase :
 *  freigegeben et beleg_erhalten). `abgeschlossen` et `abgelehnt` restent réglés. */
const BELEG_PHASE = Object.freeze(["angenommen", "ausgezahlt", "beleg_erhalten"]);

export function kraftstoffEintraege(leitstand) {
  const anfragen = Array.isArray(leitstand && leitstand.anfragen) ? leitstand.anfragen : [];
  const aus = [];
  for (const a of anfragen) {
    if (!a || !a.id) continue;
    const status = txt(a.status);
    const wer = txt(a.name) || txt(a.maName) || null;
    const datum = txt(a.createdAt) || null;
    const geste = { ansicht: "fuel", id: a.id };
    if (status === "eingereicht") {
      aus.push({ id: "ks-anfrage:" + a.id, art: "tankgeld", stand: "neu", objekt: wer, datum,
        titel: `Tankgeld-Anfrage${euro(a.betragVorschlag) ? " " + euro(a.betragVorschlag) : ""} entscheiden`,
        herkunft: "kraftstoffRepository.leitstand", geste });
      continue;
    }
    if (!BELEG_PHASE.includes(status)) {   // audit C2 (30.11) : « beleg_erhalten » (Beleg déposé, Prüfung en attente) n'est pas réglé
      aus.push({ id: "ks-anfrage:" + a.id, art: "tankgeld", stand: "erledigt", objekt: wer, datum,
        titel: "Tankgeld-Anfrage " + wort(KS_STATUS_WORT, status, status ? "erledigt" : "abgeschlossen"), herkunft: "kraftstoffRepository.leitstand", geste });
      continue;
    }
    const deckung = belegDeckung(a.beleg);
    const bs = txt(a.beleg && a.beleg.status);
    const stand = deckung === "vorhanden" ? "erledigt" : deckung === "teilweise" ? "neu" : "in_arbeit";
    aus.push({ id: "ks-beleg:" + a.id, art: "beleg", stand, objekt: wer,
      datum: txt(a.beleg && a.beleg.createdAt) || datum,
      titel: deckung === "teilweise" ? `Tankbeleg prüfen (${wort(BELEG_STATUS_WORT, bs, "eingereicht")})` : deckung === "fehlt" ? "Tankbeleg fehlt noch" : "Tankbeleg geprüft",
      herkunft: "kraftstoffRepository.leitstand", geste, beleg: deckung,
      dokument: a.beleg && a.beleg.dateiId ? { dateiId: a.beleg.dateiId } : null });
  }
  return aus;
}

// ------------------------------------------------------------
//  MATERIAL — les locations (524) et leurs signaux de retour.
// ------------------------------------------------------------
export function materialEintraege(uebersicht, heute) {
  const miete = Array.isArray(uebersicht && uebersicht.miete) ? uebersicht.miete : [];
  const aus = [];
  for (const m of miete) {
    if (!m || !m.id || istArchiviert(m)) continue;
    const zurueck = !!txt(m.rueckgabeIst) || m.status === "zurueckgegeben";
    const signal = zurueck ? null : (mieteHinweise(m, heute)[0] || null);
    const stand = zurueck ? "erledigt" : signal && signal.art === "ueberfaellig" ? "ueberfaellig" : signal ? "neu" : "laufend";
    aus.push({ id: "mat-miete:" + m.id, art: "miete", stand,
      titel: `${txt(m.bezeichnung) || "Mietmaterial"}${signal ? " · " + signal.text : zurueck ? " · zurückgegeben" : ""}`,
      objekt: txt(m.baustelle) || null,
      zeitraum: [txt(m.beginn), txt(m.rueckgabeGeplant)].filter(Boolean).join(" bis ") || null,
      datum: txt(m.beginn) || null, frist: zurueck ? null : txt(m.rueckgabeGeplant) || null,
      herkunft: "materialRepository.uebersicht.miete", geste: { ansicht: "material", id: m.id },
      beleg: m.anhangId ? "vorhanden" : "fehlt",
      dokument: m.anhangId ? { dateiId: m.anhangId } : null });
  }
  return aus;
}

// ------------------------------------------------------------
//  LOHN — les retenues Kraftstoff proposées à la paie.
// ------------------------------------------------------------
export function lohnEintraege(lohnabzuege) {
  const aus = [];
  for (const z of Array.isArray(lohnabzuege) ? lohnabzuege : []) {
    if (!z || !z.id) continue;
    const s = txt(z.status);
    aus.push({ id: "lohn-abzug:" + z.id, art: "abzug", stand: s === "vorgeschlagen" ? "neu" : "erledigt",
      titel: `Lohnabzug ${euro(z.betrag) || ""} ${wort(LOHNABZUG_STATUS_WORT, s, "erledigt")}`.replace(/\s+/g, " ").trim(),
      objekt: txt(z.maName) || null, zeitraum: txt(z.monat) || null,
      datum: txt(z.vorgeschlagenAm || z.createdAt) || null,
      herkunft: "kraftstoffRepository.lohnabzuege", geste: { ansicht: "lohn", id: z.id } });
  }
  return aus;
}

/** N4 (13.12, app-B MOYEN) — LE MONTANT ET LE NOM D'UNE RETENUE PAR PERSONNE ne se montrent qu'aux profils
 *  qui lisent le Lohn par personne (`siehtLohnJePerson` : master, chefin, lohn). La boîte « Lohn » s'ouvre à
 *  tout profil qui a la vue `lohn` (qm par exemple) : pour lui, AFFICHAGE masqué — titre sans montant, pas de
 *  nom. Aucun calcul, aucune lecture, aucune donnée stockée ne change. */
export function lohnSichtMaskieren(eintraege) {
  const aus = [], gruppe = new Map();
  for (const e of Array.isArray(eintraege) ? eintraege : []) {
    if (!e || e.domaene !== "lohn") { aus.push(e); continue; }
    const m = { ...e, objekt: null, titel: String(e.titel || "").replace(/\s*-?[\d.]+,\d{2}\s*€/g, "").replace(/\s+/g, " ").trim() };
    // Sans nom ni montant, des lignes identiques ne diraient rien de plus : UNE ligne « n × … » (pas de répétition creuse).
    const k = [m.titel, m.zeitraum, m.stand].join("|");
    if (gruppe.has(k)) { gruppe.get(k).n += 1; continue; }
    const g = { e: m, n: 1 }; gruppe.set(k, g); aus.push(g);
  }
  return aus.map((x) => (x && x.e && typeof x.n === "number" ? (x.n > 1 ? { ...x.e, titel: `${x.n} × ${x.e.titel}`, geste: x.e.geste ? { ansicht: x.e.geste.ansicht, id: null } : null } : x.e) : x));
}

/** Les lecteurs réels, chargés à la demande (rien n'est importé tant que
 *  l'interrupteur est éteint et qu'aucune boîte ne s'ouvre). */
export function standardQuellen({ jetzt = new Date() } = {}) {
  const heute = mieteHeute(jetzt) || berlinTag(jetzt);
  return {
    kraftstoff: async () => {
      const { kraftstoffRepository } = await import("../kraftstoff/repository.js");
      return { ok: true, eintraege: kraftstoffEintraege(await kraftstoffRepository.leitstand()) };
    },
    material: async () => {
      const { materialRepository } = await import("../material/repository.js");
      return { ok: true, eintraege: materialEintraege(await materialRepository.uebersicht(), heute) };
    },
    lohn: async () => {
      const { kraftstoffRepository } = await import("../kraftstoff/repository.js");
      return { ok: true, eintraege: lohnEintraege(await kraftstoffRepository.lohnabzuege()) };
    },
  };
}
