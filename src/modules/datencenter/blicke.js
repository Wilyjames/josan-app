// ============================================================
//  WORTLAUT 455, LOT D · 08.10.2026 : LES TROIS REGARDS DU DATENCENTER.
//  (Concept docs/KONZEPT-DATENCENTER-2026-09-30.md §7, §8, §10, §11.)
//
//  « Il gagne trois regards : les documents, les dossiers par objet et
//  période, et les situations à résoudre. La fiche d'une pièce rassemble
//  aperçu, origine, versions, validités, Zeiger (« qui s'en sert »),
//  exigences couvertes, impacts et Verlauf. » (§11)
//
//  CE QUI EXISTAIT SANS ÉCRAN. Le lecteur commun (`lib/dokument/leser.js`),
//  le registre et ses Zeiger (`registerRepository.js`), le passage qui
//  fabrique les propositions (`vorschlagLauf.js`), la recherche avec les mots
//  de la maison (`lib/dokument/suche.js`), l'index du texte
//  (`lib/dokument/textIndex.js`) et la lage de couverture des personnes
//  (`deckungLage.js`, lue seulement par le cockpit de la Geschäftsführung).
//  Ce fichier ne recalcule rien de tout cela : il RANGE ce que ces moteurs
//  rendent dans la forme que les trois regards lisent.
//
//  TROIS ÉTATS PARTOUT, comme le lecteur. `null` = non mesuré (une source
//  manque, l'écran le dit « nicht gemessen ») ; `[]` = mesuré, et rien ;
//  une liste = mesuré, et voici. Une source absente n'est jamais un zéro.
//
//  CLAUSE 451. Les pièces que le système a engendrées dans les trois
//  catégories (Leistungsnachweis, Checkliste, Baustellenkontrolle) vivent
//  sous la rubrique « Vom System erzeugt » : elles ne comptent dans aucun
//  dossier d'objet, et rien ne s'efface (elles restent lisibles, à part).
//
//  Logique pure : aucune I/O, aucun React, aucune horloge (l'instant vient
//  de l'appelant).
// ============================================================
import { fuerDokument, leseDatencenter } from "../../lib/dokument/leser.js"; import { mitPlanPieces } from "./deckungLage.js";
import { deckungAusLesung } from "../../lib/dokument/deckung.js";
import { KATEGORIE_SYSTEM_ERZEUGT } from "../../lib/dokument/nurOriginal.js";
import { dokumentRegel } from "../verwaltung/logic.js";
import { regelVon } from "../../lib/entscheidungen.js";

/** Les trois regards, dans l'ordre du concept §11. */
export const BLICKE = Object.freeze(["dokumente", "dossiers", "situationen"]);
export const BLICK_LABEL = Object.freeze({ dokumente: "Dokumente", dossiers: "Dossiers", situationen: "Zu klären" });
export const blickNormal = (b) => (BLICKE.includes(b) ? b : "dokumente");

/** L'ordre des dossiers : les personnes d'abord (c'est là que la couverture
 *  se mesure), puis les chantiers, puis le reste. */
export const ZIEL_ART_REIHENFOLGE = Object.freeze(["person", "kasten", "akte", "fahrzeug", "unterkunft", "schicht",
  "rechnung", "beleg", "antrag", "dokument"]);
export const ZIEL_ART_LABEL = Object.freeze({
  person: "Person", kasten: "Baustelle", akte: "Akte", fahrzeug: "Fahrzeug", unterkunft: "Unterkunft",
  schicht: "Schicht", rechnung: "Rechnung", beleg: "Beleg", antrag: "Antrag", dokument: "Dokument",
});
/** Le SENS d'un Zeiger, dit en mots (§5.1 : c'est la `rolle` qui dit ce que
 *  le lien affirme). */
