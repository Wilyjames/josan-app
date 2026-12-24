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
import { torWache } from "../../lib/torwache.js";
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
  async wechseln({ nach, wer, abIso, clientRequestId = null }, akteur) {
    const historie = await _bareme.lesen();
    // 23.09.2026 (Gate Sweep ⑧) — LE MÊME ENVOI NE S'EMPILE PAS DEUX FOIS.
    // L'historique EMPILE, et c'est voulu (U7.2 : le passé ne s'écrase pas).
    // Mais un second envoi du MÊME formulaire — double clic sur « Speichern »,
    // rejeu hors ligne — y posait une seconde ligne identique, et le cockpit
    // annonçait deux changements de barème là où un seul homme avait décidé
    // une seule fois. On ne reconnaît PAS le doublon au contenu : la règle
    // ci-dessous le dit, un changement sans effet se garde quand même (un
    // second choix délibéré du même barème EST un geste). On le reconnaît à
    // la CLEF DE L'APPELANT, le mot que la maison emploie pour cela
    // (`clientRequestId`, kraftstoff et notation) : l'éditeur la frappe en
    // s'ouvrant, et la porte rend la ligne déjà posée.
    const ruf = String(clientRequestId || "").trim() || null;
    const schon = ruf ? historie.find((e) => e && e.clientRequestId === ruf) : null;
    if (schon) return { ok: true, grund: "", eintrag: schon, schon: true };
    const von = historie.length ? historie[historie.length - 1] : null;
    const r = baremWechsel({ von, nach, wer, abIso });
    if (!r.ok) return r;
    // 17.10.2026 (BUGS-947 · train 4) — ET L'ENVOI SANS CLEF NE S'EMPILE PLUS
    // DANS LA MINUTE. La regle ecrite ci-dessus tient : un second choix
    // DELIBERE du meme bareme EST un geste, et il se garde — a distance
    // humaine. Mais le meme contenu entier (bareme, auteur, date d'effet,
    // strategie), sans clef, dans la minute, c'est le meme doigt — double
    // clic, F5, rejeu hors ligne. La forme est celle que Proprietaire a tranchee
    // pour buero (14-16.10) ; l'horodatage qu'elle exige est pose sur
    // l'eintrag juste dessous, et les lignes d'avant (sans ts) ne sont
    // jamais prises pour un doublon.
    const jetztMs = Date.now();
    const gleicherInhalt = !ruf && historie.find((e) => e && !e.clientRequestId && e.ts
      && Number.isFinite(Date.parse(e.ts)) && Math.abs(jetztMs - Date.parse(e.ts)) <= 60000
      && e.baremId === r.eintrag.baremId && e.wer === r.eintrag.wer
      && e.abIso === r.eintrag.abIso && e.strategie === r.eintrag.strategie);
    if (gleicherInhalt) return { ok: true, grund: "", eintrag: gleicherInhalt, schon: true };
    r.eintrag = { ...r.eintrag, ts: new Date().toISOString(),
      ...(ruf ? { clientRequestId: ruf } : {}) };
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
  seriellesRepository(BAREM_KEY, _bareme, { nurLesen: ["lesen"],
  // 17.09.2026 — domaine `plan` : l'ecran de la matrice des distances le
  // demande deja (DistanzKorrektur.jsx:25, darfSchreiben("plan", …)).
  wache: torWache("plan"),
});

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
    // 23.09.2026 (Gate Sweep ⑦) — LA MÊME RÉPONSE, DEUX FOIS DE SUITE, N'EST
    // QU'UNE RÉPONSE. Un second clic sur « Antworten » (ou un rejeu) relisait
    // le fil et y reposait la même ligne : le fil montrait « 💬2 » pour une
    // seule chose dite, et le Verlauf portait deux `fall_beantwortet`
    // identiques. Si la DERNIÈRE réponse déjà rangée est la même main, le
    // même texte, le même jour, c'est le même geste : on rend le fil tel
    // qu'il est. Une autre phrase, un autre jour ou une autre main restent
    // une nouvelle réponse.
    const neue = r.fall.antwort[r.fall.antwort.length - 1];
    const bisher = (alle[r.fall.schluessel] && Array.isArray(alle[r.fall.schluessel].antwort))
      ? alle[r.fall.schluessel].antwort : [];
    // 16.10.2026 · BUGS-947 S130-4 (suite) — LE GARDE DU DOUBLON REGARDE TOUT
    // LE FIL, PAS SEULEMENT SA DERNIERE LIGNE. Tant que le fil de l'appelant
    // REMPLACAIT le fil range, un rejeu ne pouvait rien doubler : il ecrasait.
    // Maintenant que la ligne neuve S'AJOUTE au fil relu (plus bas), un rejeu
    // arrive APRES la reponse d'un autre service ne tombe plus en derniere
    // position — et le doublon que ce garde existe pour refuser passerait.
    // L'identite d'une reponse est la meme qu'au 23.09 : la main, le texte, le
    // jour et le domaine.
    const gleich = (x) => x && x.wer === neue.wer && x.text === neue.text
      && x.am === neue.am && (x.bereich || "") === (neue.bereich || "") && !x.zurueckgezogen; // 07.11.2026 · LAUF 4 D-IDEM ㉕ : une reponse RETIREE n est pas un double envoi — elle se redit (@rueckweg, l.219)
    if (bisher.findIndex(gleich) >= 0)
      return { ...r, fall: { ...r.fall, antwort: bisher }, schon: true };
    // 16.10.2026 · BUGS-947 S130-4 — LE FIL S'ECRIT SUR CE QUI EST RANGE,
    // PAS SUR CE QUE L'ECRAN TENAIT. `r.fall.antwort` est construit par
    // `fallBeantworten` A PARTIR DU `fall` QUE L'APPELANT A PASSE : un objet
    // rendu a l'ecran, qui peut dater de plusieurs minutes. La relecture
    // (`alle`) ne servait QU'au garde du doublon juste au-dessus, puis le fil
    // de l'appelant REMPLACAIT le fil range. Une reponse qu'un autre service
    // venait de poser entre-temps disparaissait — et « une reponse est un
    // fait humain : elle ne se recalcule pas », dit l'en-tete de ce magasin.
    // Le fil ecrit est donc le fil RELU, plus la ligne neuve ; et c'est lui
    // qu'on rend, pour que l'ecran montre le dossier entier.
    const zusammen = [...bisher, neue];
    await sSet(FAELLE_KEY, { faeden: { ...alle,
      [r.fall.schluessel]: { antwort: zusammen } } });
    await logEreignis({ domaene: "einsatzsteuerung", aktion: "fall_beantwortet",
      akteur, ref: r.fall.schluessel,
      details: { baustelle: r.fall.baustelle, datum: r.fall.datum,
        wer, bereich, text } });
    invalidiere();
    return { ...r, fall: { ...r.fall, antwort: zusammen } };
  },

  /** 17.10.2026 (BUGS-947 · train 4, R1) — LE CHEMIN DE RETOUR D'UNE REPONSE.
   *  Une reponse posee au mauvais cas, ou par erreur, se RETIRE avec son
   *  motif ; elle ne s'efface pas (« une reponse est un fait humain ») : la
   *  ligne reste au fil, marquee `zurueckgezogen`, et les lecteurs cessent de
   *  la compter comme parole vivante. L'identite d'une reponse est celle du
   *  garde du doublon d'`antworten` : la main, le texte, le jour, le domaine.
   *  @rueckweg antworten — ce qu'une reponse retirait de silence, une
   *  nouvelle reponse le redit. */
  async antwortZuruecknehmen({ schluessel, wer, text, am, bereich = "", grund }, akteur) {
    if (!String(grund || "").trim()) throw new Error("Grund ist Pflicht");
    const alle = await _faelle.lesen();
    const faden = alle[schluessel] && Array.isArray(alle[schluessel].antwort)
      ? alle[schluessel].antwort : [];
    const i = faden.findIndex((x) => x && x.wer === wer && x.text === text
      && x.am === am && (x.bereich || "") === (bereich || "") && !x.zurueckgezogen);
    // Le second clic se dit par l'ETAT que le premier a pose : la reponse
    // porte deja sa marque de retrait — le fil se rend tel quel, sans rien
    // ecrire ni retracer. Une reponse jamais posee rend le meme silence.
    const schonZurueck = faden.find((x) => x && x.wer === wer && x.text === text
      && x.am === am && (x.bereich || "") === (bereich || "") && x.zurueckgezogen);
    if (i < 0 && schonZurueck) return { schon: true, fall: { schluessel, antwort: faden } };
    if (i < 0) return { schon: true, fall: { schluessel, antwort: faden } };
    const ts = new Date().toISOString();
    const antwort = faden.map((x, j) => (j === i
      ? { ...x, zurueckgezogen: { von: String(akteur || "").trim() || null, am: ts, grund: String(grund).trim() } }
      : x));
    await sSet(FAELLE_KEY, { faeden: { ...alle, [schluessel]: { antwort } } });
    await logEreignis({ domaene: "einsatzsteuerung", aktion: "fall_antwort_zurueckgenommen",
      akteur, ref: schluessel, grund: String(grund).trim(),
      vorher: `${wer}: ${text}`, nachher: "zurückgezogen",
      details: { wer, am, bereich: bereich || null, text } });
    invalidiere();
    return { fall: { schluessel, antwort } };
  },

  /** Retire les fils dont la clé satisfait le prédicat — pour la purge. */
  // 23.09.2026 (Gate Sweep ⑤) — CE QUI PART DIT POURQUOI. Un fil de réponse
  // est ce que des humains ont dit (« une réponse est un fait humain ») ; le
  // retirer sans motif laissait au Verlauf un `faelle_entfernt` que personne
  // ne pouvait plus expliquer — semis de test ou geste de trop ? Le seul
  // appelant (la purge du semis, SaatPanel) passe son motif ; un appelant
  // muet est refusé avant toute lecture.
  async entfernenWo(pruefer, akteur, { grund } = {}) {
    if (typeof pruefer !== "function") return 0;
    if (!String(grund || "").trim()) throw new Error("Grund ist Pflicht");
    const alle = await _faelle.lesen();
    const bleibt = {}; let weg = 0;
    for (const k of Object.keys(alle)) {
      if (pruefer(k)) { weg++; continue; }
      bleibt[k] = alle[k];
    }
    if (!weg) return 0;
    await sSet(FAELLE_KEY, { faeden: bleibt });
    await logEreignis({ domaene: "einsatzsteuerung", aktion: "faelle_entfernt",
      akteur, ref: null, grund: String(grund).trim(), details: { anzahl: weg } });
    invalidiere();
    return weg;
  },
};

