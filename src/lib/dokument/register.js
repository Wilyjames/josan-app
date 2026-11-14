// ============================================================
//  K1 · 01.10.2026 — LE REGISTRE DES DOCUMENTS : LE MODÈLE.
//  (Concept Datencenter, clause 267, version 3, §5, §5.1, §7, §13.)
//
//  Wortlaut 267 : « le datacenter … est la source de tout les document de tout
//  les abteilung .. chaque autre abteilung n ont plus a faire des copie
//  particulier mais pointe juste leur zeiger dans le document sur le
//  datencenter ». K0 a posé la LECTURE (`leser.js`, un contrat sur les sources
//  d'aujourd'hui). K1 pose l'IDENTITÉ : une fiche par document, ses versions,
//  ses fichiers, et le Zeiger comme objet à part entière.
//
//  ============================================================
//  CE FICHIER NE GÉNÉRALISE PAS UN SECOND MODÈLE (concept §5). `objekt.js`
//  reste le modèle des documents SORTANTS (sept états, couches de vérité,
//  signatures, gel) ; le registre ne le recopie pas et ne le remplace pas : il
//  l'ENVELOPPE. Un Ausgangsdokument entre au registre PAR SA `wurzel`, celle
//  que `objekt.js` lui a déjà donnée, « sans réémission » (§13) ; sa fiche
//  pointe sur sa source et n'en devient pas une copie concurrente.
//
//  ============================================================
//  POURQUOI L'IDENTITÉ SE CALCULE, ET NE SE TIRE PAS AU SORT.
//  Le semis du §12 « tient une correspondance durable entre l'identifiant
//  historique (`quelleId`) et la `wurzel` » et « le rejouer ne crée ni document
//  ni version ». Un identifiant tiré au hasard obligerait à relire cette
//  correspondance pour savoir si une pièce est déjà inscrite ; un semis
//  interrompu au milieu (la leçon de l'import Excel du 16.09 : un échec partiel
//  ne s'annonce pas comme une production intacte) laisserait alors des doublons
//  au deuxième passage. `registerWurzel` la CALCULE donc, sans horloge et sans
//  hasard : le même centre rend deux fois la même `wurzel`.
//
//  ET POURQUOI LA CLÉ D'UNE RÉUNION EST LE FICHIER. Les fiches LN (ou
//  Rechnung) qui portent le même `fileId` sur plusieurs Kästen sont UN papier
//  (C1) : leur `wurzel` est celle du fichier, et chaque fiche d'origine n'y
//  ajoute qu'un Zeiger. Un Kasten de plus ne fait donc pas un document de plus,
//  ni au premier passage ni au rejeu.
//
//  ============================================================
//  LA RÈGLE QUI TIENT LE MODÈLE, comme partout ici : `null` veut dire inconnu,
//  `[]` veut dire connu et vide. Rien n'est rempli par défaut, aucun `x || {}`
//  ne vient cacher un manque, et un rôle ou une nature d'objet que ce fichier
//  ne connaît pas est REFUSÉ par son nom au lieu d'être rangé en silence.
//
//  Logique pure : aucune I/O, aucune horloge, aucun React. Les horodatages et
//  les auteurs viennent de la porte (`registerRepository`), jamais d'ici.
// ============================================================

/** La version du MODÈLE du registre (pas celle du contrat de lecture, qui
 *  vit dans `leser.js` sous `LESER_VERSION`). */
export const REGISTER_MODELL_VERSION = 1;

/** Les rôles d'un fichier dans son document (concept §5). */
export const DATEI_ROLLEN = ["original", "ausgabe", "rueckgabe", "vorschau"];

/** Les sens d'un Zeiger (concept §5.1). Un lien générique ne suffit pas à
 *  établir une preuve : c'est la `rolle` qui dit ce que le lien affirme. */
export const ZEIGER_ROLLEN = ["betrifft", "weistNach", "decktSchichten", "rueckgabeVon", "anlageZu", "ersetzt"];

/** Les natures d'objet qu'un Zeiger peut viser (concept §5.1). `kasten` n'est
 *  qu'un repère de compatibilité, résolu vers ses `sids` quand la semaine est
 *  connue : l'identité ne suit plus la position (C5). */
export const ZIEL_ARTEN = ["person", "fahrzeug", "unterkunft", "akte", "schicht", "kasten", "rechnung", "beleg", "antrag", "dokument"];

/** D'où vient un Zeiger. `quelle` : le rattachement que la source portait
 *  déjà (un fait métier saisi). `hand` : un humain l'a posé par la porte.
 *  `vorschlag` : l'app l'a proposé (concept §10) et il n'est pas confirmé. */
export const ZEIGER_HERKUNFT = ["quelle", "hand", "vorschlag"];

/** Le traitement d'une pièce, repris tel quel de `state:dateien_status`
 *  (concept §5 : les états restent séparés). `uneinheitlich` n'est pas un
 *  état saisi : c'est ce que dit une réunion de fiches qui ne s'accordent pas. */
export const BEARBEITUNG = ["neu", "in_bearbeitung", "bearbeitet", "archiviert", "uneinheitlich"];

/** Les refus du registre, nommés. Un refus exige son motif (règle de la
 *  maison) : aucune porte ne rend `false` tout court. */
