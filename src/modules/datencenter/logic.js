// ============================================================
//  DATENCENTER — Wortlaut 24.07 (point 15) :
//    « il doit avoir un Datencenter ou tout les document sont retrouvable et
//      classer automatiquement par cathegorie. on peut nous meme modifier le
//      sortierung de ces documents »
//
//  Principe : les documents ne sont PAS recopiés dans un nouveau magasin —
//  ils restent chez leur domaine (state:ln, state:fuelreq, state:fuhrpark,
//  state:verwaltung …). Le Datencenter les AGRÈGE en lecture et les classe
//  automatiquement d'après LEUR ORIGINE : c'est la source qui détermine la
//  catégorie, donc aucun classement manuel à tenir à jour, et rien ne peut
//  diverger de la pièce d'origine.
//
//  03.09.2026 — PROPRIETAIRE TRANCHE (Q28) : un document porte aussi sa DATE DE
//  VALIDITÉ (`gueltigBis`) quand sa source en connaît une — `ablaufAm` d'un
//  Mitarbeiter-Dokument, `ablauf` d'un Nachweis, `tuevBis` du véhicule pour un
//  rapport TÜV. C'est le §12.2 (dateien/qualitaet.js `vollstaendigkeit`) qui
//  juge, pas le centre : ici on transporte le fait, on ne l'invente pas.
//
//  Logique pure (aucun React, aucune écriture) — testable directement.
// ============================================================
import { clean, euro } from "../../lib/format.js";
import { dayDate, isoDay } from "../../lib/dates.js";
import { herkunftText } from "../../lib/herkunft.js";
import { vomSystemErzeugt, KATEGORIE_SYSTEM_ERZEUGT } from "../../lib/dokument/nurOriginal.js";
import { rechtOderStandard } from "../../lib/rechteSpeicher.js";   // W4 · 27.10.2026 : droits nommés (role_permissions)
import { siehtLohnJePerson } from "../../lib/roles.js";

/** Catégories automatiques. `ord` = ordre d'affichage par défaut, que
 *  l'utilisateur peut réordonner (Wortlaut : « on peut nous meme modifier le
 *  sortierung »). */
//  `rollen` (repris de l'Eingang, Wortlaut 24.07 : « regarde le concept
//  derriere eingang..copie le dans datacenter et efface eingang ») : les
//  profils Dispo à qui CETTE catégorie appartient. Les profils au droit de
//  regard global (ALLES_ROLLEN) voient tout. Le routage n'est PAS une
//  restriction de sécurité — c'est un classement : chacun trouve d'abord ce
//  qui le concerne, sans fouiller les documents des autres services.
export const KATEGORIEN = [
  { id: "ln",          label: "Leistungsnachweise",     ic: "📄", ord: 10, rollen: ["lnb"] },
  { id: "rechnung",    label: "Rechnungen",             ic: "🧾", ord: 20, rollen: ["lnb"] },
  { id: "tankbeleg",   label: "Tankbelege",             ic: "⛽", ord: 30, rollen: ["kraftstoff", "lnb"] },
  { id: "anfrage",     label: "Kraftstoff-Anfragen",    ic: "📎", ord: 35, rollen: ["kraftstoff"] },
  { id: "fahrzeug",    label: "Fahrzeug-Dokumente",     ic: "🚐", ord: 40, rollen: ["fuhrpark"] },
  { id: "protokoll",   label: "Übergabe-Protokolle",    ic: "✍️", ord: 50, rollen: ["fuhrpark"] },
  { id: "ma_dokument", label: "Mitarbeiter-Dokumente",  ic: "🎓", ord: 60, rollen: ["verwaltung"] },
  { id: "au",          label: "Krank- & Urlaubsnachweise", ic: "🩺", ord: 65, rollen: ["verwaltung"] },
  { id: "lohn",        label: "Lohnabrechnungen",       ic: "💶", ord: 70, rollen: ["lohn"] },
  { id: "foto",        label: "Baustellen-Fotos",       ic: "📷", ord: 80, rollen: ["einsatzleiter"] },
  //  05.09.2026, S62 — LA PIÈCE JOINTE D'UN AUSHANG N'ENTRAIT NULLE PART.
  //  Tableau d'impact S62 : « Datencenter · document rangé par origine
  //  “Anschlag” · statut neu » ; signature d'échec : « l'Anschlag expiré
  //  disparaît AUSSI du Datencenter ». Le PDF d'une Pflichtunterweisung
  //  passait par `prepFile`/`saveFile` (le magasin d'octets) et s'arrêtait
  //  là : aucune source du centre ne lisait `state:anschlaege`. Pire, le
  //  retrait d'un avis posait déjà un statut `archiviert` SUR CE FICHIER
  //  (anschlaege/repository.js `loeschen`, correction S72 du 05.09) — un
  //  cycle de vie tenu pour un document que le centre n'a jamais montré.
  //  Le libellé est celui que la maison emploie déjà partout (« Schwarzes
  //  Brett ») : aucune phrase allemande neuve n'entre ici, ses cinq
  //  traductions existent (banc A8).
  //  `rollen` : l'Einsatzleitung, qui publie l'avis dans S62 — exactement
  //  comme les Baustellen-Fotos ci-dessus. On N'AJOUTE PAS `verwaltung` : le
  //  banc voisin R22/A1 fixe son routage au mot près (`["ma_dokument","au"]`,
  //  la santé et la paie du personnel) et une pièce d'affichage n'a pas à s'y
  //  glisser ; la Verwaltung la retrouve en décochant « nur meine », comme
  //  toute pièce d'un autre service. Rien ici ne touche la santé ni la paie —
  //  la catégorie n'est donc PAS confidentielle.
  { id: "anschlag",    label: "Schwarzes Brett",        ic: "📌", ord: 85, rollen: ["einsatzleiter"] },
  //  05.09.2026 (09 h 05) · ORDRE DE PROPRIETAIRE — « tout Bericht porte une pièce
  //  jointe … archivée, jamais détruite ». Le PDF d'une Lage de semaine passait
  //  par la porte de fichiers et n'entrait NULLE PART : aucune source du centre
  //  ne lisait `state:koordination`. Même famille que l'Aushang ci-dessus, même
  //  remède — le centre AGRÈGE la pièce chez sa source, il ne la recopie pas,
  //  et une pièce retirée du rapport (archivée) reste ici : c'est le sens même
  //  de « jamais détruite ».
  //  `rollen` : les TROIS lecteurs des Berichte (`BERICHT_LESER`). Ce sont
  //  déjà, mot pour mot, les `ALLES_ROLLEN` juste dessous — la catégorie ne
  //  s'ajoute donc à la corbeille « nur meine » de personne d'autre, et
  //  l'Abteilung qui l'a envoyée la retrouve en décochant, comme toute pièce
  //  d'un autre service. Rien ici ne touche la santé ni la paie.
  { id: "bericht",     label: "Berichte",               ic: "📥", ord: 88, rollen: ["teamleiter"] },
  //  29.09.2026 · F4 — CE QUI SORT DE LA MAISON, ET CE QUI EN REVIENT SIGNÉ.
  //  Une Baustellen-Checkliste, une Baustellenkontrolle, un LNW : ils vivent
  //  dans `state:dokumente` (lib/dokument/ablage.js) et F4 exige qu'ils soient
  //  visibles « dans le Baustellen-Postfach ET le Datencenter, jamais dans un
  //  stockage parallèle ». Le centre les AGRÈGE chez leur source, comme les
  //  quatorze autres : il ne recopie ni la fiche ni les octets.
  //  DEUX PIÈCES PAR DOCUMENT, ET C'EST VOULU — le PDF tiré (`export`) et la
  //  pièce signée revenue (`rueckgabe`). Ce sont deux papiers différents : l'un
  //  part, l'autre revient, et les confondre rendrait le retour invisible.
  //  `rollen` : `teamleiter` seul, comme `bericht` juste au-dessus et pour la
  //  même raison — c'est déjà un `ALLES_ROLLEN`, la catégorie ne s'ajoute donc
  //  à la corbeille « nur meine » de personne, et tout autre service la
  //  retrouve en décochant. Qui la POSSÈDE (LN-Management ? Projektmanagement ?)
  //  est une décision de conception, pas une décision d'agent.
  //  Rien ici ne touche la santé ni la paie : la catégorie n'est pas confidentielle.
  { id: "ausgangsdokument", label: "Ausgangsdokumente", ic: "📤", ord: 89, rollen: ["teamleiter"] },
  //  08.10.2026 · Wortlaut 451 : LA RUBRIQUE À PART. Une Checkliste ou une
  //  Baustellenkontrolle tirée par l'app sur autre chose que l'original seul de
  //  Proprietaire (feuille de la maison, ou original suivi d'une « Beiblatt ») n'est
  //  plus un document de sa catégorie : elle vit ici, marquée comme telle, et
  //  rien n'est effacé. La règle est dans `lib/dokument/nurOriginal.js`.
  { id: "systemerzeugt", label: "Vom System erzeugt", ic: "⚙️", ord: 89.5, rollen: ["teamleiter"] },
  // 12.09.2026, décision ⑮ : les pièces archivées de la Dokumentation (livres de bord).
  { id: "dokumentation", label: "Dokumentationen",      ic: "📘", ord: 90, rollen: [] },
  { id: "sonstiges",   label: "Sonstiges",              ic: "📎", ord: 99, rollen: [] },
];

