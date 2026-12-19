// ============================================================
//  PLANSPIEL-3 · 18.12.2026 — L'INTÉRIEUR D'UN PROFIL, pour la KW choisie (clé planspiel:innen_profile_1218, AUS par défaut :
//  la clé est lue par l'hôte de PLANSPIEL, jamais ici). Ordre de la Chefin du 18.12 : « quand on clique, l'univers de
//  l'élément s'ouvre … l'intérieur de TOUS les profils … et cela doit s'adapter au calendrier. Au moins une lecture. »
//
//  Module PUR (garde H4 ④) : ni React, ni Supabase, ni fetch, ni horloge, ni paie. Les données arrivent dans `quellen`,
//  les mêmes objets que l'hôte H1 passe déjà aux lecteurs O1–O8 (host/quellen.js) ; on ne lit RIEN d'autre :
//   · quellen.dossiers     ← ablaufGesten.liste()  (tagesbericht/ablaufRepository.js) → { ketten: [{ kette, lage }] }
//   · quellen.schalter     ← schalterAn(clé) des clés nommées par ablaeufe.js / signale.js (lecture locale)
//   · quellen.profilNamen  ← DROLE_LABEL (lib/roles.js)
//   · + ce que lesenSignale lit (verteilungStand, regelVon, zielFuer, ansichtenVon, rechtOderStandard, katalogZeile …)
//  Le catalogue V2 (lesen/ablaeufeV2_1216.gen.json, généré par scripts/ablaeufe-1216/rassembler.mjs) est du CODE, pas une
//  donnée : il est importé comme le font fiche.js et ablaeufe.js.
//
//  CE QUE DIT L'INTÉRIEUR (lecture seule ; aucun geste neuf : les gestes listés sont ceux du catalogue, id + lien) :
//   · ablaeufe.eigen / beteiligt : les Abläufe du catalogue dont le profil porte un pas (profil ou « auch » du pas) ;
//   · ablaeufe.laufend / kommend / erledigt : les dossiers réels de la KW (frist ou heure du pas dans la KW ; un pas sans
//     date compte pour la KW qui contient « heute ») — « Du bist dran » et « Bald », la règle de ablaeufe.js#dranLesen ;
//   · signale : ce que la file de l'app lui envoie (lesenSignale, fuerMich) ; les 4 signaux protégés (paie, absence) : nom seul ;
//   · arbeit : sa file de travail de la KW (« Du bist dran ») ;
//   · austausch : avec quels profils et les Mitarbeiter il échange (passages de pas et « weiter » du catalogue, « meldet … an », et les
//     passages réels de la KW) ;
//   · gesten : ses gestes existants (gesteId + écran du catalogue) ; ceux de la paie restent dans l'écran de la paie ;
//   · stand : ce qui a été lu, ce qui ne l'a pas été (« nicht gelesen »), jamais 0 pour une valeur absente.
//  Droits : Leitung (chefin, master) voit tout profil ; un profil voit son propre intérieur ; sinon { verweigert: true } ;
//  `rechte` de l'hôte ne fait que restreindre. Contrat : voir lesenProfilInnen plus bas.
//  Aucun nom de personne, aucun montant, aucun motif d'absence ne sort d'ici.
// ============================================================
import KATALOG from "../../ablaeufeV2_1216.gen.json";
import { katalog1217Angereichert } from "../../katalog1217.js";
import { dranLesen } from "../../ablaeufe.js";
import { lesenSignale, BUERO } from "../../signale.js";
import { kwGrenzen, kwVon, inKw } from "../kw.js"; import { rechtOderListe1219 } from "../../../../../lib/rollenRecht1219.js";   /* fix:rollen_recht_1219 (AUS : LEITUNG.includes) */
import { linkVonSchirm, quellenStand, nurSelbst, bueroSicht, istAbwesenheitsAblauf, ABWESENHEIT_TITEL, ausloeserText } from "../_innen.js";   // + C2-PATCH-NURSELBST (SICHT-MA-PLANSPIEL P1), sur l'aide commune (PLANSPIEL-2)
import { SCHIRME as S_ANTR } from "../antraege.js";
import { SCHIRME as S_BAU } from "../baustelle.js";
import { SCHIRME as S_BER } from "../berichte.js";
import { SCHIRME as S_FG } from "../fahrgemeinschaft.js";
import { SCHIRME as S_KOM } from "../kommunikation.js";
import { SCHIRME as S_PJ } from "../projekte.js";
import { SCHIRME as S_QM } from "../qm.js";
import { SCHIRME as S_UNT } from "../unterkunft.js";
import { SCHIRME as S_VW } from "../verwaltung.js";
import { SCHIRME as S_WP } from "../wochenplan.js";

