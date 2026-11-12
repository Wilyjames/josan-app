// ============================================================
//  Repository DATENCENTER — préférences d'affichage seulement.
//
//  Le centre n'est PAS un magasin de documents : il agrège en lecture les
//  sidecars existants (state:ln, state:fuelreq, state:fuhrpark,
//  state:verwaltung). Rien n'est recopié — un document supprimé chez son
//  domaine disparaît d'ici, et aucune divergence n'est possible.
//
//  Seule chose persistée : le TRI choisi par l'utilisateur (Wortlaut 24.07 :
//  « on peut nous meme modifier le sortierung de ces documents ») + l'ordre
//  des catégories. Clé à part, sans effet sur les données métier.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js"; import { quellenLauf } from "./quellenTeil.js";
import { STAMMDATEN_KEY } from "../../lib/lohnsaetze.js";
import { herkunftFelder } from "../../lib/herkunft.js"; import { berlinDatum } from "../../lib/dates.js";   // 11.11 : la cloche dit sa date JJ.MM.AAAA
import { darfSchreiben } from "../../lib/roles.js";
// 03.09.2026 — le centre n'appelait pas encore le journal universel : sa
// couche DOCUMENT décidait sans témoin (n°158, banc SPUR).
import { logEreignis, ohneWarten } from "../../lib/verlauf.js";
import { queryClient } from "../../data/queryClient.js";
import { FUELREQ_KEY } from "../kraftstoff/repository.js";
import { FUHRPARK_KEY } from "../fuhrpark/repository.js";
import { verwaltungRepository } from "../verwaltung/repository.js";
import { LN_KEY } from "../ln/repository.js";
import { dateienRepository } from "../dateien/repository.js";
// 05.09.2026 · DÉCISION 28 — le dépôt des fichiers de paie sortis vit chez le
// domaine `dateien` (celui de sa garde de rôle) ; le centre le LIT, comme les
// onze autres sources.
import { lohnExportRepository } from "../dateien/lohnexport.js";
// 04.09.2026, S68 — le centre CONSTATAIT qu'une pièce expire sans pouvoir le
// dire à celui qui la porte : il lui manquait la cloche (`unterlageAnfordern`).
import { notificationsRepository } from "../notifications/repository.js";

/** La MEME matrice que celle du sidecar partage (`dateien`) : la couche
 *  document du centre et l'overlay de suivi decident sur les memes pieces.
 *  Un drole vide passe — l'appelant qui ne se nomme pas n'est pas juge. */
const darfDatencenter = (drole, overrides) =>
  !String(drole || "").trim() || darfSchreiben("dateien", String(drole).trim(), overrides);

export const DATENCENTER_KEY = "state:datencenter";
export const DATENCENTER_QK = ["datencenter"];

// `dokumente` : couche DOCUMENT propre au centre (Wortlaut 24.07, point 22).
// Renommer, re-classer ou retirer un document n'écrit QUE là — jamais dans
// state:ln / state:fuhrpark / state:verwaltung. Les données métier (haken
// LN/RE du plan, statuts, montants) restent donc strictement intactes, et
// l'action est réversible (corbeille).
const LEER = { sortFeld: "datum", sortRichtung: "desc", kategorien: null, dokumente: {} };

// ------------------------------------------------------------
//  03.09.2026 — n°158, dette des écritures muettes (banc SPUR, qui nomme
//  « datencenter.einstellungenSpeichern »). CETTE PORTE ÉCRIT POUR DEUX
//  RAISONS, et une seule est une décision :
//   · le TRI et l'ordre des catégories — une préférence d'AFFICHAGE. Elle ne
//     se trace pas : une ligne de Verlauf par clic de colonne noierait le
//     journal, et la doctrine tient déjà les lectures dehors ;
//   · la COUCHE DOCUMENT (`dokumente`) — renommer, re-classer, mettre à la
//     corbeille ou restaurer une pièce. Ça, c'est une décision, elle est
//     réversible mais elle change ce que TOUT LE MONDE voit du centre, et
//     jusqu'ici elle n'avait aucun témoin.
//  Une ligne PAR PIÈCE qui a bougé : le journal doit nommer LA pièce (n°129),
//  pas dire « les documents ont changé ».
// ------------------------------------------------------------
const dokZeile = (d) => (d
  ? ([d.name || "", d.kategorie || "", d.geloescht ? "Papierkorb" : ""].filter(Boolean).join(" · ") || "—")
  : null);