/** Profils au droit de regard global — ils voient TOUTES les catégories. */
export const ALLES_ROLLEN = ["master", "chefin", "teamleiter"];

/** 27.10.2026 — Inhaber-QCM : « Verdienst € » je Person nur master / chefin /
 *  lohn (`LOHN_JE_PERSON`). Le regard global du Teamleiter ne couvre donc PAS
 *  les Lohnabrechnungen ; chacun des autres profils les reçoit seulement s'il
 *  est de la liste. */
const ohneLohn = (drole, ids) => (siehtLohnJePerson(drole) ? ids : ids.filter((id) => id !== "lohn"));   // W4 → hatRecht('sonder.verdienst_je_person')

/** Une pièce de la Dokumentation qui porte la paie d'une personne : le
 *  Lohnbuch et la Mitarbeiter-Chronik, hors leur fassung sans montants. */
export function dokumentationMitBetraegen(d) {
  if (!d) return false;
  // R3.3 (Agent D, Archivfeld `betraege`) — die Pièce SAGT, ob sie Beträge je
  // Person trägt. Die alte Regel hielt jede Chronik der Abteilungen lohn /
  // mitarbeiter (außer `ohneBetraege`) für « mit Beträgen » : die eigenen
  // Chroniken des Teamleiters verschwanden unter « Lohnabrechnungen ».
  if (typeof d.betraege === "boolean") return d.betraege;
  // Einträge von VOR dem Feld : die alte Regel, damit keine Lohnseite aus dem
  // Schleier fällt.
  return ["lohn", "mitarbeiter"].includes(String(d.abteilungId || "")) && d.variante !== "ohneBetraege";
}

/** Catégories qui « appartiennent » à un profil (routage repris de l'Eingang). */
/** Catégories que personne ne voit « par défaut » : elles touchent la santé
 *  ou la paie d'une personne. Elles n'appartiennent qu'à leur service. */
const VERTRAULICH = new Set(["au", "ma_dokument", "lohn"]);

export function kategorienFuer(drole) {
  // Q39 · « Un profil vide ouvre la santé et la paie » (02.09.2026, agents).
  // La première ligne disait `!drole ||` : un profil ABSENT recevait les onze
  // catégories — or `drole` vaut "" par défaut (hooks.js, DatencenterView), et
  // un rendu avant que la session ait posé le profil suffisait à ouvrir les
  // Krankmeldungen et les Lohnabrechnungen de tout le monde. Proprietaire a
  // tranché : bug franc. Un profil qu'on ne connaît pas n'obtient pas plus
  // qu'un profil sans domaine propre — il tombe dans le repli du bas, qui
  // refuse déjà la santé et la paie.
  if (rechtOderStandard("sonder.datencenter_alles", drole, ALLES_ROLLEN)) return ohneLohn(drole, KATEGORIEN.map((k) => k.id));
  const eigene = KATEGORIEN.filter((k) => (k.rollen || []).includes(drole)).map((k) => k.id);
  if (eigene.length) return eigene;
  // AUDIT 24.07 (scénario Verwaltung) : un profil sans domaine propre
  // (Material, Statistiker…) recevait TOUTES les catégories pour ne pas se
  // retrouver devant un écran vide — y compris les arrêts maladie et les
  // fiches de paie. Un écran vide est gênant ; un arrêt maladie lu par la
  // Materialwirtschaft ne l'est pas, c'est une faute. On ouvre donc tout
  // SAUF ce qui touche la santé et la paie.
  return KATEGORIEN.filter((k) => !VERTRAULICH.has(k.id)).map((k) => k.id);
}

// ------------------------------------------------------------
//  Cycle de vie d'une pièce reçue — repris tel quel de l'Eingang, y compris
//  le sidecar state:dateien_status : les statuts DÉJÀ saisis par les profils
//  restent valables, rien n'est perdu à la fusion.
// ------------------------------------------------------------
export const BEARB_STATUS = ["neu", "in_bearbeitung", "bearbeitet", "archiviert"];
export const BEARB_META = {
  neu:            { label: "Neu",            ic: "●", chip: "blue" },
  in_bearbeitung: { label: "In Bearbeitung", ic: "◐", chip: "amber" },
  bearbeitet:     { label: "Bearbeitet",     ic: "✓", chip: "green" },
  archiviert:     { label: "Archiviert",     ic: "📦", chip: "slate" },
};
export const bearbMeta = (s) => BEARB_META[s] || BEARB_META.neu;

/** Statut de traitement effectif : le suivi saisi, sinon celui déduit de la
 *  source (un LN accepté arrive « bearbeitet », pas « neu »). */
export function bearbStatusVon(dok, statusOverlay = {}) {
  const o = statusOverlay && dok && statusOverlay[dok.id];
  return (o && o.status) || (dok && dok.startStatus) || "neu";
}

/** 04.09.2026, S68 — LA NOTE qui accompagne ce statut, ou "" si personne n'en
 *  a écrit. Un statut DÉDUIT de la source (`startStatus`) n'en a jamais : la
 *  note est le mot d'un être humain, pas une conclusion de calcul — on n'en
 *  invente donc pas une pour une pièce que personne n'a encore touchée. */
export function bearbNotizVon(dok, statusOverlay = {}) {
  const o = statusOverlay && dok && statusOverlay[dok.id];
  return (o && typeof o.notiz === "string" ? o.notiz : "") || "";
}

/** 04.09.2026, S68 — LE PORTEUR d'une pièce, quand la pièce en a un.
 *  Seules les pièces du personnel (`herkunft.view === "stamm"`, § 6 de
 *  `sammleDokumente`) nomment un homme ; un Tankbeleg, une facture, une photo
 *  de chantier n'appartiennent à personne. C'est LA règle qui décide si le
 *  bouton « Dokument anfordern » existe : on ne réclame rien à personne, et un
 *  bouton qui ne fait rien ment plus qu'un bouton absent. */
export const traegerVon = (d) =>
  (d && d.herkunft && d.herkunft.view === "stamm" && d.herkunft.id) || null;

/** Compteurs par statut — bandeau KPI + badge de navigation. */
export function bearbBilanz(dokumente) {
  const z = { gesamt: 0, neu: 0, in_bearbeitung: 0, bearbeitet: 0, archiviert: 0 };
  for (const d of dokumente || []) {
    // « Corbeille ouverte : le bandeau KPI compte la corbeille » (02.09.2026,
    // agents). `papierkorb` est un état d'ÉCRAN, et il entrait dans la liste
    // qui nourrit ce bandeau : cliquer sur 🗑 pour regarder faisait passer
    // « Neu » de 0 à 1 alors que rien n'était arrivé. Une pièce RETIRÉE
    // n'attend plus rien de personne — où qu'on l'affiche, elle ne compte pas.
    if (d && d.geloescht) continue;
    z.gesamt++;
    const st = d.bearbStatus || "neu";
    if (z[st] != null) z[st]++;
  }
  z.offen = z.neu + z.in_bearbeitung;
  return z;
}
export const katMeta = (id) => KATEGORIEN.find((k) => k.id === id) || KATEGORIEN[KATEGORIEN.length - 1];

const iso = (x) => {
  if (!x) return null;
  const d = x instanceof Date ? x : new Date(String(x));
  return isNaN(d.getTime()) ? null : d.toISOString();
};

