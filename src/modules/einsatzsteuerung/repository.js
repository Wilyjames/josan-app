// ============================================================
//  Repository Einsatzsteuerung — LA MATRICE DE DISTANCES.
//
//  POURQUOI CE FICHIER EXISTE, ET CE QU'IL RÉPARE.
//
//  `planungsKontext` (U1.2) recevait `distanzMatrix: vw.distanzMatrix || {}`.
//  Or `useVerwaltung()` ne retourne **jamais** de champ `distanzMatrix` — il
//  n'existe nulle part. La valeur était donc `{}` à chaque rendu, depuis
//  toujours, et personne ne pouvait le voir : le `|| {}` transforme une
//  absence en objet vide, et un objet vide est un état légitime.
//
//  Conséquence en cascade, mesurée : `planungsDistanz` répondait
//  systématiquement « unbekannt / Entfernung nicht berechnet », le poste
//  Kraftstoff sortait du total de U5.1 avec ce motif, et l'optimiseur (U9.1)
//  refusait de comparer quoi que ce soit. Six unités inertes, une seule
//  cause — et la cause n'était PAS l'absence de données géographiques.
//  C'était l'absence d'un endroit où les mettre.
//
//  C'est la quatrième famille de défaut de cette campagne dans sa forme la
//  plus pure : le code lit un champ qui n'a jamais existé, et son garde-fou
//  rend le manque invisible.
//
//  `state:distanzmatrix` = { eintraege: { "dist:art:von:nach": {...} } }
//  La clé et la forme d'une case appartiennent à U4.1/U4.2 (`logic.js`) —
//  ce fichier ne fait que ranger et rendre. Aucune règle ici.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { logEreignis } from "../../lib/verlauf.js";
import { matrixSchreiben, distanzSchluessel, adresseAktualisieren,
  baremWechsel, fallBeantworten } from "./logic.js";

export const DISTANZ_KEY = "state:distanzmatrix";
export const DISTANZ_QK = ["einsatzsteuerung", "distanzmatrix"];

const invalidiere = () => {
  try {
    queryClient.invalidateQueries({ queryKey: ["einsatzsteuerung"] });
    // La planification lit la matrice à travers `planungsKontext` : une
    // écriture qui ne rafraîchit pas le plan laisserait l'écran sur une
    // distance périmée, et U4.3 dit qu'une distance périmée se comporte
    // comme une distance inventée.
    queryClient.invalidateQueries({ queryKey: ["plan"] });
    queryClient.invalidateQueries({ queryKey: ["verwaltung"] });
  } catch { /* hors React */ }
};

// ============================================================
//  L'HISTORIQUE DES BARÈMES — `state:bareme`.
//
//  `baremAnzeige([])` affichait « Kein Barème hinterlegt » parce que la liste
//  était vide EN DUR : je la passais littéralement, faute d'endroit où la
//  ranger. Le bandeau disait donc la vérité — mais une vérité qui ne pouvait
//  jamais changer, ce qui est une autre façon de ne rien dire.
//
//  Un historique, pas un réglage courant : U7.2 exige qu'un changement de
//  barème ne s'applique qu'aux FUTURES propositions. Écraser une valeur
//  unique effacerait le passé ; on empile, et `baremAm(historie, jour)` rend
//  celui qui valait CE jour-là.
// ============================================================
export const BAREM_KEY = "state:bareme";
export const BAREM_QK = ["einsatzsteuerung", "bareme"];

const _bareme = {
  async lesen() {
    const s = await sGet(BAREM_KEY, {});
    return Array.isArray(s.historie) ? s.historie : [];
  },

  /** Enregistre un changement. `baremWechsel` refuse sans auteur ni date —
   *  « un classement qui change sans qu'on puisse dire qui l'a décidé n'est
   *  pas défendable devant la personne qu'il déclasse ». On ne contourne pas
   *  ce refus : on le remonte tel quel. */
  async wechseln({ nach, wer, abIso }, akteur) {
    const historie = await _bareme.lesen();
    const von = historie.length ? historie[historie.length - 1] : null;
    const r = baremWechsel({ von, nach, wer, abIso });
    if (!r.ok) return r;
    // UN CHANGEMENT SANS EFFET S'ENREGISTRE QUAND MÊME, marqué comme tel.
    // Quelqu'un a bien fait le geste ; le taire donnerait à croire que
    // personne n'a essayé, et c'est le genre de trou qu'on ne comble jamais
    // après coup.
    await sSet(BAREM_KEY, { historie: [...historie, r.eintrag] });
    await logEreignis({ domaene: "einsatzsteuerung", aktion: "barem_gewechselt",
      akteur, ref: r.eintrag.baremId, details: r.eintrag });
    invalidiere();
    return r;
  },
};

