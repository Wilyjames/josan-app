// ============================================================
//  SMART v2 · LOT B · 07.10.2026 — LA « LAGE » DE CHAQUE PROFIL.
//  (Concept version 2, §2.3 ; clause 384 réponse 1 : « Écran d'arrivée » ;
//   clauses 381, 385.)
//
//  « Un écran par profil, "Lage", en tête de son menu et écran d'arrivée. Il
//  montre, dans cet ordre : le Kompass ; les trois horizons de la Vorschau :
//  heute, Woche, Monat ; les sept dimensions nommées, chacune avec son compte
//  vivant et son lien ; le livre des ordres de Josan pour cette personne. »
//
//  CE FICHIER NE LIT AUCUNE SOURCE LUI-MÊME. Le Kompass lui remet la file
//  déjà jugée (droit, report, refus) ; les horizons se tirent des DATES que
//  chaque tâche porte déjà ; les sept comptes se tirent soit de la file, soit
//  de ce que l'hôte INJECTE (`quellen`). Une dimension dont aucune source
//  n'arrive ne vaut pas zéro : elle porte `zahl: null` et le MOT de ce qui
//  lui manque. C'est la règle « un compte non lu se dit "nicht gemessen" »
//  du §2.3, et c'est elle qui empêche la Lage de mentir le premier jour.
//
//  TROIS ÉTATS, COMME PARTOUT : monde absent → `gelesen: false` ; une
//  source présente et vide → zéro mesuré ; une source présente → compte.
// ============================================================
import { kompassFuerProfil } from "../kompass.js"; import { kompassFaelle, faelleZahl } from "../entscheidungZeilen.js";
import { DIMENSION, DIMENSIONEN, dimensionVonRegel, dimensionZiel, REGEL_DIMENSION } from "./dimensionen.js";
import { satzVon } from "./beifahrer.js";
import { STAND as AUFTRAG_STAND } from "../assistent/auftraege.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** Les quatre horizons de la Lage. « ohne » = la tâche ne porte ni jour ni
 *  échéance ; elle n'est pas « plus tard », elle est « sans date », et l'écran
 *  le dit. */
//  BUGS-947/S084-1 — « SANS DATE » SE DISAIT D'UNE TÂCHE QUI EN AVAIT UNE.
//  Au-delà du mois, `horizontVon` rendait `OHNE`, dont le mot est « Ohne
//  Datum » : une tâche datée du 1er décembre se présentait comme une tâche
//  sans date, et personne ne pouvait plus la ranger par son échéance. Ce n'est
//  pas le même fait : un horizon de plus le dit, et son mot est déjà traduit
//  dans la maison (« Später », celui du report du Kompass).
export const HORIZONT = Object.freeze({
  HEUTE: "heute", WOCHE: "woche", MONAT: "monat", SPAETER: "spaeter", OHNE: "ohne_frist",
});
export const HORIZONTE = Object.freeze([HORIZONT.HEUTE, HORIZONT.WOCHE, HORIZONT.MONAT,
  HORIZONT.SPAETER, HORIZONT.OHNE]);
export const HORIZONT_WORT = Object.freeze({
  [HORIZONT.HEUTE]: "Heute",
  [HORIZONT.WOCHE]: "Diese Woche",
  [HORIZONT.MONAT]: "Dieser Monat",
  [HORIZONT.SPAETER]: "Später",
  [HORIZONT.OHNE]: "Ohne Datum",
});

/** Pourquoi une dimension n'a pas de compte. Des clés, que l'écran traduit. */
export const OHNE_ZAHL = Object.freeze({
  KEINE_QUELLE: "Keine Quelle liest diese Dimension noch.",
  QUELLE_NICHT_GELESEN: "Die Quellen dieser Dimension wurden nicht gelesen.",
  SPEICHER_STUMM: "Der Speicher des Geräts hat nicht geantwortet.",
  FILE_NICHT_GELESEN: "Die Warteschlange wurde nicht gelesen.",
});

/** Le jour local (AAAA-MM-JJ) d'une date ISO ou d'un jour déjà écrit. */
function tagVon(v) {
  const s = txt(v);
  if (!s) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return null;
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Jours entre deux jours locaux (b − a), entiers. */
function tageZwischen(a, b) {
  const [ay, am, ad] = a.split("-").map(Number);
  const [by, bm, bd] = b.split("-").map(Number);
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86400000);
}

/**
 *  L'HORIZON D'UNE TÂCHE : son jour (`tag`) d'abord, son échéance (`frist`)
 *  sinon. Une date passée est « heute » : ce qui est en retard presse
 *  aujourd'hui, il ne se range pas dans un passé qu'on ne lirait plus.
 */
