// ============================================================
//  PLANSPIEL-3 · 18.12.2026 — INTÉRIEUR « ANTRÄGE » (clé planspiel:innen_antraege_1218, AUS par défaut).
//  Ordre COORD LOT 5 (repris de PLANSPIEL-2). Module PUR, contrat et aides de ./_innen.js (importées, jamais recopiées).
//  La KW se déduit de « heute » (le curseur KW fixe heute) : les Anträge créés ou traités dans la KW, et ceux encore
//  ouverts à la fin de la KW.
//
//  QUELLEN (noms exacts du code) — toutes facultatives ; absente → « nicht gelesen » :
//   · antraege    = sonstigeBackend().uebersicht().antraege (src/modules/antraege/repository.js, state:sonstige_antraege) :
//                   [{ id, mitarbeiterId, name, typ, status, zielMitarbeiterId, createdAt, updatedAt }] — typ ∈ ANTRAG_TYP
//                   (logic.js:53 : tausch, vorschuss).
//                   JAMAIS LUS : betrag, grund, bearbeitungNotiz, kollegeGrund, dateiId, fname, abzuege.
//   · mitarbeiter = [{ id, name }] des Stammdaten : le nom pour le bureau (_innen.js#namenRegel).
//   · signale     = la file des signaux : [{ code|regel|typ, antragId?, objektId? }].
//  RÈGLES DURES : un Antrag de paie (Vorschuss, Lohn, Abzug…) NE SORT JAMAIS, pas même compté ; un Antrag d'absence
//  (Urlaub, Krank…) s'écrit « Abwesenheit », jamais son motif ; les Checkins ne sont pas lus (ils disent une absence).
// ============================================================
import {
  NICHT_GELESEN, leerWort, txt, liste, istObj, istFehler, darfInnen, verweigert, namenRegel, nurSelbst, innenSchluessel,
  katalogAblaeufe, ablaeufeBauen, gestenBauen, signaleBauen, nachId, nachLink, isoTag, standBauen, nichtGelesenEintrag,
} from "./_innen.js";
import { kwGrenzen, kwVon, inKw, standKw } from "./kw.js";
import { werteEchtAn, TAUSCH_OFFEN_TEXT } from "../werteEcht1222.js";   // recette 60, D15

