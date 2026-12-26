// ============================================================
//  ZWILLING NEU · LE SOCLE (Z0, 23.12.2026) — « WAS JETZT BEI DIR LIEGT » : une seule liste pour Mein Zwilling, la Lage, la bande de Josan et le Planspiel.
//  PUR : ni lecture, ni écriture, ni horloge. `teile` = ce que l'appelant a déjà lu, sous les noms du direct (planspielFassung/direkt) :
//    FILES   { [profil]: { faelle, grund, ungeprueft } }  la liste du profil (celle de la Lage) ; faelle null = pas lue
//    FAELLE  { faelle, nichtGelesen }                     les cas du Planspiel (options, conséquences, heure)
//    DRAN    { vorgaenge, nichtGelesen, vertretung }      les Abläufe et Aufgaben en cours, et qui les porte aujourd'hui
//    MA      la sortie de lageMitarbeiter()               pour profil « mitarbeiter »
//    SPAETER la liste des reports (lib/smart/aufschub.js) ; null = pas lue ; absente = l'appelant les a déjà retirés
//    BERECHNET { gelesen, frisch, rechnet }               d'où viennent FAELLE et DRAN (kern/faelle.js)
//    START   true : l'app lit encore pour la première fois (lib/ladephase.js)
//  kern/teile.js les réunit depuis ce que l'app tient déjà, sans lecture de plus.
//
//  Rend { eintraege, vorn, gruppen, danach, zahlen, nichtGelesen } :
//    eintraege  tout ce qui attend maintenant, le plus urgent d'abord ;
//    vorn       les cinq premiers à montrer : au plus deux du même sujet, pour qu'un sujet ne cache pas les autres ;
//    karten     `eintraege` comme `vorn` les montre : ce qui est à un autre et se répète, en une ligne ;
//    gruppen    [{ thema, anzahl, geste, ziel, regel, rot, ids }] ; anzahl = le compte du Planspiel (PROFILE.dran.jeArt) ;
//    vertagt    ce que la personne a remis (« Später »), avec `spaeterBis` ; revient à l'heure dite ou dès que le fait change ;
//    andere     direction seulement : « Eilig bei anderen », ce qui presse chez un autre et que personne n'a pris ; à montrer après les cinq, jamais mêlé ;
//               null = pas lu ; pour les autres profils, toujours null ;
//    stand      { gelesen, frisch, rechnet, text } des cas calculés : « Stand 08:52 » ;
//    hinweis    « Heute vertritt dich … » ou null ; à montrer au-dessus de la liste ; `verdeckt` : ce que les droits ferment à un remplaçant, une phrase ou null ;
//    danach     ce qui vient plus tard, le plus proche d'abord ;
//    zahlen     { offen, rot, lohn } : offen = PROFILE.dran.gesamt, `offen + lohn` = la Lage ; null = pas lu ;
//    nichtGelesen  les mots de ce qui manque. Jamais un faux 0.
//    themenOffen  les sujets de nichtGelesen qui n'ont aucune ligne : ils en reçoivent une dans « Nach Thema ».
//    zeilen     les lignes du Kompass (lib/entscheidungZeilen.js), chacune avec les numéros de ses cas ; null = pas lu ;
//    laedt      ceux de nichtGelesen qui sont encore en route (l'app démarre, le calcul tourne) : « wird geladen », pas une panne.
//  Un eintrag porte aussi ziel.text (= geste) et `spaeter` : ce qu'un « Später » doit écrire, un report par ligne (aufschubNeu({ aufgabe })), pour que la chose parte partout.
//  Un eintrag : { id, art, was, wo, wann, warumDu, folge, bis, dringend, ziel, quelle } + { geste, regel, anzahl, rang, ids, person, tag, warum, fall }.
//    id = celui du cas dans le Planspiel quand il y est, sinon celui du fait de la Lage ; ids = tous les numéros que cette ligne couvre.
// ============================================================
import { entscheidungRang, kritischZuerst, zielFuer, ENTSCHEIDUNG_ANKER, reiterFuer, regelVon } from "../../../lib/entscheidungen.js";
import { aufschubFuer } from "../../../lib/kompass.js"; import { faelleZahl, zeilenVon } from "../../../lib/entscheidungZeilen.js";
import { ansichtenVon, darfFuhrparkSchreiben, darfSchreiben, DROLE_LABEL, istProfil, profileMitAnsicht, schreibRechteAktuell } from "../../../lib/roles.js";
import { isoWeek, isoJahr } from "../../../lib/dates.js";
import { istNachweis, nachweisFall, papierVorn, nachweisZeile, ohneNamen } from "./nachweisZeile.js"; import { fragenAusFakt, fragenAusFall } from "./fragen1224.js";   // S5, 24.12 : wen Josan fragen kann
import { schichtKetteAusSchluessel } from "../../zwillingZustand/objektSchluessel1213.js";
import { kurzHash } from "../../zwillingZustand/kurzHash.js";
import { GESCHUETZT } from "../../zwillingZustand/zustand.js";
import { siehtAbweichungen } from "../../zwillingZustand/abweichungTitel.js";
import { dranFuerFall } from "../../planspielFassung/direkt/dran.js";
import { istLohn, lohnVon, offeneVon, wieViel } from "../../planspielFassung/direkt/profile/zaehlen.js";
import { istLeitung } from "../../planspiel1215/host/plan1222/profile/istLeitung.js";
import { bisTag, fuerWann, gruppenKey, gruppenSatz, gruppenTag, staendeText, woText, zustandVon } from "./gruppe.js";
import { ablaufWort, EIGENER_TEXT, fremdWort, LEERE_URSACHE, SORTE, SORTE_BEI, VORWARNUNG, kurzText, lvSatz, ohneTag, wortVon, wortZu } from "./worte.js";
import { kurzSatz } from "../entscheidung/worte.js";
import { istRegisterLeer, REGISTER_LEER, REGISTER_TITEL } from "../../ln/rechnungWochen1223.js"; import { darfImportieren, lnOffenbachImportAn } from "../../lohn/rechnungsausgangImport.js";
import { mitarbeiterListe } from "./listeMitarbeiter.js";
import { berlinInstant, berlinJetzt, bisText, deTag, isoTag, tagePlus, tagWort, vorbei, wannText } from "./zeit.js";

const L = (x) => (Array.isArray(x) ? x : []);
const s = (x) => String(x ?? "").trim();
const SCHUTZ = new Set(GESCHUETZT);
/** Combien de choses montrer d'abord, et combien au plus du même sujet. */
export const VORN = 5, VORN_JE_THEMA = 2;
/** Au-delà de ces jours, une chose sans gravité « vient plus tard ». */
export const DANACH_TAGE = 7;

const nameVon = (p) => DROLE_LABEL[p] || p;

