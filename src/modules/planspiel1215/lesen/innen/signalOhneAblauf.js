// ============================================================
//  FENÊTRE P · 19.12.2026 — LES 5 SIGNAUX SANS ABLAUF ont leur intérieur (ordre du Chef : « tous les Signale, chaque élément
//  ouvre un intérieur »). Ce sont les types du catalogue V2 qui portent `ohneAblauf` (src/modules/signale1216/signalPlan.js) :
//  bg_anzeige_frist, push_fehlt, kv_spiegel_fehler, dauerauftrag, nachricht. Jusqu'ici aucun ne s'ouvrait dans le Planspiel.
//  Clé EXISTANTE des intérieurs de signaux : planspiel:innen_signale_1218 (AUS = rien ne s'ouvre, à l'octet ; l'hôte la lit).
//  Un lecteur par type (lesenInnenBgAnzeigeFrist, …), re-exportés par ./signale.js (le module que l'hôte charge pour « signale »).
//  Ce que l'intérieur montre, et RIEN d'autre (rien n'est inventé) :
//   · la définition du catalogue : à qui il va, canal, quand, délai, les paliers de relance, POURQUOI il n'a pas d'Ablauf ;
//   · ses Glocken DÉJÀ lues par l'intérieur des Signale (même lecture `meldungen`, mêmes champs, jamais titel/text/details),
//     dans la KW (option `kw`, contrat ./_kw.js) — c'est la sortie de lesenInnenSignale, resserrée sur ce type.
//  Gardes (./_innen.js) : droits de l'écran (darfInnen) ; noms par namenRegel ; aucun montant ; aucune paie (aucun de ces 5 types
//  n'en est). En plus :
//   · bg_anzeige_frist (un accident du travail) : AUCUN lien vers une personne, jamais un nom — le nombre seulement ;
//   · kv_spiegel_fehler (technique, Admin) : hors du profil « master », aucune Glocke, seulement la définition ;
//   · nachricht : le nombre et l'état seulement, jamais l'expéditeur ni le texte.
//  Pur : ni React, ni réseau, ni horloge.
// ============================================================
import { SIGNALE as PLAN, paliersVon, signaleV2An, signalAktiv } from "../../../signale1216/signalPlan.js";
import { NICHT_GELESEN, txt, liste, istObj } from "./_innen.js";
import { lesenInnenSignale } from "./signale.js";

export const DOMAENE = "signale";
/** Les types du catalogue sans Ablauf (lus du catalogue, pas recopiés). */
export const OHNE_ABLAUF = Object.freeze(PLAN.filter((s) => txt(s.ohneAblauf)).map((s) => s.typ));

const WER = Object.freeze({
  traeger: "wer den Schritt trägt", vertretung: "die Vertretung", jedes: "jedes Konto, für sich",
  chefin: "Geschäftsführung", master: "Administrator", verwaltung: "Verwaltung",
});
const wer = (s, p) => (p === "traeger" && txt(s.traegerGrund) ? txt(s.traegerGrund) : WER[p] || p);
const KANAL = Object.freeze({ sofort: "sofort (Glocke und Push)", digest: "einmal am Tag gesammelt", still: "still (nur in der App)" });
const fristText = (f) => (!f ? "keine Frist" : f.std != null ? `${f.std} Std.` : f.wt != null ? `${f.wt} Werktage` : NICHT_GELESEN);
const OHNE_PERSON = new Set(["bg_anzeige_frist"]);   // accident du travail : jamais relié à une personne
const NUR_EMPFAENGER = new Set(["kv_spiegel_fehler", "v2_pilot_anhalten"]);   // + RELECTURE-VAGUE6 (V6-1) : l'arrêt du pilote est la décision de la GF   // technique : seuls les destinataires du catalogue (signalPlan `an`) voient ses Glocken

