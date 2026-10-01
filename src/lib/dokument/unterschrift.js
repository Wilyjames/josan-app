// ============================================================
//  LA SIGNATURE DANS L'APP — 30.09.2026 · Wortlaut 260.
//
//  « Oui, tous » : Checkliste, Kontrolle et LNW ; Einsatzleitung, SA,
//  Lagerist et Sakra signent chacun depuis leur compte, le client sur
//  l'appareil de la Sakra. Puis : « mais on doit aussi pouvoir signer sur la
//  version papier ».
//
//  CE FICHIER EST PUR. Il dit QUI peut signer QUELLE zone de QUEL document,
//  et ce que devient le document quand une zone est signée. Il n'écrit rien :
//  la porte est `dokumentAblage.unterschreiben` (ablage.js), l'écran est
//  DokumentAnsicht, le trait vient de SignaturPad.
//
//  UNE ZONE DE GABARIT : `{ id, label, recht }`. `recht` dit son ayant droit
//  sur CE document — jamais un domaine de la matrice (accord avec la fenêtre
//  voisine : « le droit suit la zone, pas de domaine neuf ») :
//    { art: "funktion", codes: ["150", "175"] }  une personne PLANIFIÉE sur
//        les Schichten du document avec l'un de ces codes (la SA, la Sakra) ;
//        la personne est celle de la ligne, « abgerechnet als » sinon
//        « gemeldet als » (Wortlaut 245), et une fonction combinée (« 302
//        SAS/BE ») se juge sur ses deux codes ;
//    { art: "profil", drolen: ["einsatzleiter"] }  un compte de ce profil ;
//    { art: "kunde" }  le client, sur l'appareil de la Sakra d'une Schicht du
//        document : son nom est TAPÉ, et la signature porte la mention « auf
//        dem Gerät des Sakra » — jamais un compte de la maison.
//  Une zone SANS `id` ou sans `recht` se signe sur le papier seulement.
//
//  CE QUI NE SE NÉGOCIE PAS.
//  · Personne ne signe pour un autre : la personne connectée signe SA zone,
//    sous SON nom ; le client sous le nom qu'il donne, sur l'appareil tenu par
//    la Sakra, et le compte de la Sakra est nommé à côté.
//  · Rien n'est fabriqué : le trait vient du pad, l'heure du geste, le nom du
//    compte connecté. Sans l'un des trois, un refus nommé.
//  · Une signature porte sur UN contenu : dès la première, la fiche ne se
//    réécrit plus (`inhaltGesperrt`) ; un plan qui change fait une version
//    neuve, vierge de signatures.
//  · Toutes les zones signées : le document passe « unterschrieben », figé.
//    Le papier reste un chemin entier : la feuille, vierge ou à moitié
//    signée, s'imprime, se signe à la main, et la pièce de retour se dépose.
// ============================================================
import { gleicherName } from "../format.js";
import { kombiAusText } from "../funktionen.js";
import {
  normDokument, offenePflicht, refus,
  Z_UNTERSCHRIEBEN, Z_ARCHIVIERT, Z_ABGELEHNT, UNTERSCHRIFT_MODUS_KUNDE,
} from "./objekt.js";

const txt = (v) => String(v == null ? "" : v).trim();

export const RECHT_ART = Object.freeze({ FUNKTION: "funktion", PROFIL: "profil", KUNDE: "kunde" });

/**
 *  01.10.2026 · concept LN digital §4 — LES TROIS ARTS D'UN ÉLÉMENT DU BLOC
 *  DES SIGNATURES. Déclarés sur le gabarit (voir `lnwVordruck.js`), jamais
 *  devinés ici : le total digital, le dossier complet et le retour automatique
 *  en dépendent, et une déduction se tairait le jour où une zone perdrait son
 *  `recht`.
 */
export const UNTERSCHRIFT_ART = Object.freeze({ ZONE: "zone", KENNUNG: "kennung", PAPIER: "papier" });
const ARTEN = [UNTERSCHRIFT_ART.ZONE, UNTERSCHRIFT_ART.KENNUNG, UNTERSCHRIFT_ART.PAPIER];

