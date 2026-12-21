// ============================================================
//  Repository dateien (P6, PLAN-V2 §2.9). Deux sidecars NEUFS, jamais les
//  clés v1 :
//    · state:dateien_status  — suivi du cycle de vie par fichier
//                              { [dateiId]: { status, ts, bearbeiter } }.
//    · state:baustellenfotos — photos de chantier par Baustellenkasten
//                              { [baustelleKey]: [{ id, fileId, name, note, ts, von }] }.
//
//  Backend 'kv' (défaut + démo en mémoire) ; le backend 'tables' (dateien.status
//  + Storage) arrivera avec la bascule read_from=tables — même façade.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { logEreignis } from "../../lib/verlauf.js";
import { clean } from "../../lib/format.js";
import { demoPreviewDataUrl } from "../../lib/files.js";
import { darfSchreiben, schreibRechteAktuell, DROLE_LABEL } from "../../lib/roles.js";
import { notificationsRepository, postfachEingangNotif } from "../notifications/repository.js";
import { queryClient } from "../../data/queryClient.js";

export const DATEIEN_BEREICH = "dateien";
// ------------------------------------------------------------
//  03.09.2026, R21 (défaut ④) — LA PORTE D'ÉCRITURE LIT ENFIN LA MATRICE.
//
//  Le domaine `dateien` existe depuis ce matin dans `lib/roles.js` ; sans
//  lecteur, il ne serait qu'une ligne de tableau. Les trois portes qui
//  écrivent ce magasin le consultent donc — quand l'appelant DIT son profil.
//
//  POURQUOI « quand il le dit » : `bearbStatusSetzen` (Datencenter) et les
//  hooks n'ont jamais porté de `drole`, et refuser un appelant muet fermerait
//  aujourd'hui des écrans qui marchent — c'est-à-dire remplacer un défaut de
//  droit par une panne. L'appelant qui NOMME son profil est jugé ; celui qui
//  se tait passe, exactement comme hier. Le refus est SILENCIEUX et n'écrit
//  rien, comme les deux refus voisins de ce fichier (n°250 ⑥).
// ------------------------------------------------------------
// 18.10.2026 · train 4, colonne PRÜFSTAND — LE DROIT RETIRÉ PASSAIT ENCORE.
// Le droit « dateien » retiré à « lnb » dans les Stammdaten (la surcharge
// vivante, `schreibRechteAktuell`) ne retirait rien ici : `darfSchreiben`
// était appelé SANS la surcharge, la porte obéissait à la matrice d'usine et
// ignorait la décision écrite de la direction — ce que torwache.js:78 fait
// correctement depuis le 17.09. Absent = l'ambiant, nommé = ce qui est nommé.
// L'acteur reste celui que l'appelant déclare, et l'appelant muet passe comme
// hier : `statusSetzen` et `baustelleArchivieren` sont des CASCADES déclarées
// (ohneWache, l.711 — le Datencenter, les Aushänge, la fermeture d'un
// chantier les jouent sous la session de l'acte amont, déjà jugé) ; juger la
// SESSION ici re-jugerait la chaîne avec le domaine du second module,
// exactement ce que torwache.js s'interdit. Qu'un acteur direct puisse se
// taire est l'affaire de la FICHE de ces portes (cascade = code W), pas d'un
// verrou de plus ici.
const darfDateien = (drole, overrides = schreibRechteAktuell()) =>
  !clean(drole) || darfSchreiben(DATEIEN_BEREICH, clean(drole), overrides);

export const DATEIEN_STATUS_KEY = "state:dateien_status";
export const BAUSTELLENFOTOS_KEY = "state:baustellenfotos";
// ------------------------------------------------------------
//  04.09.2026, ronde 7 — LA CORBEILLE DES PHOTOS DE CHANTIER.
//  MESURÉ (audit SZENARIEN + relevé de la ronde 6) : `fotoLoeschen` était un
//  HARD DELETE — `filter` sec sur la liste du Kasten. Or une photo de chantier
//  est une PREUVE : c'est elle qui montre l'état à l'arrivée, l'Absperrung
//  montée, la livraison reçue ; c'est sur elle que se règle un litige de
//  Nachtrag. Le binaire `file:<id>` lui SURVIVAIT déjà (personne ne l'efface),
//  donc la maison payait le stockage d'une pièce que plus aucun écran ne
//  pouvait retrouver : le pire des deux mondes. Doctrine du 04.09 : « une
//  suppression = corbeille + Papierkorb + wiederherstellen, jamais un filter
//  sec sur une pièce qui porte de l'argent ou une preuve. »
// ------------------------------------------------------------
export const FOTOS_PAPIERKORB_KEY = "state:baustellenfotos_papierkorb";
// ------------------------------------------------------------
//  05.09.2026, S77 — L'ARCHIVE DES PIÈCES D'UNE BAUSTELLE DISPARUE.
//  Un magasin PROPRE, et non une colonne de plus dans le suivi : la pièce y
//  garde son nom, sa catégorie, son fichier, sa date, son auteur et SON
//  ORIGINE (le chantier disparu, la vue et la clef de sa source). Le centre
//  des documents ne recopie rien — il agrège ; quand la source part avec le
//  chantier, il faut donc bien que quelqu'un porte la pièce. C'est ce
//  magasin, et il est le seul (voir `baustelleArchivieren`).
// ------------------------------------------------------------
export const DATEIEN_ARCHIV_KEY = "state:dateien_archiv";
/** Le préfixe de l'id que le centre voit — il ne peut PAS être l'id
 *  d'origine : après la cascade, les Kästen suivants glissent d'un cran et
 *  `ln:<tag>|1|0` désignerait alors le LN VIVANT du chantier qui a hérité de
 *  la place. Deux pièces sous un même id partageraient leur suivi. */
export const ARCHIV_PRAEFIX = "entfallen:";
export const STATUS_QK = ["dateien", "status"];
export const FOTOS_QK = ["dateien", "fotos"];
export const ARCHIV_QK = ["dateien", "archiv"];

// n°250 — LES DEUX RACINES SONT ÉCRITES EN TOUTES LETTRES ICI. Le garde-fou
// `interaktion.invalidation-clefs` LIT les sources : une clé passée par
// variable lui est invisible, et l'écran attendrait alors les 15 s du balayage
// aveugle sans que rien ne le dise (n°39 : « immédiatement »). Depuis que le
// Datencenter délègue son écriture ici, ce fichier est le SEUL endroit qui
// invalide `["dateien", …]` — donc le seul où le littéral peut vivre.
// `STATUS_QK`/`FOTOS_QK` restent la forme lue par les hooks ; le banc n250 ⑯
// vérifie que les deux formes ne divergent jamais.
function invalidateStatus() {
  try { queryClient.invalidateQueries({ queryKey: ["dateien", "status"] }); } catch { /* hors React */ }
}
function invalidateFotos() {
  try { queryClient.invalidateQueries({ queryKey: ["dateien", "fotos"] }); } catch { /* hors React */ }
}
function invalidateArchiv() {
  try { queryClient.invalidateQueries({ queryKey: ["dateien", "archiv"] }); } catch { /* hors React */ }
}