// 03.09.2026 — PROPRIETAIRE TRANCHE (Q28) : UNE PIÈCE QUI EXPIRE LE DIT.
//  Le jour jusqu'auquel un document vaut — `ablaufAm` d'un Mitarbeiter-Dokument,
//  `ablauf` d'un Nachweis, `tuevBis` du véhicule dont on garde le rapport HU.
//  Ce n'est PAS `iso()` : un JOUR n'est pas un instant, et le reparser en
//  horodatage le décalerait d'un fuseau (lib/dates.js, 11.08 ; même règle que
//  `tagLokal` dans dateien/qualitaet.js, qui lira cette valeur). Un objet Date
//  ou un instant se ramène au jour LOCAL, jamais au jour UTC (règle n°252) —
//  sinon le Sicherheitsplan « valable jusqu'au 01.03 » serait encore valable le
//  02.03 à 00 h 30 à Berlin, exactement le défaut déjà payé côté §12.2.
//  Rien de lisible → `null` : on n'invente aucune péremption.
const gueltigTag = (x) => {
  if (!x) return null;
  if (x instanceof Date) return isoDay(x) || null;
  const s = String(x).trim();
  if (!s) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;          // un JOUR : tel quel
  const de = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(s); if (de) { const iso = `${de[3]}-${de[2].padStart(2, "0")}-${de[1].padStart(2, "0")}`; const t = new Date(iso + "T12:00:00Z"); return !isNaN(t.getTime()) && t.toISOString().slice(0, 10) === iso ? iso : null; } const d = new Date(s);   // 11.11 rev : « 05.10.2026 » est le 5 octobre (new Date le lisait 10 mai), « 31.02.2026 » n'est pas un jour ; sinon un INSTANT : jour LOCAL
  return isNaN(d.getTime()) ? null : (isoDay(d) || null);
};

/** Un document du centre : forme unique quelle que soit son origine. */
const dok = ({ id, dateiId, name, kategorie, bezug, datum, wer, herkunft, startStatus,
  gueltigBis, lieferant, belegNr, betragCt }) => ({
  id, dateiId: dateiId || null,
  name: clean(name) || "Dokument",
  kategorie, bezug: clean(bezug) || "",
  datum: iso(datum), wer: clean(wer) || "",
  // 03.09.2026 — R22, vague de rejeu (A11 « l'argent », A6 « la répétition ») :
  // L'IDENTITÉ ÉCONOMIQUE DE LA PIÈCE. §12.1 (`dubletten`, dateien/qualitaet.js)
  // rapproche à quatre niveaux ; les DEUX DU MILIEU — ② même partie + même
  // numéro de pièce, ③ même partie + même montant + même jour — ne recevaient
  // JAMAIS rien depuis le centre : `DokumentPruefung` ne recopiait que cinq
  // champs (id, name, hash, referenz, datum) et le document agrégé ne portait
  // de toute façon ni partie, ni numéro, ni montant. Seuls ① (le même octet) et
  // ④ (le même nom, le même dossier, le même jour) étaient atteignables — la
  // MÊME facture attachée à deux Kästen, déposée en deux fichiers distincts et
  // renommée en route, passait sous les quatre radars. C'est le double paiement
  // que le §12.1 est écrit pour montrer.
  //   `lieferant` : la PARTIE que la pièce nomme — §12.1 la COMPARE, il ne la
  //   qualifie pas ; `belegNr` : le numéro propre de la pièce (≠ `bezug`, qui
  //   reste la Zuordnung du niveau ④) ; `betragCt` : le montant en CENTIMES,
  //   jamais un flottant (règle de la maison sur l'argent).
  lieferant: clean(lieferant) || "",
  belegNr: clean(belegNr) || "",
  betragCt: Number.isFinite(+betragCt) ? Math.round(+betragCt) : 0,
  // 03.09.2026 — PROPRIETAIRE TRANCHE (Q28) : la DATE DE VALIDITÉ de la pièce,
  // quand la pièce en porte une. `null` sinon — et un document sans date reste
  // « vorhanden » au §12.2 : ne rien savoir n'est pas une raison de périmer.
  gueltigBis: gueltigTag(gueltigBis),
  herkunft, // écran d'origine — sert au clic « ouvrir la source »
  // Statut de DÉPART déduit de la source (concept Eingang) : une pièce déjà
  // traitée en amont n'arrive pas « neu » dans la corbeille de quelqu'un.
  startStatus: startStatus || "neu",
});

/** Agrégation de TOUTES les sources. Chaque paramètre est optionnel : le
 *  centre affiche ce qui est disponible (un profil qui n'a pas accès au
 *  Fuhrpark ne fournit simplement pas ces documents). */