export const ZEIGER_ROLLE_LABEL = Object.freeze({
  betrifft: "betrifft", weistNach: "weist nach", decktSchichten: "deckt Schichten",
  rueckgabeVon: "Rückgabe von", anlageZu: "Anlage zu", ersetzt: "ersetzt",
});
/** Les champs où la recherche a trouvé (`gruende[].feld` de `dokumenteSuchen`). */
export const FUND_FELD_LABEL = Object.freeze({
  "zeiger.akte": "Akte", "kasten.anr": "A-Nummer", name: "Name", text: "Text der Datei",
  leistung: "Leistungszeitraum", "zeiger.fahrzeug": "Fahrzeug", betrag: "Betrag", belegNr: "Belegnummer",
  "kasten.funktion": "Funktion", "zeiger.person": "Person",
});
/** Les familles de mots que la recherche reconnaît (`SUCH_ART`). */
export const SUCH_ART_LABEL = Object.freeze({
  anr: "A-Nummer", akte: "Akte", kw: "KW", kennzeichen: "Kennzeichen", betrag: "Betrag",
  belegNr: "Belegnummer", funktion: "Funktion", person: "Person", text: "Text",
});

const txt = (v) => String(v == null ? "" : v).trim();
const offen = (z) => !!z && !z.geschlossenAm;
const sichtbar = (e) => !!e && !e.geloescht;
export const istSystemErzeugt = (e) => !!e && e.kategorie === KATEGORIE_SYSTEM_ERZEUGT;

// ------------------------------------------------------------
//  LES NOMS DES OBJETS VISÉS
// ------------------------------------------------------------

/**
 *  Le nom lisible d'un objet visé, lu dans ses sources, ou `null` quand
 *  aucune source ne le porte (l'écran montre alors l'identifiant tel quel,
 *  jamais un nom deviné).
 *    zielNamen({ personen, weeks, fahrzeuge }) → (ziel) => string|null
 */
export function zielNamen({ personen = [], weeks = [], fahrzeuge = [] } = {}) {
  const p = new Map((Array.isArray(personen) ? personen : []).filter(Boolean).map((x) => [txt(x.id), txt(x.name)]));
  const f = new Map((Array.isArray(fahrzeuge) ? fahrzeuge : []).filter(Boolean)
    .map((x) => [txt(x.id), [txt(x.kennzeichen), txt(x.name)].filter(Boolean).join(" · ")]));
  const k = new Map();
  for (const w of Array.isArray(weeks) ? weeks : []) {
    if (!w || !Array.isArray(w.blocks)) continue;
    w.blocks.forEach((b, bi) => {
      const titel = b && Array.isArray(b.titles) ? txt(b.titles.find(Boolean)) : "";
      if (titel) k.set(`${w.tag}|${bi}`, titel);
    });
  }
  return (ziel) => {
    const art = txt(ziel && ziel.art);
    const id = txt(ziel && ziel.id);
    if (!id) return null;
    if (art === "person") return p.get(id) || null;
    if (art === "fahrzeug") return f.get(id) || null;
    if (art === "kasten") return k.get(id) || null;
    if (art === "akte" || art === "rechnung" || art === "beleg") return id;
    return null;
  };
}

// ------------------------------------------------------------
//  LE REGARD « DOSSIERS » (§11 : les dossiers par objet ; §8 : la couverture)
// ------------------------------------------------------------

/**
 *    dossiersAus(eintraege, { zielName, lage })
 *
 *  Un dossier par objet visé par un Zeiger OUVERT. Une proposition non
 *  confirmée range la pièce dans le dossier mais se compte à part
 *  (`vorgeschlagen`) : elle ne compte jamais dans une couverture (§5.1).
 *  La couverture d'une personne vient de la lage (`personenDeckungsLage`) :
 *  `deckung: null` = non mesurée, `[]` = mesurée et rien d'ouvert, une liste =
 *  les exigences ouvertes avant un Einsatz. Une personne dont la lage dit une
 *  lacune mais qu'aucune pièce ne vise reçoit quand même son dossier : un
 *  manque sans pièce est précisément ce qu'il faut voir.
 *
 *  28.10.2026 · EXT-10b — UNE PIÈCE NON CONTRÔLÉE NE SE DIT PAS « gedeckt ».
 *  La porte du plan la refuse ; la lage la porte à part (`pruefungOffen`,
 *  aucun cas de plus dans la file : « ein Grund, ein Fall »). Le dossier la
 *  reçoit sous `pruefungOffen`, chacune avec son renvoi (`verweis`) vers le
 *  cas qui la nomme déjà (`ma_nicht_planbar`).
 *
 *  Rend `{ gruppen, ohneZeiger, systemErzeugt, deckungGemessen, fehlendeQuellen }`.
 */