/** La mention d'une signature du client, portée sur la fiche et sur le PDF. */
export const GERAET_DES_SAKRA = "auf dem Gerät des Sakra";

/** Les codes de qui répond du Nachweis d'une Schicht — la Sakra, BÜP et HBÜP
 *  compris (n°94, `traegtLn`) : c'est sur SON appareil que le client signe. */
export const SAKRA_CODES = Object.freeze(["150", "175", "325", "350"]);

/** Les zones d'un gabarit, telles que la porte les juge. Une zone sans `id`
 *  n'est pas perdue : elle se signe sur le papier (`papier: true`). */
export function zonenVon(gabarit) {
  const liste = gabarit && Array.isArray(gabarit.unterschriften) ? gabarit.unterschriften : [];
  return liste.filter(Boolean).map((u, i) => {
    const id = txt(u.id);
    const recht = u.recht && typeof u.recht === "object" ? u.recht : null;
    // CE QUI SE SIGNE DANS L'APP reste ce qui a un `id` ET un `recht` : la
    // garde du 30.09 ne faiblit pas d'un pouce.
    const digital = !!(id && recht);
    const deklariert = ARTEN.includes(txt(u.art)) ? txt(u.art) : null;
    const blockschrift = u.blockschrift && typeof u.blockschrift === "object" ? u.blockschrift : null;
    const kennung = u.kennung && typeof u.kennung === "object" ? u.kennung : null;
    // Sans art déclaré (un gabarit d'avant le palier 2 : la Checkliste, la
    // Kontrolle), on retombe sur CE QUE LE FAIT DIT — signable, porteur d'une
    // Blockschrift, ou papier. C'est le repli d'avant, mot pour mot : aucune
    // de ces deux lectures n'invente une zone.
    const art = deklariert || (digital ? UNTERSCHRIFT_ART.ZONE
      : (blockschrift || kennung) ? UNTERSCHRIFT_ART.KENNUNG : UNTERSCHRIFT_ART.PAPIER);
    // LA CONTRADICTION NE SE TAIT PAS. Un gabarit qui déclare « zone » sans
    // donner ni `id` ni `recht` ne rend pas la case signable pour autant —
    // mais il le DIT, et le banc d'unité l'interdit sur les trois modèles. Un
    // repli silencieux ferait dire « dossier complet » à un bloc où personne
    // n'a jamais pu signer.
    const widerspruch = deklariert === UNTERSCHRIFT_ART.ZONE && !digital;
    return {
      id: id || `papier-${i + 1}`, label: txt(u.label), recht,
      papier: !digital, art, kennung: kennung || null, blockschrift,
      artErklaert: !!deklariert, artWiderspruch: widerspruch,
    };
  });
}

/**
 *  01.10.2026 · concept LN digital §4 — LES OBLIGATIONS MANUSCRITES DU MODÈLE,
 *  TOUTES, ET AUCUNE AUTRE.
 *
 *  Elles viennent de DEUX endroits du gabarit, et il faut les deux :
 *   · le bloc des signatures, pour les éléments d'art `papier` (la case
 *     « OE, Datum » que le Bauüberwacher écrit de sa main) ;
 *   · les COLONNES qui portent `papierpflicht` — la ligne que chaque
 *     Mitarbeiter signe sur le FWD et le FSG. Les sept colonnes du bureau du
 *     donneur d'ordre portent le même `art: "frei"` et n'ont PAS ce mot : ce
 *     ne sont pas nos obligations, et les compter ferait attendre un dossier
 *     que personne chez nous ne peut fermer.
 *
 *  Rend `null` sans gabarit lisible — jamais `[]` : « on n'a pas lu le
 *  modèle » n'est pas « le modèle n'en demande aucune ».
 *  `zeilen` compte les lignes réellement concernées quand `dokument` est
 *  donné : une obligation par ligne non vide, parce que chaque salarié signe
 *  la sienne. Sans document, `zeilen` vaut `null` (inconnu, pas zéro).
 */
