// ============================================================
//  V2 · R-C — FAHRZEUGE : FAISABILITÉ SUR L'INTERVALLE COMPLET (concept 5.1, 5.3, 7.3, 7.4, 7.8 « Mobilité », 9.4).
//  Clé concept:v2_ressourcen_1216 (AUS) — ce moteur n'est appelé par aucun écran tant que la maquette n'est pas validée.
//
//  Un besoin = un engagement qui doit arriver sur site : { engagementId, baustelle, segment, personen, fahrer[],
//  personIds?, geschuetzt }. Une Zuordnung du Fuhrpark à une personne DE l'équipe n'est pas une affectation étrangère.
//  `personen` compte le conducteur (concept 5.3 : « trois passagers et un conducteur exigent quatre
//  places »). Un véhicule n'est admissible que :
//   · s'il n'est ni en panne (« werkstatt ») ni « stillgelegt » (FAHRZEUG_STATUS, fuhrpark/logic.js) ;
//   · s'il n'a aucune Sperre (TÜV…) calculée par la règle du Fuhrpark (`fahrzeugNutzungssperre`, passée par le lecteur) ;
//   · s'il est disponible sur TOUT [von, bis) — pas seulement à l'heure de départ ;
//   · s'il n'est pas déjà tenu par un autre engagement sur un instant commun (Zuteilung existante, toutes sources) ;
//   · s'il est admissible pour ce chantier (`zulaessigFuer`, la réserve du ch. 09) ;
//   · s'il a assez de places (`sitze` ; inconnu = « à confirmer », jamais un faux oui).
//  Un véhicule externe (location) n'est jamais « bereit » : il attend la confirmation du loueur (CONTRAT §0).
//  Le conducteur : au moins une personne du besoin avec un permis valable ; s'il manque, TOUT l'équipage est
//  empêché (concept 7.4 : « si un conducteur manque, recalculer tous les passagers »).
//  Le couplage est COMMUN : un véhicule ne sert qu'un engagement par instant, les engagements protégés d'abord.
//  PUR.
// ============================================================
import { ZUSTAND, GELESEN, NICHT_GELESEN, verdikt, deckt, ueberlappt } from "./kernBruecke.js";
import { zuteilen, gruppen } from "./zuteilung.js"; import { plaetzeAn, geordnet, eigenes, mehrereFahrzeuge, PLAETZE_TEXT } from "./plaetze1222.js";   // AU-6.18 : fix:v2_fahrzeug_plaetze_1222 (AUS : comme avant)
import { sperreIn } from "./sperreIn1223.js";   // fix:v2_tuev_je_tag_1223 (AUS : `sperre` seule, comme avant)
import { OHNE_TUEV_DATUM_TEXT } from "./ohneTuevDatum1224.js";
import { ketteAn, nachruecken } from "./kette1223.js";   // fix:v2_fahrzeug_kette_1223 (AUS : comme avant)

export const DOMAENE_FAHRZEUG = "fahrzeug";

export const FZ_TEXT = Object.freeze({
  PANNE: "Fahrzeug in der Werkstatt (Panne)",
  STILLGELEGT: "Fahrzeug stillgelegt",
  SPERRE: "Fahrzeug gesperrt",
  NICHT_GANZ: "Nicht über den ganzen Einsatz verfügbar",
  BELEGT: "Im selben Zeitraum schon für einen anderen Einsatz vergeben",
  NICHT_ZULAESSIG: "Für diese Baustelle nicht zugelassen",
  PLAETZE: "Zu wenige Plätze",
  PLAETZE_UNBEKANNT: "Plätze nicht gemessen",
  VERFUEGBARKEIT_UNBEKANNT: "Verfügbarkeit nicht gelesen",
  EXTERN: "Mietfahrzeug — Bestätigung des Vermieters fehlt",
  RESERVE: "Reservefahrzeug eingesetzt",
  ZUGETEILT: "Fahrzeug über den ganzen Einsatz frei",
  FAHRER_OK: "Zulässiger Fahrer im Team",
  FAHRER_UNSICHER: "Führerschein im Team nicht geprüft",
  FAHRER_FEHLT: "Kein zulässiger Fahrer — die ganze Gruppe kommt nicht an",
  KEIN_KANDIDAT: "Kein zulässiges Fahrzeug",
  ALLE_VERGEBEN: "Alle zulässigen Fahrzeuge sind schon vergeben",
});

const text = (s) => String(s == null ? "" : s).trim();
const gleich = (a, b) => text(a).toLowerCase() === text(b).toLowerCase();