export function dossiersAus(eintraege, { zielName = () => null, lage = null } = {}) {
  const gruppen = new Map();
  const ohneZeiger = [];
  const systemErzeugt = [];
  const gruppe = (ziel) => {
    const key = `${ziel.art}|${ziel.id}`;
    if (!gruppen.has(key)) {
      gruppen.set(key, { key, art: ziel.art, id: ziel.id, name: zielName(ziel) || null,
        eintraege: [], vorgeschlagen: 0, luecken: [], pruefung: [] });
    }
    return gruppen.get(key);
  };
  for (const e of Array.isArray(eintraege) ? eintraege : []) {
    if (!sichtbar(e)) continue;
    if (istSystemErzeugt(e)) { systemErzeugt.push(e); continue; }
    const z = (Array.isArray(e.zeiger) ? e.zeiger : []).filter(offen);
    if (!z.length) { ohneZeiger.push(e); continue; }
    const schon = new Set();
    for (const x of z) {
      const g = gruppe(x.ziel);
      if (schon.has(g.key)) continue;
      schon.add(g.key);
      // Un même papier peut viser l'objet par deux sens : il entre une fois,
      // avec le sens confirmé s'il en a un.
      const alle = z.filter((y) => y.ziel.art === x.ziel.art && y.ziel.id === x.ziel.id);
      const bestaetigt = alle.some((y) => y.bestaetigt);
      const rolle = (alle.find((y) => y.bestaetigt) || x).rolle;
      g.eintraege.push({ eintrag: e, rolle, bestaetigt });
      if (!bestaetigt) g.vorgeschlagen += 1;
    }
  }
  const gemessen = !!(lage && Array.isArray(lage.faelle));
  if (gemessen) {
    for (const f of lage.faelle) {
      if (!f || !txt(f.maId)) continue;
      const g = gruppe({ art: "person", id: txt(f.maId) });
      if (!g.name && f.person) g.name = txt(f.person);
      g.luecken.push(f);
    }
    for (const f of Array.isArray(lage.pruefungOffen) ? lage.pruefungOffen : []) {
      if (!f || !txt(f.maId)) continue;
      const g = gruppe({ art: "person", id: txt(f.maId) });
      if (!g.name && f.person) g.name = txt(f.person);
      const regel = regelVon(f.verweis);
      g.pruefung.push({ ...f, verweis: { regel: f.verweis, text: regel ? regel.text : f.verweis } });
    }
  }
  const rang = (art) => { const i = ZIEL_ART_REIHENFOLGE.indexOf(art); return i < 0 ? ZIEL_ART_REIHENFOLGE.length : i; };
  const liste = [...gruppen.values()].map((g) => ({
    ...g,
    // La couverture n'est mesurée que pour les personnes ; pour un autre objet
    // elle n'est pas « zéro lacune », elle n'est pas lue ici (`undefined`).
    deckung: g.art !== "person" ? undefined : (gemessen ? g.luecken : null),
    pruefungOffen: g.art !== "person" ? undefined : (gemessen ? g.pruefung : null),
  })).sort((a, b) => rang(a.art) - rang(b.art)
    || ((b.luecken.length + b.pruefung.length) - (a.luecken.length + a.pruefung.length))
    || txt(a.name || a.id).localeCompare(txt(b.name || b.id)));
  return {
    gruppen: liste,
    ohneZeiger,
    systemErzeugt,
    deckungGemessen: gemessen,
    fehlendeQuellen: lage && lage.stand && Array.isArray(lage.stand.fehlendeQuellen) ? lage.stand.fehlendeQuellen.slice() : null,
  };
}

// ------------------------------------------------------------
//  LE REGARD « ZU KLÄREN » (§10 : propositions, conflits, impacts)
// ------------------------------------------------------------

