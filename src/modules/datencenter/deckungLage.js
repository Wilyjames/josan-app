// ============================================================
//  K2 · 01.10.2026, LA LAGE DE COUVERTURE : CE QUE LES LECTEURS LISENT.
//  (Concept Datencenter v3 §8, mission K2, livrable ④ ; la condition de
//  sortie : « le radar et la file de décision lisent la couverture ».)
//
//  CE QUI MANQUAIT, MESURÉ. La file unique de décision déclare depuis S1 une
//  règle `pflicht_vor_einsatz` (« Pflicht nicht gedeckt vor dem Einsatz ») qui
//  lit la source `pflichtVorEinsatz`. AUCUN appelant ne la fournissait : la
//  règle était juste, son destinataire existait, et RIEN ne la lançait, la
//  troisième forme de défaut de la maison, le déclencheur manquant. La file
//  écrivait « nicht gemessen » pour toujours.
//
//  CE FICHIER EST CE DÉCLENCHEUR, ET IL NE JUGE RIEN LUI-MÊME. Il prend les
//  vacations PRÉVUES dans la fenêtre (le plan), et pour chacune il demande au
//  moteur de couverture du Datencenter (`deckungAusLesung`, dont le banc
//  `k2-ein-richter-nicht-drei` prouve qu'il juge comme `maPlanbar` et comme
//  S1) si les pièces de la personne couvrent la vacation À SA DATE. Il rend :
//   · `faelle` : un fait par personne et par exigence, avec la PREMIÈRE
//     vacation touchée, le nombre de vacations et leurs jours ;
//   · `pflichtVorEinsatzAusLage` : la liste dans la forme que la file lit
//     (`objektLesen` : name, person, titel, tag, frist, grund, betroffen),
//     avec l'identifiant que S1 aurait donné au même fait (`pflichtId`) :
//     un fait, un identifiant, quel que soit le producteur ;
//   · `radarAusLage` : le nombre d'hommes AUJOURD'HUI non planifiables selon
//     la couverture, ou `null` quand on ne sait pas, jamais un zéro posé sur
//     une source qui n'a pas répondu.
//
//  TROIS ÉTATS PARTOUT. `faelle: null` = on ne sait pas (une source manque, et
//  `stand.fehlendeQuellen` la nomme) ; `[]` = lu, et rien n'est découvert ;
//  une liste = lu, et voici ce qui l'est.
//
//  QUI LE LANCE : l'écran qui bâtit le monde de la file (le cockpit de la
//  Geschäftsführung et celui du Teamleiter, par `weltFuerKoordination`), à
//  chaque lecture de ses sources, ligne d'hôte à poser, rapportée par ancre
//  de texte (ce fichier ne touche pas aux composants). QUI REÇOIT : la file
//  unique (règle `pflicht_vor_einsatz`, propriétaire `verwaltung`), et par
//  elle le radar et le Morgen-Digest, qui en sont des vues (`sichten.js`).
//  Tant que la ligne d'hôte n'est pas posée, la règle reste « nicht
//  gemessen » : c'est un déclencheur NOMMÉ et livré, pas encore branché.
//
//  Pur : aucune I/O, aucun React. L'instant vient de l'appelant.
// ============================================================
import { leseDatencenter } from "../../lib/dokument/leser.js";
import { deckungAusLesung, DECKUNG, DECKUNG_SATZ } from "../../lib/dokument/deckung.js";
import { katalogAusHaus, regelStand } from "../../lib/dokument/katalog.js";
import { pflichtId } from "../../lib/pflichten/registre.js";
import { geplanteSchicht } from "../../lib/woche.js"; import { weekEinsaetzeGemerkt as weekEinsaetze } from "../../lib/weekEinsaetzeCache.js"; import { wocheBeruehrt } from "../../lib/start1223/istWoche.js";   // VITESSE 1218 : une fois par semaine et par état du monde (copies), même résultat
import { dayDate, isoDay, revDate } from "../../lib/dates.js";
import { clean } from "../../lib/format.js";
import { dokumentRegel, funktionenVon } from "../verwaltung/logic.js"; import { mitStandardFunktion } from "../../lib/funktionen.js"; import { funktionsSchluessel } from "../verwaltung/logic.js"; import { strengFuer } from "../verwaltung/plansperreFunktion.js"; import { plansperreHauptAn } from "../verwaltung/plansperreHaupt1223.js";
import { VORSCHAU_HORIZONT_STANDARD } from "../../lib/vorschauAblauf.js"; import { nichtAntretenPruefer, personenLage } from "../abwesenheit/trittAn1224.js"; import { dossierGelesen } from "../verwaltung/dossierGelesen.js";

