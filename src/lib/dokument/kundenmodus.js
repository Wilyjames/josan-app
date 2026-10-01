// ============================================================
//  LE MODE CLIENT — 01.10.2026 · L5.
//  Concept « LN digital : le dossier vivant de la prestation » (version 1 du
//  30.09.2026), §3.5 « Faire signer dans un mode dédié au client », §4, §6.2,
//  §6.3, §8. Wortlaut 260 (« le client sur l'appareil du Sakra ») et 263 ④
//  (« celui qui le reçoit, le Sakra ou qui de droit, fait signer le
//  Bauüberwacher dans l'app au n° 12 »). Décision 23.
//
//  LE FAIT QU'IL CORRIGE. Depuis le 30.09, la zone du client se signait DANS
//  l'écran du document, au milieu de tout le reste : le Sakra tendait son
//  téléphone ouvert sur sa propre session, avec le menu, la cloche, les autres
//  documents et le bouton « retour au manager » à portée du doigt du client.
//  Le concept le refuse : « Pendant cette remise du téléphone, le client
//  accède seulement au document présenté et à sa propre zone. »
//
//  CE FICHIER EST PUR. Il dit si le mode peut s'ouvrir, ce qu'il fige à
//  l'ouverture, ce qu'il demande au client, et comment il se quitte. Il
//  n'écrit dans aucun magasin et ne lit aucune horloge : l'instant arrive par
//  l'appelant. Deux petites exceptions, nommées : le verrou de l'appareil
//  (`kundenModusMerken` et ses deux sœurs, `localStorage`, enveloppées) et le
//  tirage de l'identifiant d'événement (`ereignisKennungNeu`, qui reçoit son
//  hasard de l'appelant quand un banc le veut fixe).
//
//  CE QUI LANCE CHAQUE RÈGLE, ET QUI REÇOIT SON RÉSULTAT.
//   · `kundenModusPruefen` — lancée par MaDokument quand le Sakra presse
//     « Bauüberwacher unterschreiben lassen » ; reçue par MaDokument, qui
//     ouvre le mode ou montre le refus avec sa sortie.
//   · `kundenModusSitzung` — lancée par MaDokument à l'ouverture ; reçue par
//     l'écran KundenModus et par `kundenModusSchreiben`, qui la juge à chaque
//     geste avant la porte du magasin.
//   · `kundenModusSchreiben` — lancée par MaDokument au geste « Unterschrift
//     bestätigen » du mode ; reçue par l'écran KundenModus (confirmation, ou
//     refus sous le pad avec le trait gardé).
//   · `kundenAngabenFelder` — lancée par KundenModus ; elle dit quels champs
//     le MODÈLE demande au client (§3.5 : « sa fonction et son organisation
//     sont saisies si le modèle les demande »).
//   · `kundenModusMerken` / `kundenModusGemerkt` / `kundenModusVergessen` —
//     le verrou de l'appareil. Lancées par KundenModus (ouverture, sortie) et
//     par `KundenModusSperre`, que l'hôte monte à la racine (lignes au
//     rapport) pour qu'un rechargement retombe sur le verrou et non sur le
//     profil du Sakra.
// ============================================================
import { normDokument, refus } from "./objekt.js";
import {
  zonenVon, darfZoneUnterschreiben, kundenModusGesteFehler, RECHT_ART, GERAET_DES_SAKRA,
  UNTERSCHRIFT_ART,
} from "./unterschrift.js";
import { KUNDENMODUS_KEY } from "../geraete-schluessel.js";

export { kundenModusGesteFehler, KUNDENMODUS_KEY };

const txt = (v) => String(v == null ? "" : v).trim();

/**
 *  LE LIBELLÉ DU GESTE, celui du concept (§3.5 et §2 : « Bauüberwacher
 *  unterschreiben lassen »). Écrit une fois, pour que l'écran et le banc
 *  disent le même mot. Le libellé d'avant (« Kunde unterschreibt auf diesem
 *  Gerät ») reste sur l'exception inline des hôtes qui n'ont pas le mode.
 */
export const KUNDENMODUS_GESTE = "Bauüberwacher unterschreiben lassen";

/** Les trois choix du client (§3.5, étape 3). « Auf Papier unterschreiben »
 *  n'est PAS un refus de la prestation : c'est un choix de canal. */
export const KUNDE_ENTSCHEIDUNG = Object.freeze({
  UNTERSCHREIBEN: "unterschreiben", KORREKTUR: "korrektur", PAPIER: "papier",
});

