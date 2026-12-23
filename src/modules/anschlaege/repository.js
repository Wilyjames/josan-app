// ============================================================
//  Repository Schwarzes Brett (Anschläge) — PLAN-V2 §2.8 / §7-P6.
//  Deux stores KV : state:anschlaege = { items:[…] } et
//  state:anschlag_lesungen = { [anschlagId]: { [leserId]: iso } }.
//  Coexiste avec le legacy (state:brett / state:brettack) qu'il MIGRE une
//  fois (idempotent), sans jamais réécrire les clés v1.
//
//  Backend : 'kv' (sert aussi la démo, en mémoire). Realtime : topic Broadcast
//  « anschlaege » → invalidation debouncée (§1.3).
// ============================================================
import { sGet, sGetViele, sSet, sSeriell, seriellesRepository } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { isoDay } from "../../lib/dates.js";
import { clean } from "../../lib/format.js";
import { logEreignis, verlaufAkteur, akteurWirdErwartet, aufAkteur } from "../../lib/verlauf.js";
import { darfSchreiben, istProfil, schreibRechteAktuell } from "../../lib/roles.js";
import { torWache } from "../../lib/torwache.js"; import { automatikDarf, automatikWarten } from "../../lib/automatikTor.js";
import { dateienRepository } from "../dateien/repository.js"; import { schalterAn as schalterAnKarte } from "../../lib/schalterKarte.js";   // n°606 d3-09
import { baueAnschlag, migriereBrett, lesungGueltig, brettMigrationErlaubt, anschlagText, kurzTitel, istGueltig } from "./logic.js"; import { signaturWert, lesungZeit } from "./versionSigniert.js";   // n°94 : la signature porte la version vue (clé AUS)
import { kommWelt } from "../../lib/demo/kommWelt.js";   // 08.11 KOMM-DESIGN-3 : monde « komm » (DEV seulement)
function erstelltSpurAn() { try { return schalterAnKarte("anschlaege:erstellt_spur_1123") === true; } catch { return false; } }   // clé anschlaege:erstellt_spur_1123 ; AUS = la ligne d'avant, octet pour octet
export const ANSCHLAEGE_KEY = "state:anschlaege";
export const LESUNGEN_KEY = "state:anschlag_lesungen";
export const ANSCHLAEGE_QK = ["anschlaege", "state"];
export const LESUNGEN_QK = ["anschlaege", "lesungen"];
export const ANSCHLAEGE_TOPIC = "anschlaege";
const MAX = 200; // borne de rétention KV
let migrationWartet = false;   // R3.4 : une seule attente du profil par page (migriereVomLegacy)

function invalidate() {
  try {
    queryClient.invalidateQueries({ queryKey: ANSCHLAEGE_QK });
    queryClient.invalidateQueries({ queryKey: LESUNGEN_QK });
  } catch { /* hors React */ }
}

// ------------------------------------------------------------
//  05.09.2026, S72 — LA PORTE DU BRETT N AVAIT AUCUNE GARDE DE ROLE.
//
//  Les trois gestes (`erstellen`, `aendern`, `loeschen`) acceptaient n importe
//  quel appelant : le seul verrou etait a l ecran, et il posait la MAUVAISE
//  question (`allTopics`, le nombre de sujets de messagerie — voir
//  SCHREIB_BEREICHE.anschlaege, roles.js). Le droit vit desormais dans la
//  matrice, reglable par la Geschaeftsfuehrung, et la porte le relit.
//
//  CE QUE LA GARDE NE JUGE PAS, ET POURQUOI. `vonRolle` est ici, depuis le
//  02.09, un LIBELLE d auteur autant qu un profil : la migration du legacy, le
//  semis de demo, les restaurations de backup et le banc R16 (qui passe
//  « dispo », un mot qui n est pas un profil) n ont pas de personne derriere
//  eux. Un nom que la matrice ne connait pas n est donc pas une ROLE a juger —
//  c est un appelant technique, et lui refuser le geste retirerait une trace
//  au lieu d en ajouter une (meme raison que `loeschen`, l. plus bas). Ce que
//  la garde arrete, c est le cas reel : un profil CONNU que la matrice
//  n autorise pas — la Lohnbuchhaltung ou le Statistiker qui publierait un
//  Aushang a toute la maison.
// ------------------------------------------------------------
//  Les SURCHARGES traversent (`schreibRechte`) : un domaine reglable dont la
//  porte ne lirait que le standard ferait mentir le tableau des Schreibrechte —
//  la Geschaeftsfuehrung ajouterait un profil, l ecran lui montrerait le
//  formulaire, et la porte le renverrait. L ecran et la porte posent donc la
//  MEME question, avec les MEMES surcharges.
function rollenSperre(vonRolle, schreibRechte = null) {
  const r = clean(vonRolle);
  if (!r || !istProfil(r)) return null;
  if (darfSchreiben("anschlaege", r, schreibRechte)) return null;
  return new Error("Diese Rolle darf keine Aushänge verwalten");
}