/** Les résultats qui ouvrent un fait AVANT une vacation. Les mêmes que S1
 *  (`OEFFNET_ENTSCHEIDUNG` : manquant, échu, refusé ou en conflit), traduits
 *  dans les huit mots du §8 où « refusé » et « en conflit » sont deux. Un
 *  « non évalué » n'ouvre pas d'alarme : la file ne reproche à personne une
 *  source qu'elle n'a pas lue.
 *
 *  « À VÉRIFIER » N'OUVRE PAS DE CAS ICI, ET IL NE SE TAIT PAS NON PLUS
 *  (28.10.2026 · EXT-10b, ordre Koordinator « ein Grund, ein Fall »). Le texte
 *  disait « a déjà sa règle (`kontrolle_offen`) » : c'est faux, mesuré —
 *  `kontrolle_offen` est la règle des BAUSTELLENKONTROLLEN (`audit/qmLage.js`)
 *  et personne ne produit sa source. La règle qui nomme une pièce non
 *  contrôlée est `ma_nicht_planbar` (« Nachweis … nicht kontrolliert ») : le
 *  cas, c'est elle. La lage porte donc ces pièces À PART (`pruefungOffen`) :
 *  la personne y paraît NON einsatzbereit, comme à la porte du plan, avec le
 *  renvoi vers ce cas-là, et la file ne reçoit pas de doublon. */
export const OEFFNET_VOR_EINSATZ = Object.freeze([DECKUNG.FEHLT, DECKUNG.ABGELAUFEN, DECKUNG.ABGELEHNT, DECKUNG.KONFLIKT]);

/** Le cas vers lequel renvoie une pièce non contrôlée (voir au-dessus). */
export const PRUEFUNG_OFFEN_REGEL = "ma_nicht_planbar";

const txt = (v) => String(v == null ? "" : v).trim(); export const mitPlanPieces = (vw) => ({ ...vw, maDokumente: vw.maDokumente.map((d) => (d && !d.dateiId && !d.fname ? { ...d, fname: "(ohne Datei)" } : d)) });   // 11.11 (parcours 066 F1) : la pièce que « ＋ Dokument hinzufügen » range n'a jamais de fichier (verwaltung/repository.js SENSIBEL) — la couverture la lit quand même, comme le juge du plan `nichtPlanbar` ; la liste du centre, elle, ne change pas

/** La fenêtre : d'aujourd'hui (inclus) à l'horizon (inclus). L'horizon par
 *  défaut est celui de la Vorschau (décision 54 : trente jours, réglable). */
export function fensterVon(jetzt, horizontTage = VORSCHAU_HORIZONT_STANDARD) {
  const d = jetzt instanceof Date ? jetzt : revDate(jetzt);
  if (!d || Number.isNaN(d.getTime())) return null;
  const n = Number.isFinite(Number(horizontTage)) && Number(horizontTage) >= 0 ? Math.trunc(Number(horizontTage)) : VORSCHAU_HORIZONT_STANDARD;
  const von = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const bis = new Date(von);
  bis.setDate(bis.getDate() + n);
  return { vonIso: isoDay(von), bisIso: isoDay(bis), tage: n };
}