/** Des événements sans règle dans lib/entscheidungen.js arrivent avec « lage » : l'écran où la chose se traite, s'il est ouvert à ce profil. */
const GENAUER = Object.freeze({ panne: ["fzereignis"], lv_waechter: ["projekte"], rechnung_ueberfaellig: ["ln", "rentab"], abwesenheit_offen: ["antr"], monat_nicht_abschliessbar: ["lohnauto"] });   // la facture au LN-Management (Rechnungen) ; ce menu fermé : sa Baustelle dans la Rentabilität ; la demande sans réponse est chez « Anträge » : « Abwesenheiten » ne montre que ce qui est accordé ; A6 26.12 : la clôture du mois se contrôle dans « Lohn (automatisch) », « Lohn-Monat » n'en sait rien
/** L'onglet et l'endroit d'une règle, là où lib/entscheidungen.js n'en connaît pas. */
const REITER = Object.freeze({ rechnung_ueberfaellig: "rechnung" }), ORT = Object.freeze({ traeger_ohne_recht: { stamm: "stammdaten.alle_rechte" }, rechnung_ueberfaellig: { rentab: "pm-rentabilitaet" }, monat_nicht_abschliessbar: { lohnauto: "lohn-pruefassistent" } });
const ortVon = (regel, view) => (ORT[regel] && ORT[regel][view]) || null;
/** Ces écrans s'ouvrent sur une semaine ; une demande de Kraftstoff sans date : la semaine en cours, pas celle qu'on a regardée avant. */
const WOCHE = new Set(["plan", "fuel"]);
const wochenPfad = (view, tag, heute, rest = "") => { const t = WOCHE.has(view) ? tag || (view === "fuel" ? heute : null) : null; if (!t) return `/${view}`; const d = new Date(`${t}T12:00:00`); return `/${view}/kw${isoWeek(d)}-${isoJahr(d)}${rest}`; };
const IMPORT = "lohn-rechnungsausgang";   // le bloc de l'import, dans LN-Management › Rechnungen
/** Le bouton, quand le profil n'arrive pas à la chose elle-même mais à sa Baustelle. */
const gesteFuer = (regel, ziel, geste) => (regel === "rechnung_ueberfaellig" && ziel.view === "rentab" ? "Baustelle ansehen" : ziel.anker === IMPORT ? "Rechnungsliste importieren" : geste === "Rechnungen öffnen" && ziel.view !== "ln" ? "Wochenplan öffnen" : geste);
/** La clé de l'objet sur l'écran ouvert (kern/zeigen.js). Une absence est protégée : le fait n'en dit que le nombre, l'écran montre alors sa première demande sans réponse qui touche une Schicht. */
const ANTRAG_IM_PLAN = "einsatzleiter-antr-krank-decider";
const ANFRAGE_WARTET = "kraftstoff.anfrage.wartet";   // une Tankanfrage : le fait n'en dit aussi que le nombre
const RECHNUNGSFELD = "kasten-rechnr";   // das Feld « Rechnungs-Nr. » des geöffneten Kastens
export function suchVon(regel, id) {
  const nr = s(id).slice(s(regel).length + 1);
  if (regel === "tausch_offen") return nr && nr !== "gesamt" ? [`antrag:${nr}`] : [];
  if (regel === "rechnung_ueberfaellig") return nr ? [`rechnung:${nr}`] : [];   // FONCTIONS-1 24.12 : die Rechnung selbst, in LN-Management › Rechnungen
  if (regel === "rechnung_fehlt") return /\|\d+$/.test(nr) ? [RECHNUNGSFELD] : [];
  if (regel === "kraftstoff_offen") return [ANFRAGE_WARTET];
  return regel === "abwesenheit_offen" ? [ANTRAG_IM_PLAN] : [];
}
/** L'endroit exact dans l'app : { view, anker, reiter, pfad }. Une Schicht nommée ouvre son Kasten dans le Wochenplan. */
export function zielVon(f, profil, heute = null) {
  if (istRegisterLeer(f) && (!istProfil(profil) || ansichtenVon(profil).includes("ln"))) return { view: "ln", anker: darfImportieren(profil) && lnOffenbachImportAn() ? IMPORT : null, reiter: "rechnung", unteransicht: "rechnung", pfad: "/ln" };
  const auf = GENAUER[f.regel] && istProfil(profil) ? ansichtenVon(profil) : [], view = (GENAUER[f.regel] || []).find((v) => auf.includes(v)) || zielFuer(f.regel, profil) || f.ziel || "lage";
  const m = /^(\d{2})\.(\d{2})[-.].*?(\d{2})_(\d+)_\d+_\d+$/.exec(s(f.sid)), rg = /^rechnung_fehlt:[\d.]+-[\d.]+\|(\d+)$/.exec(s(f.id)), kasten = m ? m[4] : rg ? rg[1] : null;   // « Rechnung fehlt » porte sa semaine et son Kasten dans son numéro
  const pfad = wochenPfad(view, isoTag(f.tag), heute, kasten && view === "plan" ? `/kasten-${kasten}` : "");   // sans Kasten connu : au moins la bonne semaine
  const reiter = view === "ln" ? REITER[f.regel] || reiterFuer(f.regel) : reiterFuer(f.regel);
  return { view, anker: f.anker || ortVon(f.regel, view) || ENTSCHEIDUNG_ANKER[f.regel] || null, reiter, ...(view === "ln" && reiter ? { unteransicht: reiter } : {}), pfad };
}
/** L'adresse d'un geste du Planspiel (« /?ort=%2Ffzzuord ») → la même forme. */
export function zielAusGeste(g) {
  let pfad = null; try { pfad = new URL(s(g && g.ziel), "https://app.invalid").searchParams.get("ort"); } catch { /* pas une adresse */ }
  if (!pfad || !/^\/[a-z]/.test(pfad)) return null;
  return { view: pfad.split("/")[1], anker: null, reiter: null, pfad };
}

export const ABGLEICH = "Abgleich mit dem Wochenplan";
const EIGENE_AUFGABEN = Object.freeze({ view: "todos", pfad: "/todos", anker: null, reiter: null });
/** Un bouton n'ouvre jamais un écran fermé à ce profil (`ansichtenVon`, la porte de l'app ; aucun droit n'est élargi). « Alle Aufgaben » fermé : « Meine Aufgaben ».
 *  Sinon la Lage, et la carte dit qui peut ouvrir l'écran : d'abord un métier, présent aujourd'hui, avant la direction. */
function offenesZiel(e, profil, vertretung, satz = true) {
  // « Bewerten » chez qui le registre ne montre aucune Abweichung ouvrait un écran vide : pas de bouton, la ligne dit qui décide (les écrans qui ne lisent pas `entscheidet` mènent à la Lage)
  const nk = (/(?:^|:)(nk_[a-z_]+)/.exec(`${s(e.regel)}:${s(e.vor)}`) || [])[1] || (e.ziel && e.ziel.view === "abweichungen" ? "nk_bewertung_offen" : null); if (nk && !siehtAbweichungen(profil)) return { ziel: { view: "lage", anker: null, reiter: null, pfad: "/lage" }, geste: "Zur Lage", entscheidet: nameVon((regelVon(nk) || {}).besitzer || "qm") };
  const view = e.ziel && e.ziel.view, auf = istProfil(profil) ? ansichtenVon(profil) : null; if (!auf || !view || auf.includes(view)) return null;
  if (view === "todosall" && auf.includes("todos")) return { ziel: { ...EIGENE_AUFGABEN }, geste: "Meine Aufgaben öffnen" };
  const weg = new Set(Object.keys(vertretung || {})), wer = profileMitAnsicht(view).filter((q) => q !== "master" && q !== profil && !weg.has(q)).sort((a, b) => istLeitung(a) - istLeitung(b)).slice(0, 2).map(nameVon);
  return { ziel: { view: "lage", anker: null, reiter: null, pfad: "/lage" }, geste: "Fall öffnen", ...(satz ? { warumDu: `${e.warumDu} ${wer.length ? `Öffnen kann es: ${wer.join(" oder ")}.` : "Dein Profil kann es nicht öffnen."}` } : {}) };
}

/** Seul le Fuhrpark (et qui en a le Schreibrecht) change quelque chose dans ses écrans ; les autres y lisent « Nur-Lese-Zugriff » (réception h98). Leur bouton dit donc « Ansehen »,
 *  et la feuille nomme qui le fait. Une panne va aussi à l'Einsatzleitung et à la Fahrgemeinschaft pour LEUR part : leur bouton ouvre l'écran où elles agissent. Aucun droit n'est élargi. */
