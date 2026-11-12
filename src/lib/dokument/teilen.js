// ============================================================
//  LA SORTIE D'UN DOCUMENT : TÉLÉCHARGER, WHATSAPP, L'APP.
//  29.09.2026 · Wortlaut 248 : « tout les documents, leistungsnachweis qui
//  sont vorbereitet par l'app, checkliste, baustelle kontrole doivent pouvoir
//  être téléchargés par pdf .. ou envoyés par whatsapp ou par app aux
//  concernées ». Et la réponse de le propriétaire du 29.09 (clause 250, point 7) :
//  WhatsApp, c'est le partage simple — la fenêtre de partage du téléphone, ou
//  un lien wa.me — sans compte Business.
//
//  CE FICHIER EST PUR. Il ne rend pas de PDF, n'écrit rien, n'envoie rien :
//  il dit QUOI envoyer (le message, le nom du fichier), À QUI (les personnes
//  que le document concerne), et S'IL PEUT partir. L'écran et la porte font
//  le reste, chacun avec son droit.
//
//  TROIS RÈGLES.
//  ① UN DOCUMENT QUI DOIT ENCORE ÊTRE COMPLÉTÉ NE PART PAS. C'est la règle du
//     modèle (objekt.js, `uebergangPruefen` vers « gesendet ») : tant qu'une
//     case obligatoire est ouverte, ni WhatsApp ni l'app ne l'envoient — et
//     le refus dit lesquelles. Télécharger et imprimer restent possibles : la
//     feuille imprime sa liste « à compléter » avec elle.
//  ② LES CONCERNÉS VIENNENT DU PLAN, pas d'une saisie : ce sont les
//     personnes des Schichten du document, sous le nom de la colonne
//     « abgerechnet als » (Wortlaut 245), rapprochées de leur fiche. Une
//     personne sans fiche reste NOMMÉE, sans adresse : on ne l'invente pas.
//     Wortlaut 255 : « on doit juste senden au sakra du schicht ou a qui de
//     droit..comme pour les leistungsnachweis ». Les concernés ne sont plus
//     toute l'équipe : ce sont ceux qui répondent du Nachweis de chaque
//     Schicht, par LA règle du LN (24.07) — ses Sakras, tous, et sans Sakra
//     toute l'équipe de cette Schicht.
//  ③ UN NUMÉRO QUI NE SE LIT PAS N'OUVRE PAS WHATSAPP. Sans numéro, le lien
//     wa.me s'ouvre sans destinataire et WhatsApp fait choisir.
// ============================================================
import { clean, gleicherName, waLink } from "../format.js";
import { waHref } from "../kontakt.js";
// La règle du LN (Wortlaut 24.07, n°94) : qui répond du Nachweis d'une Schicht.
// Elle a UNE définition côté client ; l'envoi la lit, il ne la recopie pas.
import { sakrasDesTeams } from "../../modules/ln/logic.js";
import { normDokument, feldText, offenePflicht, ZU_ERGAENZEN_TEXT } from "./objekt.js";
import { normGabarit, dokumentDateiName } from "./pdf.js";
import { istStorniert } from "../istStorniert.js";   // l-revue-b n°47 : « annulée » se lit plié, à un seul endroit

const txt = (v) => clean(v);

/** Les trois sorties, et l'impression — des CODES ; l'écran les traduit. */
export const AUSGANG = Object.freeze({ PDF: "pdf", DRUCKEN: "drucken", WHATSAPP: "whatsapp", APP: "app" });

/** La valeur d'un champ, ou rien — jamais le mot « zu ergänzen » dans un message. */
function wert(dok, feld) {
  const w = feldText(dok, feld);
  return w && w !== ZU_ERGAENZEN_TEXT ? txt(w) : "";
}

/** Le titre d'un document tel qu'il voyage : modèle · chantier · A-Nr. · version. */
export function dokumentBetreff(dokument, gabarit) {
  const D = normDokument(dokument);
  if (!D) return "";
  const G = normGabarit(gabarit);
  const titel = (G && G.titel) || D.vorlage;
  return [titel, wert(D, "baustelle"), D.anr, `Version ${D.version}`].filter(Boolean).join(" · ");
}

/** Le message qui accompagne la pièce. `mitDatei` : la pièce part JOINTE (la
 *  fenêtre de partage) ; sinon le message nomme le fichier qui suit à part —
 *  un lien wa.me ne porte pas de pièce jointe, et le taire tromperait. */