export const faelleRepository =
  seriellesRepository(FAELLE_KEY, _faelle, { nurLesen: ["lesen"],
  // 17.09.2026 — meme domaine que la matrice : c'est la meme Einsatzsteuerung.
  wache: torWache("plan"),
});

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
    // 23.09.2026 (Gate Sweep ⑦) — LE MÊME KILOMÈTRE, POSÉ DEUX FOIS, N'EST
    // POSÉ QU'UNE FOIS. Un second clic sur « Speichern » relisait la case,
    // la trouvait déjà à 34 km `manuell`, et la réécrivait quand même : le
    // Verlauf portait alors deux `distanz_gesetzt` « 34 → 34 », et qui
    // relisait la matrice trois mois plus tard croyait à deux corrections.
    // Une case STRICTEMENT identique (km, lage, source, jour, renoncement)
    // n'a rien à changer : la porte rend la case telle qu'elle est. Un autre
    // nombre, une autre source ou un autre jour restent une écriture.
    if (vorher && JSON.stringify(vorher) === JSON.stringify(neu[k])) return vorher;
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
    const vorher = neu;
    for (const p of liste) neu = matrixSchreiben(neu, p.kriterien, p.eintrag);
    // 23.09.2026 (Gate Sweep ⑦) — LE MÊME PAQUET, REJOUÉ, NE S'ÉCRIT PAS DEUX
    // FOIS. Le runner géo réécrit son dernier paquet dans son `catch`
    // (GeoLauf.jsx#starten) : une erreur APRÈS l'écriture finale rejouait les
    // mêmes cases, et le Verlauf comptait deux `distanzen_gesetzt` pour un
    // seul passage — plus une invalidation, donc un re-rendu complet du plan
    // pour rien. Si aucune case du paquet ne diffère de ce qui est rangé, il
    // n'y a rien à écrire ni à raconter.
    // 16.10.2026 · BUGS-947 S130-5 — ON COMPTE CE QUI A CHANGE, PAS CE QU'ON
    // A RECU. Le garde ci-dessus répond « quelque chose a-t-il bougé ? », et
    // c'est la bonne question pour décider d'écrire. Mais le nombre rendu et
    // celui du Verlauf étaient `liste.length`, la taille du PAQUET : un
    // paquet de vingt cases dont une seule diffère faisait lire
    // « 20 distanzen_gesetzt » à qui relit la trace, et le runner géo
    // affichait vingt écritures pour une. Les données étaient justes, le
    // compte mentait — et c'est le compte qu'on relit un mois plus tard.
    const geaendert = liste.filter((p) => {
      const k = distanzSchluessel(p.kriterien);
      return JSON.stringify(vorher[k] || null) !== JSON.stringify(neu[k] || null);
    });
    if (!geaendert.length) return 0;
    await sSet(DISTANZ_KEY, { eintraege: neu });
    await logEreignis({ domaene: "einsatzsteuerung", aktion: "distanzen_gesetzt",
      akteur, ref: null, details: { anzahl: geaendert.length } });
    invalidiere();
    return geaendert.length;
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
  // ------------------------------------------------------------
  //  24.10.2026 · GS④ (Gate Sweep, AUDIT) — « stammdaten » N'EST PAS
  //  QUELQU'UN.
  //
  //  Le second argument de cette porte ne porte PAS une personne : ses deux
  //  seuls appelants lui passent le mot `"stammdaten"` en clair
  //  (App.jsx:8801 et :18576, le champ d'adresse d'un Kasten) — l'ENDROIT
  //  d'où le changement vient, pas la main qui l'a fait. Il arrivait tel quel
  //  dans la colonne `akteur` du Verlauf : le journal disait « stammdaten a
  //  périmé 4 distances », et on ne pouvait pas demander à quelqu'un
  //  pourquoi. Mesuré au banc (BEWEIS-BANC-2026-11-28.jsonl:269, AUDIT) :
  //  « aucune entrée au nom de "VT2609 Einsatzleitung · Marek Wolf"
  //  (vus : stammdaten) ».
  //
  //  C'est le n°159 mot pour mot — « la personne d'abord ; un rôle passé par
  //  l'appelant ne la remplace pas ». `akteurPerson` écarte déjà le cadavre
  //  d'objet, l'identifiant nu et les mots de rôle ; un nom de MAGASIN ne
  //  figure dans aucune de ces trois listes et franchissait la garde.
  //
  //  CE QUE `akteurPerson` NE POUVAIT PAS FAIRE SEUL, et c'est le point :
  //  un nom de magasin ne se distingue pas d'un nom de personne. « stammdaten »
  //  franchit la garde, mesuré. Le partage ne peut donc PAS se faire sur la
  //  forme du mot ; il se fait sur le SENS du paramètre, et ce sens est connu
  //  ici : le second argument de cette porte dit D'OÙ le changement vient, pas
  //  QUI l'a fait — ses deux seuls appelants le prouvent, et aucun ne nomme
  //  quelqu'un.
  //
  //  LA SIGNATURE NE BOUGE PAS (les deux appelants vivent dans App.jsx, qui se
  //  prend par jeton) : l'origine descend dans `details.quelle`, où elle est à
  //  sa place et où elle reste lisible, et la colonne de la personne revient à
  //  l'acteur de session — ce que `logEreignis` fait de lui-même dès qu'on ne
  //  la lui dicte pas. Le jour où un appelant voudra nommer une personne, il la
  //  nommera dans sa session, comme toute la maison.
  // ------------------------------------------------------------
  async adresseGeaendert({ alt, neu }, quelle) {
    const vorher = await _roh.lesen();
    const r = adresseAktualisieren(vorher, { alt, neu });
    if (!r.geaendert || !r.entfernt.length) return 0;
    await sSet(DISTANZ_KEY, { eintraege: r.matrix });
    await logEreignis({ domaene: "einsatzsteuerung", aktion: "distanzen_veraltet",
      ref: null,
      details: { alt, neu, anzahl: r.entfernt.length,
        quelle: String(quelle == null ? "" : quelle).trim() || null } });
    invalidiere();
    return r.entfernt.length;
  },

  /** Retire les cases dont la clé satisfait le prédicat.
   *  Existe pour la purge : une donnée semée doit pouvoir repartir sans
   *  emporter les cases légitimes voisines. */
  // 23.09.2026 (Gate Sweep ⑤) — UNE PURGE DIT POURQUOI. Une case retirée se
  // redemande au service public, et un kilomètre corrigé à la main (U4.2,
  // `manuell`) ne revient pas de lui-même : le Verlauf doit dire d'où venait
  // l'ordre. Le seul appelant (`distanzenPurgieren`, la purge du semis) passe
  // son motif ; un appelant muet est refusé avant toute lecture.
  async entfernenWo(pruefer, akteur, { grund } = {}) {
    if (typeof pruefer !== "function") return 0;
    if (!String(grund || "").trim()) throw new Error("Grund ist Pflicht");
    const alt = await _roh.lesen();
    const bleibt = {}; let weg = 0;
    for (const k of Object.keys(alt)) {
      if (pruefer(k, alt[k])) { weg++; continue; }
      bleibt[k] = alt[k];
    }
    if (!weg) return 0;
    await sSet(DISTANZ_KEY, { eintraege: bleibt });
    await logEreignis({ domaene: "einsatzsteuerung", aktion: "distanzen_entfernt",
      akteur, ref: null, grund: String(grund).trim(), details: { anzahl: weg } });
    invalidiere();
    return weg;
  },
};