const FUHRPARK_SCHIRM = /^(?:fuhrpark|fz[a-z]+)$/;
function fuhrparkBei(e, profil, satz = true) {
  const rechte = schreibRechteAktuell(); if (!e.ziel || !(e.regel === "panne" || FUHRPARK_SCHIRM.test(s(e.ziel.view))) || !istProfil(profil) || darfFuhrparkSchreiben(profil, rechte)) return null;
  const eigen = e.regel !== "panne" ? null : profil === "fahrgemeinschaft" ? ["fahrgemeinschaft", "Fahrt prüfen", "Du prüfst, wer jetzt mit wem fährt."] : darfSchreiben("plan", profil, rechte) && ansichtenVon(profil).includes("plan") ? ["plan", "Schicht prüfen", "Du prüfst, ob das Team trotzdem zur Baustelle kommt."] : null;
  if (!eigen && !ansichtenVon(profil).includes(e.ziel.view)) return null;   // pas même à voir : offenesZiel le dit
  if (!eigen) return { geste: "Ansehen", ...(satz ? { warumDu: "Das macht der Fuhrpark. Du kannst es nur ansehen." } : {}) };
  return { ziel: { view: eigen[0], anker: null, reiter: null, pfad: `/${eigen[0]}` }, geste: eigen[1], ...(satz ? { warumDu: `Um das Fahrzeug kümmert sich der Fuhrpark. ${eigen[2]}` } : {}) };
}

/** Le rang d'une chose. Un jour déjà passé n'est plus un départ : il compte comme un retard, et ne passe pas devant la Schicht de ce soir. */
// L'argent n'a pas de départ : une facture dont la Schicht est ce soir ne presse pas ce soir, elle ne passe pas devant une Schicht sans équipe.
const ohneAbfahrt = (impakt) => impakt === "geld";
function rangVon(e, heute, jetzt) {
  const tag = isoTag(e.beginn) || isoTag(e.tag);
  if (ohneAbfahrt(e.impakt)) return entscheidungRang({ ...e, beginn: null, tag: null, frist: isoTag(e.frist) || (tag && tag < heute ? tag : null) }, jetzt);
  return tag && tag < heute ? entscheidungRang({ ...e, beginn: null, tag: null, frist: isoTag(e.frist) || tag }, jetzt) : entscheidungRang({ ...e, beginn: berlinInstant(e.beginn) }, jetzt);
}

/** Pourquoi cette personne : son métier, ou le remplacement d'aujourd'hui. */
function warumDu(profil, { fuer = null, traeger = null }) {
  if (fuer && fuer !== profil) return `Du vertrittst heute ${nameVon(fuer)}.`;
  if (!traeger || traeger === profil) return `Deine Aufgabe als ${nameVon(profil)}.`;
  return `Zuständig ist ${nameVon(traeger)}. Du siehst es als ${nameVon(profil)}.`;
}

/** Ces événements du serveur n'ont pas de règle dans lib/entscheidungen.js : sans poids, une Schicht vide passerait après une signature. */
const EREIGNIS_IMPAKT = Object.freeze({ ausfall: "sicherheit", arbeitsunfall: "sicherheit", sicherheitsrisiko: "sicherheit", panne: "termin", sperrpause: "termin" });

/** Le fait « Ein Schritt wartet » va aussi à des profils qui ne portent pas l'étape, sans le dire. Le porteur est celui de l'écran Abläufe (DRAN) ; pas lu : cela se dit. */
const ohneSchritt = (x) => s(x).replace(/ · Schritt \d+\/\d+$/, "").replace(/ \(Ergänzung zur Kette\)$/, "");
function schrittVon(f, profil, dran, nenne) {
  const id = s(f.id).toLowerCase(), v = L(dran && dran.vorgaenge).find((x) => x && s(x.id) && id.startsWith(`netz:${s(x.id).toLowerCase()}#`)) || null, selbst = L(f.traeger).map(s).filter(Boolean), bei = (v ? s(v.dran) || null : null) || (selbst.includes(profil) ? profil : selbst[0] || null), mein = bei === profil;   // JUMEAU-2 24.12 : le calcul de l'écran n'a pas ce dossier → le porteur écrit dans le fait (lu de la base), au lieu de « nicht gelesen »
  return { dran: bei ? (mein ? profil : bei) : null, wo: v && v.rolle === "lohn" ? null : nenne, warumDu: !bei ? "Wer dran ist: nicht gelesen." : warumDu(profil, { fuer: mein && v ? v.fuer : null, traeger: bei }), folge: !bei ? "Der Ablauf geht nicht weiter." : mein ? wortVon("kette_schritt_wartet").folge : `Der Ablauf wartet auf ${nameVon(bei)}.`, meins: bei ? mein : null };
}
/** Was in den nächsten drei Tagen beginnt (dasselbe Fenster wie der Rang, 72 Stunden). */
const bald = (tag, heute, fahrt) => fahrt && !!tag && tag >= heute && tag <= tagePlus(heute, 3);
/** Ist die Schicht vorbei, eilt nur noch die Form : ein Tausch für gestern rettet keine Schicht mehr. Er bleibt in der Liste, mit seiner Frist. */
const NUR_NOCH_FORM = new Set(["tausch_offen"]);
function ausFakt(f, profil, vertretung, heute, jetzt, dran) {
  // un préavis parle avec les mots de la chose dont l'échéance approche ; il garde sa règle, son numéro et son compte
  const vor = f.regel === VORWARNUNG && f.quelle && f.quelle.regel ? f.quelle.regel : null, sache = vor || f.regel;
  const w = wortZu(f, sache), r = regelVon(sache), schutz = SCHUTZ.has(sache) || istLohn(sache), n = wieViel(f), netz = f.regel === "kette_schritt_wartet", impakt = f.impakt || (r && r.impakt) || EREIGNIS_IMPAKT[sache] || null, fahrt = !ohneAbfahrt(impakt);
  const tag = isoTag(f.beginn) || isoTag(f.tag), frist = isoTag(f.frist), rang = rangVon({ ...f, impakt }, heute, jetzt) + (f.regel === "ausfall" ? 1 : 0);   // à poids égal, une Schicht vide passe devant une signature
  const traeger = r && r.besitzer ? r.besitzer : null, fuer = traeger && traeger !== profil && vertretung && vertretung[traeger] === profil ? traeger : null;
  // un Nachweis qui ne couvre pas une Schicht à venir : la Verwaltung le renouvelle, l'Einsatzleitung (ou qui la remplace) sécurise les Schichten. C'était l'étape 2 de l'ancien Ablauf « nachweis_ablauf », caché ; lue ici dans le fait lui-même
  const el = "einsatzleiter", sichern = sache === "nachweis_laeuft_ab" && !!tag && tag >= heute && traeger !== profil && !fuer && (profil === el || !!(vertretung && vertretung[el] === profil));
  const zustand = zustandVon(f, sache, heute, isoTag(f.frist)), titelRoh = vor ? s(f.text).replace(/^Frist (heute|morgen): /, "") : s(f.text), titel = kurzText(titelRoh), nw = istNachweis(sache) ? nachweisZeile(f, sache, profil, { heute, frist: isoTag(f.frist), n }) : null, ziel = zielVon(vor ? { ...f, regel: vor } : f, profil, heute), lv = sache === "lv_waechter" && !schutz ? lvSatz(titelRoh) : null, was = lv ? lv.was : nw && nw.was ? nw.was : !schutz && EIGENER_TEXT.has(sache) && titel ? titel : n > 1 && w.was ? gruppenSatz(sache, zustand, n) || `${w.thema}: ${n}` : ablaufWort(sache, isoTag(f.frist), heute, zustand) || w.was || titel;
  const mein = EIGENER_TEXT.has(f.regel) || !traeger || traeger === profil || !!fuer;
  const schritt = netz ? schrittVon(f, profil, dran, ohneSchritt(f.ursache) || null) : null;
  return {
    id: s(f.id), art: netz ? "ablauf" : f.regel === "aufgabe_ueberfaellig" || f.regel === "aufgabe_blockiert" ? "aufgabe" : "meldung",
    was: mein ? was : fremdWort(sache, was), zustand, woArt: schutz ? null : lv && lv.wo ? "objekt" : s(f.baustelle) ? "baustelle" : s(f.person) ? "person" : "objekt", wo: schutz ? null : (lv && lv.wo) || s(f.baustelle) || s(f.person) || L(nw ? nw.objekte : f.objekte).slice(0, 2).map(s).filter(Boolean).join(", ") || null, wann: wannText(f.beginn, f.tag),
    warumDu: warumDu(profil, { fuer, traeger }), folge: (nw && nw.folge) || w.folge, bis: frist ? bisText(frist, heute) : fahrt && tag && tag >= heute ? bisText(f.beginn || f.tag, heute) : null,
    nah: bald(tag, heute, fahrt) || frist === heute, dringend: f.schwere === "rot" || (!!frist && frist < heute && !(NUR_NOCH_FORM.has(sache) && tag && tag < heute)) || (fahrt && !!tag && tag >= heute && tag <= tagePlus(heute, 1)), ziel, quelle: "Lage",
    geste: (lv && lv.geste) || gesteFuer(sache, ziel, w.geste), regel: f.regel, schwere: f.schwere || "info", anzahl: n, rang, ids: [s(f.id)], person: schutz ? null : s(f.person) || null, tag: tag || frist || null, warum: schutz ? null : (LEERE_URSACHE.test(s(f.ursache)) ? null : s(f.ursache)) || (r && r.ursache) || null, fall: null, such: suchVon(sache, vor ? f.quelle.id : f.id), vor: vor ? f.quelle.id : null, meins: mein,
    dran: fuer || !traeger ? profil : traeger, seit: frist && frist < heute ? frist : null, seitUm: s(f.beleg && f.beleg.zeit) || null,   // pour les sept réponses (./info.js)
    spaeter: [{ id: s(f.id), stand: f.stand ?? null, anzahl: f.anzahl ?? null, schwere: f.schwere ?? null }],
    fragen: fragenAusFakt(f, sache),
    ...(nw && nw.objekte[0] ? { papier: nw.objekte[0] } : {}),
    ...(nw ? nw.mehr : {}),   // 65 lignes « Vor dem Einsatz fehlt ein Pflicht-Nachweis » : la personne et le nom du Nachweis les distinguent
    ...(schritt || {}),
    ...(sichern ? { was: "Betroffene Schichten bis zur Erneuerung absichern", warumDu: warumDu(profil, { fuer: profil === el ? null : el, traeger: el }), geste: "Schicht prüfen", meins: true, dran: profil === el ? profil : el } : {}),
  };
}

