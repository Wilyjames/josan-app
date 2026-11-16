// ============================================================
//  27.10.2026 · DOKUMENTE & BEFÄHIGUNGEN — UN SEUL LIEU POUR LE PERMIS ET LES
//  ATTESTATIONS (décision du Inhaber, transmise par la coordination).
//
//  AVANT, TROIS MAGASINS : le permis (`state:fuhrpark.fuehrerscheine`, une
//  fiche par homme, sans fichier, alerte à 60 jours), les documents typés
//  (`state:verwaltung.maDokumente` + `dokumentTypen`, avec catégorie, contrôle,
//  alertes 30/7 jours et verrou de planification ; le fichier dans
//  `state:personalakte`) et les attestations libres (`state:qualis`, un nom
//  libre et une échéance, saisies aux Stammdaten ou par l'homme lui-même).
//
//  APRÈS : le lieu est le magasin typé. Le permis y devient un document du
//  type `typ-fuehrerschein` (ses champs propres dans `fuehrerschein`), chaque
//  attestation libre un document d'un type à son nom (`ausNachweis: true`,
//  catégorie « sonstiges », sans obligation ni fonction : aucun verrou neuf).
//  L'ancien magasin RESTE lisible et n'est jamais vidé.
//
//  Ce module ne lit ni n'écrit rien : il calcule.
//   · `zusammenfuehren` — le plan de la reprise (script nur-produktion et
//     banc) : ce qui entre, ce qui est déjà là, les conflits ;
//   · `fuehrerscheineSicht` — la carte { maId: fiche } que lisent la sperre du
//     Fuhrpark, la Fahrgemeinschaft et l'aperçu, désormais TIRÉE du lieu ;
//   · `nachweisSicht` / `qualisZumSchreiben` — la liste que lisent les alertes
//     de planification (Cockpit, `expiredCerts`, assistant), tirée du lieu,
//     plus ce que les hommes ont déposé depuis et qui n'est pas encore repris.
//  Module FEUILLE : aucun import.
// ============================================================

export const FS_TYP_ID = "typ-fuehrerschein";
export const FS_TYP = Object.freeze({
  id: FS_TYP_ID, name: "Führerschein", kategorie: "schein", pflicht: false,
  voraussetzungFuerFunktionen: [], warnungTage: [60, 30, 7],
});
export const NACHWEIS_TYP_PRAEFIX = "typ-nachweis-";
export const FS_DOK_PRAEFIX = "dok-fs-";
export const Q_DOK_PRAEFIX = "dok-q-";

const txt = (v) => (v == null ? "" : String(v)).trim();
const datum = (v) => (/^\d{4}-\d{2}-\d{2}/.test(txt(v)) ? txt(v).slice(0, 10) : null);
const aktiv = (d) => d && typeof d === "object" && !d.deletedAt;

/** Le nom d'une attestation, ramené à sa forme de comparaison. */
export function nachweisSchluessel(name) {
  return txt(name).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, " ").trim();
}
export function nachweisTypId(name) {
  return NACHWEIS_TYP_PRAEFIX + nachweisSchluessel(name).replace(/ /g, "-");
}

/** Le document typé d'une fiche de permis. */
export function fuehrerscheinDokument(maId, fs) {
  const f = fs && typeof fs === "object" ? fs : {};
  return {
    id: FS_DOK_PRAEFIX + maId, mitarbeiterId: maId, typId: FS_TYP_ID,
    ausgestelltAm: null, ablaufAm: datum(f.gueltigBis),
    fuehrerschein: { nummer: txt(f.nummer) || null, klasse: txt(f.klasse) || "B", privatAuto: !!f.privatAuto },
    pruefung: f.geprueftAm || f.geprueftVon
      ? { status: "geprueft", wer: txt(f.geprueftVon) || null, am: txt(f.geprueftAm) || null }
      : { status: "unklar", wer: null, am: null },
    quelle: { art: "fuhrpark", id: maId },
    clientRequestId: null, deletedAt: null, createdAt: null,
  };
}

