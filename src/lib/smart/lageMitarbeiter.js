// ============================================================
//  SMART v2 · LOT B · 07.10.2026 — LA LAGE DU MITARBEITER.
//  (Concept version 2, §2.3 dernier alinéa et §5 ligne 1 ; clause 385.)
//
//  LE CONCEPT : « Le Mitarbeiter a sa Lage dans l'onglet Heute, qui existe
//  déjà : la Sakra-Mappe en est la moitié, les trois horizons et les sept
//  comptes en sont l'autre moitié. » La moitié Mappe existait ; l'autre non.
//  Le Kompass de la Sakra (`mappeKopf`, `KOMPASS_SAKRA_REGELN`) ne se lisait
//  que Schicht par Schicht, jamais sur un horizon : la personne ne savait pas
//  ce qui l'attend cette semaine ni ce mois.
//
//  CE QUI EST CALCULÉ, ET D'OÙ, SANS UN SEUL CHIFFRE INVENTÉ :
//   · les SCHICHTEN de la personne : `nextShifts`, la règle de l'onglet
//     « Planning » (ses Schichten planifiées, confirmées ou non) ;
//   · le KOMPASS : `mappeKopf` sur chacune de ces Schichten, les points
//     dédoublonnés par identifiant (un fait qui court sur trois jours est UN
//     fait) ; la liste fermée des règles de la Sakra fait la loi ;
//   · la VORSCHAU : SES pièces seulement (`dossiersFuerPerson` sur la
//     Vorschau des échéances), qui expirent avant la fin de l'horizon ;
//   · l'ASSISTENT : ses Aufträge sur l'appareil (`auftraegeLage`), ouverts.
//   Les quatre autres dimensions n'ont AUCUNE source pour un Mitarbeiter : la
//   Lage le dit (« nicht gemessen », avec la raison) au lieu d'écrire zéro.
//
//  TROIS ÉTATS, et ils ne se confondent jamais :
//   · `nicht_gelesen` : le plan n'a pas été lu — on ne sait rien ;
//   · `leer`          : lu, et rien sur cet horizon (ni Schicht, ni point, ni
//                       pièce) — c'est un fait mesuré ;
//   · `offen`         : lu, et quelque chose y est.
//  Chaque source a en plus son propre « pas lu » : une file non lue ne fait
//  pas un Kompass vide.
//
//  LES IDENTIFIANTS DES DIMENSIONS sont ceux de `lib/smart/dimensionen.js`
//  (`DIMENSION`) ; ce fichier n'importe pas la table : l'écran la reçoit de
//  son hôte, et les mots, signes et phrases viennent d'une seule source.
// ============================================================
import { planGanzUngelesen, planTagUngelesen } from "../planUngelesen.js"; import { nextShifts, bestaetigungsTorLesen } from "../woche.js"; import { naechsteSchichtenVon } from "../homonymRestMaId.js";   // M8 nuit 21.11 · n°139 (clé ma:homonym_rest_maid_1121, AUS)
import { wochenStatus } from "../../modules/bestaetigung/logic.js"; import { lesbarAn } from "../lesbarErledigt1215.js";
import { mappeKopf } from "../kompass.js";
import { alsBerlin, isoDay, dayDate } from "../dates.js";
import { auftraegeLage } from "../assistent/auftraege.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** Les trois états de la Lage et de chaque horizon. */
export const LAGE_STAND = Object.freeze({
  NICHT_GELESEN: "nicht_gelesen",
  LEER: "leer",
  OFFEN: "offen",
});

/** Les trois horizons : aujourd'hui, les sept jours qui viennent, les trente
 *  qui viennent. Trente est l'horizon de la Vorschau des échéances
 *  (`VORSCHAU_HORIZONT_STANDARD`), pour que « Monat » dise la même chose ici
 *  et dans la Vorschau. Les mots sont des clés de traduction. */
export const LAGE_HORIZONTE = Object.freeze([
  Object.freeze({ id: "heute", tage: 1, wort: "Heute" }),
  Object.freeze({ id: "woche", tage: 7, wort: "Nächste 7 Tage" }),
  Object.freeze({ id: "monat", tage: 30, wort: "Nächste 30 Tage" }),
]);