export function papierPflichten(gabarit, dokument = null) {
  if (!gabarit || typeof gabarit !== "object") return null;
  const unter = Array.isArray(gabarit.unterschriften) ? gabarit.unterschriften : null;
  const abschnitte = Array.isArray(gabarit.abschnitte) ? gabarit.abschnitte : null;
  if (!unter && !abschnitte) return null;
  const out = [];
  (unter || []).filter(Boolean).forEach((u, i) => {
    const z = zonenVon({ unterschriften: [u] })[0];
    if (!z || z.art !== UNTERSCHRIFT_ART.PAPIER) return;
    out.push({ id: txt(u.id) || `papier-${i + 1}`, label: txt(u.label),
      quelle: "unterschriften", wer: null, tabelle: null, spalte: null, zeilen: null });
  });
  const T = dokument && dokument.tabellen && typeof dokument.tabellen === "object" ? dokument.tabellen : null;
  for (const a of abschnitte || []) {
    if (txt(a && a.art) !== "tabelle" || !txt(a.tabelle)) continue;
    for (const c of Array.isArray(a.spalten) ? a.spalten : []) {
      const wer = txt(c && c.papierpflicht);
      if (!wer) continue;
      const roh = T && Object.prototype.hasOwnProperty.call(T, txt(a.tabelle)) ? T[txt(a.tabelle)] : undefined;
      const zeilen = Array.isArray(roh)
        ? roh.filter((r) => r && typeof r === "object" && r.leer !== true).length
        : null;
      out.push({
        id: `${txt(a.tabelle)}.${txt(c.feld)}`, label: txt(c.label).replace(/\n/g, " "),
        quelle: "spalte", wer, tabelle: txt(a.tabelle), spalte: txt(c.feld), zeilen,
      });
    }
  }
  return out;
}

/** Les codes d'une ligne de plan : sa fonction et sa Zweitfunktion, et les
 *  deux codes d'une fonction combinée (« 302 SAS/BE » → 300 et 250). */
export function codesDerZeile(e) {
  const codes = new Set();
  for (const f of [e && e.funktion, e && e.zweitfunktion]) {
    const kombi = kombiAusText(f);
    if (kombi) { codes.add(kombi.erste); codes.add(kombi.zweite); continue; }
    const m = txt(f).match(/^(\d{3})\b/);
    if (m) codes.add(m[1]);
  }
  return codes;
}

/** Les personnes que les Schichten du document désignent pour ces codes —
 *  le nom EFFECTIF de la ligne (weekEinsaetze : abgerechnet, sinon gemeldet),
 *  sans doublon, dans l'ordre des noms. */
export function personenMitCodes(einsaetze, codes) {
  const gesucht = new Set((codes || []).map(txt));
  const namen = new Map();
  for (const e of Array.isArray(einsaetze) ? einsaetze : []) {
    const name = txt(e && e.name);
    if (!name || txt(e.status) === "Storniert") continue;
    if ([...codesDerZeile(e)].some((c) => gesucht.has(c)) && !namen.has(name.toLowerCase())) namen.set(name.toLowerCase(), name);
  }
  return [...namen.values()].sort((a, b) => a.localeCompare(b));
}

/**
 *  01.10.2026 · DÉCISION 23 (docs/DECISIONS-21-57-TRANCHEES-2026-10-01.md),
 *  **DROIT** — « La liste des hôtes ne s'étend pas, et le refus devient
 *  utilisable. » La zone `kunde` refusait en nommant la règle ; elle nomme
 *  maintenant AUSSI la sortie. La liste reste celle des quatre codes : ce
 *  fichier n'ajoute AUCUN hôte, il dit où l'on peut aller.
 *
 *  Trois situations, et elles ne se disent pas pareil :
 *   · `ungelesen`  les Schichten n'ont pas été lues (`einsaetze` n'est pas une
 *                  liste). Dire « personne n'a le code » serait un inconnu
 *                  montré comme un fait : on dit qu'on ne sait pas ;
 *   · `kein_sakra` lues, et personne n'y porte 150, 175, 325 ou 350 : le
 *                  client ne peut signer sur aucun appareil de la maison, le
 *                  papier reste ouvert ;
 *   · `anderer`    il y a une Sakra, et ce n'est pas l'appareil qu'on tient :
 *                  le refus nomme les personnes, et le papier.
 *  Dans les trois cas `papier: true` — la signature sur papier ne se ferme
 *  jamais (Wortlaut 260 : « on doit aussi pouvoir signer sur la version
 *  papier »).
 */