export const REGISTER_REFUS = {
  ohne_wurzel: "Ohne Dokument-Wurzel geht nichts ins Register.",
  ohne_ziel: "Ein Zeiger braucht ein Ziel: Art und Kennung.",
  ziel_art_unbekannt: "Diese Zielart kennt das Register nicht.",
  zeiger_rolle_unbekannt: "Diesen Sinn eines Zeigers kennt das Register nicht.",
  datei_rolle_unbekannt: "Diese Dateirolle kennt das Register nicht.",
  zeiger_geschlossen: "Dieser Zeiger ist geschlossen: er wird nicht noch einmal geschlossen.",
  ohne_grund: "Das Schließen eines Zeigers braucht seinen Grund.",
  version_unbekannt: "Diese Version trägt das Dokument nicht.",
  schon_im_register: "Dieses Dokument ist schon im Register: der Lauf legt es nicht zweimal an.",
  fiche_in_gebrauch: "Auf dieses Dokument zeigt mindestens ein Zeiger: ein benutzter Registereintrag wird nicht zurückgenommen.",
};

/** Un refus NOMMÉ. `null` n'est jamais un refus : c'est l'autorisation.
 *  (La même forme que `objekt.js#refus`, pour que les écrans n'aient qu'une
 *  façon de lire un refus.) */
export const refus = (code, extra) => ({
  code,
  text: REGISTER_REFUS[code] || String(code),
  ...(extra && typeof extra === "object" ? extra : {}),
});

const txt = (v) => String(v == null ? "" : v).trim();
const listeOderNull = (v) => (Array.isArray(v) ? v.filter((x) => x != null) : null);
const objektOderNull = (v) => (v && typeof v === "object" && !Array.isArray(v) ? { ...v } : null);
const zahlOderNull = (v) => (v == null || v === "" || Number.isNaN(Number(v)) ? null : Number(v));

// ------------------------------------------------------------
//  L'IDENTITÉ
// ------------------------------------------------------------

/** Les modules dont deux lignes du centre peuvent être le MÊME papier porté
 *  par plusieurs Kästen (C1) : la fiche LN et la Rechnung, écrites une fois
 *  par Kasten avec le même fichier. */
export const KOPIE_MODULE = new Set(["ln", "re"]);

/** Un identifiant du monde rendu sûr pour une clé : ni espace, ni caractère
 *  qui changerait de forme d'un magasin à l'autre. La longueur est bornée pour
 *  qu'une clé aberrante ne fasse pas une `wurzel` sans fin ; la coupe garde la
 *  FIN de l'identifiant (le discriminant y est, « ln:2026-W40|3|2 »). */
const sauber = (s) => {
  const t = txt(s).replace(/\s+/g, "_");
  return t.length > 160 ? t.slice(t.length - 160) : t;
};

/**
 *  LA `wurzel` D'UNE ENTRÉE DU LECTEUR, calculée (voir l'en-tête).
 *  Trois cas, dans cet ordre :
 *   ① la pièce a DÉJÀ une identité posée (`wurzelArt: "persistent"`, un
 *     Ausgangsdokument) : on la garde telle quelle, sans réémission (§13) ;
 *   ② c'est un papier porté par plusieurs Kästen (module de copie, un fichier
 *     connu, source vivante) : son identité est celle du FICHIER ;
 *   ③ sinon : son identité est celle de son identifiant historique.
 *  Rend `null` quand il n'y a rien à nommer : un appelant ne doit pas
 *  inventer une `wurzel`, il doit dire qu'il n'en a pas.
 */
export function registerWurzel(eintrag) {
  if (!eintrag || typeof eintrag !== "object") return null;
  if (eintrag.wurzelArt === "persistent") return txt(eintrag.wurzel) || null;
  const modul = txt(eintrag.herkunft && eintrag.herkunft.modul);
  const verloren = !!(eintrag.herkunft && eintrag.herkunft.quelleVerloren);
  const datei = eintrag.dateien && eintrag.dateien[0] ? txt(eintrag.dateien[0].dateiId) : "";
  // Une source disparue ne se réunit pas par son fichier : sans sa source, on
  // ne sait plus à quel papier vivant elle appartient (même règle qu'en K0).
  if (KOPIE_MODULE.has(modul) && datei && !verloren) return `dr:datei:${sauber(datei)}`;
  const q = txt(eintrag.wurzel) || (eintrag.herkunft ? txt(eintrag.herkunft.quelleId) : "");
  return q ? `dr:q:${sauber(q)}` : null;
}

/** L'identifiant d'un Zeiger : la `wurzel`, l'objet visé, le sens. Deux fois
 *  le même rattachement est le même Zeiger, au premier passage comme au rejeu.
 *  (La même formule que K0 employait pour réunir ses Zeiger dérivés : elle
 *  vit ICI, une seule fois, et `leser.js` l'importe.) */
export function zeigerId(wurzel, ziel, rolle) {
  const w = txt(wurzel);
  const art = txt(ziel && ziel.art);
  const id = txt(ziel && ziel.id);
  if (!w || !art || !id) return null;
  return `${w}>${art}:${id}>${txt(rolle)}`;
}

/** L'identifiant d'une version du registre, calculé lui aussi : la `wurzel` et
 *  le numéro. Un Ausgangsdokument garde en revanche l'identifiant que
 *  `objekt.js` lui a donné (il est passé en `versionId`). */
export const registerVersionId = (wurzel, nr) => `${txt(wurzel)}#v${Number(nr) > 0 ? Number(nr) : 1}`;

// ------------------------------------------------------------
//  LES FORMES NORMALES. Elles RANGENT, elles ne remplissent pas.
// ------------------------------------------------------------