/** Les sept identifiants, dans l'ordre du concept (§3), mêmes clés que
 *  `DIMENSION` de `lib/smart/dimensionen.js`. */
export const LAGE_DIMENSIONEN = Object.freeze([
  "zwilling", "vorschau", "assistent", "erfahrung", "kompass", "kette", "radar",
]);

/** Pourquoi une dimension n'a pas de compte pour un Mitarbeiter. */
export const OHNE_QUELLE = "Für Mitarbeiter gibt es dafür noch keine Quelle.";
export const NICHT_GELESEN_TEXT = "Die Quelle wurde nicht gelesen.";

/** Le jour ISO décalé de `n` jours, à midi (aucun saut d'heure ne le
 *  déplace d'un jour). */
function plusTage(iso, n) {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + n);
  return isoDay(d);
}

/** Début, fin (ISO) et état de confirmation d'une Schicht de `nextShifts`. */
function schichtZeiten(e) {
  const m = /^(\d{1,2})[:.](\d{2})\s*[-–]\s*(\d{1,2})[:.](\d{2})/.exec(txt(e.uhrzeit));
  const von = m ? `${m[1].padStart(2, "0")}:${m[2]}` : null;
  const bis = m ? `${m[3].padStart(2, "0")}:${m[4]}` : null;
  const start = e.start instanceof Date && !isNaN(e.start) ? e.start : null;
  let ende = null;
  if (start && bis) { ende = new Date(start); ende.setHours(Number(m[3]), Number(m[4]), 0, 0); if (ende <= start) ende.setDate(ende.getDate() + 1); ende = alsBerlin(ende); }
  return { von, bis, start: start ? alsBerlin(start).toISOString() : null, ende: ende ? ende.toISOString() : null, unbestaetigt: !!e.unbestaetigt };
}

/** Le jour ISO d'une Schicht. */
const schichtTag = (e) => isoDay(dayDate(e.monday, e.tag));

/**
 *  LA LAGE.
 *  @param data      le monde de l'app ({ weeks, … }) ; sans `weeks`, rien n'est lu
 *  @param person    { name, maId }
 *  @param jetzt     l'instant (Date)
 *  @param welt      le monde de la file unique (`null` = pas lu)
 *  @param vorschau  la sortie d'`ablaufVorschau` (`null` = pas lue)
 *  @param auftraege la liste des Aufträge de l'appareil (`null` = pas lue)
 *  @param dossiers  les pièces de la personne, déjà filtrées (facultatif ;
 *                   sinon lues dans `vorschau` par son nom et son id)
 */
// 08.11.2026 · MA-DESIGN (A 07:59Z) — « Schichten bestätigen · 5 offen · eine davon geändert » (heute-*.png) : les
// Schichten dont la confirmation ne vaut plus (statut « geaendert », le même que Plan affiche). Lu du client seulement :
// la porte de confirmation déjà chargée (conf / conf2, bestaetigungsTorLesen) et wochenStatus — aucun appel serveur.
// Porte non chargée → 0 (rien d'inventé).
export function geaenderteSchichten(data, schichten, tor = bestaetigungsTorLesen()) {
  if (!tor || !data || !Array.isArray(data.weeks)) return 0;
  const karten = new Map();
  let n = 0;
  for (const e of schichten || []) {
    if (!e || e.wi == null) continue;
    if (!karten.has(e.wi)) karten.set(e.wi, wochenStatus(data.weeks[e.wi], tor.conf || null, tor.conf2 || null));
    const st = karten.get(e.wi).get(e.id);
    if (st && st.st === "geaendert") n += 1;
  }
  return n;
}

/** MA-1 (23.12) : les Schichten qu'il a REFUSÉES (statut « abgelehnt », le même que le Plan) — elles n'attendent plus sa
 *  réponse. Porte non chargée → aucune (le compte d'avant). */