export function teilenText(dokument, gabarit, { mitDatei = true } = {}) {
  const D = normDokument(dokument);
  if (!D) return "";
  const zeilen = [dokumentBetreff(D, gabarit)];
  const zeitraum = wert(D, "zeitraum");
  if (zeitraum) zeilen.push(`Zeitraum: ${zeitraum}`);
  zeilen.push(mitDatei
    ? "Das Dokument ist als PDF angehängt."
    : `Das PDF (${dokumentDateiName(gabarit, D)}) wird separat gesendet.`);
  return zeilen.join("\n");
}

/** Le lien WhatsApp : vers une personne quand son numéro se lit, sinon sans
 *  destinataire — WhatsApp fait alors choisir le contact (règle ③). */
export function whatsappLink(text, tel = "") {
  const mitNummer = tel ? waHref(tel, text) : "";
  // 12.10.2026 : sans détour par wa.me, qui casse les émoticônes (format.js#waLink)
  return mitNummer || waLink("", String(text || ""));
}

/**
 *  PEUT-IL PARTIR ? (règle ①). Rend `null` quand oui, sinon un refus NOMMÉ :
 *  `{ code, text, felder[] }` — l'écran le dit au point de refus (title) et
 *  après le geste, jamais un « geht nicht » sans motif (09.08).
 */
export function versandSperre(dokument) {
  const D = normDokument(dokument);
  if (!D) return { code: "kein_dokument", text: "Dieses Dokument gibt es nicht", felder: [] };
  const offen = offenePflicht(D);
  if (offen.length) {
    return {
      code: "pflichtfelder_offen",
      text: "Solange Pflichtangaben fehlen, geht das Dokument nicht hinaus.",
      felder: offen.map((o) => txt(o.label)).filter(Boolean),
    };
  }
  return null;
}

/** Pourquoi une personne reçoit le document (Wortlaut 255) : elle est la
 *  Sakra d'une Schicht, ou elle est de l'équipe d'une Schicht sans Sakra. */
export const EMPFANG_GRUND = Object.freeze({ SAKRA: "sakra", TEAM: "team" });

/**
 *  LES CONCERNÉS (règle ②). `einsaetze` : les Einsätze du document, tels que
 *  `weekEinsaetze` les rend — `name` y est DÉJÀ la personne effective
 *  (abgerechnet, repli gemeldet). `sd` : les Stammdaten, pour la fiche.
 *
 *  30.09.2026 · Wortlaut 255 — « on doit juste senden au sakra du schicht ou
 *  a qui de droit..comme pour les leistungsnachweis ». La liste proposait
 *  TOUTE l'équipe du chantier, cochée : une Checkliste partait au Helfer du
 *  mardi comme au Sakra. La règle est celle du LN, et elle n'est pas
 *  réécrite ici : `sakrasDesTeams` (modules/ln/logic.js) est sa seule
 *  définition côté client, miroir de `ln_zustaendig()` en base. Schicht par
 *  Schicht (semaine, Kasten, jour) : ses Sakras répondent — tous, BÜP compris
 *  (n°94) — et une Schicht sans Sakra fait répondre toute son équipe.
 *
 *  Rend une ligne par personne, dans l'ordre des noms :
 *    { name, funktionen[], maId, tel, an, grund, schichten }
 *  `an` est l'adresse de la cloche (`ma:<id>`), ou `null` sans fiche ;
 *  `grund` vaut « sakra » dès qu'elle est Sakra d'UNE Schicht, sinon « team » ;
 *  `schichten` compte les Schichten où elle répond.
 */