/** Ce que la pièce DIT — la herkunft (nom + date) change à chaque
 *  enregistrement et ne décide rien : elle ne fait pas un acte à elle seule. */
const dokKern = (d) => (d
  ? JSON.stringify({ name: d.name || "", kategorie: d.kategorie || "", geloescht: !!d.geloescht })
  : null);

async function spure(altD, neuD, akteur) {
  for (const id of new Set([...Object.keys(altD || {}), ...Object.keys(neuD || {})])) {
    const v = (altD || {})[id] || null;
    const n = (neuD || {})[id] || null;
    if (dokKern(v) === dokKern(n)) continue; // Q20 : un no-op n'est pas un acte
    const aktion = !n ? "dokument_zuruecksetzung"
      : (n.geloescht && !(v && v.geloescht)) ? "dokument_in_papierkorb"
        : (v && v.geloescht && !n.geloescht) ? "dokument_wiederhergestellt"
          : v ? "dokument_geaendert" : "dokument_zugeordnet";
    try {
      const lauf = logEreignis({ domaene: "datencenter", aktion,
        akteur: (akteur && String(akteur).trim()) || (n && n.zugeordnetVon) || null,
        ref: id, vorher: dokZeile(v), nachher: dokZeile(n),
        details: { id, name: (n && n.name) || null,
          kategorie: (n && n.kategorie) || null, geloescht: !!(n && n.geloescht) } }); await ohneWarten(lauf);
    } catch { /* la trace ne défait pas une écriture déjà vraie */ }
  }
}