/** La définition du catalogue d'un type (à qui, canal, quand, délai, paliers, pourquoi sans Ablauf). */
export function signalDefinition(typ) {
  const s = PLAN.find((x) => x.typ === typ) || null;
  if (!s) return null;
  const p = paliersVon(s);
  return {
    code: s.typ, titel: txt(s.name) || s.typ,
    an: liste(s.an).map((x) => wer(s, x)),
    kanal: KANAL[s.kanal] || txt(s.kanal) || NICHT_GELESEN,
    wann: txt(s.wann) || NICHT_GELESEN,
    frist: fristText(s.frist),
    stufen: p ? p.stufen.map((x) => ({ nach: `${x.nach} ${p.einheit}`, an: wer(s, x.an) })) : [],
    ohneAblauf: txt(s.ohneAblauf),
  };
}

/** Resserre la sortie de lesenInnenSignale sur un type sans Ablauf, avec ses gardes. */
/** V6-1 : vrai si le type est porté par une clé (`schalter`) et que cette clé, ou la clé des signaux V2, n'est pas « an ». */
export function schalterAus(typ, karte) {
  const s = PLAN.find((x) => x.typ === typ);
  if (!s || !txt(s.schalter)) return false;
  const k = istObj(karte) ? karte : null;
  return !(k && signaleV2An(k) && signalAktiv(s, k));
}
const NUR_TEXT = Object.freeze({ v2_pilot_anhalten: "Nur die Geschäftsführung sieht diese Meldungen." });

export function aufTypFokussieren(voll, typ, { profil = null, karte = undefined } = {}) {
  const d = signalDefinition(typ);
  if (!istObj(voll) || !d) return voll;
  if (voll.verweigert === true) return voll;
  const typId = `signaltyp:${typ}`;
  const nurAdmin = NUR_EMPFAENGER.has(typ) && !liste((PLAN.find((x) => x.typ === typ) || {}).an).includes(txt(profil));
  // V6-1 : un type porté par SA clé (`schalter`, signalPlan) n'existe pas tant qu'elle n'est pas « an » : la définition seule, aucune Glocke.
  const typAus = schalterAus(typ, karte);
  const eintrag = liste(voll.signale).find((x) => x && x.code === typ) || null;
  const meldungen = nurAdmin || typAus ? [] : liste(eintrag && eintrag.objekte);
  const behalten = new Set([typId, ...meldungen]);
  const objekte = liste(voll.objekte).filter((o) => o && behalten.has(o.id));
  let links = liste(voll.links).filter((l) => l && behalten.has(l.von));
  if (OHNE_PERSON.has(typ)) links = links.filter((l) => !/^mitarbeiter:/.test(txt(l.nach)));
  const personen = new Set(links.map((l) => txt(l.nach)).filter((n) => /^mitarbeiter:/.test(n)));
  const aus = {
    domaene: DOMAENE, titel: d.titel, stand: voll.stand,
    signal: { ...d, hinweis: typAus ? "Dieses Signal ist aus: keine Meldungen." : nurAdmin ? (NUR_TEXT[typ] || "Nur der Administrator sieht diese Meldungen.") : OHNE_PERSON.has(typ) ? "Nur die Anzahl: nie, wen der Unfall betrifft." : null },
    objekte, links,
    ablaeufe: [],
    signale: [{ code: typ, titel: d.titel, anzahl: nurAdmin || typAus ? NICHT_GELESEN : eintrag ? eintrag.anzahl : NICHT_GELESEN, objekte: [...meldungen].sort() }],
    gesten: [],
    nichtGelesen: liste(voll.nichtGelesen),
  };
  if (istObj(voll.namen)) {
    const n = Object.fromEntries(Object.entries(voll.namen).filter(([k]) => personen.has(k)));
    if (Object.keys(n).length) aus.namen = n;
  }
  if (voll.woche !== undefined) aus.woche = voll.woche;   // la KW (contrat ./_kw.js)
  return aus;
}

/** L'intérieur d'un type sans Ablauf (`typ` ∈ OHNE_ABLAUF) ; un autre type → null. */
export function lesenInnenSignalOhneAblauf(typ, quellen = {}, opts = {}) {
  if (!OHNE_ABLAUF.includes(typ)) return null;
  return aufTypFokussieren(lesenInnenSignale(quellen, opts), typ, { ...opts, karte: istObj(quellen) ? quellen.karte : undefined });
}

