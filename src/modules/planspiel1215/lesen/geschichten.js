// ============================================================
//  PLANSPIEL 1215 · LOT O9 — LE LECTEUR « GESCHICHTEN » : les histoires que « Zusehen » rejoue pas à pas
//  (clé concept:planspiel_1215, AUS par défaut). Une histoire = un déclencheur + des pas ordonnés ; chaque pas dit QUI agit
//  (un profil, des parties parallèles, le détenteur de la fonction, le Zwilling) et QUOI ; « du » quand c'est le profil donné.
//
//  Module PUR : aucun import React, supabase ou fetch, aucune horloge. Il n'importe que des fichiers PURS de l'app (le banc
//  vérifie la liste) et ne lit que ce que l'hôte passe dans `quellen`. Il ne calcule aucun chiffre métier nouveau : il raconte
//  ce que les sources de la prod 6346443653 disent. Valeur inconnue → nichtGemessen, jamais 0. Lohn : pas gris, porté par
//  le détenteur de la fonction (ou par la Lohnbuchhaltung quand la v2 le dit), jamais joué, jamais un montant. Machbarkeit :
//  jamais une histoire.
//
//  IMPORTS (purs, présents à 6346443653) :
//   · src/modules/tagesbericht/profilVerteilungV2.json   LA répartition des pas (v2-1207, migration 20261207120700).
//                                                       Jamais src/lib/zwilling/katalogModelle-1204.gen.json#funktionen.
//   · src/lib/zwilling/drahtVorschlaege.js (+ drahtT15, drahtT15bis, drahtLnOffenbach1208, drahtNkVerw1214, drahtResPsa1214)
//                                                       les liens (Drähte) composés comme la fonction edge netz-vorschlaege.
//   · src/lib/zwilling/verdrahtungKern.js               QUELLE, WIRKUNG, KALENDER, SCHUTZ (les mêmes contrôles que verdrahten()).
//   · src/lib/zwilling/netzKern.gen.json                le registre des 46 signaux (stand « paie » → le lien est protégé).
//   · src/modules/zwillingRegler/anker.js               REGEL_ANKER, EREIGNIS_ANKER (signal / événement → ligne du catalogue).
//   · src/modules/zwillingRegler/q1Konzept/katalogAuszug.js  katalogZeile(id) : les profils d'une ligne du catalogue (KATALOG-1213).
//   · src/modules/zwillingRegler/vertretungVorschlag.js VERTRETUNG_VORSCHLAG (la Vertretung que le Zwilling propose).
//
//  QUELLEN ATTENDUES (nom exact dans le code de la prod 6346443653 ; toutes facultatives, absente = « nicht gelesen ») :
//   · quellen.schalter          readFromKarte()  src/lib/schalterKarte.js / src/data/backendFlag.js (carte read_from : { "<clé>": "an" }).
//                               Clés lues : netz:profil_verteilung_1207, netz:profil_empfang_1206, netz:profil_teile_1206,
//                               netz:draht_qe_1202 et celles des lots T2/T4b/T5/T15/T15bis/LN-Offenbach/NK-Verw/Res-PSA
//                               (t2Schalter, DRAHT_T45_SCHALTER, t15Schalter, t15bisSchalter, lnOffenbachSchalter, nkVerwSchalter,
//                               resPsaSchalter), zwilling:autopilot_1214, zwilling:katalog_verteilung_1213, zwilling:alt_rueckbau_1213,
//                               zwilling:katalog_ueberall_1213, zwilling:concept_reste_1213, n3:q2_reste_1213, entscheidungen:nur_recht.
//   · quellen.verteilung        profilVerteilungV2.json (src/modules/tagesbericht/) — par défaut le fichier importé ici.
//   · quellen.modelle           ablaufRepository.lesen() (src/modules/tagesbericht/ablaufRepository.js, RPC tagesbericht_ablaeufe_lesen)
//                               → [{ id, name, schritte: [{ nr, titel, funktion_id, frist_werktage }] }] : seulement les Fristen.
//   · quellen.verteilungStand   verteilungStand()  src/modules/zwillingRegler/stand.js (RPC zwilling_katalog_stand) :
//                               { zeilen: Map(id → profils) | [{ id, v }] } ; absent → katalogZeile du fichier (catalogue du 13.12).
//   · quellen.regelVon          regelVon(code)     src/lib/entscheidungen.js (le nom allemand d'un signal : .text).
//   · quellen.zielFuer          zielFuer(regel, profil)  src/lib/entscheidungen.js   } les 4 signaux protégés vont aux profils
//   · quellen.ansichtenVon      ansichtenVon(drole)      src/lib/roles.js            } qui ouvrent l'écran cible de la règle.
//   · quellen.rechtOderStandard rechtOderStandard(recht, drole, liste)  src/lib/rechteSpeicher.js (droit nurRecht, clé entscheidungen:nur_recht).
//   · quellen.drahtQuelleText   drahtQuelleText(von)     src/modules/tagesbericht/netzVorschlaege.js (le déclencheur d'un lien en mots).
//   · quellen.draehte           RPC tagesbericht_draehte_lesen() (migr. 20261128900200) → [{ draht_id, entscheidung, stufe }].
//   · quellen.selbst            RPC zwilling_selbststaendigkeit_lesen() (selbstPorten().lesen(), zwillingRegler/selbst/selbst.js)
//                               → { global, bereiche: [{ bereich, stufe }] } ; le Bereich « ablaeufe » (Abläufe & Netz) compte.
//   · quellen.regler            RPC zwilling_regler_lesen() (reglerPorten().lesen, zwillingRegler/etape7/stand.js) → { matrix: [{ profil, vertretung }] }.
//   · quellen.glieder           GLIEDER       src/modules/zwillingRegler/stundenKette.js (les 7 gares et leur profil).
//   · quellen.bedingungen       BEDINGUNGEN   src/modules/zwillingRegler/stundenKette.js (les 8 conditions, leur profil, leurs règles).
//   · quellen.ketten            KATALOG_KETTEN  src/lib/zwilling/katalog.js (les Handlungsketten du code).
//   · quellen.ketteWorte        SCHRITT_WORT    src/modules/ketten/wortlaut.js (le nom allemand d'un pas de chaîne, par son label).
//   · quellen.ketteTitel        AUFGABEN_KETTE_TEXT  src/modules/ketten/aufgabenKetteText.js (le titre d'une chaîne).
//   · quellen.profilNamen       DROLE_LABEL     src/lib/roles.js.
//  Aucune clé interdite n'est lue. Aucune donnée de paie, aucun nom de personne.
//
//  SORTIE : { stand, eintraege: [Geschichte], nichtGemessen: [{ id, text }] }
//   Geschichte = { id, art, titel, ausloeser: { art, text }, schritte: [Schritt], fuerMich, quelle }
//   Schritt    = { nr, titel, text, wer: { art, profile, funktion_id }, du, grau, entscheidung?, nur?, wennNein? }
//     wer.art ∈ profil | teile | funktion (détenteur de la fonction ce jour-là) | zwilling | mensch | niemand | nicht_gelesen
//     entscheidung = { ja, nein } : un choix ; `nur: i` = seulement après « Ja » au pas i ; `wennNein: i` = seulement après « Nein ».
// ============================================================
import V2_DATEI from "../../tagesbericht/profilVerteilungV2.json";
import KERN from "../../../lib/zwilling/netzKern.gen.json";
import { drahtKatalog, t2Schalter, DRAHT_QE_SCHALTER, DRAHT_T45_SCHALTER } from "../../../lib/zwilling/drahtVorschlaege.js";
import { drahtKatalogT15, t15Schalter } from "../../../lib/zwilling/drahtT15.js";
import { drahtKatalogT15bis, t15bisSchalter } from "../../../lib/zwilling/drahtT15bis.js";
import { drahtKatalogLnOffenbach, lnOffenbachSchalter } from "../../../lib/zwilling/drahtLnOffenbach1208.js";
import { drahtKatalogNkVerw, nkVerwSchalter } from "../../../lib/zwilling/drahtNkVerw1214.js";
import { drahtKatalogResPsa, resPsaSchalter } from "../../../lib/zwilling/drahtResPsa1214.js";
import { QUELLE, WIRKUNG, KALENDER, SCHUTZ } from "../../../lib/zwilling/verdrahtungKern.js";
import { REGEL_ANKER, EREIGNIS_ANKER } from "../../zwillingRegler/anker.js";
import { katalogZeile as katalogZeileDatei } from "../../zwillingRegler/q1Konzept/katalogAuszug.js";
import { VERTRETUNG_VORSCHLAG } from "../../zwillingRegler/vertretungVorschlag.js";

export const NICHT_GEMESSEN = "nicht gemessen";
export const NICHT_GELESEN = "nicht gelesen";
export const GESCHICHTEN_QUELLE = "src/modules/tagesbericht/profilVerteilungV2.json";

