// ============================================================
//  PLANSPIEL-3 · 18.12.2026 — INTÉRIEUR « VERWALTUNG / DOKUMENTE » (clé planspiel:innen_verwaltung_1218, AUS par défaut).
//  Ordre COORD LOT 8 (repris de PLANSPIEL-2). Module PUR, contrat et aides de ./_innen.js (importées, jamais recopiées).
//  Règle COORD : aucun document de paie ni de Personalakte, aucun contenu de document — seulement le type, le statut, la date.
//
//  QUELLEN (formes passées par l'hôte, lues dans l'app) — toutes facultatives ; absente → « nicht gelesen » :
//   · verwaltung = verwaltungRepository.uebersicht() (src/modules/verwaltung/repository.js, state:verwaltung, SANS la
//       Personalakte) : { typen: [{ id, name, pflicht, medizinisch }], dokumente: [{ id, mitarbeiterId, typId, status,
//       ausgestelltAm, ablaufAm }] }. JAMAIS LUS : dateiId, fname, notiz, inhalt, les champs de la Personalakte.
//       Un type de paie (Lohn, Gehalt, Steuer, Sozialversicherung…) ou médical (medizinisch, Gesundheit, Arzt…) : son
//       document NE SORT PAS, pas même compté.
//   · mitarbeiter = [{ id, name, eintritt, austritt }] des Stammdaten (namenRegel pour le nom) : Neueinstellungen et
//       Austritte de la KW.
//   · signale = la file des signaux.
//  La KW = celle de « heute » : documents qui expirent jusqu'à la fin de la KW (ou déjà expirés), ou datés dans la KW.
// ============================================================
import {
  NICHT_GELESEN, txt, liste, istObj, istFehler, darfInnen, verweigert, namenRegel, nurSelbst, bueroSicht, innenSchluessel,
  katalogAblaeufe, ablaeufeBauen, gestenBauen, signaleBauen, nachId, nachLink, isoTag, standBauen, nichtGelesenEintrag,
} from "./_innen.js";
import { kwGrenzen, kwVon, inKw, standKw } from "./kw.js";