/** Les deux sorties du mode (§3.5 : « Quitter ce mode pour revenir au profil
 *  exige une réauthentification de l'hôte »). La seconde existe pour qu'aucune
 *  porte ne soit une impasse : sans réseau, le mot de passe ne se vérifie
 *  pas, et se déconnecter rend le téléphone à l'écran de connexion — jamais
 *  au profil du Sakra. */
export const KUNDENMODUS_AUSGANG = Object.freeze({ PASSWORT: "passwort", ABMELDEN: "abmelden" });

/**
 *  Les refus de la SORTIE, avec leur phrase allemande. Ce ne sont pas des
 *  refus du document (ils ne vivent donc pas dans `DOKUMENT_REFUS`) : ils
 *  disent pourquoi le téléphone reste verrouillé, et chacun nomme la sortie
 *  qui reste.
 */
export const KUNDENMODUS_AUSGANG_REFUS = Object.freeze({
  gastgeber_ohne_passwort: "Ohne das Passwort des Sakra bleibt der Kundenmodus offen.",
  gastgeber_nicht_bestaetigt: "Das Passwort wurde nicht bestätigt — der Kundenmodus bleibt offen. Erneut versuchen oder abmelden.",
  gastgeber_ohne_netz: "Ohne Netz lässt sich das Passwort nicht prüfen. Abmelden beendet den Kundenmodus; die Unterschrift bleibt gespeichert.",
  gastgeber_ohne_anmeldung: "Ohne Anmeldung am Server lässt sich der Sakra nicht prüfen. Abmelden beendet den Kundenmodus.",
});

export const ausgangRefus = (code, extra) => ({
  code,
  text: KUNDENMODUS_AUSGANG_REFUS[code] || String(code),
  ...(extra && typeof extra === "object" ? extra : {}),
});

/** Les zones que le client signe dans l'app : un `id`, un `recht` de l'art
 *  « kunde ». `null` quand le gabarit n'a pas été lu — jamais `[]`, qui dirait
 *  « ce modèle n'a pas de zone client ». */
export function kundenZonen(gabarit) {
  if (!gabarit || typeof gabarit !== "object") return null;
  return zonenVon(gabarit).filter((z) => !z.papier && z.recht && z.recht.art === RECHT_ART.KUNDE);
}

/**
 *  CE QUE LE MODÈLE DEMANDE AU CLIENT, en plus de son nom et de son trait.
 *
 *  Lu des champs d'identification (`art: "kennung"`, `aus: "kunde"`) qui
 *  dépendent de CETTE zone : InfraGO demande l'organisation, FWD et FSG ne
 *  demandent que le nom (lnwVordruck.js). Le nom n'est pas rendu ici — il est
 *  toujours demandé. Rien n'est déduit du Kunde du chantier (§4 : « aucune
 *  organisation déduite »).
 *
 *  `null` sans gabarit lisible ; `[]` quand le modèle ne demande rien de plus.
 */
export function kundenAngabenFelder(gabarit, zoneId) {
  if (!gabarit || typeof gabarit !== "object") return null;
  const id = txt(zoneId);
  const felder = new Set();
  for (const z of zonenVon(gabarit)) {
    if (z.art !== UNTERSCHRIFT_ART.KENNUNG) continue;
    const k = z.kennung || null;
    if (!k || txt(k.aus) !== "kunde" || txt(k.vonZone) !== id) continue;
    for (const f of Array.isArray(k.felder) ? k.felder : []) {
      const n = txt(f);
      if (n && n !== "name") felder.add(n);
    }
  }
  return [...felder];
}

/** Le libellé de chaque champ que le client peut déclarer. Tenu par le banc
 *  des langues, comme les autres tables de phrases. */
export const KUNDEN_ANGABE_LABEL = Object.freeze({
  organisation: "Firma oder Organisation",
  funktion: "Funktion",
});

/**
 *  LE MODE PEUT-IL S'OUVRIR ? Rend `{ refus }` ou `{ zone, felder }`.
 *
 *  Trois questions, dans l'ordre où la personne devant l'écran a besoin des
 *  réponses :
 *   ① ce document a-t-il une zone que le client signe ? Sinon `kein_kundenfeld`,
 *     et la sortie : le papier ;
 *   ② cette zone est-elle encore ouverte ? Sinon `zone_schon_unterschrieben`,
 *     avec le nom et l'heure déjà là (§6.3) ;
 *   ③ l'appareil qu'on tient est-il celui d'un Sakra de ces Schichten ? C'est
 *     `darfZoneUnterschreiben` qui le juge — pas une seconde règle — et son
 *     refus porte la sortie de la décision 23. Le nom du client manque
 *     forcément à ce stade (il le tapera dans le mode) : `kunde_ohne_name`
 *     n'est donc pas un refus d'ouverture.
 */