/** Un fichier de la version : ses octets vivent sous `file:<id>`, jamais ici.
 *  `sha256` à `null` veut dire « pas encore pesé » (une pièce d'avant K0), ce
 *  que le Nachweis-Paket déclare au lieu de le taire. */
export function normDatei(d) {
  if (!d || typeof d !== "object") return null;
  const dateiId = txt(d.dateiId);
  if (!dateiId) return null;
  const rolle = dateiRolleLesen(d.rolle); // n°57 : casse pliée ; absent → « original » (fin de fichier)
  return {
    dateiId,
    rolle: DATEI_ROLLEN.includes(rolle) ? rolle : null, // n°57 : inconnu reste inconnu, jamais promu original
    format: txt(d.format) || null,
    groesse: zahlOderNull(d.groesse),
    sha256: txt(d.sha256) || txt(d.hash) || null,
  };
}

/** La période couverte. Jamais déduite du jour de dépôt (concept §9) : ce que
 *  la source ne dit pas reste `null`. */
export function normLeistung(l) {
  if (!l || typeof l !== "object") return null;
  const von = txt(l.von) || null;
  const bis = txt(l.bis) || null;
  const sids = listeOderNull(l.sids);
  const tage = listeOderNull(l.tage);
  if (!von && !bis && !(sids && sids.length) && !(tage && tage.length)) return null;
  return { von, bis, sids: sids || [], tage: tage && tage.length ? tage.map(txt) : null };
}

/** Une version du document. Son `zustand` est celui de l'objet sortant quand
 *  il y en a un (les sept états de `objekt.js`) ; une pièce entrante n'en a
 *  pas, et `null` le dit. */
export function normVersion(v) {
  if (!v || typeof v !== "object") return null;
  const versionId = txt(v.versionId) || txt(v.id);
  if (!versionId) return null;
  const dateien = Array.isArray(v.dateien) ? v.dateien.map(normDatei).filter(Boolean) : null;
  const g = objektOderNull(v.gueltig);
  // DÉCISION 27 du 01.10.2026 : « émis le » et « déposé le » sont deux dates,
  // et la version porte les deux. `quelleFeld` sépare les trois états : une
  // émission connue, une émission que la source devrait dire et ne dit pas,
  // et une source qui n'a pas de notion d'émission. Jamais la date de dépôt
  // à la place de l'émission.
  const a = objektOderNull(v.ausgestellt);
  return {
    versionId,
    version: Number(v.version) > 0 ? Number(v.version) : 1,
    vorgaenger: txt(v.vorgaenger) || null,
    dateien: dateien || [],
    leistung: normLeistung(v.leistung),
    eingangAm: txt(v.eingangAm) || null,
    ausgestellt: a ? { am: txt(a.am) || null, quelleFeld: txt(a.quelleFeld) || null } : null,
    gueltig: g ? { von: txt(g.von) || null, bis: txt(g.bis) || null, quelleFeld: txt(g.quelleFeld) || null,
      // K2 : « sans échéance » (Q28) est un fait de la source, pas un vide.
      ...(g.unbefristet === true ? { unbefristet: true } : {}) } : null,
    zustand: txt(v.zustand) || null,
    erstelltAm: txt(v.erstelltAm) || null,
    erstelltVon: txt(v.erstelltVon) || null,
  };
}

/** Un Zeiger (concept §5.1). Il vit dans le Datencenter, pas dans le domaine.
 *  `bestaetigt: false` est une PROPOSITION : elle se montre, et elle ne compte
 *  jamais dans une couverture (§5.1). Un retrait CLÔT le lien, il ne l'efface
 *  pas (`geschlossenAm`, `grund`). */
export function normZeiger(z) {
  if (!z || typeof z !== "object") return null;
  const wurzel = txt(z.wurzel);
  const art = txt(z.ziel && z.ziel.art);
  const id = txt(z.ziel && z.ziel.id);
  if (!wurzel || !art || !id) return null;
  const rolle = txt(z.rolle);
  const herkunft = txt(z.herkunft);
  const zr = objektOderNull(z.zeitraum);
  const sids = listeOderNull(z.sids);
  return {
    id: txt(z.id) || zeigerId(wurzel, { art, id }, rolle),
    wurzel,
    ziel: { art, id },
    rolle: ZEIGER_ROLLEN.includes(rolle) ? rolle : null,
    // `aktuel` ou l'identifiant exact d'une version, pour une signature, une
    // acceptation ou un paquet d'audit : une version neuve ne remplace jamais
    // en silence la preuve d'une décision passée (§5.1).
    version: txt(z.version) || "aktuell",
    zeitraum: zr ? { von: txt(zr.von) || null, bis: txt(zr.bis) || null } : null,
    sids: sids ? sids.map(txt).filter(Boolean) : null,
    gesetztVon: txt(z.gesetztVon) || null,
    gesetztAm: txt(z.gesetztAm) || null,
    bestaetigt: z.bestaetigt === true,
    herkunft: ZEIGER_HERKUNFT.includes(herkunft) ? herkunft : null,
    // L'état de la fiche d'origine pour CET usage : un LN accepté sur un
    // Kasten et refusé sur un autre ne devient pas « accepté » tout court.
    stand: txt(z.stand) || null,
    geschlossenAm: txt(z.geschlossenAm) || null,
    geschlossenVon: txt(z.geschlossenVon) || null,
    grund: txt(z.grund) || null,
    // K3 · 01.10.2026 : LES INDICES D UNE PROPOSITION (`herkunft: "vorschlag"`),
    // NOMMÉS ET MONTRÉS, jamais un score nu (concept §10). La clé n existe que
    // quand il y en a : un Zeiger saisi garde exactement sa forme de K1.
    ...(Array.isArray(z.indizien) && z.indizien.length
      ? { indizien: z.indizien.filter((i) => i && txt(i.art)).map((i) => ({ art: txt(i.art), text: txt(i.text) || null,
        werte: i.werte && typeof i.werte === "object" ? { ...i.werte } : null })) }
      : {}),
  };
}