export const baremRepository =
  seriellesRepository(BAREM_KEY, _bareme, { nurLesen: ["lesen"] });

// ============================================================
//  LES RÉPONSES AUX FÄLLE — `state:steuerfaelle`.
//
//  ON NE PERSISTE QUE LE FIL, PAS LE CAS.
//
//  La détection reste sans état : elle se recalcule à l'affichage depuis les
//  faits (qui est planifié, qui dort où). Persister les cas eux-mêmes
//  obligerait à écrire à chaque rendu — et un store qui se réécrit quand on
//  regarde un écran finit par écrire ce qu'on n'a pas décidé.
//
//  Ce qui DOIT survivre, en revanche, c'est ce que des humains ont dit. Une
//  réponse est un fait humain : elle ne se recalcule pas.
//
//  ET RÉPONDRE NE FERME RIEN. `fallBeantworten` laisse le statut intact —
//  c'est U3.2 qui ferme, sur un FAIT (« le cas Unterkunft se ferme quand une
//  Belegung couvre ces gens à ces dates »). D'où `beantwortetAberOffen` : le
//  cas où quelqu'un a répondu et où le problème est toujours là, celui qui
//  aurait l'air traité.
//
//  Aucune notification ne part d'ici. Une réponse est une note au dossier,
//  pas un message : l'envoyer ferait sonner le téléphone de quelqu'un pour un
//  commentaire qu'il n'a pas demandé.
// ============================================================
export const FAELLE_KEY = "state:steuerfaelle";
export const FAELLE_QK = ["einsatzsteuerung", "faelle"];

const _faelle = {
  async lesen() {
    const s = await sGet(FAELLE_KEY, {});
    return (s && typeof s.faeden === "object" && s.faeden) ? s.faeden : {};
  },

  /** Ajoute une réponse au fil d'un cas. `fallBeantworten` refuse sans auteur
   *  ni texte — on remonte son refus tel quel plutôt que d'inventer un
   *  « Anonym » qui ne se relit pas. */
  async antworten(fall, { bereich, wer, text, am }, akteur) {
    const r = fallBeantworten(fall, { bereich, wer, text, am });
    if (!r.ok) return r;
    const alle = await _faelle.lesen();
    await sSet(FAELLE_KEY, { faeden: { ...alle,
      [r.fall.schluessel]: { antwort: r.fall.antwort } } });
    await logEreignis({ domaene: "einsatzsteuerung", aktion: "fall_beantwortet",
      akteur, ref: r.fall.schluessel,
      details: { baustelle: r.fall.baustelle, datum: r.fall.datum,
        wer, bereich, text } });
    invalidiere();
    return r;
  },

  /** Retire les fils dont la clé satisfait le prédicat — pour la purge. */
  async entfernenWo(pruefer, akteur) {
    if (typeof pruefer !== "function") return 0;
    const alle = await _faelle.lesen();
    const bleibt = {}; let weg = 0;
    for (const k of Object.keys(alle)) {
      if (pruefer(k)) { weg++; continue; }
      bleibt[k] = alle[k];
    }
    if (!weg) return 0;
    await sSet(FAELLE_KEY, { faeden: bleibt });
    await logEreignis({ domaene: "einsatzsteuerung", aktion: "faelle_entfernt",
      akteur, ref: null, details: { anzahl: weg } });
    invalidiere();
    return weg;
  },
};

export const faelleRepository =
  seriellesRepository(FAELLE_KEY, _faelle, { nurLesen: ["lesen"] });

