// ============================================================
//  PLANSPIEL · PLAN 1222 · REGLER — LE CONTRAT DU CATALOGUE DES RÉGLAGES (docs/plan-1217/compte2/CONTRAT-PLAN-1222.md, RÉGLAGES).
//  Clé commune planspiel:plan_konzept_1222 (AUS : personne ne charge ce dossier). FEUILLE : aucun import.
//  Pour C2-PLAN-EINSTELLEN (l'écran), C2-SIM-KERN (l'effet) et C2-UEBERNEHMEN (la main).
//
//  LIRE     reglerLesen({ profil, heute, quellen? })            → Promise<quellen>   (lectures EXISTANTES de l'app ; null = pas lu)
//           reglerKatalog({ quellen, profil, rechte?, stand? }) → { regler: Regler[], nichtGelesen: [{ quelle, text }] }      PUR
//  CHOISIR  reglerFuer(katalog, ort, { hoechstens: 3 })         → { zuerst: Regler[≤3], mehr: Regler[] }                      PUR
//             ort = les ids du socle : "g1".."g7" · "bed.<key>" · "prof.<key>" · "soll" · "regler" · "proj.<name>" · "abl.<modell>" · "kat.<id>"
//           reglerNach(katalog, id) → Regler | null ; reglerSuchen(katalog, wort) → Regler[]
//           reglerNurFuer(katalog, regler, { projekt } | { profil } | { kunde }) → la même Frist « nur hier anders » | null
//  EFFET    reglerWirkung(regler, wert, { quellen, stand, porten? }) → Promise<Wirkung>   (n'écrit RIEN)
//           reglerProben(…) : la même, plus proben: [{ zeit: "heute" | "vier_wochen", name, gemessen, text }] (toujours les deux phrases)
//  ÉCRIRE   reglerUebernehmen(regler, wert, { quellen, profil, rechte?, grund?, porten? }) → Promise<{ ok, text, beleg? }>
//           reglerZurueck(beleg, { quellen, profil, rechte?, porten? })                    → Promise<{ ok, text }>
//             Seulement par les fonctions existantes de l'app (leurs droits, leur Verlauf). Refus : ok false, le texte de l'app.
//  CLIENT   kundenListe(quellen) → [{ kunde, baustellen: [name] }] | null (pas lu) ; reglerFuerKunde(katalog, regler, kunde) → Gruppe | null
//           kundeUebernehmen(gruppe, wert, opt) → { ok, text, belege[], quellen } ; kundeZurueck(belege, opt) → { ok, text, belege (restants) }
//             Une Frist « für alle Baustellen von … » = la même Frist posée sur chaque Baustelle connue du client. Une nouvelle n'est pas comprise : dit.
//             Clé fix:frist_kunde_1222 AN : une seule Frist, au nom du client ; une nouvelle Baustelle est comprise.
//  VERLAUF  reglerVerlauf({ quellen, katalog, hoechstens? }) → [{ am, wer (profil), id, name, vorherText, nachherText, wirkung: { satz } | null, beleg | null, zurueckWarum }]
//             le plus récent d'abord. wirkung : la part mesurée avant et après (jamais « grâce à ») ; pas encore mesurable : null.
//             wirkung.versprechen : la promesse face au résultat ; wirkung.korrektur { id, wert, text, warum } : seulement après quatre semaines pleines.
//             Pas lus par l'app : Träger et limites du Netz (elles n'y figurent pas).
//  BUTS     zieleListe({ stand, quellen }) → Ziel[] ; wegeZumZiel(zielId, { katalog, quellen, stand, porten? }) → Promise<Wege>
//
//  Regler = {
//    id            "soll.gesamt" · "soll.glied.<2-5|7>" · "soll.bedingung.<key>" · "soll.profil.<profil>.<ziel>" · "frist.<art>.<element>[@projekt:<name>|@profil:<p>|@kunde:<k>]" ·
//                  "vertretung.<profil>" · "traeger.<profil>" · "verteilung.<katalogId>" · "selbst.global" · "selbst.bereich.<b>" ·
//                  "autonomie.<katalogId>" · "ablauf.<id>" · "schwelle.<katalogId>" · "netz.<feld>"
//    art           une clé de ARTEN ; gruppe : une clé de GRUPPEN (les quatre choix du concept V2 §10.6)
//    name, satz    allemand simple : le nom, et une phrase « à quoi ça sert »
//    form          "zahl" | "wahl" | "stufe" | "personen" (plusieurs ids) | "profile" (plusieurs) | "spanne" ({ min, max })
//    heute         { wert, text, herkunft: { key, text }, seit: ISO | null } ; pas lu : wert null + nichtGelesen: "<source>"
//    empfohlen     { wert, text, warum } | null   (null : pas de conseil honnête ; jamais un conseil inventé)
//    grenzen       { min, max, schritt, einheit, einheitText, optionen: [{ wert, text, gesperrt? }] | null }
//    darf          { ja, warum }                  warum : pourquoi ce compte ne règle pas ("" si oui)
//    grundNoetig   true : une raison (3 à 300 signes) est demandée ; grundVorschlag : la phrase déjà remplie
//    zurueck       { moeglich, text }             ce que fait « Rückgängig »
//    wirktAuf      [ort…]                         où ce réglage agit ; orte : [ort…] où il s'affiche
//    auskunft      [phrase…]                      l'origine, sa date ; un maillon : aussi l'atteignable et le délai habituel de la mesure
//    erreichbar    { wert, text } | null          maillons seulement ; regeln : [{ id, ok, text }] quand le Zwilling propose un nouvel objectif
//    reichweite    [{ id, text }] | absent        une Frist d'une Baustelle dont le client est lu : les trois portées à choisir
//    rang          nombre (petit = d'abord dans reglerFuer)
//    fest          { satz } | absent              visible, jamais réglé ici (Lohn, Lexoffice)
//  }
//  Wirkung = {
//    berechenbar   false → satz "Wirkung nicht berechenbar", `grund` dit pourquoi, AUCUN chiffre
//    satz, saetze[]                               des phrases prêtes à afficher
//    faelle        { vorher: { anzahl, spaet }, nachher: { anzahl, spaet }, tage: 28, quelle } | null    rejeu sur les faits réels
//    stunden       { vorher, nachher, differenz, einheit: "h", art: "gemessen" | "geschaetzt", quelle } | null    + = mieux
//    andere        [{ ort, text, art: "gemessen" | "angenommen" | "gerechnet", stunden: nombre | null }]          effets croisés
//    gilt          la phrase « il ne s'est rien passé, … vaut toujours »
//    gerechnetAm   ISO
//  }
//  Ziel = { id: "ziel.g3", ort, satz ("Mehr Schichten rechtzeitig bestätigt"), abstandStunden, nichtGelesen? }
//  Wege = { ziel, wege: [{ regler, wert, wirkung, stunden | null }] (les heures d'abord, puis ce qui ne se calcule pas),
//           beste: { schritte: [{ reglerId, wert }], stunden | null, satz } | null }
// ============================================================
export const REGLER_VERTRAG = 1;