/** La fiche du registre. Elle ne porte aucun octet et aucune couche
 *  d'affichage : le nom affiché, la catégorie choisie et la corbeille restent
 *  dans `state:datencenter` (concept §2.3, « la couche d'affichage reste hors
 *  du métier »). */
export function normRegisterDokument(d) {
  if (!d || typeof d !== "object") return null;
  const wurzel = txt(d.wurzel);
  if (!wurzel) return null;
  const versionen = Array.isArray(d.versionen) ? d.versionen.map(normVersion).filter(Boolean) : null;
  const h = objektOderNull(d.herkunft);
  const z = objektOderNull(d.zustand);
  const quelleIds = h ? listeOderNull(h.quelleIds) : null;
  const liste = versionen || [];
  const aktuell = txt(d.aktuelleVersionId)
    || (liste.length ? liste.slice().sort((a, b) => a.version - b.version)[liste.length - 1].versionId : null);
  const bearbeitung = z ? txt(z.bearbeitung) : "";
  return {
    wurzel,
    modellVersion: Number(d.modellVersion) > 0 ? Number(d.modellVersion) : REGISTER_MODELL_VERSION,
    // La catégorie vient de l'origine, jamais d'une saisie (concept §2.1).
    kategorie: txt(d.kategorie) || null,
    typ: txt(d.typ) || null,
    richtung: d.richtung === "ausgang" ? "ausgang" : "eingang",
    name: txt(d.name) || null,
    // L'autorité métier de la pièce, quand le métier l'a nommée. Inconnue
    // reste inconnue : le registre n'en invente pas (concept §15 ⑤).
    verantwortlich: txt(d.verantwortlich) || null,
    versionen: liste,
    aktuelleVersionId: aktuell,
    herkunft: {
      modul: h ? txt(h.modul) || null : null,
      // Les anciens liens restent résolus par là (§13), et c'est aussi ce qui
      // rend le semis rejouable : une pièce déjà inscrite se reconnaît.
      quelleIds: quelleIds ? quelleIds.map(txt).filter(Boolean) : [],
      view: h ? txt(h.view) || null : null,
      quelleVerloren: !!(h && h.quelleVerloren),
    },
    zustand: {
      bearbeitung: BEARBEITUNG.includes(bearbeitung) ? bearbeitung : "neu",
      notiz: z ? txt(z.notiz) || null : null,
      // L'état de l'objet sortant (les sept états), inconnu pour une entrante.
      objekt: z ? txt(z.objekt) || null : null,
      jeQuelle: z ? objektOderNull(z.jeQuelle) : null,
    },
    erstelltAm: txt(d.erstelltAm) || null,
    erstelltVon: txt(d.erstelltVon) || null,
    geaendertAm: txt(d.geaendertAm) || null,
    // L'effacement de l'Art. 17 laisse un SQUELETTE : la fiche reste, son
    // contenu part (concept §7). Ce que le squelette peut encore dire est une
    // décision du DSB : le registre ne la prend pas, il garde la marque.
    skelett: d.skelett === true,
    geloescht: d.geloescht === true,
  };
}

/** La version qui fait foi aujourd'hui, ou `null` si la fiche n'en a aucune. */
export function aktuelleRegisterVersion(fiche) {
  const f = normRegisterDokument(fiche);
  if (!f || !f.versionen.length) return null;
  return f.versionen.find((v) => v.versionId === f.aktuelleVersionId) || null;
}

// ------------------------------------------------------------
//  LE SEMIS (concept §12) : d'une entrée du lecteur à une fiche.
//  Pur, idempotent, en AJOUT : il ne crée ni document ni version au rejeu, et
//  il n'écrase jamais une fiche entière par dessus l'ancienne.
// ------------------------------------------------------------

/**
 *  La fiche et les Zeiger que PORTE une entrée du lecteur (K0). Rend
 *    { wurzel, fiche, zeiger[] }
 *  ou `null` quand l'entrée n'a rien à nommer. Les horodatages viennent de
 *  l'appelant (`jetzt`, `von`) : ce fichier ne lit pas l'horloge.
 */