export const KUNDE_AUSWEG_SATZ = Object.freeze({
  ungelesen: "Die Schichten dieses Dokuments sind noch nicht gelesen — wer das Gerät für den Kunden halten darf, ist noch unbekannt. Auf Papier bleibt die Unterschrift offen.",
  kein_sakra: "Auf den Schichten dieses Dokuments steht niemand mit dem Code 150, 175, 325 oder 350 — der Kunde unterschreibt auf Papier.",
  anderer: "Der Kunde unterschreibt auf dem Gerät des Sakra dieser Schichten — oder auf Papier.",
});

function kundeAusweg(einsaetze, sakras) {
  const lage = !Array.isArray(einsaetze) ? "ungelesen" : sakras.length ? "anderer" : "kein_sakra";
  return { lage, papier: true, text: KUNDE_AUSWEG_SATZ[lage] };
}

/**
 *  01.10.2026 · L5, concept LN digital §3.5 — CE QUE LA PORTE JUGE EN PLUS
 *  QUAND LE TÉLÉPHONE EST DANS LA MAIN DU CLIENT.
 *
 *  `sitzung` est celle que `kundenModusSitzung` (kundenmodus.js) a figée à
 *  l'ouverture : le document présenté, la zone du client, le Sakra qui tenait
 *  l'appareil. Rend `null` ou un refus nommé. Vit ICI et non dans
 *  kundenmodus.js parce que la porte pure (`unterschreiben`, plus bas)
 *  l'appelle, et que kundenmodus.js importe ce fichier : l'inverse ferait un
 *  cycle.
 *
 *  Ce qui lance la règle : `unterschreiben` quand l'appelant passe
 *  `kundenModus` — c'est-à-dire `dokumentAblage.unterschreiben`, appelé par
 *  l'écran KundenModus. Qui reçoit le refus : cet écran, qui le montre sous le
 *  pad et garde le trait (§3.5 : « le trait reste récupérable »).
 */
export function kundenModusGesteFehler(sitzung, { dokumentId = "", zone = null, person = null } = {}) {
  if (!sitzung || typeof sitzung !== "object") return refus("kundenmodus_anderes_dokument", { dokument: txt(dokumentId) || null });
  if (txt(dokumentId) !== txt(sitzung.dokumentId)) {
    return refus("kundenmodus_anderes_dokument", { dokument: txt(dokumentId) || null, vorgelegt: txt(sitzung.dokumentId) || null });
  }
  const zid = zone && typeof zone === "object" ? txt(zone.id) : txt(zone);
  const istKunde = !!(zone && typeof zone === "object" && zone.recht && zone.recht.art === RECHT_ART.KUNDE);
  if (!istKunde || zid !== txt(sitzung.zone)) {
    return refus("kundenmodus_nur_kundenzone", { zone: zid || null, kundenzone: txt(sitzung.zone) || null });
  }
  if (!gleicherName(txt(person && person.name), txt(sitzung.gastgeber))) {
    return refus("kundenmodus_anderer_gastgeber", { gastgeber: txt(sitzung.gastgeber) || null });
  }
  return null;
}

/**
 *  LE DROIT D'UNE PERSONNE SUR UNE ZONE. `null` = elle peut signer ; sinon un
 *  refus NOMMÉ, qui dit aussi, quand il le peut, qui a le droit.
 *    zone      une zone de `zonenVon`
 *    person    le compte connecté : { name, maId, drole }
 *    dokument  le document à signer
 *    einsaetze les Einsätze des Schichten du document (weekEinsaetze)
 *    kundenName le nom tapé du client, pour la zone « kunde »
 */