export function sammleDokumente({ weeks = [], lnState = {}, fuelreq = null, fuhrpark = null,
  verwaltung = null, antraege = [], qualis = [], lohn = [], fotos = {}, rechnungZuordnung = {},
  // `mitarbeiter` : {id, name} des Stammdaten — sert UNIQUEMENT à rendre
  // lisible la Zuordnung d'une pièce du personnel (voir plus bas, § 6).
  mitarbeiter = [],
  // S62 — `state:anschlaege`.items : les avis du Schwarzes Brett, pour leur
  // pièce jointe (§ 11).
  anschlaege = [],
  // 05.09.2026 (09 h 05), ordre de Proprietaire — `state:koordination`.berichte :
  // les rapports remontés, pour LEUR pièce jointe (§ 12).
  berichte = [],
  // 05.09.2026 · DÉCISION 28 — `state:lohnexporte`.items : les fichiers de paie
  // DÉJÀ SORTIS de la maison, pour leur pièce (§ 13).
  lohnExporte = [],
  // 05.09.2026 · S77 — `state:dateien_archiv` : les pièces d'un chantier
  // SUPPRIMÉ, que plus aucune source ne porte (§ 14).
  archivierte = [],
  // 29.09.2026 · F4 — `state:dokumente` : les documents qui SORTENT de la
  // maison, avec leur PDF tiré et la pièce signée qui revient (§ 15).
  ausgangsdokumente = [],
  dokumentationen = [] } = {}) {
  const out = [];
  const wochenTitel = (tag, bi) => {
    const w = (weeks || []).find((x) => x && x.tag === tag);
    const b = w && w.blocks && w.blocks[Number(bi)];
    return b ? ((b.titles || []).find(Boolean) || "") : "";
  };

  // (1) Leistungsnachweise — state:ln, clé `${tag}|${bi}|${d}`.
  for (const [key, rec] of Object.entries(lnState || {})) {
    if (!rec || (!rec.fileId && !rec.fname)) continue;
    const [tag, bi, d] = String(key).split("|");
    const w = (weeks || []).find((x) => x && x.tag === tag);
    const b = w && w.blocks && w.blocks[Number(bi)];
    const titel = b ? ((b.titles || []).find(Boolean) || "") : "";
    out.push(dok({
      id: "ln:" + key, dateiId: rec.fileId, name: rec.fname || `LN ${titel}`,
      kategorie: "ln", bezug: titel || tag,
      datum: rec.ts || (w && w.monday ? dayDate(w.monday, Number(d)) : null),
      wer: rec.wer, herkunft: { view: "ln", key },
      startStatus: (rec.st === "geprueft" || rec.st === "akzeptiert") ? "bearbeitet"
        : rec.st === "abgelehnt" ? "in_bearbeitung" : "neu",
    }));
  }

  // (2) Rechnungen + (3) Tankbelege — sidecar state:fuelreq.
  const fr = fuelreq || {};
  for (const b of Array.isArray(fr.belege) ? fr.belege : []) {
    if (!b) continue;
    // ------------------------------------------------------------
    //  05.09.2026 — S51 « Ein Beleg, zweimal eingereicht ». UN BELEG PORTE
    //  PLUSIEURS FICHIERS et l'index n'en voyait QUE LE PREMIER.
    //
    //  Le Bloc 16 (`belegEinreichen`) et le n°249 (`belegErgaenzen`) écrivent
    //  depuis longtemps `dateien: [id1, id2, …]` — le ticket photographié dans
    //  la voiture puis scanné au bureau se range sur LE MÊME Beleg, deux
    //  fichiers, un seul montant. `LeitstandBelege` et `MeineAnfragen` les
    //  ouvrent tous les deux ; le centre des documents, lui, ne lisait que
    //  `dateiId`. Conséquences mesurées sur ce scénario :
    //   · le second fichier n'était dans AUCUN index — impossible à ouvrir,
    //     à juger (§12.1) ou à retrouver depuis le centre : un fichier sans
    //     ligne, exactement ce que l'invariant du lieu interdit ;
    //   · et le rapprochement K-1726 (niveau ③ : même partie, même montant,
    //     même jour) ne pouvait JAMAIS voir la dublette économique du même
    //     ticket, puisqu'une seule des deux pièces entrait dans la liste.
    //
    //  Chaque fichier reçoit donc sa ligne. Le PREMIER garde son id
    //  historique (`tb:<belegId>`) — aucun lien, aucun banc ne se casse ; les
    //  suivants portent `tb:<belegId>#<n>`. Tous portent la même identité
    //  économique (partie, montant, jour) : c'est elle, et elle seule, qui
    //  fait apparaître le doublon — le module RAPPROCHE, il ne supprime rien
    //  et ne crée aucun second Beleg.
    // ------------------------------------------------------------
    const belegDateien = (Array.isArray(b.dateien) && b.dateien.length
      ? b.dateien : [b.dateiId]).filter(Boolean);
    if (!belegDateien.length) continue;
    belegDateien.forEach((fid, i) => out.push(dok({
      id: i === 0 ? "tb:" + b.id : `tb:${b.id}#${i + 1}`, dateiId: fid,
      // n°286, balayage de famille — le nom du document portait le nombre BRUT
      // (« Tankbeleg 7.35 € »). Même montant, même objet que le LN : même autorité.
      name: (b.fname || `Tankbeleg ${b.belegBetrag != null ? euro(b.belegBetrag) : ""}`)
        + (belegDateien.length > 1 ? ` (${i + 1}/${belegDateien.length})` : ""),
      kategorie: "tankbeleg", bezug: b.note || "",
      datum: b.createdAt, wer: b.erfasstVon, herkunft: { view: "fuel", id: b.id },
      // 03.09.2026 — K-1726 : LA PARTIE ARRIVE ENFIN. `kraftstoffRepository`
      // garde désormais la station sur le Beleg (`tankstelle` : saisie du MA,
      // à défaut la première station lue par l'OCR, Bloc 16). Avec elle, le
      // niveau ③ (partie + montant + jour) voit le même ticket déposé deux
      // fois — le Beleg Shell R-1 à 62,40 € photographié PUIS scanné. Sans
      // elle (les Belege d'avant ce tick), on retombe sur "" : rien ne change
      // pour l'ancien, personne ne perd de doublon déjà vu.
      lieferant: b.tankstelle || "",
      // 03.09.2026 — R22 : le montant du Beleg (`belegBetrag`, en euros chez la
      // source) voyage désormais en centimes. Il ne suffit pas à lui seul à
      // atteindre le niveau ③ (il y faut aussi la PARTIE ci-dessus), mais c'est lui
      // qui donne son ordre à la liste des doublons (« le plus gros montant
      // d'abord ») et son euro au libellé du groupe : sans lui, `dubletten`
      // annonçait 0,00 € sur des pièces comptables.
      betragCt: b.belegBetrag == null ? 0 : Math.round(+b.belegBetrag * 100),
      startStatus: (b.status === "geprueft" || b.status === "abgeschlossen") ? "bearbeitet" : "neu",
    })));
  }

  // (2b) Pièces jointes des Kraftstoff-Anfragen (catégorie reprise de l'Eingang).
  for (const a of Array.isArray(fr.anfragen) ? fr.anfragen : []) {
    const fid = a && (a.dateiId || a.datei);
    if (!fid) continue;
    out.push(dok({
      id: "anf:" + a.id, dateiId: fid, name: a.fname || AUTO_NAME.anfrage,
      kategorie: "anfrage", bezug: a.zielAdresse || a.besonderheitGrund || "",
      datum: a.createdAt, wer: a.name || "", herkunft: { view: "fuel", id: a.id },
    }));
  }

  // (2c) Rechnungen — la catégorie existait sans jamais être alimentée : les
  //      Rechnungs-Zuordnungen portent le n° et la pièce du Registre.
  for (const [key, rec] of Object.entries(rechnungZuordnung || {})) {
    if (!rec || (!rec.nr && !rec.dateiId)) continue;
    const [tag, bi] = String(key).split("|");
    out.push(dok({
      id: "re:" + key, dateiId: rec.dateiId || null,
      name: rec.fname || ("Rechnung " + (rec.nr || "")),
      kategorie: "rechnung", bezug: wochenTitel(tag, bi) || tag,
      datum: rec.ts, wer: rec.von || rec.akteur || "",
      herkunft: { view: "ln", key }, startStatus: "bearbeitet",
      // 03.09.2026 — R22 : la Rechnung est la seule pièce du centre qui porte
      // une identité économique COMPLÈTE — un numéro (`nr`, repris de
      // l'Ausgangstabelle) et un montant (`betrag`), tous deux écrits par
      // `rechnungRepository.bestaetigen` (l.41-46). La partie qu'elle nomme est
      // le chantier facturé. Conséquence directe : la même facture posée sur
      // deux Kästen — deux fichiers, deux noms, deux jours — se rapproche enfin
      // au niveau ②, et à défaut de numéro au niveau ③.
      lieferant: wochenTitel(tag, bi) || tag,
      belegNr: rec.nr || "",
      betragCt: rec.betrag == null ? 0 : Math.round(+rec.betrag * 100),
    }));
  }

  // (4) Fahrzeugpostfach + (5) Protokolle — sidecar state:fuhrpark.
  const fp = fuhrpark || {};
  const fzName = (id) => {
    const f = (Array.isArray(fp.fahrzeuge) ? fp.fahrzeuge : []).find((x) => x.id === id);
    return f ? `${f.kennzeichen}${f.name ? " · " + f.name : ""}` : "";
  };
  // 03.09.2026 — PROPRIETAIRE TRANCHE (Q28), lecture PRUDENTE du cas TÜV. Une pièce
  // du Fahrzeugpostfach ne porte AUCUNE date à elle (`fahrzeugDokumentAnlegen`
  // écrit id/fahrzeugId/art/titel/dateiId/dateiName/wer/ts, fuhrpark/repository
  // l.510-514) ; la seule échéance connue de la maison est `fahrzeug.tuevBis`,
  // celle-là même qui BLOQUE le véhicule (fuhrpark/logic.js
  // `fahrzeugNutzungssperre`). On ne la reprend que sur les pièces déclarées
  // « tuev » (DOK_ARTEN, FuhrparkBereich l.645) : le sens y est le même.
  // Pourquoi c'est le côté prudent : sans date, la pièce comptait « vorhanden »
  // de toute façon. Reprendre `tuevBis` ne peut donc QUE faire apparaître un
  // « abgelaufen » — jamais en faire disparaître un.
  const fzTuevBis = (id) => {
    const f = (Array.isArray(fp.fahrzeuge) ? fp.fahrzeuge : []).find((x) => x.id === id);
    return (f && f.tuevBis) || null;
  };
  for (const d of Array.isArray(fp.dokumente) ? fp.dokumente : []) {
    if (!d || !d.dateiId) continue;
    out.push(dok({
      id: "fz:" + d.id, dateiId: d.dateiId, name: d.titel || d.dateiName,
      kategorie: "fahrzeug", bezug: fzName(d.fahrzeugId),
      datum: d.ts, wer: d.wer, herkunft: { view: "fzpostfach", id: d.fahrzeugId },
      gueltigBis: d.gueltigBis || (d.art === "tuev" ? fzTuevBis(d.fahrzeugId) : null),
    }));
  }
  for (const p of Array.isArray(fp.protokolle) ? fp.protokolle : []) {
    if (!p) continue;
    out.push(dok({
      id: "pr:" + p.id, dateiId: p.unterschriftId,
      name: `${p.art === "rueckgabe" ? "Rückgabe" : "Übernahme"} · ${p.kennzeichen || ""} · ${p.km || 0} km` + (p.widerrufen ? " · widerrufen" : ""),   // NUIT 21.11 (n°188 e) : un PV révoqué le DIT (texte seul)
      kategorie: "protokoll", bezug: p.maName,
      datum: p.ts, wer: p.wer, herkunft: { view: "fzprotokoll", id: p.id },
    }));
  }

  // (6) Dokumente der Mitarbeiter — sidecar state:verwaltung.
  const vw = verwaltung || {};
  const typLabel = (id) => {
    const t = (Array.isArray(vw.dokumentTypen) ? vw.dokumentTypen : []).find((x) => x.id === id);
    return t ? t.name || t.label || "" : "";
  };
  // « La Zuordnung d'une pièce du personnel est une clé brute » (02.09.2026,
  // agents ; TEST 42 « chercher par nom … la fiche dit tout et sa source »).
  // La colonne Zuordnung imprimait `fv4sfx5`, `wer` restait vide, et comme la
  // recherche ne lit que name/bezug/wer/label, le nom de l'homme n'était nulle
  // part : chercher « Hans Müller » ne ramenait jamais son G25. Le geste juste
  // vivait vingt-cinq lignes plus haut — `fzName` résout la clé d'un véhicule
  // en plaque lisible. On fait pareil pour une personne. La clé nue reste le
  // repli quand les Stammdaten ne sont pas lisibles : une pièce sans Zuordnung
  // du tout serait pire qu'une pièce mal nommée.
  const maName = (id) => {
    const m = (Array.isArray(mitarbeiter) ? mitarbeiter : []).find((x) => x && x.id === id);
    return (m && (m.name || m.nachname || "")) || "";
  };
  for (const d of Array.isArray(vw.maDokumente) ? vw.maDokumente : []) {
    if (!d || d.deletedAt || (!d.dateiId && !d.fname)) continue;
    out.push(dok({
      id: "md:" + d.id, dateiId: d.dateiId, name: d.fname || typLabel(d.typId) || "Dokument",
      kategorie: "ma_dokument", bezug: maName(d.mitarbeiterId) || d.mitarbeiterId || "",
      datum: d.ausgestelltAm || d.createdAt, wer: "",
      herkunft: { view: "stamm", id: d.mitarbeiterId },
      // 03.09.2026 — PROPRIETAIRE TRANCHE (Q28) : `ablaufAm` est LA date qui décide
      // si le Schein vaut encore — c'est déjà elle qui bloque la planification
      // à J-30/J-7 (verwaltung/repository.js `dokumentSpeichern`). Le centre la
      // portait nulle part : un BÜP échu s'affichait comme un contrat à durée
      // indéterminée. Un `ablaufAm` null (Arbeitsvertrag) reste « vorhanden ».
      gueltigBis: d.ablaufAm || null,
    }));
  }

  // (7) Krank-/Urlaubsnachweise — state:antraege (catégorie de l'Eingang).
  for (const a of Array.isArray(antraege) ? antraege : []) {
    if (!a || !a.fileId) continue;
    out.push(dok({
      id: "au:" + a.id, dateiId: a.fileId,
      name: a.fname || (a.typ === "krank" ? "Krankmeldung / AU" : "Nachweis"),
      kategorie: "au", bezug: a.art || a.typ || "Antrag",
      datum: a.erstellt, wer: a.name || "", herkunft: { view: "antr", id: a.id },
      startStatus: a.status === "genehmigt" ? "bearbeitet"
        : a.status === "abgelehnt" ? "archiviert" : "neu",
    }));
  }

  // (8) Dokumente & Scheine — state:qualis.
  // R22 · « le retrait d'un homme est LA cascade de la maison » (03.09.2026,
  // agents). Depuis le 02.09, `mitarbeiterEntfernt` archive AUSSI les Nachweise
  // (`deletedAt` + `archiviertGrund:"mitarbeiter_entfernt"` —
  // verwaltung/repository.js, `nachweiseArchivieren`) ; le centre, lui, ne
  // lisait pas ce drapeau : la pièce d'un homme retiré restait affichée dans
  // « Mitarbeiter-Dokumente » alors que ZertPflege, seul écran capable de
  // l'effacer, ne montre plus jamais cet homme — l'angle mort du n°168,
  // « invisible et indélébile par l'écran ». Même geste qu'au § (6) pour les
  // maDokumente : archivé chez la Verwaltung = hors du centre. Rien n'est
  // détruit, tout se relit au Verlauf. Les deux écrivains d'écran (ZertPflege
  // App.jsx l. 8357, MaProfil l. 10329) suppriment par `filter` et ne posent
  // JAMAIS `deletedAt` : ce drapeau ne vient que de la cascade.
  for (const q of Array.isArray(qualis) ? qualis : []) {
    if (!q || !q.fileId || q.deletedAt) continue;
    out.push(dok({
      id: "quali:" + q.id, dateiId: q.fileId, name: q.fname || q.name || "Dokument",
      kategorie: "ma_dokument",
      // R22 · « maId perdu à l'agrégation » (03.09.2026, agents). `maId` est la
      // SEULE trace de l'homme dans un Nachweis, et le document du centre ne la
      // reprenait nulle part : ni bezug (qui portait la Bezeichnung seule), ni
      // wer (l'auteur, « Disposition »), ni herkunft. Mesuré : chercher
      // « Hans Müller » ne ramenait pas son G25 — `filtereDokumente` ne lit que
      // name/bezug/wer/label — et la Zuordnung annonçait « Sehtest G25 » comme
      // s'il s'agissait du porteur. On résout la clé en nom comme `maName` le
      // fait déjà au § (6) : l'homme d'abord, sa pièce ensuite. La clé nue, elle,
      // reste portée par `herkunft` (plus bas) — l'écran qui ouvre la source la
      // retrouve même quand les Stammdaten ne nomment plus personne.
      bezug: [maName(q.maId), q.name].filter(Boolean).join(" · "),
      // Q40 · « Le champ date d'un Nachweis lit une propriété qui n'existe
      // nulle part » (02.09.2026, agents). Aucun des deux écrivains de
      // state:qualis (ZertPflege, MaProfil) ne pose `erstellt` : `iso()`
      // rendait donc null, la pièce entrait sans date et le tri par défaut
      // (datum · desc) la faisait tomber derrière une Lohnabrechnung de 2024.
      // Proprietaire a tranché : bug franc. Le Nachweis porte la date qui compte —
      // son `ablauf`, celle qui décide s'il est encore valable.
      datum: q.erstellt || q.ablauf,
      // « La colonne Wer d'un Nachweis porte la désignation du certificat, pas
      // un auteur » (02.09.2026, agents). `q.name` est la Bezeichnung
      // (« Sehtest G25 ») ; l'auteur réel est `q.von`, celui-là même que
      // ZertPflege affiche dans sa propre ligne. `dok()` documente `wer` comme
      // la personne du document, et l'écran lui donne sa colonne.
      // `maId` (R22, 03.09.2026) : la provenance porte le porteur, pas seulement
      // la pièce — c'est par elle que l'écran d'origine sait de QUI parler.
      wer: q.von || "", herkunft: { view: "dokumente", id: q.id, maId: q.maId || "" },
      // 03.09.2026 — PROPRIETAIRE TRANCHE (Q28) : `ablauf` est la date de validité
      // du Nachweis (ZertPflege, App.jsx l.8501 : `ablauf:abl||""`). Elle
      // servait déjà de `datum` de repli quelques lignes plus haut (Q40) ; elle
      // dit maintenant ce qu'elle est vraiment. `ablauf:""` (saisi sans date)
      // → null : un Nachweis sans échéance ne périme pas.
      gueltigBis: q.ablauf || null,
    }));
  }

  // (9) Lohnabrechnungen — state:lohn.
  for (const l of Array.isArray(lohn) ? lohn : []) {
    if (!l || !l.fileId) continue;
    out.push(dok({
      id: "lohn:" + l.id, dateiId: l.fileId,
      name: l.fname || ("Lohnabrechnung" + (l.monat ? " " + l.monat : "")),
      kategorie: "lohn", bezug: l.monat || "",
      datum: l.ts || l.erstellt, wer: l.name || "", herkunft: { view: "lohn", id: l.id },
    }));
  }

  // (10) Baustellen-Fotos — sidecar state:baustellenfotos, clé = `${tag}|${bi}`.
  for (const [baustelleKey, liste] of Object.entries(fotos || {})) {
    const [tag, bi] = String(baustelleKey).split("|");
    for (const f of Array.isArray(liste) ? liste : []) {
      if (!f || !f.fileId) continue;
      out.push(dok({
        id: "foto:" + f.id, dateiId: f.fileId, name: f.name || "Foto",
        kategorie: "foto", bezug: wochenTitel(tag, bi) || f.note || "",
        datum: f.ts, wer: f.von || "", herkunft: { view: "postfach", key: baustelleKey },
      }));
    }
  }

  // ------------------------------------------------------------
  //  (11) Schwarzes Brett — la PIÈCE JOINTE d'un Aushang (S62 / S72).
  //
  //  L'avis lui-même n'est pas un document : c'est un texte affiché, et il a
  //  son écran. Ce qui entre au centre, c'est ce qui est SIGNÉ ou OPPOSABLE —
  //  le PDF de la Pflichtunterweisung que 6 hommes doivent lire. Il reste chez
  //  son domaine (`state:anschlaege`), comme toutes les autres sources : le
  //  centre l'AGRÈGE, il ne le recopie pas.
  //
  //  ET IL SURVIT À L'EXPIRATION : `istGueltig` ne filtre que la vue des
  //  lecteurs ; le magasin, lui, garde l'avis périmé — donc le centre aussi.
  //  C'est exactement la signature d'échec que S62 nomme (« l'Anschlag expiré
  //  disparaît aussi du Datencenter »), et la raison pour laquelle on ne pose
  //  ICI aucune condition de validité.
  // ------------------------------------------------------------
  for (const a of Array.isArray(anschlaege) ? anschlaege : []) {
    if (!a || !a.id || !a.dateiId) continue;
    out.push(dok({
      id: "anschlag:" + a.id, dateiId: a.dateiId,
      name: a.dateiName || a.titel || "Aushang",
      kategorie: "anschlag", bezug: a.titel || "",
      datum: a.ts, wer: a.von || "",
      // Q28 : la pièce porte la date de validité que sa source connaît — celle
      // de l'avis. On transporte le fait, on ne l'invente pas.
      gueltigBis: a.gueltigBis || null,
      herkunft: { view: "anschlaege", id: a.id },
      startStatus: "neu",
    }));
  }

  // ------------------------------------------------------------
  //  (12) BERICHTE — la PIÈCE JOINTE d'un rapport remonté (ordre de Proprietaire
  //  du 05.09.2026, 09 h 05 : « tout Bericht porte une pièce jointe …
  //  téléversée par la porte de fichiers, origine “Bericht”, ARCHIVÉE jamais
  //  détruite »).
  //
  //  Le rapport lui-même n'est pas un document : c'est un texte et des
  //  Kennzahlen, il a ses deux écrans. Ce qui entre ici, c'est le FICHIER —
  //  le tableau de la semaine, la photo du chantier — et il entre par sa
  //  source (`state:koordination`), comme tout le reste.
  //
  //  ET IL SURVIT À TOUT : au retrait de la pièce du rapport (`archiviert` :
  //  elle sort de la ligne, elle reste au centre — c'est le sens du mot de
  //  Proprietaire), et à l'archivage du rapport lui-même. Aucune condition n'est
  //  posée ici : le centre montre ce qui a existé.
  //
  //  Le STATUT DE DÉPART suit celui du rapport : ce qu'un lecteur a déjà
  //  traité n'arrive pas « neu » dans la corbeille du centre — même règle
  //  qu'un Leistungsnachweis déjà contrôlé (§1).
  // ------------------------------------------------------------
  // 12.09.2026 (⑮) — les livres de bord archivés (state:dokumentationen) : une
  // pièce par version, sous son numéro.
  for (const d of Array.isArray(dokumentationen) ? dokumentationen : []) {
    if (!d || !d.id || !d.dateiId) continue;
    out.push(dok({
      id: "dokumentation:" + d.id, dateiId: d.dateiId,
      name: d.dateiName || d.titel || d.nummer,
      // 27.10.2026 — Inhaber-QCM « € je Person nur master / chefin / lohn » :
      // le Lohnbuch complet et la Mitarbeiter-Chronik (« Brutto ») portent la
      // paie d'une personne. Ils vont sous « Lohnabrechnungen » (VERTRAULICH,
      // service `lohn`) ; leur fassung sans montants reste ici.
      kategorie: dokumentationMitBetraegen(d) ? "lohn" : "dokumentation",
      bezug: `${d.nummer} · Version ${d.version}${d.titel ? " · " + d.titel : ""}`,
      datum: d.erstelltAm || null, wer: d.von || "",
      herkunft: { view: "dokumentation", id: d.id },
      startStatus: d.stand === "endgueltig" ? "bearbeitet" : "neu",
    }));
  }
  // ------------------------------------------------------------
  //  (15) AUSGANGSDOKUMENTE — le PDF tiré et la pièce signée qui revient.
  //  29.09.2026 · F4 (concept du 28.09, Wortlaut 219).
  //
  //  UN DOCUMENT SANS PIÈCE N'ENTRE PAS. Un brouillon jamais imprimé et jamais
  //  envoyé n'a produit aucun papier : le montrer ici ferait croire à une pièce
  //  qui n'existe pas, et le centre est un centre de PIÈCES. Il se travaille
  //  dans son écran (DokumentAnsicht), par le Postfach du chantier.
  //
  //  DEUX PIÈCES QUAND LES DEUX EXISTENT, et jamais fondues en une : le papier
  //  qui EST PARTI et celui qui EST REVENU signé ne sont pas le même document,
  //  et le second est la seule preuve que quelqu'un a signé.
  //
  //  L'ÉTAT DE DÉPART SUIT L'ÉTAT DU DOCUMENT, il ne se décrète pas : un
  //  document signé ou archivé est « bearbeitet » (il n'y a plus rien à en
  //  faire), un document parti est « in_bearbeitung » (on attend le retour),
  //  tout le reste est « neu ».
  // ------------------------------------------------------------
  for (const d of Array.isArray(ausgangsdokumente) ? ausgangsdokumente : []) {
    if (!d || !d.id) continue;
    const stand = d.zustand === "unterschrieben" || d.zustand === "archiviert" ? "bearbeitet"
      : d.zustand === "gesendet" || d.zustand === "zurück erhalten" ? "in_bearbeitung" : "neu";
    const bezug = [d.akte, d.vorlage, "Version " + d.version].filter(Boolean).join(" · ");
    if (d.ausgabe && d.ausgabe.dateiId) {
      out.push(dok({
        id: "ausgangsdokument:" + d.id, dateiId: d.ausgabe.dateiId,
        name: d.ausgabe.name || d.vorlage,
        // Wortlaut 451 : la pièce engendrée par le système quitte la catégorie.
        kategorie: vomSystemErzeugt(d) ? KATEGORIE_SYSTEM_ERZEUGT : "ausgangsdokument", bezug,
        datum: d.ausgabe.am || d.erstelltAm || null, wer: d.ausgabe.von || d.erstelltVon || "",
        herkunft: { view: "dokument", id: d.id },
        startStatus: stand,
      }));
    }
    if (d.rueckgabe && d.rueckgabe.dateiId) {
      out.push(dok({
        id: "ausgangsdokument-rueckgabe:" + d.id, dateiId: d.rueckgabe.dateiId,
        name: d.rueckgabe.name || d.vorlage,
        kategorie: "ausgangsdokument",
        bezug: [bezug, d.rueckgabe.woche ? "KW " + d.rueckgabe.woche : ""].filter(Boolean).join(" · "),
        datum: d.rueckgabe.am || null, wer: d.rueckgabe.von || "",
        herkunft: { view: "dokument", id: d.id },
        startStatus: stand,
      }));
    }
  }

  for (const b of Array.isArray(berichte) ? berichte : []) {
    if (!b || !b.id) continue;
    const roh = Array.isArray(b.anlagen) ? b.anlagen : [];
    const stand = b.archiviert || b.status === "erledigt" ? "bearbeitet"
      : b.status === "in_bearbeitung" || b.gelesenAm ? "in_bearbeitung" : "neu";
    for (const a of roh) {
      if (!a || !a.dateiId) continue;
      out.push(dok({
        id: "bericht:" + b.id + ":" + (a.id || a.dateiId), dateiId: a.dateiId,
        name: a.dateiName || b.titel || "Bericht",
        kategorie: "bericht", bezug: b.titel || "",
        datum: a.ts || b.datum || b.createdAt || null,
        wer: a.von || b.autor || b.abteilung || "",
        herkunft: { view: "berichte", id: b.id },
        startStatus: stand,
      }));
    }
  }

  // ------------------------------------------------------------
  //  (13) LOHN-EXPORTE — LES FICHIERS DE PAIE DÉJÀ SORTIS (décision 28 du
  //  05.09.2026, 16 h, sur S14 : « chaque export s'enregistre comme pièce
  //  (mois, type, auteur, horodatage, empreinte) dans le Datencenter ; un
  //  second export du même mois remplace le premier et le dit »).
  //
  //  CE QUI ENTRE ICI N'EST PAS UN FICHIER, C'EST SA PIÈCE. Le DATEV part sur
  //  le disque de celui qui clique ; l'app n'en a jamais eu un octet. La pièce
  //  n'a donc pas de `dateiId` — l'écran le sait déjà dire (« Zu diesem
  //  Eintrag ist keine Datei hinterlegt »), et c'est précisément pourquoi la
  //  décision demande une EMPREINTE : elle répond à la seule question qu'on
  //  posera en novembre, « ce DATEV, est-ce bien celui d'après la correction ? ».
  //
  //  CATÉGORIE `lohn` : un fichier de paie est une pièce de paie. Elle est
  //  VERTRAULICH depuis toujours (logic.js, `VERTRAULICH`) et n'appartient
  //  qu'au service de la paie — exactement le classement voulu. Aucune
  //  catégorie neuve : la maison n'en gagne pas une par décision.
  //
  //  LE STATUT DE DÉPART EST DÉDUIT DE LA SOURCE, jamais recopié dans le
  //  sidecar de suivi (même règle que le Bericht, § 12) : la pièce qui vaut
  //  arrive `bearbeitet` — elle est sortie, il n'y a rien à en faire —, celle
  //  qu'un second export a remplacée arrive `archiviert`. Un export n'est pas
  //  une tâche : il ne doit gonfler ni le badge ni le compte des « offen ».
  //
  //  ET RIEN N'EST DÉTRUIT : la pièce remplacée reste ici, avec sa date et son
  //  empreinte. C'est le sens du mot de la décision — « archivée, jamais
  //  détruite », comme l'Aushang (§ 11) et le Bericht (§ 12).
  // ------------------------------------------------------------
  for (const e of Array.isArray(lohnExporte) ? lohnExporte : []) {
    if (!e || !e.id) continue;
    const abgeloest = e.status === "archiviert";
    out.push(dok({
      id: "lohnexport:" + e.id,
      name: clean(e.datei) || [clean(e.typ) || "Datei", clean(e.monat), clean(e.mitarbeiter)]
        .filter(Boolean).join(" "),
      kategorie: "lohn",
      // L'ORIGINE que la décision nomme, puis le mois et le type : c'est la
      // colonne « Zuordnung », celle par laquelle on retrouve une pièce.
      bezug: [clean(e.herkunft) || "Lohn-Export", clean(e.monat), clean(e.typ),
        clean(e.mitarbeiter)].filter(Boolean).join(" · "),
      datum: e.ts, wer: e.akteur || "",
      herkunft: { view: "lohn", id: e.id },
      startStatus: abgeloest ? "archiviert" : "bearbeitet",
    }));
  }

  // ------------------------------------------------------------
  //  (14) LES PIÈCES D'UNE BAUSTELLE DISPARUE — S77 (« Wenn eine Baustelle
  //  verschwindet »), décision du 05.09.2026 (16 h) : « les pièces d'un
  //  chantier supprimé passent `archiviert` au Datencenter ».
  //
  //  POURQUOI UNE SOURCE DE PLUS. Les treize autres § lisent un magasin
  //  VIVANT. Ici la source est morte : le Kasten a été supprimé, son Postfach
  //  avec, et son LN et sa Zuordnung de Rechnung ne sont plus dans
  //  `state:ln` / `state:rechnungzuordnung`. Le centre n'a donc plus rien à
  //  agréger — alors que le tableau d'impact de S77 attend « 8 entrées,
  //  statut `archiviert`, originaux intacts » et range « les pièces classées
  //  disparaissent avec le chantier » parmi ses signatures d'échec. La
  //  cascade ne détruit plus ces pièces : elle les remet à `dateien`, qui les
  //  garde (`state:dateien_archiv`) ; ce § les rend au centre.
  //
  //  CE QUI N'EST PAS ICI : la pièce dont la SOURCE A SURVÉCU. Un Tankbeleg
  //  vit dans `state:fuelreq`, que la cascade ne purge pas — le § (2) le
  //  montre déjà, sous son id d'origine, avec le statut `archiviert` que la
  //  cascade a posé sur son suivi. Le reprendre ici le compterait DEUX fois :
  //  neuf pièces pour huit, et deux lignes pour un seul fichier. C'est ce que
  //  dit `quelleBleibt` — l'archive porte son origine, pas son doublon.
  //
  //  L'ORIGINE EST LE SUJET du scénario (« gardent leur origine ») : elle est
  //  dans `bezug` (le chantier disparu, lisible dans la colonne Zuordnung) et
  //  dans `herkunft` (la vue et la clef de la source d'où la pièce venait).
  //  Le statut de DÉPART est `archiviert` : même si le sidecar de suivi était
  //  perdu, une pièce archivée ne redeviendrait pas du travail à faire.
  // ------------------------------------------------------------
  for (const a of Array.isArray(archivierte) ? archivierte : []) {
    if (!a || !a.id || a.quelleBleibt) continue;
    out.push(dok({
      id: a.dokId || a.id, dateiId: a.dateiId,
      // 16.10.2026 · BUGS-947 S104-7 — UNE CATEGORIE QUI N'EXISTE PAS CACHE
      // LA PIECE A TOUT LE MONDE. Le repli s'ecrivait « sonstige », alors que
      // l'identifiant de la categorie est « sonstiges » (KATEGORIEN, en tete
      // de ce fichier). Or les deux filtres de visibilite ne gardent QUE des
      // identifiants connus — `nurMeineKategorien` et `nurSichtbareKategorien`
      // testent l'appartenance a `kategorienFuer` / `sichtbareKategorien`, qui
      // ne rendent que des ids de KATEGORIEN. Une piece archivee sans
      // categorie tombait donc hors de toute liste, pour TOUS les profils, le
      // master compris : elle existait au magasin et n'apparaissait nulle
      // part. Ne survient que si l'entree d'archive ne porte pas de categorie.
      name: a.name, kategorie: a.kategorie || "sonstiges",
      bezug: a.bezug || a.entfalleneBaustelle || "",
      datum: a.datum, wer: a.wer || "",
      herkunft: a.herkunft || null,
      startStatus: "archiviert",
    }));
  }

  return out;
}