export function ausLeserEintrag(eintrag, { jetzt = null, von = null } = {}) {
  if (!eintrag || typeof eintrag !== "object") return null;
  const wurzel = registerWurzel(eintrag);
  if (!wurzel) return null;
  const persistent = eintrag.wurzelArt === "persistent";
  const versionId = persistent && txt(eintrag.versionId) ? txt(eintrag.versionId) : registerVersionId(wurzel, eintrag.version || 1);
  const version = normVersion({
    versionId,
    version: eintrag.version || 1,
    vorgaenger: null,
    dateien: eintrag.dateien,
    leistung: eintrag.leistung,
    eingangAm: eintrag.eingangAm,
    ausgestellt: eintrag.ausgestellt,
    gueltig: eintrag.gueltig,
    zustand: eintrag.zustand && eintrag.zustand.objekt,
    erstelltAm: eintrag.eingangAm || null,
    erstelltVon: null,
  });
  const fiche = normRegisterDokument({
    wurzel,
    kategorie: eintrag.kategorie,
    typ: eintrag.typ,
    richtung: eintrag.richtung,
    name: eintrag.name,
    versionen: version ? [version] : [],
    aktuelleVersionId: persistent && txt(eintrag.aktuelleVersionId) ? txt(eintrag.aktuelleVersionId) : (version ? version.versionId : null),
    herkunft: {
      modul: eintrag.herkunft && eintrag.herkunft.modul,
      quelleIds: (eintrag.herkunft && eintrag.herkunft.quelleIds) || [],
      view: eintrag.herkunft && eintrag.herkunft.view,
      quelleVerloren: !!(eintrag.herkunft && eintrag.herkunft.quelleVerloren),
    },
    zustand: eintrag.zustand,
    erstelltAm: jetzt,
    erstelltVon: von,
    geaendertAm: jetzt,
    geloescht: eintrag.geloescht,
  });
  const zeiger = (eintrag.zeiger || [])
    // L'IDENTIFIANT SE RECALCULE SUR LA RACINE DU REGISTRE. Le Zeiger lu porte
    // celui que la lecture lui avait donné, bâti sur l'identité de la SOURCE
    // (`ln:<clé>>kasten:…`) ; le garder ici rendrait le lien introuvable par
    // `zeigerId(wurzel, …)`, donc inclosable (mesuré au banc : la porte
    // répondait « ohne_ziel » à un retrait de rattachement).
    .map((z) => normZeiger({ ...z, id: null, wurzel, herkunft: txt(z.herkunft) || "quelle" }))
    .filter((z) => z && z.rolle && ZIEL_ARTEN.includes(z.ziel.art));
  return { wurzel, fiche, zeiger };
}

/**
 *  LA FUSION D'UNE FICHE DANS LE REGISTRE, en ajout pur.
 *  Rend `{ fiche, neu, geaendert }`. Au rejeu d'un semis, `neu` est faux et
 *  `geaendert` l'est aussi quand rien n'a changé : c'est ainsi que le semis
 *  « compte, source par source, les pièces lues, inscrites et laissées à
 *  vérifier » sans écrire une seconde fois.
 *
 *  CE QUE LA FUSION N'ÉCRASE JAMAIS : l'`erstelltAm` et l'`erstelltVon` de
 *  l'inscription première, une version déjà inscrite (ses octets ont été pesés
 *  au dépôt : un semis ne recalcule pas une empreinte par dessus), et le
 *  `verantwortlich` posé par une porte. Ce qu'elle AJOUTE : une version
 *  inconnue, un `quelleId` de plus, une empreinte qui manquait.
 */
export function ficheVereinen(alt, neuFiche) {
  const n = normRegisterDokument(neuFiche);
  if (!n) return null;
  const a = normRegisterDokument(alt);
  if (!a) return { fiche: n, neu: true, geaendert: true };

  const versionen = a.versionen.slice();
  let geaendert = false;
  for (const v of n.versionen) {
    const i = versionen.findIndex((x) => x.versionId === v.versionId);
    if (i < 0) { versionen.push(v); geaendert = true; continue; }
    // Une empreinte ABSENTE se complète ; une empreinte PRÉSENTE ne se
    // remplace pas (un contenu changé est une divergence, pas une mise à jour :
    // c'est le Nachweis-Paket qui la déclare, `empreinte_abweichend`).
    const dateien = versionen[i].dateien.map((d) => {
      if (d.sha256) return d;
      const frais = (v.dateien || []).find((x) => x.dateiId === d.dateiId && x.rolle === d.rolle);
      if (!frais || !frais.sha256) return d;
      geaendert = true;
      return { ...d, sha256: frais.sha256 };
    });
    const fehlende = (v.dateien || []).filter((x) => !dateien.some((d) => d.dateiId === x.dateiId && d.rolle === x.rolle));
    if (fehlende.length) geaendert = true;
    versionen[i] = { ...versionen[i], dateien: [...dateien, ...fehlende] };
  }

  const quelleIds = a.herkunft.quelleIds.slice();
  for (const q of n.herkunft.quelleIds) if (!quelleIds.includes(q)) { quelleIds.push(q); geaendert = true; }

  // Deux fiches d'origine qui ne s'accordent pas sur le traitement se disent
  // « uneinheitlich » au lieu que l'une efface l'autre (la règle de K0).
  const bearbeitung = a.zustand.bearbeitung === n.zustand.bearbeitung ? a.zustand.bearbeitung : "uneinheitlich";
  if (bearbeitung !== a.zustand.bearbeitung) geaendert = true;
  const jeQuelle = { ...(a.zustand.jeQuelle || {}), ...(n.zustand.jeQuelle || {}) };

  //  BUGS-947/S055-7 — LA FICHE CHANGEAIT SANS LE DIRE. `geaendert` ne se
  //  levait que pour les versions, les quelleIds et le traitement. Or une
  //  pièce qui SORT de la corbeille change, et un champ ABSENT qui se complète
  //  change aussi : la fiche rendait `geaendert: false` et `geaendertAm`
  //  restait celui d'avant, donc le semis la comptait « laissée telle quelle »
  //  et personne ne voyait la correction passer.
  const geloescht = a.geloescht && n.geloescht;
  if (geloescht !== a.geloescht) geaendert = true;
  for (const feld of ["kategorie", "typ", "name", "verantwortlich"]) {
    if (!a[feld] && n[feld]) geaendert = true;
  }

  //  BUGS-947/S055-8, S056-1 — LE POINTEUR DE VERSION COURANTE NE BOUGEAIT
  //  JAMAIS. `normRegisterDokument` remplit `aktuelleVersionId` dès qu'il y a
  //  des versions, donc `a.aktuelleVersionId || n.aktuelleVersionId` gardait
  //  toujours l'ancienne : une v2 fusionnée entrait dans `versionen` et ne
  //  devenait jamais la courante. L'écran continuait d'ouvrir la v1.
  const hoechste = versionen.slice().sort((x, y) => x.version - y.version).pop() || null;
  const aktuelleVersionId = (hoechste && hoechste.versionId) || a.aktuelleVersionId || n.aktuelleVersionId;
  if (aktuelleVersionId !== a.aktuelleVersionId) geaendert = true;

  const fiche = normRegisterDokument({
    ...a,
    // Le nom, la catégorie et le type de la fiche première tiennent ; une
    // valeur ABSENTE se complète par la nouvelle, jamais l'inverse.
    kategorie: a.kategorie || n.kategorie,
    typ: a.typ || n.typ,
    name: a.name || n.name,
    verantwortlich: a.verantwortlich || n.verantwortlich,
    versionen,
    aktuelleVersionId,
    herkunft: { ...a.herkunft, quelleIds },
    zustand: { ...a.zustand, bearbeitung, jeQuelle: Object.keys(jeQuelle).length ? jeQuelle : null },
    // Une pièce à la corbeille le reste tant que les DEUX la disent : la
    // corbeille est un état de l'affichage, et une fiche vivante ne se
    // supprime pas parce qu'une de ses copies l'était.
    geloescht,
    geaendertAm: geaendert ? n.geaendertAm || a.geaendertAm : a.geaendertAm,
  });
  return { fiche, neu: false, geaendert };
}