/** Les quatre choix du concept V2 §10.6. */
export const GRUPPEN = Object.freeze({
  ziele: "Ziele",
  leute: "Wer macht es, wer springt ein",
  regeln: "Regeln und Fristen",
  kontrolle: "Wie selbstständig der Zwilling arbeitet",
});

/** Les sortes de réglages → leur groupe. */
export const ARTEN = Object.freeze({
  soll: "ziele", profilziel: "ziele", frist: "regeln", vertretung: "leute", traeger: "leute", verteilung: "leute",
  selbst: "kontrolle", autonomie: "kontrolle", ablauf: "kontrolle", schwelle: "kontrolle", netz: "regeln",
});

/** D'où vient la valeur en vigueur (concept §4, « chaque Soll affiche son origine »). */
export const HERKUNFT_TEXT = Object.freeze({
  leitung: "Von der Leitung festgelegt",
  vertrag: "Aus dem Vertrag",
  fristen: "Aus bekannten Fristen",
  gesamt: "Aus dem Gesamtziel abgeleitet",
  historie: "Bester gehaltener Wert",
  start: "Startwert",
  standard: "Standard der App",
  bereich: "Wie im ganzen Bereich",
  ueberall: "Wie überall",
  regel: "Nach dem Hauptprofil",
  zwilling: "Vom Zwilling angepasst",
});