export function abgelehnteSchichten(data, schichten, tor = bestaetigungsTorLesen()) {
  const aus = new Set(), karten = new Map();
  if (!tor || !data || !Array.isArray(data.weeks)) return aus;
  for (const e of schichten || []) {
    if (!e || e.wi == null) continue;
    if (!karten.has(e.wi)) karten.set(e.wi, wochenStatus(data.weeks[e.wi], tor.conf || null, tor.conf2 || null));
    const st = karten.get(e.wi).get(e.id);
    if (st && st.st === "abgelehnt") aus.add(e);
  }
  return aus;
}

export function lageMitarbeiter({
  data = null, person = null, jetzt = null, welt = null,
  vorschau = null, auftraege = null, dossiers = undefined, zaehlt = null,   /* AUDIT2-1113 A2-ma-16 : (e) → bool, ce que le Plan laisse confirmer ; absent = comportement d'avant */
} = {}) {
  const name = txt(person && person.name);
  const maId = txt(person && person.maId);
  const now = jetzt instanceof Date && !isNaN(jetzt) ? jetzt : new Date();
  const heute = isoDay(now);

  // LES PIÈCES : celles de la personne, ou « pas lues ».
  const meine = dossiers !== undefined
    ? (Array.isArray(dossiers) ? dossiers : null)
    : meineDossiers(vorschau, { name, maId }), offeneQuellen = (vorschau && vorschau.stand && vorschau.stand.fehlendeQuellen) || [], dokumenteGelesen = !offeneQuellen.includes("maDokumente");   // 24.12 : une pièce de `qualis` seule ne dit pas encore si une Sperre la suit

  // L'ASSISTENT : les Aufträge ouverts de l'appareil, ou « pas lus ».
  const auftragLage = auftraegeLage(auftraege, { jetzt: now.toISOString() });

  const planGelesen = !!(data && Array.isArray(data.weeks)) && !!name && !planGanzUngelesen(data.weeks) && !planTagUngelesen(data.weeks, now);   // MA-1 24.12 : plan pas lu → « nicht gelesen », jamais « nichts offen »
  const schichten = planGelesen ? naechsteSchichtenVon(data, name, maId, now) : [];   // n°139 : AUS = nextShifts(data, name, now) tel quel

  const abgelehnt = abgelehnteSchichten(data, schichten), wartet = (e) => e.unbestaetigt && !abgelehnt.has(e);   // MA-1

  const horizonte = LAGE_HORIZONTE.map((h) => {
    const bis = plusTage(heute, h.tage - 1);
    //  BUGS-947/S084-2 — LE PLAN NON LU N'EFFACE PAS LES PIÈCES LUES. Cette
    //  branche annonçait `gelesen: meine !== null` avec une liste VIDE : la
    //  dimension « vorschau » se disait donc mesurée à zéro alors que la
    //  personne avait des pièces périmées sous les yeux ailleurs dans l'app.
    //  Les pièces ne dépendent pas du plan ; on les compte comme partout.
    if (!planGelesen) return { id: h.id, wort: h.wort, von: heute, bis, stand: LAGE_STAND.NICHT_GELESEN,
      schichten: 0, unbestaetigt: 0, geaendert: 0, offen: 0, kompass: { gelesen: false, punkte: [] }, nachweise: { ...nachweiseBis(meine, bis), dokumenteGelesen } };
    const drin = schichten.filter((e) => { const t = schichtTag(e); return t >= heute && t <= bis; });
    const kompass = kompassFuer(welt, drin, name);
    const nachweise = { ...nachweiseBis(meine, bis), dokumenteGelesen };
    const etwas = drin.length || kompass.punkte.length || nachweise.liste.length;
    // R34 · B4 (test d'écran 03.11) — « 1 Schicht · 0 offen » pour une
    // Schicht que personne n'avait confirmée : le compteur « offen » ne lisait
    // que le Kompass. Une Schicht non confirmée (la porte de `weekEinsaetze`
    // la marque `unbestaetigt`) est ce que le Mitarbeiter a de plus ouvert.
    const unbestaetigt = drin.filter(wartet).length;
    return {
      id: h.id, wort: h.wort, von: heute, bis,
      stand: etwas ? LAGE_STAND.OFFEN : lesbarAn() && !(kompass.gelesen && nachweise.gelesen) ? LAGE_STAND.NICHT_GELESEN : LAGE_STAND.LEER,
      schichten: drin.length, unbestaetigt,
      geaendert: geaenderteSchichten(data, drin),
      offen: kompass.punkte.length + unbestaetigt,
      kompass,
      nachweise,
    };
  });

  const monat = horizonte[horizonte.length - 1];
  const dimensionen = LAGE_DIMENSIONEN.map((id) => {
    if (id === "kompass") {
      return monat.kompass.gelesen
        ? { id, gemessen: true, anzahl: monat.kompass.punkte.length, horizont: "monat" }
        : { id, gemessen: false, grund: NICHT_GELESEN_TEXT };
    }
    if (id === "vorschau") {
      return monat.nachweise.gelesen
        ? { id, gemessen: true, anzahl: monat.nachweise.liste.length, horizont: "monat" }
        : { id, gemessen: false, grund: NICHT_GELESEN_TEXT };
    }
    if (id === "assistent") {
      return auftragLage
        ? { id, gemessen: true, anzahl: auftragLage.offen.length, wartetSeitGestern: auftragLage.wartetSeitGestern.length }
        : { id, gemessen: false, grund: NICHT_GELESEN_TEXT };
    }
    return { id, gemessen: false, grund: OHNE_QUELLE };
  });

  return {
    stand: planGelesen
      ? (horizonte.some((h) => h.stand === LAGE_STAND.OFFEN) ? LAGE_STAND.OFFEN : lesbarAn() && horizonte.some((h) => h.stand === LAGE_STAND.NICHT_GELESEN) ? LAGE_STAND.NICHT_GELESEN : LAGE_STAND.LEER)
      : LAGE_STAND.NICHT_GELESEN,
    heute, horizonte, dimensionen,
    // 08.11 MA-DESIGN-2c (A, DÉCIDÉ (c)) — « Schichten bestätigen » de Heute compte TOUT ce qui attend la réponse du
    // MA : les Schichten non confirmées de toutes les semaines publiées à venir (semaine en cours + suivantes), pas
    // seulement les 7 jours. Les horizons ne changent pas (le bandeau du Plan compte la semaine affichée). Sans plan : null.
    bestaetigen: planGelesen
      ? { unbestaetigt: schichten.filter((e) => schichtTag(e) >= heute && wartet(e) && (typeof zaehlt !== "function" || zaehlt(e))).length,
        geaendert: geaenderteSchichten(data, schichten.filter((e) => schichtTag(e) >= heute)) }
      : null,
    // r363.8 · DIE STARTSEITE, WARM : die nächste Schicht, die `nextShifts`
    // oben schon gelesen hat (die erste ab heute), für die Begrüßung. Nichts
    // Neues gelesen ; ohne Plan `null` (die Seite sagt dann nichts).
    naechste: (() => {
      const e = planGelesen ? schichten.find((x) => schichtTag(x) >= heute || (schichtZeiten(x).ende && new Date(schichtZeiten(x).ende) > now)) : null;   // P001-2 : la Schicht de nuit d'hier qui court encore reste « la » Schicht jusqu'à sa fin
      return e ? { baustelle: txt(e.baustelle) || null, tag: schichtTag(e), uhrzeit: txt(e.uhrzeit) || null, ...schichtZeiten(e), unbestaetigt: !!wartet(e) } : null;
    })(),
    // 03.11.2026 (design/lage-real) : seine Schichten der nächsten sieben Tage,
    // knapp — für « Deine Woche » auf dem Empfang. Nicht gelesen ⇒ null.
    schichten: planGelesen
      ? schichten.filter((e) => { const t = schichtTag(e); return t >= heute && t <= plusTage(heute, 6); })
        .map((e) => ({ tag: schichtTag(e), baustelle: txt(e.baustelle) || null, ...schichtZeiten(e), unbestaetigt: !!wartet(e) }))   // Z3 24.12 : qui a refusé a répondu ; Josan disait encore « Deine Zusage fehlt »
      : null,
  };
}