/**
 *  LA FUSION D'UN ZEIGER, en ajout pur elle aussi. Rend
 *  `{ zeiger, neu, geaendert }`. Deux rattachements du même sens vers le même
 *  objet sont UN Zeiger : leurs Schichten s'additionnent, et deux états
 *  différents se disent « uneinheitlich ».
 *
 *  UN ZEIGER FERMÉ NE SE RÉOUVRE PAS PAR UN SEMIS. Le retrait d'un lien est
 *  une décision humaine avec son motif (§7 `zeigerSchliessen`) ; un semis qui
 *  relit la source d'où ce lien venait ne doit pas la défaire en silence.
 */
export function zeigerVereinen(alt, neuZeiger) {
  const n = normZeiger(neuZeiger);
  if (!n || !n.rolle) return null;
  const a = normZeiger(alt);
  if (!a) return { zeiger: n, neu: true, geaendert: true };
  if (a.geschlossenAm) return { zeiger: a, neu: false, geaendert: false };
  const sids = a.sids || n.sids ? [...new Set([...(a.sids || []), ...(n.sids || [])])] : null;
  const stand = a.stand === n.stand ? a.stand : "uneinheitlich";
  const am = [a.gesetztAm, n.gesetztAm].filter(Boolean).sort();
  // Une proposition confirmée le reste ; une confirmation ne se retire pas par
  // un semis (elle se retire par la porte, avec son motif).
  const bestaetigt = a.bestaetigt || n.bestaetigt;
  const zeiger = normZeiger({
    ...a,
    sids, stand, bestaetigt,
    gesetztAm: am[0] || null,
    gesetztVon: a.gesetztVon || n.gesetztVon,
    zeitraum: a.zeitraum || n.zeitraum,
    // K3 : les indices d une proposition voyagent avec elle ; un rejeu ne les
    // efface pas, une proposition reçue avec ses indices les apporte.
    ...(a.indizien ? {} : (n.indizien ? { indizien: n.indizien } : {})),
  });
  const geaendert = JSON.stringify(zeiger) !== JSON.stringify(a);
  return { zeiger, neu: false, geaendert };
}

/** Le retrait d'un rattachement : il CLÔT le lien avec son motif. Rend un
 *  refus nommé quand le motif manque ou que le lien est déjà clos. */
export function zeigerSchliessen(zeiger, { jetzt = null, von = null, grund = "" } = {}) {
  const z = normZeiger(zeiger);
  if (!z) return { refus: refus("ohne_ziel") };
  if (z.geschlossenAm) return { refus: refus("zeiger_geschlossen", { id: z.id }) };
  if (!txt(grund)) return { refus: refus("ohne_grund", { id: z.id }) };
  return { zeiger: normZeiger({ ...z, geschlossenAm: jetzt, geschlossenVon: von, grund: txt(grund) }) };
}

/** Un Zeiger compte-t-il encore ? (ouvert) */
export const zeigerOffen = (z) => !!z && !z.geschlossenAm;

/** Un Zeiger PROUVE-t-il quelque chose ? Ouvert ET confirmé : « une
 *  proposition non confirmée ne compte jamais dans la couverture » (§5.1). */
export const zeigerBeweisend = (z) => zeigerOffen(z) && z.bestaetigt === true;

// ------------------------------------------------------------
//  LA PASSERELLE (concept §13) : les anciennes formes restent lisibles.
// ------------------------------------------------------------