/**
 *    situationenAus({ eintraege, zeiger, lage, stand })
 *
 *  Trois files, chacune avec sa source :
 *   · `vorschlaege` : les Zeiger proposés par l'app, ni confirmés ni écartés
 *     (la file « zu bestätigen » du §7) ; `null` quand le registre n'est pas
 *     lu (`zeiger` à `null`) ;
 *   · `deckung` : les exigences des personnes ouvertes avant un Einsatz prévu
 *     (la lage) ; `null` quand la lage n'est pas mesurée ;
 *   · `ohneZeiger` : les pièces inscrites au registre que rien ne vise
 *     (veille du §10, « les pièces sans Zeiger »).
 *  `fehlendeQuellen` : ce que la lecture du centre n'a pas pu lire.
 */
export function situationenAus({ eintraege = [], zeiger = null, lage = null, stand = null } = {}) {
  const liste = Array.isArray(eintraege) ? eintraege.filter(sichtbar) : [];
  const jeWurzel = new Map(liste.map((e) => [e.wurzel, e]));
  const vorschlaege = Array.isArray(zeiger)
    ? zeiger.filter((z) => offen(z) && z.bestaetigt !== true)
      .map((z) => ({ zeiger: z, eintrag: jeWurzel.get(z.wurzel) || null }))
      .sort((a, b) => txt(b.zeiger.gesetztAm).localeCompare(txt(a.zeiger.gesetztAm)))
    : null;
  const deckung = lage && Array.isArray(lage.faelle) ? lage.faelle.slice() : null;
  const ohneZeiger = liste.filter((e) => e.wurzelArt === "persistent" && !istSystemErzeugt(e)
    && !(Array.isArray(e.zeiger) && e.zeiger.some(offen)));
  const fehlendeQuellen = stand && Array.isArray(stand.fehlendeQuellen) ? stand.fehlendeQuellen.slice() : null;
  const anzahl = (vorschlaege ? vorschlaege.length : 0) + (deckung ? deckung.length : 0) + ohneZeiger.length;
  // C2-ROLLEN16 (23.12) : pourquoi la Deckung n'est pas mesurée (les domaines que ce profil n'a pas lus)
  const deckungFehlt = lage && lage.stand && Array.isArray(lage.stand.fehlendeQuellen) ? lage.stand.fehlendeQuellen.slice() : null;
  return { vorschlaege, deckung, ohneZeiger, fehlendeQuellen, anzahl, deckungFehlt };
}

// ------------------------------------------------------------
//  LA RECHERCHE (§10 « Retrouver »)
// ------------------------------------------------------------

/**
 *  Les lignes du tableau qu'une recherche du lecteur a trouvées, avec leurs
 *  motifs. Une entrée du lecteur porte les identifiants des lignes du centre
 *  qu'elle réunit (`herkunft.quelleIds`) : c'est le pont, sans copie.
 *    suchTrefferZeilen(ergebnis) → Map(zeilenId → gruende[])
 */
export function suchTrefferZeilen(ergebnis) {
  const out = new Map();
  for (const t of (ergebnis && Array.isArray(ergebnis.treffer) ? ergebnis.treffer : [])) {
    const e = t && t.eintrag;
    const ids = e && e.herkunft && Array.isArray(e.herkunft.quelleIds) ? e.herkunft.quelleIds : [];
    for (const id of ids) out.set(txt(id), Array.isArray(t.gruende) ? t.gruende : []);
  }
  return out;
}

/**
 *  Ce que la recherche dit du texte des pièces, pour l'écran :
 *  `null` = la question n'en avait pas besoin ; `{ gelesen: false }` = aucun
 *  index sur cet appareil (« nicht gelesen ») ; sinon le compte des fichiers
 *  lus sur le total. Jamais « rien trouvé » quand le texte n'a pas été lu.
 */
export function textStandAnzeige(stand) {
  const t = stand && stand.text;
  if (!t || t === "nicht_noetig") return null;
  if (t.grund === "kein_index") return { gelesen: false, frisch: 0, anzahl: null };
  const anzahl = Number.isFinite(Number(t.anzahl)) ? Number(t.anzahl) : null;
  return { gelesen: !!t.gelesen, frisch: Number(t.frisch) || 0, anzahl,
    unlesbar: Number(t.unlesbar) || 0, fehlt: Number(t.fehlt) || 0, veraltet: Number(t.veraltet) || 0 };
}

