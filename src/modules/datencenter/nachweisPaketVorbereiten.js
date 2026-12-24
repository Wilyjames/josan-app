// ============================================================
//  K2 · 01.10.2026, LE NACHWEIS-PAKET DEPUIS LE DATENCENTER, AVEC SA
//  COUVERTURE.
//  (Concept Datencenter v3 §8 et §11 ; mission K2, livrable ⑤ ; R16 du
//  concept DB.)
//
//  CE QUI ÉTAIT MESURÉ. Le bouton de l'AKTE (S5, `akte.audit-paket-vorbereiten`)
//  prépare le paquet SANS lui passer de couverture : le manifeste déclare donc
//  toujours `deckung_nicht_bewertet`, alors que le moteur existe depuis K2. Et
//  le Datencenter, « source de tout les document de tout les abteilung »
//  (Wortlaut 267), n'avait aucun chemin vers le paquet. La mémoire K1 le
//  disait : « reste bouton Nachweis-Paket ».
//
//  CE QUE FAIT CE FICHIER, ET RIEN DE PLUS. Il compose ce qui existe :
//   · la lecture commune (`leseDatencenter`, avec la passerelle du registre) ;
//   · la couverture des Schichten de la période pour les Kästen visés
//     (`schichtDeckung`, le Postfach de la clause 266 restant juge des LN) ;
//   · le catalogue des exigences, NOTÉ avant de juger (`katalogBeobachten`,
//     constat) et porté par le paquet (`regelStand`) ;
//   · le manifeste et sa somme (`nachweisPaketErstellen`, inchangé).
//  Le manifeste ne déclare plus `deckung_nicht_bewertet` QUAND la couverture a
//  été mesurée ; `vollstaendig` ne devient vrai que s'il n'a plus RIEN à
//  déclarer. Un export réussi n'est jamais une preuve de complétude.
//
//  QUI LE LANCE : le composant neuf `DatencenterNachweisPaket` (bouton
//  `datencenter.nachweis-paket.vorbereiten`), monté par la ligne d'hôte de
//  `DatencenterView` (rapportée par ancre de texte), et l'écran de l'AKTE le
//  jour où sa ligne d'hôte appelle cette fonction au lieu de la sienne. QUI
//  REÇOIT : la personne qui prépare (le fichier descend, l'état s'affiche),
//  et le journal par le constat du catalogue.
// ============================================================
import { datencenterRepository } from "./repository.js";
import { registerRepository } from "./registerRepository.js";
import { dokumentkatalogRepository } from "./katalogRepository.js";
import { sichtbareKategorien } from "./logic.js";
import { leseDatencenter } from "../../lib/dokument/leser.js";
import { schichtDeckung } from "../../lib/dokument/schichtDeckung.js";
import { katalogAusHaus, regelStand } from "../../lib/dokument/katalog.js"; import { medizinVerdeckt } from "../verwaltung/medizinUrteil.js";
import { nachweisPaketErstellen } from "../../lib/dokument/nachweisPaket.js";
import { lnPostfachRepository } from "../ln/postfachRepository.js";
import { postfachRechnen } from "../ln/postfachLage.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** Les attentes de la période pour les Kästen visés. `null` quand le
 *  Postfach n'a pas pu former d'attentes (plan ou décisions non lus). */
export function erwartungenFuer(erwartungen, { kaesten, zeitraum }) {
  if (!Array.isArray(erwartungen)) return null;
  const k = new Set((kaesten || []).map(txt).filter(Boolean));
  const von = zeitraum && txt(zeitraum.von) ? txt(zeitraum.von) : "0000-01-01";
  const bis = zeitraum && txt(zeitraum.bis) ? txt(zeitraum.bis) : "9999-12-31";
  return erwartungen.filter((e) => e && k.has(txt(e.baustelleKey)) && e.datum >= von && e.datum <= bis);
}

/**
 *  LA COUVERTURE DES SCHICHTEN D'UN PÉRIMÈTRE, LUE CHEZ LES SOURCES.
 *
 *    kastenDeckungLesen({ kaesten, zeitraum, weeks, drole, bekanntAm })
 *
 *  Composée UNE fois et partagée par le paquet (ci-dessous) et par la réponse
 *  « quels LN manquent ? » (K3, `antworten.js`) : deux lectures du même
 *  périmètre ne doivent pas pouvoir diverger. Rend `{ deckung, eintraege,
 *  stand, quellen, fehlendeQuellen }` ; `quellen` nomme ce qui a été LU,
 *  `fehlendeQuellen` ce qui ne l'a pas été.
 */