/** « Aort, Do 24.12.2026, 07:00–15:00 Uhr: Team nicht vollständig » : la carte dit déjà où et quand ; reste la conséquence. */
const ohneKopf = (satz, ort) => (s(ort) && satz.startsWith(`${s(ort)}, `) ? satz.replace(/^.*? Uhr: /, "") : satz).replace(/^./, (c) => c.toUpperCase());
/** « 2 Werktage nach der Schicht » : ce jour-là est l'échéance, pas la Schicht. Écrit comme jour, un Nachweis « fehlt » pour une Schicht qui n'a pas eu lieu (RECETTE, 23.12) ; « bis » le dit déjà. */
const nachFrist = (x) => /^\d+ Werktage? nach /.test(s(x.fristText));
function ausFall(x, profil, q, heute, jetzt) {
  const [regel] = SORTE[x.sorte] || [null], leer = regel === "rechnung_fehlt" && x.titel === REGISTER_TITEL ? { regel, id: `${regel}:${REGISTER_LEER}` } : null, w = leer ? wortZu(leer) : wortVon(regel), iso = s(x.fristIso) || null, tag = isoTag(iso), lohn = x.zustaendig === "lohn" || istLohn(regel);
  const schwere = x.zustand === "blockiert" ? "rot" : "orange", impakt = !regel && schwere === "rot" ? "sicherheit" : regel && regelVon(regel) ? regelVon(regel).impakt : "termin", rang = rangVon({ regel, beginn: iso, tag, impakt, schwere, baustelle: x.baustelle }, heute, jetzt);
  // une Schicht que seul le Planspiel voit tomber (personne, pas de véhicule) pèse autant qu'une sécurité manquante : à heure égale, elle passe devant une signature
  const folge = L(x.folgen).find((y) => y && s(y.was) && y.zustand !== "fertig" && y.ort !== "wochenplan") || null;
  const geste = leer ? null : L(x.gesten).map((g) => ({ g, z: zielAusGeste(g) })).find((y) => y.z && !/Netz/.test(y.g.name)) || null;   // « Vom Netz gestarteten Schritt … » : un mot du code, le bouton du sujet prend sa place
  const leute = L(x.personen).length;
  const antrag = lohn ? "" : (/^abwesenheit:(.+)$/.exec(s(x.objekt)) || [])[1] || "", hier = geste && geste.z.view !== "abwesenheiten" ? geste.z : null;   // une demande sans réponse se décide chez « Anträge »
  return {
    id: s(x.id), art: "fall", was: lohn ? w.was : (iso ? ohneTag(s(x.titel), deTag(tag)) : s(x.titel)), woArt: s(x.baustelle) ? "baustelle" : "person", wo: lohn ? null : s(x.baustelle) || (leute > 1 ? null : s(x.person)) || null, wann: nachFrist(x) ? null : wannText(iso, null),
    warumDu: warumDu(profil, { fuer: q && q.fuer, traeger: q ? null : x.zustaendig }), folge: lohn ? null : w.folge || (folge ? ohneKopf(s(folge.was), x.baustelle) : null), bis: bisText(iso, heute) || s(x.frist) || null,
    nah: bald(tag, heute, !ohneAbfahrt(impakt)), dringend: x.zustand === "blockiert" || (!ohneAbfahrt(impakt) && !!tag && tag <= tagePlus(heute, 1)), ziel: antrag && !hier ? zielVon({ regel: "abwesenheit_offen", ziel: null }, profil) : geste ? { ...geste.z, anker: ortVon(regel, geste.z.view), ...(geste.z.pfad === `/${geste.z.view}` ? { pfad: wochenPfad(geste.z.view, tag, heute) } : {}) } : zielVon(leer || { regel, ziel: null }, profil, heute), quelle: "Planspiel",
    geste: geste ? s(geste.g.name) : leer ? gesteFuer(regel, zielVon(leer, profil, heute), w.geste) : w.geste, regel: regel || s(x.sorteId) || s(x.sorte), schwere, anzahl: 1, rang, ids: [s(x.id)], person: lohn ? null : s(x.person) || null, tag, warum: lohn ? null : s(x.was) || s(x.ursache) || null,
    fall: lohn ? null : { stunden: x.stunden ?? null, stundenText: x.stundenText || null, optionen: L(x.optionen).length, weitere: x.weitere || null, leute }, such: antrag ? [`antrag:${antrag}`] : [], ...(lohn ? {} : { objekte: L(x.objekte).map(s).filter(Boolean) }), dran: q || !x.zustaendig ? profil : x.zustaendig, meins: true, spaeter: [{ id: s(x.id), stand: x.zustand ?? null, anzahl: null, schwere }], fragen: lohn ? [] : fragenAusFall(x),
    lage: lohn ? null : lageAus(x.lage), ...(lohn ? {} : nachweisFall(x, regel)),
  };
}