export function kundenModusPruefen({ dokument = null, gabarit = null, person = null, einsaetze = null } = {}) {
  const d = normDokument(dokument);
  if (!d) return { refus: refus("unbekanntes_dokument") };
  // Les Schichten NON LUES ne se jugent pas comme des Schichten VIDES :
  // `darfZoneUnterschreiben` lirait `null` comme « personne n'y porte le
  // code », un inconnu montré comme un fait. Le mode refuse de s'ouvrir, dit
  // qu'il ne sait pas, et nomme le papier (décision 23 : le refus nomme sa
  // sortie). Ce refus passe AVANT celui de la zone : sans le plan, on ne sait
  // même pas qui a le droit de tenir l'appareil.
  if (!Array.isArray(einsaetze)) {
    return { refus: refus("kundenmodus_schichten_ungelesen", { ausweg: { papier: true } }) };
  }
  const zonen = kundenZonen(gabarit);
  if (!zonen || !zonen.length) {
    return { refus: refus("kein_kundenfeld", { gelesen: zonen !== null, ausweg: { papier: true } }) };
  }
  const signiert = new Set(d.unterschriften.map((u) => u.zone));
  const zone = zonen.find((z) => !signiert.has(z.id)) || null;
  if (!zone) {
    const schon = d.unterschriften.find((u) => u.zone === zonen[0].id) || null;
    return {
      refus: refus("zone_schon_unterschrieben", {
        zone: zonen[0].id, version: d.version,
        am: schon ? schon.zeit || null : null, name: schon ? schon.name || null : null,
      }),
    };
  }
  // Le refus de la zone remonte TEL QUEL, avec son texte : `nicht_zustaendig`
  // (un autre tient l'appareil, nommé) ou celui de la décision 23 que la
  // fenêtre 4 pose dans cette même fonction (personne sur les Schichten ne
  // porte 150, 175, 325 ou 350 ; le papier reste ouvert). Ce fichier n'ajoute
  // AUCUN hôte et ne réécrit aucun refus : l'écran lit `refus.text`.
  const nein = darfZoneUnterschreiben(zone, person, d, einsaetze, { kundenName: "" });
  if (nein && nein.code !== "kunde_ohne_name") return { refus: nein };
  return { zone, felder: kundenAngabenFelder(gabarit, zone.id) };
}

/**
 *  LA SESSION DU MODE, figée à l'ouverture. Rien ne la modifie ensuite : le
 *  document, la zone et l'hôte sont ceux de ce moment-là, et la porte les
 *  rejuge à chaque geste (`kundenModusGesteFehler`). `am` vient de
 *  l'appelant ; sans lui, `null` — pas une heure inventée.
 */
export function kundenModusSitzung({ dokument = null, zone = null, person = null, am = null } = {}) {
  const d = normDokument(dokument);
  const zid = zone && typeof zone === "object" ? txt(zone.id) : txt(zone);
  const gastgeber = txt(person && person.name);
  if (!d || !zid || !gastgeber) return null;
  return Object.freeze({
    dokumentId: d.id, version: d.version, zone: zid,
    gastgeber, gastgeberMaId: txt(person && (person.maId || person.id)) || null,
    geoeffnetAm: txt(am) || null,
  });
}

/**
 *  L'ÉCRITURE DU MODE, ce que MaDokument appelle au geste « Unterschrift
 *  bestätigen ». Trois temps, et aucun n'est sautable :
 *   ① la règle du mode (`kundenModusGesteFehler`, unterschrift.js) : un
 *     identifiant d'événement, le document présenté, la zone du client,
 *     l'appareil du Sakra qui a ouvert le mode. La MÊME fonction que la porte
 *     pure appelle quand `kundenModus` lui parvient ;
 *   ② la porte du magasin (`ablage.unterschreiben`), qui rejuge le droit, la
 *     zone, l'état, l'idempotence par l'identifiant, et range. On lui passe
 *     `kundenModus` : elle le transmettra à la porte pure dès que la ligne du
 *     rapport L5 sera posée dans ablage.js ;
 *   ③ LA FILE (§8, doctrine B) : `ausstehend` dit si la clé des documents
 *     attend encore son réseau. `true` attend, `false` est parti, `null` n'a
 *     pas été mesuré (aucune lecture de la file fournie) — et l'écran ne dit
 *     « gespeichert » que sur `false`.
 *
 *    ablage        l'objet qui porte `unterschreiben` (dokumentAblage)
 *    dokumentId    le document que l'on écrit
 *    gabarit       le gabarit de la version présentée
 *    sitzung       la session figée à l'ouverture
 *    warteschlange () → [{ key }] — `ausstehendeSchreibungen` de storage.js
 *    dokumenteKey  la clé du magasin des documents (DOKUMENTE_KEY)
 *  Rend le résultat de la porte, augmenté de `ausstehend`, ou `{ refus }`.
 */