const _dateienRepositoryRoh = {
  // ---- Suivi de statut (overlay) ----
  async statusList() { return sGet(DATEIEN_STATUS_KEY, {}); },

  /** Fixe le statut de suivi d'un fichier (neu/in_bearbeitung/bearbeitet/
   *  archiviert/geloescht). Idempotent, borné à l'overlay — ne touche PAS le
   *  binaire ni la source (« löschen » = soft-delete réversible). */
  // ------------------------------------------------------------
  //  04.09.2026, scénarios terrain · S68 — LA NOTE DU CONTRÔLEUR.
  //  MESURÉ à l'écran : le Datencenter sait poser « in_bearbeitung », il ne
  //  sait pas dire POURQUOI. Or le récit de S68 tient dans ce pourquoi — Meike
  //  met le permis d'Ionuț en cours avec la note « Verlängerung angefordert ».
  //  Sans elle, le collègue qui rouvre la pièce le lendemain voit un état
  //  orange et aucune raison : il redemande la même pièce à l'homme.
  //  La note VOYAGE AVEC LE STATUT parce qu'elle le qualifie : même
  //  enregistrement, remplacée avec lui, retirée avec lui (`statusEntfernen`).
  //  Ce n'est PAS un journal — le journal est le Verlauf, qui la reçoit aussi.
  //  UN APPELANT MUET N'EFFACE RIEN : les quatre cinquièmes des appels (les
  //  cascades, les Wächter, les hooks) ne passeront jamais de note ; `notiz`
  //  ABSENT vaut « je ne me prononce pas », et la note déjà posée survit.
  //  Seule la chaîne vide explicite la retire — sinon un Wächter repassant sur
  //  la pièce effacerait en silence le mot de quelqu'un.
  // ------------------------------------------------------------
  async statusSetzen(dateiId, status, bearbeiter = "", drole = "", notiz) {
    if (!dateiId || !status) return;
    if (!darfDateien(drole)) return;   // R21 ④ — la matrice, pas un mode d'affichage
    const S = await sGet(DATEIEN_STATUS_KEY, {});
    const vorher = (S[dateiId] && S[dateiId].status) || null;
    const notizVorher = clean(S[dateiId] && S[dateiId].notiz) || "";
    const notizNachher = notiz === undefined || notiz === null ? notizVorher : clean(notiz);
    // 23.09.2026 (Gate Sweep ⑦) — LE MÊME STATUT, REPOSÉ, NE RÉÉCRIT PAS LA
    // PIÈCE. Le Q20 (plus bas) ne journalisait déjà plus un no-op ; mais le
    // magasin, lui, était réécrit : `ts` repartait à l'instant et `bearbeiter`
    // prenait le nom du SECOND clic. La pièce affichait alors « bearbeitet ·
    // Julia Frank, à l'instant » quand le Verlauf nommait Meike, hier — deux
    // récits du même fait, et le magasin mentait. Même statut, même note :
    // la porte rend l'overlay tel qu'il est, avec la main qui a décidé.
    if (vorher === status && notizVorher === notizNachher) return S;
    const neu = { ...S, [dateiId]: { status, ts: new Date().toISOString(), bearbeiter,
      ...(notizNachher ? { notiz: notizNachher } : {}) } };
    await sSet(DATEIEN_STATUS_KEY, neu);
    invalidateStatus();
    // 03.09.2026 — n°158, dette des écritures muettes (banc SPUR A13, qui la
    // nomme « dateien.statusSetzen »). Ce statut n'est PAS décoratif :
    // « geloescht » retire la pièce de l'Eingang (soft-delete réversible),
    // « archiviert » la sort du travail courant, et le Datencenter écrit par
    // CETTE porte depuis le n°250 (`bearbStatusSetzen` délègue ici). Le voisin
    // `fotoLoeschen` nomme son auteur depuis le 02.09 ; celle-ci ne disait
    // toujours personne — la moitié muette du même magasin.
    // Q20 : reposer le MÊME statut ne décide rien (double-clic, F5) — on ne
    // journalise pas un no-op ; le magasin, lui, reste idempotent.
    // S68 : CHANGER LA SEULE NOTE EST AUSSI UNE DÉCISION. « bearbeitet · rien »
    // devenu « bearbeitet · Verlängerung angefordert » n'est pas le même fait
    // pour celui qui lira la pièce demain, et le Q20 tenait toujours : deux
    // appels identiques (même statut, même note, ou note tue) n'écrivent
    // toujours aucune ligne.
    if (vorher !== status || notizVorher !== notizNachher) {
      try {
        await logEreignis({ domaene: "dateien", aktion: "datei_status_" + status,
          akteur: clean(bearbeiter) || null, ref: dateiId,
          vorher, nachher: status,
          details: { dateiId, status, ...(notizNachher ? { notiz: notizNachher } : {}) } });
      } catch { /* la trace ne défait pas une écriture déjà vraie */ }
    }
    return neu;
  },

  /** Restaure un fichier soft-deleted / archivé → « neu ». */
  async wiederherstellen(dateiId, bearbeiter = "", drole = "") {
    return this.statusSetzen(dateiId, "neu", bearbeiter, drole);
  },

  // ------------------------------------------------------------
  //  03.09.2026 — K-1727 : LA PORTE QUE LA CASCADE N'AVAIT PAS.
  //
  //  MESURÉ (banc messung-k1727) : quand une Baustelle est supprimée, son
  //  Postfach part bien (`state:baustellenfotos`, cascade §IV réparée) mais
  //  l'OVERLAY DE SUIVI du même fichier survit — `state:dateien_status`
  //  garde « bearbeitet · Julia Frank » pour une photo qui n'existe plus.
  //  CAUSE : les clefs de cet overlay sont des `foto:<id>` / `tankbeleg:<id>`
  //  / un dateiId nu, JAMAIS des `tag|bi` ; `remapPipeKey` (lib/
  //  baustelleCascade.js) ne les reconnaît donc pas et les laisse passer
  //  telles quelles, et leur VALEUR ({status, ts, bearbeiter}) ne nomme aucun
  //  chantier, donc `hatBaustellenFeld` ne les voit pas non plus.
  //
  //  LA CASCADE NE PEUT PAS DEVINER : seule la liste des fichiers qui
  //  partent le sait. Voici donc l'adresse à appeler, du côté qui possède le
  //  magasin — même forme que `mitarbeiterEntfernt` chez les Anträge : UN
  //  geste nommé, idempotent, tracé (n°158), que le voisin appelle avec ce
  //  qu'il a sous la main.
  //  Elle accepte les trois formes qui circulent : `foto:<id>`,
  //  `tankbeleg:<id>` ou l'id nu — et retire aussi les préfixées quand on ne
  //  lui donne que l'id, parce que c'est exactement ce que la cascade a en
  //  main (les entrées de `state:baustellenfotos`).
  //  LA CASCADE DE LA BAUSTELLE, elle, s'est réparée le même soir chez elle
  //  (lib/baustelleCascade.js : `collectRefIds` ramasse les identifiants des
  //  objets retirés, pas seulement leurs binaires). Cette porte reste utile
  //  aux AUTRES chemins par lesquels un fichier s'en va — le Postfach, une
  //  suppression à la pièce — qui n'avaient, eux non plus, rien à appeler.
  // ------------------------------------------------------------
  //  04.09.2026, ronde 7 — LE DROIT ET LE MOTIF, LE JOUR OÙ ELLE A UN BOUTON.
  //  Tant qu'elle n'était qu'une cascade interne, cette porte n'avait à juger
  //  personne : son appelant, `fotoLoeschen`, avait déjà consulté `darfDateien`
  //  et écrit son propre motif. Maintenant qu'un être humain la déclenche
  //  depuis le Datencenter (garde G8, porte ROUGE « terminale »), elle lit le
  //  profil comme ses trois voisines du fichier — et selon la MÊME règle que
  //  le n°250 ⑥ : l'appelant qui NOMME son profil est jugé, celui qui se tait
  //  passe (refuser un appelant muet remplacerait un défaut de droit par une
  //  panne). Le refus reste SILENCIEUX et n'écrit rien.
  async statusEntfernen(dateiIds, { wer = "", grund = "", drole = "" } = {}) {
    if (!darfDateien(drole)) return null;   // R21 ④ — la matrice, pas un mode d'affichage
    const liste = (Array.isArray(dateiIds) ? dateiIds : [dateiIds])
      .map((x) => clean(x && typeof x === "object" ? (x.id || x.fileId) : x)).filter(Boolean);
    if (!liste.length) return null;
    // 23.09.2026 (Gate Sweep ⑤) — LE MOTIF N'EST PLUS FACULTATIF. Il était
    // reçu, écrit au Verlauf… et jamais exigé : un appel sans motif effaçait
    // le suivi (qui, quand, quelle note) sans qu'aucune ligne dise pourquoi,
    // et ce retrait n'a pas de corbeille (audit §0.3). Ses deux appelants le
    // passent déjà : la boîte du Datencenter le demande en Pflicht,
    // `fotoLoeschen` écrit le sien. On le demande APRÈS le droit et la liste
    // vide (un appel qui ne vise rien ne retire rien), AVANT le magasin.
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    // Les trois adresses possibles du MÊME fichier.
    const treffer = new Set();
    for (const id of liste) { treffer.add(id); treffer.add("foto:" + id); treffer.add("tankbeleg:" + id); }
    const S = await sGet(DATEIEN_STATUS_KEY, {});
    const weg = Object.keys(S).filter((k) => treffer.has(k));
    if (!weg.length) return S;                 // idempotent : rien à retirer
    const neu = { ...S };
    for (const k of weg) delete neu[k];
    await sSet(DATEIEN_STATUS_KEY, neu);
    invalidateStatus();
    // n°158 — un suivi qui disparaît est une décision, pas un détail : elle
    // porte son auteur et son motif, comme la suppression qui l'a causée.
    try {
      await logEreignis({ domaene: "dateien", aktion: "datei_status_entfernt",
        akteur: clean(wer) || null, ref: weg.join(","),
        // 04.09.2026, ronde 7 — le motif REMONTE au premier rang. Il vivait
        // dans `details` : le Verlauf de la maison affiche `grund`, donc
        // personne ne le relisait. Il reste AUSSI dans `details` — le banc
        // k1727 le lit là, et on n'efface rien de ce qu'un banc vert prouve.
        grund: clean(grund) || null,
        vorher: weg.map((k) => (S[k] && S[k].status) || "").join(","), nachher: null,
        details: { dateien: weg, grund: clean(grund) || null } });
    } catch { /* la trace ne défait pas une écriture déjà vraie */ }
    return neu;
  },

  // ---- Archive des pièces d'une Baustelle disparue (S77) ----
  async archivList() { return sGet(DATEIEN_ARCHIV_KEY, {}); },

  // ------------------------------------------------------------
  //  05.09.2026 · S77 — « Wenn eine Baustelle verschwindet ». LA MOITIÉ
  //  DOCUMENTS DE LA CASCADE.
  //
  //  CE QUE LE TABLEAU D'IMPACT DEMANDE, mot pour mot (SZENARIEN-100-TERRAIN,
  //  S77) : « Datencenter | pièces `neu`/`bearbeitet` → `archiviert`, origine
  //  conservée | DatencenterView | 8 entrées, statut `archiviert`, originaux
  //  intacts », et côté Postfach « 8 pièces lisibles, non détruites ». Il range
  //  « les pièces classées disparaissent avec le chantier » parmi ses
  //  SIGNATURES D'ÉCHEC. La décision du 05.09 (16 h) le confirme : « S77 — les
  //  pièces d'un chantier supprimé passent `archiviert` au Datencenter ».
  //
  //  CE QUE LA CASCADE FAISAIT : elle détruisait le binaire (`file:<id>` à
  //  null), retirait sa ligne d'index et purgeait le suivi. Une photo de
  //  terrain, un LN accepté, une facture : la preuve d'un litige de Nachtrag
  //  partait avec le Kasten, et rien ne pouvait plus la rouvrir.
  //
  //  LA DOCTRINE EST CELLE DE LA MOITIÉ MATÉRIEL, écrite le même jour dans
  //  `lib/baustelleCascade.js` : ce qui n'appartient pas au chantier ne part
  //  pas avec lui. Un document appartient à la MAISON — il prouve, il se
  //  relit, il s'oppose. On le MARQUE, on ne le détruit pas :
  //   · l'entrée d'archive porte la pièce ENTIÈRE et son origine (le chantier
  //     disparu, la vue et la clef de sa source, la date et le motif) ;
  //   · le suivi passe à `archiviert` — la pièce sort du travail courant sans
  //     sortir de la maison ;
  //   · le binaire et sa ligne d'index ne sont PAS touchés (c'est la cascade
  //     qui les épargne, voir là-bas) : « originaux intacts ».
  //
  //  DEUX FORMES DE PIÈCE, et il faut les distinguer sous peine de compter
  //  deux fois la même :
  //   · la pièce dont la SOURCE part avec le chantier (photo du Postfach, LN,
  //     Zuordnung de Rechnung) — le centre ne peut plus l'agréger, c'est cette
  //     archive qui la lui fournit : `dokId` = « entfallen:<id d'origine> » ;
  //   · la pièce dont la SOURCE RESTE (un Tankbeleg vit dans `state:fuelreq`,
  //     que la cascade ne touche pas) — le centre continue de l'agréger sous
  //     son id d'origine. On note son origine ici, `quelleBleibt:true`, et on
  //     lui pose son statut : la lecture ne la dédouble pas.
  //
  //  LA DATE NE SE RÉÉCRIT PAS, exactement comme la marque du matériel : une
  //  seconde cascade sur le même plan (double clic, rejeu après coupure) ne
  //  repousse pas le jour où le chantier a disparu. La première marque est la
  //  bonne.
  //  Le rôle est jugé par la MÊME matrice `dateien` que ses trois voisines, et
  //  l'appelant muet passe (n°250 ⑥) — la cascade ne se nomme pas toujours.
  // ------------------------------------------------------------
  /** @rueckweg wiederherstellen — une pièce archivée avec le chantier se ressort. */
  async baustelleArchivieren(stuecke, { wer = "", grund = "", drole = "", am = "" } = {}) {
    if (!darfDateien(drole)) return null;   // R21 ④ — la matrice, pas un mode d'affichage
    const liste = (Array.isArray(stuecke) ? stuecke : [stuecke])
      .filter((s) => s && clean(s.id) && clean(s.dateiId));
    if (!liste.length) return null;
    const jetzt = clean(am) || new Date().toISOString();
    const A = await sGet(DATEIEN_ARCHIV_KEY, {});
    const archiv = { ...A };
    const statusVorher = await sGet(DATEIEN_STATUS_KEY, {});
    const status = { ...statusVorher };
    const neue = [];
    for (const s of liste) {
      const id = clean(s.id);
      const alt = archiv[id] || null;
      const dokId = alt ? alt.dokId : (s.quelleBleibt ? id : ARCHIV_PRAEFIX + id);
      archiv[id] = {
        id, dokId, dateiId: clean(s.dateiId),
        name: clean(s.name) || "Dokument",
        kategorie: clean(s.kategorie) || "sonstige",
        bezug: clean(s.bezug) || "",
        datum: s.datum || null, wer: clean(s.wer) || "",
        herkunft: s.herkunft || null,
        quelleBleibt: !!s.quelleBleibt,
        // Le nom du chantier disparu vit ici sous un champ QUI N'EST PAS
        // `baustelle` : la cascade purge par ce mot-là (`hatBaustellenFeld`),
        // et une suppression ULTÉRIEURE d'un chantier homonyme emporterait
        // sinon l'archive de son prédécesseur. Même précaution, même raison
        // que le champ `geloescht` du protocole de suppression.
        entfalleneBaustelle: clean(s.entfalleneBaustelle) || "",
        quellKey: clean(s.quellKey) || "",
        entfallenAm: (alt && clean(alt.entfallenAm)) || jetzt,
        entfallenGrund: (alt && clean(alt.entfallenGrund)) || clean(grund) || "",
        archiviertVon: (alt && clean(alt.archiviertVon)) || clean(wer) || "",
      };
      if (!alt) neue.push(archiv[id]);
      status[dokId] = { status: "archiviert", ts: jetzt, bearbeiter: clean(wer),
        ...(status[dokId] && status[dokId].notiz ? { notiz: status[dokId].notiz } : {}) };
    }
    // 17.10.2026 (BUGS-947 · train 4, D1) — UN REJEU QUI N'ARCHIVE RIEN DE
    // NEUF NE REECRIT RIEN NON PLUS : chaque piece a deja sa fiche d'archive
    // et son statut « archiviert » (le ts du statut ne se rafraichit pas pour
    // un non-geste, Q20). La ligne de journal etait deja gardee ; le magasin
    // suit la meme regle.
    if (!neue.length && liste.every((s) => {
      const fiche = A[clean(s.id)] || null;
      return fiche && statusVorher[fiche.dokId] && statusVorher[fiche.dokId].status === "archiviert";
    })) return archiv;
    await sSet(DATEIEN_ARCHIV_KEY, archiv);
    await sSet(DATEIEN_STATUS_KEY, status);
    invalidateArchiv();
    invalidateStatus();
    // n°158 — archiver EST une décision : elle nomme ses pièces (n°129), son
    // auteur, son motif et le chantier qui a disparu. Un rejeu qui n'archive
    // rien de neuf n'écrit aucune ligne (Q20 : un no-op n'est pas un acte).
    if (neue.length) {
      try {
        await logEreignis({ domaene: "dateien", aktion: "dokument_archiviert",
          akteur: clean(wer) || null, ref: neue.map((x) => x.id).join(","),
          grund: clean(grund) || null,
          vorher: `${neue.length} Dokument(e)`, nachher: "archiviert",
          dateien: neue.map((x) => x.dateiId).filter(Boolean),
          details: { dokumente: neue.map((x) => x.dokId),
            baustelle: neue[0].entfalleneBaustelle || null,
            anzahl: neue.length, rolle: clean(drole) } });
      } catch { /* la trace ne défait pas une écriture déjà vraie */ }
    }
    return archiv;
  },

  // ---- Photos de chantier ----
  async fotosList() { return sGet(BAUSTELLENFOTOS_KEY, {}); },

  async fotoHinzufuegen(baustelleKey, foto, drole = "") {
    if (!baustelleKey || !foto || !foto.fileId) return;
    if (!darfDateien(drole)) return;   // R21 ④ — la matrice, pas un mode d'affichage
    const S = await sGet(BAUSTELLENFOTOS_KEY, {});
    const alte = S[baustelleKey] || [];
    // « Le double clic dépose DEUX fois la même photo » (A6, 02.09.2026,
    // agents). L'id était TIRÉ AU SORT (`Math.random()`), donc deux appels
    // identiques faisaient deux lignes pour UN seul binaire : le dossier
    // montrait deux fois « Gleisbereich (vorher) », même auteur, même seconde,
    // et le §12.2 comptait deux « foto vorhanden » pour une seule photo.
    // Le binaire porte déjà son identité — `fileId` : l'id en dérive, et le
    // rejeu retrouve donc LE MÊME exemplaire au lieu d'en forger un jumeau.
    // R21 A6 : « UN exemplaire ou deux versions NOMMÉES, jamais un écrasement
    // muet » — le dépôt d'origine garde son heure et son auteur, rien n'est
    // effacé ; seuls le nom et la note (ce que l'écran vient de saisir) sont
    // remis à jour.
    const id = foto.id || ("foto-" + String(foto.fileId));
    const alt = alte.find((f) => f && (f.id === id || f.fileId === foto.fileId));
    const eintrag = {
      id: alt ? alt.id : id,
      fileId: foto.fileId, name: foto.name || "Foto", note: foto.note || "",
      von: alt ? alt.von : (foto.von || ""),
      ts: alt ? alt.ts : (foto.ts || new Date().toISOString()),
    };
    const liste = alt ? alte.map((f) => (f && f.id === alt.id ? { ...f, ...eintrag } : f))
      : [...alte, eintrag];
    const neu = { ...S, [baustelleKey]: liste };
    await sSet(BAUSTELLENFOTOS_KEY, neu);
    invalidateFotos();
    // 03.09.2026 — n°158, dette des écritures muettes (banc SPUR). Le RETRAIT
    // d'une photo nomme son auteur depuis le 02.09 ; le DÉPÔT, lui, écrivait
    // le dossier de chantier sans une ligne au journal — l'autre moitié de la
    // même paire. R21 A6 : « UN exemplaire ou deux versions NOMMÉES » — la
    // seconde version se journalise donc SOUS SON NOM (`foto_aktualisiert`),
    // avec ce qu'elle remplace.
    // Q20 : le rejeu strictement identique (le double-clic de l'A6) ne décide
    // rien — le magasin est idempotent, le journal aussi.
    const unveraendert = !!alt && (alt.name || "") === eintrag.name
      && (alt.note || "") === eintrag.note;
    if (!unveraendert) {
      const zeile = (f) => (f ? [f.name || "Foto", f.note || ""].filter(Boolean).join(" · ") : null);
      try {
        await logEreignis({ domaene: "dateien",
          aktion: alt ? "foto_aktualisiert" : "foto_hinzugefuegt",
          akteur: clean(eintrag.von) || null, ref: eintrag.id,
          vorher: zeile(alt), nachher: zeile(eintrag),
          dateien: [eintrag.fileId],
          details: { baustelleKey, fileId: eintrag.fileId, name: eintrag.name,
            note: eintrag.note, anzahl: liste.length } });
      } catch { /* la trace ne défait pas une écriture déjà vraie */ }
    }
    // ------------------------------------------------------------
    //  03.09.2026, R21 (défaut ⑤) — L'OSMOSE DE L'ENTRÉE 36 DÉPASSE ENFIN
    //  LE CACHE. `invalidateFotos()` ci-dessus rafraîchit l'écran DÉJÀ
    //  OUVERT ; il ne prévient personne. La pièce qui ENTRE fait désormais
    //  sonner la cloche de l'Einsatzleitung du chantier.
    //  UNE CLOCHE PAR PIÈCE, JAMAIS DEUX, sur deux garde-fous :
    //   · seul un DÉPÔT NEUF sonne (`!alt`) — la seconde version nommée de
    //     l'A6 est un fait du dossier, pas une arrivée ;
    //   · l'id est dérivé de la pièce, donc un rejeu strictement identique
    //     retrouve la cloche d'origine avec sa date (garde de `sende`).
    //  Best-effort, comme la trace : une cloche muette ne défait pas un
    //  dépôt déjà vrai.
    // ------------------------------------------------------------
    if (!alt) {
      try {
        const meldung = postfachEingangNotif({ baustelleKey, fileId: eintrag.fileId,
          name: eintrag.name, von: eintrag.von || DROLE_LABEL[clean(drole)] || "", baustelle: foto.baustelle });
        if (meldung) await notificationsRepository.sende(meldung);
      } catch (e) { console.warn("[dateien] Postfach-Eingang Benachrichtigung", e); }
    }
    return neu;
  },

  /** Retire UNE photo du dossier d'un Kasten. `wer` = qui retire (R21 A13 :
   *  « qui a déposé, qui a classé, QUI A SUPPRIMÉ »). */
  //  04.09.2026, ronde 7 — `grund` arrive en 5ᵉ argument, FACULTATIF : les
  //  appelants d'aujourd'hui n'en passent pas et continuent de marcher, le
  //  Postfach le demande désormais, et la corbeille le garde.
  //  23.09.2026 (Gate Sweep ⑤) — il est désormais EXIGÉ (voir plus bas).
  async fotoLoeschen(baustelleKey, fotoId, wer = "", drole = "", grund = "") {
    // « Retirer une photo ÉCRIT une clé fantôme dans state:baustellenfotos »
    // (02.09.2026, agents). Sans Kasten choisi, l'écran appelle
    // `fotoLoeschen(undefined, id)` (BaustellenPostfach.jsx:584) et le magasin
    // recevait `{ "undefined": [] }` — un dossier de chantier inexistant, qui
    // partait ensuite au Backup (lib/backup.js:16). La porte voisine refuse
    // déjà en silence (`fotoHinzufuegen` l.61, banc n250 ⑥ : « les refus sont
    // SILENCIEUX et n'écrivent rien ») : les deux portes du magasin disent
    // maintenant la même chose.
    if (!baustelleKey || !fotoId) return;
    if (!darfDateien(drole)) return;   // R21 ④ — la matrice, pas un mode d'affichage
    const S = await sGet(BAUSTELLENFOTOS_KEY, {});
    const alte = S[baustelleKey] || [];
    const weg = alte.find((f) => f && f.id === fotoId) || null;
    // Rien n'a été retiré ⇒ rien n'est écrit : une écriture sans objet créait
    // un dossier vide pour un Kasten qui n'a jamais eu de photo.
    if (!weg) { await korbOhneFantome(S, fotoId); return S; }   // PR-verw-c-03 (11.11) : rejeu après un déplacement croisé — voir korbOhneFantome
    // 23.09.2026 (Gate Sweep ⑤) — LE MOTIF, EXIGÉ À LA PORTE ET PLUS
    // SEULEMENT À L'ÉCRAN. Le 04.09 l'avait laissé facultatif « pour les
    // appelants d'aujourd'hui » ; l'écran du Postfach le demande en Pflicht
    // depuis, et c'est le seul appelant. Une photo retirée sans motif
    // arrivait à la corbeille avec `geloeschtGrund: null` — la pièce qu'on
    // relira dans six mois, au litige de Nachtrag, sans personne pour dire
    // pourquoi elle a quitté le dossier. Demandé quand une photo part
    // VRAIMENT : un retrait qui ne trouve rien n'efface rien et ne doit rien.
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const liste = alte.filter((f) => f && f.id !== fotoId);
    const neu = { ...S, [baustelleKey]: liste };
    const korbAlt = await sGet(FOTOS_PAPIERKORB_KEY, []); const korbListe = Array.isArray(korbAlt) ? korbAlt : [];   // REV-DATEIEN 4 : la corbeille D'ABORD (voir « ET LA PIÈCE VA À LA CORBEILLE » plus bas)
    await sSet(FOTOS_PAPIERKORB_KEY, [...korbListe.filter((x) => !(x && x.id === fotoId && x.baustelleKey === baustelleKey)), { ...weg, baustelleKey, geloescht: true, deletedAt: new Date().toISOString(), geloeschtVon: clean(wer) || null, geloeschtGrund: clean(grund) || null }]); await sSet(BAUSTELLENFOTOS_KEY, neu); invalidateFotos();
    // n°158 : une écriture sans témoin est une faute. Le dépôt portait son
    // auteur (`von`) et son heure (`ts`) ; le RETRAIT ne disait personne —
    // quand une photo de chantier disparaissait, plus rien dans l'application
    // ne nommait qui l'avait retirée (R21 A13, Q37 ; Proprietaire : « bug franc,
    // réparer comme la recommandation de la page des 59 »).
    // 16.10.2026 · BUGS-947 S102-1 — LE JOURNAL POUVAIT EMPORTER LA PHOTO
    // AVEC LUI. Cet appel etait le SEUL `logEreignis` nu de ce fichier : ses
    // cinq voisins (l.149, 226, 334, 392, 632) sont tous sous un `try`, par la
    // doctrine du n°226 — le journal ne retient jamais une ecriture DEJA
    // VRAIE. Ici il la retenait, et de la pire facon : le `sSet` juste au-
    // dessus a deja retire la photo du dossier, donc une chute du journal
    // (`sSeriell` + `sSet` sur le magasin d'evenements) sautait les DEUX gestes
    // qui suivent — le nettoyage du suivi et, surtout, L'ECRITURE A LA
    // CORBEILLE. La photo etait alors partie du dossier, absente de la
    // corbeille, donc IRRECUPERABLE, et l'utilisateur voyait une erreur qui lui
    // laissait croire que rien n'avait eu lieu.
    try {
      await logEreignis({ domaene: "dateien", aktion: "foto_geloescht",
        akteur: clean(wer) || null, ref: fotoId,
        vorher: `${weg.name || "Foto"} · ${weg.von || "—"}`, nachher: null,
        details: { baustelleKey, fileId: weg.fileId || null, name: weg.name || "", ts: weg.ts || null } });
    } catch (err) { console.warn("[dateien] Verlauf des entfernten Fotos", err); }
    // ------------------------------------------------------------
    //  04.09.2026 — LA PORTE ÉCRITE QUE PERSONNE N'APPELAIT.
    //  Audit SZENARIEN, « fonctions sans écran » (`statusEntfernen`,
    //  repository.js:125) : ZÉRO appelant applicatif — et son propre
    //  commentaire, dix lignes plus haut, l'annonçait déjà : « cette porte
    //  reste utile aux AUTRES chemins par lesquels un fichier s'en va — le
    //  Postfach, une suppression à la pièce — qui n'avaient, eux non plus,
    //  rien à appeler ». Le Postfach est l'un de ces chemins, et il ne
    //  l'appelait pas.
    //  EFFET MESURÉ : le 🗑 de `BaustellenPostfach.jsx` retirait la photo de
    //  `state:baustellenfotos` et LAISSAIT « bearbeitet · Julia Frank » dans
    //  `state:dateien_status` — un suivi de traitement qui survit à la pièce
    //  qu'il suit, comptée par le badge du Datencenter, pour un fichier que
    //  plus personne ne peut ouvrir. On appelle l'adresse déjà écrite, avec
    //  les deux formes qui circulent (l'id nu et le `foto:<id>` que
    //  `statusEntfernen` déduit lui-même). Best-effort : l'overlay est un
    //  sidecar, il ne fait pas échouer un retrait déjà vrai.
    // ------------------------------------------------------------
    try { await this.statusEntfernen([fotoId, weg.fileId].filter(Boolean),
      { wer, grund: "Foto aus dem Baustellen-Postfach entfernt", drole }); }
    catch (err) { console.warn("[dateien] Status der entfernten Foto", err); }
    // ------------------------------------------------------------
    //  04.09.2026, ronde 7 — ET LA PIÈCE VA À LA CORBEILLE, PAS AU NÉANT.
    //  La photo quitte le dossier du Kasten (rien ne change pour les lecteurs :
    //  `fotosList` ne voit que `state:baustellenfotos`) et se range dans
    //  `state:baustellenfotos_papierkorb`, avec son Kasten d'origine, son
    //  auteur, l'heure du retrait et le motif.
    //  11.11.2026 · REV-DATEIEN 4 — L'ORDRE PERDAIT LA PREUVE. La corbeille
    //  s'écrivait ICI, APRÈS le retrait du dossier, sous un `try` muet : quand
    //  son écriture cédait (réseau coupé entre les deux, magasin plein), la
    //  photo avait déjà quitté le dossier et n'arrivait nulle part — absente
    //  du Kasten, absente de la corbeille, et l'écran disait « entfernt ».
    //  Même doctrine que le n°436 des Tankbelege : la pièce entre D'ABORD à la
    //  corbeille (là, elle a une porte de retour), le dossier ne la lâche
    //  qu'ENSUITE (lignes du `const neu` plus haut). Un échec de la corbeille
    //  arrête tout et remonte à l'écran : la photo reste au dossier. Un échec
    //  du dossier après coup laisse la pièce aux DEUX endroits — visible, et
    //  `fotoWiederherstellen` refuse alors le doublon (« bereits im Dossier »).
    // ------------------------------------------------------------
    return neu;
  },

  /** La corbeille des photos — lecture pure (le Postfach la rend repliée). */
  async fotoPapierkorb(baustelleKey = null) {
    const korb = await sGet(FOTOS_PAPIERKORB_KEY, []);
    const liste = Array.isArray(korb) ? korb : [];
    return baustelleKey ? liste.filter((f) => f && f.baustelleKey === baustelleKey) : liste;
  },

  // ------------------------------------------------------------
  //  04.09.2026, ronde 7 — LE RETOUR DE LA PREUVE.
  //  ① rôle habilité : la MÊME matrice que le retrait (`darfDateien`, domaine
  //    `dateien`) — celui qui pouvait retirer peut remettre, personne d'autre ;
  //  ② motif OBLIGATOIRE — ici il est EXIGÉ (contrairement au retrait, dont les
  //    appelants existants n'en passaient pas) : c'est une porte neuve, elle
  //    naît à la règle du 04.09 ;
  //  ③ la ligne de Verlauf avant → après, avec l'auteur et le motif ;
  //  ④ la cloche à l'Einsatzleitung du chantier — c'est déjà elle que prévient
  //    l'ARRIVÉE d'une pièce (`postfachEingangNotif`) : le retour d'une preuve
  //    au dossier est le même fait pour elle.
  //  ⑤ pas de verrou de mois : une photo de chantier ne porte pas de mois de
  //    paie — elle n'a ni montant ni jour compté. Écrire un verrou sur une
  //    date qui ne décide de rien serait un décor, pas une garde ; le dire est
  //    plus honnête que de le mimer.
  //  IDEMPOTENTE : une photo déjà revenue ne se duplique pas dans le Kasten.
  // ------------------------------------------------------------
  async fotoWiederherstellen(baustelleKey, fotoId, { wer = "", drole = "", grund = "", baustelle = "" } = {}) {
    if (!baustelleKey || !fotoId) return null;
    if (!darfDateien(drole)) return null;
    const g = clean(grund);
    if (!g) throw new Error("Grund ist Pflicht — warum kommt das Foto zurück?");
    const korb = await sGet(FOTOS_PAPIERKORB_KEY, []);
    const liste = Array.isArray(korb) ? korb : [];
    const weg = liste.find((f) => f && f.id === fotoId && f.baustelleKey === baustelleKey) || null;
    if (!weg) throw new Error("Foto nicht im Papierkorb");
    const S = await sGet(BAUSTELLENFOTOS_KEY, {});
    const alte = S[baustelleKey] || [];
    // PR-verw-c-04 (11.11) : la photo est déjà revenue dans CE Kasten et sa
    // ligne de corbeille est restée (écriture de la corbeille en collision,
    // geste rejoué, ou retrait à moitié fait) — on FINIT le geste au lieu de
    // lever : la ligne de corbeille part, le dossier ne change pas.
    if (alte.some((f) => f && f.id === fotoId)) {
      await sSet(FOTOS_PAPIERKORB_KEY, liste.filter((f) => !(f && f.id === fotoId && f.baustelleKey === baustelleKey)));
      invalidateFotos();
      return alte.find((f) => f && f.id === fotoId);
    }
    // PR-verw-c-03 (11.11) : la même pièce (même id) vit dans un AUTRE Kasten
    // (déplacée pendant le retrait) — la remettre ici la compterait deux fois.
    const ailleurs = fotoKastenVon(S, fotoId);
    if (ailleurs) {
      await korbOhneFantome(S, fotoId);
      throw new Error(`Foto ist bereits im Dossier ${ailleurs}`);
    }
    const { geloescht, deletedAt, geloeschtVon, geloeschtGrund, baustelleKey: bk, ...rein } = weg;
    void geloescht; void geloeschtVon; void geloeschtGrund; void bk;
    const zurueck = { ...rein, wiederhergestelltVon: clean(wer) || null,
      wiederhergestelltAm: new Date().toISOString(), wiederhergestelltGrund: g };
    await sSet(BAUSTELLENFOTOS_KEY, { ...S, [baustelleKey]: [...alte, zurueck] });
    await sSet(FOTOS_PAPIERKORB_KEY,
      liste.filter((f) => !(f && f.id === fotoId && f.baustelleKey === baustelleKey)));
    invalidateFotos();
    // S102-1, meme famille et meme doctrine : le chemin du RETOUR portait le
    // second `logEreignis` nu du fichier. Les deux `sSet` sont faits et la
    // photo est de nouveau au dossier ; une chute du journal n'annulait donc
    // rien, mais elle sautait la cloche et le `return`, et l'ecran annoncait
    // une erreur pour une remise en place qui avait reussi.
    try {
      await logEreignis({ domaene: "dateien", aktion: "foto_wiederhergestellt",
        akteur: clean(wer) || null, ref: fotoId, grund: g,
        vorher: "entfernt", nachher: `${zurueck.name || "Foto"} · ${zurueck.von || "—"}`,
        details: { baustelleKey, fileId: zurueck.fileId || null, name: zurueck.name || "",
          entferntAm: deletedAt || null, rolle: clean(drole) } });
    } catch (err) { console.warn("[dateien] Verlauf des zurueckgeholten Fotos", err); }
    try {
      const meldung = postfachEingangNotif({ baustelleKey, fileId: zurueck.fileId,
        name: zurueck.name, von: clean(wer) || DROLE_LABEL[clean(drole)] || "", baustelle });
      if (meldung) await notificationsRepository.sende({ ...meldung,
        id: "foto-zurueck-" + baustelleKey + "-" + fotoId,
        titel: "Foto wieder im Dossier" });
    } catch (e) { console.warn("[dateien] Glocke Foto-Rückweg", e); }
    return zurueck;
  },

  // ------------------------------------------------------------
  //  05.09.2026, scénarios terrain · S56 — LA PIÈCE QUI S'EST TROMPÉE DE
  //  BOÎTE AUX LETTRES.
  //
  //  MESURÉ À L'ÉCRAN (remesure S56, 05.09) : le tableau d'impact attend
  //  « le compteur des deux Postfächer bouge de −1 / +1 » quand Nadja Ritter
  //  reclasse la photo du carton du Bahnhof vers la Brücke. Le bouton n'existe
  //  pas à l'écran ET la porte n'existe pas dans ce fichier : `fotoHinzufuegen`
  //  et `fotoLoeschen` sont les deux seuls gestes du magasin. Le seul chemin
  //  praticable était donc « supprimer ici, redéposer là » — et il MENT deux
  //  fois : le Verlauf écrit `foto_geloescht` (une preuve retirée, alors que
  //  personne n'a rien retiré) puis `foto_hinzugefuegt` avec un NOUVEL auteur
  //  et une NOUVELLE heure ; la photo perd celui qui l'a prise et le moment où
  //  elle a été prise — c'est-à-dire exactement ce qui en fait une preuve.
  //
  //  LA PIÈCE VOYAGE ENTIÈRE : `von`, `ts`, `fileId` et `id` restent ceux du
  //  dépôt d'origine. C'est ce qui distingue un DÉPLACEMENT d'un couple
  //  suppression + dépôt, et c'est aussi ce qui garde le suivi de traitement
  //  (`state:dateien_status`, clefs `foto:<id>`) accroché à la même pièce —
  //  rien à recoller, rien à balayer.
  //   ① rôle habilité : la MÊME matrice que le dépôt et le retrait
  //     (`darfDateien`, domaine `dateien`) ; refus SILENCIEUX comme ses
  //     voisines (n°250 ⑥), et l'appelant muet passe (R21 ④).
  //   ② motif OBLIGATOIRE : « elle appartient au Postfach de la Brücke, pas à
  //     celui du Bahnhof » est TOUTE l'information du geste. Porte neuve, donc
  //     née à la règle du 04.09 — comme `fotoWiederherstellen`.
  //   ③ la ligne de Verlauf nomme les DEUX Kästen, avant → après.
  //   ④ la cloche à l'Einsatzleitung du chantier D'ARRIVÉE : pour elle, une
  //     pièce ENTRE — le même fait que `fotoHinzufuegen` lui signale déjà.
  //     Aucune cloche au départ : rien n'y est perdu, la pièce reste
  //     retrouvable et le Verlauf dit où elle est allée.
  //   ⑤ pas de verrou de mois, pour la raison écrite au ⑤ de la porte
  //     voisine : une photo de chantier ne porte ni montant ni jour compté.
  //  IDEMPOTENTE : rejouée sur une photo DÉJÀ arrivée (F5, double clic), elle
  //  ne dédouble rien et n'écrit aucune seconde ligne.
  // ------------------------------------------------------------
  async fotoVerschieben(vonKey, nachKey, fotoId, { wer = "", drole = "", grund = "", baustelle = "" } = {}) {
    if (!vonKey || !nachKey || !fotoId) return null;
    if (!darfDateien(drole)) return null;   // R21 ④ — la matrice, pas un mode d'affichage
    if (vonKey === nachKey) throw new Error("Quelle und Ziel sind derselbe Kasten");
    const g = clean(grund);
    if (!g) throw new Error("Grund ist Pflicht — warum wechselt das Foto den Kasten?");
    const S = await sGet(BAUSTELLENFOTOS_KEY, {});
    const quelle = S[vonKey] || [];
    const ziel = S[nachKey] || [];
    const foto = quelle.find((f) => f && f.id === fotoId) || null;
    const schonDa = ziel.some((f) => f && f.id === fotoId);
    // Le rejeu du même geste : la pièce est déjà arrivée, la source ne l'a
    // plus. Rien à faire, rien à dire — le magasin est idempotent, le journal
    // aussi (Q20 : on ne journalise pas un no-op).
    if (!foto) { if (schonDa) return S; throw new Error("Foto nicht in diesem Postfach"); }
    if (schonDa) throw new Error("Foto liegt bereits im Ziel-Postfach");
    const eintrag = { ...foto, herkunftKasten: vonKey, verschobenVon: clean(wer) || null,
      verschobenAm: new Date().toISOString(), verschobenGrund: g };
    const neu = { ...S, [vonKey]: quelle.filter((f) => f && f.id !== fotoId),
      [nachKey]: [...ziel, eintrag] };
    await sSet(BAUSTELLENFOTOS_KEY, neu);
    invalidateFotos();
    // n°158 — un déplacement est une décision : qui, quand, d'où, vers où, et
    // POURQUOI. Les deux Kästen sont dans `vorher`/`nachher` en clair, pas
    // seulement dans `details` : c'est la colonne que le Verlauf affiche.
    try {
      await logEreignis({ domaene: "dateien", aktion: "foto_verschoben",
        akteur: clean(wer) || null, ref: fotoId, grund: g,
        vorher: `${foto.name || "Foto"} · ${vonKey}`,
        nachher: `${foto.name || "Foto"} · ${nachKey}`,
        dateien: [foto.fileId].filter(Boolean),
        details: { vonKey, nachKey, fileId: foto.fileId || null, name: foto.name || "",
          von: foto.von || null, ts: foto.ts || null,
          anzahlQuelle: neu[vonKey].length, anzahlZiel: neu[nachKey].length,
          rolle: clean(drole) } });
    } catch { /* la trace ne défait pas une écriture déjà vraie */ }
    try {
      const meldung = postfachEingangNotif({ baustelleKey: nachKey, fileId: foto.fileId,
        name: foto.name, von: clean(wer) || DROLE_LABEL[clean(drole)] || "", baustelle });
      if (meldung) await notificationsRepository.sende({ ...meldung,
        id: "foto-umzug-" + nachKey + "-" + fotoId,
        titel: "Foto aus einem anderen Postfach" });
    } catch (e) { console.warn("[dateien] Glocke Foto-Umzug", e); }
    return neu;
  },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const dateienRepository = seriellesRepository(DATEIEN_STATUS_KEY, _dateienRepositoryRoh, { nurLesen: ["statusList", "fotosList", "fotoPapierkorb", "archivList"],
  // 17.09.2026 — domaine `dateien` (Dateien & Postfach). DEUX CASCADES
  // RESTENT DEHORS : `statusSetzen` (le Datencenter et les Aushaenge la
  // jouent — G8-BEKANNT n°250) et `baustelleArchivieren`
  // (lib/baustelleCascade.js, la fermeture d'un chantier).
  wache: torWache("dateien", {
    ohneWache: ["statusSetzen", "baustelleArchivieren"],
  }),
});

// ============================================================
//  Seed DÉMO — remplit l'Eingang de plusieurs domaines et le Postfach d'une
//  Baustelle (photos). Idempotent (flag `demo` / clés stables). Les fichiers
//  LN & Tankbelege sont déjà seedés par leurs modules (ln, kraftstoff) ; ici
//  on ajoute les Baustellen-Fotos + quelques statuts de suivi pour montrer le
//  cycle neu → in_bearbeitung → bearbeitet.
//
//  `weeks` : les semaines de la démo (data.weeks) — on accroche les photos à
//  la 2ᵉ semaine (celle ouverte par défaut), bloc 0 (Kaiserslautern Hbf), qui
//  porte déjà un LN akzeptiert avec fichier (LN+RE) → Postfach « rempli ».
// ============================================================
async function seedFile(id, name, label = name, untertitel = "Baustellen-Foto", art = "foto") {
  const cur = await sGet("file:" + id, null);
  // Met aussi à niveau les anciens fichiers de démo invisibles (1×1 px).
  if (cur && String(cur.data || "").length > 500) return;
  await sSet("file:" + id, { name, type: "image/svg+xml", data: demoPreviewDataUrl(label, untertitel, art) });
}

export async function seedeDemoDateien(weeks = []) {
  // Krankmeldung (AU) de la démo — le binaire référencé par l'antrag demo2
  // (state:antraege, fileId=au-demo-milan) → Eingang de la Verwaltung.
  await seedFile("au-demo-milan", "AU_Sverre_Morgental.pdf", "Arbeitsunfähigkeitsbescheinigung", "Mitarbeiter-Dokument", "dokument");
  if (!weeks || !weeks.length) return;
  const w = weeks[weeks.length > 1 ? 1 : 0]; // 2ᵉ semaine (ouverte par défaut)
  if (!w || !w.tag) return;
  const baustelleKey = `${w.tag}|0`; // bloc 0 = Kaiserslautern Hbf (LN akzeptiert)

  // 1) Baustellen-Fotos du dossier (Postfach « rempli »).
  const fotos = await sGet(BAUSTELLENFOTOS_KEY, {});
  if (!(fotos[baustelleKey] || []).some((f) => f.demo)) {
    await seedFile("foto-demo-1", "Baustelle_Gleis_vorher.jpg", "Gleisbereich (vorher)");
    await seedFile("foto-demo-2", "Absperrung_montiert.jpg", "Absperrung montiert");
    await seedFile("foto-demo-3", "Materiallieferung.jpg", "Materiallieferung");
    const liste = [
      { id: "foto-demo-1", fileId: "foto-demo-1", name: "Gleisbereich (vorher)", note: "Zustand bei Ankunft", von: "Enno Sandmark", ts: new Date(Date.now() - 3 * 3600000).toISOString(), demo: true },
      { id: "foto-demo-2", fileId: "foto-demo-2", name: "Absperrung montiert", note: "Sicherung Ostseite", von: "Linus Tannreich", ts: new Date(Date.now() - 2 * 3600000).toISOString(), demo: true },
      { id: "foto-demo-3", fileId: "foto-demo-3", name: "Materiallieferung", note: "Anlieferung 07:30", von: "Enno Sandmark", ts: new Date(Date.now() - 1 * 3600000).toISOString(), demo: true },
    ];
    await sSet(BAUSTELLENFOTOS_KEY, { ...fotos, [baustelleKey]: [...(fotos[baustelleKey] || []), ...liste] });
    invalidateFotos();
  }

  // 2) Statuts de suivi : montrer les 3 états dans l'Eingang.
  //    · le Tankbeleg de démo (seedé par kraftstoff) → in_bearbeitung
  //    · le LN akzeptiert avec fichier → bearbeitet (déjà dérivé, on l'ancre)
  const status = await sGet(DATEIEN_STATUS_KEY, {});
  if (!status.__demo) {
    const fuelreq = await sGet("state:fuelreq", null);
    const belegMitDatei = ((fuelreq && fuelreq.belege) || []).find((b) => b && b.dateiId);
    const neu = { ...status, __demo: true };
    if (belegMitDatei) neu["tankbeleg:" + belegMitDatei.id] = { status: "in_bearbeitung", ts: new Date().toISOString(), bearbeiter: "Kraftstoff" };
    neu["foto:foto-demo-1"] = { status: "bearbeitet", ts: new Date().toISOString(), bearbeiter: "Einsatzleitung" };
    await sSet(DATEIEN_STATUS_KEY, neu);
    invalidateStatus();
  }
}

// ============================================================
//  11.11.2026 · PR-verw-c-03 (bus …p-verw-c…0vm1) — LA CORBEILLE GARDAIT UN
//  FANTÔME. B retire X du Kasten K1 pendant que A déplace X vers K2 : la
//  corbeille de B est écrite, l'écriture du dossier tombe en collision, le
//  geste rejoué ne trouve plus X dans K1 et sortait sans rien reprendre.
//  Mesuré : X vivante dans K2 ET en corbeille de K1, puis « Wiederherstellen »
//  la remettait dans K1 — une photo comptée deux fois.
//  LA RÈGLE : une ligne de corbeille dont l'id vit dans un Kasten du dossier
//  est un fantôme (une pièce garde son id d'un Kasten à l'autre, S56) ; elle
//  part. Rien n'est écrit quand il n'y en a pas.
// ============================================================
function fotoKastenVon(S, fotoId) {
  for (const [k, l] of Object.entries(S || {})) if (Array.isArray(l) && l.some((f) => f && f.id === fotoId)) return k;
  return null;
}
async function korbOhneFantome(S, fotoId) {
  if (!fotoKastenVon(S, fotoId)) return;
  const korb = await sGet(FOTOS_PAPIERKORB_KEY, []);
  const liste = Array.isArray(korb) ? korb : [];
  const rest = liste.filter((f) => !(f && f.id === fotoId));
  if (rest.length !== liste.length) { await sSet(FOTOS_PAPIERKORB_KEY, rest); invalidateFotos(); }
}