/** Les vacations prévues dans la fenêtre. `null` quand le plan n'est pas lu. */
export function einsaetzeImFenster(weeks, fenster, { jetzt = null, lage = null } = {}) {   // 24.12 : mit `jetzt`, ohne die Schichten, die niemand mehr antritt (trittAn1224.js)
  if (!Array.isArray(weeks) || !fenster) return null;
  const out = [];
  for (const w of weeks) {
    if (!w || typeof w !== "object" || !wocheBeruehrt(w, fenster.vonIso, fenster.bisIso)) continue;
    const weg = jetzt ? nichtAntretenPruefer({ monday: w.monday, jetzt, lage: lage || personenLage() }) : null;
    for (const e of weekEinsaetze(w)) {
      if (!geplanteSchicht(e) || (weg && weg(e))) continue;
      const name = clean(e.name);
      if (!name) continue;
      const d = dayDate(w.monday, e.tag);
      const tag = d ? isoDay(d) : "";
      if (!tag || tag < fenster.vonIso || tag > fenster.bisIso) continue;
      out.push({ einsatzId: txt(e.id), name, maId: txt(e.maId), funktion: txt(e.funktion),
        zweitfunktion: txt(e.zweitfunktion), baustelle: txt(e.baustelle), tag, weekTag: txt(w.tag) });
    }
  }
  return out.sort((a, b) => a.tag.localeCompare(b.tag) || a.name.localeCompare(b.name));
}

/** La personne d'une vacation, par son identifiant, sinon par son nom exact
 *  dans l'effectif (doctrine U0.1 : l'identifiant d'abord). `null` quand
 *  l'effectif ne la porte pas : on ne juge pas les pièces de personne. */
function personVon(e, mitarbeiter) {
  const liste = Array.isArray(mitarbeiter) ? mitarbeiter : [];
  if (e.maId) {
    const m = liste.find((x) => x && txt(x.id) === e.maId);
    // 16.10.2026 · BUGS-947 S103-8 — LE COMMENTAIRE DISAIT `null`, LE CODE
    // RENDAIT UNE PERSONNE. Une pièce portant un `maId` que l'effectif ne
    // connaît plus (homme parti, identifiant d'un autre magasin) levait des
    // cas de couverture pour quelqu'un qui n'existe pas : « Krankmeldung
    // fehlt » sur une ligne sans personne, impossible à régler puisqu'il n'y
    // a personne à qui demander. La branche du NOM, juste en dessous, rendait
    // déjà `null` dans le même cas. `ohnePerson` compte ces pièces (plus bas)
    // : elles ne disparaissent pas du récit, elles cessent d'accuser.
    return m ? { id: txt(m.id), name: txt(m.name) || e.name, ma: m } : null;
  }
  const gleich = liste.filter((x) => x && txt(x.name).toLowerCase() === e.name.toLowerCase());
  return gleich.length === 1 ? { id: txt(gleich[0].id), name: txt(gleich[0].name), ma: gleich[0] } : null;
}

// ============================================================
//  28.10.2026 · EXT-10b — LA COUVERTURE POSE LA QUESTION DE LA PORTE.
//
//  Mesuré sur le monde VT2609 (banc `ext10b-eine-aussage-ueberall`) : la
//  porte du plan (`darfEingeplantWerden`) juge la PAIRE de fonctions d'une
//  cellule (décision de Proprietaire du 17.09 : qui travaille aussi comme Bahnerder
//  a besoin des pièces du Bahnerder) et, pour une cellule SANS fonction, les
//  fonctions INSCRITES de la personne. Ce fichier ne passait que `funktion`,
//  ou rien : le plan refusait « SIM5 … (fehlt) » pendant que le cockpit
//  ne levait aucun cas « Pflicht vor Einsatz ». Même liste, même réponse.
// ============================================================
/** Les fonctions qu'une vacation exige, comme la porte du plan les lit. */
export function einsatzFunktionen(e, ma, maFunktionen) {
  const f = clean(e && e.funktion), z = clean(e && e.zweitfunktion);
  if (!f) return [...mitStandardFunktion(funktionenVon(ma, maFunktionen))];   // Meldung 10
  return z && z !== f ? [f, z] : [f];
}