export async function kastenDeckungLesen({ kaesten = [], zeitraum = null, weeks = [], drole = null, bekanntAm = null } = {}) {
  const [quellen, register, zeiger, dokumente, pfStand] = await Promise.all([
    datencenterRepository.quellen(),
    registerRepository.liste(),
    registerRepository.zeiger(),
    // Une source qui ne répond pas rend `null`, et la couverture le dira.
    import("../../lib/dokument/listenLeser.js").then((m) => m.dokumenteListeAbfrage().queryFn()).then((x) => x, () => null),   // DOKUMENTE-TETES : les têtes (postfachRechnen ne lit que la tête)
    lnPostfachRepository.stand().then((x) => x, () => null),
  ]);
  const { eintraege, stand } = leseDatencenter({ quellen, weeks: weeks || [], register, zeiger });
  const pf = postfachRechnen({ dokumente: Array.isArray(dokumente) ? dokumente : null,
    lnState: quellen && quellen.lnState ? quellen.lnState : null, weeks: weeks || [], stand: pfStand, zeiger });
  // R3.3 (Koordinator-Entscheid d) — der Zugriff ist das LESERECHT
  // (`sichtbareKategorien`, dieselbe Regel wie die Liste und « Ganzes Haus »),
  // nicht « Mein Bereich » (`kategorienFuer`, die Domäne des Profils) : die
  // Einsatzleitung las « keine Leseberechtigung » für LN, die sie im ganzen
  // Haus sieht. Menü = Recht, eine Quelle.
  const zugriff = drole != null ? { kategorien: sichtbareKategorien(drole) } : null;
  const fehlendeQuellen = Array.isArray(stand.fehlendeQuellen)
    ? [...stand.fehlendeQuellen, ...(Array.isArray(dokumente) ? [] : ["state:dokumente"]), ...(pfStand ? [] : ["state:ln_postfach"])]
    : null;
  const k = (kaesten || []).filter(Boolean);
  const deckung = schichtDeckung({
    erwartungen: k.length ? erwartungenFuer(pf.erwartungen, { kaesten: k, zeitraum }) : null,
    dossiers: Array.isArray(dokumente) ? pf.lesung.dossiers : null,
    zeiger, ausnahmen: pf.stand ? pf.stand.ausnahmen : null,
    stand: { ...stand, fehlendeQuellen },
    bekanntAm, zugriff,
  });
  const gelesen = ["weeks", "state:ln", "state:dokumente", "state:ln_postfach", "state:dokumentregister", "state:dokumentregister_zeiger"]
    .filter((q) => !(fehlendeQuellen || []).includes(q));
  return { deckung, eintraege, stand, quellen, gelesen, fehlendeQuellen, dossiers: Array.isArray(dokumente) ? pf.lesung.dossiers : null };
}

/**
 *  PRÉPARER LE PAQUET.
 *
 *    nachweisPaketVorbereiten({ ziel, ziele, zeitraum, weeks, befunde, von,
 *                               drole, bekanntAm, einstellungen })
 *
 *  `ziele` : le périmètre (l'AKTE et ses Kästen, ou un Kasten seul). `drole` :
 *  le profil qui prépare, la couverture n'est jugée que sur ce qu'il a le
 *  droit de voir, et une absence d'accès se dit « non évalué ». `von` : la
 *  PERSONNE qui prépare, jamais un rôle.
 *
 *  Rend `{ manifest, deckung, regeln, katalogBeobachtet }`.
 */
export async function nachweisPaketVorbereiten({ ziel = null, ziele = null, zeitraum = null, weeks = [],
  befunde = null, von = null, drole = null, bekanntAm = null, jetzt = null, einstellungen = null } = {}) {
  const zieleListe = Array.isArray(ziele) && ziele.length ? ziele : (ziel ? [ziel] : []);
  const kaesten = zieleListe.filter((z) => z && z.art === "kasten").map((z) => z.id);
  const { deckung, eintraege, stand, quellen } = await kastenDeckungLesen({ kaesten, zeitraum, weeks, drole, bekanntAm });

  // LE CATALOGUE EST NOTÉ AVANT LA DÉCISION, puis porté par elle.
  const vw = quellen && quellen.verwaltung && typeof quellen.verwaltung === "object" ? quellen.verwaltung : null;
  const katalog = katalogAusHaus({ dokumentTypen: vw && Array.isArray(vw.dokumentTypen) ? vw.dokumentTypen : null,
    einstellungen: einstellungen && typeof einstellungen === "object" ? einstellungen : null });
  let katalogBeobachtet;
  // 23.12.2026 (P1, 20261223674000) : un poste qui ne lit pas le médical peut recevoir ces types sous un nom neutre ; il noterait un « changement » que personne n'a fait.
  if (medizinVerdeckt()) katalogBeobachtet = { geaendert: false, grund: "nicht_notiert", text: "Medizinische Nachweise sind für dieses Profil nicht lesbar" };
  else try { katalogBeobachtet = await dokumentkatalogRepository.katalogBeobachten(katalog, { von, jetzt }); }
  catch (e) { katalogBeobachtet = { geaendert: false, grund: "nicht_notiert", text: String((e && e.message) || e) }; }
  const regeln = regelStand(katalog, deckung.ergebnisse || []);

  const manifest = await nachweisPaketErstellen({
    eintraege, stand, ziel: zieleListe[0] || null, ziele: zieleListe, zeitraum,
    erstelltVon: von, befunde, deckung, regeln, jetzt,
  });
  return { manifest, deckung, regeln, katalogBeobachtet };
}