export function darfZoneUnterschreiben(zone, person, dokument, einsaetze = [], { kundenName = "" } = {}) {
  const d = normDokument(dokument);
  if (!d) return refus("unbekanntes_dokument");
  if (!zone || !txt(zone.id)) return refus("zone_unbekannt");
  if (zone.papier) return refus("zone_nur_papier", { zone: zone.id });
  if ([Z_UNTERSCHRIEBEN, Z_ARCHIVIERT, Z_ABGELEHNT].includes(d.zustand)) {
    return refus("nicht_mehr_unterschreibbar", { zustand: d.zustand });
  }
  // 01.10.2026 · concept LN digital §6.3 — « Deux appareils ne peuvent pas
  // remplacer la même zone. » Le refus existait ; il ne disait pas ce que le
  // second appareil a besoin de savoir. Il nomme maintenant la VERSION, l'HEURE
  // et le NOM de la signature déjà là, pour que la personne devant l'écran
  // comprenne qu'elle n'a pas perdu son geste : un autre l'avait déjà posé.
  const schon = d.unterschriften.find((u) => u.zone === zone.id) || null;
  if (schon) {
    return refus("zone_schon_unterschrieben", {
      zone: zone.id, version: d.version, am: schon.zeit || null,
      empfangAm: schon.empfangAm || null, name: schon.name || null,
    });
  }
  const offen = offenePflicht(d);
  if (offen.length) return refus("pflicht_vor_unterschrift", { felder: offen.map((o) => o.label) });
  const name = txt(person && person.name);
  if (!name) return refus("ohne_person");
  const r = zone.recht || {};
  if (r.art === RECHT_ART.PROFIL) {
    const drole = txt(person && person.drole);
    return (r.drolen || []).includes(drole) ? null
      : refus("nicht_zustaendig", { zone: zone.id, rolle: (r.drolen || []).join(", ") });
  }
  if (r.art === RECHT_ART.FUNKTION) {
    const berechtigt = personenMitCodes(einsaetze, r.codes);
    return berechtigt.some((n) => gleicherName(n, name)) ? null
      : refus("nicht_zustaendig", { zone: zone.id, personen: berechtigt });
  }
  if (r.art === RECHT_ART.KUNDE) {
    const sakras = personenMitCodes(einsaetze, SAKRA_CODES);
    if (!sakras.some((n) => gleicherName(n, name))) {
      return refus("nicht_zustaendig", {
        zone: zone.id, personen: sakras, codes: [...SAKRA_CODES],
        ausweg: kundeAusweg(einsaetze, sakras),
      });
    }
    return txt(kundenName) ? null : refus("kunde_ohne_name", { zone: zone.id });
  }
  return refus("zone_nur_papier", { zone: zone.id });
}

/**
 *  Où en est la signature : chaque zone avec sa signature ou `null`, et le
 *  compte.
 *
 *  30.09.2026 · Wortlaut 263 ④ — « LA DERNIÈRE ZONE SIGNABLE », ET NON LA
 *  DERNIÈRE CASE DU BLOC.
 *
 *  LE FAIT, mesuré au banc wortlaut-263. `vollstaendig` exigeait que TOUTES
 *  les zones du gabarit soient signées, zones de papier comprises. Sur la
 *  Checkliste, les trois zones se signent dans l'app : la règle ne se voyait
 *  pas. Sur le Leistungsnachweis, deux des quatre entrées du bloc ne sont pas
 *  des zones de signature du tout — ce sont les cases « Firma und Name … in
 *  Blockschrift », des lignes de NOM sous le trait. Personne ne peut les
 *  signer, ni dans l'app ni ailleurs : le document ne pouvait donc JAMAIS
 *  devenir « unterschrieben » par la route de l'app, quoi que signent la
 *  Sakra et le Bauüberwacher. Wortlaut 260 dit pourtant « une version dont
 *  toutes les zones sont signées est figée », et 263 ⑥ fait partir le retour
 *  au manager à ce moment-là.
 *
 *  LA RÈGLE NE FAIBLIT PAS, ELLE SE DIT JUSTE : `vollstaendig` compte les
 *  zones QU'ON PEUT SIGNER DANS L'APP (`imApp`). Une zone de papier n'est pas
 *  tenue pour signée — elle n'entre simplement pas dans le compte, parce
 *  qu'aucune signature ne s'y pose. `gesamt` reste le nombre de zones du bloc,
 *  pour que l'écran les montre toutes, chacune avec son motif. Un gabarit sans
 *  aucune zone signable ne devient jamais complet : `imApp` vaut alors 0.
 *
 *  01.10.2026 · concept LN digital §4 — « DIGITAL VOLLSTÄNDIG » N'EST PAS
 *  « DOSSIER VOLLSTÄNDIG », ET LE CORRECTIF DU 30.09 NE POUVAIT PAS LE DIRE.
 *
 *  Le 30.09 a partagé le bloc en deux : ce qui se signe dans l'app, et le
 *  reste. C'était juste et insuffisant. « Le dossier complet vérifie également
 *  les obligations papier applicables » : la ligne que chaque Mitarbeiter
 *  signe de sa main sur le FWD et le FSG, la case « OE, Datum » du
 *  Bauüberwacher, et une Blockschrift dont la zone est signée mais dont
 *  personne n'a déclaré les données. Tant que ces obligations restent
 *  ouvertes, le DOSSIER n'est pas complet — même si toutes les zones digitales
 *  le sont, et même si le retour au manager est déjà parti (il déclare alors
 *  ce qui reste, §3.6).
 *
 *  `papier` arrive par l'option, de `papierPflichten(gabarit, dokument)` :
 *  cette fonction ne lit pas le gabarit elle-même, elle ne reçoit que des
 *  zones. Sans l'option, `papier` et `papierOffen` valent `null` et
 *  `dossierVollstaendig` vaut `null` AUSSI — un appelant qui n'a pas lu le
 *  modèle n'obtient pas « complet » par omission, il obtient « non mesuré ».
 */