// ---- tables recopiées de la prod (chacune comparée à sa source par le banc) ----------------------------------------
/** stand.js BUERO_PROFILE = public.zwilling_buero_profile() : les 15 profils, dans l'ordre de la prod. */
export const BUERO = Object.freeze(["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff",
  "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"]);
/** entscheidungen.js ZWILLING_GESCHUETZT : paie et absence, jamais hors de l'écran d'origine. */
export const GESCHUETZT = Object.freeze(["lohn_ist_abweichung", "monat_nicht_abschliessbar", "lohn_abrechnung_ungesehen", "abwesenheit_offen"]);
/** zwilling_ereignis_profile, liste d'hier (v_alt), 20261213170000:90-102. sperrpause et panne : clé concept_reste. */
export const EREIGNIS_ALT = Object.freeze({
  krankmeldung: ["einsatzleiter", "lohn", "fahrgemeinschaft", "unterkunft"],
  planaenderung: ["unterkunft", "material", "fahrgemeinschaft", "fuhrpark", "projektmanager"],
  neuer_auftrag: ["projektmanager", "einsatzleiter", "material", "unterkunft"],
  baustellenende: ["material", "unterkunft", "lnb", "projektmanager"],
  aufnahme: ["verwaltung", "material", "qm", "lohn"],
  nachweis_ablauf: ["verwaltung", "fuhrpark", "einsatzleiter"],
  ln_abgelehnt: ["lnb", "qm", "projektmanager", "sakra"],
  arbeitsunfall: ["chefin", "fuhrpark", "verwaltung", "einsatzleiter", "qm"],
  ausfall: ["chefin", "einsatzleiter"],
  sperrpause: ["einsatzleiter", "projektmanager", "fahrgemeinschaft", "unterkunft", "lnb"],
  panne: ["fuhrpark", "einsatzleiter", "fahrgemeinschaft"],
});
const EREIGNIS_IMMER_ALT = new Set(["krankmeldung", "arbeitsunfall", "ausfall"]);
/** n3_ereignis_start_ziel, 20261213661000:79-90 ; absent = rien n'est démarré. */
export const START_ZIEL = Object.freeze({
  neuer_auftrag: { tun: "starten", ablauf: "neue_baustelle", nr: 1 },
  baustellenende: { tun: "starten", ablauf: "baustellenende", nr: 1 },
  aufnahme: { tun: "starten", ablauf: "neueinstellung", nr: 1 },
  nachweis_ablauf: { tun: "starten", ablauf: "nachweis_ablauf", nr: 1 },
  ausfall: { tun: "starten", ablauf: "abwesenheit_ersatz", nr: 1 },
  ln_abgelehnt: { tun: "melden", ablauf: "ln_anforderung", nr: 4 },
});
/** Les événements (concept ch. 13, puis les 2 « Störungen » du serveur sous concept_reste). `fakt` = l'art écrite au journal
 *  (Krankmeldung → « ausfall », 20261213731400) ; `kette` = la Handlungskette du code qui part avec (KATALOG_KETTEN). */
export const EREIGNISSE = Object.freeze([
  { id: "krankmeldung", fakt: "ausfall", bild: "krank", name: "Ausfall (aus Krankmeldung)", kette: "abwesenheit", konzept: true },
  { id: "planaenderung", fakt: "planaenderung", bild: "planaenderung", name: "Planänderung", kette: null, konzept: true },
  { id: "neuer_auftrag", fakt: "neuer_auftrag", bild: "auftrag", name: "Neuer Auftrag", kette: "neuer_auftrag", konzept: true },
  { id: "baustellenende", fakt: "baustellenende", bild: "baustellenende", name: "Baustellenende", kette: "baustellenende", konzept: true },
  { id: "aufnahme", fakt: "aufnahme", bild: "aufnahme", name: "Neue Person", kette: "aufnahme", konzept: true },
  { id: "nachweis_ablauf", fakt: "nachweis_ablauf", bild: "ablauf", name: "Nachweis läuft ab", kette: "erneuerung_nachweis", konzept: true },
  { id: "ln_abgelehnt", fakt: "ln_abgelehnt", bild: "ln_abgelehnt", name: "LN abgelehnt", kette: null, konzept: true },
  { id: "arbeitsunfall", fakt: "arbeitsunfall", bild: "unfall", name: "Arbeitsunfall", kette: null, konzept: true },
  { id: "sperrpause", fakt: "sperrpause", bild: null, name: "Sperrpause entfällt", kette: null, konzept: false },
  { id: "panne", fakt: "panne", bild: null, name: "Panne am Fahrzeug", kette: null, konzept: false },
].map((e) => Object.freeze(e)));
export const SCHALTER = Object.freeze({
  verteilung: "netz:profil_verteilung_1207", empfang: "netz:profil_empfang_1206", teile: "netz:profil_teile_1206",
  autopilot: "zwilling:autopilot_1214",
  katalogVerteilung: "zwilling:katalog_verteilung_1213", rueckbau: "zwilling:alt_rueckbau_1213",
  ueberall: "zwilling:katalog_ueberall_1213", conceptReste: "zwilling:concept_reste_1213", ereignisStart: "n3:q2_reste_1213",
});
/** Les mots des déclencheurs quand drahtQuelleText n'est pas passé (même sens que QUELLE_TEXT / KALENDER_TEXT de l'app). */
const TAKT = Object.freeze({ woechentlich: "Jede Woche", monatlich: "Jeden Monat", quartal: "Jedes Quartal", halbjaehrlich: "Jedes halbe Jahr", jaehrlich: "Jedes Jahr" });
const ANTRAG = Object.freeze({ krank: "Krankmeldung", urlaub: "Urlaubsantrag", vorschuss: "Antrag auf Vorschuss", gespraech: "Gespräch oder sonstiger Antrag" });
const AUSLOESER_ART = Object.freeze({ glocke: "Meldung aus der App", regel: "Ein Signal der App", kalender: "Fester Termin", ereignis: "Ereignis in der App",
  kette: "Handlungskette", ende: "Ende eines Ablaufs", schritt: "Schritt eines Ablaufs", frist: "Frist" });
const SCHUTZ_WORT = Object.freeze({ paie: "Lohn", person: "Entscheidung über eine Person", geld: "Geld", kunde: "geht zum Kunden", unumkehrbar: "nicht umkehrbar", signatur: "Unterschrift" });
const LOHN = "lohn";
/** entscheidungen.js ZWILLING_HEIM = roles.js LAGE_ANSICHT : où arrive un fait du catalogue hors du menu. */
export const LAGE = "lage";
const MACHBAR = /machbar/i;

// ---- petits outils purs --------------------------------------------------------------------------------------------
const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const fn = (f) => (typeof f === "function" ? f : null);
const an = (k, s) => !!k && k[s] === "an";
const und = (w) => (w.length <= 1 ? w.join("") : `${w.slice(0, -1).join(", ")} und ${w[w.length - 1]}`);
const kurz = (l, max) => `${l.slice(0, max).join(" · ")}${l.length > max ? ` und ${l.length - max} weitere` : ""}`;
const werktage = (n) => (Number.isFinite(n) ? `${n} ${n === 1 ? "Werktag" : "Werktage"}` : NICHT_GELESEN);
const nachBuero = (set) => BUERO.filter((p) => set.has(p));

/** stand.js#profileDerZeile : « cockpit » déplié, inconnus écartés, ordre de la prod (bureau seul). */
export function bueroDerZeile(v) {
  const roh = Array.isArray(v) ? v : typeof v === "string" ? v.split(",") : [];
  const s = new Set();
  for (const x of roh) { const p = txt(x); if (p === "cockpit") BUERO.forEach((b) => s.add(b)); else if (BUERO.includes(p)) s.add(p); }
  return nachBuero(s);
}

/** Le lien d'un lien (verdrahtungKern.js#normDraht, recopié) : { id, von, quelle, typ, nach, nr, wirkung, wenn, schutz, art }. */
function normDraht(d) {
  if (!istObj(d) || !txt(d.id)) return null;
  const wirkung = Object.values(WIRKUNG).includes(txt(d.wirkung)) ? txt(d.wirkung) : WIRKUNG.STARTET;
  const [nach, nrRoh] = txt(d.nach).split("#");
  const nr = nrRoh ? Number(nrRoh) : null;
  const von = txt(d.von), i = von.indexOf(":");
  return { id: txt(d.id), von, quelle: i < 0 ? von : von.slice(0, i), typ: i < 0 ? "" : von.slice(i + 1), nach, nr: Number.isInteger(nr) ? nr : null, wirkung,
    wenn: txt(d.wenn) || null, schutz: liste(d.schutz).map(txt).filter((s) => s in SCHUTZ), art: txt(d.art) || null };
}