/** Les pièces de la personne dans la Vorschau, ou `null` si pas lue. */
function meineDossiers(vorschau, { name, maId }) {
  const v = vorschau && typeof vorschau === "object" ? vorschau : null;
  if (!v || !Array.isArray(v.dossiers)) return null;
  const nk = name.toLowerCase();
  return v.dossiers.filter((d) => d && d.person
    && ((maId && txt(d.person.maId) === maId) || (nk && txt(d.person.name).toLowerCase() === nk)));
}

/** Le Kompass sur un ensemble de Schichten : l'union des points de
 *  `mappeKopf`, sans doublon. La file non lue rend `gelesen: false`. */
function kompassFuer(welt, schichten, name) {
  const punkte = new Map();
  let gelesen = null;
  for (const e of schichten) {
    const k = mappeKopf(welt, {
      schicht: { sid: txt(e.sid), baustelle: txt(e.baustelle), tag: schichtTag(e) },
      person: name,
    });
    if (!k.gelesen) { gelesen = false; break; }
    gelesen = true;
    for (const p of k.punkte) if (!punkte.has(p.id)) punkte.set(p.id, p);
  }
  // Sans Schicht sur l'horizon, la file dit tout de même si elle a été lue :
  // « aucun point » n'est un fait que si elle l'a été.
  if (gelesen === null) gelesen = mappeKopf(welt, { schicht: null, person: name }).gelesen;
  return { gelesen, punkte: gelesen ? [...punkte.values()] : [] };
}