export function horizontVon(a, jetzt) {
  const heute = tagVon(jetzt);
  //  BUGS-947/S083-6 — UN TAG ILLISIBLE CACHAIT UNE FRIST VALABLE. `a.tag ||
  //  a.frist` choisit la CHAÎNE avant de la lire : un `tag` non vide que
  //  `tagVon` ne sait pas lire gagnait contre une échéance parfaitement
  //  lisible, et la tâche tombait « sans date ». On lit les deux, et c'est la
  //  première LISIBLE qui décide.
  const tag = tagVon(a && a.tag) || tagVon(a && a.frist);
  if (!heute || !tag) return HORIZONT.OHNE;
  const d = tageZwischen(heute, tag);
  if (d <= 0) return HORIZONT.HEUTE;
  //  BUGS-947/S083-7, S083-8 — DEUX ÉCRANS, DEUX FENÊTRES. Ici la semaine
  //  allait jusqu'à aujourd'hui+7 et le mois jusqu'à aujourd'hui+31 ; la Lage
  //  du Mitarbeiter (`lageMitarbeiter.js`, LAGE_HORIZONTE) les ferme à
  //  `heute + tage - 1`, soit +6 et +29, comme la Vorschau des échéances. Une
  //  tâche sur le bord changeait donc d'horizon selon l'écran ouvert, sur les
  //  mêmes données. Sept jours veut dire AUJOURD'HUI ET LES SIX SUIVANTS ;
  //  trente, aujourd'hui et les vingt-neuf suivants.
  if (d <= 6) return HORIZONT.WOCHE;
  if (d <= 29) return HORIZONT.MONAT;
  //  S084-1 : datée, mais plus loin que le mois. Elle a une date, et on le dit.
  return HORIZONT.SPAETER;
}

/** Les règles de la file qui portent une dimension donnée. */
const regelnDer = (dim) => Object.entries(REGEL_DIMENSION).filter(([, d]) => d === dim).map(([r]) => r);

/** Le compte d'une dimension lue DANS LA FILE : combien de tâches la portent,
 *  ou `null` si toutes ses règles sont « nicht gemessen ». */
function zahlAusFile(dim, k) {
  const regeln = new Set(regelnDer(dim));
  const stummRegeln = new Set((k.stumm || []).map((s) => txt(s.regel)));
  const gelesen = [...regeln].some((r) => !stummRegeln.has(r));
  if (!gelesen) return { zahl: null, grund: OHNE_ZAHL.QUELLE_NICHT_GELESEN };
  return { zahl: faelleZahl(k.aufgaben.filter((a) => dimensionVonRegel(a.regel).id === dim)), grund: null };
}

/** Le compte d'une source injectée par l'hôte : liste → longueur, `null` →
 *  stockage muet, `undefined` → aucune source. */
function zahlAusQuelle(v, { leer = null } = {}) {
  if (v === undefined) return { zahl: null, grund: OHNE_ZAHL.KEINE_QUELLE };
  if (v === null) return { zahl: null, grund: leer || OHNE_ZAHL.SPEICHER_STUMM };
  if (Array.isArray(v)) return { zahl: v.length, grund: null };
  //  BUGS-947/S083-5 — `Number.isFinite(+v)` CONVERTIT D'ABORD. La chaîne
  //  vide, `true` et `false` passaient donc pour des comptes (0, 1 et 0) :
  //  une source abîmée annonçait « 0 tâche », c'est-à-dire « rien à faire »,
  //  là où elle ne disait rien du tout. Un compte est un NOMBRE.
  if (typeof v === "number" && Number.isFinite(v)) return { zahl: v, grund: null };
  return { zahl: null, grund: OHNE_ZAHL.KEINE_QUELLE };
}

/**
 *  LA LAGE D'UN PROFIL.
 *  @param {string} profil
 *  @param {object} welt      le monde de la file (celui de la coque)
 *  @param {object} opt       { jetzt, aufschuebe, erlaubt, quellen }
 *    quellen : { auftraege (liste de l'appareil ou null), ketten, varianten,
 *                lektionen } — chacune absente = « keine Quelle ».
 */