/**
 *  LA LAGE.
 *
 *    personenDeckungsLage({ verwaltung, mitarbeiter, weeks, stammdaten,
 *                           register, zeiger, jetzt, horizontTage, zugriff })
 *
 *  `verwaltung` : `state:verwaltung` (maDokumente, dokumentTypen), `null` =
 *  non lu. `stammdaten` : porte le régime `dokumentRegel` (la même source que
 *  `nichtPlanbar` reçoit dans les cockpits). `register` et `zeiger` : les deux
 *  magasins du registre (la passerelle), `[]` quand vides.
 */
export function personenDeckungsLage({ verwaltung = null, mitarbeiter = null, weeks = null, stammdaten = null,
  register = [], zeiger = [], jetzt = null, horizontTage = VORSCHAU_HORIZONT_STANDARD, zugriff = null } = {}) {
  const fenster = fensterVon(jetzt, horizontTage);
  const fehlendeQuellen = [];
  const vwLesbar = !!verwaltung && typeof verwaltung === "object"
    && Array.isArray(verwaltung.maDokumente) && Array.isArray(verwaltung.dokumentTypen) && dossierGelesen(verwaltung);
  if (!vwLesbar) fehlendeQuellen.push("state:verwaltung");
  if (!Array.isArray(weeks)) fehlendeQuellen.push("weeks");
  if (!Array.isArray(mitarbeiter)) fehlendeQuellen.push("app:stammdaten");
  const stand = { quelle: "deckungsLage", jetzt: jetzt ? String(jetzt instanceof Date ? jetzt.toISOString() : jetzt) : null,
    fehlendeQuellen: fenster ? fehlendeQuellen : null, horizont: fenster };
  if (!fenster || fehlendeQuellen.length) return { stand, katalog: null, faelle: null, pruefungOffen: null, heute: null };

  const typen = beurteilbareTypen(verwaltung.dokumentTypen), regime = dokumentRegel(stammdaten);   // M2 23.12.2026 : un type dont les pièces sont retirées à ce profil ne se juge pas ici
  const katalog = katalogAusHaus({ dokumentTypen: typen, einstellungen: { ...(stammdaten && typeof stammdaten === "object" ? stammdaten : {}), dokumentRegel: regime } });
  const lesung = leseDatencenter({
    quellen: { verwaltung: mitPlanPieces(verwaltung), mitarbeiter, _stand: { gelesenAm: stand.jetzt, fehlendeQuellen: [] } },
    weeks, register: Array.isArray(register) ? register : [], zeiger: Array.isArray(zeiger) ? zeiger : [],
  });
  const einsaetze = einsaetzeImFenster(weeks, fenster, { jetzt: jetzt instanceof Date ? jetzt : revDate(jetzt), lage: { ...personenLage(), mitarbeiter } });
  const jeFall = new Map();
  const jePruefung = new Map();   // EXT-10b : pièce présente, non contrôlée — porte fermée, aucun cas
  let ohnePerson = 0;
  const hauptAn = plansperreHauptAn();   // 23.12.2026 : éteint, aucun papier ne ferme
  for (const e of einsaetze) {
    const p = personVon(e, mitarbeiter);
    if (!p) { ohnePerson += 1; continue; }
    const d = deckungAusLesung({ eintraege: lesung.eintraege, stand: lesung.stand, typen,
      regime, autoritaet: katalog.anforderungen.find((a) => a.familie === "dokument")
        ? katalog.anforderungen.find((a) => a.familie === "dokument").autoritaet : null,
      ziel: { art: "person", id: p.id }, stichtag: e.tag, funktionen: einsatzFunktionen(e, p.ma, verwaltung.maFunktionen), zugriff });
    for (const roh of d.ergebnisse) {
      const r = wieDieTuer(roh, hauptAn, typen, e, p, verwaltung.maFunktionen);
      if (!r.nichtAnwendbar && r.ergebnis === DECKUNG.PRUEFUNG && r.blockierend === true) {
        const code = r.anforderung.code, key = `${p.id}|${code}`;
        if (!jePruefung.has(key)) jePruefung.set(key, { maId: p.id, person: p.name, code,
          bezeichnung: r.anforderung.bezeichnung || code, ergebnis: r.ergebnis, blockierend: true,
          verweis: PRUEFUNG_OFFEN_REGEL, ersteSchicht: { tag: e.tag, baustelle: e.baustelle, funktion: e.funktion, einsatzId: e.einsatzId },
          schichten: [], belege: Array.isArray(r.belege) ? r.belege.slice() : [] });
        jePruefung.get(key).schichten.push({ tag: e.tag, baustelle: e.baustelle, funktion: e.funktion, einsatzId: e.einsatzId,
          ergebnis: r.ergebnis, blockierend: true });
        continue;
      }
      if (r.nichtAnwendbar || !OEFFNET_VOR_EINSATZ.includes(r.ergebnis)) continue;
      const code = r.anforderung.code;
      const key = `${p.id}|${code}`;
      if (!jeFall.has(key)) {
        jeFall.set(key, {
          id: pflichtId("dokument", { art: "person", id: p.id }, code),
          maId: p.id, person: p.name, code, bezeichnung: r.anforderung.bezeichnung || code,
          regelVersion: katalog.anforderungen.find((a) => a.code === code)
            ? katalog.anforderungen.find((a) => a.code === code).regelVersion : null,
          autoritaet: r.anforderung.autoritaet, ergebnis: r.ergebnis, blockierend: r.blockierend === true, ...medizinFeld(typen, code, r.anforderung.bezeichnung),
          ersteSchicht: { tag: e.tag, baustelle: e.baustelle, funktion: e.funktion, einsatzId: e.einsatzId },
          schichten: [],
          frist: r.fehlend && r.fehlend[0] && r.fehlend[0].bis ? r.fehlend[0].bis : null,
          // K3 : les pièces examinées (une pièce échue se réclame à son porteur).
          belege: Array.isArray(r.belege) ? r.belege.slice() : [],
        });
      }
      const f = jeFall.get(key);
      // S104-1 : chaque vacation porte DESORMAIS son propre `blockierend`.
      // C'etait la piece manquante : le radar jugeait un jour avec un drapeau
      // de cas, et un cas n'a pas de jour.
      f.schichten.push({ tag: e.tag, baustelle: e.baustelle, funktion: e.funktion, einsatzId: e.einsatzId,
        ergebnis: r.ergebnis, blockierend: r.blockierend === true });
      // 16.10.2026 · BUGS-947 S104-1 — LE CAS EST ECRIT UNE FOIS ET N'EST
      // JAMAIS REVU : cree sur la premiere vacation decouverte, il gardait
      // `ergebnis`, `blockierend` et `frist` de ce seul jour, les suivantes
      // n'ajoutant que leur ligne a `schichten`.
      //
      // CE QUE LE RAPPORT D'AUDIT EN CONCLUAIT N'EST PAS REPRODUCTIBLE SUR CE
      // MOTEUR, et c'est mesure (banc S104-1, « l'invariant ») : pour un
      // (homme, code) donne, toutes les vacations d'un cas s'accordent
      // forcement, pour trois raisons qui tiennent ensemble —
      //  · `deckungLage` ne passe JAMAIS `bekanntAm`, donc l'ensemble des
      //    pieces candidates ne depend pas du jour juge : « fehlt »,
      //    « abgelehnt » et « konflikt » sont les memes tous les jours ;
      //  · `anforderungenAusTypen` pose `blockierend: true` sur CHAQUE
      //    exigence, donc le blocage d'une vacation ne depend que de son
      //    resultat ;
      //  · le seul resultat qui bouge avec le jour est « abgelaufen », et son
      //    voisin « gedeckt » n'ouvre aucun cas : les jours d'un cas sont donc
      //    tous « abgelaufen », avec la meme echeance.
      //
      // On tient quand meme les trois champs a jour, parce que l'invariant
      // ci-dessus n'est ecrit NULLE PART dans ce fichier : il suffirait d'un
      // `bekanntAm` passe au moteur, d'un regime par fonction ou d'une
      // exigence non bloquante pour que le cas se mette a mentir. Le geste est
      // sans effet aujourd'hui (le banc le mesure) et il n'invente aucune
      // echelle de gravite : `blockierend` est un OU, `frist` garde la plus
      // proche, et `ergebnis` ne change que pour adopter celui de la vacation
      // qui FERME la porte quand la premiere ne la fermait pas.
      if (r.blockierend === true && !f.blockierend) {
        f.blockierend = true;
        f.ergebnis = r.ergebnis;
      }
      const neueFrist = r.fehlend && r.fehlend[0] && r.fehlend[0].bis ? r.fehlend[0].bis : null;
      if (neueFrist && (!f.frist || neueFrist < f.frist)) f.frist = neueFrist;
    }
  }
  const nachTag = (a, b) => a.ersteSchicht.tag.localeCompare(b.ersteSchicht.tag) || a.person.localeCompare(b.person);
  const faelle = [...jeFall.values()].sort(nachTag);
  return {
    stand: { ...stand, einsaetze: einsaetze.length, ohnePerson },
    katalog: regelStand(katalog),
    faelle,
    pruefungOffen: [...jePruefung.values()].sort(nachTag),
    heute: fenster.vonIso,
  };
}