// ------------------------------------------------------------
//  Tri — modifiable par l'utilisateur (Wortlaut)
// ------------------------------------------------------------
export const SORT_FELDER = [
  { id: "datum", label: "Datum" },
  { id: "name", label: "Name" },
  { id: "kategorie", label: "Kategorie" },
  { id: "bezug", label: "Zuordnung" },
];

/** Ordre des catégories : celui choisi par l'utilisateur d'abord, puis les
 *  catégories non citées dans leur ordre par défaut (une catégorie ajoutée
 *  plus tard n'est jamais perdue). */
export function kategorieReihenfolge(eigene) {
  const alle = KATEGORIEN.map((k) => k.id);
  const gewaehlt = (Array.isArray(eigene) ? eigene : []).filter((id) => alle.includes(id));
  return [...gewaehlt, ...alle.filter((id) => !gewaehlt.includes(id))];
}

/** Tri stable : le champ choisi, puis toujours la date décroissante en
 *  départage — deux documents du même nom restent dans un ordre prévisible. */
export function sortiereDokumente(dokumente, { feld = "datum", richtung = "desc", kategorien = null } = {}) {
  const ordKat = kategorieReihenfolge(kategorien);
  const rang = (k) => { const i = ordKat.indexOf(k); return i < 0 ? 999 : i; };
  const vz = richtung === "asc" ? 1 : -1;
  const txt = (s) => clean(s).toLowerCase();
  return [...(dokumente || [])].sort((a, b) => {
    let c;
    if (feld === "kategorie") c = rang(a.kategorie) - rang(b.kategorie);
    else if (feld === "name") c = txt(a.name).localeCompare(txt(b.name));
    else if (feld === "bezug") c = txt(a.bezug).localeCompare(txt(b.bezug));
    else c = String(a.datum || "").localeCompare(String(b.datum || ""));
    if (c !== 0) return c * vz;
    return String(b.datum || "").localeCompare(String(a.datum || ""));
  });
}