/**
 *  LE REGISTRE ET LES SOURCES, LUS ENSEMBLE ET SANS DOUBLON.
 *
 *  Tant que la bascule n'est pas décidée (`app_config.read_from`, décision ① de
 *  Proprietaire), `sammleDokumente` continue de servir le centre. Une pièce inscrite
 *  au registre est donc lue DEUX fois : par sa source et par sa fiche. Cette
 *  fonction tranche en faveur du registre, par les `quelleIds` de la fiche :
 *  l'entrée de la source disparaît, la fiche prend sa place, et l'identité
 *  rendue devient `persistent`.
 *
 *  CE QU'ELLE NE FAIT PAS. Elle n'invente aucune entrée : une fiche dont la
 *  source a disparu reste rendue (le registre en est désormais l'autorité), et
 *  une source qu'aucune fiche ne réclame reste rendue telle quelle. L'ORDRE du
 *  centre ne change pas : la fiche se pose là où était sa première source.
 */
export function verschmelzeMitRegister(leserEintraege, register = [], zeigerListe = []) {
  const fiches = (register || []).map(normRegisterDokument).filter(Boolean);
  if (!fiches.length) return (leserEintraege || []).filter(Boolean);
  const zeigerJeWurzel = new Map();
  for (const z of (zeigerListe || []).map(normZeiger).filter(Boolean)) {
    if (!zeigerJeWurzel.has(z.wurzel)) zeigerJeWurzel.set(z.wurzel, []);
    zeigerJeWurzel.get(z.wurzel).push(z);
  }
  // Quelle fiche réclame quel identifiant historique.
  const jeQuelle = new Map();
  for (const f of fiches) {
    for (const q of f.herkunft.quelleIds) if (!jeQuelle.has(q)) jeQuelle.set(q, f.wurzel);
    if (!jeQuelle.has(f.wurzel)) jeQuelle.set(f.wurzel, f.wurzel);
  }
  const ficheVon = new Map(fiches.map((f) => [f.wurzel, f]));
  const gesetzt = new Set();
  const out = [];
  for (const e of leserEintraege || []) {
    if (!e) continue;
    const ids = [e.wurzel, ...((e.herkunft && e.herkunft.quelleIds) || [])];
    const treffer = ids.map((q) => jeQuelle.get(q)).find(Boolean);
    if (!treffer) { out.push(e); continue; }
    // UNE VERSION EST UNE ENTRÉE À ELLE (la règle de K0 : la v1 signée et la
    // v2 corrigée sont deux papiers, qui ne partagent que leur racine). La
    // réunion se fait donc par racine ET version : deux copies d'un même
    // papier (défaut C1) n'ont pas de version propre et se réunissent, deux
    // versions d'un document restent deux entrées.
    const schluessel = `${treffer}|${txt(e.versionId)}`;
    if (gesetzt.has(schluessel)) continue;
    gesetzt.add(schluessel);
    gesetzt.add(treffer);
    out.push(alsLeserEintrag(ficheVon.get(treffer), zeigerJeWurzel.get(treffer) || null, e));
  }
  // Les fiches que les sources n'ont pas montrées (source disparue, ou pièce
  // née au registre) : elles existent, elles se rendent.
  for (const f of fiches) {
    if (gesetzt.has(f.wurzel)) continue;
    out.push(alsLeserEintrag(f, zeigerJeWurzel.get(f.wurzel) || null, null));
  }
  return out;
}

/** LA VALIDITÉ RENDUE PAR LA PASSERELLE. Celle de la version inscrite ; mais
 *  une version semée AVANT que le lecteur ne dise « sans échéance » (Q28) a une
 *  validité vide, et la rendre telle quelle ferait d'un Arbeitsvertrag une
 *  pièce « à vérifier » que la porte de planification accepte. Dans ce cas
 *  seul, la source vivante complète : elle sait ce que la version ignorait. */
function gueltigDerPassage(v, q) {
  const leer = { von: null, bis: null, quelleFeld: null };
  const g = v && v.gueltig ? v.gueltig : null;
  const qg = q && q.gueltig && typeof q.gueltig === "object" ? q.gueltig : null;
  const nichtsGesagt = !g || (!g.von && !g.bis && g.unbefristet !== true);
  if (nichtsGesagt && qg && qg.unbefristet === true) return { ...qg };
  return g ? g : leer;
}

/**
 *  UNE FICHE RENDUE DANS LE CONTRAT DU LECTEUR (`leser.js` §6), pour qu'aucun
 *  écran n'ait à savoir si la pièce vient du registre ou de sa source. La
 *  couche d'affichage, elle, reste celle de la source : la fiche ne la porte
 *  pas, et `anzeige` est donc reprise de l'entrée lue quand il y en a une.
 */