export const DOMAENE = "antraege";
export const INNEN_ANTRAEGE_SCHALTER = "planspiel:innen_antraege_1218";   // littérale : scripts/messung-schalter-manifest.mjs la lit
export const INNEN_SCHLUESSEL = innenSchluessel(DOMAENE);
export const ANSICHTEN = Object.freeze(["antr"]);
export const QUELLEN = Object.freeze(["antraege", "mitarbeiter", "signale"]);
/** Les Abläufe des Anträge (catalogue). Ni le Vorschuss (paie), ni les Abläufe d'Urlaub et d'absence (motif). */
export const ABLAUF_IDS = Object.freeze([
  "d1_app_antrag_entscheidung", "d1_app_ma_antrag_sonstige", "d1_ma_einreichen_antrag_einreichen", "d4_chat_ma_eingang",
  "d4_antraege_tausch_beantragen", "d4_antraege_tausch_kollege_zusage", "d4_antraege_tausch_entscheiden",
  "d4_antraege_antrag_korrigieren", "d4_antraege_entfallen_kaskade", "d4_antraege_checkin", "d4_antraege_checkin_korrigieren",
]);
export const SIGNALE = Object.freeze({ tausch_offen: "Schichttausch offen" });
export const SCHIRME = [
  [/^src\/modules\/antraege\//, { view: "antr" }],
  [/^src\/modules\/(ma|maB3|ma-einreichen)\//, { ma: "antr" }],
  [/./, null],
];
const PAIE = /vorschuss|lohn|gehalt|abschlag|abzug|zahlung|auszahl|verdienst|pr[äa]mie|zulage|spesen/i;
const ABWESENHEIT = /urlaub|krank|abwesen|arzt|kur\b|elternzeit|mutterschutz|pflege|sonderurlaub|freistell|beurlaub/i;
const ART_TEXT = Object.freeze({ tausch: "Schichttausch", gespraech: "Gespräch", material: "Material", sonstiges: "Antrag" });
const STATUS_TEXT = Object.freeze({ beantragt: "beantragt", kollege: "wartet auf den Kollegen", rueckfrage: "Rückfrage", pruefung: "in Prüfung",
  genehmigt: "genehmigt", freigegeben: "freigegeben", umgesetzt: "im Plan eingetragen", abgelehnt: "abgelehnt", entfallen: "entfallen" });
const OFFEN = ["beantragt", "kollege", "rueckfrage", "pruefung"];

/** L'art d'un Antrag telle qu'elle peut sortir : paie → null (ne sort pas) ; absence → « Abwesenheit ». */
export function antragArtText(typ) {
  const t = txt(typ);
  if (!t || PAIE.test(t)) return t ? null : "Antrag";
  if (ABWESENHEIT.test(t)) return "Abwesenheit";
  return ART_TEXT[t.toLowerCase()] || "Antrag";
}

export function lesenInnenAntraege(quellen = {}, { profil = null, heute = null, kw = null, rechte = null, namen = null, selbst = null } = {}) {
  void namen;   // la règle des noms est namenRegel
  if (!darfInnen(rechte, ANSICHTEN)) return verweigert(DOMAENE);
  const q = istObj(quellen) ? quellen : {};
  const leer = leerWort(q);
  const tag = isoTag(heute) || null;
  // la KW du curseur de la ville (opt.kw, « 2026-W51 ») ; sans elle, celle du jour
  const g = kw || tag ? kwGrenzen(kw || kwVon(tag)) : null;
  const nichtGelesen = [];
  const A = Array.isArray(q.antraege) && !istFehler(q.antraege) ? q.antraege.filter(istObj) : null;
  if (!A) nichtGelesen.push(nichtGelesenEintrag("antraege"));
  if (!Array.isArray(q.mitarbeiter)) nichtGelesen.push(nichtGelesenEintrag("mitarbeiter"));
  if (!Array.isArray(q.signale)) nichtGelesen.push(nichtGelesenEintrag("signale"));
  if (!g) nichtGelesen.push(nichtGelesenEintrag("kw"));
  const N = namenRegel(profil, { selbst, mitarbeiter: q.mitarbeiter });
  const sicht = nurSelbst(profil, selbst);

  const objekte = [], links = [];
  const ab = { beantragen: [], kollege: [], entscheiden: [], entfallen: [], entscheidung: [] };
  for (const a of liste(A)) {
    if (!txt(a.id) || a.geloescht || !g) continue;
    const art = antragArtText(a.typ);
    if (!art) continue;                                   // paie : ne sort jamais
    const st = txt(a.status), erstellt = isoTag(a.createdAt), geaendert = isoTag(a.updatedAt);
    const inWoche = inKw(erstellt, g) || inKw(geaendert, g) || (OFFEN.includes(st) && (!erstellt || erstellt <= g.bis));
    if (!inWoche) continue;
    // M1 : un Mitarbeiter ne voit que SES Anträge, ou un Schichttausch qui le vise (jamais l'absence d'un collègue)
    if (!sicht(a.mitarbeiterId) && !(art === "Schichttausch" && sicht(a.zielMitarbeiterId))) continue;
    const id = `antrag:${txt(a.id)}`;
    objekte.push({ id, art: "antrag", titel: art, zustand: st || NICHT_GELESEN, zustandText: art === "Schichttausch" && st === "genehmigt" && werteEchtAn() ? TAUSCH_OFFEN_TEXT : STATUS_TEXT[st] || st || leer("", a, "status"),
      stand: txt(a.updatedAt || a.createdAt) || NICHT_GELESEN, werte: { erstellt: leer(erstellt, a, "createdAt") }, innen: null });
    if (txt(a.mitarbeiterId) && sicht(a.mitarbeiterId)) { links.push({ von: id, nach: `mitarbeiter:${txt(a.mitarbeiterId)}`, art: "beantragt_von" }); N.add(txt(a.mitarbeiterId), txt(a.name)); }
    if (art === "Schichttausch" && txt(a.zielMitarbeiterId) && sicht(a.zielMitarbeiterId)) { links.push({ von: id, nach: `mitarbeiter:${txt(a.zielMitarbeiterId)}`, art: "tausch_mit" }); N.add(txt(a.zielMitarbeiterId), ""); }
    if (art === "Schichttausch") {
      if (OFFEN.includes(st)) ab.beantragen.push(id);
      if (st === "kollege") ab.kollege.push(id);
      if (["beantragt", "rueckfrage", "pruefung", "genehmigt"].includes(st)) ab.entscheiden.push(id);
    } else if (OFFEN.includes(st) && art !== "Abwesenheit") ab.entscheidung.push(id);
    if (st === "entfallen") ab.entfallen.push(id);
  }

  const imAblauf = new Map(ABLAUF_IDS.map((id) => [id, null]));
  if (A && g) {
    imAblauf.set("d4_antraege_tausch_beantragen", ab.beantragen);
    imAblauf.set("d4_antraege_tausch_kollege_zusage", ab.kollege);
    imAblauf.set("d4_antraege_tausch_entscheiden", ab.entscheiden);
    imAblauf.set("d4_antraege_entfallen_kaskade", ab.entfallen);
    imAblauf.set("d1_app_antrag_entscheidung", ab.entscheidung);
  }
  // les pas de paie du catalogue (« Vorschuss beantragen ») ne sortent pas non plus, ni leurs gestes
  const kat = katalogAblaeufe(ABLAUF_IDS, quellen).map((x) => ({ ...x, schritte: liste(x.schritte).filter((s) => !PAIE.test(`${txt(s.titel)} ${txt(s.gesteId)}`)) }));
  const objVon = (aid) => imAblauf.get(aid);
  const sichtbar = new Set(objekte.map((o) => o.id));
  const signalObjekt = (e) => { const id = txt(e.antragId) ? `antrag:${txt(e.antragId)}` : txt(e.objektId) || null; return id && (!id.startsWith("antrag:") || sichtbar.has(id)) ? id : null; };
  const aus = {
    domaene: DOMAENE, titel: "Anträge",
    stand: standKw(standBauen(q, QUELLEN, tag), g),
    objekte: objekte.sort(nachId),
    links: links.sort(nachLink),
    ablaeufe: ablaeufeBauen(kat, objVon),
    signale: signaleBauen(Array.isArray(q.signale) ? q.signale : null, SIGNALE, signalObjekt),
    gesten: gestenBauen(kat, SCHIRME, objVon),
    nichtGelesen,
  };
  const namenKarte = N.karte();
  if (namenKarte) aus.namen = namenKarte;
  return aus;
}