// ------------------------------------------------------------
//  LA FICHE D'UNE PIÈCE (§11)
// ------------------------------------------------------------

/** L'entrée du lecteur qui porte une ligne du centre (par son id), ou `null`. */
export function eintragZurZeile(eintraege, zeilenId) {
  const id = txt(zeilenId);
  if (!id) return null;
  return (Array.isArray(eintraege) ? eintraege : []).find((e) => e && e.herkunft
    && Array.isArray(e.herkunft.quelleIds) && e.herkunft.quelleIds.includes(id)) || null;
}

/**
 *  Les exigences que CETTE pièce couvre aujourd'hui, jugées par le moteur de
 *  couverture (`deckungAusLesung`) pour chaque personne qu'un Zeiger confirmé
 *  vise. Le périmètre est dit : ce sont les pièces obligatoires des personnes
 *  (le catalogue `dokumentTypen`), rien d'autre n'est jugé ici.
 *  `null` = non mesuré (la Verwaltung n'est pas lue) ; `[]` = mesuré, aucune
 *  exigence ne s'appuie sur cette pièce.
 */
export function abgedeckteAnforderungen({ eintraege = [], stand = null, verwaltung = null, stammdaten = null,
  eintrag = null, stichtag = null } = {}) {
  if (!eintrag) return null;
  if (!verwaltung || !Array.isArray(verwaltung.dokumentTypen) || !stichtag) return null;
  const personen = (Array.isArray(eintrag.zeiger) ? eintrag.zeiger : [])
    .filter((z) => offen(z) && z.bestaetigt && z.ziel && z.ziel.art === "person");
  const out = [];
  const regime = dokumentRegel(stammdaten);
  const schon = new Set();
  for (const z of personen) {
    if (schon.has(z.ziel.id)) continue;
    schon.add(z.ziel.id);
    const d = deckungAusLesung({ eintraege: mitPlanEintraegen(eintraege, verwaltung), stand, typen: verwaltung.dokumentTypen, regime,
      ziel: { art: "person", id: z.ziel.id }, stichtag });
    for (const r of Array.isArray(d.ergebnisse) ? d.ergebnisse : []) {
      if (!Array.isArray(r.belege) || !r.belege.includes(eintrag.wurzel)) continue;
      out.push({ code: r.anforderung ? r.anforderung.code : null,
        bezeichnung: r.anforderung ? (r.anforderung.bezeichnung || r.anforderung.code) : null,
        ergebnis: r.ergebnis, erklaerung: r.erklaerung || null, ziel: { art: "person", id: z.ziel.id } });
    }
  }
  return out;
}

/**
 *    ficheAus({ eintraege, zeilenId, quellen, zeigerAlle, anforderungen })
 *
 *  La fiche : l'entrée, sa chaîne de versions (`null` quand la pièce n'en a
 *  pas, ce n'est pas « aucune version »), « qui s'en sert » (Zeiger ouverts,
 *  confirmés ou proposés), les liens clos avec leur motif (un retrait clôt,
 *  il n'efface pas), la validité et l'origine. `null` quand la ligne n'a pas
 *  d'entrée dans le lecteur.
 */
export function ficheAus({ eintraege = [], zeilenId = null, quellen = {}, zeigerAlle = null, anforderungen = null } = {}) {
  const e = eintragZurZeile(eintraege, zeilenId);
  if (!e) return null;
  const f = fuerDokument(eintraege, e.wurzel, { quellen }) || { eintrag: e, versionen: null, verwendetVon: [] };
  const geschlossen = Array.isArray(zeigerAlle)
    ? zeigerAlle.filter((z) => z && z.wurzel === e.wurzel && z.geschlossenAm)
    : (e.wurzelArt === "persistent" ? null : []);
  return {
    eintrag: f.eintrag || e,
    wurzelArt: e.wurzelArt || null,
    versionen: f.versionen,
    verwendetVon: f.verwendetVon || [],
    geschlossen,
    gueltig: e.gueltig || null,
    herkunft: e.herkunft ? { modul: e.herkunft.modul || null, quelleIds: e.herkunft.quelleIds || [] } : null,
    anforderungen,
  };
}