/** Le catalogue des liens tel que la fonction edge netz-vorschlaege le compose sur la carte read_from (index.ts:68-74, 100). */
export function drahtKatalogFuer(karte) {
  const k = istObj(karte) ? karte : {};
  const lesen = (x) => k[x] === "an";
  const t45 = Object.fromEntries(Object.values(DRAHT_T45_SCHALTER).map((x) => [x, lesen(x)]));
  return drahtResPsa(drahtKatalogNkVerw(drahtKatalogLnOffenbach(drahtKatalogT15bis(drahtKatalogT15(
    drahtKatalog(lesen(DRAHT_QE_SCHALTER), t2Schalter(k), t45), t15Schalter(k)), t15bisSchalter(k)), lnOffenbachSchalter(k)), nkVerwSchalter(k)), resPsaSchalter(k));
}
const drahtResPsa = (kat, s) => drahtKatalogResPsa(kat, s);

// ---- les Abläufe (v2) ----------------------------------------------------------------------------------------------
/** Les 53 Abläufe et leurs pas selon la v2 (même lecture que le lot O1, lesen/ablaeufe.js#ablaufModelle). */
export function ablaufModelle(v2, { teileAn = true, modelle = null } = {}) {
  const nein = liste(v2 && v2.nicht_anwendbar);
  const srvKarte = new Map(liste(modelle).filter(istObj).map((a) => [txt(a.id), liste(a.schritte)]));
  return liste(v2 && v2.ablaeufe).map((a) => {
    const roh = liste(a.schritte).map((s) => {
      const ken = liste(s.kennung).filter(istObj).map((k) => ({ f: txt(k.funktion_id) || null, t: txt(k.titel) }));
      return { nr: Number(s.nr), titel: txt(s.titel), namen: [...new Set([txt(s.titel), ...ken.map((k) => k.t)])], profil: txt(s.profil) || null,
        teile: liste(s.teile).length ? s.teile : null, funktion_id: ken.length === 1 ? ken[0].f : null,
        // catalogue v2-1216 : la Frist est dans le pas (et en Std. pour l'urgent) ; la v2 n'en porte pas → null, comme hier
        frist: Number.isFinite(s.frist_werktage) ? s.frist_werktage : null, ...(Number.isFinite(s.frist_std) ? { fristStd: s.frist_std } : {}) };
    });
    for (const x of nein) if (txt(x.ablauf_id) === txt(a.id)) roh.push({ nr: Number(x.nr), titel: txt(x.titel), namen: [txt(x.titel)], profil: null, teile: null, funktion_id: null,
      frist: Number.isFinite(x.frist_werktage) ? x.frist_werktage : null, grund: txt(x.grund) || null, ...(txt(x.grund) && !["lohn", "vier_augen"].includes(txt(x.grund)) ? { grundText: txt(x.text) } : {}) });
    roh.sort((x, y) => x.nr - y.nr);
    for (const n of liste(a.neu)) {
      const i = roh.findIndex((x) => x.nr === Number(n.nach_nr));
      roh.splice(i < 0 ? roh.length : i + 1, 0, { nr: null, titel: txt(n.titel), namen: [txt(n.titel)], profil: txt(n.profil) || null, teile: liste(n.teile).length ? n.teile : null,
        funktion_id: txt(n.funktion_id) || null, frist: Number.isFinite(n.frist_werktage) ? n.frist_werktage : null });
    }
    const srv = srvKarte.get(txt(a.id)) || null;
    const schritte = roh.map((s, i) => {
      const m = srv ? srv.find((x) => istObj(x) && s.namen.includes(txt(x.titel))) || null : null;
      const teile = s.teile && teileAn ? s.teile.map((t) => ({ profil: txt(t.profil), titel: txt(t.titel), frist: Number.isFinite(t.frist_werktage) ? t.frist_werktage : null })) : null;
      const traeger = teile ? "teile" : s.profil ? "profil" : "funktion";
      // KORREKTUR 16.12 (INHALT) : nr = la place à l'écran (1..N) ; kat = le numéro du pas DANS LE CATALOGUE, seul utilisé pour apparier
      // les Drähte et les événements (un catalogue à trous ou avec des pas ajoutés ne décale plus rien)
      return { nr: i + 1, kat: Number.isFinite(s.nr) ? s.nr : null, titel: m ? txt(m.titel) : s.titel, traeger, profile: teile ? [...new Set(teile.map((t) => t.profil))] : s.profil ? [s.profil] : [], teile,
        funktion_id: (m && txt(m.funktion_id)) || s.funktion_id || null,
        frist: s.frist != null ? s.frist : m && Number.isFinite(m.frist_werktage) ? m.frist_werktage : null,
        grund: s.grund || null, ...(s.fristStd != null ? { fristStd: s.fristStd } : {}), ...(s.grundText ? { grundText: s.grundText } : {}),
        grau: s.grund === "lohn" || (teile ? teile.some((t) => t.profil === LOHN) : s.profil === LOHN) };
    });
    return { id: txt(a.id), name: txt(a.name), ...(txt(a.ausloeser) ? { ausloeser: txt(a.ausloeser) } : {}), schritte };
  });
}