export function lageFuer(profil, welt, opt = {}) {
  const o = opt && typeof opt === "object" ? opt : {};
  const jetzt = txt(o.jetzt) || new Date().toISOString();
  const q = o.quellen && typeof o.quellen === "object" ? o.quellen : {};
  const erlaubt = Array.isArray(o.erlaubt) ? o.erlaubt : [];
  const k = kompassFuerProfil(txt(profil), weltMitKetten(welt, q), { jetzt, aufschuebe: o.aufschuebe });   // SMART CH7 : AUS = `welt` lui-même

  //  S084-1 : les seaux viennent de la LISTE des horizons, pour qu'un horizon
  //  ajouté ne laisse pas `horizonte[...]` à `undefined` et ne fasse pas
  //  tomber la boucle d'en dessous.
  const horizonte = Object.fromEntries(HORIZONTE.map((h) => [h, []]));
  if (k.gelesen) {
    for (const a of k.aufgaben) horizonte[horizontVon(a, jetzt)].push(satzVon(a));
  }

  const auftraegeListe = q.auftraege;
  const auftraegeOffen = Array.isArray(auftraegeListe)
    ? auftraegeListe.filter((x) => x && txt(x.stand) === AUFTRAG_STAND.OFFEN) : null;

  const zahlFuer = (dim) => {
    switch (dim) {
      case DIMENSION.KOMPASS:
        return k.gelesen ? { zahl: kompassFaelle(k), grund: null } : { zahl: null, grund: OHNE_ZAHL.FILE_NICHT_GELESEN };
      case DIMENSION.VORSCHAU:
      case DIMENSION.RADAR:
      case DIMENSION.KETTE: {
        // La Kette a une source propre (les chaînes qui courent) ; à défaut,
        // ce que la file en sait (la règle produite par la chaîne).
        if (dim === DIMENSION.KETTE && q.ketten !== undefined) return zahlAusQuelle(q.ketten);
        return k.gelesen ? zahlAusFile(dim, k) : { zahl: null, grund: OHNE_ZAHL.FILE_NICHT_GELESEN };
      }
      case DIMENSION.ASSISTENT:
        if (auftraegeListe === undefined) return { zahl: null, grund: OHNE_ZAHL.KEINE_QUELLE };
        if (auftraegeListe === null) return { zahl: null, grund: OHNE_ZAHL.SPEICHER_STUMM };
        return { zahl: auftraegeOffen.length, grund: null };
      case DIMENSION.ZWILLING: return zahlAusQuelle(q.varianten);
      case DIMENSION.ERFAHRUNG: return zahlAusQuelle(q.lektionen);
      default: return { zahl: null, grund: OHNE_ZAHL.KEINE_QUELLE };
    }
  };

  const dimensionen = DIMENSIONEN.map((d) => ({
    id: d.id, wort: d.wort, ic: d.ic, satz: d.satz,
    ...zahlFuer(d.id),
    ziel: d.id === DIMENSION.KOMPASS ? null : dimensionZiel(d.id, erlaubt),
  }));

  return lageMitSmart(txt(profil), welt, q, jetzt, {   // SMART CH7/CH8 (12.11.) : les vues à interrupteur, en fin de fichier
    gelesen: !!k.gelesen,
    kompass: k,
    horizonte,
    horizontZahlen: Object.fromEntries(HORIZONTE.map((h) => [h, k.gelesen ? faelleZahl(k.aufgaben.filter((a) => horizontVon(a, jetzt) === h)) : 0])),   // 24.12. : des cas, comme « Bei dir » ; avant, des tâches (296 à côté de 357)
    dimensionen,
    auftraege: {
      gelesen: Array.isArray(auftraegeListe),
      liste: Array.isArray(auftraegeListe) ? auftraegeListe : [],
      offen: auftraegeOffen ? auftraegeOffen.length : null,
    },
  });
}

// ============================================================
//  Wortlaut 455, lot C (08.10.2026) — LES DEUX SOURCES QUE LA LAGE N'AVAIT
//  PAS : les chaînes et les variantes (concept V2 §2.3, « Zwilling : 2
//  Varianten offen », « Ketten : 1 läuft »).
//
//  La coque ne passait que les ordres et les leçons : Kette se lisait dans la
//  file, et Zwilling disait « Keine Quelle » à chaque profil. Les deux
//  magasins existent et ont leurs écrans (les chaînes : `kettenRepository.liste`,
//  les variantes : la liste `varianten` de chaque projet). Cette fonction les
//  RANGE, sous les trois états de la maison :
//   · `undefined` (la coque ne les a pas demandés) reste `undefined` ;
//   · `null` (le magasin s'est tu) reste `null` ;
//   · une liste devient la liste de ce qui est OUVERT : une chaîne ni
//     terminée ni interrompue, une variante enregistrée et pas encore
//     tranchée (`erfasst`).
// ============================================================
const KETTE_ZU = new Set(["erledigt", "abgebrochen"]);