/** Le document typé d'une attestation libre (`typId` résolu par l'appelant). */
export function nachweisDokument(q, typId) {
  return {
    id: Q_DOK_PRAEFIX + q.id, mitarbeiterId: q.maId, typId,
    ausgestelltAm: null, ablaufAm: datum(q.ablauf),
    pruefung: { status: "unklar", wer: null, am: null },
    quelle: { art: "qualis", id: q.id, von: txt(q.von) || null },
    clientRequestId: null, deletedAt: null, createdAt: null,
  };
}

/**
 *  LE PLAN DE LA REPRISE. Entrées : les trois blocs tels qu'ils sont (les
 *  valeurs KV lues) et la date de la reprise. Sortie : les blocs `verwaltung`
 *  et `personalakte` à écrire (null s'ils ne changent pas), le journal (une
 *  ligne par entrée reprise ou écartée) et les comptes. Idempotent : un
 *  document dont l'id existe déjà n'est ni recréé ni modifié.
 *
 *  CONFLIT = la même personne a déjà, pour le MÊME type, un document actif.
 *  L'échéance la plus récente gagne : si c'est l'entrée reprise, elle met à
 *  jour l'échéance du document existant (son ancienne valeur au journal) ;
 *  sinon l'entrée n'est pas reprise. Dans les deux cas, l'ancien magasin ne
 *  bouge pas.
 */