export function dokumentEmpfaenger(einsaetze, sd = null) {
  const mitarbeiter = (sd && Array.isArray(sd.mitarbeiter)) ? sd.mitarbeiter : [];
  const proSchicht = new Map();
  for (const e of Array.isArray(einsaetze) ? einsaetze : []) {
    if (!txt(e && e.name)) continue;
    //  BUGS-947/S057-2 — UNE SCHICHT ANNULEE NE DESIGNE PERSONNE. Le statut
    //  n'etait lu ni ici, ni par `sakrasDesTeams` : le Sakra d'une Schicht
    //  annulee devenait destinataire du document, ET il empechait le repli sur
    //  l'equipe (une Schicht sans Sakra fait repondre toute son equipe —
    //  sauf que celle-la en avait un, sur une Schicht qui n'a pas eu lieu).
    //  Meme forme que la regle de la maison, `checkliste.js` l.401 (n°116).
    //  l-revue-b (11.11.2026) · n°47 — et la graphie comptait : « storniert »
    //  passait la garde, donc le Sakra d'une Schicht annulée redevenait
    //  destinataire. Le statut se lit PLIÉ, comme la paie le lit.
    if (istStorniert(e.status)) continue;
    const k = `${txt(e.weekTag)}|${e.block}|${e.tag}`;
    if (!proSchicht.has(k)) proSchicht.set(k, []);
    proSchicht.get(k).push(e);
  }
  const leute = new Map();
  for (const team of proSchicht.values()) {
    const sakras = sakrasDesTeams(team);
    const grund = sakras.length ? EMPFANG_GRUND.SAKRA : EMPFANG_GRUND.TEAM;
    const gezaehlt = new Set();
    for (const e of sakras.length ? sakras : team) {
      const name = txt(e.name);
      //  BUGS-947/S057-3 est REJETE, et voici pourquoi, a l'endroit meme ou on
      //  irait le corriger : la cle ci-dessous n'est pas « moins tolerante »
      //  que `gleicherName`, elle lui est IDENTIQUE. `txt` vaut `clean` dans ce
      //  fichier (l.41), et `namensSchluessel` — la cle que `gleicherName`
      //  compare — vaut `clean(x).toLowerCase()`. Deux graphies qui se
      //  resolvent vers la meme fiche ont donc forcement la meme cle, et deux
      //  lignes portant le meme maId sont impossibles. Tenu par le banc
      //  src/__tests__/bugs947/l05/S057-3.test.js, pour que la cle et la fiche
      //  ne puissent plus diverger comme le rapport le craignait.
      const schluessel = name.toLowerCase();
      if (!leute.has(schluessel)) {
        const ma = mitarbeiter.find((m) => m && gleicherName(m.name, name)) || null;
        leute.set(schluessel, {
          name, funktionen: [],
          maId: ma && txt(ma.id) ? txt(ma.id) : null,
          tel: ma && txt(ma.tel) ? txt(ma.tel) : "",
          an: ma && txt(ma.id) ? "ma:" + txt(ma.id) : null,
          grund, schichten: 0,
        });
      }
      const p = leute.get(schluessel);
      // Sakra d'une Schicht, elle l'est pour le document : le motif le plus
      // fort l'emporte, il ne se dilue pas dans les jours sans Sakra.
      if (grund === EMPFANG_GRUND.SAKRA) p.grund = EMPFANG_GRUND.SAKRA;
      if (!gezaehlt.has(schluessel)) { p.schichten += 1; gezaehlt.add(schluessel); }
      const f = txt(e.funktion);
      if (f && !p.funktionen.includes(f)) p.funktionen.push(f);
    }
  }
  return [...leute.values()].sort((a, b) => a.name.localeCompare(b.name));
}

/**
 *  30.09.2026 · Wortlaut 263 ⑥ — LE RETOUR AU LEISTUNGSNACHWEIS-MANAGER.
 *
 *  « Ensuite le ln signer doit pouvoir etre tellecharger en pdf, et egalement
 *  renvoyer par pdf au leistungsnachweis manager » (le propriétaire, 30.09).
 *
 *  Une cloche par PROFIL qui tient le Leistungsnachweis — les profils dont le
 *  menu porte la vue « ln », lus à la matrice (`roles.js#profileMitAnsicht`)
 *  et jamais recopiés ici. L'adresse `dispo:<drole>` est celle du routage
 *  strict (Wortlaut 17.07) : seul ce profil la reçoit. La cible est la vue
 *  « ln », et elle EXISTE chez chacun d'eux par construction — c'est la
 *  condition même de la liste.
 *
 *  L'`id` est déterministe par document ET par profil : un second retour du
 *  même document remplace la cloche au lieu de l'empiler.
 *  `unterzeichner` nomme QUI a signé ; sans lui, la phrase ne prétend rien.
 */