function ausVorgang(v, profil, heute, jetzt) {
  const aufgabe = v.art === "aufgabe", w = wortVon(v.stand === "blockiert" ? "aufgabe_blockiert" : aufgabe ? "aufgabe_ueberfaellig" : "kette_schritt_wartet"), frist = isoTag(v.frist), lohn = v.rolle === "lohn";
  const blockiert = v.stand === "blockiert", schwere = blockiert || (frist && frist < heute) ? "orange" : "info";
  return {
    id: s(v.id), art: v.art, was: s(v.titel) || "Ein Schritt wartet auf dich", wo: aufgabe || lohn ? null : s(v.name) || null, wann: v.seit ? `seit ${tagWort(isoTag(v.seit))}` : null,
    warumDu: warumDu(profil, { fuer: v.fuer }), folge: aufgabe && !blockiert ? "Wer darauf wartet, kommt nicht weiter." : w.folge, bis: bisText(frist, heute), nah: frist === heute, dringend: !!frist && frist < heute,
    ziel: { view: aufgabe ? "todosall" : "lage", anker: null, reiter: null, pfad: aufgabe ? "/todosall" : "/lage" }, quelle: aufgabe ? "Aufgaben" : "Abläufe", geste: aufgabe ? "Aufgabe öffnen" : "Schritt öffnen",
    regel: aufgabe ? "aufgabe" : "ablauf", schwere, anzahl: 1, rang: entscheidungRang({ frist, impakt: "termin", schwere }, jetzt), ids: [s(v.id)], person: null, tag: frist, warum: s(v.grund) || null, fall: null, schritt: v.schritt ? { nr: v.schritt, von: v.von } : null, dran: profil, seit: isoTag(v.seit) || null, meins: true, spaeter: [{ id: s(v.id), stand: v.stand ?? null, anzahl: null, schwere }],
  };
}

/** A6 26.12 : erst was kritisch ist, dann was in drei Tagen beginnt, heute fällig oder überfällig ist, dann der Rest ; in jedem Teil der Rang. Vorher stand ein TÜV, der im Januar abläuft, vor einer Rechnung, die seit Tagen überfällig ist. */
const stufe = (e) => (e.dringend || e.nah ? 1 : 0);
const nachRang = (a, b) => kritischZuerst(a, b) || stufe(b) - stufe(a) || b.rang - a.rang || s(a.tag || "9").localeCompare(s(b.tag || "9")) || a.id.localeCompare(b.id);
/** Une chose lointaine et sans gravité vient plus tard ; elle reste comptée. */
const spaeter = (e, heute) => e.schwere !== "rot" && !e.dringend && !!e.tag && e.tag > tagePlus(heute, DANACH_TAGE);

/** Les cinq à montrer : d'abord ce que cette personne porte (son métier ou son remplacement), puis ce qu'elle ne fait que voir ; dans chaque part l'urgence, au plus deux du même sujet. */
export function vorneVon(eintraege, n = VORN, je = VORN_JE_THEMA) {
  const g = new Map(), a = [], rest = [];
  const reihe = [...eintraege.filter((e) => e.meins !== false), ...eintraege.filter((e) => e.meins === false)];
  for (const e of reihe) { const k = e.regel, z = g.get(k) || 0; if (z < je) { g.set(k, z + 1); a.push(e); } else rest.push(e); }
  const wahl = new Set([...a, ...rest].slice(0, n)); return reihe.filter((e) => wahl.has(e));
}

/** Le nombre de choses : un préavis réuni avec sa chose reste compté dans les points, mais ne fait pas une deuxième chose (C4-ABNAHME-3 : 97 sur la carte, 56 au thème). */
export const sachen = (e) => e.anzahl - (e.vorab || 0);

/** Six fois « la facture manque » chez quelqu'un qui n'y peut rien : une seule des cinq places, avec le nombre et le premier lieu. La liste entière (`eintraege`) garde chaque fait ; ce que la personne porte elle-même n'est jamais réuni. */
function fremdesZusammen(liste, heute) {
  const g = new Map(), aus = [];
  for (const e of liste) {
    const k = e.meins === false && e.art === "meldung" && !e.fall ? `${gruppenKey(e)}|${wortZu(e).thema}|${e.warumDu}` : null, z = k && g.get(k);   // un groupe, un état : jamais « abgelaufen » avec « fehlt »
    if (!z) { const n = k ? { ...e, ids: [...e.ids], spaeter: [...e.spaeter], fragen: [...L(e.fragen)], glieder: [e] } : e; if (k) g.set(k, n); aus.push(n); continue; }
    z.glieder.push(e); z.ids.push(...e.ids); z.fragen.push(...L(e.fragen)); z.such = [...L(z.such), ...L(e.such)]; z.spaeter.push(...e.spaeter); z.anzahl += e.anzahl; z.vorab = (z.vorab || 0) + (e.vorab || 0); z.dringend = z.dringend || e.dringend; if (e.schwere === "rot") z.schwere = "rot";
  }
  for (const z of g.values()) {
    const l = z.glieder.sort((a, b) => s(bisTag(a, heute) || a.tag || "9").localeCompare(s(bisTag(b, heute) || b.tag || "9"))); delete z.glieder; if (l.length < 2) continue;   // le lieu nommé d'abord est celui du jour écrit à côté
    const erste = l.find((e) => e.bis); if (erste) Object.assign(z, { bis: erste.bis, seit: erste.seit, tag: erste.tag, vorbei: erste.vorbei });   // A6 26.12 : la Frist du groupe est la plus proche ou la plus ancienne (73 factures « seit le 18.12. », la première manquait depuis le 23.09.)
    const n = sachen(z), satz = gruppenSatz(z.regel, z.zustand, n), wann = satz && istNachweis(z.regel) && z.zustand === "fehlt" ? fuerWann(l.map((e) => ({ tag: e.tag, n: sachen(e) })), heute) : "";
    z.was = satz ? satz + wann : `${wortZu(z).thema || z.was}: ${n}`; z.gruppe = gruppenKey(z); z.tagWort = wann ? "" : gruppenTag(l, heute); z.wo = woText(l);
    z.wann = null; z.person = null; delete z.kurz; delete z.wer;
  }
  return aus;
}

/** Z0, 24.12.2026 (JUMEAU-2) : deux pièces dont le nom est caché à ce profil (médicales) manquent à la même personne, le même jour, au même endroit : deux lignes mot pour mot
 *  identiques, sans rien qui les distingue. Une ligne, le nombre (« 2 Nachweise fehlen »), la personne ; chaque fait reste dans `ids`. Rien n'est nommé de plus. */
function gleicheZusammen(liste) {
  const g = new Map(), aus = [];
  for (const e of liste) {
    const k = istNachweis(e.regel) && !e.teile && !e.dokument && e.wer && e.wo && e.tag && ohneNamen(e.kurz) ? `${gruppenKey(e)}|${e.wo}|${e.tag}|${e.wer}|${e.meins}` : null, z = k && g.get(k);
    if (!z) { const n = k ? { ...e, ids: [...e.ids], spaeter: [...e.spaeter], fragen: [...L(e.fragen)], gleiche: 1 } : e; if (k) g.set(k, n); aus.push(n); continue; }
    z.gleiche += 1; z.ids.push(...e.ids); z.fragen.push(...L(e.fragen)); z.spaeter.push(...e.spaeter); z.anzahl += e.anzahl; z.vorab = (z.vorab || 0) + (e.vorab || 0); z.dringend = z.dringend || e.dringend; if (e.schwere === "rot") z.schwere = "rot";
  }
  for (const z of g.values()) { const satz = z.gleiche > 1 ? gruppenSatz(z.regel, z.zustand, z.gleiche) : null; if (satz) z.kurz = satz; delete z.gleiche; }
  return aus;
}