/** 23.12.2026 (ordre du Chef : ohne Sperre kein Blockieren) — `blockierend` dit ce que la porte du plan dit : jamais quand
 *  l'interrupteur général est éteint ; un papier absent aussi quand la case de la fonction est « sperrt auch wenn fehlt ». */
function wieDieTuer(r, hauptAn, typen, e, p, maFunktionen) {
  if (!hauptAn) return r.blockierend === true ? { ...r, blockierend: false } : r;
  if (r.ergebnis !== DECKUNG.FEHLT || r.blockierend === true || r.nichtAnwendbar) return r;
  const typ = typen.find((t) => t && String(t.id || t.name) === r.anforderung.code);
  return strengFuer(typ, funktionsSchluessel(einsatzFunktionen(e, p.ma, maFunktionen))).length ? { ...r, blockierend: true } : r;
}

/** LA SOURCE `pflichtVorEinsatz` DE LA FILE. `undefined` quand la lage n'a
 *  pas été mesurée : la fabrique du monde (`weltFuerKoordination`) n'écrit
 *  alors pas la source, et la file dit « nicht gemessen », jamais zéro. */
export function pflichtVorEinsatzAusLage(lage) {
  if (!lage || !Array.isArray(lage.faelle)) return undefined;
  // 23.12.2026 : un cas rouge seulement si une Sperre activée ferme ; le reste est un rappel (`nachweisErinnerungenAusLage`).
  return lage.faelle.filter((f) => f.blockierend === true).map((f) => ({
    id: f.id,
    title: f.bezeichnung || f.person,   // 11.11 (parcours 066 F2) : la carte nomme SA pièce — `objektLesen` prend le premier de title·baustelle·name·titel ; la personne reste dans `person`
    person: f.person,
    titel: f.bezeichnung,
    baustelle: f.ersteSchicht.baustelle,
    tag: f.ersteSchicht.tag,
    // 28.10.2026 · R3.4 S6 — le Zahlen-Cockpit lisait « FRIST 2026-09-30 »
    // pour un Einsatz du 03.11 : `f.frist` est la date où la pièce a EXPIRÉ
    // (`gueltig.bis`), pas l'échéance de l'action. L'action doit être faite
    // AVANT le premier Einsatz touché : c'est lui, la Frist. L'expiration
    // voyage à part, sous son nom.
    frist: f.ersteSchicht.tag || "",
    abgelaufenAm: f.ergebnis === DECKUNG.ABGELAUFEN ? (f.frist || "") : "",
    // LE MOTIF EST UNE CLÉ ALLEMANDE (la file s'affiche en six langues) : la
    // phrase du résultat, jamais un nombre ni un nom glissé dedans.
    grund: DECKUNG_SATZ[f.ergebnis],
    stand: f.ergebnis, ...typMarke(f),
    // Les vacations touchées se NOMMENT (qui, quand, quel chantier) : un
    // compte muet ne dirait pas où agir.
    betroffen: f.schichten.map((s) => ({ tag: s.tag, baustelle: s.baustelle, funktion: s.funktion, person: f.person })),
    autor: "", zeit: "",
  }));
}