/** Un véhicule face à un besoin : { ok, sicher, gruende[] } (aucun effet). */
export function fahrzeugEignung(fz, bedarf, { belegt = [] } = {}) {
  const e = (fz && fz.eigenschaften) || {};
  const nein = (code, t) => ({ ok: false, sicher: false, gruende: [{ code, text: `${e.kennzeichen || fz.id}: ${t}`, quelle: "fahrzeuge" }] });
  const status = text(e.status) || "verfuegbar";
  if (status === "werkstatt") return nein("FZ_PANNE", FZ_TEXT.PANNE);
  if (status === "stillgelegt") return nein("FZ_STILLGELEGT", FZ_TEXT.STILLGELEGT);
  const sperre = text(sperreIn(e, bedarf.segment)); if (sperre) return nein("FZ_SPERRE", `${FZ_TEXT.SPERRE}: ${sperre}`);
  if (e.ohneTuevDatum === true && !eigenes(fz, bedarf, belegt, ueberlappt) && !(bedarf.eigeneFz && bedarf.eigeneFz.has(fz.id)) && !(belegt || []).some((z) => z && z.ressourceId === fz.id && z.engagementId === bedarf.engagementId)) return nein("FZ_OHNE_TUEV_DATUM", OHNE_TUEV_DATUM_TEXT);   // fix:fahrzeug_ohne_tuev_datum_1224 (AUS : la marque n'existe pas)
  if (Array.isArray(e.zulaessigFuer) && !e.zulaessigFuer.some((b) => gleich(b, bedarf.baustelle)))
    return nein("FZ_NICHT_ZULAESSIG", FZ_TEXT.NICHT_ZULAESSIG);
  const fremd = (belegt || []).filter((z) => z && z.ressourceId === fz.id && z.engagementId !== bedarf.engagementId
    && !(z.personId && Array.isArray(bedarf.personIds) && bedarf.personIds.includes(z.personId)) && ueberlappt(z.segment, bedarf.segment));
  if (fremd.length) return nein("FZ_BELEGT", `${FZ_TEXT.BELEGT} (${fremd.map((z) => z.engagementId).join(", ")})`);
  const gruende = [];
  let sicher = true;
  if (!Array.isArray(fz.verfuegbar)) { sicher = false; gruende.push({ code: "FZ_VERFUEGBARKEIT_UNBEKANNT", text: FZ_TEXT.VERFUEGBARKEIT_UNBEKANNT, quelle: "fahrzeuge" }); }
  else if (!deckt(fz.verfuegbar, bedarf.segment)) return nein("FZ_NICHT_GANZ", FZ_TEXT.NICHT_GANZ);
  const sitze = e.sitze == null ? null : Number(e.sitze);
  const n = Math.max(1, Number(bedarf.personen) || 1);
  if (sitze == null || !Number.isFinite(sitze)) { sicher = false; gruende.push({ code: "FZ_PLAETZE_UNBEKANNT", text: FZ_TEXT.PLAETZE_UNBEKANNT, quelle: "fahrzeuge" }); }
  else if (sitze < n) return nein("FZ_PLAETZE", `${FZ_TEXT.PLAETZE} (${sitze} für ${n})`);
  if (e.extern === true) { sicher = false; gruende.push({ code: "FZ_EXTERN", text: FZ_TEXT.EXTERN, quelle: "fahrzeuge" }); }
  if (e.reserve === true) gruende.push({ code: "FZ_RESERVE", text: FZ_TEXT.RESERVE, quelle: "fahrzeuge" });
  return { ok: true, sicher, gruende };
}

/** Le conducteur : { stand: "ok"|"unsicher"|"fehlt", personId? }. `fahrer` : [{ personId, fuehrerschein }]. */
export function fahrerStand(fahrer) {
  const l = Array.isArray(fahrer) ? fahrer : [];
  const ok = l.find((f) => f && f.fuehrerschein === "gueltig");
  if (ok) return { stand: "ok", personId: ok.personId };
  if (l.some((f) => f && f.fuehrerschein === "unbekannt")) return { stand: "unsicher" };
  return { stand: "fehlt" };
}

/**
 * Le couplage commun véhicules × besoins.
 * @param {object} a
 * @param {Array} a.bedarfe     [{ engagementId, baustelle, segment, personen, fahrer, geschuetzt }]
 * @param {Array|null} a.fahrzeuge  Ressource[] typ "fahrzeug" ; `null` = source non lue
 * @param {Array} a.belegt      Zuteilung[] déjà dans l'app (affectations à d'autres engagements)
 * @param {object} a.quellen    { fahrzeuge, fuehrerscheine, … : "gelesen"|"nicht gelesen" }
 * → { verdikte: Verdikt[], zuteilungen: Zuteilung[] }
 */
