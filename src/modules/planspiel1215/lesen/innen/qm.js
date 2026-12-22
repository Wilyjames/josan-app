// ============================================================
//  PLANSPIEL-3 · 18.12.2026 — INTÉRIEUR « QM » (clé planspiel:innen_qm_1218, AUS par défaut).
//  Ordre COORD LOT 8 (repris de PLANSPIEL-2). Module PUR, contrat et aides de ./_innen.js (importées, jamais recopiées).
//  La KW = celle de « heute ». Ce qui est ouvert, ou daté dans la KW.
//
//  QUELLEN (formes passées par l'hôte, lues dans l'app) — toutes facultatives ; absente → « nicht gelesen » :
//   · nichtkonformitaeten = nichtkonformitaetenRepository (src/lib/audit/nichtkonformitaeten.js, state:nichtkonformitaeten),
//       chaque fiche avec son état calculé par l'app : [{ id, herkunft, ziel: { art, id }, erfasstAm, status: nkStatus(n),
//       bewertung: { schwere }, massnahmen: [{ frist }] }]. JAMAIS LUS : titel, text, beschreibung, verantwortlich,
//       erklaerungen, ergaenzungen (contenu, personnes).
//   · auditmappen         = state:auditmappen : [{ id, status, von, bis }].
//   · schulungen          = verwaltungRepository.uebersicht().schulungen : [{ id, mitarbeiterId, datum, ablaufAm }]
//       — « fällig » / « erledigt » seulement ; le thema n'est pas lu (il peut nommer une aptitude médicale).
//   · einweisungen        = [{ id, maId, baustelle, datum, erledigt }] (Einweisung vor Einsatz).
//   · unfaelle            = Arbeitsunfälle : [{ id, datum, baustelle, status }] — JAMAIS la personne, la blessure, la
//       description ni les photos (données de santé) : la date, la Baustelle et l'état seulement.
//   · baustellen = [{ id, name }] ; mitarbeiter = [{ id, name }] (namenRegel) ; signale = la file des signaux.
//  JAMAIS : l'écran « medizinisch » (santé) et l'écran « notation » (aucune note de personne) — pas d'intérieur.
// ============================================================
import {
  NICHT_GELESEN, leerWort, txt, liste, istObj, istFehler, darfInnen, verweigert, namenRegel, nurSelbst, bueroSicht, innenSchluessel,
  katalogAblaeufe, ablaeufeBauen, gestenBauen, signaleBauen, nachId, nachLink, isoTag, standBauen, nichtGelesenEintrag, baustellenIndex,
} from "./_innen.js";
import { kwGrenzen, kwVon, inKw, ueberlapptKw, standKw } from "./kw.js";

