// ============================================================
//  L3 · 30.09.2026 — LA CLÔTURE DOCUMENTAIRE D'UNE KALENDERWOCHE.
//  (Wortlaut 266 ; concept §7, dernier paragraphe.)
//
//  « La clôture documentaire d'une KW devient une décision traçable : toutes
//  les attentes confirmées sont couvertes par des versions acceptées, ou les
//  exceptions sont explicitement motivées. Une semaine close avec exceptions
//  le dit. Une pièce tardive, une réaffectation ou une correction ouvre une
//  demande de réexamen ; elle n'efface pas la décision de clôture précédente.
//  Cette clôture ne vaut ni autorisation de facturer ni clôture comptable. »
//
//  ============================================================
//  AUCUN AUTOMATISME. Cette porte ne se déclenche jamais toute seule : un
//  humain ferme, un humain rouvre, et les deux disent pourquoi. Le calcul de
//  ce qui reste ouvert vit dans la lecture pure (`postfach.js#deckung` et
//  `kwSchliessbar`) ; la porte ne le refait pas, elle le reçoit MESURÉ et
//  refuse quand il ne l'est pas — une semaine close sur une couverture non
//  mesurée serait la neuvième forme du faux vert.
//
//  ============================================================
//  POURQUOI UNE CLÉ NEUVE, ET LES TROIS OBLIGATIONS QUI VONT AVEC. Les
//  magasins existants ont été lus avant d'en ouvrir un : `state:dokumente`
//  porte des DOCUMENTS (une clôture n'en est pas un, elle n'a ni version ni
//  pièce), `state:abschluss` est le verrou du MOIS DE PAIE (celui qui gèle
//  l'argent, et cette clôture-ci ne gèle rien de tel), `state:ln` est le flux
//  classique par Schicht. Donc `state:ln_postfach`, et les trois obligations
//  sont tenues : la clé est nommée dans `lib/backup.js` (la sauvegarde la
//  prend), dans `modules/demo/global.js` (la sortie d'usine la vide : c'est
//  de la SAISIE, classe `betrieb`) et par la migration
//  `20260930120000_ln_postfach_abschluesse.sql`.
//
//  ============================================================
//  CET OBJET S'APPELLE `…Repository`, ET C'EST VOULU. Les seize portes de
//  `lib/dokument/ablage.js` sont hors du corpus du Gate Sweep parce que
//  `dokumentAblage` n'est pas un `…Repository` — L2 l'a constaté et l'a
//  écrit. Ce trou-là n'est pas élargi ici : les deux portes de la clôture
//  entrent dans le balayage et s'y font juger.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { queryClient } from "../../data/queryClient.js";
import { refus } from "../../lib/dokument/objekt.js";
import { profileMitAnsicht } from "../../lib/roles.js";
import { notificationsRepository } from "../notifications/repository.js";

export const LN_POSTFACH_KEY = "state:ln_postfach";
export const LN_POSTFACH_QK = ["ln", "postfach"];
/** 01.10.2026 · L3b — la lecture ENTIÈRE du magasin (`stand()`). Elle vit sous
 *  le préfixe de `LN_POSTFACH_QK` : chaque écriture qui invalide le Postfach
 *  la rafraîchit avec lui, sans liste de clés à tenir d'accord. */
export const LN_POSTFACH_STAND_QK = ["ln", "postfach", "stand"];
/** Le domaine du rangement, celui du Postfach où les documents vivent. La
 *  matrice n'est pas réécrite ici : c'est la même que `dokumentAblage`. */
export const LN_POSTFACH_BEREICH = "dateien";
/** La vue dont les porteurs apprennent la clôture. Écrite une fois. */
export const LN_ANSICHT = "ln";

/** `2026-KW39` — l'année ISO et la semaine ISO, dans cet ordre. Sans l'année
 *  ISO, la KW 1 de deux années voisines se rangerait sous la même clé. */
const KW_MUSTER = /^(\d{4})-KW(\d{2})$/;

const txt = (v) => String(v == null ? "" : v).trim();

const invalidate = () => {
  try { queryClient.invalidateQueries({ queryKey: LN_POSTFACH_QK }); } catch { /* hors React */ }
};

/** Trace best-effort : un journal muet ne fait jamais échouer la décision.
 *  Import DYNAMIQUE, comme chez `anfrageRepository` : ce sidecar est tiré par
 *  plusieurs écrans, on ne lui ajoute pas d'arête statique vers lib/. */