export const distanzRepository =
  seriellesRepository(DISTANZ_KEY, _roh, { nurLesen: ["lesen"],
  // 17.09.2026 — domaine `plan` (DistanzKorrektur.jsx / GeoLauf.jsx).
  wache: torWache("plan"),
});
// JUMEAU-2 (24.12.2026) — Rückgängig : une réponse retirée redevient valable ; sa marque de retrait part, le Verlauf garde les deux pas.
_faelle.antwortWiederherstellen = async function antwortWiederherstellen({ schluessel, wer, text, am, bereich = "", grund }, akteur) {
  if (!String(grund || "").trim()) throw new Error("Grund ist Pflicht");
  const alle = await _faelle.lesen(), faden = alle[schluessel] && Array.isArray(alle[schluessel].antwort) ? alle[schluessel].antwort : [];
  const i = faden.findIndex((x) => x && x.zurueckgezogen && x.wer === wer && x.text === text && x.am === am && (x.bereich || "") === (bereich || ""));
  if (i < 0) throw Object.assign(new Error("Diese Antwort ist nicht mehr zurückgezogen. Nichts geändert."), { sagbar: true });
  const antwort = faden.map((x, j) => { if (j !== i) return x; const rest = { ...x }; delete rest.zurueckgezogen; return rest; });
  await sSet(FAELLE_KEY, { faeden: { ...alle, [schluessel]: { antwort } } });
  await logEreignis({ domaene: "einsatzsteuerung", aktion: "fall_antwort_wiederhergestellt", akteur, ref: schluessel, grund: String(grund).trim(), vorher: "zurückgezogen", nachher: `${wer}: ${text}`, details: { wer, am, bereich: bereich || null, text } });
  invalidiere();
  return { fall: { schluessel, antwort } };
};
faelleRepository.antwortWiederherstellen = seriellesRepository(FAELLE_KEY, { antwortWiederherstellen: _faelle.antwortWiederherstellen }, { wache: torWache("plan") }).antwortWiederherstellen;