/** Recherche plein-texte simple (nom, zuordnung, auteur, catégorie). */
export function filtereDokumente(dokumente, { suche = "", kategorie = null } = {}) {
  const q = clean(suche).toLowerCase();
  return (dokumente || []).filter((d) => {
    if (kategorie && d.kategorie !== kategorie) return false;
    if (!q) return true;
    return [d.name, d.bezug, d.wer, katMeta(d.kategorie).label]
      .some((v) => clean(v).toLowerCase().includes(q));
  });
}

/** Compte par catégorie — alimente les puces de filtre. */
export function zaehleNachKategorie(dokumente) {
  const z = {};
  for (const d of dokumente || []) z[d.kategorie] = (z[d.kategorie] || 0) + 1;
  return z;
}

/** Applique la COUCHE DOCUMENT (Wortlaut 24.07, point 22) : renommage,
 *  re-classement et retrait vivent DANS le centre — jamais dans le domaine
 *  d'origine. Les données métier restent donc intactes, et l'opération est
 *  réversible. `papierkorb: true` renvoie au contraire les seuls retirés. */
export function wendeOverlayAn(dokumente, overlay = {}, { papierkorb = false, statusOverlay = {} } = {}) {
  const out = [];
  for (const d of dokumente || []) {
    const o = overlay[d.id];
    const geloescht = !!(o && o.geloescht);
    if (geloescht !== papierkorb) continue;
    const basis = o
      ? { ...d, name: o.name || d.name, kategorie: o.kategorie || d.kategorie, ...(o.kategorie && o.kategorie !== d.kategorie ? { quellKategorie: d.kategorie } : {}),   // P056-2 : la catégorie de la SOURCE voyage — le voile la juge
        bearbeitet: !!(o.name || o.kategorie), geloescht,
        // Wortlaut 24.07 : qui a re-classé/renommé ce document, et quand.
        zuordnungHerkunft: geloescht ? null : herkunftText(o), ...(geloescht ? { entferntHerkunft: herkunftText(o) } : {}) }   // P030-4 : au Papierkorb, la dernière main est un RETRAIT, pas une Zuordnung
      : d;
    // Cycle de vie repris de l'Eingang (sidecar state:dateien_status).
    // S68 : la note voyage avec le statut jusqu'à l'écran — sinon le
    // contrôleur l'écrit et personne ne la relit jamais. Elle n'apparaît QUE
    // si quelqu'un en a écrit une : une pièce que personne n'a touchée garde
    // exactement la forme qu'elle avait (le banc voisin `logic.test.js` compte
    // les champs pour prouver que la couche document n'invente rien).
    const notiz = bearbNotizVon(basis, statusOverlay);
    out.push({ ...basis, bearbStatus: bearbStatusVon(basis, statusOverlay),
      ...(notiz ? { bearbNotiz: notiz } : {}) });
  }
  return out;
}