export async function kundenModusSchreiben({
  ablage = null, dokumentId = "", gabarit = null, sitzung = null, person = null, einsaetze = null,
  bild = null, kundenName = "", angaben = null, ereignisId = "", zeit = "",
  warteschlange = null, dokumenteKey = "",
} = {}) {
  const zonen = kundenZonen(gabarit);
  const zid = sitzung ? txt(sitzung.zone) : "";
  // Une zone que le gabarit ne déclare pas comme celle du client part à la
  // règle sous sa forme nue (`{ id }`) : la règle la refuse en la nommant.
  const zone = (zonen && zonen.find((z) => z.id === zid)) || { id: zid };
  const nein = kundenModusGesteFehler(sitzung, { dokumentId, zone, person, ereignisId });
  if (nein) return { refus: nein };
  if (!ablage || typeof ablage.unterschreiben !== "function") {
    return { refus: refus("unbekanntes_dokument", { id: txt(dokumentId) || null }) };
  }
  const r = await ablage.unterschreiben(txt(dokumentId), gabarit, {
    zone: zone.id, bild, person, kundenName, einsaetze: Array.isArray(einsaetze) ? einsaetze : [],
    angaben, ereignisId, zeit, kundenModus: sitzung,
  });
  if (!r || r.refus) return r || { refus: refus("ohne_strich") };
  return { ...r, ausstehend: wartetAufNetz(typeof warteschlange === "function" ? warteschlange() : null, dokumenteKey) };
}

/** La clé des documents attend-elle encore dans la file ? `null` quand la file
 *  n'a pas été lue — jamais `false`, qui dirait « parti ». */
export function wartetAufNetz(schreibungen, key) {
  if (!Array.isArray(schreibungen) || !txt(key)) return null;
  return schreibungen.some((e) => e && typeof e.key === "string" && (e.key === key || e.key.endsWith(key)));
}

/** La mention de l'appareil, telle que la fiche et le PDF la portent déjà :
 *  « auf dem Gerät des Sakra » suivi du nom. Écrite une fois (unterschrift.js). */
export const geraetHinweis = (sitzung) =>
  sitzung && txt(sitzung.gastgeber) ? `${GERAET_DES_SAKRA} ${txt(sitzung.gastgeber)}` : null;

/**
 *  L'IDENTIFIANT D'ÉVÉNEMENT D'UN GESTE. Tiré UNE fois, quand le client
 *  confirme son trait, puis GARDÉ par l'écran tant que ce même trait n'est pas
 *  enregistré : un nouvel essai (réseau, double toucher) renvoie le MÊME, et
 *  la porte rend le même événement au lieu d'en fabriquer un second (§6.3).
 *  Un trait effacé et redessiné est un AUTRE geste : l'écran tire alors un
 *  identifiant neuf.
 */
export function ereignisKennungNeu(zufall = null) {
  const roh = typeof zufall === "function" ? txt(zufall())
    : (typeof crypto !== "undefined" && crypto && typeof crypto.randomUUID === "function")
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
  return roh ? `kmo-${roh}` : "";
}

/**
 *  LE VERROU DE L'APPAREIL. Trois fonctions, et chacune se tait sur un
 *  stockage refusé (fenêtre privée, quota) — mais elles ne MENTENT pas :
 *  `kundenModusMerken` rend `false` quand rien n'a été posé, pour que l'écran
 *  puisse dire que le verrou ne survivra pas à un rechargement.
 *  `kundenModusGemerkt` rend `null` quand rien n'est posé ou lisible.
 */
export function kundenModusMerken(sitzung) {
  if (!sitzung) return false;
  try {
    localStorage.setItem(KUNDENMODUS_KEY, JSON.stringify({
      dokumentId: sitzung.dokumentId, gastgeber: sitzung.gastgeber, seit: sitzung.geoeffnetAm,
    }));
    return true;
  } catch { return false; }
}

export function kundenModusGemerkt() {
  try {
    const roh = localStorage.getItem(KUNDENMODUS_KEY);
    if (!roh) return null;
    const v = JSON.parse(roh);
    return v && typeof v === "object" && txt(v.dokumentId)
      ? { dokumentId: txt(v.dokumentId), gastgeber: txt(v.gastgeber) || null, seit: txt(v.seit) || null }
      : null;
  } catch { return null; }
}

export function kundenModusVergessen() {
  try { localStorage.removeItem(KUNDENMODUS_KEY); return true; } catch { return false; }
}