export function unterschriftenStand(dokument, zonen, { papier = null } = {}) {
  const d = normDokument(dokument);
  const liste = Array.isArray(zonen) ? zonen : [];
  const signiert = new Map(((d && d.unterschriften) || []).map((u) => [u.zone, u]));
  const mit = liste.map((z) => ({ ...z, unterschrift: signiert.get(z.id) || null }));
  const unterschrieben = mit.filter((z) => z.unterschrift).length;
  const imApp = mit.filter((z) => !z.papier);
  const digitalVoll = imApp.length > 0 && imApp.every((z) => z.unterschrift);
  // ------------------------------------------------------------
  //  01.10.2026 · concept LN digital §4 — LES CHAMPS D'IDENTIFICATION, lus de
  //  la signature dont ils dépendent. Un champ d'identification ne bloque
  //  RIEN : il n'entre ni dans le total digital, ni dans les obligations
  //  papier tant que sa zone n'est pas signée — et quand elle l'est sans
  //  donnée déclarée, il redevient une case à remplir à la main (§4 : « Sans
  //  donnée déclarée, la case reste papier »).
  // ------------------------------------------------------------
  const kennungen = mit
    .filter((z) => z.art === UNTERSCHRIFT_ART.KENNUNG)
    .map((z) => {
      const k = z.kennung || z.blockschrift || null;
      const vonZone = txt(k && k.vonZone) || null;
      const quelle = signiert.get(vonZone) || null;
      // La firme inscrite d'avance par le gabarit (« Josan GmbH ») suffit à la
      // Blockschrift de la maison ; celle du client vient de ce qu'IL a
      // déclaré, et rien d'autre ne la remplace.
      const ausKunde = txt(k && k.aus) === "kunde";
      const angaben = quelle && quelle.angaben ? quelle.angaben : null;
      const felder = Array.isArray(k && k.felder) ? k.felder.map(txt).filter(Boolean) : [];
      const erklaert = !quelle ? false
        : ausKunde
          ? felder.every((f) => (f === "name" ? !!txt(quelle.name) : !!(angaben && txt(angaben[f]))))
          : !!txt(k && k.firma);
      return {
        id: z.id, label: z.label, vonZone,
        zoneUnterschrieben: !!quelle,
        // `gefuellt` : la case sort imprimée de l'app. `nachPapier` : elle
        // reste à écrire à la main, et le dossier ne se dit pas complet sans
        // elle une fois la zone signée.
        gefuellt: erklaert,
        nachPapier: !!quelle && !erklaert,
      };
    });
  // ------------------------------------------------------------
  //  LES OBLIGATIONS MANUSCRITES. `null` = le modèle n'a pas été lu — ce n'est
  //  PAS « aucune ». C'est pour cela que `dossierVollstaendig` vaut `null`
  //  dans ce cas, et jamais `true` : un dossier dont on ignore les obligations
  //  papier n'est pas un dossier complet, c'est un dossier non mesuré.
  // ------------------------------------------------------------
  const pflichtListe = Array.isArray(papier) ? papier : null;
  const kennungOffen = kennungen.filter((k) => k.nachPapier);
  const papierOffen = pflichtListe
    ? [...pflichtListe, ...kennungOffen.map((k) => ({
      id: k.id, label: k.label, quelle: "kennung", wer: null, tabelle: null, spalte: null, zeilen: null,
    }))]
    : null;
  return {
    zonen: mit, gesamt: mit.length, unterschrieben,
    imApp: imApp.length,
    offen: mit.filter((z) => !z.unterschrift).map((z) => z.id),
    offenImApp: imApp.filter((z) => !z.unterschrift).map((z) => z.id),
    // `vollstaendig` GARDE SON SENS DU 30.09 : les zones signables de l'app.
    // C'est lui qui fait passer le document « unterschrieben » et qui déclenche
    // le retour au manager (§3.6) — le changer ici aurait fermé la route que
    // le palier 1 a ouverte. Le dossier, lui, a son propre mot.
    vollstaendig: digitalVoll,
    digital: {
      gesamt: imApp.length, unterschrieben: imApp.filter((z) => z.unterschrift).length,
      offen: imApp.filter((z) => !z.unterschrift).map((z) => z.id),
    },
    digitalVollstaendig: digitalVoll,
    kennungen,
    papier: pflichtListe,
    papierOffen,
    // « DIGITAL VOLLSTÄNDIG » N'EST PAS « DOSSIER VOLLSTÄNDIG » (§4). Trois
    // valeurs, et `null` en est une : inconnu tant que le modèle n'a pas été lu.
    dossierVollstaendig: papierOffen === null ? null : (digitalVoll && papierOffen.length === 0),
  };
}

