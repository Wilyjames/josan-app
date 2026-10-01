// ============================================================
//  DÉCISION 38 — UN VERBRAUCH SOLDE-T-IL LE MATÉRIEL DEHORS ?
//  01.10.2026 · agent D-MATERIAL · `docs/DECISIONS-21-57-TRANCHEES-2026-10-01.md`.
//
//  LA DÉCISION, TELLE QU'ELLE EST ÉCRITE. « Par article, et le défaut est NON.
//  La règle se décide article par article, et c'est une donnée du catalogue,
//  pas une règle globale : un consommable posé est consommé, un durable
//  utilisé revient. Tant que personne n'a renseigné un article, il est traité
//  comme durable, donc le stock ne bouge pas et le matériel reste compté
//  dehors. Le défaut penche du côté qui garde la trace : du matériel qu'on
//  croit rentré alors qu'il est perdu coûte plus cher que l'inverse. »
//  Retour en arrière : « une colonne du catalogue, article par article ».
//
//  LA COLONNE. `verbrauchsart` sur la fiche d'inventaire, trois états et pas
//  deux :
//    · "verbrauchbar" — consommable : un Verbrauch confirmé SOLDE ce qui est
//      dehors sur la Baustelle de sa Schicht, et sort du patrimoine compté ;
//    · "dauerhaft"    — durable, RENSEIGNÉ : un Verbrauch ne solde rien, la
//      pièce revient par une Rückgabe ;
//    · absente        — « nicht angegeben ». Elle se comporte comme
//      "dauerhaft" (le défaut de la décision) mais elle NE SE MONTRE PAS comme
//      lui : un défaut appliqué n'est pas un choix fait, et l'écran doit dire
//      qu'il reste quelqu'un pour trancher.
//
//  CE QUE CE FICHIER N'INVENTE PAS. La catégorie « verbrauch »
//  (« Verbrauchsmaterial ») du catalogue NE DÉCIDE PAS : c'est un rayon du
//  Lager, pas une règle de stock, et la décision veut un défaut NON tant que
//  personne n'a renseigné l'article. Elle est seulement NOMMÉE comme indice
//  (`hinweisAusKategorie`) — l'humain tranche.
//
//  CE FICHIER EST PUR. Aucun magasin, aucun React, aucun import : il est lu
//  par `logic.js#artikelStand`, par `bewegung.js#schichtBilanz`, par la porte
//  du repository et par l'écran, sans fabriquer de boucle ESM.
// ============================================================

export const VERBRAUCHSART = Object.freeze({
  VERBRAUCHBAR: "verbrauchbar",
  DAUERHAFT: "dauerhaft",
});
/** Les deux valeurs qu'une fiche peut porter. L'absence est le troisième état. */
export const VERBRAUCHSARTEN = Object.freeze([VERBRAUCHSART.VERBRAUCHBAR, VERBRAUCHSART.DAUERHAFT]);

/** Le mot allemand de chaque état — la langue de base ; l'écran le passe par
 *  `tt()`. La clé `null` porte l'état « nicht angegeben ». */
export const VERBRAUCHSART_WORT = Object.freeze({
  verbrauchbar: "Verbrauchsmaterial — ein bestätigter Verbrauch bucht es aus",
  dauerhaft: "Dauerhaft — kommt nach dem Einsatz zurück",
  null: "Nicht angegeben — zählt als dauerhaft",
});

/** La phrase qui dit QUELLE règle s'est appliquée à un article, pour que le
 *  chiffre « draußen » se lise avec sa raison. */
export const VERBRAUCHSART_REGEL_SATZ = Object.freeze({
  verbrauchbar: "Verbrauchsmaterial: der bestätigte Verbrauch ist ausgebucht und zählt nicht mehr als draußen.",
  dauerhaft: "Dauerhaftes Material: ein Verbrauch bucht nichts aus — es bleibt draußen, bis es zurückgegeben wird.",
  null: "Verbrauchsart nicht angegeben: das Material zählt als dauerhaft und bleibt draußen, bis es zurückgegeben wird.",
});

/** Le refus de la porte quand la valeur n'est pas une des deux. Il nomme les
 *  deux sorties, et la troisième (revenir à « nicht angegeben »). */
export const VERBRAUCHSART_UNBEKANNT =
  "Unbekannte Verbrauchsart — erlaubt sind „verbrauchbar“, „dauerhaft“ oder leer (nicht angegeben)";