export function lageQuellenAus({ ketten = undefined, projekte = undefined } = {}) {
  const offeneKetten = Array.isArray(ketten)
    ? ketten.filter((k) => k && (!KETTE_ZU.has(txt(k.stand)) || k.nochOffen === true))
    : ketten;
  const offeneVarianten = Array.isArray(projekte)
    ? projekte.flatMap((p) => (p && Array.isArray(p.varianten) ? p.varianten : [])
      .filter((v) => v && txt(v.status) === "erfasst")
      .map((v) => ({ ...v, projektId: p.id || null })))
    : projekte;
  return { ketten: offeneKetten, varianten: offeneVarianten };
}

// ============================================================
//  SMART CH7 · 12.11.2026 — LES ÉTAPES DES KETTEN DANS LE KOMPASS ET LA VUE
//  « KETTEN » DE LA LAGE (docs/PLAN-SMART-1112.md CH7), derrière
//  read_from["smart.kette_kompass"] = "an". Code neuf EN FIN de fichier (les
//  lignes au-dessus sont citées par numéro) ; les imports sont hissés.
// ============================================================
import { kettenSchritteGewiss, kettenLage } from "../ketten/ketteKompass.js";
import { KETTE_KOMPASS_SCHALTER, smartSchalterAn } from "../entscheidungen.js";

function schalterAnLage(name) {
  return smartSchalterAn(name);
}

/** EIN et chaînes lues (ou muettes) : la source des étapes en attente entre
 *  dans le monde du Kompass. Sinon : `welt` lui-même, au bit près. */
function ketteKompassAktiv(welt, q) {
  return schalterAnLage(KETTE_KOMPASS_SCHALTER) && q && q.ketten !== undefined
    && welt != null && typeof welt === "object";
}
function weltMitKetten(welt, q) {
  return ketteKompassAktiv(welt, q) ? { ...welt, ketteSchritteWartend: kettenSchritteGewiss(q.ketten) } : welt;
}

/** La Lage, plus les vues à interrupteur — rien de plus quand tout est AUS. */
function lageMitSmart(profil, welt, q, jetzt, basis) {
  return {
    ...basis,
    // S3-PROFILE (23.12, clé josan:zwilling_eins_1223) : le monde déjà jugé, pour « Dein Tag » ; AUS : absent.
    ...(zwillingEinsAn() ? { profilWelt: { welt, ketten: q.ketten, varianten: q.varianten, lektionen: q.lektionen } } : null),
    ...(ketteKompassAktiv(welt, q) ? { ketten: kettenLage(profil, q.ketten) } : null),
    // SMART CH8 : les propositions de chaîne des échéances, pour CE profil —
    // absentes quand l'interrupteur est AUS ; `null` = aucune source lue.
    ...(schalterAnLage(VORSCHAU_KETTE_SCHALTER) && welt != null && typeof welt === "object"
      ? { fristKetten: erneuerungVorschlaegeFuer(profil, fristKettenMerken(erneuerungVorschlaege(welt, { jetzt })),
        { darfOeffnen: darfSchreiben("kette", profil, schreibRechteAktuell()) }) } : null),
    // Z1 · correctif 13.12 (clé zwilling:profil_regelkreis_1213) : ce que mesurent les objectifs du profil, lu sur la file
    // entière (un compte, jamais un texte) — absent quand la clé est AUS.
    // Q4 (13.12) : aussi quand seuls les objectifs complets du ch. 11 sont allumés (zwilling:leitstand_voll_1213).
    ...((regelkreisAn() || leitstandAn()) && welt != null && typeof welt === "object"
      ? { regelkreisLesen: regelkreisLesen(profil, regelnDesProfils(profil), weltMitKetten(welt, q)) } : null),
  };
}

// SMART CH8 · 12.11.2026 — une échéance propose sa chaîne (read_from["smart.vorschau_kette"]).
import { erneuerungVorschlaege, erneuerungVorschlaegeFuer, VORSCHAU_KETTE_SCHALTER } from "../ketten/erneuerung.js"; import { fristKettenMerken } from "../ketten/fristKettenJetzt.js";
import { darfSchreiben, schreibRechteAktuell } from "../roles.js"; import { zwillingEinsAn } from "../../modules/planspielFassung/josan/schalter.js";
// Z1 · correctif 13.12 : la mesure des objectifs de profil sur la file entière (clé zwilling:profil_regelkreis_1213).
import { regelkreisLesen } from "../entscheidungen.js";
import { regelkreisAn, regelnDesProfils } from "../../modules/zwillingRegler/etape4/profilRegelkreis.js";
import { leitstandAn } from "../../modules/zwillingRegler/leitstand/schalter.js";
