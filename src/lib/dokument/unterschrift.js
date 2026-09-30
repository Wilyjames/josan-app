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
  Z_UNTERSCHRIEBEN, Z_ARCHIVIERT, Z_ABGELEHNT,
} from "./objekt.js";

const txt = (v) => String(v == null ? "" : v).trim();

export const RECHT_ART = Object.freeze({ FUNKTION: "funktion", PROFIL: "profil", KUNDE: "kunde" });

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
    return { id: id || `papier-${i + 1}`, label: txt(u.label), recht, papier: !id || !recht };
  });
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
  if (d.unterschriften.some((u) => u.zone === zone.id)) return refus("zone_schon_unterschrieben", { zone: zone.id });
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
    if (!sakras.some((n) => gleicherName(n, name))) return refus("nicht_zustaendig", { zone: zone.id, personen: sakras });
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
 */
export function unterschriftenStand(dokument, zonen) {
  const d = normDokument(dokument);
  const liste = Array.isArray(zonen) ? zonen : [];
  const signiert = new Map(((d && d.unterschriften) || []).map((u) => [u.zone, u]));
  const mit = liste.map((z) => ({ ...z, unterschrift: signiert.get(z.id) || null }));
  const unterschrieben = mit.filter((z) => z.unterschrift).length;
  const imApp = mit.filter((z) => !z.papier);
  return {
    zonen: mit, gesamt: mit.length, unterschrieben,
    imApp: imApp.length,
    offen: mit.filter((z) => !z.unterschrift).map((z) => z.id),
    offenImApp: imApp.filter((z) => !z.unterschrift).map((z) => z.id),
    vollstaendig: imApp.length > 0 && imApp.every((z) => z.unterschrift),
  };
}

/**
 *  LE GESTE. Rend `{ refus }` ou `{ dokument, vollstaendig }`. `zeit` est
 *  l'heure du geste, que la porte lit de l'appareil — jamais une heure
 *  déduite ici (« bancs figés par la date »). Quand la dernière zone est
 *  signée, le document passe « unterschrieben » : c'est la seconde route de
 *  la règle ③ d'objekt.js, et le Verlauf du document la nomme.
 */
export function unterschreiben(dokument, zonen, { zone, person, bild, zeit, kundenName = "", einsaetze = [] } = {}) {
  const d = normDokument(dokument);
  if (!d) return { refus: refus("unbekanntes_dokument") };
  const z = (Array.isArray(zonen) ? zonen : []).find((x) => x.id === txt(zone)) || null;
  if (!z) return { refus: refus("zone_unbekannt", { zone: txt(zone) }) };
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
  };
  const neu = normDokument({ ...d, unterschriften: [...d.unterschriften, eintrag], geaendertAm: txt(zeit) });
  const stand = unterschriftenStand(neu, zonen);
  if (!stand.vollstaendig) return { dokument: neu, vollstaendig: false };
  const schritt = { von: neu.zustand, nach: Z_UNTERSCHRIEBEN, am: txt(zeit), wer: eintrag.name,
    grund: "In der App von allen Zonen unterschrieben" };
  return { dokument: { ...neu, zustand: Z_UNTERSCHRIEBEN, verlauf: [...neu.verlauf, schritt] }, vollstaendig: true };
}