/** Les niveaux, dits par leur sens (jamais « Stufe 3 » seul). */
export const STUFEN_TEXT = Object.freeze({
  0: "Aus",
  1: "Er informiert dich",
  2: "Er schlägt vor",
  3: "Er fragt dich und macht es nach deinem Ja",
  4: "Er macht es, du kannst widersprechen",
  5: "Er macht es und passt auch seine Schwellen an",
});

export const TEXT = Object.freeze({
  nichtBerechenbar: "Wirkung nicht berechenbar",
  nichtGelesen: "nicht gelesen",
  nichtGespeichert: "Nicht gespeichert. Bitte noch einmal versuchen.",
  gespeichert: "Übernommen. Es steht im Verlauf.",
  zurueck: "Rückgängig gemacht. Auch das steht im Verlauf.",
  grundFehlt: "Bitte einen Grund angeben (3 bis 300 Zeichen).",
  geaendert: "Der Wert hat sich seitdem geändert. Bitte neu ansehen.",
  lohn: "Lohn stellst du im Lohnbereich ein, nicht hier.",
  lexoffice: "An Lexoffice sendet immer ein Mensch.",
});

const FORMEN = ["zahl", "wahl", "stufe", "personen", "profile", "spanne"];
/** Le contrôleur : [] = conforme (chaque fenêtre peut vérifier sa donnée d'essai). */
export function reglerPruefen(r) {
  if (!r || typeof r !== "object") return ["kein Regler"];
  const wo = r.id || "?", f = [];
  if (typeof r.id !== "string" || !r.id) f.push(`${wo}: id fehlt`);
  if (!ARTEN[r.art]) f.push(`${wo}: art unbekannt`);
  else if (r.gruppe !== ARTEN[r.art]) f.push(`${wo}: gruppe passt nicht`);
  for (const k of ["name", "satz"]) if (!r[k] || typeof r[k] !== "string") f.push(`${wo}: ${k} fehlt`);
  if (!FORMEN.includes(r.form)) f.push(`${wo}: form unbekannt`);
  if (!r.heute || typeof r.heute !== "object") f.push(`${wo}: heute fehlt`);
  else {
    if (!r.heute.text) f.push(`${wo}: heute ohne Text`);
    if (!r.heute.nichtGelesen && !(r.heute.herkunft && r.heute.herkunft.text)) f.push(`${wo}: heute ohne Herkunft`);
  }
  if (r.empfohlen && !(r.empfohlen.text && r.empfohlen.warum)) f.push(`${wo}: Empfehlung ohne Grund`);
  if (!r.grenzen) f.push(`${wo}: grenzen fehlen`);
  if (!r.darf || typeof r.darf.ja !== "boolean" || (!r.darf.ja && !r.darf.warum)) f.push(`${wo}: darf ohne Grund`);
  if (!r.zurueck || typeof r.zurueck.moeglich !== "boolean") f.push(`${wo}: zurueck fehlt`);
  if (!Array.isArray(r.wirktAuf) || !Array.isArray(r.orte)) f.push(`${wo}: orte fehlen`);
  if (r.fest && r.darf && r.darf.ja) f.push(`${wo}: fest und trotzdem erlaubt`);
  return f;
}