export function fahrzeugePruefen({ bedarfe = [], fahrzeuge = null, belegt = [], quellen = {} } = {}) {
  const q = { ...quellen, fahrzeuge: Array.isArray(fahrzeuge) ? GELESEN : NICHT_GELESEN };
  const liste = (Array.isArray(bedarfe) ? bedarfe : []).filter((b) => b && b.engagementId && b.segment);
  // priorité : protégés d'abord, l'ordre d'entrée ensuite (stable)
  const ordnung = liste.map((b, i) => ({ b, i })).sort((x, y) => (y.b.geschuetzt === true) - (x.b.geschuetzt === true) || x.i - y.i).map((x) => x.b);
  const fz = Array.isArray(fahrzeuge) ? fahrzeuge.filter((f) => f && f.id) : [];
  const eignung = new Map(ordnung.map((b) => [b, fz.map((f) => ({ f, e: fahrzeugEignung(f, b, { belegt }) }))]));
  const zug = new Map();   // besoin → { f, sicher }
  const mitPlaetzen = plaetzeAn(), mehr = new Map(); if (mitPlaetzen) for (const [b, l] of eignung) eignung.set(b, geordnet(l, b, belegt, ueberlappt));   // AN : le véhicule de l'équipe d'abord
  for (const gruppe of gruppen(ordnung, (a, b) => ueberlappt(a.segment, b.segment))) {
    const mitglieder = gruppe.map((i) => ordnung[i]);
    const plaetze = new Map(fz.map((f) => [f.id, 1]));
    const stufe = (sicher) => new Map(mitglieder.filter((b) => !zug.has(b)).map((b) => [b,
      eignung.get(b).filter((x) => x.e.ok && x.e.sicher === sicher).map((x) => x.f.id)]));
    const s1 = zuteilen(plaetze, stufe(true));
    for (const [fid, l] of s1) for (const b of l) zug.set(b, { f: fz.find((x) => x.id === fid), sicher: true });
    const rest = new Map(fz.map((f) => [f.id, (s1.get(f.id) || []).length ? 0 : 1]));
    const s2 = zuteilen(rest, stufe(false));
    for (const [fid, l] of s2) for (const b of l) zug.set(b, { f: fz.find((x) => x.id === fid), sicher: false });
  }
  if (ketteAn()) nachruecken(ordnung, zug, eignung);   // AN : une semaine tenue jour et nuit n'est qu'UN groupe ; un véhicule libre à cette heure sert quand même
  if (mitPlaetzen) for (const b of ordnung) if (!zug.has(b)) {   // AN : une équipe plus grande qu'un véhicule en prend plusieurs, un conducteur chacun
    const weg = new Set([...zug].filter(([x]) => ueberlappt(x.segment, b.segment)).map(([, v]) => v.f.id).concat([...mehr].filter(([x, v]) => v.reicht && !v.fahrerFehlen && ueberlappt(x.segment, b.segment)).flatMap(([, v]) => v.fahrzeuge.map((k) => k.f.id))));
    mehr.set(b, mehrereFahrzeuge(fz.filter((f) => !weg.has(f.id)).map((f) => ({ f, e: fahrzeugEignung(f, { ...b, personen: 1 }, { belegt }), own: eigenes(f, b, belegt, ueberlappt) })).filter((k) => k.e.ok), b));
  }
  const verdikte = [], zuteilungen = [];
  for (const b of liste) {
    const gruende = [], fehlend = [];
    let zustand; const m = mehr.get(b) || null, viele = !!(m && m.reicht && !m.fahrerFehlen && m.fahrzeuge.length);
    const fahrer = fahrerStand(b.fahrer);
    const z = zug.get(b);
    if (!Array.isArray(fahrzeuge)) {
      zustand = ZUSTAND.ZU_BESTAETIGEN;
    } else if (z) {
      const e = eignung.get(b).find((x) => x.f === z.f).e;
      gruende.push({ code: "FZ_ZUGETEILT", text: `${(z.f.eigenschaften && z.f.eigenschaften.kennzeichen) || z.f.id}: ${FZ_TEXT.ZUGETEILT}`, quelle: "fahrzeuge" }, ...e.gruende);
      zustand = z.sicher ? ZUSTAND.BEREIT : ZUSTAND.ZU_BESTAETIGEN;
      zuteilungen.push({ ressourceId: z.f.id, engagementId: b.engagementId, segment: { ...b.segment }, rolle: "fahrzeug" });
    } else if (viele) {
      gruende.push({ code: "FZ_MEHRERE", text: PLAETZE_TEXT.MEHRERE(m.fahrzeuge.length, Math.max(1, Number(b.personen) || 1), m.fahrzeuge.map((k) => (k.f.eigenschaften && k.f.eigenschaften.kennzeichen) || k.f.id).join(", ")), quelle: "fahrzeuge" }, ...m.fahrzeuge.flatMap((k) => k.e.gruende));
      zustand = m.sicher ? ZUSTAND.BEREIT : ZUSTAND.ZU_BESTAETIGEN;
      if ((b.fahrer || []).filter((x) => x && x.fuehrerschein === "gueltig").length < m.fahrzeuge.length) gruende.push({ code: "FAHRER_UNSICHER", text: PLAETZE_TEXT.OFFEN, quelle: "fuehrerscheine" });
      for (const k of m.fahrzeuge) zuteilungen.push({ ressourceId: k.f.id, engagementId: b.engagementId, segment: { ...b.segment }, rolle: "fahrzeug" });
    } else {
      const geeignet = eignung.get(b).filter((x) => x.e.ok);
      if (geeignet.length) {
        const andere = zuteilungen.concat([...zug].filter(([bb]) => bb !== b).map(([bb, v]) => ({ ressourceId: v.f.id, engagementId: bb.engagementId })))
          .filter((x) => geeignet.some((g) => g.f.id === x.ressourceId)).map((x) => x.engagementId);
        gruende.push({ code: "FZ_ALLE_VERGEBEN", text: `${FZ_TEXT.ALLE_VERGEBEN}${andere.length ? ` (${[...new Set(andere)].join(", ")})` : ""}`, quelle: "fahrzeuge" });
      } else {
        gruende.push({ code: "FZ_KEIN_KANDIDAT", text: FZ_TEXT.KEIN_KANDIDAT, quelle: "fahrzeuge" });
        for (const x of eignung.get(b)) gruende.push(...x.e.gruende);
      }
      if (m && m.reicht && m.fahrerFehlen) gruende.unshift({ code: "FZ_FAHRER_JE_FAHRZEUG", text: PLAETZE_TEXT.FAHRER(m.fahrzeuge.length, m.fahrerFehlen), quelle: "fuehrerscheine" });
      else if (m && m.plaetze > 0) gruende.unshift({ code: "FZ_PLAETZE_SUMME", text: PLAETZE_TEXT.ZU_WENIG(m.plaetze, Math.max(1, Number(b.personen) || 1)), quelle: "fahrzeuge" });
      if (m && m.reicht && m.fahrerFehlen) { if (fahrer.stand !== "fehlt") fehlend.push({ funktion: "fahrer", segment: { ...b.segment }, anzahl: m.fahrerFehlen }); }
      else fehlend.push({ typ: "fahrzeug", segment: { ...b.segment }, anzahl: 1 });
      zustand = ZUSTAND.NICHT_MOEGLICH;
    }
    if (fahrer.stand === "ok") gruende.push({ code: "FAHRER_OK", text: FZ_TEXT.FAHRER_OK, quelle: "fuehrerscheine" });
    else if (fahrer.stand === "unsicher") {
      gruende.push({ code: "FAHRER_UNSICHER", text: FZ_TEXT.FAHRER_UNSICHER, quelle: "fuehrerscheine" });
      if (zustand === ZUSTAND.BEREIT) zustand = ZUSTAND.ZU_BESTAETIGEN;
    } else {
      gruende.push({ code: "FAHRER_FEHLT", text: FZ_TEXT.FAHRER_FEHLT, quelle: "fuehrerscheine" });
      fehlend.push({ funktion: "fahrer", segment: { ...b.segment }, anzahl: 1 });
      zustand = ZUSTAND.NICHT_MOEGLICH;
    }
    verdikte.push(verdikt({ engagementId: b.engagementId, segment: b.segment, domaene: DOMAENE_FAHRZEUG, zustand, gruende, fehlend,
      quellen: q, extra: { fahrzeugId: z ? z.f.id : viele ? m.fahrzeuge[0].f.id : null, ...(viele ? { fahrzeugIds: m.fahrzeuge.map((k) => k.f.id) } : {}), betroffenePersonen: Math.max(1, Number(b.personen) || 1) } }));
  }
  return { verdikte, zuteilungen };
}