/** Le refus du droit — même famille que `VERBRAUCH_OHNE_RECHT` (bewegung.js). */
export const VERBRAUCHSART_OHNE_RECHT =
  "Nur die Materialverwaltung darf die Verbrauchsart eines Artikels festlegen";
/** Le refus du motif — seulement quand le changement DÉPLACE du stock. Il dit
 *  pourquoi le motif est demandé, et donc ce qui se passerait sans lui. */
export const VERBRAUCHSART_OHNE_GRUND =
  "Grund ist Pflicht: für diesen Artikel ist schon Verbrauch erfasst, und die Änderung verschiebt, was als draußen zählt";

const txt = (v) => (v == null ? "" : String(v).trim());

/** La valeur RENSEIGNÉE d'une fiche : "verbrauchbar" | "dauerhaft" | `null`.
 *  `null` veut dire « personne ne l'a dit », jamais « dauerhaft ». */
export function verbrauchsartVon(artikel) {
  if (!artikel || typeof artikel !== "object") return null;
  const v = txt(artikel.verbrauchsart).toLowerCase();
  return VERBRAUCHSARTEN.includes(v) ? v : null;
}

/** LA RÈGLE, ET ELLE SEULE : un Verbrauch solde-t-il ce qui est dehors ?
 *  `true` uniquement pour un consommable RENSEIGNÉ. Le défaut est `false`. */
export function verbrauchSoldiert(artikel) {
  return verbrauchsartVon(artikel) === VERBRAUCHSART.VERBRAUCHBAR;
}

/** La règle appliquée, avec sa raison — ce que l'écran et les bilans portent.
 *  `angegeben: false` dit qu'un défaut a joué, pas un choix. */
export function verbrauchsartRegel(artikel) {
  const art = verbrauchsartVon(artikel);
  const k = art == null ? "null" : art;
  return {
    art,
    angegeben: art != null,
    soldiert: art === VERBRAUCHSART.VERBRAUCHBAR,
    wort: VERBRAUCHSART_WORT[k],
    satz: VERBRAUCHSART_REGEL_SATZ[k],
    hinweis: art == null ? hinweisAusKategorie(artikel) : null,
  };
}

/** L'indice — et seulement l'indice — que porte la catégorie du catalogue.
 *  Il ne décide rien ; il dit à l'humain où regarder. */
export function hinweisAusKategorie(artikel) {
  const k = txt(artikel && artikel.kategorie).toLowerCase();
  return k === "verbrauch"
    ? "Die Kategorie sagt „Verbrauchsmaterial“ — die Verbrauchsart ist trotzdem nicht angegeben."
    : null;
}

/** Le juge de la porte : `null` si la valeur est acceptable, sinon la phrase.
 *  Une valeur vide (`null`, `""`) est ACCEPTÉE : c'est le chemin de retour vers
 *  « nicht angegeben ». */
export function verbrauchsartFehler(wert) {
  if (wert == null || txt(wert) === "") return null;
  return VERBRAUCHSARTEN.includes(txt(wert).toLowerCase()) ? null : VERBRAUCHSART_UNBEKANNT;
}

/** La valeur à écrire sur la fiche : une des deux, ou `null`. */
export function verbrauchsartNorm(wert) {
  const v = txt(wert).toLowerCase();
  return VERBRAUCHSARTEN.includes(v) ? v : null;
}

const R2 = (x) => Math.round(x * 100) / 100;
const zahl = (v) => {
  if (v == null || v === "") return null;
  const n = Number(String(v).replace(",", "."));
  return Number.isFinite(n) ? n : null;
};

/**
 *  `verbrauchSaldo(artikel, verbrauch)` → `{ soldiert, jeBaustelle, summe }`.
 *
 *  Ce que les Verbrauch confirmés de CET article soldent, Baustelle par
 *  Baustelle. Pour un durable ou un article non renseigné : rien (`{}` et
 *  `0`) — et `soldiert: false` le dit, pour qu'aucun lecteur ne prenne ce
 *  zéro pour une mesure de consommation.
 *
 *  Une ligne STORNIERTE ne solde rien : le fait retiré ne compte plus, mais
 *  il ne disparaît pas du magasin (`verbrauchZuruecknehmen`). Une ligne sans
 *  Baustelle se range sous « — », exactement comme `artikelStand` range un
 *  mouvement sans Baustelle.
 */