export function zusammenfuehren({ verwaltung, personalakte, fuhrpark, qualis, am = new Date().toISOString(),
  akteur = "Übernahme Dokumente & Befähigungen", mitarbeiterIds = null } = {}) {
  // Une entrée dont la personne n'a pas de fiche (`app:stammdaten`) n'est pas
  // reprise : elle reste dans l'ancien magasin, nommée au journal (« verwaist »).
  // Sans liste (banc, appelant qui ne la connaît pas), personne n'est écarté.
  const bekannt = Array.isArray(mitarbeiterIds) ? new Set(mitarbeiterIds.map(String)) : null;
  const V = verwaltung && typeof verwaltung === "object" ? verwaltung : {};
  const typen = Array.isArray(V.dokumentTypen) ? V.dokumentTypen.map((t) => ({ ...t })) : [];
  const doks = Array.isArray(V.maDokumente) ? V.maDokumente.map((d) => ({ ...d })) : [];
  const A = personalakte && typeof personalakte === "object" ? personalakte : {};
  const akte = { ...(A.dokumente && typeof A.dokumente === "object" ? A.dokumente : {}) };
  const journal = [];
  const n = { fuehrerscheine: 0, nachweise: 0, neu: 0, schon_da: 0, konflikt_neuer: 0, konflikt_aelter: 0,
    ohne_person: 0, ohne_name: 0, verwaist: 0, typen_neu: 0, dateien: 0 };
  let geaendertV = false, geaendertA = false;
  const typById = new Map(typen.map((t) => [t.id, t]));
  const typByName = new Map(typen.filter((t) => t && t.name).map((t) => [nachweisSchluessel(t.name), t]));
  const dokIds = new Set(doks.map((d) => d && d.id));

  const typSichern = (typ) => {
    if (typById.has(typ.id)) return typById.get(typ.id);
    typen.push(typ); typById.set(typ.id, typ); typByName.set(nachweisSchluessel(typ.name), typ);
    n.typen_neu += 1; geaendertV = true;
    journal.push({ art: "typ_neu", id: typ.id, name: typ.name });
    return typ;
  };

  const aufnehmen = (dok, quelle) => {
    if (dokIds.has(dok.id)) { n.schon_da += 1; return false; }
    if (!txt(dok.mitarbeiterId)) { n.ohne_person += 1; journal.push({ art: "ohne_person", quelle }); return false; }
    if (bekannt && !bekannt.has(String(dok.mitarbeiterId))) { n.verwaist += 1; journal.push({ art: "verwaist", quelle }); return false; }
    const gleich = doks.find((d) => aktiv(d) && d.mitarbeiterId === dok.mitarbeiterId && d.typId === dok.typId);
    if (gleich) {
      const alt = datum(gleich.ablaufAm), neu = dok.ablaufAm;
      if (neu && (!alt || neu > alt)) {
        n.konflikt_neuer += 1; geaendertV = true;
        journal.push({ art: "konflikt_neuer", dokId: gleich.id, maId: dok.mitarbeiterId, typId: dok.typId,
          vorher: alt, nachher: neu, quelle });
        gleich.ablaufAm = neu;
        gleich.befaehigungUebernahme = { am, quelle, ablaufVorher: alt };
        delete gleich.pruefung;   // une échéance qui bouge sans contrôle repart à « noch nicht kontrolliert »
      } else {
        n.konflikt_aelter += 1;
        journal.push({ art: "konflikt_aelter", dokId: gleich.id, maId: dok.mitarbeiterId, typId: dok.typId,
          behalten: alt, verworfen: neu, quelle });
      }
      return false;
    }
    doks.push({ ...dok, createdAt: am });
    dokIds.add(dok.id); n.neu += 1; geaendertV = true;
    journal.push({ art: "neu", dokId: dok.id, maId: dok.mitarbeiterId, typId: dok.typId, ablauf: dok.ablaufAm, quelle });
    return true;
  };

  const fsMap = fuhrpark && typeof fuhrpark === "object" && fuhrpark.fuehrerscheine
    && typeof fuhrpark.fuehrerscheine === "object" ? fuhrpark.fuehrerscheine : {};
  const fsEintraege = Object.entries(fsMap).filter(([, f]) => f && typeof f === "object");
  if (fsEintraege.length) typSichern({ ...FS_TYP, voraussetzungFuerFunktionen: [], warnungTage: [...FS_TYP.warnungTage] });
  for (const [maId, f] of fsEintraege.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
    n.fuehrerscheine += 1;
    aufnehmen(fuehrerscheinDokument(maId, f), { art: "fuhrpark", id: maId });
  }

  for (const q of (Array.isArray(qualis) ? qualis : []).filter((x) => aktiv(x) && txt(x.id))) {
    n.nachweise += 1;
    const schluessel = nachweisSchluessel(q.name);
    if (!schluessel) { n.ohne_name += 1; journal.push({ art: "ohne_name", quelle: { art: "qualis", id: q.id } }); continue; }
    const typ = typByName.get(schluessel) || typSichern({ id: nachweisTypId(q.name), name: txt(q.name),
      kategorie: "sonstiges", pflicht: false, voraussetzungFuerFunktionen: [], warnungTage: [30, 7], ausNachweis: true });
    const dok = nachweisDokument(q, typ.id);
    if (aufnehmen(dok, { art: "qualis", id: q.id }) && (txt(q.fileId) || txt(q.fname))) {
      akte[dok.id] = { ...(akte[dok.id] || {}), dateiId: txt(q.fileId) || null, fname: txt(q.fname) || null, notiz: null };
      n.dateien += 1; geaendertA = true;
    }
  }

  return {
    verwaltung: geaendertV ? { ...V, dokumentTypen: typen, maDokumente: doks } : null,
    personalakte: geaendertA ? { ...A, dokumente: akte } : null,
    journal: journal.map((z) => ({ ...z, am, akteur })),
    n,
  };
}

/** La carte { maId: fiche } lue par le Fuhrpark : celle du lieu, et l'ancienne
 *  fiche pour qui n'y est pas encore (reprise non jouée, monde de démo). */