export function managerMeldungen(dokument, gabarit, drolen, { dateiId = null, von = "", unterzeichner = [], papierOffen = null } = {}) {
  const D = normDokument(dokument);
  if (!D || !txt(dateiId)) return [];
  const betreff = dokumentBetreff(D, gabarit);
  const namen = (Array.isArray(unterzeichner) ? unterzeichner : []).map(txt).filter(Boolean);
  // ------------------------------------------------------------
  //  01.10.2026 · concept LN digital §3.6 — « LE RETOUR RESTE DISTINCT DE LA
  //  COMPLÉTUDE TOTALE : les obligations papier encore ouvertes sont indiquées
  //  dans ce retour. »
  //
  //  La cloche disait « Das unterschriebene PDF ist angehängt. » et rien de
  //  plus. Un manager qui lisait cela comprenait « le dossier est complet »,
  //  alors que la ligne de chaque Mitarbeiter peut encore manquer sur le
  //  papier. Trois phrases possibles, et aucune n'est muette :
  //   · une liste d'obligations → elles sont NOMMÉES ;
  //   · une liste vide → le dossier est complet, et on le dit ;
  //   · `null` → le modèle n'a pas été lu, et on le dit AUSSI. Taire ce cas
  //     ferait lire un inconnu comme une complétude (« ein Unbekanntes als
  //     Tatsache zeigen »).
  // ------------------------------------------------------------
  const papier = Array.isArray(papierOffen) ? papierOffen.map(txt).filter(Boolean) : null;
  const papierSatz = papier === null
    ? "Die handschriftlichen Pflichten dieser Vorlage wurden nicht gemessen."
    : papier.length
      ? `Noch von Hand zu unterschreiben: ${papier.join("; ")}.`
      : "Keine handschriftliche Pflicht ist offen.";
  const text = [
    namen.length ? `Unterschrieben von: ${namen.join(", ")}.` : "",
    txt(von) ? `Zurückgemeldet von ${txt(von)}.` : "",
    "Das unterschriebene PDF ist angehängt.",
    papierSatz,
  ].filter(Boolean).join(" ");
  return (Array.isArray(drolen) ? drolen : [])
    .map(txt).filter(Boolean)
    .map((drole) => ({
      id: `dokument-zurueck-${D.id}-${drole}`,
      an: `dispo:${drole}`,
      typ: "dokument_unterschrieben_zurueck",
      prioritaet: "wichtig",
      titel: betreff,
      text,
      dateiId: txt(dateiId),
      dokumentId: D.id,
      ziel: { view: "ln" },
    }));
}

/**
 *  09.10.2026 · Wortlaut 526 ② — CHAQUE SIGNATURE D'UN LN SONNE, PAS SEULEMENT
 *  LA DERNIÈRE. « il y a des événements qui sont notifiés dans l'app et
 *  d'autres pas … tout ce qui me concerne » (le propriétaire, Administrator). Seule
 *  la dernière signature rendait le LN au manager ; les précédentes (le
 *  Bauüberwacher sur le téléphone du Sakra, un Mitarbeiter) n'étaient dites à
 *  personne. Une cloche « info » par profil qui tient la vue « ln », au même
 *  routage que le retour ; l'Administrator la voit comme toutes les autres.
 *  L'`id` est déterministe par document et par profil : la signature suivante
 *  REMPLACE la cloche au lieu d'empiler une ligne par zone, et le retour
 *  final (`managerMeldungen`, autre id) la suit.
 */
export function unterschriftMeldungen(dokument, gabarit, drolen, { name = "", offen = null } = {}) {
  const D = normDokument(dokument);
  if (!D || !txt(name)) return [];
  const betreff = dokumentBetreff(D, gabarit);
  const text = [
    `Unterschrieben von: ${txt(name)}.`,
    Number.isFinite(offen) && offen > 0 ? `Noch offen: ${offen}.` : "",
  ].filter(Boolean).join(" ");
  return (Array.isArray(drolen) ? drolen : [])
    .map(txt).filter(Boolean)
    .map((drole) => ({
      id: `dokument-unterschrift-${D.id}-${drole}`,
      an: `dispo:${drole}`,
      typ: "dokument_unterschrieben",
      prioritaet: "info",
      titel: betreff,
      text,
      dokumentId: D.id,
      ziel: { view: "ln" },
    }));
}

/**
 *  LES CLOCHES DE L'APP — une par destinataire qui a une fiche. Le document
 *  part avec son PDF (`dateiId`, la pièce que la porte a rangée) : la cloche
 *  sait déjà montrer une pièce jointe (NotificationCenter, « 📎 Anhang »).
 *  L'`id` est déterministe par document ET par personne : renvoyer la même
 *  version à la même personne remplace la cloche au lieu de l'empiler.
 */
export function appMeldungen(dokument, gabarit, empfaenger, { dateiId = null, von = "" } = {}) {
  const D = normDokument(dokument);
  if (!D || !txt(dateiId)) return [];
  const betreff = dokumentBetreff(D, gabarit);
  return (Array.isArray(empfaenger) ? empfaenger : [])
    .filter((p) => p && p.an)
    .map((p) => ({
      id: `dokument-${D.id}-${p.maId || p.an}`,
      an: p.an,
      typ: "dokument_gesendet",
      prioritaet: "info",
      titel: betreff,
      text: txt(von) ? `Gesendet von ${txt(von)}. Das PDF ist angehängt.` : "Das PDF ist angehängt.",
      dateiId: txt(dateiId),
      dokumentId: D.id,
    }));
}