export function alsLeserEintrag(fiche, zeiger = null, quelleEintrag = null) {
  const f = normRegisterDokument(fiche);
  if (!f) return null;
  const q = quelleEintrag && typeof quelleEintrag === "object" ? quelleEintrag : null;
  // L'entrée rend LA VERSION QUE LA SOURCE MONTRAIT quand elle en nommait une
  // (sinon un écran qui ouvrait la v1 recevrait la v2) ; sans source, celle qui
  // fait foi aujourd'hui.
  // l-revue-b (11.11.2026) · LENTEUR — `aktuelleRegisterVersion(f)` normalise la
  // fiche UNE SECONDE FOIS (versions et fichiers compris) alors qu'elle est
  // déjà normalisée juste au dessus, et `verschmelzeMitRegister` l'avait déjà
  // normalisée une première fois : trois passes par fiche au lieu d'une, à
  // chaque lecture du centre. La recherche de la version courante est la MÊME
  // (elle est le corps d'`aktuelleRegisterVersion`, qui reste pour ses autres
  // appelants, auxquels on ne garantit pas une fiche déjà normalisée).
  const v = (q && txt(q.versionId) ? f.versionen.find((x) => x.versionId === txt(q.versionId)) : null)
    || (f.versionen.length ? f.versionen.find((x) => x.versionId === f.aktuelleVersionId) || null : null)
    || (f.versionen.length ? f.versionen[f.versionen.length - 1] : null);
  return {
    wurzel: f.wurzel,
    wurzelArt: "persistent",
    versionId: v ? v.versionId : null,
    version: v ? v.version : null,
    aktuelleVersionId: f.aktuelleVersionId,
    kategorie: f.kategorie,
    // K2 : le TYPE manquait aux fiches semées avant que le lecteur ne le
    // porte ; la source vivante le dit, et sans lui aucune exigence ne
    // reconnaît la pièce.
    typ: f.typ || (q ? txt(q.typ) || null : null),
    richtung: f.richtung,
    // Le nom AFFICHÉ reste celui de la couche d'affichage quand elle en a posé
    // un (`state:datencenter`) : le registre ne reprend pas ce choix.
    name: (q && q.name) || f.name,
    dateien: v ? v.dateien.map((d) => ({ dateiId: d.dateiId, rolle: d.rolle, format: d.format, groesse: d.groesse, hash: d.sha256 })) : [],
    // `null` tant que personne n'a lu les Zeiger de cette fiche ; `[]` quand
    // on les a lus et qu'il n'y en a aucun.
    zeiger: zeiger == null ? null : zeiger.map(normZeiger).filter(Boolean).filter(zeigerOffen),
    leistung: v ? v.leistung : null,
    eingangAm: v ? v.eingangAm : null,
    ausgestellt: v && v.ausgestellt ? v.ausgestellt : { am: null, quelleFeld: null },
    gueltig: gueltigDerPassage(v, q),
    zustand: { bearbeitung: f.zustand.bearbeitung, notiz: f.zustand.notiz, objekt: f.zustand.objekt, jeQuelle: f.zustand.jeQuelle },
    herkunft: {
      modul: f.herkunft.modul,
      quelleId: f.herkunft.quelleIds[0] || null,
      quelleIds: f.herkunft.quelleIds,
      view: f.herkunft.view,
      quelleVerloren: f.herkunft.quelleVerloren,
      // D'où vient l'identité rendue : du registre. Un écran qui montre une
      // divergence a besoin de le savoir.
      quelle: "register",
    },
    deckung: null,
    // K2 · L'ACCEPTATION RESTE CELLE DE L'AUTORITÉ, LUE CHEZ ELLE. Le registre
    // possède l'identité, pas le contrôle de la Verwaltung : une fiche sans
    // source lue rend donc `null` (on ne sait pas), jamais « geprüft ».
    pruefung: q && q.pruefung && typeof q.pruefung === "object" ? { ...q.pruefung } : null,
    geloescht: f.geloescht,
    skelett: f.skelett,
    anzeige: (q && q.anzeige) || null,
  };
}

/** L'objet unique à importer, au modèle de `dokumentLeser`. */
export const dokumentRegister = {
  wurzel: registerWurzel,
  zeigerId,
  ausLeserEintrag,
  ficheVereinen,
  zeigerVereinen,
  zeigerSchliessen,
  verschmelzen: verschmelzeMitRegister,
  alsLeserEintrag,
  norm: normRegisterDokument,
  normZeiger,
  aktuelleVersion: aktuelleRegisterVersion,
};

// normDatei — note du n°57 (l-revue-b, repliée en fin de fichier, règle de forme s-lib37) :
// ------------------------------------------------------------
//  l-revue-b (11.11.2026) · n°57 — UN RÔLE QUE LE REGISTRE NE CONNAÎT PAS
//  DEVENAIT « original ».
//
//  L'en-tête de ce fichier écrit sa loi : « un rôle ou une nature d'objet
//  que ce fichier ne connaît pas est REFUSÉ par son nom au lieu d'être rangé
//  en silence », et « `null` veut dire inconnu ». `normZeiger` s'y tient
//  (`rolle: ZEIGER_ROLLEN.includes(rolle) ? rolle : null`, l.244) ; ce site
//  faisait l'inverse, et pas vers un vide : vers **l'original**.
//
//  MESURÉ (sonde pure) : `rolle: "rueckgabe_scan"` → « original », et —
//  le cas le plus probable — `rolle: "Rueckgabe"` → « original » aussi.
//  Le rôle dit lequel des fichiers PROUVE la pièce : le Nachweis-Paket et
//  les écrans lisent `original` / `ausgabe` / `rueckgabe` / `vorschau`. Un
//  scan de retour, ou un aperçu, passait donc pour l'original.
//
//  DEUX CHOSES, DONC. ① les quatre rôles de la maison sont tout en
//  minuscules : on PLIE la casse et les espaces avant de juger, et
//  « Rueckgabe » est le rôle qu'il dit être. ② ce qui reste inconnu rend
//  `null` — inconnu, jamais promu original. Le code du refus existe déjà
//  (`REGISTER_REFUS.datei_rolle_unbekannt`) et n'est levé par AUCUNE porte :
//  signalé au propriétaire du Datencenter, à lui de le lever.
//
//  UN RÔLE ABSENT garde le défaut documenté « original » : une pièce qui
//  arrive sans rien dire est son propre original, et c'est ce que
//  `leser.js` l.258 écrit pour toutes les pièces d'aujourd'hui.
// ------------------------------------------------------------
function dateiRolleLesen(v) {
  const roh = txt(v);
  return roh ? roh.toLowerCase() : "original";
}