/** Filtre « mon domaine » — routage par profil hérité de l'Eingang. */
export function nurMeineKategorien(dokumente, drole) {
  const erlaubt = new Set(kategorienFuer(drole));
  return (dokumente || []).filter((d) => erlaubt.has(d.kategorie));
}

/**
 * 12.10.2026 · n°468 — CE QU'UN PROFIL A LE DROIT DE VOIR, « Ganzes Haus »
 * COMPRIS. `kategorienFuer` dit le DOMAINE d'un profil, ce que lui montre
 * « Mein Bereich ». Le bouton « Ganzes Haus » ne filtrait RIEN : il rendait
 * la liste entière, donc les Krank- und Urlaubsnachweise et les
 * Lohnabrechnungen de tout le monde, à n'importe quel profil connecté
 * (Material, Statistiker, Kraftstoff, Fuhrpark, Unterkunft…). Le voile posé
 * par l'audit du 24.07 ne tenait que dans la vue par défaut.
 *
 * Élargir la vue à toute la maison n'est pas obtenir un droit : la santé et
 * la paie d'une personne restent à leur service. Un profil voit donc tout ce
 * qui n'est pas confidentiel, PLUS le confidentiel de son propre domaine.
 */
export function sichtbareKategorien(drole) {
  if (rechtOderStandard("sonder.datencenter_alles", drole, ALLES_ROLLEN)) return ohneLohn(drole, KATEGORIEN.map((k) => k.id));
  const eigene = KATEGORIEN.filter((k) => (k.rollen || []).includes(drole)).map((k) => k.id);
  const offen = KATEGORIEN.filter((k) => !VERTRAULICH.has(k.id)).map((k) => k.id);
  return [...new Set([...eigene, ...offen])];
}