export function fuehrerscheineSicht(alt, verwaltung) {
  const aus = { ...(alt && typeof alt === "object" ? alt : {}) };
  const doks = verwaltung && Array.isArray(verwaltung.maDokumente) ? verwaltung.maDokumente : [], gesehen = new Set();
  for (const d of doks) { // A3-lib-04 : la règle de l'écrivain (fuehrerscheinEinsetzen, fonction serveur) — `dok-fs-<maId>` gagne, sinon la PREMIÈRE pièce. Avant, la dernière gagnait : ce que le Fuhrpark écrivait restait invisible.
    if (!aktiv(d) || d.typId !== FS_TYP_ID || !txt(d.mitarbeiterId) || (gesehen.has(d.mitarbeiterId) && d.id !== FS_DOK_PRAEFIX + d.mitarbeiterId) || !gesehen.add(d.mitarbeiterId)) continue;
    const f = d.fuehrerschein && typeof d.fuehrerschein === "object" ? d.fuehrerschein : {};
    const p = d.pruefung && d.pruefung.status === "geprueft" ? d.pruefung : null;
    aus[d.mitarbeiterId] = {
      nummer: f.nummer || null, klasse: f.klasse || "B", gueltigBis: datum(d.ablaufAm),
      geprueftAm: p ? (txt(p.am).slice(0, 10) || null) : null, geprueftVon: p ? p.wer || null : null,
      privatAuto: !!f.privatAuto, dokId: d.id,
    };
  }
  return aus;
}

/** La liste « qualis » lue par les alertes de planification : les entrées
 *  libres pas encore reprises, puis celles qui vivent au lieu (documents repris
 *  d'une entrée libre, et documents des types `ausNachweis`), à la forme
 *  d'hier ({ id, maId, name, ablauf }). Une entrée tirée du lieu porte
 *  `ausDokument` ; si elle remplace une entrée libre, `ersetzt` dit laquelle.
 *  `null` reste `null` (pas encore lu). */
export function nachweisSicht(qualis, verwaltung) {
  if (!Array.isArray(qualis)) return qualis == null ? null : qualis;
  const V = verwaltung && typeof verwaltung === "object" ? verwaltung : null;
  if (!V || !Array.isArray(V.maDokumente) || !Array.isArray(V.dokumentTypen)) return qualis;
  const typen = new Map(V.dokumentTypen.filter((t) => t && t.id).map((t) => [t.id, t]));
  const abgeleitet = [];
  const ersetzt = new Set();
  for (const d of V.maDokumente) {
    if (!d || typeof d !== "object") continue;
    const qid = d.quelle && d.quelle.art === "qualis" ? txt(d.quelle.id) : "";
    const typ = typen.get(d.typId);
    if (qid) ersetzt.add(qid);   // reprise, même effacée depuis au lieu : l'entrée libre ne revient pas
    if (!aktiv(d) || !(qid || (typ && typ.ausNachweis))) continue;
    abgeleitet.push({ id: qid || d.id, maId: d.mitarbeiterId, name: (typ && typ.name) || "Nachweis",
      ablauf: datum(d.ablaufAm) || "", ausDokument: d.id, ...(qid ? { ersetzt: qid } : {}) });
  }
  if (!abgeleitet.length && !ersetzt.size) return qualis;
  return qualis.filter((q) => !(q && ersetzt.has(txt(q.id)))).concat(abgeleitet);
}

/** Ce qui s'écrit dans `state:qualis` quand un écran rend une liste issue de
 *  `nachweisSicht` : les entrées tirées du lieu n'y retournent jamais, les
 *  entrées libres qu'elles remplacent restent telles quelles et à leur place
 *  (l'ancien magasin ne se vide pas), l'ordre du magasin est gardé. */
export function qualisZumSchreiben(liste, roh) {
  if (!Array.isArray(liste)) return liste;
  const frei = liste.filter((q) => !(q && q.ausDokument));
  if (frei.length === liste.length) return liste;
  const ersetzt = new Set(liste.filter((q) => q && q.ausDokument && q.ersetzt).map((q) => String(q.ersetzt)));
  const freiIds = new Map(frei.map((q) => [q && String(q.id), q]));
  const aus = [];
  const gesetzt = new Set();
  for (const q of Array.isArray(roh) ? roh : []) {
    const id = q && String(q.id);
    if (freiIds.has(id)) { aus.push(freiIds.get(id)); gesetzt.add(id); }
    else if (ersetzt.has(id)) { aus.push(q); gesetzt.add(id); }
  }
  for (const q of frei) if (!gesetzt.has(q && String(q.id))) aus.push(q);
  return aus;
}