/** Cinquante fois « ein Pflicht-Nachweis fehlt » sur la même Baustelle le même jour : une ligne, le nombre, et dans la feuille chaque personne avec son document (`teile`). `eintraege` garde chaque fait. */
function pflichtenZusammen(roh) {
  const g = new Map(), aus = [], liste = gleicheZusammen(roh);
  for (const e of liste) {
    const k = e.dokument && e.meins !== false && e.wo && e.tag ? `${gruppenKey(e)}|${e.wo}|${e.tag}` : null, z = k && g.get(k);
    if (!z) { const n = k ? { ...e, ids: [...e.ids], spaeter: [...e.spaeter], fragen: [...L(e.fragen)], teile: [e] } : e; if (k) g.set(k, n); aus.push(n); continue; }
    z.teile.push(e); z.ids.push(...e.ids); z.fragen.push(...L(e.fragen)); z.spaeter.push(...e.spaeter); z.anzahl += e.anzahl; z.vorab = (z.vorab || 0) + (e.vorab || 0); z.dringend = z.dringend || e.dringend; if (e.schwere === "rot") z.schwere = "rot";
  }
  for (const z of g.values()) {
    if (z.teile.length < 2) { delete z.teile; continue; }
    delete z.wer; z.kurz = gruppenSatz(z.regel, z.zustand, z.teile.length); z.was = z.zustand === "fehlt" ? `${z.kurz} vor dem Einsatz` : z.kurz; z.gruppe = gruppenKey(z); z.person = null; delete z.dokument;
    z.teile.sort((a, b) => s(a.person).localeCompare(s(b.person), "de") || a.dokument.localeCompare(b.dokument, "de"));
  }
  return aus;
}

/** A6 26.12 — « Stunden ohne LV-Position » : le Planspiel réunit en un cas ce que la règle nomme fonction par fonction ; l'écran montrait les quatre lignes, puis une cinquième
 *  sans projet. Le cas nomme ses positions : si la file les a toutes (ouvertes ou remises à plus tard), il n'apprend rien. Une seule lui manque : il reste. */