export const DOMAENE = "verwaltung";
export const INNEN_VERWALTUNG_SCHALTER = "planspiel:innen_verwaltung_1218";   // littérale : scripts/messung-schalter-manifest.mjs la lit
export const INNEN_SCHLUESSEL = innenSchluessel(DOMAENE);
export const ANSICHTEN = Object.freeze(["dokumente", "stamm"]);
export const QUELLEN = Object.freeze(["verwaltung", "mitarbeiter", "signale"]);
export const ABLAUF_IDS = Object.freeze([
  "d1_app_nachweis_verwaltung", "d1_ma_profil_nachweise", "d1_app_ma_nachweise", "d4_datencenter_dokument_schicht",
]);
export const SIGNALE = Object.freeze({ nachweis_laeuft_ab: "Nachweis läuft ab", dokument_auffaelligkeit: "Dokument auffällig" });
export const SCHIRME = [
  [/^src\/modules\/(verwaltung|stammdaten)\//, { view: "dokumente" }],
  [/^src\/modules\/datencenter\//, { view: "datencenter" }],
  [/^src\/modules\/(ma|maB3|ma-profil)\//, { ma: "profil" }],
  [/./, null],
];
export const GESPERRT_TYP = /lohn|gehalt|steuer|sozialvers|krankenkass|bank|iban|verdienst|abrechnung|medizin|gesund|arzt|ärzt|krank|g ?\d{2}\b|untersuchung|vorsorge|personalakte|vertrag/i;
const STATUS_TEXT = Object.freeze({ geprueft: "geprüft", offen: "offen", abgelehnt: "abgelehnt", angefordert: "angefordert", eingereicht: "eingereicht" });

export function lesenInnenVerwaltung(quellen = {}, { profil = null, heute = null, kw = null, rechte = null, namen = null, selbst = null } = {}) {
  void namen;
  if (!darfInnen(rechte, ANSICHTEN)) return verweigert(DOMAENE);
  const q = istObj(quellen) ? quellen : {};
  const tag = isoTag(heute) || null;
  // la KW du curseur de la ville (opt.kw, « 2026-W51 ») ; sans elle, celle du jour
  const g = kw || tag ? kwGrenzen(kw || kwVon(tag)) : null;
  const nichtGelesen = [];
  const V = istObj(q.verwaltung) && !istFehler(q.verwaltung) ? q.verwaltung : null;
  if (!V) nichtGelesen.push(nichtGelesenEintrag("verwaltung"));
  const MA = Array.isArray(q.mitarbeiter) ? q.mitarbeiter.filter(istObj) : null;
  if (!MA) nichtGelesen.push(nichtGelesenEintrag("mitarbeiter"));
  if (!Array.isArray(q.signale)) nichtGelesen.push(nichtGelesenEintrag("signale"));
  if (!g) nichtGelesen.push(nichtGelesenEintrag("kw"));
  const N = namenRegel(profil, { selbst, mitarbeiter: q.mitarbeiter });
  const sicht = nurSelbst(profil, selbst), team = bueroSicht(profil);   // M4 : un Mitarbeiter ne voit que SES Nachweise ; Eintritt/Austritt : rien

  const typ = new Map();
  for (const t of liste(V && V.typen)) if (istObj(t) && txt(t.id)) typ.set(txt(t.id), t);
  const erlaubt = (t) => !!t && t.medizinisch !== true && !GESPERRT_TYP.test(txt(t.name));
  const objekte = [], links = [];
  const ab = { nachweis: [] };
  if (g) {
    for (const d of liste(V && V.dokumente)) {
      if (!istObj(d) || !txt(d.id) || d.geloescht || !sicht(d.mitarbeiterId)) continue;
      const t = typ.get(txt(d.typId));
      if (!erlaubt(t)) continue;                                   // paie, santé, Personalakte ou type inconnu : ne sort pas
      const ablauf = isoTag(d.ablaufAm), aus = isoTag(d.ausgestelltAm);
      const faellig = !!ablauf && ablauf <= g.bis;
      if (!faellig && !inKw(aus, g)) continue;
      const id = `dokument:${txt(d.id)}`;
      const st = txt(d.status);
      objekte.push({ id, art: "dokument", titel: txt(t.name) || "Dokument", zustand: faellig ? (ablauf < tag ? "abgelaufen" : "laeuft_ab") : st || "vorhanden",
        zustandText: faellig ? (ablauf < tag ? "abgelaufen" : "läuft diese Woche ab") : STATUS_TEXT[st] || st || "vorhanden",
        stand: aus || NICHT_GELESEN, werte: { typ: txt(t.name) || NICHT_GELESEN, pflicht: t.pflicht === true, ablaufAm: ablauf || "unbefristet", ...(d.sperrt === true ? { sperrt: true } : {}) }, innen: null });
      if (txt(d.mitarbeiterId)) { links.push({ von: id, nach: `mitarbeiter:${txt(d.mitarbeiterId)}`, art: "von" }); N.add(txt(d.mitarbeiterId), ""); }
      if (faellig) ab.nachweis.push(id);
    }
    for (const m of liste(team ? MA : null)) {
      if (!txt(m.id)) continue;
      for (const [k, wort] of [["eintritt", "Neueinstellung"], ["austritt", "Austritt"]]) {
        const d = isoTag(m[k]);
        if (!d || !inKw(d, g)) continue;
        const id = `${k}:${txt(m.id)}`;
        objekte.push({ id, art: k, titel: wort, zustand: k, zustandText: wort, stand: d, werte: { am: d }, innen: "mitarbeiter" });
        links.push({ von: id, nach: `mitarbeiter:${txt(m.id)}`, art: "person" });
        N.add(txt(m.id), txt(m.name));
      }
    }
  }
  const imAblauf = new Map(ABLAUF_IDS.map((id) => [id, null]));
  if (V && g) imAblauf.set("d1_app_nachweis_verwaltung", ab.nachweis);
  const kat = katalogAblaeufe(ABLAUF_IDS, quellen);
  const objVon = (aid) => imAblauf.get(aid);
  const aus = {
    domaene: DOMAENE, titel: "Verwaltung und Dokumente",
    stand: standKw(standBauen(q, QUELLEN, tag), g),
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