/** Le filtre du voile : il s'applique TOUJOURS, « Ganzes Haus » compris. */
export function nurSichtbareKategorien(dokumente, drole) {
  const erlaubt = new Set(sichtbareKategorien(drole));
  return (dokumente || []).filter((d) => erlaubt.has(d.quellKategorie || d.kategorie));   // P056-2 : un reclassement range, il ne retire ni ne montre une pièce — le voile suit la source
}

/** Badge de navigation : pièces du domaine du profil encore à traiter. */
export function datencenterBadge(dokumente, drole) {
  return nurMeineKategorien(dokumente, drole)
    // Même geste que `bearbBilanz` (02.09.2026, agents) : une pièce retirée
    // ne fabrique pas de travail à faire, donc jamais de chiffre au badge.
    .filter((d) => !d.geloescht)
    .filter((d) => (d.bearbStatus || "neu") === "neu" || d.bearbStatus === "in_bearbeitung").length;
}

// ============================================================
//  SIM5 · X16-LANG (21.10.2026) — LES NOMS QUE LE CENTRE POSE LUI-MEME.
//
//  Un document du centre porte le nom de SON FICHIER, et ce nom-la ne se
//  traduit pas : il appartient a qui l'a depose. Mais quand la source
//  n'apporte aucun nom, le centre en pose un, et celui-la est un mot de la
//  maison — « Anhang Anfrage » (l.366), que la mesure du staging a lu tel
//  quel en francais, en anglais, en turc, en polonais et en roumain
//  (ABW-X16-LANG-02/-05/-08/-11/-14, `ist/formes-X16.json`, cause
//  `litteral_de_src_absent_du_dictionnaire`).
//
//  POURQUOI LA TRADUCTION N'EST PAS FAITE ICI. Ce fichier est de la logique
//  pure, et son resultat est memorise par `useDatencenter`
//  (`useMemo(…, [weeks, quellenQ.data])`) : traduit ICI, le nom resterait
//  dans la langue d'AVANT tant qu'aucune donnee ne bouge. L'ecran traduit
//  donc au moment de peindre, et il ne passe au traducteur QUE ce que
//  `istAutoName` reconnait — jamais le nom d'un fichier.
//
//  La table est ici, chez le producteur, pour que les deux ne derivent pas :
//  qui ajoute un nom automatique l'ajoute au meme endroit, et l'ecran le
//  traduit sans rien savoir de plus.
// ============================================================
export const AUTO_NAME = Object.freeze({ anfrage: "Anhang Anfrage" });

const AUTO_NAMEN = new Set(Object.values(AUTO_NAME));

/** Ce nom est-il un mot de la maison, et non celui d'un fichier depose ? */
export const istAutoName = (n) => AUTO_NAMEN.has(String(n == null ? "" : n).trim());

/**
 *  R3.3 — HAT DIESE ZEILE EINEN VON HAND GESETZTEN STAND ? « ✕ Stand
 *  entfernen » erschien auch auf einem Stand, den die QUELLE ableitet (ein
 *  akzeptiertes LN, eine genehmigte AU, ein ersetzter Lohnexport) : die Porte
 *  fand nichts zu entfernen, die Ansicht meldete trotzdem « entfernt », und
 *  Stand und Knopf blieben. Dieselben drei Adressen wie `statusEntfernen`.
 */
export function hatManuellenStand(d, overlay) {
  if (!d || !overlay || typeof overlay !== "object") return false;
  return [d.id, d.dateiId].filter(Boolean)
    .some((id) => [id, "foto:" + id, "tankbeleg:" + id].some((k) => overlay[k]));
}

/** R3.3 — hat der Dialog « ✎ Bearbeiten » wirklich etwas geändert ? */
export function bearbeitungGeaendert(b) {
  if (!b) return false;
  const u = b.urspruenglich || {};
  return String(b.name == null ? "" : b.name).trim() !== String(u.name == null ? "" : u.name).trim()
    || String(b.kategorie || "") !== String(u.kategorie || "");
}   export function bearbeitungPatch(b) { if (!bearbeitungGeaendert(b)) return {}; const u = b.urspruenglich || {}; const p = {}; if (String(b.name == null ? "" : b.name).trim() !== String(u.name == null ? "" : u.name).trim()) p.name = b.name; if (String(b.kategorie || "") !== String(u.kategorie || "")) p.kategorie = b.kategorie; return p; }   // PR-gf-c-13 : seuls les champs changés partent — la porte fusionne sur la couche relue, le reclassement d'un collègue n'est plus écrasé par la catégorie d'ouverture

/** P056-2 · la lecture (`leser.js`) ne garde que la catégorie reclassée : une
 *  entrée reçoit la catégorie SOURCE de ses lignes du centre, pour que les
 *  regards (Dossiers, « Zu klären », fiche) voilent comme la liste. */
export function mitQuellKategorie(eintraege, zeilen) {   // `zeilen` : les lignes du centre, ou déjà la carte id → catégorie source (`dz.quellKategorien`)
  const q = zeilen instanceof Map ? zeilen : new Map((Array.isArray(zeilen) ? zeilen : []).filter((d) => d && d.quellKategorie).map((d) => [String(d.id), d.quellKategorie]));
  if (!q.size) return Array.isArray(eintraege) ? eintraege : [];
  return (Array.isArray(eintraege) ? eintraege : []).map((e) => {
    const ids = (e && e.herkunft && Array.isArray(e.herkunft.quelleIds)) ? e.herkunft.quelleIds : [];
    const k = ids.map((i) => q.get(String(i))).find(Boolean);
    return k && !e.quellKategorie ? { ...e, quellKategorie: k } : e;
  });
}