const _roh = {
  /** La matrice entière, telle que `matrixLesen` l'attend. */
  async lesen() {
    const s = await sGet(DISTANZ_KEY, {});
    return (s && typeof s.eintraege === "object" && s.eintraege) ? s.eintraege : {};
  },

  /** Une case. `kriterien` = { art, von, nach } ; `eintrag` = { km, lage,
   *  quelle, am }. La normalisation de la clé et la mise en forme de la case
   *  restent dans `logic.js` — deux implémentations de la clé auraient fini
   *  par ranger A→B à deux endroits. */
  //  04.09.2026 — R7 : LE `grund` ET L'AVANT → APRÈS.
  //  (SZENARIEN l.64 / l.171 : `distanzRepository.setzen` n'avait AUCUN
  //  appelant — personne ne pouvait corriger un kilomètre à la main, la
  //  matrice n'avait qu'une source automatique. Elle devient corrigeable,
  //  donc la porte doit dire CE QU'ELLE REMPLACE.)
  //  Un kilométrage devient de l'argent (Kraftstoff, Fahrtkosten) : la ligne
  //  du journal portait le nouveau nombre et pas l'ancien — impossible de
  //  dire, trois mois plus tard, si 47,3 avait remplacé 12,0 ou 47,2. Le
  //  `grund` reste FACULTATIF pour le runner géo (il en écrit des centaines,
  //  et sa raison est dans sa source), et l'écran de correction, lui, l'exige.
  async setzen(kriterien, eintrag, akteur, { grund } = {}) {
    const k = distanzSchluessel(kriterien);
    if (!k) throw new Error("Unvollständige Strecke: art, von und nach sind Pflicht.");
    const alt = await _roh.lesen();
    const vorher = alt[k] || null;
    const neu = matrixSchreiben(alt, kriterien, eintrag);
    await sSet(DISTANZ_KEY, { eintraege: neu });
    await logEreignis({ domaene: "einsatzsteuerung", aktion: "distanz_gesetzt",
      akteur, ref: k,
      ...(grund ? { grund } : {}),
      vorher: vorher && vorher.km != null ? String(vorher.km) : null,
      nachher: neu[k] && neu[k].km != null ? String(neu[k].km) : null,
      details: { von: kriterien.von, nach: kriterien.nach,
        km: neu[k] ? neu[k].km : null, lage: neu[k] ? neu[k].lage : null,
        quelleVorher: (vorher && vorher.quelle) || null,
        quelle: neu[k] ? neu[k].quelle : "" } });
    invalidiere();
    return neu[k];
  },

  /** Écriture par lot — un seul `sSet`, une seule trace.
   *  Le runner géo produit des dizaines de cases : les écrire une par une
   *  ferait autant d'allers-retours, et surtout autant d'invalidations de
   *  requête, donc autant de re-rendus complets du plan. */
  async setzenViele(paare = [], akteur) {
    const liste = (paare || []).filter((p) => p && distanzSchluessel(p.kriterien));
    if (!liste.length) return 0;
    let neu = await _roh.lesen();
    for (const p of liste) neu = matrixSchreiben(neu, p.kriterien, p.eintrag);
    await sSet(DISTANZ_KEY, { eintraege: neu });
    await logEreignis({ domaene: "einsatzsteuerung", aktion: "distanzen_gesetzt",
      akteur, ref: null, details: { anzahl: liste.length } });
    invalidiere();
    return liste.length;
  },

  /** UNE ADRESSE A CHANGÉ — on retire ce qui la mentionne.
   *
   *  On passe par `adresseAktualisieren` (U4.3) plutôt que de filtrer les clés
   *  ici : c'est LUI qui sait ce qu'une adresse touche, et il le sait par
   *  `matrixInvalidieren`, la même fonction qui a servi à ranger. Refaire ce
   *  choix dans l'appelant serait une seconde règle sur la même question —
   *  elles auraient fini par ne plus s'accorder, et le désaccord aurait
   *  laissé derrière lui des distances calculées depuis un ancien domicile.
   *
   *  On ne recalcule rien : une case ABSENTE se redemande (`fehlendeStrecken`
   *  la remet dans la file). Une case FAUSSE, non — elle a l'air juste. */
  async adresseGeaendert({ alt, neu }, akteur) {
    const vorher = await _roh.lesen();
    const r = adresseAktualisieren(vorher, { alt, neu });
    if (!r.geaendert || !r.entfernt.length) return 0;
    await sSet(DISTANZ_KEY, { eintraege: r.matrix });
    await logEreignis({ domaene: "einsatzsteuerung", aktion: "distanzen_veraltet",
      akteur, ref: null,
      details: { alt, neu, anzahl: r.entfernt.length } });
    invalidiere();
    return r.entfernt.length;
  },

  /** Retire les cases dont la clé satisfait le prédicat.
   *  Existe pour la purge : une donnée semée doit pouvoir repartir sans
   *  emporter les cases légitimes voisines. */
  async entfernenWo(pruefer, akteur) {
    if (typeof pruefer !== "function") return 0;
    const alt = await _roh.lesen();
    const bleibt = {}; let weg = 0;
    for (const k of Object.keys(alt)) {
      if (pruefer(k, alt[k])) { weg++; continue; }
      bleibt[k] = alt[k];
    }
    if (!weg) return 0;
    await sSet(DISTANZ_KEY, { eintraege: bleibt });
    await logEreignis({ domaene: "einsatzsteuerung", aktion: "distanzen_entfernt",
      akteur, ref: null, details: { anzahl: weg } });
    invalidiere();
    return weg;
  },
};

export const distanzRepository =
  seriellesRepository(DISTANZ_KEY, _roh, { nurLesen: ["lesen"] });