// LOT 11b (PLANSPIEL-2) : le lien d'un geste est une adresse profonde (« /?ort=… ») ; les tables des domaines de PLANSPIEL-3,
// mises bout à bout (sans leur « tout le reste → null »), puis « tout le reste → null » (« nicht gelesen »).
export const SCHIRME_PROFIL = Object.freeze([...[S_WP, S_BAU, S_ANTR, S_BER, S_FG, S_KOM, S_PJ, S_QM, S_UNT, S_VW]
  .flatMap((t) => t.filter(([re]) => re.source !== ".")), [/./, null]]);

export const INNEN_PROFILE_SCHALTER = "planspiel:innen_profile_1218";
export const NICHT_GELESEN = "nicht gelesen";
export const NICHT_GEMESSEN = "nicht gemessen";
export const LEITUNG = Object.freeze(["chefin", "master"]);
export const MITARBEITER = "mitarbeiter";
/** Les 16 profils de l'app : les 15 du bureau (signale.js#BUERO = public.zwilling_buero_profile()) + le Mitarbeiter. */
export const PROFILE = Object.freeze([...BUERO, MITARBEITER]);
/** Les sources qu'un intérieur de profil lit (le tampon stand.quellen) : les dossiers de l'app et l'état des clés (signale). */
export const PROFIL_QUELLEN = Object.freeze(["dossiers", "schalter"]);
const JEDES = "jedes";
const LOHN = "lohn";
export const PROFIL_NAME_STANDARD = Object.freeze({ master: "Administrator", chefin: "Geschäftsführung", teamleiter: "Teamleiter",
  einsatzleiter: "Einsatzleitung", statistiker: "Statistiker", kraftstoff: "Kraftstoff", fuhrpark: "Fuhrpark", verwaltung: "Verwaltung",
  lohn: "Lohnbuchhaltung", material: "Materialwirtschaft", lnb: "LN-Management", projektmanager: "Projektmanager", unterkunft: "Unterkunft",
  fahrgemeinschaft: "Fahrgemeinschaft", qm: "Qualitätsmanagement", mitarbeiter: "Mitarbeiter" });   // = lib/roles.js DROLE_LABEL (+ Mitarbeiter)

export const INNEN_TEXT = Object.freeze({
  verweigert: "Dieses Innere darf dein Profil nicht sehen.",
  keineKw: "Keine Kalenderwoche gewählt: die Woche ist nicht gelesen.",
  dossiers: "Laufende Abläufe dieser Woche: nicht gelesen.",
  schalter: "Die Schalter-Karte ist nicht gelesen: welche Signale ankommen, ist nicht gelesen.",
  heute: "Das heutige Datum fehlt: Schritte ohne Datum sind keiner Woche zugeordnet.",
  lohn: "Lohn: bleibt bei der Lohnbuchhaltung. Hier steht nur, dass es den Schritt gibt.",
  geschuetzt: "Geschützt: nur der Name, der Inhalt bleibt im Ursprungsschirm.",
});

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const istFehler = (v) => istObj(v) && typeof v.fehler === "string";

/** Le nom d'un profil : quellen.profilNamen (DROLE_LABEL de l'app), sinon la table recopiée ; jamais un nom de personne. */
export function profilName(quellen, p) {
  const n = istObj(quellen && quellen.profilNamen) ? quellen.profilNamen[p] : null;
  return typeof n === "string" && n ? n : PROFIL_NAME_STANDARD[p] || txt(p);
}