/** AUD-D19-G1-014 (04.11.2026) — LA SOURCE `pflichtVorEinsatz` À PARTIR DE CE
 *  QUE L'HÔTE TIENT DÉJÀ (state:verwaltung, app:stammdaten, le plan).
 *
 *  CE QUI MANQUAIT, MESURÉ À L'ÉCRAN. Le Cockpit GF montrait « 🛡 Pflicht nicht
 *  gedeckt vor dem Einsatz » avec la Verwaltung pour VERANTWORTLICH ; la Lage
 *  de la Verwaltung n'en disait rien. La règle est juste et la Verwaltung
 *  atteint son écran (`dokumente`) : c'est le monde de la COQUE
 *  (`menueWeltBau`, legacy/App.jsx) qui ne portait pas la source — seul
 *  GfCockpit la bâtissait. La file rendait donc la règle « nicht gemessen »
 *  pour tous les profils qui ne passent pas par le cockpit GF.
 *
 *  UN SEUL BÂTISSEUR : GfCockpit et la coque appellent cette fonction, avec
 *  les mêmes trois sources ; un fait, un identifiant, quel que soit l'écran.
 *  `undefined` tant qu'une source manque (la file dit « nicht gemessen »). */
export function pflichtVorEinsatzFuerSchale({ verwaltung = null, stammdaten = null, weeks = null, mitarbeiter, jetzt = new Date() } = {}) {
  const ma = mitarbeiter !== undefined ? mitarbeiter
    : (stammdaten && Array.isArray(stammdaten.mitarbeiter) ? stammdaten.mitarbeiter : null);
  return pflichtVorEinsatzAusLage(lageGemerkt({ verwaltung, mitarbeiter: ma,
    weeks: Array.isArray(weeks) ? weeks : null, stammdaten: stammdaten || null, jetzt }));
}