export const DOMAENE = "qm";
export const INNEN_QM_SCHALTER = "planspiel:innen_qm_1218";   // littérale : scripts/messung-schalter-manifest.mjs la lit
export const INNEN_SCHLUESSEL = innenSchluessel(DOMAENE);
export const ANSICHTEN = Object.freeze(["qmcockpit", "auditmappe", "schulungen"]);
export const QUELLEN = Object.freeze(["nichtkonformitaeten", "auditmappen", "schulungen", "einweisungen", "unfaelle", "baustellen", "mitarbeiter", "signale"]);
export const KEIN_INNERES = Object.freeze({ medizinisch: "kein Inneres (Gesundheitsdaten)", notation: "kein Inneres (keine Bewertung von Personen)" });
export const ABLAUF_IDS = Object.freeze([
  "projekte_ablauf_kontrolle_erfassen", "projekte_ablauf_qm_freigabe", "projekte_ablauf_kontrolle_vorbereiten", "d1_dispoteam_schulung",
]);
export const SIGNALE = Object.freeze({
  nk_bewertung_offen: "Bewertung offen", nk_frist_ueberschritten: "Frist überschritten", nk_wirksamkeit_offen: "Wirksamkeit offen",
  kontrolle_offen: "Kontrolle offen", einweisung_fehlt: "Einweisung fehlt", pflicht_vor_einsatz: "Pflicht vor dem Einsatz",
});
export const SCHIRME = [
  [/^src\/modules\/(audit|projekte|qm)\//, { view: "qmcockpit" }],
  [/^src\/modules\/(verwaltung|dispoteam)\//, { view: "schulungen" }],
  [/./, null],
];
const HERKUNFT = Object.freeze({ kontrolle: "Baustellenkontrolle", ereignis: "Ereignis", reklamation: "Reklamation", arbeitszeit: "Arbeitszeit",
  schuldfrage: "Schuldfrage", audit: "Audit", meldung: "Meldung" });                      // = lib/audit/nichtkonformitaeten.js NK_HERKUNFT (kurz)
const NK_TEXT = Object.freeze({ erfasst: "erfasst", bewertet: "bewertet", massnahmen: "Maßnahmen laufen", korrektur_gemeldet: "Korrektur gemeldet",
  wirksamkeit_geprueft: "Wirksamkeit geprüft", wirksamkeit_fehlgeschlagen: "Wirksamkeit fehlgeschlagen", geschlossen: "geschlossen" });   // NK_STATUS
const SCHWERE = ["gering", "mittel", "hoch"];

export function lesenInnenQm(quellen = {}, { profil = null, heute = null, kw = null, rechte = null, namen = null, selbst = null } = {}) {
  void namen;
  if (!darfInnen(rechte, ANSICHTEN)) return verweigert(DOMAENE);
  const q = istObj(quellen) ? quellen : {};
  const leer = leerWort(q);
  const tag = isoTag(heute) || null;
  // la KW du curseur de la ville (opt.kw, « 2026-W51 ») ; sans elle, celle du jour
  const g = kw || tag ? kwGrenzen(kw || kwVon(tag)) : null;
  const nichtGelesen = [];
  const lies = (k) => (Array.isArray(q[k]) && !istFehler(q[k]) ? q[k].filter(istObj) : null);
  const NK = lies("nichtkonformitaeten"), AU = lies("auditmappen"), SC = lies("schulungen"), EW = lies("einweisungen"), UN = lies("unfaelle");
  for (const [k, v] of [["nichtkonformitaeten", NK], ["auditmappen", AU], ["schulungen", SC], ["einweisungen", EW], ["unfaelle", UN]]) if (!v) nichtGelesen.push(nichtGelesenEintrag(k));
  const bauId = baustellenIndex(q.baustellen);
  if (!bauId) nichtGelesen.push(nichtGelesenEintrag("baustellen"));
  if (!Array.isArray(q.mitarbeiter)) nichtGelesen.push(nichtGelesenEintrag("mitarbeiter"));
  if (!Array.isArray(q.signale)) nichtGelesen.push(nichtGelesenEintrag("signale"));
  if (!g) nichtGelesen.push(nichtGelesenEintrag("kw"));
  const N = namenRegel(profil, { selbst, mitarbeiter: q.mitarbeiter });
  const sicht = nurSelbst(profil, selbst), team = bueroSicht(profil);   // M7 : un Mitarbeiter ne voit que SES Schulungen et Einweisungen
  const objekte = [], links = [];
  const ab = { kontrolle: [], schulung: [] };
  const bau = (name) => { const id = txt(name) && bauId ? bauId(name) : null; return id ? `baustelle:${id}` : null; };

  if (g) {
    for (const n of liste(NK)) {
      if (!txt(n.id)) continue;
      const st = txt(n.status), offen = st && st !== "geschlossen";
      if (!offen && !inKw(isoTag(n.erfasstAm), g)) continue;
      const id = `nk:${txt(n.id)}`;
      const ueber = liste(n.massnahmen).filter((m) => istObj(m) && isoTag(m.frist) && isoTag(m.frist) < tag).length;
      const schwere = istObj(n.bewertung) && SCHWERE.includes(txt(n.bewertung.schwere)) ? txt(n.bewertung.schwere) : "nicht bewertet";
      objekte.push({ id, art: "nichtkonformitaet", titel: `Nichtkonformität · ${HERKUNFT[txt(n.herkunft)] || "Herkunft nicht gelesen"}`,
        zustand: st || NICHT_GELESEN, zustandText: NK_TEXT[st] || st || leer("", n, "status"), stand: isoTag(n.erfasstAm) || NICHT_GELESEN,
        werte: { schwere, fristUeberschritten: offen ? ueber : 0 }, innen: null });
      const z = istObj(n.ziel) ? n.ziel : {};
      if (txt(z.art) === "baustelle" && txt(z.id)) links.push({ von: id, nach: `baustelle:${txt(z.id)}`, art: "betrifft" });
      // une NK qui vise une PERSONNE n'est pas reliée à elle : aucune note ni faute imputée à quelqu'un ne sort d'ici
      if (txt(z.art) === "person") objekte[objekte.length - 1].werte.betrifft = "eine Person";
      if (offen) ab.kontrolle.push(id);
    }
    for (const a of liste(AU)) {
      if (!txt(a.id)) continue;
      if (!(ueberlapptKw(isoTag(a.von) || null, isoTag(a.bis) || null, g) || (txt(a.status) && txt(a.status) !== "abgeschlossen"))) continue;
      objekte.push({ id: `audit:${txt(a.id)}`, art: "audit", titel: "Auditmappe", zustand: txt(a.status) || NICHT_GELESEN, zustandText: txt(a.status) || leer("", a, "status"),
        stand: NICHT_GELESEN, werte: { von: leer(isoTag(a.von), a, "von"), bis: leer(isoTag(a.bis), a, "bis") }, innen: null });
    }
    for (const s of liste(SC)) {
      if (!txt(s.id) || !sicht(s.mitarbeiterId)) continue;
      const ablauf = isoTag(s.ablaufAm), datum = isoTag(s.datum);
      const faellig = !!ablauf && ablauf <= g.bis;
      if (!faellig && !inKw(datum, g)) continue;
      const id = `schulung:${txt(s.id)}`;
      objekte.push({ id, art: "schulung", titel: "Schulung", zustand: faellig ? "faellig" : "erledigt", zustandText: faellig ? "fällig" : "erledigt",
        stand: datum || NICHT_GELESEN, werte: { faelligAm: leer(ablauf, s, "ablaufAm") }, innen: null });
      if (txt(s.mitarbeiterId)) { links.push({ von: id, nach: `mitarbeiter:${txt(s.mitarbeiterId)}`, art: "fuer" }); N.add(txt(s.mitarbeiterId), ""); }
      if (faellig) ab.schulung.push(id);
    }
    for (const e of liste(EW)) {
      if (!txt(e.id) || !sicht(e.maId) || !(inKw(isoTag(e.datum), g) || e.erledigt !== true)) continue;
      const id = `einweisung:${txt(e.id)}`;
      objekte.push({ id, art: "einweisung", titel: "Einweisung", zustand: e.erledigt === true ? "erledigt" : "fehlt", zustandText: e.erledigt === true ? "erledigt" : "fehlt",
        stand: isoTag(e.datum) || NICHT_GELESEN, werte: {}, innen: null });
      if (txt(e.maId)) { links.push({ von: id, nach: `mitarbeiter:${txt(e.maId)}`, art: "fuer" }); N.add(txt(e.maId), ""); }
      const b = bau(e.baustelle); if (b) links.push({ von: id, nach: b, art: "baustelle" });
    }
    for (const u of liste(UN)) {
      if (!txt(u.id) || !team || !(inKw(isoTag(u.datum), g) || (txt(u.status) && !/abgeschlossen|erledigt/.test(txt(u.status))))) continue;
      const id = `unfall:${txt(u.id)}`;
      objekte.push({ id, art: "unfall", titel: "Arbeitsunfall", zustand: txt(u.status) || NICHT_GELESEN, zustandText: txt(u.status) || leer("", u, "status"),
        stand: isoTag(u.datum) || NICHT_GELESEN, werte: {}, innen: null });
      const b = bau(u.baustelle); if (b) links.push({ von: id, nach: b, art: "baustelle" });   // jamais la personne
    }
  }

  const imAblauf = new Map(ABLAUF_IDS.map((id) => [id, null]));
  if (NK && g) imAblauf.set("projekte_ablauf_kontrolle_erfassen", ab.kontrolle);
  if (SC && g) imAblauf.set("d1_dispoteam_schulung", ab.schulung);
  const kat = katalogAblaeufe(ABLAUF_IDS, quellen);
  const objVon = (aid) => imAblauf.get(aid);
  const aus = {
    domaene: DOMAENE, titel: "QM",
    stand: { ...standKw(standBauen(q, QUELLEN, tag), g), keinInneres: KEIN_INNERES },
    objekte: objekte.sort(nachId),
    links: links.sort(nachLink),
    ablaeufe: ablaeufeBauen(kat, objVon),
    signale: signaleBauen(Array.isArray(q.signale) ? q.signale : null, SIGNALE, (e) => txt(e.objektId) || null),
    gesten: gestenBauen(kat, SCHIRME, objVon),
    nichtGelesen,
  };
  const namenKarte = N.karte();
  if (namenKarte) aus.namen = namenKarte;
  return aus;
}