// ------------------------------------------------------------
//  11.11.2026 · audit du domaine — LE VOILE COUVRE AUSSI LES ZEIGER.
//  R3.3 filtre les ENTRÉES de la lecture par rôle avant les trois regards ;
//  les Zeiger, eux, arrivaient entiers : la file « Zuordnungen zu bestätigen »
//  montrait à un profil sans la paie ni la santé le Vorschlag posé sur une
//  pièce qu'il ne voit pas (son identifiant, la personne visée, l'indice lu
//  dans le texte), et l'onglet « Zu klären » le comptait.
//  Un Zeiger est retenu seulement si sa pièce EST dans la lecture et N'EST PAS
//  dans ce que le profil voit. Une pièce absente de la lecture (source
//  disparue) reste montrée comme avant ; `null` (« non mesuré ») reste `null`.
// ------------------------------------------------------------
export function zeigerUnterSchleier(zeiger, alleEintraege, sichtbareEintraege) {
  if (!Array.isArray(zeiger)) return zeiger;
  const sicht = new Set((Array.isArray(sichtbareEintraege) ? sichtbareEintraege : []).map((e) => e && e.wurzel));
  const verborgen = new Set((Array.isArray(alleEintraege) ? alleEintraege : [])
    .map((e) => e && e.wurzel).filter((w) => w && !sicht.has(w)));
  return verborgen.size ? zeiger.filter((z) => !z || !verborgen.has(z.wurzel)) : zeiger;
}


// ------------------------------------------------------------
//  11.11.2026 · rev-datencenter (parcours 066 F1 bis) — LA FICHE JUGE AVEC
//  LES PIÈCES DU PLAN. « ＋ Dokument hinzufügen » range des pièces SANS
//  fichier ; la liste du centre ne les montre pas (inchangé), mais la
//  couverture d'une personne ne peut pas les ignorer : la fiche d'un vieux
//  titre échu disait « abgelaufen » alors que la personne a un titre valide
//  saisi sans fichier — le juge du plan (`nichtPlanbar`) la tient pour
//  planifiable. Les pièces sans fichier s'ajoutent au calcul seulement,
//  jamais à la liste ni à l'écran ; sans elles, rien ne change.
// ------------------------------------------------------------
function mitPlanEintraegen(eintraege, verwaltung) {
  const liste = Array.isArray(eintraege) ? eintraege : [];
  const ohne = (Array.isArray(verwaltung && verwaltung.maDokumente) ? verwaltung.maDokumente : []).filter((d) => d && !d.dateiId && !d.fname);
  if (!ohne.length) return liste;
  const plan = leseDatencenter({ quellen: { verwaltung: mitPlanPieces({ dokumentTypen: verwaltung.dokumentTypen, maDokumente: ohne }) } }).eintraege;
  const da = new Set(liste.map((e) => e && e.wurzel));
  return liste.concat(plan.filter((e) => e && !da.has(e.wurzel)));
}

// ------------------------------------------------------------
//  11.11.2026 · rev-datencenter (parcours 086 P086-2) — UNE BAUSTELLE NE SE
//  DIT JAMAIS PAR SA CLÉ. L'identifiant d'un Kasten est `<semaine>|<index>` ;
//  quand sa semaine n'est pas chargée (pièce ancienne), `zielNamen` ne
//  connaît pas son titre et l'écran écrivait « 02.11-08.11.26|1 ». Il dit
//  alors la semaine et le Kasten en mots : « 02.11-08.11.26 · Kasten 2 ».
// ------------------------------------------------------------
export function zielWort(ziel, zielName) {
  const n = typeof zielName === "function" ? zielName(ziel) : null;
  if (n) return n;
  const id = txt(ziel && ziel.id);
  const m = txt(ziel && ziel.art) === "kasten" ? /^(.+)\|(\d+)$/.exec(id) : null;
  return m ? `${m[1]} · Kasten ${Number(m[2]) + 1}` : id;
}