/** Les deux sources de la coque lisent la MÊME lage : calculée une fois tant que rien n'a changé (une seule case). */
let gemerkt = null;
function lageGemerkt(a) {
  const v = a.verwaltung || {};
  const k = [v.maDokumente, v.dokumentTypen, v.maFunktionen, a.mitarbeiter, a.weeks, a.stammdaten, Math.floor(+a.jetzt / 9e5), personenLage(), readFromKarte(), plansperreHauptAn(), medizinVerdeckt()];
  if (!gemerkt || gemerkt.k.some((x, i) => x !== k[i])) gemerkt = { k, lage: personenDeckungsLage(a) };
  return gemerkt.lage;
}

/** Les papiers qui manquent avant une Schicht SANS qu'une Sperre activée ferme : des rappels, dans la forme de la source
 *  `nachweisLaeuftAb` (la règle orange). Un papier échu n'y vient que si l'interrupteur général est éteint. */
export function nachweisErinnerungenAusLage(lage) {
  if (!lage || !Array.isArray(lage.faelle)) return [];
  return lage.faelle.filter((f) => f.blockierend !== true).map((f) => ({
    id: f.id, title: f.bezeichnung || f.person, person: f.person, baustelle: f.ersteSchicht.baustelle,
    tag: f.ersteSchicht.tag, frist: f.ersteSchicht.tag || "", stand: f.ergebnis === DECKUNG.ABGELAUFEN ? DECKUNG.ABGELAUFEN : DECKUNG.FEHLT, grund: DECKUNG_SATZ[f.ergebnis], ...typMarke(f),
    betroffen: f.schichten.map((s) => ({ tag: s.tag, baustelle: s.baustelle, funktion: s.funktion, person: f.person })),
  }));
}