const schonBenannt = (x, regel, fakten) => { const l = L(x.positionen).map(s).filter(Boolean); if (!regel || !l.length) return false; const da = new Set(fakten.filter((f) => f.regel === regel).flatMap((f) => L(f.objekte).map(s))); return l.every((n) => da.has(n)); };
const MA = "mitarbeiter";
export function wasLiegtBei({ profil, personId = null, teile = {}, jetzt }) {
  const p = s(profil), T = teile && typeof teile === "object" ? teile : {}, ms = jetzt instanceof Date ? jetzt.getTime() : Number.isFinite(jetzt) ? jetzt : Date.parse(jetzt);
  if (!Number.isFinite(ms)) throw new Error("wasLiegtBei: jetzt fehlt");
  const heute = berlinJetzt(ms).tag, zeit = new Date(ms).toISOString();
  if (p === MA) return mitarbeiterListe({ personId, ma: T.MA || null, faelle: T.FAELLE || null, heute, ms, vorneVon });

  const zu = new Set(), nicht = [], laedt = [], rechnet = !!(T.BERECHNET && T.BERECHNET.rechnet), file = T.FILES && T.FILES[p], alle = file && Array.isArray(file.faelle) ? file.faelle.filter(Boolean) : null;
  if (!alle) { const fremd = file && file.grund && file.grund !== "nicht gelesen", wort = fremd ? `Offene Fälle: ${file.grund}` : "Offene Fälle"; nicht.push(wort); if (T.START === true && !fremd) laedt.push(wort); }
  else if (file.ungeprueft) nicht.push(`${file.ungeprueft === 1 ? "1 weiterer Fall" : `${file.ungeprueft} weitere Fälle`}: Stand nicht gelesen`);
  // la file du serveur ne contient que ce qu'un poste a comparé au plan ; tant que celui-ci ne l'a pas fait, elle peut être courte sans être complète
  if (alle && file.abgeglichen === false) { nicht.push(ABGLEICH); if (!file.abgleichTot && (T.START === true || file.abgleicht)) laedt.push(ABGLEICH); }
  const themen = new Map(), thema = (regel, wort) => { nicht.push(wort); if (!themen.has(regel)) themen.set(regel, wort); };   // un sujet pas lu a sa ligne dans « Nach Thema »
  for (const r of L(file && file.ungelesen)) thema(r, wortVon(r).thema || r);   // ni ce profil ne la mesure, ni un autre ne l'a fait savoir (teilweise.js)
  // une règle que personne n'a mesurée n'est pas un zéro : elle est nommée
  for (const f of alle || []) if (f.nichtGemessen) thema(f.regel, wortVon(f.regel).thema || s(f.text));
  const D = T.DRAN || null, F = T.FAELLE ? (Array.isArray(T.FAELLE) ? { faelle: T.FAELLE, nichtGelesen: [] } : T.FAELLE) : null, vertretung = (D && D.vertretung) || null;
  for (const x of D ? L(D.nichtGelesen) : ["Laufende Abläufe", "Aufgaben"]) nicht.push(s(x));
  if (rechnet) laedt.push(...(D ? [] : ["Laufende Abläufe", "Aufgaben"]), ...(F && Array.isArray(F.faelle) ? [] : ["Berechnete Fälle der Woche"]));
  if (!F || !Array.isArray(F.faelle)) nicht.push("Berechnete Fälle der Woche"); else for (const x of L(F.nichtGelesen)) {
    const sorte = s(x && x.sorte ? x.sorte : x), bei = SORTE_BEI[sorte];
    const fehlt = (x1) => { if (SORTE[x1]) thema(SORTE[x1][0], x1); else nicht.push(x1); };
    if (!bei || istLeitung(p) || bei.includes(p)) { fehlt(sorte); continue; }
    // seulement parce que ce profil en remplace un autre : une maison que ses droits lui ferment n'est pas « nicht gelesen », elle ne se lira jamais ; ce qu'il en reçoit vient de la file du serveur
    const fuer = bei.filter((q) => vertretung && vertretung[q] === p); if (!fuer.length) continue;
    if (/nicht sichtbar$/.test(s(x && x.grund))) fuer.forEach((q) => zu.add(q)); else fehlt(sorte);
  }

  // « Später » : la règle du Kompass (aufschubFuer), sur le fait tel que la file le donne ; la Lage compte de la même façon
  const spaeterL = Array.isArray(T.SPAETER) ? T.SPAETER : null; if (T.SPAETER === null) nicht.push("Was du auf später gelegt hast");
  const vertagtBis = (x) => { const a = spaeterL && aufschubFuer(x, spaeterL, zeit); return a && a.vertagt ? a.vertagt.bis : null; };
  const lohnF = lohnVon(alle || []).filter((f) => !f.nichtGemessen && !vertagtBis(f)), gezaehlt = offeneVon(alle || []), offen = gezaehlt.filter((f) => !vertagtBis(f));
  const bauen = (f) => ausFakt(f, p, vertretung, heute, zeit, D), jede = offen.map(bauen), vertagt = gezaehlt.filter((f) => vertagtBis(f)).map((f) => ({ ...bauen(f), spaeterBis: vertagtBis(f) }));

  // les cas du Planspiel qui sont chez ce profil : chacun prend la place du fait qu'il raconte, jamais une deuxième ligne
  const weg = new Set(), faelle = [];
  for (const y of F ? L(F.faelle) : []) {
    let x = y; if (!x || !x.id || x.zustand === "geschlossen") continue;
    let q = D ? dranFuerFall(x, D) : null;
    if ((q && q.profil ? q.profil : x.zustaendig) !== p) {
      // une panne qui touche une Schicht : le Fuhrpark la porte, l'Einsatzleitung (ou qui la remplace) la voit aussi, avec son propre bouton
      const r = Object.keys(x.auchBei || {}).find((k) => k === p || (vertretung && vertretung[k] === p)); if (!r) continue;
      x = { ...x, gesten: x.auchBei[r] }; q = { profil: p, fuer: r === p ? null : r };
    }
    const e = ausFall(x, p, q, heute, zeit), [regel, ganz] = SORTE[x.sorte] || [null, false];
    if (istLohn(regel) || x.zustaendig === "lohn" || schonBenannt(x, regel, gezaehlt)) continue;   // le nombre de la paie est dans `zahlen.lohn`, jamais une ligne ; A6 26.12 : un résumé dont chaque position a déjà sa ligne ne fait pas une ligne de plus
    const leer = ausfaelleVon(x);
    const passt = (l) => { const von = regel ? l.filter((f) => f.regel === regel && !weg.has(f)) : []; return [...(ganz ? von : (istNachweis(regel) ? papierVorn(von, x) : von).filter((f) => gleich(f, x)).slice(0, 1)), ...(leer.size ? l.filter((f) => f.regel === "ausfall" && !weg.has(f) && leer.has(f.ids[0].toLowerCase())) : [])]; }, deckt = passt(jede);
    // remis lui-même, ou tous ses faits remis ailleurs : le cas attend avec eux ; un fait neuf garde sa ligne
    const eigen = vertagtBis(e.spaeter[0]), dort = passt(vertagt);
    if (eigen) { vertagt.push({ ...e, spaeterBis: eigen }); continue; }
    if (!deckt.length && dort.length) continue;
    for (const f of deckt) { weg.add(f); e.ids.push(...f.ids); e.spaeter.push(...f.spaeter); e.fragen.push(...f.fragen); }
    if (deckt.length) { e.anzahl = deckt.reduce((n, f) => n + f.anzahl, 0);
      // la Meldung compte des Zusagen (une par personne et Schicht), le cas des Schichten : les deux nombres sont justes, la carte dit les deux
      if (regel === "schicht_unbestaetigt" && e.anzahl > 1 && !e.wo) e.wo = `${e.anzahl} Zusagen offen`; e.rang = Math.max(e.rang, ...deckt.map((f) => f.rang)); e.dringend = e.dringend || deckt.some((f) => f.dringend); }
    faelle.push(e);
  }
  // la direction : la Schicht vide est dans sa liste par l'événement, sans lieu ; le cas chez l'Einsatzleitung le connaît
  for (const e of jede) if (e.regel === "ausfall" && !weg.has(e) && !e.wo) { const x = (F ? L(F.faelle) : []).find((y) => y && ausfaelleVon(y).has(e.ids[0].toLowerCase())); if (x) e.wo = s(x.baustelle) || null; }
  const gruppen = gruppenVon(offen, jede, p, heute);   // avant de réunir des lignes : le compte reste celui de chaque fait
  // un préavis dont la chose est déjà dans la liste : une seule ligne, avec l'échéance ; les deux restent comptés
  const jeId = new Map([...faelle, ...jede.filter((f) => !weg.has(f))].flatMap((e) => e.ids.map((i) => [i.toLowerCase(), e])));
  for (const v of jede) {
    const z = v.vor && !weg.has(v) ? jeId.get(v.vor.toLowerCase()) : null; if (!z || z === v) continue;
    weg.add(v); z.ids.push(...v.ids); z.spaeter.push(...v.spaeter); if (!L(z.fragen).length) z.fragen = v.fragen; z.anzahl += v.anzahl; z.vorab = (z.vorab || 0) + v.anzahl; z.rang = Math.max(z.rang, v.rang); z.dringend = z.dringend || v.dringend; if (!z.bis) z.bis = v.bis;
  }
  const andere = istLeitung(p) && D && F && Array.isArray(F.faelle) ? L(F.faelle).filter((x) => x && x.id && x.zustand !== "geschlossen" && x.zustaendig !== "lohn" && !istLohn((SORTE[x.sorte] || [""])[0])).map((x) => ({ x, q: dranFuerFall(x, D) }))
    // chez un autre, pas pris (aucun Ablauf ni aucune Aufgabe en cours), et pas déjà dans ma liste par un de ses faits
    .filter(({ x, q }) => q && q.profil && q.profil !== p && !q.gemessen && !schonBenannt(x, (SORTE[x.sorte] || [])[0], gezaehlt) && !jede.some((f) => { if (f.regel === "ausfall" && ausfaelleVon(x).has(f.ids[0].toLowerCase())) return true; const [r, ganz] = SORTE[x.sorte] || [null]; return r && f.regel === r && (ganz || gleich(f, x)); }))
    .map(({ x, q }) => ({ ...ausFall(x, p, q, heute, zeit), warumDu: `Zuständig ist ${nameVon(q.fuer || q.profil)}${q.fuer ? `, heute vertreten durch ${nameVon(q.profil)}` : ""}. Noch niemand hat es übernommen.`, bei: q.profil, dran: q.fuer || q.profil, ...(q.fuer ? { vertreten: q.profil } : {}) }))/* R36 : tous lisent le même profil ; la Vertretung, que seule la direction voit, s'ajoute */.filter((e) => e.dringend && !vertagtBis(e.spaeter[0])).sort(nachRang) : null;
  const da = new Set([...jede, ...vertagt].flatMap((e) => e.ids).map((i) => i.toLowerCase()));
  const gedeckt = (v) => { const id = s(v.id).toLowerCase(); return [...da].some((i) => i.startsWith(`netz:${id}#`) || i === `aufgabe_ueberfaellig:${id}` || i === `aufgabe_blockiert:${id}`); };
  const fallVorgang = new Set((F ? L(F.faelle) : []).map((x) => s(x && x.ablauf && x.ablauf.vorgang)).filter(Boolean));
  const vorgaenge = D ? L(D.vorgaenge).filter((v) => v && v.dran === p && v.rolle !== "lohn" && !gedeckt(v) && !fallVorgang.has(s(v.id))).map((v) => ausVorgang(v, p, heute, zeit)).filter((e) => { const b = vertagtBis(e.spaeter[0]); if (b) vertagt.push({ ...e, spaeterBis: b }); return !b; }) : [];

  // « Fehlende Leistungsnachweise: 16 » ne dit pas par où commencer : le plus proche des cas du même sujet, son lieu et son jour (jamais une personne)
  for (const e of [...jede, ...vertagt]) if (e.anzahl > 1 && !e.wo && !e.wann && !SCHUTZ.has(e.regel)) {
    const z = (F ? L(F.faelle) : []).filter((x) => x && x.zustand !== "geschlossen" && (SORTE[x.sorte] || [])[0] === e.regel && s(x.baustelle)).sort((a, b) => s(a.fristIso || "9").localeCompare(s(b.fristIso || "9")))[0];
    if (z) e.wo = `zuerst: ${[s(z.baustelle), isoTag(z.fristIso) ? `bis ${tagWort(isoTag(z.fristIso))}` : ""].filter(Boolean).join(", ")}`;
  }
  for (const e of new Set([...faelle, ...jede, ...vorgaenge, ...vertagt, ...(andere || [])])) { ohneCode(e); Object.assign(e, fuhrparkBei(e, p)); Object.assign(e, offenesZiel(e, p, vertretung)); e.ziel = { ...e.ziel, text: e.geste }; e.vorbei = vorbei(e.bis, heute); }
  for (const g of gruppen) { Object.assign(g, fuhrparkBei(g, p, false)); Object.assign(g, offenesZiel(g, p, vertretung, false)); }
  const alles = [...faelle, ...jede.filter((f) => !weg.has(f)), ...vorgaenge].sort(nachRang);
  const eintraege = alles.filter((e) => !spaeter(e, heute)), danach = alles.filter((e) => spaeter(e, heute)).sort((a, b) => a.tag.localeCompare(b.tag) || nachRang(a, b));
  // COORD4, 24.12 : ce qui n'est pas lu se dit à sa place. Un sujet sans ligne en reçoit une ; un sujet qui a déjà son nombre n'en a pas deux
  const themenOffen = [...themen].filter(([regel]) => !gruppen.some((g) => g.regel === regel)).map(([regel, w]) => ({ regel, thema: w }));
  // S5, 24.12 (COORD4) : un seul nombre partout, celui du Kompass : ses lignes, la paie réunie par mois comprise ; bestand.js compte à part ce que le Kompass ne connaît pas
  const zeilen = alle ? zeilenVon(alle.filter((f) => !f.nichtGemessen && !vertagtBis(f))).map((z) => (istLohn(z.regel) ? [] : (z.gruppe ? z.faelle : [z]).map((f) => s(f.id).toLowerCase()))) : null, faelleOffen = alle ? faelleZahl(alle.filter((f) => !vertagtBis(f))) : null, faelleSpaeter = alle ? faelleZahl(alle.filter(vertagtBis)) : null;   // la paie : une ligne sans numéro, rien d'autre
  const lohn = lohnF.length, karten = pflichtenZusammen(fremdesZusammen(eintraege, heute));
  return {
    eintraege, karten, zeilen, faelleOffen, faelleSpaeter, vorn: vorneVon(karten), gruppen, andere, stand: standVon(T.BERECHNET, heute), hinweis: hinweisVon(p, D, F), abgleichTot: !!(file && file.abgleichTot), verdeckt: zu.size ? `Du vertrittst heute ${[...zu].map(nameVon).join(" und ")}. Einiges davon ist für dein Profil nicht sichtbar.` : null, danach, danachKarten: pflichtenZusammen(fremdesZusammen(danach, heute)), vertagt: vertagt.sort(nachRang),
    zahlen: { offen: alle ? offen.length : null, rot: alle ? offen.filter((f) => f.schwere === "rot").length : null, lohn: alle ? lohn : null, lohnStunden: alle ? lohnF.filter((f) => f.regel === "lohn_ist_abweichung").length : null, faelle: F && Array.isArray(F.faelle) ? faelle.length : null, vorgaenge: D && !L(D.nichtGelesen).length ? vorgaenge.length : null },
    nichtGelesen: [...new Set(nicht.filter(Boolean))], themenOffen, laedt,
  };
}