/** Droit de lire l'intérieur du profil `ziel` pour le profil `betrachter`. */
export function darfProfilInnen(betrachter, ziel) {
  const b = txt(betrachter), z = txt(ziel);
  return !!b && !!z && (rechtOderListe1219("sonder.vollzugriff", b, LEITUNG) || b === z);
}

const schrittWer = (s) => [txt(s && s.profil), ...liste(s && s.auch).map(txt)].filter(Boolean);
const traegt = (s, p) => { const w = schrittWer(s); return w.includes(p) || w.includes(JEDES); };
const istLohn = (a, s) => /lohn/i.test(txt(a && a.id)) || txt(s && s.profil) === LOHN;

/** Le catalogue V2 lu pour un profil : Abläufe propres, Abläufe où il porte un pas, ses gestes, ses échanges. Pur. */
export function katalogFuer(p, katalog = KATALOG) {
  const eigen = [], beteiligt = [], gesten = [], aus = new Map();
  const mit = (q) => { if (!aus.has(q)) aus.set(q, { mit: q, gibt: 0, bekommt: 0, meldet: 0, ablaeufe: new Set() }); return aus.get(q); };
  const alle = liste(katalog && katalog.ablaeufe);
  const besitzer = new Map(alle.map((a) => [txt(a.id), txt(a.profil)]));
  for (const a of alle) {
    // « weiter » : l'Ablauf suivant appartient à un autre profil → passage de main entre profils
    const ap = txt(a.profil);
    for (const w of liste(a.weiter).map(txt)) {
      const wp = besitzer.get(w);
      if (!wp || wp === ap || wp === JEDES || ap === JEDES) continue;
      if (ap === p) { const e = mit(wp); e.gibt++; e.ablaeufe.add(txt(a.id)); }
      if (wp === p) { const e = mit(ap); e.bekommt++; e.ablaeufe.add(txt(a.id)); }
    }
    const ss = liste(a.schritte);
    const meine = ss.filter((s) => traegt(s, p));
    if (!meine.length && txt(a.profil) !== p) continue;
    const lohnAblauf = istLohn(a, null) || (meine.length > 0 && meine.every((s) => istLohn(a, s)));
    const kurz = { id: txt(a.id), name: txt(a.name), ausloeser: a.ausloeser == null || txt(a.ausloeser) === "" ? null : ausloeserText(a.ausloeser), schritte: ss.length,
      meineSchritte: meine.map((s) => ({ nr: Number(s.nr), titel: txt(s.titel), lohn: istLohn(a, s) })), lohn: lohnAblauf };
    (txt(a.profil) === p ? eigen : beteiligt).push(kurz);
    for (const s of meine) {
      if (istLohn(a, s) || !txt(s.gesteId)) continue;
      gesten.push({ id: txt(s.gesteId), titel: txt(s.titel), ablauf: txt(a.id), nr: Number(s.nr), art: txt(s.ausloeser && s.ausloeser.art) || null,
        schirm: txt(s.schirm) || null, recht: txt(s.recht) || null,
        link: linkVonSchirm(s.schirm, SCHIRME_PROFIL) || NICHT_GELESEN });
    }
    // passages de pas : un pas de p suivi d'un pas d'un autre profil (et l'inverse) ; « meldet … an »
    for (let i = 0; i < ss.length; i++) {
      const s = ss[i], n = ss[i + 1];
      const sp = txt(s.profil), np = n ? txt(n.profil) : "";
      if (n && sp && np && sp !== np && sp !== JEDES && np !== JEDES) {
        if (sp === p) { const e = mit(np); e.gibt++; e.ablaeufe.add(txt(a.id)); }
        if (np === p) { const e = mit(sp); e.bekommt++; e.ablaeufe.add(txt(a.id)); }
      }
      for (const m of liste(s.meldet)) {
        const an = liste(m && m.an).map(txt).filter(Boolean);
        if (sp === p) for (const q of an) if (q !== p) { const e = mit(q); e.meldet++; e.ablaeufe.add(txt(a.id)); }
        if (sp && sp !== p && an.includes(p)) { const e = mit(sp); e.bekommt++; e.ablaeufe.add(txt(a.id)); }
      }
    }
  }
  const austausch = [...aus.values()].map((e) => ({ ...e, ablaeufe: [...e.ablaeufe].sort() }))
    .sort((x, y) => y.gibt + y.bekommt + y.meldet - (x.gibt + x.bekommt + x.meldet) || x.mit.localeCompare(y.mit));
  const seen = new Set();
  return { eigen, beteiligt, gesten: gesten.filter((g) => { const k = `${g.id}|${g.ablauf}`; if (seen.has(k)) return false; seen.add(k); return true; }), austausch };
}