/** Un lecteur par type (ce que la table de l'hôte appelle pour « sig.<typ> »). */
export const lesenInnenBgAnzeigeFrist = (quellen = {}, opts = {}) => lesenInnenSignalOhneAblauf("bg_anzeige_frist", quellen, opts);
export const lesenInnenPushFehlt = (quellen = {}, opts = {}) => lesenInnenSignalOhneAblauf("push_fehlt", quellen, opts);
export const lesenInnenKvSpiegelFehler = (quellen = {}, opts = {}) => lesenInnenSignalOhneAblauf("kv_spiegel_fehler", quellen, opts);
export const lesenInnenDauerauftrag = (quellen = {}, opts = {}) => lesenInnenSignalOhneAblauf("dauerauftrag", quellen, opts);
export const lesenInnenNachricht = (quellen = {}, opts = {}) => lesenInnenSignalOhneAblauf("nachricht", quellen, opts);
// RELECTURE-VAGUE6 (V6-1, compte 2) : les 6 types sans Ablauf que la pose n ajoute au catalogue, chacun sous SA clé (schalterAus).
export const lesenInnenStammdatenUnvollstaendig = (quellen = {}, opts = {}) => lesenInnenSignalOhneAblauf("stammdaten_unvollstaendig", quellen, opts);
export const lesenInnenQuelleVeraltet = (quellen = {}, opts = {}) => lesenInnenSignalOhneAblauf("quelle_veraltet", quellen, opts);
export const lesenInnenV2PilotAnhalten = (quellen = {}, opts = {}) => lesenInnenSignalOhneAblauf("v2_pilot_anhalten", quellen, opts);
export const lesenInnenV2FreigabeNeuPruefen = (quellen = {}, opts = {}) => lesenInnenSignalOhneAblauf("v2_freigabe_neu_pruefen", quellen, opts);
export const lesenInnenRessourceZurueck = (quellen = {}, opts = {}) => lesenInnenSignalOhneAblauf("ressource_zurueck", quellen, opts);
export const lesenInnenLektionRevision = (quellen = {}, opts = {}) => lesenInnenSignalOhneAblauf("lektion_revision", quellen, opts);
// Les mêmes, sous le nom que ./signale.js exporte (le module que l'hôte charge pour « signale ») : hors du motif /^lesenInnen/, pour
// que le lecteur PAR DÉFAUT du domaine (host/innen.js : la première clé lesenInnen*) reste lesenInnenSignale.
export const signalInnenBgAnzeigeFrist = lesenInnenBgAnzeigeFrist;
export const signalInnenPushFehlt = lesenInnenPushFehlt;
export const signalInnenKvSpiegelFehler = lesenInnenKvSpiegelFehler;
export const signalInnenDauerauftrag = lesenInnenDauerauftrag;
export const signalInnenNachricht = lesenInnenNachricht;
export const signalInnenStammdatenUnvollstaendig = lesenInnenStammdatenUnvollstaendig;
export const signalInnenQuelleVeraltet = lesenInnenQuelleVeraltet;
export const signalInnenV2PilotAnhalten = lesenInnenV2PilotAnhalten;
export const signalInnenV2FreigabeNeuPruefen = lesenInnenV2FreigabeNeuPruefen;
export const signalInnenRessourceZurueck = lesenInnenRessourceZurueck;
export const signalInnenLektionRevision = lesenInnenLektionRevision;
/** Le lecteur de chaque type, pour la table de l'hôte : sig.<typ> → { domaene: "signale", leser }. */
export const LESER_JE_TYP = Object.freeze({
  bg_anzeige_frist: "signalInnenBgAnzeigeFrist", push_fehlt: "signalInnenPushFehlt", kv_spiegel_fehler: "signalInnenKvSpiegelFehler",
  dauerauftrag: "signalInnenDauerauftrag", nachricht: "signalInnenNachricht",
  stammdaten_unvollstaendig: "signalInnenStammdatenUnvollstaendig", quelle_veraltet: "signalInnenQuelleVeraltet",
  v2_pilot_anhalten: "signalInnenV2PilotAnhalten", v2_freigabe_neu_pruefen: "signalInnenV2FreigabeNeuPruefen",
  ressource_zurueck: "signalInnenRessourceZurueck", lektion_revision: "signalInnenLektionRevision",
});