// ---- le lecteur ----------------------------------------------------------------------------------------------------
export function lesenGeschichten(quellen, { profil = null, heute = null } = {}) {
  const q = istObj(quellen) ? quellen : {};
  const karte = istObj(q.schalter) ? q.schalter : null;
  const ich = txt(profil) || null;
  const nichtGemessen = [];
  const ng = (id, text) => { if (!nichtGemessen.some((x) => x.id === id)) nichtGemessen.push({ id, text }); };
  const pName = (p) => { const n = istObj(q.profilNamen) ? q.profilNamen[p] : null; return typeof n === "string" && n ? n : p; };

  // -- Abläufe -------------------------------------------------------------------------------------------------------
  const v2 = istObj(q.verteilung) ? q.verteilung : V2_DATEI;
  const verteilungAn = karte ? an(karte, SCHALTER.verteilung) && an(karte, SCHALTER.empfang) : null;
  const teileAn = karte ? an(karte, SCHALTER.teile) : true;
  if (!karte) ng("schalter", "Die Schalter der App wurden nicht gelesen: ob Profil-Verteilung, Netz und Autopilot an sind, ist nicht gemessen.");
  else if (!verteilungAn) ng("verteilung", "Die Profil-Verteilung ist aus: jeder Schritt geht an die Person, die die Funktion trägt.");
  const modelle = ablaufModelle(v2, { teileAn: verteilungAn === false ? false : teileAn, modelle: Array.isArray(q.modelle) ? q.modelle : null });
  const ablaufVon = new Map(modelle.map((a) => [a.id, a]));
  const ablaufName = (id) => (ablaufVon.get(id) ? ablaufVon.get(id).name : null);
  /** Le pas d'un Ablauf par son numéro de catalogue (jamais par sa place). */
  const schrittKat = (aid, n) => { const a = ablaufVon.get(aid); return a && Number.isFinite(n) ? a.schritte.find((s) => s.kat === n) || null : null; };
  if (!Array.isArray(q.modelle)) ng("fristen", "Die Fristen der Schritte wurden nicht gelesen (die Ablauf-Vorlagen liest nur die Leitung).");

  /** Qui porte un pas d'Ablauf → { art, profile, funktion_id }. Profil-Verteilung aus : le détenteur de la fonction. */
  const werVon = (s) => {
    if (verteilungAn === false || s.traeger === "funktion") return { art: "funktion", profile: [], funktion_id: s.funktion_id };
    return { art: s.traeger, profile: s.profile, funktion_id: s.funktion_id };
  };
  const istIch = (wer) => !!ich && (wer.art === "profil" || wer.art === "teile") && wer.profile.includes(ich);
  const werText = (wer) => wer.art === "funktion" ? "Träger der Funktion"
    : wer.art === "teile" ? und(wer.profile.map(pName)) : wer.art === "profil" ? pName(wer.profile[0]) : wer.art === "zwilling" ? "Der Zwilling" : wer.art === "mensch" ? "Ein Mensch" : NICHT_GELESEN;

  // -- Drähte --------------------------------------------------------------------------------------------------------
  const regelTypen = new Map(liste(KERN.register).map((s) => [s.typ, s]));
  const drahtRoh = drahtKatalogFuer(karte || {}).map(normDraht).filter(Boolean);
  const draehte = [];
  const drahtVerworfen = [];
  for (const d of drahtRoh) {
    // les contrôles de verdrahtungKern.js#verdrahten (source connue, cible connue), sur les Abläufe de la v2
    const quelleOk = d.quelle === QUELLE.REGEL ? regelTypen.has(d.typ)
      : d.quelle === QUELLE.ENDE ? ablaufVon.has(d.typ)
        : d.quelle === QUELLE.SCHRITT ? (() => { const [a, n] = d.typ.split("#"); return !!schrittKat(a, Number(n)); })()
          : d.quelle === QUELLE.KALENDER ? KALENDER.includes(d.typ)
            : [QUELLE.GLOCKE, QUELLE.EREIGNIS, QUELLE.FRIST, QUELLE.KETTE].includes(d.quelle) && /^[a-z0-9_:]+$/.test(d.typ);
    const a = ablaufVon.get(d.nach);
    const zielOk = !!a && (d.wirkung !== WIRKUNG.MELDET ? d.nr == null : !!schrittKat(d.nach, d.nr));
    if (!quelleOk || !zielOk) { drahtVerworfen.push(d.id); continue; }
    const paie = d.quelle === QUELLE.REGEL && regelTypen.get(d.typ).stand === "paie";
    draehte.push({ ...d, schutz: paie ? [...new Set([...d.schutz, "paie"])] : d.schutz });
  }
  const entscheidung = Array.isArray(q.draehte) ? new Map(q.draehte.filter(istObj).map((z) => [txt(z.draht_id), z])) : null;
  if (!entscheidung) ng("draehte", "Welche Verbindungen die Geschäftsführung freigegeben hat, wurde nicht gelesen.");

  // -- Selbstständigkeit (domaine Abläufe & Netz) --------------------------------------------------------------------
  const autopilotAn = karte ? an(karte, SCHALTER.autopilot) : null;
  const selbst = istObj(q.selbst) ? q.selbst : null;
  const netzStufe = (() => {
    if (!selbst) return null;
    const b = liste(selbst.bereiche).find((x) => istObj(x) && x.bereich === "ablaeufe");
    const n = Number(b && b.stufe != null ? b.stufe : selbst.global);
    return Number.isInteger(n) && n >= 1 && n <= 5 ? n : null;
  })();
  if (autopilotAn !== false && netzStufe == null) ng("selbst", "Wie selbstständig der Zwilling Abläufe startet, wurde nicht gelesen.");
  const startSatz = (d) => {
    if (d.schutz.includes("paie")) return { art: "lohn", text: "Lohn bleibt außen: hier startet der Zwilling nichts und spielt nichts durch." };
    if (d.schutz.length) return { art: "schutz", text: `Geschützt (${d.schutz.map((x) => SCHUTZ_WORT[x] || x).join(", ")}): hier handelt der Zwilling nie allein. Starten musst du.` };
    if (autopilotAn === false) return { art: "vorschlag", text: "Der Autopilot ist aus: der Zwilling schlägt den Start vor, wie heute. Starten musst du." };
    if (netzStufe == null) return { art: "vorschlag", text: "Ob der Zwilling selbst startet, hängt von deiner Einstellung ab: sie wurde nicht gelesen." };
    if (netzStufe >= 4) return { art: "allein", text: `„Abläufe & Netz“ steht auf Stufe ${netzStufe}: der Zwilling startet den Ablauf selbst. Du kannst widersprechen.` };
    if (netzStufe === 3) return { art: "ja", text: "„Abläufe & Netz“ steht auf Stufe 3: der Zwilling hat den Start vorbereitet und wartet auf dein Ja." };
    return { art: "vorschlag", text: `„Abläufe & Netz“ steht auf Stufe ${netzStufe}: der Zwilling ${netzStufe <= 1 ? "meldet es nur" : "schlägt den Start vor"}. Starten musst du.` };
  };
  const entVon = (sa) => ({ art: sa.art, ja: sa.art === "ja" ? "Ja, starten" : sa.art === "allein" ? "Laufen lassen" : "Ich starte selbst", nein: sa.art === "allein" ? "Widersprechen" : sa.art === "ja" ? "Nein" : "Offen lassen" });

  // -- les mots d'un déclencheur ---------------------------------------------------------------------------------------
  const regelName = (typ) => { const r = fn(q.regelVon) ? q.regelVon(typ) : null; return r && txt(r.text) ? txt(r.text) : null; };
  if (!fn(q.regelVon)) ng("signalnamen", "Die Namen der Signale wurden nicht gelesen.");
  const wennKlar = (w) => txt(w).split(/ \(| ; /)[0].replace(/\bJ\+(\d+)/g, "Tag $1 danach").trim();
  const faktName = (d) => {
    if (d.quelle === QUELLE.KALENDER) return `${TAKT[d.typ] || "Fester Termin"}: ${ablaufName(d.nach)}`;
    if (d.quelle === QUELLE.ENDE) return `Ende von „${ablaufName(d.typ)}“`;
    if (d.quelle === QUELLE.SCHRITT) { const [a, n] = d.typ.split("#"); return `Schritt ${n} von „${ablaufName(a)}“`; }
    if (d.quelle === QUELLE.GLOCKE && d.typ === "antrag_neu" && ANTRAG[d.art]) return ANTRAG[d.art];
    if (d.quelle === QUELLE.REGEL && regelName(d.typ)) return regelName(d.typ);
    if (fn(q.drahtQuelleText)) { const t = txt(q.drahtQuelleText(d.von)); const i = t.indexOf(" · "); if (t) return i < 0 ? t : t.slice(i + 3); }
    if (d.wenn) return wennKlar(d.wenn);
    ng("ausloeser", "Wie manche Auslöser in der App heißen, wurde nicht gelesen (sie stehen hier mit ihrem Ablauf).");
    return `${AUSLOESER_ART[d.quelle] || "Auslöser"} für „${ablaufName(d.nach)}“`;
  };

  // -- un Ablauf en pas ------------------------------------------------------------------------------------------------
  const folgeVon = (aid) => draehte.filter((d) => d.quelle === QUELLE.ENDE && d.typ === aid && d.wirkung === WIRKUNG.STARTET && !d.schutz.includes("paie"));
  function ablaufTeil(aid, nurIdx) {
    const a = ablaufVon.get(aid); if (!a) return [];
    const out = [];
    for (const s of a.schritte) {
      const wer = werVon(s), du = istIch(wer);
      const meldet = draehte.filter((d) => d.wirkung === WIRKUNG.MELDET && d.nach === aid && s.kat != null && d.nr === s.kat && !d.schutz.includes("paie"));
      const startet = draehte.filter((d) => d.quelle === QUELLE.SCHRITT && s.kat != null && d.typ === `${aid}#${s.kat}` && d.wirkung === WIRKUNG.STARTET && !d.schutz.includes("paie"));
      const zus = `${meldet.length ? ` Erledigt erkennt die App selbst: ${meldet.map((d) => `„${faktName(d)}“`).join(", ")}.` : ""}${startet.length ? ` Dieser Schritt kann auch starten: ${startet.map((d) => `„${ablaufName(d.nach)}“`).join(", ")}.` : ""}`;
      const teileText = s.teile ? ` In Teilen: ${s.teile.map((t) => `${t.profil === ich ? "du" : pName(t.profil)}: ${t.titel}`).join(" · ")}.` : "";
      let text;
      if (s.grau) text = `${s.titel}. Dieser Schritt gehört zum Lohn: nur sichtbar, nie gespielt, ohne Betrag.${wer.art === "funktion" ? " Ihn trägt, wer die Funktion an diesem Tag hat." : ""}`;
      else if (s.grund === "vier_augen") text = `${s.titel}. Vier Augen: diesen Schritt trägt, wer die Funktion an diesem Tag hat, nie ein Profil allein.`;
      else if (s.grundText) text = `${s.titel}. ${s.grundText} Frist: ${s.fristStd != null ? `${s.fristStd} Std.` : werktage(s.frist)}.${zus}`;   // v2-1216 : Empfänger, Auftraggeber, jedes Profil
      else text = `${du ? "Du: " : ""}${s.titel}.${teileText} Frist: ${s.fristStd != null ? `${s.fristStd} Std.` : werktage(s.frist)}.${zus}`;
      out.push({ titel: `Schritt ${s.nr} · ${s.grau ? "Lohn" : du ? "Du" : werText(wer)}`, text, wer, du, grau: s.grau,
        ...(nurIdx != null ? { nur: nurIdx } : {}), folge: startet.map((d) => `abl:${d.nach}`) });
    }
    const fw = folgeVon(aid);
    out.push({ titel: "Ende des Ablaufs", text: `Das Dossier ist geschlossen und bleibt im Verlauf.${fw.length ? ` Der Zwilling erkennt das Ende und kann starten: ${fw.map((d) => `„${ablaufName(d.nach)}“${d.wenn ? ` (wenn: ${wennKlar(d.wenn)})` : ""}`).join(" · ")}.` : ""}`,
      wer: { art: "zwilling", profile: [] }, du: false, grau: false, ...(nurIdx != null ? { nur: nurIdx } : {}), folge: fw.map((d) => `abl:${d.nach}`) });
    return out;
  }
  const ablaufProfile = (a) => [...new Set(a.schritte.flatMap((s) => werVon(s).profile))];
  function ablaufGeschichte(a) {
    const profs = ablaufProfile(a), st = draehte.filter((d) => d.nach === a.id && d.wirkung === WIRKUNG.STARTET && !d.schutz.includes("paie"));
    const nFn = a.schritte.filter((s) => werVon(s).art === "funktion").length;
    const intro = { titel: a.name, text: `${a.schritte.length} Schritte über ${profs.length} ${profs.length === 1 ? "Profil" : "Profile"}${nFn ? ` und ${nFn} ${nFn === 1 ? "Schritt" : "Schritte"} beim Träger der Funktion` : ""}. Ein Zug ist ein Dossier: er hält bei jedem, der einen Schritt trägt. Der Zwilling gibt weiter, erinnert und eskaliert.${st.length ? ` Er startet, wenn: ${kurz(st.map(faktName), 4)}.` : ""}`,
      wer: { art: "zwilling", profile: [] }, du: false, grau: false };
    return { id: `abl:${a.id}`, art: "ablauf", titel: a.name, ausloeser: { art: st.length ? "draht" : "mensch", text: st.length ? kurz(st.map(faktName), 4) : txt(a.ausloeser) || "Ein Mensch startet den Ablauf in der App." },
      schritte: [intro, ...ablaufTeil(a.id)], quelle: GESCHICHTEN_QUELLE };
  }

  // -- reconnaître (le lien dit ce que le Zwilling ferait) -----------------------------------------------------------
  function erkennenTeil(out, d, name) {
    const an2 = ablaufName(d.nach);
    if (d.schutz.includes("paie")) { out.push({ titel: "Lohn bleibt außen", text: "Dieser Fall gehört zum Lohn. Der Zwilling zeigt ihn grau und handelt hier nie.", wer: { art: "funktion", profile: [] }, du: false, grau: true }); return; }
    const e = entscheidung ? entscheidung.get(d.id) : null;
    const frei = e ? (txt(e.entscheidung) === "ja" ? " Die Geschäftsführung hat diese Verbindung freigegeben." : " Diese Verbindung ist noch nicht freigegeben.") : "";
    out.push({ titel: "Der Zwilling erkennt es", text: `Die Sinne melden „${name}“ an den Regler.${d.wirkung === WIRKUNG.STARTET ? ` Er wählt den passenden Ablauf: „${an2}“.` : d.wirkung === WIRKUNG.MELDET ? ` Er erkennt: das gehört zum laufenden Ablauf „${an2}“, Schritt ${(schrittKat(d.nach, d.nr) || { nr: d.nr }).nr}.` : ` Er erkennt: der Ablauf „${an2}“ ist damit zu Ende.`}${frei}`,
      wer: { art: "zwilling", profile: [] }, du: false, grau: false });
    if (d.wirkung === WIRKUNG.STARTET) {
      const sa = startSatz(d), idx = out.length;
      out.push({ titel: `Ablauf starten: ${an2}`, text: sa.text, wer: { art: sa.art === "allein" ? "zwilling" : "mensch", profile: [] }, du: false, grau: false, entscheidung: entVon(sa) });
      out.push(...ablaufTeil(d.nach, idx));
      out.push({ titel: "Ohne Start", text: "Der Ablauf startet nicht. Der Vorschlag bleibt offen und steht weiter in der Liste, bis jemand ihn aufnimmt.", wer: { art: "niemand", profile: [] }, du: false, grau: false, wennNein: idx });
    } else if (d.wirkung === WIRKUNG.MELDET) {
      const s = schrittKat(d.nach, d.nr), wer = werVon(s);
      out.push({ titel: `Schritt ${s.nr} ist erledigt`, text: `Der Zwilling hakt Schritt ${s.nr} von „${an2}“ ab${istIch(wer) ? ", deinen Schritt" : ""}. Niemand muss es eintragen: die App hat es selbst erkannt. Das Dossier fährt weiter.`, wer: { art: "zwilling", profile: [] }, du: false, grau: !!s.grau });
    } else out.push({ titel: "Der Ablauf endet", text: `Der Zwilling schließt das Dossier „${an2}“. Es bleibt im Verlauf.`, wer: { art: "zwilling", profile: [] }, du: false, grau: false });
  }
  function drahtGeschichte(d) {
    const name = faktName(d), out = [];
    out.push({ titel: name, text: `${AUSLOESER_ART[d.quelle] || "Etwas passiert"}: ${name}.${d.wenn && wennKlar(d.wenn) !== name ? ` Bedingung: ${wennKlar(d.wenn)}.` : ""}`, wer: { art: "niemand", profile: [] }, du: false, grau: false });
    erkennenTeil(out, d, name);
    return { id: `dr:${d.id}`, art: "draht", titel: name, ausloeser: { art: d.quelle, text: name }, schritte: out, quelle: `Verbindung ${d.id} (drahtVorschlaege.js)` };
  }

  // -- signaux (REGEL_ANKER → ligne du catalogue → profils ; protégés → écran cible) -----------------------------------
  const verteilungEin = karte ? an(karte, SCHALTER.katalogVerteilung) : null;
  const rueckbauEin = karte ? an(karte, SCHALTER.rueckbau) : null;
  const stand = istObj(q.verteilungStand) && (q.verteilungStand.zeilen instanceof Map || Array.isArray(q.verteilungStand.zeilen)) ? q.verteilungStand : null;
  const zeileProfile = (id) => {
    if (!id) return undefined;
    if (stand) {
      const z = stand.zeilen;
      if (z instanceof Map) return z.has(id) ? bueroDerZeile(z.get(id)) : undefined;
      const t = z.find((x) => x && x.id === id); return t ? bueroDerZeile(t.v) : undefined;
    }
    const k = katalogZeileDatei(id); return k ? bueroDerZeile(k.v) : undefined;
  };
  const nurRechtEin = karte ? an(karte, "entscheidungen:nur_recht") : false, werKannEin = karte ? an(karte, "fix:aufgabe_wer_kann_1223") : false;
  /** entscheidungen.js#regelDarf : sans nurRecht ou clé AUS → oui ; null = le droit ne peut pas être jugé. */
  const darf = (regel, p) => {
    const r = fn(q.regelVon) ? q.regelVon(regel) : null;
    if (werKannEin && r && r.werKann) return fn(q.rechtOderStandard) ? r.werKann.some((x) => q.rechtOderStandard(x, p, r.werKannFuer) === true) : null;   // C2-ROLLEN16
    if (!nurRechtEin || !r || !r.nurRecht) return true;
    if (!fn(q.rechtOderStandard)) return null;
    return q.rechtOderStandard(r.nurRecht, p, r.nurFuer) === true;
  };
  /** entscheidungen.js#zustandInhaber : ceux qui atteignent l'écran de la règle (droit compris). null = pas lisible. */
  const zielschirm = (regel) => {
    if (!fn(q.zielFuer) || !fn(q.ansichtenVon)) return null;
    const out = [];
    for (const p of BUERO) {
      const z = q.zielFuer(regel, p), a = q.ansichtenVon(p);
      if (!Array.isArray(a) || !z || !a.includes(z)) continue;
      const d = darf(regel, p); if (d === null) return null; if (d) out.push(p);
    }
    return out;
  };
  const signalEmpfaenger = (typ) => {
    if (GESCHUETZT.includes(typ)) return { an: zielschirm(typ), weg: "zielschirm" };
    if (verteilungEin === false) return { an: zielschirm(typ), weg: "zielschirm" };
    const roh = zeileProfile(REGEL_ANKER[typ] && REGEL_ANKER[typ].id);
    if (roh === undefined) return { an: null, weg: "katalog" };
    // entscheidungenNachKatalog : l'écran de la règle s'il est au menu du profil, sinon la Lage (ZWILLING_HEIM) ; ni l'un ni l'autre → rien
    if (!fn(q.zielFuer) || !fn(q.ansichtenVon)) return { an: null, weg: "katalog" };
    if (roh.some((p) => darf(typ, p) === null)) return { an: null, weg: "katalog" };
    const kat = roh.filter((p) => { const a = q.ansichtenVon(p); return darf(typ, p) && Array.isArray(a) && (a.includes(q.zielFuer(typ, p)) || a.includes(LAGE)); });
    if (rueckbauEin === false) { const alt = zielschirm(typ); return { an: alt ? nachBuero(new Set([...alt, ...kat])) : null, weg: "zielschirm+katalog" }; }
    return { an: kat, weg: "katalog" };
  };
  const bedingungen = Array.isArray(q.bedingungen) ? q.bedingungen.filter(istObj) : null;
  function signalGeschichte(typ) {
    const name = regelName(typ) || "Ein Signal der App", reg = regelTypen.get(typ), lohn = (reg && reg.stand === "paie") || ["lohn_ist_abweichung", "monat_nicht_abschliessbar", "lohn_abrechnung_ungesehen"].includes(typ);
    const b = bedingungen ? bedingungen.find((x) => liste(x.regeln).includes(typ)) : null, out = [];
    out.push({ titel: `Signal: ${name}`, text: `Die Sinne erkennen: ${name}.${b ? ` Das gehört zur Bedingung „${txt(b.label)}“.` : ""}`, wer: { art: "zwilling", profile: [] }, du: false, grau: false });
    const { an: empf, weg } = signalEmpfaenger(typ);
    if (empf === null) { ng("signalempfang", "Wer manche Signale bekommt, wurde nicht gelesen."); out.push({ titel: "Die Karte geht an: nicht gelesen", text: "Wer dieses Signal bekommt, wurde nicht gelesen.", wer: { art: "nicht_gelesen", profile: [] }, du: false, grau: lohn }); }
    else if (!empf.length) out.push({ titel: "Noch an niemanden", text: "Das Signal kommt beim Zwilling an, aber heute geht keine Karte hinaus.", wer: { art: "niemand", profile: [] }, du: false, grau: lohn });
    else {
      const du = !!ich && empf.includes(ich), andere = empf.filter((p) => p !== ich).map(pName);
      out.push({ titel: `Die Karte geht an: ${und(empf.map(pName))}`, text: `${du ? `Die Karte kommt zu dir${andere.length ? ` und an ${und(andere)}` : ""}.` : `Der Zwilling schickt die Karte an ${und(empf.map(pName))}.`}${weg === "zielschirm" ? " Lohn und Abwesenheit: nur wer den Zielschirm öffnet." : " So steht es im Katalog der App."}`,
        wer: { art: empf.length > 1 ? "teile" : "profil", profile: empf }, du, grau: lohn });
    }
    if (lohn) { out.push({ titel: "Lohn bleibt außen", text: "Dieses Signal gehört zum Lohn. Der Zwilling zeigt es grau und handelt hier nie.", wer: { art: "funktion", profile: [] }, du: false, grau: true }); }
    else {
      const dr = draehte.filter((d) => d.quelle === QUELLE.REGEL && d.typ === typ), d = dr.find((x) => x.wirkung === WIRKUNG.STARTET) || dr[0];
      if (d) erkennenTeil(out, d, name);
      else out.push({ titel: "Kein Ablauf verdrahtet", text: "Für dieses Signal startet kein Ablauf. Es bleibt eine Karte im Entscheidungsfeld.", wer: { art: "niemand", profile: [] }, du: false, grau: false });
    }
    return { id: `sig:${typ}`, art: "signal", titel: name, ausloeser: { art: "regel", text: name }, schritte: out, empfaenger: empf, quelle: `REGEL_ANKER → Katalogzeile ${REGEL_ANKER[typ] ? REGEL_ANKER[typ].id : "—"}` };
  }

  // -- Handlungsketten -------------------------------------------------------------------------------------------------
  const ketten = istObj(q.ketten) ? q.ketten : null;
  const kettenWorte = istObj(q.ketteWorte) ? q.ketteWorte : null;
  if (!ketten) ng("ketten", "Die Handlungsketten der App wurden nicht gelesen.");
  function ketteTeil(code) {
    const def = ketten ? ketten[code] : null; if (!def) return [];
    const out = [{ titel: `Handlungskette: ${ketteTitel(code)}`, text: `${liste(def.schritte).length} Schritte. Jeder geht durch ein bestehendes Fenster der App, keiner ohne ein ausdrückliches Ja. Ein Ja für alle auf einmal gibt es nicht.`, wer: { art: "zwilling", profile: [] }, du: false, grau: false }];
    liste(def.schritte).forEach((s, n) => {
      const was = (kettenWorte && txt(kettenWorte[s.label])) || null;
      if (!was) ng("kettenworte", "Wie manche Schritte der Handlungsketten heißen, wurde nicht gelesen.");
      const lohn = txt(s.bereich) === LOHN;
      if (MACHBAR.test(`${txt(s.code)} ${txt(s.label)}`)) { out.push({ titel: `Schritt ${n + 1}`, text: "Das entscheidet ein Mensch selbst. Der Zwilling spielt es nicht durch.", wer: { art: "mensch", profile: [] }, du: false, grau: true }); return; }
      out.push({ titel: `Schritt ${n + 1}`, text: lohn ? "Dieser Schritt gehört zum Lohn: nur sichtbar, nie gespielt." : `${was || `Schritt ${n + 1}: ${NICHT_GELESEN}`}.${s.umkehrbar === false ? " Dieser Schritt ist nicht umkehrbar." : ""}`,
        wer: { art: "mensch", profile: [] }, du: false, grau: lohn, ...(lohn ? {} : { entscheidung: { art: "ja", ja: "Ja, ausführen", nein: "Nein" } }) });
    });
    return out;
  }
  /** Le titre d'une chaîne : AUFGABEN_KETTE_TEXT, sinon le code rendu lisible (netzVorschlaege.js#ketteText fait de même). */
  function ketteTitel(code) {
    const t = istObj(q.ketteTitel) && istObj(q.ketteTitel[code]) ? txt(q.ketteTitel[code].titel) : "";
    if (t) return t;
    const l = txt(code).replace(/[_#]+/g, " ").trim();
    return l ? l.charAt(0).toUpperCase() + l.slice(1) : code;
  }

  // -- événements ------------------------------------------------------------------------------------------------------
  const ueberallEin = karte ? an(karte, SCHALTER.ueberall) : null;
  const conceptResteEin = karte ? an(karte, SCHALTER.conceptReste) : null;
  const ereignisStartEin = karte ? an(karte, SCHALTER.ereignisStart) : null;
  function ereignisProfile(art) {
    const alt = EREIGNIS_ALT[art] ? [...EREIGNIS_ALT[art]] : null;
    if (!alt) return null;
    if (EREIGNIS_IMMER_ALT.has(art) || !ueberallEin) return alt;
    const kat = zeileProfile(EREIGNIS_ANKER[art]);
    if (!EREIGNIS_ANKER[art] || kat === undefined || !kat.length) return alt;
    return rueckbauEin ? kat : nachBuero(new Set([...alt, ...kat]));
  }
  function ereignisGeschichte(e) {
    let empf = ereignisProfile(e.fakt);
    if (e.id === "krankmeldung" && empf) empf = [...new Set([...empf, "einsatzleiter"])].sort();
    const buero = empf ? empf.filter((p) => BUERO.includes(p)) : null, ohneLohn = buero ? buero.filter((p) => p !== LOHN) : null, out = [];
    out.push({ titel: `Störung: ${e.name}`, text: `${e.id === "krankmeldung" ? "Der Mitarbeiter meldet sich krank. Der Server meldet nur „Ausfall“: eine Schicht ohne Besetzung, ohne Grund und ohne Art." : e.id === "arbeitsunfall" ? "Ein Arbeitsunfall wird gemeldet." : `${e.name}.`}`, wer: { art: "niemand", profile: [] }, du: false, grau: false });
    if (e.id === "arbeitsunfall") out.push({ titel: "Alarm direkt an die Geschäftsführung", text: `Ein Arbeitsunfall geht ohne Stufen und ohne Umweg direkt an die Geschäftsführung, mit Glocke.${ich === "chefin" ? " Das bist du." : ""}`, wer: { art: "profil", profile: ["chefin"] }, du: ich === "chefin", grau: false });
    if (!buero) out.push({ titel: "Wer es erfährt: nicht gelesen", text: "Wer dieses Ereignis bekommt, wurde nicht gelesen.", wer: { art: "nicht_gelesen", profile: [] }, du: false, grau: false });
    else out.push({ titel: `${buero.length} ${buero.length === 1 ? "Profil erfährt" : "Profile erfahren"} es zugleich`, text: `Der Zwilling schickt jedem seine Karte: ${und(ohneLohn.map((p) => (p === ich ? "dir" : pName(p))))}. Jeder bekommt nur seinen Teil.${buero.includes(LOHN) ? " Die Lohnbuchhaltung sieht es, bleibt aber außen." : ""}`,
      wer: { art: buero.length > 1 ? "teile" : "profil", profile: buero }, du: !!ich && buero.includes(ich) && ich !== LOHN, grau: false });
    if (e.kette && ketten && ketten[e.kette]) out.push(...ketteTeil(e.kette));
    const z = START_ZIEL[e.fakt];
    if (ereignisStartEin === null) out.push({ titel: "Was startet: nicht gelesen", text: "Ob Ereignisse Abläufe starten, wurde nicht gelesen.", wer: { art: "nicht_gelesen", profile: [] }, du: false, grau: false });
    else if (!ereignisStartEin) out.push({ titel: "Startet nichts", text: "Der Start durch Ereignisse ist aus: der Zwilling startet hier keinen Ablauf.", wer: { art: "niemand", profile: [] }, du: false, grau: false });
    else if (!z || !ablaufVon.has(z.ablauf)) {
      // l'événement du journal ne démarre rien ; une Meldung du même nom a parfois sa propre Verbindung (drahtVorschlaege.js)
      const gl = draehte.filter((d) => d.quelle === QUELLE.GLOCKE && (d.typ === e.id || d.typ === e.fakt) && d.wirkung === WIRKUNG.STARTET && !d.schutz.includes("paie"));
      out.push({ titel: "Startet keinen Ablauf", text: `${e.id === "arbeitsunfall" ? "Das Ereignis startet keinen Ablauf: die Geschäftsführung hat den Alarm." : "Dieses Ereignis startet keinen Ablauf. Die Profile entscheiden in ihren Fenstern."}${gl.length ? ` Die Meldung in der App hat eine eigene Verbindung: sie kann ${gl.map((d) => `„${ablaufName(d.nach)}“`).join(", ")} starten.` : ""}`,
        wer: { art: "niemand", profile: [] }, du: false, grau: false, folge: gl.map((d) => `dr:${d.id}`) });
    }
    else if (z.tun === "melden") {
      const s = schrittKat(z.ablauf, z.nr), sNr = s ? s.nr : z.nr;
      out.push({ titel: `Schritt ${sNr} wird gemeldet`, text: `Es startet kein neuer Ablauf. Der Zwilling meldet Schritt ${sNr} von „${ablaufName(z.ablauf)}“: ${s ? s.titel : NICHT_GELESEN}.`, wer: s ? werVon(s) : { art: "nicht_gelesen", profile: [] }, du: s ? istIch(werVon(s)) : false, grau: !!(s && s.grau) });
    } else {
      const s1 = schrittKat(z.ablauf, z.nr), idx = out.length, lohn = !!(s1 && s1.grau);
      out.push({ titel: `Ablauf starten: ${ablaufName(z.ablauf)}`, text: lohn ? `Der erste Schritt gehört zum Lohn: der Zwilling startet hier nur mit einem Ja, solange nichts anderes eingestellt ist.` : `Der Zwilling startet „${ablaufName(z.ablauf)}“ ab Schritt ${s1 ? s1.nr : z.nr}.`,
        wer: { art: lohn ? "mensch" : "zwilling", profile: [] }, du: false, grau: false, entscheidung: { art: lohn ? "schutz" : "ja", ja: "Ja, starten", nein: "Nicht starten" } });
      out.push(...ablaufTeil(z.ablauf, idx));
      out.push({ titel: "Ohne Start", text: "Der Ablauf startet nicht. Das Ereignis bleibt in der Liste, bis jemand es aufnimmt.", wer: { art: "niemand", profile: [] }, du: false, grau: false, wennNein: idx });
    }
    out.push({ titel: "Neue Messung", text: "Der Zwilling misst neu. Was geschehen ist und was es gebracht hat, bleibt im Gedächtnis.", wer: { art: "zwilling", profile: [] }, du: false, grau: false });
    return { id: `ev:${e.id}`, art: "ereignis", titel: e.name, ausloeser: { art: "ereignis", text: e.name }, schritte: out, empfaenger: buero, bild: e.bild,
      quelle: "public.zwilling_ereignis_profile (20261213170000) · n3_ereignis_start_ziel (20261213661000)" };
  }

  // -- profils : « Mein Platz » et « fällt aus » ----------------------------------------------------------------------
  const glieder = Array.isArray(q.glieder) ? q.glieder.filter(istObj) : null;
  if (!glieder || !bedingungen) ng("bahnhoefe", "Welche Bahnhöfe und Bedingungen ein Profil hält, wurde nicht gelesen.");
  const matrix = istObj(q.regler) && Array.isArray(q.regler.matrix) ? q.regler.matrix.filter(istObj) : null;
  const vertretungVon = (p) => {
    const m = matrix ? matrix.find((x) => txt(x.profil) === p) : null;
    if (m && txt(m.vertretung) && txt(m.vertretung) !== "keine") return { profil: txt(m.vertretung), eingestellt: true };
    if (m && txt(m.vertretung) === "keine") return null;
    return VERTRETUNG_VORSCHLAG[p] ? { profil: VERTRETUNG_VORSCHLAG[p], eingestellt: false } : null;
  };
  const meineSchritte = (p) => {
    const ab = [];
    for (const a of modelle) { const s = a.schritte.filter((x) => werVon(x).profile.includes(p)); if (s.length) ab.push({ a, s }); }
    return ab;
  };
  function profilGeschichte(p) {
    const out = [], du = p === ich;
    if (p === LOHN) return { id: `profil:${p}`, art: "profil", titel: `Mein Platz: ${pName(p)}`, ausloeser: { art: "mensch", text: "Du tippst dein Gebäude an." },
      schritte: [{ titel: pName(p), text: "Die Lohnbuchhaltung bleibt außen. Ihre Schritte sind sichtbar und grau, der Zwilling spielt dort nichts durch und zeigt keinen Betrag.", wer: { art: "profil", profile: [p] }, du, grau: true }], quelle: GESCHICHTEN_QUELLE };
    const hl = glieder ? glieder.filter((g) => txt(g.profil) === p) : null, bd = bedingungen ? bedingungen.filter((b) => txt(b.profil) === p) : null;
    out.push({ titel: `Ich bin: ${pName(p)}`, text: hl && bd ? `${hl.length ? `${du ? "Du hältst" : "Hält"} ${hl.length === 1 ? "den Bahnhof" : "die Bahnhöfe"} ${hl.map((g) => `„${txt(g.label)}“`).join(" und ")}. ` : ""}${bd.length ? `${du ? "Du lieferst" : "Liefert"} die Bedingung ${bd.map((b) => `„${txt(b.label)}“`).join(", ")}.` : ""}`.trim() || `${du ? "Du hältst" : "Hält"} keinen Bahnhof und keine Bedingung.` : `Bahnhöfe und Bedingungen: ${NICHT_GELESEN}.`,
      wer: { art: "profil", profile: [p] }, du, grau: false });
    const ms = meineSchritte(p), n = ms.reduce((s, x) => s + x.s.length, 0), nach = {};
    for (const a of modelle) for (let i = 1; i < a.schritte.length; i += 1) {
      const v = werVon(a.schritte[i - 1]), w = werVon(a.schritte[i]);
      if (v.profile.includes(p)) for (const z of w.profile) if (z !== p && z !== LOHN) nach[z] = (nach[z] || 0) + 1; // garde:null-ok compteur (x || 0) + 1, pas une donnée absente
    }
    const nl = Object.entries(nach).sort((x, y) => y[1] - x[1] || BUERO.indexOf(x[0]) - BUERO.indexOf(y[0]));
    out.push({ titel: du ? "Deine Abläufe" : "Seine Abläufe", text: ms.length ? `${du ? "Du trägst" : "Trägt"} ${n} ${n === 1 ? "Schritt" : "Schritte"} in ${ms.length} ${ms.length === 1 ? "Ablauf" : "Abläufen"}.${nl.length ? ` Die Dossiers gehen weiter an: ${kurz(nl.map(([z, k]) => `${pName(z)} (${k})`), 5)}.` : ""}` : `${du ? "Du trägst" : "Trägt"} keinen Schritt eines Ablaufs.`,
      wer: { art: "profil", profile: [p] }, du, grau: false, folge: ms.slice(0, 3).map((x) => `abl:${x.a.id}`) });
    const sig = Object.keys(REGEL_ANKER).filter((t) => { const e = signalEmpfaenger(t).an; return Array.isArray(e) && e.includes(p); });
    const sigGelesen = Object.keys(REGEL_ANKER).every((t) => signalEmpfaenger(t).an !== null);
    out.push({ titel: du ? "Deine Signale" : "Seine Signale", text: sigGelesen ? (sig.length ? `${sig.length} ${sig.length === 1 ? "Signal kommt" : "Signale kommen"} ${du ? "zu dir" : "hier an"}${fn(q.regelVon) ? `, zum Beispiel: ${kurz(sig.map((t) => regelName(t) || t).slice(0, 3), 3)}` : ""}.` : "Kein Signal kommt hier an.") : `Welche Signale ankommen: ${NICHT_GELESEN}.`,
      wer: { art: "profil", profile: [p] }, du, grau: false, folge: sig.slice(0, 3).map((t) => `sig:${t}`) });
    const v = vertretungVon(p);
    if (v) out.push({ titel: du ? "Deine Vertretung" : "Die Vertretung", text: `Fällt ${du ? "du" : pName(p)} aus, ${v.eingestellt ? "springt" : "schlägt der Zwilling"} ${pName(v.profil)} ${v.eingestellt ? "ein: so ist es eingestellt." : "als Vertretung vor. Einsetzen muss sie die Leitung."}`,
      wer: { art: "profil", profile: [v.profil] }, du: v.profil === ich, grau: false, folge: [`ausfall:${p}`] });
    return { id: `profil:${p}`, art: "profil", titel: `Mein Platz: ${pName(p)}`, ausloeser: { art: "mensch", text: "Du tippst ein Gebäude an." }, schritte: out, quelle: GESCHICHTEN_QUELLE };
  }
  function ausfallGeschichte(p) {
    if (p === LOHN) return null;
    const out = [], ms = meineSchritte(p);
    out.push({ titel: `${pName(p)} fällt aus`, text: `Angenommen, ${p === ich ? "du bist" : `bei ${pName(p)} ist`} heute niemand da.`, wer: { art: "profil", profile: [p] }, du: p === ich, grau: false });
    // la v2 : chaque Ablauf s'arrête au premier pas que ce profil porte ; dahinter = les pas qui suivent
    const halt = ms.map(({ a, s }) => ({ id: a.id, name: a.name, nr: s[0].nr, dahinter: a.schritte.length - s[0].nr }));
    out.push({ titel: halt.length ? `${halt.length} ${halt.length === 1 ? "Ablauf hält" : "Abläufe halten"} an` : "Kein Ablauf hält an",
      text: halt.length ? `So steht es in der Verteilung der App: ${kurz(halt.map((h) => `„${h.name}“ bei Schritt ${h.nr}`), 5)}. Dahinter warten ${halt.reduce((s, h) => s + h.dahinter, 0)} weitere Schritte.` : "Dieses Profil trägt keinen Schritt eines Ablaufs.",
      wer: { art: "niemand", profile: [] }, du: false, grau: false, folge: halt.slice(0, 3).map((h) => `abl:${h.id}`) });
    const v = vertretungVon(p);
    if (v) {
      const idx = out.length;
      out.push({ titel: `Vertretung: ${pName(v.profil)}`, text: `${v.eingestellt ? `Eingestellt ist ${pName(v.profil)} als Vertretung.` : `Der Zwilling schlägt ${pName(v.profil)} als Vertretung vor.`} Einsetzen muss sie die Leitung.`, wer: { art: "profil", profile: ["chefin"] }, du: ich === "chefin", grau: false, entscheidung: { art: "ja", ja: "Vertretung einsetzen", nein: "Nicht einsetzen" } });
      out.push({ titel: "Die Dossiers fahren weiter", text: `Die Schritte von ${pName(p)} gehen heute an ${v.profil === ich ? "dich" : pName(v.profil)}. Die Dossiers fahren weiter.`, wer: { art: "profil", profile: [v.profil] }, du: v.profil === ich, grau: false, nur: idx });
      out.push({ titel: "Ohne Vertretung", text: "Die Dossiers bleiben stehen. Der Zwilling zeigt sie als blockiert: heute ohne Zuständigen.", wer: { art: "niemand", profile: [] }, du: false, grau: false, wennNein: idx });
    } else out.push({ titel: "Keine Vertretung hinterlegt", text: "Für dieses Profil ist keine Vertretung hinterlegt. Die Dossiers bleiben stehen, bis jemand übernimmt.", wer: { art: "niemand", profile: [] }, du: false, grau: false });
    return { id: `ausfall:${p}`, art: "ausfall", titel: `${pName(p)} fällt aus`, ausloeser: { art: "mensch", text: "Was wäre, wenn niemand da ist?" }, schritte: out, quelle: GESCHICHTEN_QUELLE };
  }

  // -- tout assembler --------------------------------------------------------------------------------------------------
  const roh = [];
  for (const a of modelle) roh.push(ablaufGeschichte(a));
  if (ketten) for (const code of Object.keys(ketten)) { const s = ketteTeil(code); if (s.length) roh.push({ id: `kette:${code}`, art: "kette", titel: ketteTitel(code), ausloeser: { art: "kette", text: "Ein Mensch startet die Kette in der App." }, schritte: s, quelle: "KATALOG_KETTEN (src/lib/zwilling/katalog.js)" }); }
  for (const e of EREIGNISSE) if (e.konzept || conceptResteEin) roh.push(ereignisGeschichte(e));
  for (const t of Object.keys(REGEL_ANKER)) roh.push(signalGeschichte(t));
  for (const d of draehte) if (!MACHBAR.test(d.typ)) roh.push(drahtGeschichte(d));   // la Machbarkeit ne se joue jamais (S20)
  for (const p of BUERO) { roh.push(profilGeschichte(p)); const g = ausfallGeschichte(p); if (g) roh.push(g); }
  ng("zeichnung", "Rundgang, Szenarien, Warum?, Verlauf, Und wenn?, Regelkreis und Weg der Stunde erklären die Zeichnung der Stadt, nicht die App: diesen Teil liest dieser Leser nicht.");

  const eintraege = roh.filter((g) => g && g.schritte.length && !MACHBAR.test(g.id)).map((g) => {
    const schritte = g.schritte.map((s, i) => ({ nr: i + 1, titel: s.titel, text: s.text, wer: { art: s.wer.art, profile: [...(s.wer.profile || [])], ...(s.wer.funktion_id ? { funktion_id: s.wer.funktion_id } : {}) },
      du: !!s.du, grau: !!s.grau, ...(s.entscheidung && !s.grau ? { entscheidung: s.entscheidung } : {}), ...(s.nur != null ? { nur: s.nur + 1 } : {}), ...(s.wennNein != null ? { wennNein: s.wennNein + 1 } : {}),
      ...(s.folge && s.folge.length ? { folge: s.folge } : {}) }));
    const fuerMich = !!ich && (schritte.some((s) => s.du) || (Array.isArray(g.empfaenger) && g.empfaenger.includes(ich)) || g.id === `profil:${ich}` || g.id === `ausfall:${ich}`);
    const { empfaenger, ...rest } = g;
    return { ...rest, schritte, fuerMich, ...(empfaenger !== undefined ? { empfaenger } : {}) };
  });

  // « Zusehen » : la ville travaille seule — les liens qui démarrent, tour à tour par sorte de déclencheur (comme la maquette)
  const startend = draehte.filter((d) => d.wirkung === WIRKUNG.STARTET && !d.schutz.includes("paie") && !MACHBAR.test(d.typ));
  const reihen = ["glocke", "regel", "kalender", "ereignis", "kette", "ende", "schritt"].map((x) => startend.filter((d) => d.quelle === x));
  const zusehen = [];
  for (let n = 0; n < 4; n += 1) reihen.forEach((r) => { if (r[n]) zusehen.push(`dr:${r[n].id}`); });

  const jeArt = {};
  for (const g of eintraege) { const j = (jeArt[g.art] = jeArt[g.art] || { geschichten: 0, schritte: 0 }); j.geschichten += 1; j.schritte += g.schritte.length; }
  return {
    stand: {
      heute: typeof heute === "string" && /^\d{4}-\d{2}-\d{2}$/.test(heute) ? heute : null,
      profil: ich, quelle: GESCHICHTEN_QUELLE,
      verteilung: verteilungAn === null ? NICHT_GELESEN : verteilungAn ? "an" : "aus",
      zaehler: { geschichten: eintraege.length, schritte: eintraege.reduce((s, g) => s + g.schritte.length, 0), jeArt,
        ablaeufe: modelle.length, ablaufSchritte: modelle.reduce((s, a) => s + a.schritte.length, 0), draehte: draehte.length, draehteVerworfen: drahtVerworfen,
        fuerMich: ich ? eintraege.filter((g) => g.fuerMich).length : null },
      zusehen,
    },
    eintraege,
    nichtGemessen,
  };
}

/** Joue une histoire comme le banc de la maquette (plan-pruefen.cjs) : à chaque décision, « Ja » au pas impair joué, « Nein »
 *  au pas pair. → les numéros des pas montrés. Pur. */
export function durchspielen(g) {
  const S = liste(g && g.schritte), ja = {};
  const sicht = (i) => { const s = S[i]; if (s.nur != null && ja[s.nur - 1] === false) return false; if (s.wennNein != null && ja[s.wennNein - 1] !== false) return false; return true; };
  let i = 0; while (i < S.length && !sicht(i)) i += 1;
  const weg = []; let n = 0;
  while (i < S.length && n < 80) { n += 1; weg.push(i + 1); if (S[i].entscheidung) ja[i] = n % 2 === 1; let j = i + 1; while (j < S.length && !sicht(j)) j += 1; i = j; }
  return weg;
}