/** Absent aujourd'hui, avec un remplaçant : ses cas sont chez lui. La page le dit, sinon une liste courte passerait pour « rien à faire ». */
function hinweisVon(p, D, F) {
  const v = D && D.vertretung && D.vertretung[p]; if (!v || v === p) return null;
  const n = L(D.vorgaenge).filter((x) => x && x.fuer === p).length + (F ? L(F.faelle).filter((x) => { const q = x && x.zustand !== "geschlossen" && dranFuerFall(x, D); return q && !q.gemessen && q.fuer === p; }).length : 0);
  return `Heute vertritt dich ${nameVon(v)}.${n ? ` Dort ${n === 1 ? "liegt 1 Sache" : `liegen ${n} Sachen`} von dir.` : ""}`;
}
/** L'heure des cas calculés, à montrer telle quelle. */
function standVon(b, heute) {
  if (!b) return null; const t = Number.isFinite(b.gelesen) ? berlinJetzt(b.gelesen) : null;
  return { gelesen: b.gelesen ?? null, frisch: b.frisch === true, rechnet: b.rechnet === true, text: t ? `Stand ${t.tag === heute ? "" : `${deTag(t.tag)}, `}${t.uhr}` : b.rechnet ? "Weitere Fälle werden geladen" : null };
}

/** L'événement « Schicht ohne Besetzung » ne porte que l'empreinte de sa Schicht ; un cas « personne » ou « place vide » connaît les siennes (rechnung.ids). Le jour seul ne suffit jamais. */
const LEERE_SCHICHT = new Set(["Niemand eingeteilt", "Stelle unbesetzt"]), AUSFALL = "ereignis:ausfall:schicht:";
const ausfaelleVon = (x) => new Set(LEERE_SCHICHT.has(x.sorte) ? L(x.rechnung && x.rechnung.ids).map((i) => schichtKetteAusSchluessel(i)).filter(Boolean).map((k) => AUSFALL + kurzHash(k)) : []);
/** Le même objet : un numéro commun (véhicule, personne, tâche, projet, chantier avec le même jour), jamais des mots qui se ressemblent. */
function gleich(e, x) {
  const id = e.ids[0].toLowerCase(), teile = id.split(":").slice(1);
  const nummern = [...L(x.objekte), x.objekt, x.personObjekt, x.personId, ...L(x.aufgaben).map((a) => a && a.id)].map((o) => s(o).toLowerCase()).filter(Boolean).flatMap((o) => [o, o.includes(":") ? o.slice(o.indexOf(":") + 1) : o]);
  if (teile.some((t) => nummern.includes(t) || nummern.includes(t.replace(/^person-/, "")))) return true;
  return !!e.wo && !!x.baustelle && e.wo.toLowerCase() === s(x.baustelle).toLowerCase() && (!e.tag || !isoTag(x.fristIso) || e.tag === isoTag(x.fristIso));
}

/** « 3 offene Punkte » : le mot d'un groupe. Un cas dit « Schichten » (à venir), un groupe compte des points ouverts : deux nombres, deux mots. */
export const einheitVon = (n) => (n === 1 ? "offener Punkt" : "offene Punkte");
/** Par sujet : le même compte que le Planspiel (PROFILE.dran.jeArt), le plus grand d'abord. Le geste ouvre la liste entière de ce sujet. */
function gruppenVon(offen, jede, profil, heute) {
  const g = new Map();
  offen.forEach((f, i) => { const w = wortZu(f), k = f.regel, ziel = zielVon({ regel: f.regel, ziel: f.ziel, ...(istRegisterLeer(f) ? { id: f.id } : null) }, profil, heute), e = g.get(k) || { thema: w.thema, anzahl: 0, geste: gesteFuer(k, ziel, w.geste), ziel, regel: k, rot: 0, ids: [], such: [], teile: [] }; e.anzahl += jede[i].anzahl; e.teile.push({ zustand: jede[i].zustand, n: jede[i].anzahl }); if (f.schwere === "rot") e.rot += 1; e.ids.push(s(f.id)); e.such = [...new Set([...e.such, ...suchVon(f.regel, f.id)])]; g.set(k, e); });
  for (const e of g.values()) { e.einheit = einheitVon(e.anzahl); const st = staendeText(e.teile); if (st) e.staende = st; delete e.teile; }
  return [...g.values()].sort((a, b) => b.anzahl - a.anzahl || a.thema.localeCompare(b.thema));
}

/** « 200 HELFER » est un code de l'app : une carte dit « Helfer ». Ce qui est vide reste vide. */
const ohneCode = (e) => { for (const k of ["was", "wo", "folge", "warum"]) if (e[k]) e[k] = kurzSatz(e[k]); if (e.lage) for (const k of ["wen", "warum", "folge", "versucht"]) if (e.lage[k]) e.lage[k] = kurzSatz(e.lage[k]); };

/** Les sept réponses que le Planspiel donne déjà avec le cas (`lage`, C2-INFO-FAELLE). Ce qu'il dit ne pas avoir (`fehlt`) reste vide ici : jamais une valeur. Pas de `lage` : null, la carte garde les siennes. */
function lageAus(l) {
  if (!l || typeof l !== "object") return null;
  const fehlt = new Set(L(l.fehlt).map((y) => y && y.frage)), nimm = (k, kopf) => (fehlt.has(k) ? "" : s(l[k]).replace(kopf || /^$/, ""));
  return { wen: nimm("wen"), seit: nimm("seit", /^seit /), bis: nimm("bis", /^bis /), warum: nimm("warum"), folge: nimm("folge"), quelle: nimm("quelle"), versucht: s(l.versucht), jetzt: l.dringend === 1 };
}