/** Un dossier réel appartient à la KW si sa Frist (ou l'heure du pas) y tombe ; sans date : la KW de « heute ». */
function dossierInKw(e, g, heuteKw) {
  if (e.frist) return inKw(e.frist, g);
  return !!heuteKw && heuteKw === g.kw;
}

/** Les pas faits dans la KW (lage : stand « erledigt » et heure de la tâche dans la KW), pour le profil. */
function erledigtInKw(ketten, p, g) {
  const out = [];
  for (const e of liste(ketten)) {
    const k = e && e.kette;
    if (!istObj(k)) continue;
    const folge = k.kontext && k.kontext.folge;
    const ss = liste(folge && folge.schritte);
    for (const z of liste(e.lage)) {
      if (!istObj(z) || z.stand !== "erledigt") continue;
      const a = istObj(z.aufgabe) ? z.aufgabe : {};
      const am = [a.erledigtAm, a.erledigt_am, a.updated_at, a.updatedAt].map(txt).find((v) => /^\d{4}-\d{2}-\d{2}/.test(v)) || null;
      if (!am || !inKw(am, g)) continue;
      const s = ss.find((x) => istObj(x) && Number(x.nr) === Number(z.nr));
      const wer = s ? [txt(s.profil), ...liste(s.teile).map((t) => txt(t && t.profil))].filter(Boolean) : [];
      if (!wer.includes(p)) continue;
      out.push({ ketteId: txt(k.id), ablaufId: txt(folge && folge.modell && folge.modell.id) || null, name: txt(folge && folge.modell && folge.modell.name) || "Ablauf",
        nr: Number(z.nr), schritt: txt(z.titel), am: am.slice(0, 10) });
    }
  }
  return out;
}