/** MA-1 (23.12) : le même Nachweis tenu deux fois (la Qualifikation ET la pièce de la Verwaltung : même nom, même date) compte une fois ;
 *  avant : « 2 Nachweise erneuern » pour un seul SiPo-Schein. Sans nom ou sans date, rien n'est rapproché. */
export function jeStueckEinmal(liste) {
  const da = new Map(), aus = [];
  for (const d of liste) {
    const s = (d && d.stueck) || {}, k = txt(s.name) && txt(s.gueltigBis) ? `${txt(s.name).toLowerCase()}|${txt(s.gueltigBis).slice(0, 10)}` : null;
    if (k && da.has(k)) { const i = da.get(k); if (((d.schichten || []).length) > ((aus[i].schichten || []).length)) aus[i] = d; continue; }
    if (k) da.set(k, aus.length);
    aus.push(d);
  }
  return aus;
}
/** Les pièces qui ne seront plus valables à la fin de l'horizon : expirées,
 *  ou dont la fin de validité tombe avant `bis`. Une date illisible n'est
 *  pas « valable » : elle reste à vérifier, et elle compte. */
function nachweiseBis(meine, bis) {
  if (meine === null) return { gelesen: false, liste: [] };
  const liste = meine.filter((d) => {
    const s = d && d.stueck ? d.stueck : {};
    const g = txt(s.gueltigBis).slice(0, 10);
    if (txt(s.stand) === "abgelaufen" || txt(s.stand) === "unbekannt") return true;
    //  BUGS-947/S084-3 — « UNE DATE ILLISIBLE COMPTE », DIT LE COMMENTAIRE,
    //  ET LA COMPARAISON DISAIT AUTRE CHOSE. `g <= bis` est une comparaison de
    //  TEXTE : une date écrite autrement (« 31.12.2026 ») rendait un résultat
    //  qui dépendait de son format — « 3 » est plus grand que « 2 », donc
    //  « 31.12.2026 » > « 2026-11-05 », et la pièce passait pour valable. Ce
    //  qui n'est pas un jour ISO n'est pas comparable : il reste à vérifier, et
    //  il compte, exactement comme le commentaire l'annonce.
    if (!g) return false;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(g)) return true;
    return g <= bis;
  });
  return { gelesen: true, liste: jeStueckEinmal(liste) };
}