const _anschlaegeRepositoryRoh = {
  async list() { const kw = kommWelt(); return kw ? { items: kw.anschlaege } : sGet(ANSCHLAEGE_KEY, { items: [] }); },
  async lesungen() { return sGet(LESUNGEN_KEY, {}); },

  /** Créer une annonce. */
  async erstellen({ titel, text, dateiName, dateiId, zielgruppe, gueltigBis, von, vonRolle,
    schreibRechte = null, clientRequestId = null }) {
    const sperre = rollenSperre(vonRolle, schreibRechte);   // S72 — la matrice, pas `allTopics`
    if (sperre) throw sperre;
    const store = await sGet(ANSCHLAEGE_KEY, { items: [] });
    // 15.10.2026 (LAUF 4, D-IDEM — forme (a), tranchee par Proprietaire) — UN
    // DOUBLE ENVOI N'EST PAS DEUX ANNONCES. Mesure du banc rouge : deux
    // departs du meme clic posaient 2 annonces identiques, et ce n'est pas
    // seulement du bruit au tableau — chacune reclame sa Lesebestaetigung a
    // toute la maison (une signature de plus par personne, pour rien), et
    // chacune pousse la retention `.slice(-MAX)` ci-dessous, qui EVINCE une
    // annonce ancienne avec ses quittances (R16 A10). Un doublon coute donc
    // une annonce vraie a l'autre bout de la liste.
    // L'envoi porte sa propre clef, frappee par l'EMETTEUR : une clef deja vue
    // rend l'annonce deja ecrite, sans erreur a l'appelant et sans second
    // effet. Deux publications DELIBEREES portent deux clefs.
    const ruf = clean(clientRequestId) || null;
    const gleicherRuf = ruf
      && ((store && store.items) || []).find((x) => x && x.clientRequestId === ruf);
    if (gleicherRuf) return { store, anschlag: gleicherRuf, wiederholung: true };
    // R16 A5 (02.09.2026, agents) — « LA GARDE ANNONCE VIDE ÉTAIT MORTE ».
    // Elle jugeait l'objet CONSTRUIT (`!a.titel`), or `baueAnschlag` donne
    // toujours au moins le titre « Aushang » : la garde ne pouvait jamais se
    // déclencher, et seul l'écran refusait le vide. On juge donc la SAISIE —
    // écran ET réseau refusent le même vide (A1). Sans cela, un import ou un
    // rejeu publiait un « Aushang » sans contenu et réclamait une
    // Lesebestätigung à toute la maison, tout en rendant `{ leer: true }`
    // jamais : l'appelant se croyait refusé alors qu'il venait d'écrire.
    if (!clean(titel) && !clean(text)) return { store, leer: true };
    // La clef se pose SUR l'annonce — l'idiome de la maison : pas de registre
    // separe a tenir, la piece ecrite porte ce qui l'a fait naitre.
    // `baueAnschlag` garde sa forme : il sert aussi la migration du legacy.
    const a = { ...baueAnschlag({ titel, text, dateiName, dateiId, zielgruppe, gueltigBis, von, vonRolle }),
      clientRequestId: ruf };
    // 17.10.2026 (BUGS-947 · train 4) — ET L'ENVOI SANS CLEF NE DOUBLE PLUS
    // NON PLUS. La clef reste le chemin fort (deux clefs = deux publications
    // voulues) ; mais un emetteur qui n'en frappe pas — rejeu hors ligne,
    // F5 pendant l'envoi — posait encore deux annonces identiques, et
    // didem-19 le mesurait. La forme est celle que Proprietaire a tranchee pour
    // buero (14-16.10) : l'egalite de contenu ENTIERE dans la minute, en
    // sautant les pieces a clef. Deux publications deliberees du meme texte
    // a plus d'une minute d'ecart restent deux annonces.
    const jetztMs = Date.parse(a.ts);
    const zielWort = JSON.stringify(a.zielgruppe);
    const gleicherInhalt = Number.isFinite(jetztMs) && !ruf
      && ((store && store.items) || []).find((x) => {
        if (!x || x.clientRequestId) return false;
        const dann = Date.parse(x.ts);
        if (!Number.isFinite(dann) || Math.abs(jetztMs - dann) > 60000) return false;
        return x.titel === a.titel && x.text === a.text
          && (x.dateiName || null) === a.dateiName && (x.dateiId || null) === a.dateiId
          && JSON.stringify(x.zielgruppe) === zielWort
          && (x.gueltigBis || null) === a.gueltigBis
          && x.von === a.von && (x.vonRolle || null) === a.vonRolle;
      });
    if (gleicherInhalt) return { store, anschlag: gleicherInhalt, wiederholung: true };
    const alle = [...((store && store.items) || []), a];
    const items = alle.slice(-MAX);
    const neu = { ...store, items };
    await sSet(ANSCHLAEGE_KEY, neu);
    // ------------------------------------------------------------
    //  18.10.2026 · BUGS-947 · train 4, colonne PRÜFSTAND — PUBLIER UN AUSHANG
    //  N'ÉCRIVAIT RIEN AU JOURNAL.
    //
    //  Mesure du banc (BEWEIS-BANC-2026-12-15.jsonl:57, geste
    //  `2026-12-15|projektmanager|aushang|B08#woche3`, 5 passages) : « aucune
    //  entrée au journal ». Le contrôle AUDIT du Gate Sweep était pourtant
    //  VERT, et il avait raison sur ce qu'il regarde : le corps de la porte
    //  contient bien un `logEreignis`. Mais le seul qu'il contenait est celui
    //  de la RÉTENTION, trois lignes plus bas, sous `if (verdraengt.length)` —
    //  il ne part que le jour où la liste déborde. Un appel d'audit sous
    //  condition se lit comme un audit, et n'en est un que ce jour-là.
    //
    //  Or un Aushang n'est pas un geste discret : il réclame une
    //  Lesebestätigung à TOUTE la maison. Qu'il naisse sans une ligne au
    //  Verlauf est précisément le trou que l'audit existe pour fermer. La
    //  ligne part ici, APRÈS l'écriture et APRÈS les deux retours de rejeu
    //  (clef et contenu) : un envoi reconnu comme répétition ne journalise
    //  pas deux fois ce qui n'a eu lieu qu'une.
    // ------------------------------------------------------------
    await logEreignis({
      domaene: "anschlaege", aktion: "anschlag_erstellt", akteur: von || null,
      rolle: vonRolle || null, ref: a.id,
      details: { titel: a.titel, zielgruppe: a.zielgruppe, gueltigBis: a.gueltigBis || null }, ...(erstelltSpurAn() ? { nachher: a.titel, details: { titel: a.titel, zielgruppe: a.zielgruppe, gueltigBis: a.gueltigBis || null, lesebestaetigungFaellig: istGueltig(a) } } : {}),   // n°606 d3-09 : AN = ce qui est publié, et si une Lesebestätigung est demandée
    });
    // R16 A10 (02.09.2026, agents) — « LA RÉTENTION ÉVINÇAIT UNE ANNONCE ET
    // ABANDONNAIT SES QUITTANCES ». `.slice(-MAX)` coupait la tête de la liste
    // sans toucher aux lectures et sans un mot : les signatures « gelesen und
    // verstanden » restaient pour toujours sous un id qui ne désignait plus
    // rien — des orphelins qui grossissent la clé à chaque tour. Ce que la
    // rétention emporte, elle l'emporte en ENTIER, et elle le DIT (doctrine
    // n°158 : pas d'écriture muette). `loeschen` nettoyait déjà ; ce chemin non.
    const verdraengt = alle.slice(0, alle.length - items.length)
      .map((x) => x && x.id).filter(Boolean);
    if (verdraengt.length) {
      const les = await sGet(LESUNGEN_KEY, {});
      const rest = { ...(les || {}) };
      let quittungen = 0;
      for (const id of verdraengt) if (rest[id]) { delete rest[id]; quittungen++; }
      if (quittungen) await sSet(LESUNGEN_KEY, rest);
      await logEreignis({
        domaene: "anschlaege", aktion: "verdraengt", akteur: von || null, ref: a.id,
        details: { grenze: MAX, verdraengt, quittungen, titel: alle.slice(0, alle.length - items.length).map((x) => x && x.titel).filter(Boolean).slice(0, 3).join(", ") || null },
      });
    }
    invalidate();
    return { store: neu, anschlag: a };
  },

  // ------------------------------------------------------------
  //  04.09.2026 — R7 · L'AUSHANG SE CORRIGE, ET SES SIGNATURES RESTENT.
  //
  //  (audit ENTSCHEIDUNGEN-OHNE-RUECKWEG l.246 : « le champ saisi non
  //  corrigeable le plus net du dépôt » ; l.249 ; SZENARIEN S72 / l.112.)
  //  Une faute de date dans « Betriebsversammlung am Freitag » n'avait qu'un
  //  seul remède : supprimer et republier. Or supprimer laisse les signatures
  //  ORPHELINES (doctrine du 02.09, l.85-101 ci-dessous : elles datent un
  //  fait, elles survivent à l'annonce) et republier redemande la
  //  Lesebestätigung à toute la maison. Le prix d'une virgule était donc :
  //  soixante-neuf accusés de lecture à refaire.
  //
  //  CE QUE CETTE PORTE GARDE : l'id, donc les signatures — `state:anschlag_
  //  lesungen` n'est pas touché d'un octet. CE QU'ELLE POSE : `geaendertAm`,
  //  `geaendertVon`, `geaendertGrund`, pour que personne ne croie avoir signé
  //  le texte d'après. CE QU'ELLE DIT : `vorher` → `nachher` sur le titre, et
  //  `signaturenBehalten: true` dans les détails — le lecteur du journal doit
  //  pouvoir décider lui-même si les accusés valent encore.
  //
  //  Le motif est PFLICHT : modifier un avis déjà signé par des gens, c'est
  //  changer ce qu'ils ont signé.
  // ------------------------------------------------------------
  //  05.09.2026, S72 — ✎ PORTE AUSSI LA PIÈCE JOINTE. « Nina publie un second
  //  Anschlag … pièce jointe Anfahrt_Mainblick.pdf. Hanna Y AJOUTE le plan des
  //  lits » (l.2762). Le panneau ✎ corrigeait le titre, le texte, la cible et
  //  la date, et laissait l'annexe gravée : joindre une pièce à un avis déjà
  //  publié n'avait qu'un remède, ✕ + republier — c'est-à-dire jeter les
  //  accusés déjà donnés pour ajouter un PDF. Ce n'est PAS un changement de
  //  FOND : le texte signé n'a pas bougé, donc aucune signature n'est
  //  invalidée (`inhaltGeaendert` ne la compte pas) ; le Verlauf, lui, le dit.
  async aendern({ id, titel, text, zielgruppe, gueltigBis, dateiName, dateiId, von, vonRolle, grund, schreibRechte = null }) {
    const sperre = rollenSperre(vonRolle, schreibRechte);   // S72
    if (sperre) throw sperre;
    if (!id) throw new Error("Anschlag fehlt");
    if (!clean(grund)) throw new Error("Ohne Begründung ist keine Änderung möglich");
    const store = await sGet(ANSCHLAEGE_KEY, { items: [] });
    const alte = (store && store.items) || [];
    const alt = alte.find((a) => a && a.id === id) || null;
    if (!alt) throw new Error("Anschlag nicht gefunden");
    // 04.09.2026 — ronde ABC : « NE PAS VIDER » n'est pas « NE PAS TOUCHER ».
    // Cette garde tirait aussi quand titre et texte n'étaient pas FOURNIS :
    // corriger la seule Zielgruppe — le geste que l'écran ✎ ouvre depuis
    // aujourd'hui — était donc refusé par « Bitte Titel oder Text eingeben »,
    // un message qui ne parlait de rien. Elle ne juge plus que ce que
    // l'appelant a réellement posé sur la table.
    const beruehrt = titel !== undefined || text !== undefined;
    if (beruehrt && !clean(titel) && !clean(text)) throw new Error("Bitte Titel oder Text eingeben");
    const jetzt = new Date().toISOString();
    const textNeu = text === undefined ? alt.text : anschlagText(text);   // 11.11 : même forme qu'à la création
    // R3.3 — ein geleerter Titel wird wie beim Anlegen aus dem Text gebildet ;
    // vorher kam der alte still zurück, während die Meldung « geändert » sagte.
    const titelNeu = titel === undefined ? alt.titel : clean(titel) || kurzTitel(textNeu) || alt.titel;
    // ------------------------------------------------------------
    //  05.09.2026, S72 — LE FOND A-T-IL BOUGE ?
    //  « la modification remet-elle a zero les accuses de lecture ? Oui, quand
    //  la modification touche le fond (titel/text) » (SZENARIEN l.2760).
    //  `geaendertAm` marque TOUT changement (cible, date de fin comprises) et
    //  reste inchange ; `inhaltGeaendertAm` ne marque que le fond, et c est lui
    //  seul qui decide qu une signature ne porte plus sur le texte affiche
    //  (logic.js `lesungGueltig`). Le magasin des signatures n est toujours pas
    //  touche d un octet — on ne detruit pas une preuve vraie, on cesse
    //  seulement de la compter pour un texte qu elle n a pas signe.
    //  Bord 1 de S72 : enregistrer DEUX FOIS la meme correction ne remet a
    //  zero qu une fois — le second passage ne change plus le fond, donc
    //  `inhaltGeaendertAm` ne bouge pas et aucune signature neuve ne tombe.
    // ------------------------------------------------------------
    const inhaltGeaendert = (alt.titel || "") !== (titelNeu || "") || anschlagText(alt.text) !== anschlagText(textNeu);   // 11.11 : un blanc de fin de ligne n'est pas un changement de fond
    const neu = {
      ...alt,
      titel: titelNeu,
      text: textNeu,
      zielgruppe: zielgruppe === undefined ? alt.zielgruppe : baueAnschlag({ zielgruppe, id: id }).zielgruppe,   // 11.11 : même forme qu'à la création (« sakra » → ["sakra"])
      gueltigBis: gueltigBis === undefined ? alt.gueltigBis : (gueltigBis || null),
      dateiName: dateiName === undefined ? (alt.dateiName || null) : (dateiName || null),
      dateiId: dateiId === undefined ? (alt.dateiId || null) : (dateiId || null),
      geaendertAm: jetzt,
      geaendertVon: von || null, geaendertVonRolle: vonRolle || null,   // AUD-D07-G2-008 : le profil, pour dire « Einsatzleitung » si le nom manque
      geaendertGrund: clean(grund),
      inhaltGeaendertAm: inhaltGeaendert ? jetzt : (alt.inhaltGeaendertAm || null),
    };
    const items = alte.map((a) => (a && a.id === id ? neu : a));
    await sSet(ANSCHLAEGE_KEY, { ...store, items });
    const les = await sGet(LESUNGEN_KEY, {});
    const fuer = (les && les[id]) || {};
    const unterschriften = Object.keys(fuer).length;
    // Ce que la correction rend CADUC (jamais ce qu'elle efface) : le journal
    // doit permettre de relire « 1/6 → 0/6 » sans ouvrir l'écran.
    const entwertet = inhaltGeaendert   // 11.11 : ce que CETTE correction rend caduc — pas ce qui l'était déjà
      ? Object.keys(fuer).filter((k) => lesungGueltig(alt, fuer[k])).length
      : 0;
    await logEreignis({
      domaene: "anschlaege", aktion: "anschlag_geaendert", akteur: von || null,
      rolle: vonRolle || null, ref: id, grund: clean(grund),
      vorher: alt.titel || null, nachher: neu.titel || null,
      details: { unterschriften, signaturenBehalten: true,
        zielgruppeVorher: alt.zielgruppe, zielgruppeNachher: neu.zielgruppe,
        gueltigBisVorher: alt.gueltigBis || null, gueltigBisNachher: neu.gueltigBis || null,
        textGeaendert: anschlagText(alt.text) !== anschlagText(neu.text),
        inhaltGeaendert, entwerteteUnterschriften: entwertet,
        anhangVorher: alt.dateiName || null, anhangNachher: neu.dateiName || null },
    });
    invalidate();
    return { store: { ...store, items }, anschlag: neu, unterschriften, inhaltGeaendert, entwertet };
  },

  //  04.09.2026 — R7 · UNE SIGNATURE POSÉE PAR ERREUR SE RETIRE.
  //  (audit l.249 : « `alsGelesen` est idempotent et n'a AUCUN inverse » ;
  //  SZENARIEN l.112.) « gelesen und verstanden » est une SIGNATURE — c'est
  //  précisément pour cela qu'elle ne doit pas rester quand elle est fausse :
  //  un doigt qui glisse sur un téléphone valait, jusqu'ici, la preuve qu'un
  //  homme avait lu l'obligation de port des EPI. La preuve fausse est pire
  //  que l'absence de preuve.
  //  Elle ne disparaît pas en silence : la ligne de Verlauf garde QUI l'avait
  //  posée, QUAND, et pourquoi elle a été retirée. Ce que le sidecar perd,
  //  le journal le tient.
  async lesungZuruecknehmen({ id, leserId, grund, von, vonRolle }) {
    if (!id || !leserId) throw new Error("Anschlag oder Leser fehlt");
    if (!clean(grund)) throw new Error("Ohne Begründung ist keine Änderung möglich");
    const les = await sGet(LESUNGEN_KEY, {});
    const fuer = (les && les[id]) || {};
    const wann = lesungZeit(fuer[leserId]);   // n°94 : l'heure, aussi pour une signature-objet
    if (!wann) throw new Error("Für diesen Leser ist keine Lesebestätigung vorhanden");
    const rest = { ...fuer };
    delete rest[leserId];
    await sSet(LESUNGEN_KEY, { ...(les || {}), [id]: rest });
    await logEreignis({
      domaene: "anschlaege", aktion: "lesung_zurueckgenommen", akteur: von || null,
      rolle: vonRolle || null, ref: id, grund: clean(grund),
      vorher: wann, nachher: null,
      details: { leserId, verbleibendeUnterschriften: Object.keys(rest).length },
    });
    invalidate();
    return { ok: true, wann };
  },

  /** Retirer une annonce du Brett — ses signatures RESTENT (voir ci-dessous). */
  // 04.09.2026 — `grund` optionnel dans la signature, obligatoire à l'écran
  // (règle 1 de Proprietaire). Il n'est pas gardé par une exception ici : refuser
  // le geste des appelants techniques d'avant ce jour retirerait une trace au
  // lieu d'en ajouter une.
  async loeschen({ id, von, vonRolle, grund = null, schreibRechte = null, clientRequestId = null }) {
    const sperre = rollenSperre(vonRolle, schreibRechte);   // S72
    if (sperre) throw sperre;
    if (!id) return;
    const store = await sGet(ANSCHLAEGE_KEY, { items: [] });
    const alte = (store && store.items) || [];
    // 14.10.2026 (LAUF 4, D-IDEM — forme (a), tranchee par Proprietaire) — LE MEME
    // RETRAIT REJOUE NE RETIRE PAS UNE SECONDE ANNONCE.
    //
    // CE QUE LA GARDE DU DESSOUS SAIT DEJA FAIRE, et ce banc le mesure en
    // temoin contraire : rejouee AVEC LE MEME ID, cette porte est idempotente
    // (`if (!weg)`, plus bas) — « une annonce deja partie ne repart pas ».
    //
    // CE QU'ELLE NE POUVAIT PAS VOIR : que les deux envois sont le MEME geste.
    // Elle juge la CIBLE, pas l'ENVOI. Le geste nomme sa cible comme l'ecran la
    // lui donne — « le premier du Brett » —, donc le second envoi resolvait un
    // AUTRE Aushang et retirait une annonce que personne n'avait demande de
    // retirer. Mesure du banc rouge : le Brett vide, 2 lignes `geloescht`.
    //
    // ICI LA CLEF NE PEUT PAS VIVRE SUR L'ENREGISTREMENT, puisqu'on le retire :
    // elle vit sur le Brett, dans un anneau borne a la meme retention que les
    // annonces elles-memes (MAX). Ce n'est pas une fenetre de temps (forme (b))
    // mais une liste de clefs explicites : seule une clef DEJA VUE est ignoree.
    const ruf = clean(clientRequestId) || null;
    const rufe = (store && store.rufe) || [];
    if (ruf && rufe.includes(ruf)) return { ok: true, schonGesehen: true };
    const weg = alte.find((a) => a && a.id === id) || null;
    // 23.09.2026 (Gate Sweep ⑦) — UNE ANNONCE DÉJÀ PARTIE NE REPART PAS. Le
    // banc R16 tient la règle (« retirer une annonce inconnue n'écrit rien et
    // ne casse rien ») ; la porte, elle, réécrivait le Brett entier et posait
    // une ligne sans titre. Le second clic trouve le Brett déjà sans elle.
    if (!weg) return { ok: true, unterschriften: 0, anhangArchiviert: null, unbekannt: true };
    // 23.09.2026 (Gate Sweep ⑤) — ET LE RETRAIT DIT POURQUOI. L'écran l'exige
    // (`SchwarzesBrett.jsx`, `eingabe.pflicht`) ; la porte l'écrivait au
    // Verlauf sans le réclamer, et un appel direct retirait une consigne de
    // sécurité du Brett sans un mot.
    if (!(typeof grund === "string" && grund.trim())) throw new Error("Grund ist Pflicht");
    const items = alte.filter((a) => a && a.id !== id);
    await sSet(ANSCHLAEGE_KEY, { ...store, items,
      ...(ruf ? { rufe: [...rufe, ruf].slice(-MAX) } : {}) });
    // 02.09.2026 — décision de Proprietaire, les 245 : retirer un Aushang GARDE ses
    // signatures (elles datent un fait) et écrit au Verlauf.
    //
    // ANCIENNE RÈGLE REMPLACÉE — l'en-tête disait « Supprimer une annonce
    // (+ ses accusés) » et le corps l'appliquait :
    //   `if (les && les[id]) { const rest = { ...les }; delete rest[id];
    //    await sSet(LESUNGEN_KEY, rest); }`
    // Le dossier R16 A10 disait pourtant l'inverse, mot pour mot :
    // « l'anschlag retiré et ses signatures (GARDÉES : elles datent un fait) ».
    // Une signature « gelesen und verstanden » n'affirme pas que l'annonce
    // existe : elle affirme que le 01.09 à 07:00 Dorian a lu l'obligation de
    // port des EPI. Retirer l'annonce périmée effaçait cette preuve d'un clic
    // — et n'en laissait aucune de QUI l'avait retirée ni QUAND (A15, Wortlaut
    // l.12 « qui a fait quoi »). Après un accident ou un contrôle, il ne
    // restait rien. Les lectures survivent donc à leur annonce, et le retrait
    // se dit au Verlauf (doctrine n°158 : pas d'écriture muette) avec le
    // nombre de signatures que ce retrait laisse debout.
    const les = await sGet(LESUNGEN_KEY, {});
    const unterschriften = Object.keys((les && les[id]) || {}).length;
    // ------------------------------------------------------------
    //  05.09.2026, S72 — LA PIECE JOINTE NE MEURT PAS AVEC SON AUSHANG.
    //  « le PDF joint reste au Datencenter, statut `archiviert` » (l.2764) ;
    //  signature d echec : « le PDF disparait du Datencenter avec l Anschlag ».
    //  Le binaire n a JAMAIS ete touche par ce retrait ; ce qui manquait,
    //  c est de le DIRE — sans statut, la piece reste « neu » dans le suivi,
    //  c est-a-dire en attente d un travail sur un avis qui n existe plus.
    //  `archiviert` = sortie du travail courant, original intact, reversible
    //  par `wiederherstellen`. Best-effort, comme la cloche : un suivi qui
    //  echoue ne defait pas un retrait deja vrai — mais il se DIT dans les
    //  details, jamais en silence (n°158).
    // ------------------------------------------------------------
    let anhangArchiviert = null;
    if (weg && weg.dateiId) {
      try {
        anhangArchiviert = !!(await dateienRepository.statusSetzen(
          weg.dateiId, "archiviert", von || "", vonRolle || "",
        ));
      } catch { anhangArchiviert = false; }
    }
    await logEreignis({
      domaene: "anschlaege", aktion: "geloescht", akteur: von || null, rolle: vonRolle || null,
      grund: (typeof grund === "string" && grund.trim()) || null,
      ref: id, details: { titel: (weg && weg.titel) || null, unterschriften, signaturenBehalten: true,
        ...(weg && weg.dateiId ? { dateiId: weg.dateiId, anhangArchiviert } : {}) },
    });
    invalidate();
    return { ok: true, unterschriften, anhangArchiviert };
  },

  /** Marquer une annonce lue par ce lecteur (idempotent). */
  // 03.09.2026 — Q8, tranchée par Proprietaire : une LECTURE ne va pas au journal
  // universel. Cet accusé est déjà daté par personne dans `state:anschlag_
  // lesungen` (c'est là que l'écran le lit, et que `loeschen` le compte) ;
  // le doubler au Verlauf écrirait une ligne par Aushang ouvert par chacun —
  // le journal deviendrait illisible, donc inutile, exactement ce que le
  // n°158 cherche à protéger. Reste dans la liste BEKANNT du banc n°158.
  /** @rueckweg lesungZuruecknehmen — une signature posée par erreur se retire (R7, 04.09). */
  async alsGelesen({ id, leserId, wann, stand }) {
    if (!id || !leserId) return;
    const les = await sGet(LESUNGEN_KEY, {});
    const fuer = (les && les[id]) || {};
    // R3.3 — eine Signatur auf einem INZWISCHEN GEÄNDERTEN Text gilt nicht
    // mehr (« Bitte erneut lesen ») : die neue Bestätigung ersetzt sie. Vorher
    // kehrte die Porte bei jeder vorhandenen Signatur zurück, und der Knopf
    // « gelesen & verstanden » blieb für immer wirkungslos.
    if (fuer[leserId]) {
      const st = await sGet(ANSCHLAEGE_KEY, { items: [] });
      const anschlag = ((st && st.items) || []).find((a) => a && a.id === id);
      if (!anschlag || lesungGueltig(anschlag, fuer[leserId])) return { store: les };
    }
    const neu = { ...(les || {}), [id]: { ...fuer, [leserId]: signaturWert(wann || new Date().toISOString(), stand) } };
    await sSet(LESUNGEN_KEY, neu);
    invalidate();
    return { store: neu };
  },

  /** Migration unique du legacy Schwarzes Brett vers les Anschläge (idempotent).
   *  Ne touche PAS state:brett/state:brettack (rétrocompat legacy). */
  async migriereVomLegacy() {
    // 27.10.2026 (Release 3.1) — LA BASCULE N'EST FAITE QUE PAR QUI PEUT ÉCRIRE
    // les Aushänge : le Mitarbeiter n'a pas de règle pour state:anschlaege
    // (trg_15) et un profil sans `anschlaege` est refusé par la base
    // (20261027110000). La porte REFUSE donc (WRONG ACTOR, comme rollenSperre) ;
    // le démarrage (App.jsx, bootVorab) pose la question AVANT, en silence
    // (logic.js brettMigrationErlaubt) : la session suivante d'un ayant droit migre.
    // Le refus a le texte de torWache (mêmes surcharges vivantes) ; le
    // Mitarbeiter, que torWache laisse passer, est refusé ici.
    if (!automatikDarf()) return migrationNachDerKarte(); const akteur = verlaufAkteur();
    const drole = clean(akteur && akteur.drole);
    // R3.4 (27.10.2026, banc Wächter sans Vorlauf) : au démarrage le profil n'est pas
    // encore là — « acteur inconnu » laissait migrer TOUT le monde, le Mitarbeiter et
    // les profils sans `anschlaege` compris (POST state:anschlaege refusé à chaque boot
    // d'un monde non migré). Session annoncée sans profil : la bascule attend le profil
    // (même régime que lohnsaetze.js#fichenNachDemProfil), puis juge le droit comme avant.
    if (!drole && akteurWirdErwartet()) {
      if (!migrationWartet) {
        migrationWartet = true;
        // Nach dem Profil dieselbe STILLE Frage wie App.jsx#bootVorab : ein Profil ohne
        // `anschlaege` (lohn …) fragt die Porte nicht — sonst schreibt ihr Refus eine
        // `zugriff_verweigert`-Zeile ins eventlog (Wächter ohne Vorlauf, 28.10.2026).
        const ab = aufAkteur(() => { ab(); migrationWartet = false;
          if (!brettMigrationErlaubt(verlaufAkteur())) return;
          anschlaegeRepository.migriereVomLegacy().catch((e) => console.warn("[anschlaege] Migration nach dem Profil", e && e.message)); });
      }
      return { migriert: 0, wartet: true };
    }
    if (drole === "mitarbeiter")
      throw new Error("Keine Berechtigung — das Mitarbeiterkonto verwaltet keine Aushänge");
    if (istProfil(drole) && !darfSchreiben("anschlaege", drole, schreibRechteAktuell()))
      throw new Error(torWache("anschlaege")("migriereVomLegacy") || "Diese Rolle darf keine Aushänge verwalten");
    // R3.3 · Perf P1 (27.10.2026) : UNE lecture groupée, plus quatre en série —
    // cette porte est sur le chemin critique du démarrage (bootVorab.mig) :
    // banc scripts/r33/boot-bank, quatre allers-retours avant le menu.
    const v = await sGetViele(["state:brett", "state:brettack", ANSCHLAEGE_KEY, LESUNGEN_KEY]);
    const brett = v["state:brett"] ?? [];
    const brettAck = v["state:brettack"] ?? {};
    if (!brett || !brett.length) return { migriert: 0 };
    const store = v[ANSCHLAEGE_KEY] ?? { items: [] };
    const les = v[LESUNGEN_KEY] ?? {};
    const r = migriereBrett(brett, brettAck, store, les);
    if (r.migriert > 0) {
      const vorherAnzahl = ((store && store.items) || []).length;
      await sSet(ANSCHLAEGE_KEY, { ...store, items: r.items });
      await sSet(LESUNGEN_KEY, r.lesungen);
      // 03.09.2026 — dette des écritures muettes (doctrine n°158, « corrige
      // tout »). La MIGRATION est l'écriture la plus lourde du module : elle
      // fait naître des Aushänge que PERSONNE n'a publiés aujourd'hui, et elle
      // reprend sous de NOUVEAUX ids les quittances « gelesen und verstanden »
      // du legacy. Elle passait en silence : au Verlauf, ces annonces
      // arrivaient sans dire d'où elles venaient ni quand le passage avait eu
      // lieu — et si la reprise des accusés se trompait, rien ne permettait de
      // dater la bascule pour départager le legacy et les Anschläge. Elle se
      // dit donc, avec son AVANT et son APRÈS (cahier §1 : ancien → nouveau).
      const lesungenNeu = Object.keys(r.lesungen || {}).length - Object.keys(les || {}).length;
      await logEreignis({
        domaene: "anschlaege", aktion: "legacy_migriert", ref: "state:brett",
        // 23.09.2026 (Gate Sweep ①) — QUI A FAIT PASSER L'ANCIEN BRETT. La
        // bascule tourne au démarrage, pour la session qui se trouve là
        // (legacy/App.jsx:988) : c'est elle qui la déclenche, et c'est son nom
        // que la ligne porte. Sans session, la machine le dit.
        akteur: (verlaufAkteur() && verlaufAkteur().name) || "System (Migration)",
        // Le journal est APPEND-ONLY et relu des années plus tard, par un
        // lecteur dont on ignore la langue : sa charge reste des CHIFFRES et
        // des ids, jamais une phrase figée dans la langue de celui qui écrit.
        vorher: String(vorherAnzahl), nachher: String((r.items || []).length),
        details: { migriert: r.migriert, quelle: "state:brett",
          legacyEintraege: brett.length, lesungenUebernommen: Math.max(0, lesungenNeu) },
      });
      invalidate();
    }
    return { migriert: r.migriert };
  },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const anschlaegeRepository = seriellesRepository(ANSCHLAEGE_KEY, _anschlaegeRepositoryRoh, {
  nurLesen: ["list", "lesungen"],
  // ------------------------------------------------------------
  //  17.09.2026 — LE DROIT, JUGE DEVANT LE MAGASIN (lib/torwache.js).
  //  `erstellen`, `aendern` et `loeschen` le demandaient deja a `rollenSperre`
  //  — MEME matrice, meme domaine : rien ne change pour elles. Ce qui change,
  //  c'est que la porte SUIVANTE, celle qu'on ecrira un soir de semaine,
  //  naitra gardee au lieu de naitre nue.
  //  LES DEUX QUITTANCES NE SONT PAS DE LA GESTION : accuser reception d'un
  //  Aushang, ou retirer une signature posee par erreur, est l'acte du
  //  LECTEUR. Elles relevent donc de `lesequittung` (les quatorze profils),
  //  et non du droit de tenir le Brett — sans quoi la Lohnbuchhaltung ne
  //  pourrait plus signer « gelesen und verstanden ».
  //  LA MIGRATION DU LEGACY tourne au demarrage, pour le profil qui se trouve
  //  la (src/legacy/App.jsx:988) : aucun domaine ne dit qui a le droit de
  //  faire passer l'ancien Brett dans le nouveau.
  // ------------------------------------------------------------
  wache: torWache("anschlaege", {
    je: { alsGelesen: "lesequittung", lesungZuruecknehmen: "lesequittung" },
    ohneWache: ["migriereVomLegacy"],
  }),
});

// ============================================================
//  Seed DÉMO — 2 annonces au Schwarzes Brett dont 1 CIBLÉE (Sakras).
//  Idempotent (flag `demo` sur les items seedés).
// ============================================================
//  BUGS-947 L04 (P1) — LE SEMIS DE DEMONSTRATION EFFACAIT LE BRETT.
//
//  `sGet` rend une PROMESSE, et rien ne l'attendait. Trois consequences, dans
//  cet ordre :
//    ① `store.items` valait `undefined` sur la promesse, donc la garde
//       d'idempotence (`.some((a) => a.demo)`) ne pouvait JAMAIS se declencher :
//       le flag `demo` promis par l'en-tete ci-dessus ne protegeait rien ;
//    ② `{ ...(store || {}) }` ne copiait rien (une promesse n'a aucune
//       propriete propre enumerable) et la liste repartait de `[]` ;
//    ③ le `sSet` qui suit ECRASAIT donc le magasin par les deux seules annonces
//       de demonstration — de vraies annonces disparaissaient, avec les
//       Lesebestaetigungen qui les visaient, et sans un mot (doctrine n°158 a
//       l'envers : une disparition qui ne laisse rien derriere elle).
//  On attend les deux acces. La garde reprend vie du meme coup, et c'est elle
//  qui rend le second appel inoffensif.
//
//  ET ON ENTRE DANS LA FILE DU MAGASIN (constat 004 de la partie B, regarde
//  avec celui-ci : les deux portent sur l'ecriture concurrente des Aushaenge).
//  `erstellen`, `aendern`, `loeschen` passent par `seriellesRepository`, donc
//  par `sSeriell(ANSCHLAEGE_KEY, …)` ; ce semis ecrivait A COTE de cette file.
//  Lire-modifier-ecrire hors file contre une porte qui ecrit dedans, c'est la
//  course du constat 004 par une autre porte : le semis tourne au DEMARRAGE
//  (legacy/App.jsx l.1479), au moment meme ou le Brett se charge, et la
//  publication qui se glisse entre son `sGet` et son `sSet` est perdue. Meme
//  file, meme clef : les deux ne se chevauchent plus. (Precedent de la maison :
//  einsatzsteuerung/saat.js l.575.)
//
//  LES APPELANTS QUI NE L'ATTENDENT PAS sont hors de ce lot et ne sont pas plus
//  mal qu'avant — un `await` leur donnerait la meme garantie, signale au
//  rapport : src/legacy/App.jsx l.1479 et l.3019,
//  src/__tests__/demo.integritaet.test.js l.63. `demo-welt-deckung.test.js`
//  l.91 l'attend deja (son `lauf` est `async`).
// ============================================================
export async function seedeDemoAnschlaege() {
  return sSeriell(ANSCHLAEGE_KEY, async () => {
    const store = await sGet(ANSCHLAEGE_KEY, { items: [] });
    if (store && Array.isArray(store.items) && store.items.some((a) => a && a.demo)) return store; // déjà semé
    const t = (min) => new Date(Date.now() - min * 60000).toISOString();
    const inTagen = (d) => { const x = new Date(); x.setDate(x.getDate() + d); return isoDay(x); };
    const mk = (o) => ({ ...baueAnschlag(o), demo: true });
    const items = [
      mk({ titel: "Betriebsversammlung am Freitag", zielgruppe: "alle",
        text: "Liebe Kolleginnen und Kollegen, am Freitag um 15:00 Uhr findet unsere Betriebsversammlung im Lager statt. Bitte pünktlich erscheinen — es geht um die Planung des nächsten Quartals.",
        von: "Geschäftsführung", vonRolle: "chefin", gueltigBis: inTagen(7), ts: t(600) }),
      mk({ titel: "Leistungsnachweise: neue Frist", zielgruppe: ["sakra"],
        text: "An alle Sakras: Bitte die Leistungsnachweise künftig bis spätestens Freitag 12:00 Uhr hochladen. Danke für eure Mithilfe!",
        von: "LN-Management", vonRolle: "lnb", gueltigBis: inTagen(14), ts: t(120) }),
    ];
    const neu = { ...(store || {}), items: [...((store && store.items) || []), ...items] };
    await sSet(ANSCHLAEGE_KEY, neu);
    invalidate();
    return neu;
  });
}
// 23.12.2026 · C4-ABNAHME-3 : réglages pas encore lus = la bascule attend la carte (lib/automatikTor.js), une seule attente
// par page, puis repose la même question SILENCIEUSE du droit que le démarrage (App.jsx#bootVorab).
let migrationKarteWartet = false;
function migrationNachDerKarte() {
  if (!migrationKarteWartet) {
    migrationKarteWartet = true;
    automatikWarten().then(() => { migrationKarteWartet = false; return brettMigrationErlaubt(verlaufAkteur()) ? anschlaegeRepository.migriereVomLegacy() : null; })
      .catch((e) => console.warn("[anschlaege] Migration nach der Karte", e && e.message));
  }
  return { migriert: 0, wartet: true };
}