/** L'intérieur brut (forme de travail) : { ziel, kw, betrachter, heute }. Voir lesenProfilInnen pour le contrat. */
export function profilInnenRoh(quellen = {}, { ziel = null, kw = null, betrachter = null, heute = null, selbst = null } = {}) {
  const p = txt(ziel);
  if (!PROFILE.includes(p)) return { verweigert: true, grund: "unbekanntes Profil" };
  if (!darfProfilInnen(betrachter, p)) return { verweigert: true, text: INNEN_TEXT.verweigert };
  const q = istObj(quellen) ? quellen : {};
  const g = kwGrenzen(kw);
  const h = typeof heute === "string" && /^\d{4}-\d{2}-\d{2}/.test(heute) ? heute.slice(0, 10) : null;
  const nichtGelesen = [];
  const K = katalogFuer(p, q.katalog1217 === true ? katalog1217Angereichert() : KATALOG);   // D1 : clé planspiel:katalog_1217_1218
  const lohnProfil = p === LOHN;

  // dossiers réels de la KW
  let laufend = NICHT_GELESEN, kommend = NICHT_GELESEN, erledigt = NICHT_GELESEN, arbeit = NICHT_GELESEN;
  const d = q.dossiers;
  // C2-PATCH-NURSELBST (SICHT-MA-PLANSPIEL P1) : un compte Mitarbeiter ne lit que SES dossiers (kontext.ma === selbst, par id ;
  //  sans selbst : aucun) ; un Ablauf d'absence y dit « Abwesenheit », sans pas ni modèle (règle de zentrale.js). Bureau : inchangé.
  const maSicht = !bueroSicht(betrachter), darf = nurSelbst(betrachter, selbst);   // la même décision bureau / selbst que M1–M9
  const eigene = (ketten) => (maSicht ? liste(ketten).filter((e) => istObj(e && e.kette) && istObj(e.kette.kontext) && darf(e.kette.kontext.ma)) : ketten);
  const abw = (e) => (maSicht && istAbwesenheitsAblauf(e.ablaufId, e.name, e.schritt) ? { ...e, ablaufId: null, name: ABWESENHEIT_TITEL, schritt: null } : e);
  if (!g) nichtGelesen.push({ id: "kw", text: INNEN_TEXT.keineKw });
  else if (istObj(d) && !istFehler(d) && Array.isArray(d.ketten)) {
    if (!h) nichtGelesen.push({ id: "heute", text: INNEN_TEXT.heute });
    const teileAn = istObj(q.schalter) && q.schalter["netz:profil_teile_1206"] === true;
    const D = dranLesen(eigene(d.ketten), { heute: h, teileAn });
    const hk = h ? kwVon(h) : null;
    const maske = (e) => (lohnProfil || (e.ablaufId && /lohn/i.test(e.ablaufId)) ? { ...e, schritt: e.schritt, lohn: true } : e);
    laufend = D.dran.filter((e) => e.profil === p && dossierInKw(e, g, hk)).map(maske).map(abw);
    kommend = D.bald.filter((e) => e.profil === p && dossierInKw(e, g, hk)).map(maske).map(abw);
    erledigt = erledigtInKw(eigene(d.ketten), p, g).map(abw);
    arbeit = laufend.map((e) => ({ ketteId: e.ketteId, ablauf: e.name, schritt: e.schritt, frist: e.frist, fristLage: e.fristLage, lohn: !!e.lohn }));
  } else nichtGelesen.push({ id: "dossiers", text: istFehler(d) ? `${INNEN_TEXT.dossiers} (${txt(d.fehler)})` : INNEN_TEXT.dossiers });

  // Signale : ce que la file de l'app lui envoie
  let signale = NICHT_GELESEN;
  if (istObj(q.schalter)) {
    const S = lesenSignale(q, { profil: p, heute: h });
    signale = liste(S.eintraege).filter((x) => x && x.fuerMich === true)
      .map((x) => (x.geschuetzt ? { id: txt(x.id), art: txt(x.art), name: txt(x.name), geschuetzt: true, text: INNEN_TEXT.geschuetzt }
        : { id: txt(x.id), art: txt(x.art), name: txt(x.name), weg: txt(x.weg) || null }));
  } else nichtGelesen.push({ id: "schalter", text: INNEN_TEXT.schalter });

  // échanges : catalogue + passages réels de la KW
  const live = new Map();
  if (Array.isArray(kommend)) for (const e of kommend) for (const v of liste(e.jetztBei)) if (v !== p) live.set(v, (live.get(v) || 0) + 1);   // garde:null-ok compteur
  const austausch = K.austausch.map((e) => ({ mit: e.mit, name: profilName(q, e.mit), gibt: e.gibt, bekommt: e.bekommt, meldet: e.meldet,
    ablaeufe: e.ablaeufe, dieseWoche: Array.isArray(kommend) ? live.get(e.mit) || 0 : NICHT_GELESEN }));   // garde:null-ok compteur lu
  for (const [v, n] of live) if (!austausch.some((e) => e.mit === v)) austausch.push({ mit: v, name: profilName(q, v), gibt: 0, bekommt: 0, meldet: 0, ablaeufe: [], dieseWoche: n });

  // ses écrans : ansichtenVon(profil) de l'app (lib/roles.js), passé par l'hôte comme à lesenSignale
  let schirme = NICHT_GELESEN;
  if (typeof q.ansichtenVon === "function") { try { schirme = liste(q.ansichtenVon(p)).map(txt).filter(Boolean); } catch { schirme = NICHT_GELESEN; } }
  if (!Array.isArray(schirme)) nichtGelesen.push({ id: "schirme", text: "Welche Schirme das Profil sieht: nicht gelesen." });
  const zahl = (x) => (Array.isArray(x) ? x.length : NICHT_GELESEN);
  return {
    art: "profil",
    id: p,
    name: profilName(q, p),
    kw: g ? g.kw : NICHT_GELESEN,
    von: g ? g.von : null,
    bis: g ? g.bis : null,
    lohn: lohnProfil ? INNEN_TEXT.lohn : null,
    ablaeufe: { eigen: K.eigen, beteiligt: K.beteiligt, laufend, kommend, erledigt },
    signale,
    arbeit,
    austausch,
    gesten: K.gesten,
    schirme,
    stand: {
      kw: g ? g.kw : NICHT_GELESEN,
      heute: h,
      betrachter: txt(betrachter),
      zahlen: { eigeneAblaeufe: K.eigen.length, beteiligt: K.beteiligt.length, laufend: zahl(laufend), kommend: zahl(kommend),
        erledigt: zahl(erledigt), signale: zahl(signale), arbeit: zahl(arbeit), austausch: austausch.length, gesten: K.gesten.length },
      gelesen: ["katalog", ...(Array.isArray(laufend) ? ["dossiers"] : []), ...(Array.isArray(signale) ? ["signale"] : [])],
      nichtGelesen: nichtGelesen.map((x) => x.id),
      quellen: quellenStand(q, PROFIL_QUELLEN),
    },
    nichtGelesen,
  };
}