async function spure(e) {
  try {
    const { logEreignis, ohneWarten } = await import("../../lib/verlauf.js");
    const lauf = logEreignis({ domaene: "ln", ...e }); await ohneWarten(lauf);
  } catch (err) { console.warn("[ln-postfach] Verlauf", err); }
}

const melde = (n) => notificationsRepository.sende(n)
  .catch((e) => console.warn("[ln-postfach] notification", e));

/** La liste du magasin, toujours une LISTE. Un magasin jamais écrit rend une
 *  liste VIDE, et c'est la vérité : aucune semaine n'a été close. La lecture
 *  elle-même (`await sGet`) reste DANS chaque porte, avant son refus et avant
 *  son écriture : c'est là que se juge un second clic, et une lecture cachée
 *  dans une fonction voisine la rendrait invisible au balayage comme à
 *  quelqu'un qui relit la porte. */
const listeAus = (roh) => (roh && Array.isArray(roh.kwAbschluesse) ? roh.kwAbschluesse : []);
const rohAus = (roh) => (roh && typeof roh === "object" && !Array.isArray(roh) ? roh : {});

/** Les exceptions RETENUES : celles qui portent une Schicht ET un motif.
 *  Une exception sans motif n'en est pas une (concept §7). */
function ausnahmenPruefen(ausnahmen) {
  const liste = Array.isArray(ausnahmen) ? ausnahmen : [];
  const ohneGrund = liste.filter((a) => !a || !txt(a.sid) || !txt(a.grund));
  if (ohneGrund.length) return { refus: refus("ausnahme_ohne_grund", { anzahl: ohneGrund.length }) };
  return { ausnahmen: liste.map((a) => ({ sid: txt(a.sid), grund: txt(a.grund), von: txt(a.von) || null })) };
}

// ------------------------------------------------------------
//  01.10.2026 · L3b — LES TROIS JOURNAUX DU PALIER 3 (concept §7 et §8).
//
//  · `erwartungen` — la CONFIRMATION DU MANAGER d'une attente, et son
//    retrait. « La prestation réalisée ou la confirmation du manager établit
//    cette attente » : la prestation constatée vient de la Durchführung (sa
//    porte, pas celle-ci) ; la confirmation du manager s'écrit ICI, avec son
//    auteur, sa date et son motif. Un journal ajouté en fin : la dernière
//    décision par Schicht fait foi (`postfachRadar.js#letzteEntscheidungJeSid`).
//  · `ausnahmen` — les EXCEPTIONS motivées d'une attente confirmée. Le palier 2
//    les recevait en argument de `kwSchliessen`, et RIEN ne permettait d'en
//    poser une : une semaine ne pouvait se clore « avec exceptions » que sur
//    une liste vide. Elles ont désormais leur porte et leur retrait.
//  · `prioritaeten` — la priorité CHANGÉE À LA MAIN, avec son motif (§8 : « le
//    manager peut changer une priorité avec un motif ; aucun score opaque
//    n'est nécessaire »). Une carte par identifiant de tâche : le geste
//    suivant remplace le précédent.
//
//  La même clé `state:ln_postfach`, déjà nommée dans la sauvegarde, la sortie
//  d'usine et la migration du palier 2 : aucune clé neuve, donc aucune des
//  trois obligations d'une clé neuve à rouvrir.
// ------------------------------------------------------------
const erwartungenAus = (roh) => (roh && Array.isArray(roh.erwartungen) ? roh.erwartungen : []);
const ausnahmenAus = (roh) => (roh && Array.isArray(roh.ausnahmen) ? roh.ausnahmen : []);
const prioritaetenAus = (roh) => (roh && roh.prioritaeten && typeof roh.prioritaeten === "object"
  && !Array.isArray(roh.prioritaeten) ? roh.prioritaeten : {});

/** Les trois niveaux qu'un manager peut poser. Aucun score : un mot. */
export const PRIORITAETEN = Object.freeze(["hoch", "normal", "niedrig"]);

/** La dernière décision du manager sur une Schicht, lue dans le journal. */
function letzteErwartung(liste, sid) {
  const eigene = liste.filter((e) => e && e.sid === sid);
  return eigene.length ? eigene[eigene.length - 1] : null;
}