/** Les champs propres d'une pièce de ce lieu, nettoyés : le permis
 *  (`fuehrerschein`) et l'origine d'une pièce reprise (`quelle`). */
export function befaehigungsFelder(dok) {
  const sauber = (v) => txt(v).replace(/\s+/g, " ");
  const aus = {};
  const f = dok && dok.fuehrerschein;
  if (f && typeof f === "object") {
    aus.fuehrerschein = { nummer: sauber(f.nummer) || null, klasse: sauber(f.klasse) || "B", privatAuto: !!f.privatAuto };
  }
  const q = dok && dok.quelle;
  if (q && typeof q === "object" && ["qualis", "fuhrpark"].includes(q.art) && sauber(q.id)) {
    aus.quelle = { art: q.art, id: sauber(q.id), ...(sauber(q.von) ? { von: sauber(q.von) } : {}) };
  }
  return aus;
}

/** Le permis d'un homme posé AU LIEU — la même règle que la fonction serveur
 *  `befaehigung_fuehrerschein_setzen` (migration 20261028010000), pour la démo
 *  et le poste seul : la pièce vivante du type Führerschein de cet homme
 *  (`dok-fs-<maId>` d'abord, sinon créée), le type ajouté s'il manque, rien
 *  d'autre ne bouge. Rend `null` si le même permis est déjà posé. */
export function fuehrerscheinEinsetzen(verwaltung, maId, fs, { heute, jetzt, wer } = {}) {
  const V = verwaltung && typeof verwaltung === "object" ? verwaltung : {};
  const ma = txt(maId);
  if (!ma) throw new Error("Mitarbeiter wählen");
  const bis = txt(fs && fs.gueltigBis) || null;
  if (bis && !/^\d{4}-\d{2}-\d{2}$/.test(bis)) throw new Error("Gültig bis: Datum JJJJ-MM-TT");
  const sauber = (v) => txt(v).replace(/\s+/g, " ");
  const schein = { nummer: sauber(fs && fs.nummer) || null, klasse: sauber(fs && fs.klasse) || "B", privatAuto: !!(fs && fs.privatAuto) };
  const typen = Array.isArray(V.dokumentTypen) ? V.dokumentTypen : [];
  const doks = Array.isArray(V.maDokumente) ? V.maDokumente : [];
  let idx = -1;
  doks.forEach((d, i) => {
    if (d && typeof d === "object" && d.mitarbeiterId === ma && d.typId === FS_TYP_ID && !d.deletedAt
      && (idx < 0 || d.id === FS_DOK_PRAEFIX + ma)) idx = i;
  });
  const alt = idx < 0 ? null : doks[idx];
  if (alt && JSON.stringify(alt.fuehrerschein) === JSON.stringify(schein) && (alt.ablaufAm || null) === bis) return null;
  const neu = { ...(alt || { id: FS_DOK_PRAEFIX + ma, mitarbeiterId: ma, typId: FS_TYP_ID, ausgestelltAm: null,
    createdAt: jetzt || new Date().toISOString(), quelle: { art: "fuhrpark", id: ma } }),
  ablaufAm: bis, fuehrerschein: schein,
  pruefung: { status: "geprueft", wer: txt(wer) || "Fuhrpark", am: heute || new Date().toISOString().slice(0, 10) } };
  return { ...V,
    dokumentTypen: typen.some((t) => t && t.id === FS_TYP_ID) ? typen : [...typen, { ...FS_TYP, voraussetzungFuerFunktionen: [], warnungTage: [...FS_TYP.warnungTage] }],
    maDokumente: idx < 0 ? [...doks, neu] : doks.map((d, i) => (i === idx ? neu : d)) };
}