/** `rechte` de l'hôte ne peut que RESTREINDRE : { innen: false } ou { lesen: false } → refus. */
export function rechteErlauben(rechte) {
  if (!istObj(rechte)) return true;
  return rechte.innen !== false && rechte.lesen !== false && rechte.verweigert !== true;
}

/**
 * LE CONTRAT DE PLANSPIEL (18.12, relayé par COORD) :
 *   lesenInnen<Domaene>(quellen, { profil, heute, rechte, namen }) → { domaene, titel, ziel, stand, objekte, links, ablaeufe,
 *   signale, gesten, nichtGelesen } | { verweigert: true }.
 *   · profil = le profil QUI REGARDE ; ziel = le profil regardé ; la KW se déduit de « heute » (le curseur KW fixe heute) ;
 *     `kw` explicite reste accepté (banc, et une KW sans « heute »).
 */
export function lesenProfilInnen(quellen = {}, { profil = null, ziel = null, heute = null, rechte = null, namen = false, kw = null, selbst = null } = {}) {
  void namen;   // un intérieur de profil ne porte aucun nom de personne
  if (!rechteErlauben(rechte)) return { verweigert: true, text: INNEN_TEXT.verweigert };
  const h = typeof heute === "string" && /^\d{4}-\d{2}-\d{2}/.test(heute) ? heute.slice(0, 10) : null;
  const r = profilInnenRoh(quellen, { ziel, betrachter: profil, heute: h, kw: kw || (h ? kwVon(h) : null), selbst });
  if (r.verweigert) return r;
  const links = r.gesten.map((g) => ({ art: "geste", titel: g.titel, gesteId: g.id, schirm: g.schirm, link: g.link, ablauf: g.ablauf }));
  return {
    domaene: "profil",
    titel: r.name,
    ziel: r.id,
    kw: r.kw, von: r.von, bis: r.bis,
    stand: r.stand,
    objekte: { arbeit: r.arbeit, austausch: r.austausch, schirme: r.schirme, lohn: r.lohn },
    links,
    ablaeufe: r.ablaeufe,
    signale: r.signale,
    gesten: r.gesten,
    nichtGelesen: r.nichtGelesen,
  };
}

/** Fabrique d'un lecteur de profil (un fichier par profil : lesen/innen/profil/<profil>.js), au contrat. */
export function profilLeser(p, extra = null) {
  return (quellen = {}, opts = {}) => {
    const r = lesenProfilInnen(quellen, { ...opts, ziel: p });
    return !r.verweigert && typeof extra === "function" ? { ...r, objekte: { ...r.objekte, ...extra(quellen, opts, r) } } : r;
  };
}