const _lnPostfachRepositoryRoh = {
  // ---------------- lecture ----------------
  /** Toutes les clôtures, la plus récente d'abord. */
  async list() {
    const liste = listeAus(await sGet(LN_POSTFACH_KEY, { kwAbschluesse: [] }));
    return liste.slice().sort((a, b) => String(b.am || "").localeCompare(String(a.am || "")));
  },

  /** 01.10.2026 · L3b — LE MAGASIN ENTIER, en quatre listes. Un magasin
   *  jamais écrit rend quatre listes VIDES : c'est la vérité, rien n'a été
   *  confirmé, excepté ni repriorisé. `null` n'arrive jamais d'ici ; c'est
   *  l'écran qui dit « pas encore lu » tant que la requête n'a pas répondu. */
  async stand() {
    const roh = await sGet(LN_POSTFACH_KEY, { kwAbschluesse: [] });
    return {
      kwAbschluesse: listeAus(roh).slice(),
      erwartungen: erwartungenAus(roh).slice(),
      ausnahmen: ausnahmenAus(roh).filter((a) => a && !a.zurueckgenommenAm),
      prioritaeten: { ...prioritaetenAus(roh) },
    };
  },

  /** La clôture d'UNE semaine, ou `null`. `null` veut dire « pas close »,
   *  et le magasin, lui, a bien été lu. */
  async fuerKw(kw) {
    const k = txt(kw);
    if (!KW_MUSTER.test(k)) return null;
    const liste = listeAus(await sGet(LN_POSTFACH_KEY, { kwAbschluesse: [] }));
    return liste.find((a) => a && a.kw === k && !a.wiedereroeffnetAm) || null;
  },

  // ---------------- écriture ----------------
  /**
   *  FERMER LA SEMAINE, DOCUMENTAIREMENT.
   *
   *  `offen` est le NOMBRE d'attentes confirmées qui restent découvertes, tel
   *  que `postfach.js#deckung` l'a mesuré ; `null` veut dire « pas mesuré »,
   *  et la porte refuse alors. `ausnahmen` sont les Schichten explicitement
   *  exceptées, chacune avec son motif.
   *
   *  @rueckweg kwOeffnen — une semaine close se rouvre, avec son motif.
   */
  async kwSchliessen({ kw, offen = null, ausnahmen = [], von = null, grund = "" } = {}) {
    const k = txt(kw);
    if (!KW_MUSTER.test(k)) return { refus: refus("keine_kalenderwoche", { kw: k || null }) };
    // 16.10.2026 (BUGS-947 S160-6) — LE NOMBRE DOIT ETRE UN NOMBRE.
    // `Number("")`, `Number(false)` et `Number([])` valent tous 0, et 0 est
    // entier : la garde passait, `Number(offen) > 0` etait faux, et la
    // semaine se fermait sur une mesure qui n'existait pas. « null = pas
    // mesure » ne protege que si tout le reste est un vrai nombre.
    if (typeof offen !== "number" || !Number.isInteger(offen)) {
      return { refus: refus("deckung_nicht_gemessen", { kw: k }) };
    }
    const gepruefte = ausnahmenPruefen(ausnahmen);
    if (gepruefte.refus) return gepruefte;
    if (Number(offen) > 0) {
      return { refus: refus("deckung_offen", { kw: k, offen: Number(offen) }) };
    }

    const gelesen = await sGet(LN_POSTFACH_KEY, { kwAbschluesse: [] });
    const roh = rohAus(gelesen);
    const liste = listeAus(gelesen);
    // DEUX CLICS NE FONT PAS DEUX CLÔTURES. La semaine déjà close le dit, avec
    // sa date et son auteur ; rien n'est réécrit, et la seconde pression ne
    // fabrique ni une ligne de journal ni une cloche de plus.
    const schon = liste.find((a) => a && a.kw === k && !a.wiedereroeffnetAm);
    if (schon) return { refus: refus("woche_schon_abgeschlossen", { kw: k, am: schon.am, von: schon.von }) };

    const jetzt = new Date().toISOString();
    const eintrag = {
      // Identifiant DÉTERMINISTE : la semaine et l'instant. La semaine seule
      // ne suffit pas, parce qu'une semaine rouverte se referme, et les deux
      // clôtures sont deux faits distincts que l'histoire garde.
      id: `kwa:${k}:${jetzt}`,
      kw: k, jahr: Number(KW_MUSTER.exec(k)[1]), woche: Number(KW_MUSTER.exec(k)[2]),
      am: jetzt, von: txt(von) || null, grund: txt(grund) || null,
      ausnahmen: gepruefte.ausnahmen,
      // UNE SEMAINE CLOSE AVEC EXCEPTIONS LE DIT.
      mitAusnahmen: gepruefte.ausnahmen.length > 0,
      wiedereroeffnetAm: null, wiedereroeffnetVon: null, wiedereroeffnetGrund: null,
    };
    await sSet(LN_POSTFACH_KEY, { ...roh, kwAbschluesse: [...liste, eintrag] });
    invalidate();
    await spure({
      aktion: "ln_kw_dokumentarisch_geschlossen", akteur: eintrag.von, ref: eintrag.id,
      vorher: "offen", nachher: eintrag.mitAusnahmen ? "geschlossen mit Ausnahmen" : "geschlossen",
      details: { kw: k, ausnahmen: gepruefte.ausnahmen.length, grund: eintrag.grund },
    });
    for (const drole of profileMitAnsicht(LN_ANSICHT)) {
      melde({
        an: "dispo:" + drole, typ: "ln_kw_geschlossen", prioritaet: "normal",
        // id déterministe par semaine ET par profil : une seconde clôture
        // remplace la cloche au lieu de l'empiler.
        id: `ln-kw-abschluss:${k}:${drole}`,
        titel: "Leistungsnachweise — Woche dokumentarisch abgeschlossen",
        text: eintrag.mitAusnahmen
          ? `${k}: abgeschlossen mit ${gepruefte.ausnahmen.length} genannten Ausnahme(n).`
          : `${k}: alle bestätigten Erwartungen sind gedeckt.`,
        ziel: { view: LN_ANSICHT },
      });
    }
    return { abschluss: eintrag };
  },

  /**
   *  ROUVRIR LA SEMAINE. « Une pièce tardive, une réaffectation ou une
   *  correction ouvre une demande de réexamen ; elle n'efface pas la décision
   *  de clôture précédente. » La clôture reste donc inscrite, et elle porte
   *  la date, l'auteur et le motif de sa réouverture.
   */
  async kwOeffnen({ kw, grund = "", von = null } = {}) {
    const k = txt(kw);
    if (!KW_MUSTER.test(k)) return { refus: refus("keine_kalenderwoche", { kw: k || null }) };
    if (!txt(grund)) return { refus: refus("ohne_genannten_mangel") };
    const gelesen = await sGet(LN_POSTFACH_KEY, { kwAbschluesse: [] });
    const roh = rohAus(gelesen);
    const liste = listeAus(gelesen);
    // Une semaine qui n'est PAS close ne se rouvre pas, et un second clic sur
    // la réouverture ne trouve plus rien à rouvrir : le refus le dit.
    const offen = liste.find((a) => a && a.kw === k && !a.wiedereroeffnetAm);
    // 17.10.2026 (BUGS-947 · train 4, D1) — le second clic se dit par l'ETAT
    // que le premier a pose : la semaine est deja rouverte, et le refus le
    // nomme au lieu de confondre « jamais close » et « deja rouverte ».
    const schonOffen = liste.find((a) => a && a.kw === k && a.wiedereroeffnetAm);
    if (!offen && schonOffen) return { refus: refus("woche_nicht_abgeschlossen", { kw: k }), schon: true };
    if (!offen) return { refus: refus("woche_nicht_abgeschlossen", { kw: k }) };
    const jetzt = new Date().toISOString();
    const neu = liste.map((a) => (a === offen
      ? { ...a, wiedereroeffnetAm: jetzt, wiedereroeffnetVon: txt(von) || null, wiedereroeffnetGrund: txt(grund) }
      : a));
    await sSet(LN_POSTFACH_KEY, { ...roh, kwAbschluesse: neu });
    invalidate();
    await spure({
      aktion: "ln_kw_wieder_geoeffnet", akteur: txt(von) || null, ref: offen.id,
      vorher: "geschlossen", nachher: "offen",
      details: { kw: k, grund: txt(grund), abschlussAm: offen.am },
    });
    for (const drole of profileMitAnsicht(LN_ANSICHT)) {
      melde({
        an: "dispo:" + drole, typ: "ln_kw_geoeffnet", prioritaet: "wichtig",
        id: `ln-kw-abschluss:${k}:${drole}`,
        titel: "Leistungsnachweise — Wochenabschluss wieder geöffnet",
        text: `${k}: ${txt(grund)}`,
        ziel: { view: LN_ANSICHT },
      });
    }
    return { abschluss: neu.find((a) => a.id === offen.id) };
  },

  // ---------------- 01.10.2026 · L3b : le radar (§7) ----------------
  /**
   *  CONFIRMER UNE ATTENTE. « La prestation réalisée ou la confirmation du
   *  manager établit cette attente ; une Schicht seulement planifiée reste
   *  « attente à confirmer ». » Le geste nomme la Schicht par son `sid` (F1),
   *  et il dit POURQUOI : une obligation de justificatif posée sans motif
   *  serait une obligation que personne ne saurait relire.
   *
   *  @rueckweg erwartungZuruecknehmen
   */
  async erwartungBestaetigen({ sid, datum = null, baustelleKey = null, von = null, grund = "" } = {}) {
    const s = txt(sid);
    if (!s) return { refus: refus("erwartung_ohne_schicht") };
    if (!txt(grund)) return { refus: refus("erwartung_ohne_grund", { sid: s }) };
    const gelesen = await sGet(LN_POSTFACH_KEY, { kwAbschluesse: [] });
    const roh = rohAus(gelesen);
    const liste = erwartungenAus(gelesen);
    // DEUX CLICS NE FONT PAS DEUX CONFIRMATIONS : la dernière décision sur
    // cette Schicht le dit déjà, et rien n'est réécrit.
    const zuletzt = letzteErwartung(liste, s);
    if (zuletzt && zuletzt.art === "bestaetigt") {
      return { refus: refus("erwartung_schon_bestaetigt", { sid: s, am: zuletzt.am, von: zuletzt.von }) };
    }
    const jetzt = new Date().toISOString();
    const eintrag = {
      id: `erw:${s}:${jetzt}`, sid: s, art: "bestaetigt",
      datum: txt(datum) || null, baustelleKey: txt(baustelleKey) || null,
      am: jetzt, von: txt(von) || null, grund: txt(grund),
    };
    await sSet(LN_POSTFACH_KEY, { ...roh, erwartungen: [...liste, eintrag] });
    invalidate();
    await spure({
      aktion: "ln_erwartung_bestaetigt", akteur: eintrag.von, ref: eintrag.id,
      vorher: "zu bestätigen", nachher: "bestätigt",
      details: { sid: s, datum: eintrag.datum, baustelleKey: eintrag.baustelleKey, grund: eintrag.grund },
    });
    for (const drole of profileMitAnsicht(LN_ANSICHT)) {
      melde({
        an: "dispo:" + drole, typ: "ln_erwartung_bestaetigt", prioritaet: "normal",
        // Une cloche par Schicht et par profil : une seconde confirmation,
        // après un retrait, remplace la première au lieu de l'empiler.
        id: `ln-erwartung:${s}:${drole}`,
        titel: "Leistungsnachweis erwartet",
        text: "Eine Leistung ist bestätigt: für sie wird ein Leistungsnachweis erwartet.",
        ziel: { view: LN_ANSICHT },
      });
    }
    return { erwartung: eintrag };
  },

  /**
   *  RETIRER LA CONFIRMATION. Elle ne s'efface pas : un retrait s'AJOUTE au
   *  journal, avec son motif, et la confirmation reste lisible derrière lui.
   *  Il ne défait JAMAIS un constat de la Durchführung — celui-là se corrige
   *  par sa propre porte.
   */
  async erwartungZuruecknehmen({ sid, von = null, grund = "" } = {}) {
    const s = txt(sid);
    if (!s) return { refus: refus("erwartung_ohne_schicht") };
    if (!String(grund || "").trim()) return { refus: refus("erwartung_ohne_grund", { sid: s }) };
    const gelesen = await sGet(LN_POSTFACH_KEY, { kwAbschluesse: [] });
    const roh = rohAus(gelesen);
    const liste = erwartungenAus(gelesen);
    const zuletzt = letzteErwartung(liste, s);
    if (!zuletzt || zuletzt.art !== "bestaetigt") {
      return { refus: refus("erwartung_nicht_bestaetigt", { sid: s }) };
    }
    const jetzt = new Date().toISOString();
    const eintrag = {
      id: `erw:${s}:${jetzt}`, sid: s, art: "zurueckgenommen",
      datum: zuletzt.datum || null, baustelleKey: zuletzt.baustelleKey || null,
      am: jetzt, von: txt(von) || null, grund: txt(grund),
    };
    await sSet(LN_POSTFACH_KEY, { ...roh, erwartungen: [...liste, eintrag] });
    invalidate();
    await spure({
      aktion: "ln_erwartung_zurueckgenommen", akteur: eintrag.von, ref: eintrag.id,
      // 18.10.2026 · train 4 — le motif vivait dans details, invisible à la
      // colonne Grund du Verlauf : il monte au premier étage.
      grund: eintrag.grund,
      vorher: "bestätigt", nachher: "zu bestätigen",
      details: { sid: s, grund: eintrag.grund, bestaetigtAm: zuletzt.am },
    });
    for (const drole of profileMitAnsicht(LN_ANSICHT)) {
      melde({
        an: "dispo:" + drole, typ: "ln_erwartung_zurueckgenommen", prioritaet: "normal",
        id: `ln-erwartung:${s}:${drole}`,
        titel: "Erwartung zurückgenommen",
        text: "Die Bestätigung einer Leistung wurde mit Grund zurückgenommen.",
        ziel: { view: LN_ANSICHT },
      });
    }
    return { erwartung: eintrag };
  },

  /**
   *  NOMMER UNE EXCEPTION. « Toutes les attentes confirmées sont couvertes
   *  par des versions acceptées, ou les exceptions sont explicitement
   *  motivées. » Une exception sans motif n'en est pas une (§7), et la même
   *  Schicht n'en porte qu'une à la fois.
   *
   *  @rueckweg ausnahmeZuruecknehmen
   */
  async ausnahmeSetzen({ sid, von = null, grund = "" } = {}) {
    const s = txt(sid);
    if (!s) return { refus: refus("erwartung_ohne_schicht") };
    if (!txt(grund)) return { refus: refus("ausnahme_ohne_grund", { anzahl: 1 }) };
    const gelesen = await sGet(LN_POSTFACH_KEY, { kwAbschluesse: [] });
    const roh = rohAus(gelesen);
    const liste = ausnahmenAus(gelesen);
    const schon = liste.find((a) => a && a.sid === s && !a.zurueckgenommenAm);
    if (schon) return { refus: refus("ausnahme_schon_gesetzt", { sid: s, am: schon.am, von: schon.von }) };
    const jetzt = new Date().toISOString();
    const eintrag = {
      id: `aus:${s}:${jetzt}`, sid: s, grund: txt(grund), von: txt(von) || null, am: jetzt,
      zurueckgenommenAm: null, zurueckgenommenVon: null, zurueckgenommenGrund: null,
    };
    await sSet(LN_POSTFACH_KEY, { ...roh, ausnahmen: [...liste, eintrag] });
    invalidate();
    await spure({
      aktion: "ln_ausnahme_gesetzt", akteur: eintrag.von, ref: eintrag.id,
      vorher: "offen", nachher: "Ausnahme",
      details: { sid: s, grund: eintrag.grund },
    });
    return { ausnahme: eintrag };
  },

  /** RETIRER UNE EXCEPTION, avec son motif. L'exception reste inscrite,
   *  marquée retirée : une semaine close sur elle garde sa trace. */
  async ausnahmeZuruecknehmen({ sid, von = null, grund = "" } = {}) {
    const s = txt(sid);
    if (!s) return { refus: refus("erwartung_ohne_schicht") };
    if (!String(grund || "").trim()) return { refus: refus("ausnahme_ohne_grund", { anzahl: 1 }) };
    const gelesen = await sGet(LN_POSTFACH_KEY, { kwAbschluesse: [] });
    const roh = rohAus(gelesen);
    const liste = ausnahmenAus(gelesen);
    const offen = liste.find((a) => a && a.sid === s && !a.zurueckgenommenAm);
    // 17.10.2026 (BUGS-947 · train 4, D1) — meme regle que kwOeffnen : le
    // second clic trouve l'exception deja retiree, et le refus nomme cet
    // etat-la au lieu de confondre « jamais posee » et « deja retiree ».
    const schonZurueck = liste.find((a) => a && a.sid === s && a.zurueckgenommenAm);
    if (!offen && schonZurueck) return { refus: refus("ausnahme_nicht_gesetzt", { sid: s }), schon: true };
    if (!offen) return { refus: refus("ausnahme_nicht_gesetzt", { sid: s }) };
    const jetzt = new Date().toISOString();
    const neu = liste.map((a) => (a === offen
      ? { ...a, zurueckgenommenAm: jetzt, zurueckgenommenVon: txt(von) || null, zurueckgenommenGrund: txt(grund) }
      : a));
    await sSet(LN_POSTFACH_KEY, { ...roh, ausnahmen: neu });
    invalidate();
    await spure({
      aktion: "ln_ausnahme_zurueckgenommen", akteur: txt(von) || null, ref: offen.id,
      // 18.10.2026 · train 4 — même montée du motif que sa sœur d'au-dessus.
      grund: txt(grund),
      vorher: "Ausnahme", nachher: "offen",
      details: { sid: s, grund: txt(grund), gesetztAm: offen.am },
    });
    return { ausnahme: neu.find((a) => a.id === offen.id) };
  },

  // ---------------- 01.10.2026 · L3b : la file (§8) ----------------
  /**
   *  CHANGER LA PRIORITÉ D'UNE TÂCHE, AVEC SON MOTIF. La tâche est nommée par
   *  l'identifiant de la file unique de décision (`<règle>:<clé>`) : c'est le
   *  MÊME objet que la file générale montre, et la priorité posée ici se lit
   *  des deux côtés. Le geste suivant remplace le précédent (une carte par
   *  tâche) ; « normal » rend la priorité calculée par les faits.
   */
  async prioritaetSetzen({ aufgabeId, stufe, von = null, grund = "" } = {}) {
    const id = txt(aufgabeId);
    if (!id) return { refus: refus("ohne_aufgabe") };
    if (!PRIORITAETEN.includes(txt(stufe))) return { refus: refus("prioritaet_unbekannt", { stufe: txt(stufe) || null }) };
    if (!txt(grund)) return { refus: refus("prioritaet_ohne_grund", { aufgabeId: id }) };
    const gelesen = await sGet(LN_POSTFACH_KEY, { kwAbschluesse: [] });
    const roh = rohAus(gelesen);
    const karte = prioritaetenAus(gelesen);
    const alt = Object.prototype.hasOwnProperty.call(karte, id) ? karte[id] : null;
    // Le même niveau posé deux fois n'écrit rien la seconde fois.
    if (alt && alt.stufe === txt(stufe)) {
      return { refus: refus("prioritaet_unveraendert", { aufgabeId: id, stufe: alt.stufe }) };
    }
    const jetzt = new Date().toISOString();
    const eintrag = { aufgabeId: id, stufe: txt(stufe), grund: txt(grund), von: txt(von) || null, am: jetzt };
    await sSet(LN_POSTFACH_KEY, { ...roh, prioritaeten: { ...karte, [id]: eintrag } });
    invalidate();
    await spure({
      aktion: "ln_prioritaet_gesetzt", akteur: eintrag.von, ref: id,
      vorher: alt ? alt.stufe : "aus den Fakten", nachher: eintrag.stufe,
      details: { aufgabeId: id, grund: eintrag.grund },
    });
    return { prioritaet: eintrag };
  },
};

/**
 *  LA GARDE EST DÉCLARÉE ICI, À L'EXPORT, ET PAS DANS CHAQUE PORTE.
 *
 *  `seriellesRepository` l'appelle AVANT chaque geste d'écriture de ce
 *  magasin, et un refus de droit LÈVE : c'est la forme de la maison pour un
 *  repository, celle que l'écran lit par `schreibFehlerText`. Le domaine est
 *  `dateien` — celui du rangement, le même que `dokumentAblage`, jamais une
 *  seconde matrice. Les deux lectures ne passent pas par la file et n'ont
 *  aucun droit à demander : elles ne touchent rien.
 */
export const lnPostfachRepository = seriellesRepository(
  LN_POSTFACH_KEY, _lnPostfachRepositoryRoh,
  { nurLesen: ["list", "fuerKw", "stand"], wache: torWache("dateien", { ohneWache: ["list", "fuerKw", "stand"] }) });