/** La source `nachweisLaeuftAb` avec ces rappels. Non lue (`undefined`) : elle le reste. */
export function mitNachweisErinnerungen(quelle, { verwaltung = null, stammdaten = null, weeks = null, mitarbeiter, jetzt = new Date() } = {}) {
  if (!Array.isArray(quelle)) return quelle;
  const ma = mitarbeiter !== undefined ? mitarbeiter : (stammdaten && Array.isArray(stammdaten.mitarbeiter) ? stammdaten.mitarbeiter : null);
  const mehr = nachweisErinnerungenAusLage(lageGemerkt({ verwaltung, mitarbeiter: ma, weeks: Array.isArray(weeks) ? weeks : null, stammdaten: stammdaten || null, jetzt }));
  return mehr.length ? [...quelle, ...mehr] : quelle;
}

/** LE RADAR « NICHT PLANBAR » POUR AUJOURD'HUI, lu dans la même lage : les
 *  hommes dont une exigence BLOQUANTE n'est pas couverte pour une vacation
 *  d'aujourd'hui. `null` quand la lage n'est pas mesurée. */
export function radarAusLage(lage) {
  if (!lage || !Array.isArray(lage.faelle) || !lage.heute) return null;
  const heute = new Set();
  // EXT-10b : une pièce non contrôlée ferme aussi la porte d'aujourd'hui.
  for (const f of [...lage.faelle, ...(lage.pruefungOffen || [])]) {
    // 16.10.2026 · BUGS-947 S104-1 — LE RADAR JUGEAIT UN JOUR AVEC UN DRAPEAU
    // DE CAS. Il demandait `f.blockierend` (le cas) PUIS une vacation au jour
    // dit (le jour) : deux mesures de deux objets differents. Comme le cas
    // gardait le drapeau de sa PREMIERE vacation et ne le reprenait jamais,
    // un homme dont la piece n'etait pas encore arrivee au premier jour de la
    // fenetre (« fehlt », qui ne bloque pas sous le regime `nur_abgelaufen`)
    // mais echue pour aujourd'hui (« abgelaufen », qui bloque) sortait du
    // radar sans erreur ni trace. L'inverse etait vrai aussi : un cas devenu
    // bloquant un autre jour aurait compte pour aujourd'hui.
    // La question du radar est « aujourd'hui, une porte est-elle fermee ? » :
    // elle se pose donc a la VACATION D'AUJOURD'HUI, qui porte maintenant son
    // propre drapeau.
    if (f.schichten.some((s) => s.tag === lage.heute && s.blockierend === true)) heute.add(f.maId);
  }
  return heute.size;
}
import { medizinFeld, typMarke } from "../zwillingNeu/kern/nachweisName.js"; import { beurteilbareTypen, medizinVerdeckt } from "../verwaltung/medizinUrteil.js"; import { readFromKarte } from "../../lib/schalterKarte.js";   // en bas : aucune ligne décalée
