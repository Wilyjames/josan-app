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
import { matrixSchreiben, distanzSchluessel, adresseAktualisieren } from "./logic.js";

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
  async setzen(kriterien, eintrag, akteur) {
    const k = distanzSchluessel(kriterien);
    if (!k) throw new Error("Unvollständige Strecke: art, von und nach sind Pflicht.");
    const alt = await _roh.lesen();
    const neu = matrixSchreiben(alt, kriterien, eintrag);
    await sSet(DISTANZ_KEY, { eintraege: neu });
    await logEreignis({ domaene: "einsatzsteuerung", aktion: "distanz_gesetzt",
      akteur, ref: k,
      details: { von: kriterien.von, nach: kriterien.nach,
        km: neu[k] ? neu[k].km : null, lage: neu[k] ? neu[k].lage : null,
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