/**
 *  LE GESTE. Rend `{ refus }` ou `{ dokument, vollstaendig }`. `zeit` est
 *  l'heure du geste, que la porte lit de l'appareil — jamais une heure
 *  déduite ici (« bancs figés par la date »). Quand la dernière zone est
 *  signée, le document passe « unterschrieben » : c'est la seconde route de
 *  la règle ③ d'objekt.js, et le Verlauf du document la nomme.
 */
export function unterschreiben(dokument, zonen, {
  zone, person, bild, zeit, kundenName = "", einsaetze = [],
  // 01.10.2026 · concept LN digital §6.2 et §6.3 — les trois preuves serveur,
  // et l'idempotence par l'identifiant d'événement.
  ereignisId = "", empfangAm = "", inhaltEmpreinte = "", angaben = null,
  papier = null,
  // 01.10.2026 · L5, §3.5 — la session du mode client, ou `null` hors du mode.
  kundenModus = null,
} = {}) {
  const d = normDokument(dokument);
  if (!d) return { refus: refus("unbekanntes_dokument") };
  const z = (Array.isArray(zonen) ? zonen : []).find((x) => x.id === txt(zone)) || null;
  if (!z) return { refus: refus("zone_unbekannt", { zone: txt(zone) }) };
  // ------------------------------------------------------------
  //  01.10.2026 · L5, §3.5 et §6.3 — DANS LE MODE CLIENT, L'IDENTIFIANT
  //  D'ÉVÉNEMENT EST OBLIGATOIRE, et la porte juge le document, la zone et
  //  l'hôte de la session AVANT tout le reste.
  //
  //  Pourquoi obligatoire ici et pas ailleurs (offen ⑥ du rapport L4) : hors
  //  du mode, une signature sans identifiant ne fabrique jamais une seconde
  //  signature (`zone_schon_unterschrieben` l'arrête) ; elle rend seulement un
  //  refus énigmatique au second essai. Dans le mode, ce refus tomberait sous
  //  les yeux du CLIENT, qui croirait sa signature perdue et la redessinerait.
  //  Le mode est donc le seul chemin où l'idempotence n'est pas un confort
  //  mais la promesse faite à quelqu'un qui ne connaît pas l'app.
  //
  //  L'ordre compte : l'identifiant d'abord (sans lui, rien ne peut être
  //  repris), puis la session (un rejeu du MÊME geste la passe forcément),
  //  puis l'idempotence plus bas.
  // ------------------------------------------------------------
  if (kundenModus) {
    if (!txt(ereignisId)) return { refus: refus("ereignis_ohne_kennung", { zone: z.id }) };
    const nein = kundenModusGesteFehler(kundenModus, { dokumentId: d.id, zone: z, person });
    if (nein) return { refus: nein };
  }
  // ------------------------------------------------------------
  //  §6.3 — « Un double clic ou un nouvel essai identique reprend le MÊME
  //  événement ; il ne fabrique pas une seconde signature. » Le test vient
  //  AVANT tout jugement de droit et d'état : au second essai, la zone est
  //  déjà signée, et `darfZoneUnterschreiben` refuserait
  //  `zone_schon_unterschrieben` — un refus, là où le réseau n'a fait que
  //  répéter. Le geste rend donc le document inchangé et le DIT
  //  (`wiederholung`), sans écrire une ligne de plus.
  // ------------------------------------------------------------
  const kennung = txt(ereignisId);
  if (kennung) {
    const alt = d.unterschriften.find((u) => u.ereignisId === kennung) || null;
    if (alt) {
      const stand0 = unterschriftenStand(d, zonen, { papier });
      return { dokument: d, vollstaendig: stand0.vollstaendig, wiederholung: true, unterschrift: alt };
    }
  }
  const nein = darfZoneUnterschreiben(z, person, d, einsaetze, { kundenName });
  if (nein) return { refus: nein };
  if (!txt(bild).startsWith("data:image/")) return { refus: refus("ohne_strich") };
  if (!txt(zeit)) return { refus: refus("ohne_strich") };
  const kunde = z.recht && z.recht.art === RECHT_ART.KUNDE;
  const eintrag = {
    zone: z.id,
    name: kunde ? txt(kundenName) : txt(person.name),
    maId: kunde ? null : (txt(person.maId) || null),
    zeit: txt(zeit), bild: txt(bild),
    geraet: kunde ? `${GERAET_DES_SAKRA} ${txt(person.name)}` : null,
    von: kunde ? txt(person.name) : null,
    // Les trois preuves voyagent telles qu'on les a reçues ; ce fichier
    // n'EN FABRIQUE AUCUNE. Pas d'horloge lue ici (bancs figés par la date),
    // pas d'empreinte recalculée (celle de l'`ausgabe` suffit, nachtrag 3),
    // pas d'identifiant d'événement inventé — un identifiant fabriqué côté
    // porte ne rendrait pas le nouvel essai idempotent, puisqu'il changerait
    // à chaque essai.
    ereignisId: kennung || null,
    empfangAm: txt(empfangAm) || null,
    inhaltEmpreinte: txt(inhaltEmpreinte) || null,
    // §4 — les données que le CLIENT a déclarées, et seulement pour lui : un
    // compte de la maison porte déjà son nom et son identifiant stable.
    angaben: kunde ? angaben : null,
    // L5 — le chemin du geste, posé par la porte et jamais par l'appelant : un
    // `modus` passé à la main ne vaut rien sans la session que la porte a jugée.
    modus: kunde && kundenModus ? UNTERSCHRIFT_MODUS_KUNDE : null,
  };
  const neu = normDokument({ ...d, unterschriften: [...d.unterschriften, eintrag], geaendertAm: txt(zeit) });
  const stand = unterschriftenStand(neu, zonen, { papier });
  if (!stand.vollstaendig) return { dokument: neu, vollstaendig: false, stand };
  const schritt = { von: neu.zustand, nach: Z_UNTERSCHRIEBEN, am: txt(zeit), wer: eintrag.name,
    grund: "In der App von allen Zonen unterschrieben" };
  return {
    dokument: { ...neu, zustand: Z_UNTERSCHRIEBEN, verlauf: [...neu.verlauf, schritt] },
    vollstaendig: true, stand,
  };
}