const _datencenterRepositoryRoh = {
  /** Préférences de tri (jamais d'exception : le centre doit toujours s'ouvrir). */
  async einstellungen() {
    const s = await sGet(DATENCENTER_KEY, null);
    return { ...LEER, ...(s || {}) };
  },

  /** `akteur` : qui enregistre. Il n'est demandé que par la couche DOCUMENT —
   *  le tri n'a pas d'auteur à nommer (voir le bloc n°158 ci-dessus). */
  async einstellungenSpeichern(patch, akteur) {
    const alt = await this.einstellungen();
    const neu = { ...alt, ...(patch || {}) };
    // 23.09.2026 (Gate Sweep ⑦) — RÉENREGISTRER À L'IDENTIQUE N'EST PAS
    // ENREGISTRER. Un second clic sur la même colonne de tri, ou le même
    // patch rejoué, réécrivait tout le magasin du centre : une version de
    // plus (la KOLLISION de l'autre navigateur ouvert sur le centre), et une
    // diffusion à tous les écrans pour une préférence qui n'avait pas bougé
    // — la même dépense que la cloche réémise à l'identique, mesurée le
    // 08.08. Le journal, lui, se taisait déjà sur un no-op (Q20) : rien de
    // ce qui était raconté ne disparaît. Rien n'a changé : on rend l'état.
    if (JSON.stringify(neu) === JSON.stringify(alt)) return alt;
    await sSet(DATENCENTER_KEY, neu);
    try { queryClient.invalidateQueries({ queryKey: DATENCENTER_QK, exact: true }); } catch { /* hors React — W2 P13 : `exact`, un tri ne relit plus les seize sources (["datencenter","quellen"]) */ }
    // La trace part APRÈS l'écriture, jamais avant : un témoin ne parle pas
    // d'un fait qui n'a pas eu lieu.
    if (patch && patch.dokumente) await spure(alt.dokumente, neu.dokumente, akteur);
    return neu;
  },

  /** Modifier / retirer / restaurer un document — COUCHE DOCUMENT UNIQUEMENT.
   *  `patch` : { name?, kategorie?, geloescht? }. Aucune écriture métier :
   *  la pièce d'origine et son dossier ne bougent pas (Wortlaut 22). */
  //  04.09.2026 — LA CORBEILLE DU CENTRE N'AVAIT AUCUN GARDE DE ROLE.
  //  Releve le 04.09 (ENTSCHEIDUNGEN §5, ligne « Corbeille du Datencenter » ;
  //  « failles de role », `datencenter/hooks.js:124`) : le voisin
  //  `bearbStatusSetzen` NOMME son profil a la porte depuis K-1725 ; celle-ci,
  //  qui met une piece a la corbeille (`geloescht:true`), la restaure et la
  //  RECLASSE pour tout le monde, ne le nommait pas. Un profil absent de
  //  SCHREIB_BEREICHE.dateien pouvait donc vider le centre pour tous.
  //  Meme discipline exactement : l'appelant MUET passe toujours
  //  (`darfDatencenter("")` = vrai — on ne ferme aucun ecran qui marche), on
  //  juge celui qui se nomme, et le refus est SILENCIEUX et n'ecrit rien.
  async dokumentSetzen(id, patch, akteur, drole = "") {
    if (!id) return null;
    if (!darfDatencenter(drole)) return null;
    const alt = await this.einstellungen();
    const vorher = (alt.dokumente || {})[id] || {};
    // Wortlaut 24.07 : « dans tout les zuordnung il doit avoir le nom et la
    // date » — reclasser ou renommer une pièce EST une Zuordnung.
    const neu = { ...vorher, ...(patch || {}), ...herkunftFelder(akteur) }; if (typeof neu.name === "string") neu.name = neu.name.trim();   // 11.11 : un nom d'espaces n'est pas un nom (la ligne restait sans nom pour tous)
    // Un patch qui ne dit plus rien ne doit pas laisser d'entrée fantôme.
    const leer = !neu.name && !neu.kategorie && !neu.geloescht; // herkunft seule ≠ entrée
    const dokumente = { ...(alt.dokumente || {}) };
    if (leer) delete dokumente[id]; else dokumente[id] = neu;
    // 03.09.2026 — l'acteur voyage jusqu'à la porte d'écriture : sans lui, le
    // journal du centre aurait nommé la pièce sans nommer personne (n°159).
    return this.einstellungenSpeichern({ dokumente }, akteur);
  },

  /** Les sidecars bruts dont le centre a besoin. Chaque lecture est isolée :
   *  un domaine indisponible (droits, clé absente) ne doit pas vider tout le
   *  centre — il fournit simplement zéro document. */
  async quellen({ nur = null } = {}) {
    // Fusion de l'Eingang (Wortlaut 24.07) : le centre reprend AUSSI les
    // sources que seul l'Eingang lisait — sinon des pièces disparaîtraient
    // de l'app en supprimant cet écran.
    //
    // 30.09.2026 · K0 du concept Datencenter (clause 267, §6) — UNE SOURCE
    // ILLISIBLE SE NOMME. L'isolement reste le même (une source qui échoue
    // fournit zéro pièce, elle ne vide pas le centre), mais la chute n'est
    // plus muette : sa clé entre dans `_stand.fehlendeQuellen`, que le lecteur
    // commun (`lib/dokument/leser.js`, `stand`) rend à l'écran. Sans cela,
    // « aucune pièce » et « source illisible » avaient la même forme, `[]`.
    const fehlend = []; // 26.10.2026 · W2 P02/P13 — `nur` : seules les sources demandées partent (la Nachführung Kraftstoff : 1 au lieu de 16) ;
    const { nimm, stand } = quellenLauf(nur, fehlend); // les autres sont NON LUES (`_stand.nichtGelesen`), ni vides ni illisibles.
    const [ln, fuelreq, fuhrpark, verwaltung, antraege, qualis, lohn, fotos, rechnungZuordnung, stamm,
      anschlaege, koordination, lohnExporte, dateiArchiv, dokumentationen, ausgangsdokumente] =
      await Promise.all([
        nimm("state:ln", {}, () => sGet(LN_KEY, {})),
        nimm("state:fuelreq", null, () => sGet(FUELREQ_KEY, null)),
        nimm("state:fuhrpark", null, () => sGet(FUHRPARK_KEY, null)),
        // n°403 : la Personalakte est à part — la vue réunie porte le fichier
        // d'un document quand on a le droit de le voir, la clef nue jamais plus.
        nimm("state:verwaltung", null, () => verwaltungRepository.uebersicht()),
        nimm("state:antraege", [], () => sGet("state:antraege", [])),
        nimm("state:qualis", [], () => sGet("state:qualis", [])),
        nimm("state:lohn", [], () => sGet("state:lohn", [])),
        nimm("state:baustellenfotos", {}, () => sGet("state:baustellenfotos", {})),
        nimm("state:rechnungzuordnung", {}, () => sGet("state:rechnungzuordnung", {})),
        // « La Zuordnung d'une pièce du personnel est une clé brute »
        // (02.09.2026, agents) : `verwaltung.maDokumente` ne porte que
        // `mitarbeiterId`, le NOM vit dans app:stammdaten. On lit ce blob pour
        // en tirer un annuaire {id, name} — et RIEN d'autre : ni salaires, ni
        // coordonnées n'entrent dans le cache du centre (n°370, la paie reste
        // derrière sa serrure, et elle n'est de toute façon pas dans ce blob).
        nimm("app:stammdaten", null, () => sGet(STAMMDATEN_KEY, null)),
        //  05.09.2026, S62 — la pièce jointe d'un Aushang est un document de la
        //  maison (Pflichtunterweisung, plan des lits) : elle entre au centre
        //  par sa source, comme toutes les autres. Clé LITTÉRALE et non import
        //  du repository voisin : ce module lit déjà `state:antraege` ainsi, et
        //  `anschlaege/repository.js` importe `dateien/repository.js` — un
        //  import croisé ferait un cycle pour une seule lecture de blob.
        nimm("state:anschlaege", { items: [] }, () => sGet("state:anschlaege", { items: [] })),
        //  05.09.2026 (09 h 05), ordre de le propriétaire — « tout Bericht porte une
        //  pièce jointe … archivée, jamais détruite ». Elle entre au centre par
        //  sa source, comme l'Aushang juste au-dessus, et pour la même raison
        //  de clé littérale : `koordination/repository.js` importe déjà
        //  `verwaltung/repository.js`, qu'on lit trois lignes plus haut — un
        //  import croisé ferait un cycle pour une seule lecture de blob.
        nimm("state:koordination", { berichte: [] }, () => sGet("state:koordination", { berichte: [] })),
        //  05.09.2026 · DÉCISION 28 — le DÉPÔT des fichiers de paie sortis. Il
        //  entre au centre par sa source, comme toutes les autres : le centre
        //  AGRÈGE la pièce, il ne la recopie pas. Lecture isolée comme ses
        //  onze voisines — un dépôt illisible fournit zéro pièce, il ne vide
        //  pas le centre.
        nimm("state:lohnexporte", [], () => lohnExportRepository.liste()),
        //  05.09.2026 · S77 — L'ARCHIVE DES PIÈCES D'UN CHANTIER DISPARU.
        //  Le centre AGRÈGE ses sources ; quand une source part avec le
        //  chantier (le Postfach d'un Kasten supprimé, son LN, sa Zuordnung
        //  de Rechnung), plus personne ne porte la pièce — et le tableau
        //  d'impact de S77 en attend HUIT, `archiviert`, originaux intacts.
        //  C'est ce magasin-ci qui les porte, et `dateien` est sa seule
        //  porte d'écriture (`baustelleArchivieren`, décision 18 : seul
        //  « Dateien & Postfach » archive). Lecture isolée comme ses douze
        //  voisines — une archive illisible fournit zéro pièce, elle ne vide
        //  pas le centre.
        nimm("state:dateien_archiv", {}, () => dateienRepository.archivList()),
        nimm("state:dokumentationen", null, () => sGet("state:dokumentationen", null)),
        //  29.09.2026 · F4 — LES DOCUMENTS QUI SORTENT DE LA MAISON.
        //  Clé LITTÉRALE, comme `state:anschlaege` et `state:koordination`
        //  au-dessus, et pour la même raison : `lib/dokument/ablage.js`
        //  importe `lib/files.js` et `lib/verlauf.js`, déjà dans le graphe de
        //  ce module — un import de sa porte pour une seule lecture de blob
        //  ferait un aller de plus sans rien ajouter. Lecture isolée comme ses
        //  quatorze voisines : un magasin illisible fournit zéro pièce, il ne
        //  vide pas le centre.
        nimm("state:dokumente", [], () => import("../../lib/dokument/listenLeser.js").then((m) => (m.koepfeAktiv() ? m.dokumenteListeAbfrage().queryFn() : sGet("state:dokumente", [])))),   // K4-GPT-PERF-D2 (22-datencenter H1) : unter tables die Köpfe (sammleDokumente/veille lesen nur Kopf-Felder), sonst die Zeile wie bisher
      ]);
    const mitarbeiter = ((stamm && Array.isArray(stamm.mitarbeiter) ? stamm.mitarbeiter : []))
      .filter(Boolean).map((m) => ({ id: m.id, name: m.name || "" }));
    return { lnState: ln || {}, fuelreq, fuhrpark, verwaltung,
      // B3 : `state:qualis` entre ici déjà à trois états — lu (liste), lu et vide
      // (`[]`) et ILLISIBLE, ce dernier dit par `_stand.fehlendeQuellen` (la
      // clé tombée dans `isoliert`). Le centre n'invente donc pas un « aucun
      // Nachweis » : un `[]` accompagné de la clé `state:qualis` dans
      // `fehlendeQuellen` se lit « source illisible », et l'écran le nomme.
      antraege: antraege || [], qualis: Array.isArray(qualis) ? qualis : [], lohn: lohn || [],
      fotos: fotos || {}, rechnungZuordnung: rechnungZuordnung || {}, mitarbeiter,
      anschlaege: (anschlaege && Array.isArray(anschlaege.items) ? anschlaege.items : []),
      berichte: (koordination && Array.isArray(koordination.berichte) ? koordination.berichte : []),
      lohnExporte: Array.isArray(lohnExporte) ? lohnExporte : [],
      // S77 : le magasin est une MAP {id → pièce} ; le centre travaille en
      // listes. On la déroule ici, une seule fois, plutôt qu'à chaque rendu.
      archivierte: Object.values(dateiArchiv || {}),
      dokumentationen: (dokumentationen && Array.isArray(dokumentationen.eintraege) ? dokumentationen.eintraege : []),
      // F4 : le magasin est une LISTE de fiches ; ce qui n'en est pas une ne
      // devient pas une liste vide en silence — `[]` dit « aucun document »,
      // et c'est vrai quand le magasin n'a jamais été écrit.
      ausgangsdokumente: Array.isArray(ausgangsdokumente) ? ausgangsdokumente : [],
      // K0 (clause 267) : ce que cette lecture sait d'elle-même. Un nom qui
      // commence par « _ » : `sammleDokumente` ne le lit pas, rien ne change
      // pour les écrans d'aujourd'hui.
      _stand: { gelesenAm: new Date().toISOString(), fehlendeQuellen: fehlend.slice().sort(), ...stand() } };
  },

  /** Cycle de vie d'une pièce (neu → in_bearbeitung → bearbeitet → archiviert).
   *  Écrit dans le MÊME sidecar que l'ancien Eingang : les statuts déjà saisis
   *  par les profils restent valables après la fusion.
   *
   *  n°250 — UNE SEULE AUTORITÉ. Ce statut avait DEUX écrivains
   *  (`dateienRepository.statusSetzen` et celui-ci), chacun recopiant le même
   *  read-modify-write sur `state:dateien_status`. Or `seriellesRepository`
   *  sérialise PAR CLÉ : `state:datencenter` ici, `state:dateien_status`
   *  là-bas — deux files différentes, donc AUCUNE protection entre les deux
   *  portes. C'est exactement la perte que la sérialisation avait été écrite
   *  pour empêcher (« cinq enregistrements lancés ensemble n'en laissaient
   *  qu'un »). On délègue : une seule écriture, une seule file, un seul
   *  invalidate. */
  //  03.09.2026 — K-1725. La délégation du n°250 laissait tomber le QUATRIÈME
  //  argument de `dateienRepository.statusSetzen` : `drole`. Résultat mesuré
  //  (banc agenten-fix-k1725) : un appelant du Datencenter qui NOMMAIT son
  //  profil — « material », « statistiker », absents de
  //  SCHREIB_BEREICHE.dateien — écrivait quand même le sidecar partagé
  //  state:dateien_status. La porte du domaine existait, elle ne recevait
  //  simplement pas de quoi juger. On la lui passe.
  //  L'appelant MUET passe toujours (`darfDateien("")` = vrai, n°250 ⑥) :
  //  on ne ferme aucun écran qui marche, on juge celui qui se nomme.
  //  04.09.2026, S68 — la NOTE du contrôleur passe par la même porte que le
  //  statut qu'elle qualifie (dateien/repository.js). `notiz` omis = « je ne
  //  me prononce pas » : le `<select>` de la colonne « Stand », qui n'a pas de
  //  champ de texte, n'efface donc jamais la note écrite dans la boîte.
  async bearbStatusSetzen(dokId, status, akteur = "", drole = "", notiz) {
    if (!dokId || !status) return null;
    return (await dateienRepository.statusSetzen(dokId, status, akteur, drole, notiz)) || null;
  },

  async bearbStatusList() { return dateienRepository.statusList(); },

  // ------------------------------------------------------------
  //  04.09.2026, scénarios terrain · S68 — RÉCLAMER LA PIÈCE À CELUI QUI
  //  L'A. Le Datencenter savait CONSTATER qu'un Schein expire (§12.2,
  //  `abgelaufen` depuis Q28) et il savait le NOTER (ci-dessus) ; il n'avait
  //  aucun moyen de le DIRE à l'homme concerné. Le contrôleur constatait donc
  //  en silence, puis attrapait l'homme au portail — ou l'oubliait, et le
  //  permis expirait pour de bon : c'est exactement l'accident que S68
  //  raconte (Ionuț, Führerschein au 05.10, Zuordnung refusée le lendemain).
  //
  //  DEUX CHOSES SEULEMENT, et rien de plus :
  //   · une cloche `wichtig` chez le porteur de la pièce, avec un `ziel` qui
  //     ouvre SA Personalakte — pas un écran du bureau ;
  //   · la trace n°158, parce que réclamer est une décision datée qui engage
  //     le contrôleur (« je te l'ai demandé le 28 »).
  //  Le TEXTE part en allemand de source et se compose par `tt()` À LA
  //  LECTURE, chez le lecteur, dans SA langue (règle des six langues) : on
  //  n'écrit jamais du roumain figé dans un magasin.
  //  L'id est DÉTERMINISTE (`unterlage-angefordert:<dokId>`) : réclamer deux
  //  fois la même pièce ne fait pas deux cloches — `meldungUnveraendert`
  //  rend l'entrée d'origine avec son âge réel (bord ① de S68, le doublon).
  //  Le rôle est jugé par la MÊME matrice `dateien` que les deux portes
  //  voisines, et l'appelant muet passe (n°250 ⑥) — on ne ferme pas un écran
  //  qui marche.
  // ------------------------------------------------------------
  async unterlageAnfordern(dok, { akteur = "", drole = "", notiz = "" } = {}) {
    const dokId = dok && dok.id;
    const maId = dok && dok.herkunft && dok.herkunft.view === "stamm" ? dok.herkunft.id : null;
    // Sans porteur, il n'y a personne à prévenir : on refuse plutôt que
    // d'émettre une cloche « livrée à personne » (audit 24.07, pruefeEmpfaenger).
    if (!dokId || !maId) return null;
    if (!darfDatencenter(drole)) return null;
    const grund = String(notiz || "").trim();
    const glocke = {
      an: "ma:" + maId, typ: "unterlage_angefordert", prioritaet: "wichtig",
      id: "unterlage-angefordert:" + dokId,
      titel: "Dokument läuft ab — bitte neues Dokument hochladen",
      text: (dok.name || "Dokument")
        + (dok.gueltigBis ? " — gültig bis " + berlinDatum(dok.gueltigBis) : "")   // 11.11 : JJ.MM.AAAA, comme la cloche sœur de la Verwaltung (l'ISO brut partait au téléphone du MA)
        + (grund ? " · " + grund : ""),
      ziel: { tab: "profil" },
    };
    // 23.09.2026 (Gate Sweep ⑦) — LA MÊME DEMANDE, DEUX FOIS, NE SE RACONTE
    // PAS DEUX FOIS. Le bord ① de S68 tenait déjà la cloche : l'id est
    // déterministe, la réémission identique rend l'entrée d'origine avec son
    // âge — l'homme ne reçoit RIEN de neuf. Le Verlauf, lui, écrivait une
    // seconde `unterlage_angefordert` : le dossier disait « demandé le 28,
    // redemandé le 30 » pour une demande que l'homme n'a jamais reçue une
    // seconde fois. On relit donc la cloche AVANT : si la même demande est
    // déjà posée, mot pour mot, on la rend telle qu'elle est. Une autre note
    // change la cloche, et reste une nouvelle demande.
    // Une cloche illisible ne retient pas la demande : on émet comme avant.
    const gestellt = ((await notificationsRepository.meldungenVomTyp([glocke.typ]).catch(() => [])) || [])
      .find((m) => m && m.id === glocke.id) || null;
    if (gestellt && gestellt.an === glocke.an && gestellt.titel === glocke.titel
      && gestellt.text === glocke.text) return { angefordert: true, an: maId, meldung: gestellt, unveraendert: true };
    let meldung = null;
    try {
      meldung = await notificationsRepository.sende(glocke);
    } catch (e) { console.warn("[datencenter] Anforderung nicht zugestellt", e); }
    try {
      await logEreignis({ domaene: "dateien", aktion: "unterlage_angefordert",
        akteur: String(akteur || "").trim() || null, ref: dokId,
        vorher: null, nachher: "angefordert",
        details: { dokId, mitarbeiterId: maId, gueltigBis: dok.gueltigBis || null,
          ...(grund ? { notiz: grund } : {}) } });
    } catch { /* la trace ne défait pas une cloche déjà partie */ }
    return { angefordert: true, an: maId, meldung };
  },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const datencenterRepository = seriellesRepository(DATENCENTER_KEY, _datencenterRepositoryRoh, { nurLesen: ["einstellungen", "quellen", "bearbStatusList"],
  // 17.09.2026 — MEME domaine que les fichiers : le Datencenter et le
  // Baustellen-Postfach sont deux ecrans d'un seul magasin (n°250).
  wache: torWache("dateien"),
});
