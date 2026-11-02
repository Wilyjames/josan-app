// ============================================================
//  K3 · 01.10.2026 : LE TEXTE DES PIÈCES, UNE PROJECTION RECONSTRUISIBLE.
//  (Concept Datencenter v3 §10 et §12 ; mission K3, livrable ①.)
//
//  CE QUE CE N'EST PAS : une vérité. Le texte d'une pièce est extrait UNE fois
//  par fichier et par version d'extracteur ; il peut manquer, être en retard,
//  ou avoir été lu par une version plus ancienne de l'extracteur. L'index le
//  dit pour chaque fichier (`stand`), et le concept fixe la règle : « un index
//  en retard n'autorise jamais un geste qui exige une preuve à jour ». Rien de
//  ce qui décide (couverture, acceptation, paquet) ne lit cet index.
//
//  CE QU'IL GARDE PAR FICHIER : le texte, la méthode (couche texte du PDF,
//  reconnaissance de caractères, ou rien), la version de l'extracteur,
//  l'empreinte des octets lus (pour savoir qu'un fichier remplacé rend le texte
//  périmé), l'instant de l'extraction, et la raison d'un échec. Un échec n'est
//  pas un texte vide : « illisible » et « vide » sont deux états.
//
//  LE TEXTE EST UNE DONNÉE (§12) : il se compare, il ne s'exécute jamais.
//
//  OÙ IL VIT : dans la mémoire de l'appareil (aucun magasin partagé, aucune
//  table) ; il se reconstruit à la demande. Le décider partagé est une affaire
//  de mesure (magasin d'objets, §15 ⑦), pas de ce fichier.
//
//  Logique pure ; l'index est un objet que l'appelant tient.
// ============================================================

/** La version de l'extracteur. La changer rend tout le texte « veraltet ». */
export const EXTRAKTOR_VERSION = 1;

export const TEXT_METHODE = Object.freeze({ PDF_TEXT: "pdf_text", OCR: "ocr", KEINE: "keine" });
export const TEXT_STAND = Object.freeze({
  FRISCH: "frisch", VERALTET: "veraltet", FEHLT: "fehlt", UNLESBAR: "unlesbar",
});

const txt = (v) => String(v == null ? "" : v).trim();

/** Un index vide. */
export function textIndexNeu() {
  return { eintraege: new Map() };
}

/** Pose le résultat d'une extraction. `text: null` avec `grund` = échec ;
 *  `text: ""` = lu, et il n'y a pas de texte. */
export function textSetzen(index, { dateiId, text = null, methode = TEXT_METHODE.KEINE, sha256 = null,
  am = null, grund = null, seiten = null, extraktorVersion = EXTRAKTOR_VERSION } = {}) {
  const id = txt(dateiId);
  if (!index || !id) return null;
  const e = Object.freeze({
    dateiId: id,
    text: typeof text === "string" ? text : null,
    methode, sha256: txt(sha256) || null, am: txt(am) || null,
    grund: text == null ? (txt(grund) || "unbekannt") : null,
    seiten: Number.isFinite(Number(seiten)) ? Number(seiten) : null,
    extraktorVersion: Number(extraktorVersion) || null,
  });
  index.eintraege.set(id, e);
  return e;
}

/** L'état d'un fichier dans l'index, comparé à ses octets d'aujourd'hui
 *  (`sha256Jetzt`, quand on le connaît). */
export function textStandVon(index, dateiId, { sha256Jetzt = null } = {}) {
  const e = index && index.eintraege.get(txt(dateiId));
  if (!e) return TEXT_STAND.FEHLT;
  if (e.text == null) return TEXT_STAND.UNLESBAR;
  if (e.extraktorVersion !== EXTRAKTOR_VERSION) return TEXT_STAND.VERALTET;
  if (sha256Jetzt && e.sha256 && e.sha256 !== sha256Jetzt) return TEXT_STAND.VERALTET;
  return TEXT_STAND.FRISCH;
}

/** Le texte d'un fichier, ou `null` (absent, illisible ou périmé : un texte
 *  périmé ne se rend pas comme s'il était frais). */
export function textVon(index, dateiId) {
  return textStandVon(index, dateiId) === TEXT_STAND.FRISCH ? index.eintraege.get(txt(dateiId)).text : null;
}

/** Ce que l'index sait de lui-même, pour une liste de fichiers. */
export function textIndexStand(index, dateiIds = null) {
  const ids = Array.isArray(dateiIds) ? dateiIds.map(txt).filter(Boolean) : [...(index ? index.eintraege.keys() : [])];
  const je = { frisch: 0, veraltet: 0, fehlt: 0, unlesbar: 0 };
  let juengst = null;
  for (const id of ids) {
    const s = textStandVon(index, id);
    je[s] += 1;
    const e = index && index.eintraege.get(id);
    if (e && e.am && (!juengst || e.am > juengst)) juengst = e.am;
  }
  return {
    gelesen: ids.length > 0 && je.fehlt === 0 && je.veraltet === 0,
    extraktorVersion: EXTRAKTOR_VERSION,
    anzahl: ids.length, ...je, juengsteExtraktion: juengst,
    ort: "geraet",
  };
}

/** La façade que la recherche emploie (`dokumenteSuchen({ textIndex })`). */
export function textIndexFassade(index, dateiIds = null) {
  return {
    textVon: (id) => textVon(index, id),
    stand: () => textIndexStand(index, dateiIds),
  };
}