export function verbrauchSaldo(artikel, verbrauch) {
  const soldiert = verbrauchSoldiert(artikel);
  const jeBaustelle = {};
  let summe = 0;
  if (!soldiert) return { soldiert, jeBaustelle, summe };
  const id = artikel && artikel.id;
  for (const v of Array.isArray(verbrauch) ? verbrauch : []) {
    if (!v || v.storniert === true || id == null || v.artikelId !== id) continue;
    const m = zahl(v.menge);
    if (m == null || m <= 0) continue;
    const s = (v.schicht && typeof v.schicht === "object") ? v.schicht : v;
    const k = txt(s.baustelle) || "—";
    jeBaustelle[k] = R2((jeBaustelle[k] || 0) + m);
    summe = R2(summe + m);
  }
  return { soldiert, jeBaustelle, summe };
}

/** Le refus du NOM — la porte n'écrit pas une colonne qui change ce qui est
 *  compté dehors sans savoir QUI l'a changée. Un libellé de rôle ou de module
 *  n'est pas une personne ; la sortie est nommée : se connecter avec son nom. */
export const VERBRAUCHSART_OHNE_NAME =
  "Wer die Verbrauchsart festlegt, muss mit Namen angemeldet sein — bitte mit dem eigenen Profil anmelden";

// ============================================================
//  LE SOLDE PORTÉ PAR LA FICHE — POUR QUE TOUS LES ÉCRANS COMPTENT PAREIL.
//
//  LE PIÈGE MESURÉ. `artikelStand(artikel, bewegungen)` est appelé par une
//  trentaine de lecteurs (Material-QR, Lager, Wächter, Rückgabe-Radar,
//  Cockpit GF, statistiques, recherche…) qui ne reçoivent QUE les
//  `bewegungen`. Les portes du repository, elles, passent les `verbrauch`.
//  Sans rien de plus, un consommable renseigné aurait eu deux nombres
//  « draußen » : 2 au comptoir de la porte, 8 sur l'écran — et la relance de
//  retour aurait poursuivi un homme pour six Sh2 posés sur la voie.
//
//  LA RÉPONSE. La lecture du magasin (`uebersicht`) attache à chaque fiche
//  CONSOMMABLE le solde de ses Verbrauch confirmés, Baustelle par Baustelle,
//  sous `verbrauchSaldo`. `artikelStand` le lit quand l'appelant ne fournit
//  pas les lignes : une seule règle (`verbrauchSaldo`), une seule source
//  (`S.verbrauch`), et chaque écran qui passe une fiche du magasin compte
//  comme la porte.
//
//  CE CHAMP EST UNE LECTURE, JAMAIS UNE DONNÉE. Il n'est pas écrit au
//  magasin : `ohneVerbrauchSaldo` le retire à chaque lecture (`norm`), et
//  `inventarSpeichern` ne copie que ses champs nommés.
// ============================================================
export const VERBRAUCH_SALDO_FELD = "verbrauchSaldo";

/** La fiche sans le champ dérivé — ce qui s'écrit au magasin. */
export function ohneVerbrauchSaldo(artikel) {
  if (!artikel || typeof artikel !== "object" || !(VERBRAUCH_SALDO_FELD in artikel)) return artikel;
  const rest = { ...artikel };
  delete rest[VERBRAUCH_SALDO_FELD];
  return rest;
}

/** Les fiches, chacune avec le solde que SA règle lui donne. Un durable ou un
 *  article non renseigné ne porte rien (le défaut de la décision). `verbrauch`
 *  qui n'est pas une liste = rien n'a été lu : les fiches reviennent sans
 *  solde, et `artikelStand` applique alors le défaut, comme avant. */
export function inventarMitVerbrauch(inventar, verbrauch) {
  if (!Array.isArray(inventar)) return inventar;
  const zeilen = Array.isArray(verbrauch) ? verbrauch : null;
  return inventar.map((a) => {
    const nackt = ohneVerbrauchSaldo(a);
    if (!zeilen || !verbrauchSoldiert(nackt)) return nackt;
    const s = verbrauchSaldo(nackt, zeilen);
    return s.summe > 0
      ? { ...nackt, [VERBRAUCH_SALDO_FELD]: Object.freeze({ jeBaustelle: Object.freeze({ ...s.jeBaustelle }), summe: s.summe }) }
      : nackt;
  });
}
