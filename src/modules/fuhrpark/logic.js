// ============================================================
//  Logic Fuhrpark — fonctions PURES (testées).
//  P3 « fahrzeuge embryonnaire » : liste, Zuordnung historisée,
//  TÜV-Ampel, Verbrauch programmable (fiche > Einstellung > Standard).
//  P5 (profil Fuhrpark SÉPARÉ de Kraftstoff, Wortlaut 17.07/18.07) :
//  TÜV & Wartung (rappels J-60/J-30), Ereignisse (Panne/Unfall/
//  Wartung/TÜV), Kfz-Kosten (Steuer/Versicherung/Leasing/Reparatur →
//  remontent Statistiker/Verwaltung) et « Fahrten je Fahrzeug »
//  reconstituées depuis l'Einsatzplanung + les Anfragen Kraftstoff
//  genehmigt (filtre Tag/Woche/Monat).
// ============================================================
import { clean, euroTausend } from "../../lib/format.js";
import { berlinTag, berlinTageDiff } from "../../lib/dates.js"; import { warnTage } from "../../lib/warnFristen1225.js"; import { inTagenWort } from "./tageWort.js"; import { kalenderDatumFehler } from "./plausibel.js"; import { fz02An } from "./fz02Schalter.js";   // FZ-02 (09-K4)
// Réutilisation PURE du module kraftstoff (aucun cycle : kraftstoff/logic
// n'importe que format.js). Une Fahrt provient d'une Anfrage genehmigt.
import { periodenKey, periodenLabel, istGenehmigt, kmDerAnfrage, betragDerAnfrage, anfrageZeitpunkt } from "../kraftstoff/logic.js";
export { periodenKey, periodenLabel };

// ---------- Statuts (miroir de l'enum fahrzeug_status P3) ----------
export const FAHRZEUG_STATUS = ["verfuegbar", "unterwegs", "werkstatt", "stillgelegt"];

/** Chip de statut : couleur (classes .kf-chip.*) + libellé DE (clé tt). */
export function statusInfo(status) {
  switch (status) {
    case "unterwegs":   return { farbe: "blau",   label: "unterwegs" };
    case "werkstatt":   return { farbe: "orange", label: "Werkstatt" };
    case "stillgelegt": return { farbe: "grau",   label: "stillgelegt" };
    case "verfuegbar":
    default:            return { farbe: "gruen",  label: "verfügbar" };
  }
}

// ---------- TÜV-Ampel (badge couleur selon échéance) ----------
//  Même logique d'alerte que les documents (J-30 / J-7, PLAN-V2 §4.3) :
//  vert > 30 jours · orange ≤ 30 · rouge ≤ 7 ou dépassé. null sans date.
// ============================================================
//  BUGS-947 S137-7 — UNE DATE NUE SE LIT EN HEURE LOCALE.
//
//  `new Date("2026-09-10")` est minuit UTC ; `setHours(0,0,0,0)` qui suit
//  travaille en heure LOCALE. Sur une machine a l OUEST d UTC, minuit UTC du
//  10 est encore le 9 au soir : le jour reculait d un cran, et la TÜV-Ampel
//  passait au rouge — ou se taisait — vingt-quatre heures a cote. La maison
//  vise Berlin, donc a l EST d UTC : le defaut ne mord pas en production, mais
//  il mord sur un banc en UTC, un portable en voyage, et toute machine en
//  heure negative. Une date sans heure est un JOUR : on la lit comme un jour.
//
//  `tuevMeldungStufen` plus bas faisait deja ainsi (`+ "T23:59:59"`) : les
//  trois lecteurs de ce fichier parlent desormais la meme langue.
// ============================================================
// ------------------------------------------------------------
//  BUGS-947 · 16.10.2026 — « EN HEURE LOCALE » N EST PAS UNE REGLE.
//
//  La premiere version de ce lecteur (S137-7) lisait le JOUR d une date comme
//  un jour, ce qui etait le defaut a reparer — mais elle le lisait en heure
//  LOCALE, c est-a-dire a l horloge du poste. C est le piege central de cette
//  campagne : un correctif qui n est juste QUE parce que la machine est a
//  Berlin n est pas un correctif. Mesure, sous TZ=America/Los_Angeles : un TUV
//  echu de la veille se lisait « dringend » au lieu de « abgelaufen », et six
//  clauses de la maison tombaient — dont celle qui exige que `tuevInfo` et
//  l echelier des relances ne disent PAS deux verites.
//
//  Le jour est donc celui de BERLIN, nomme (`berlinTag`, `berlinTageDiff` de
//  `lib/dates.js`, qui passent par `Intl` avec timeZone: "Europe/Berlin").
//  L ecart se compte entre deux JOURS de Berlin, en UTC, ou aucun jour ne dure
//  23 ni 25 heures : seule la DATE est en jeu. Etalon n°252 : l entreprise
//  decide, pas le navigateur — et une interdiction legale de rouler ne change
//  pas selon le fuseau de celui qui regarde l ecran.
// ------------------------------------------------------------
/** L ecart en JOURS DE BERLIN entre `now` et `wert`. `null` si illisible. */
export function tageBisBerlin(wert, now) {   // M40-T6AB (04.12) lot T6a-bis : exporté, lu par tuevGlocke.js sous les seuils réglés (le MÊME jour) (hier : interne)
  const a = berlinTag(now);
  const b = berlinTag(wert);
  if (!a || !b) return null;
  return berlinTageDiff(a, b);
}

export function tuevInfo(tuevBis, now = new Date()) {
  if (!tuevBis) return null;
  const tage = tageBisBerlin(tuevBis, now);
  if (tage == null) return null;
  if (tage < 0)   return { stufe: "abgelaufen", farbe: "rot",    tage };
  const [, bald, dringend] = warnTage("tuev");   // REP.5 : 30 et 7, ou la Frist réglée (REGLER-100 n° 1)
  if (tage <= dringend) return { stufe: "dringend",   farbe: "rot",    tage };
  if (tage <= bald) return { stufe: "bald",       farbe: "orange", tage };
  return { stufe: "ok", farbe: "gruen", tage };
}

// ---------- Sperre bei abgelaufenem TÜV (289) ----------
//  Wortlaut : « le système bloque-t-il l'utilisation d'un Fahrzeug dont le TÜV
//  est expiré ? ». Un TÜV dépassé = interdiction légale de rouler → on BLOQUE
//  l'affectation (Zuordnung). Retour : message de blocage (tt) ou null si OK.
//
//  05.09.2026 — CETTE PHRASE DISAIT AUSSI « et on AVERTIT à la sélection dans
//  la Kraftstoff-Anfrage ». Proprietaire a tranché l'inverse (décision n°11) : la
//  demande de carburant est REFUSÉE, pas avertie. La règle neuve est plus bas
//  (`tuevAnfrageSperre`) ; la serrure ci-dessous, elle, ne bouge pas d'un
//  caractère — le banc n°331 l'épingle mot pour mot et elle est traduite ×6.
export function fahrzeugNutzungssperre(fahrzeug, now = new Date()) {
  const t = tuevInfo(fahrzeug && fahrzeug.tuevBis, now);
  if (t && t.stufe === "abgelaufen")
    return "TÜV abgelaufen — Fahrzeug darf nicht genutzt/zugeordnet werden (erst neuen TÜV eintragen)";
  return null;
}

// ---------- Q27 — LE TÜV EXPIRÉ SE DIT AUSSI LÀ OÙ PERSONNE NE CONDUIT ----------
//  Décision de Proprietaire, 02.09.2026 : « un signal visible, jamais un refus ».
//
//  Mesuré à l'écran le 22.08 (différentiel A → B sur P-TEST70-FZ, TÜV ramené du
//  11.09.26 au 01.08.26) : les `<select>` de Kfz-Kosten, Versicherung et
//  Ereignisse rendaient le véhicule expiré EXACTEMENT comme un véhicule sain.
//  La réserve d'alors disait, à raison, « y choisir un véhicule ne met personne
//  au volant » — et c'est pourquoi on ne BLOQUE pas ici : `fahrzeugNutzungs-
//  sperre` reste seule à refuser, sur les surfaces qui mettent quelqu'un au
//  volant (Zuordnung, Kraftstoff-Anfrage). Mais qui pose un coût, une assurance
//  ou un sinistre gagne à savoir que le véhicule ne peut pas rouler.
//
//  Ce label est tout ce que Q27 ajoute : le nom du véhicule, suivi de sa marque
//  quand le TÜV est dépassé. Rien n'est refusé, rien n'est caché.
export const TUEV_ABGELAUFEN_MARKE = "TÜV abgelaufen";

export function fahrzeugAuswahlLabel(fahrzeug, now = new Date()) {
  if (!fahrzeug) return "—";
  const kennz = fahrzeug.kennzeichen || "—";
  const basis = fahrzeug.name ? `${kennz} · ${fahrzeug.name}` : kennz;
  const t = tuevInfo(fahrzeug.tuevBis, now);
  return t && t.stufe === "abgelaufen" ? `${basis} — ⚠ ${TUEV_ABGELAUFEN_MARKE}` : basis;
}

// ---------- S44 (05.09.2026) — LE REFUS DE L'ÜBERNAHME DIT SA DATE ----------
//  Scénario S44, « Der abgelaufene TÜV sagt nein bis an die Tanksäule »,
//  cellule « Fuhrpark (QR) » : « L'Übernahme self-service refuse AVEC LA DATE
//  — TÜV abgelaufen seit 31.08.2026 » ; signature d'échec nommée par le
//  scénario : « le refus s'affiche sans sa date ».
//
//  ÉTAT MESURÉ : le flux QR (`?fz=<id>` → `FahrzeugProtokollSheet`, celui que
//  le salarié ouvre en scannant le pare-brise à 05:50) ouvrait le protocole
//  ENTIER sur un véhicule au TÜV dépassé — kilométrage, réservoir, état, deux
//  clauses, signature au doigt — et ne refusait qu'au bout, dans
//  `protokollAnlegen`, avec un motif qui ne nommait pas la date.
//
//  Deux torts d'un seul geste, et le n°331 n'avait corrigé le premier que sur
//  L'AUTRE surface (la liste « Übergabe/Rückgabe je Fahrzeug » du Fuhrpark) :
//  ① le sheet ne disait rien à l'entrée, alors qu'il dit déjà le Führerschein
//  (n°332) ; ② aucun refus ne portait sa date, alors que le permis porte la
//  sienne depuis le n°332 (`fuehrerscheinSperrText`). Un homme sur un parking
//  a besoin de savoir DEPUIS QUAND, sinon il croit à une panne de l'app.
//
//  `fahrzeugNutzungssperre` n'est PAS touché : c'est la serrure — elle refuse,
//  elle est traduite en six langues, la Zuordnung et le dépôt s'y assoient.
//  Ceci est ce que l'ÉCRAN montre à l'entrée, en pièces séparées : le mot
//  passe par `tt()`, la date reste une date.
//  Les deux mots sont choisis parmi CEUX QUI EXISTENT DÉJÀ en six langues
//  partout où c'est possible : « Übernahme nicht möglich » est le mot que le
//  n°332 dit déjà pour le permis, à trois lignes de là — un homme qui lit les
//  deux refus doit lire la même langue. Seul « TÜV abgelaufen seit » est neuf
//  (rendu dans i18n_manquant).
export const TUEV_SEIT_WORT = "TÜV abgelaufen seit";
export const TUEV_SPERR_HINWEIS = "Übernahme nicht möglich";

/** « 2026-08-31 » → « 31.08.2026 ». Pur : ni locale, ni fuseau, ni `Date` —
 *  une date d'échéance ne doit pas glisser d'un jour en changeant de machine. */
export function tuevDatumLabel(tuevBis) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(tuevBis || ""));
  return m ? `${m[3]}.${m[2]}.${m[1]}` : String(tuevBis || "");
}

/** null si le véhicule peut être PRIS ; sinon les pièces du refus, séparées :
 *  `wort` et `hinweis` sont des clés `tt()`, `datum` est la date telle qu'on
 *  la lit. Jamais figée : elle vient de la fiche, jugée à `now`. */
export function tuevSperrGrund(fahrzeug, now = new Date()) {
  const t = tuevInfo(fahrzeug && fahrzeug.tuevBis, now);
  if (!t || t.stufe !== "abgelaufen") return null;
  return { wort: TUEV_SEIT_WORT, datum: tuevDatumLabel(fahrzeug.tuevBis),
    hinweis: TUEV_SPERR_HINWEIS, tage: t.tage };
}

// ---------- DÉCISION n°11 DE PROPRIETAIRE (05.09.2026) — LE CARBURANT NE SE
//            DEMANDE PAS POUR UNE VOITURE QUI N'A PAS LE DROIT DE ROULER ----
//  ENTSCHEIDUNGEN-26, ligne 11 : « Kraftstoff-Anfrage sur véhicule sans TÜV
//  (S44/S50) → REFUSER la demande à la porte, avec motif. ≠ reco — Q27
//  (“signaler sans refuser”) reste vraie pour les surfaces comptables, mais
//  une Anfrage de carburant sur un véhicule sans TÜV est rejetée. »
//
//  CE QUI ÉTAIT ÉCRIT ICI, ET QUI NE TIENT PLUS. L'en-tête de
//  `fahrzeugNutzungssperre` disait, depuis le 289 : « on BLOQUE l'affectation
//  (Zuordnung) et ON AVERTIT à la sélection dans la Kraftstoff-Anfrage ». Le
//  rendu S44 du 05.09 (44.fix.json, `offen` ①) a posé la question à Proprietaire
//  avec les deux textes en regard — le cahier veut un refus, la doctrine
//  écrite un avertissement — et il a tranché POUR LE REFUS. La ligne du 289
//  est corrigée juste au-dessus ; ce bloc est la règle neuve.
//
//  ELLE VIT ICI, PAS DANS `kraftstoff/logic.js`, pour deux raisons : (a) c'est
//  une règle du VÉHICULE (son droit de rouler), au même rang que la serrure et
//  que le refus de l'Übernahme, et un homme doit lire le même mot aux trois
//  portes ; (b) `fuhrpark/logic.js` importe déjà `kraftstoff/logic.js` (l.15) —
//  l'inverse fabriquerait un cycle d'imports, et un `export const` en TDZ.
//
//  Q27 N'EST PAS DÉFAITE : `fahrzeugAuswahlLabel` (Kfz-Kosten, Versicherung,
//  Ereignisse) continue de MARQUER sans refuser. Ce qui refuse, c'est la
//  surface qui met quelqu'un au volant — et payer un plein, c'est rouler.
export const TUEV_ANFRAGE_HINWEIS = "Kraftstoff-Anfrage nicht möglich";

/** null si le véhicule peut porter une demande de carburant ; sinon les
 *  pièces du refus, séparées (même contrat que `tuevSperrGrund` : les mots
 *  sont des clés `tt()`, la date reste une date, le Kennzeichen une donnée). */
export function tuevAnfrageSperre(fahrzeug, now = new Date()) {
  const sp = tuevSperrGrund(fahrzeug, now);
  if (!sp) return null;
  return { kennzeichen: clean(fahrzeug && fahrzeug.kennzeichen) || null,
    wort: sp.wort, datum: sp.datum, hinweis: TUEV_ANFRAGE_HINWEIS, tage: sp.tage };
}

/** La ligne du refus, composée : « P-FZ-HAN-JS-207 · TÜV abgelaufen seit
 *  31.08.2026 — Kraftstoff-Anfrage nicht möglich ».
 *  `uebersetzen` = `tt` (injecté, comme `fahrzeugKaskadeText`) : SANS lui on
 *  rend l'allemand — c'est ce que la PORTE lève, et l'écran qui l'attrape le
 *  passe par `tt()` comme tous les refus du magasin. AVEC lui, les deux mots
 *  fixes sont traduits et la date, elle, ne se traduit jamais : elle se cite
 *  (même règle que le banc `agenten-axe-r12-a8` ⑥ pour le permis). */
export function tuevAnfrageSperrText(sperre, uebersetzen) {
  if (!sperre) return null;
  const t = typeof uebersetzen === "function" ? uebersetzen : (s) => s;
  return (sperre.kennzeichen ? sperre.kennzeichen + " · " : "")
    + t(sperre.wort) + " " + sperre.datum + " — " + t(sperre.hinweis);
}

/** n°418 (K-0263, mesuré en production le 29.08) — un véhicule WERKSTATT se
 *  laissait assigner sans un mot. Décision de Proprietaire (02.09) : l'assignation
 *  passe (on prépare un véhicule qui sort de réparation), mais la carte le
 *  DIT et le journal le note. Ce n'est pas une Sperre : rien n'est refusé. */
export function fahrzeugWarnung(fahrzeug) {
  const st = fahrzeug && fahrzeug.status;
  if (st === "werkstatt") return "Fahrzeug in der Werkstatt — Zuordnung möglich, Zustand vor Fahrtantritt prüfen";
  if (st === "stillgelegt") return "Fahrzeug stillgelegt — Zuordnung nur zur Vorbereitung der Wiederinbetriebnahme";
  return null;
}



// ---------- Verbrauch (cahier §1 / §2.3 : Auto ET Bus einstellbar) ----------
//  Priorité IDENTIQUE au serveur (fahrzeuge.verbrauch_l_100km sinon
//  app_config kraftstoff_verbrauch_<typ>_l100) : fiche véhicule >
//  Einstellung du panneau > Standard serveur (Auto 8 / Bus 12).
export const VERBRAUCH_STANDARD = { auto: 8, bus: 12 };

export function effektiverVerbrauch(fahrzeug, einstellungen = {}) {
  const typ = (fahrzeug && fahrzeug.typ) === "bus" ? "bus" : "auto";
  const eigen = fahrzeug && +fahrzeug.verbrauch;
  if (eigen > 0) return { wert: eigen, quelle: "fahrzeug", typ };
  const cfg = +(typ === "bus" ? einstellungen.verbrauchBus : einstellungen.verbrauchAuto);
  if (cfg > 0) return { wert: cfg, quelle: "einstellung", typ };
  return { wert: VERBRAUCH_STANDARD[typ], quelle: "standard", typ };
}

/** Valeurs du panneau Einstellungen : null (= Standard) ou nombre > 0. */
export function einstellungenFehler({ verbrauchAuto, verbrauchBus } = {}) {
  for (const v of [verbrauchAuto, verbrauchBus])
    if (v != null && !(+v > 0)) return "Verbrauch muss größer 0 sein";
  return null;
}

// ---------- AUD-D10-302 (04.11.2026) — plausibilité avant d'écrire ----------
//  Mesuré à l'audit : 75 l/100 km et une panne à 38 050 € acceptés avec un
//  « ✓ Gespeichert » — c'était « 7,5 » et « 380,50 » qu'un champ numérique
//  avait lus de travers. La saisie n'est PAS refusée (un engin de chantier ou
//  un moteur neuf existent) : au-delà de ces seuils, l'écran demande une
//  confirmation explicite qui RÉPÈTE le chiffre lu.
//  Seuils : un bus de neuf places consomme ~12 l/100 km (VERBRAUCH_STANDARD) ;
//  30 en est plus du double. 5 000 € est le prix d'un moteur d'occasion.
export const VERBRAUCH_PLAUSIBEL_MAX = 30;
export const KOSTEN_PLAUSIBEL_MAX = 5000;
const plausibelZahl = (n) => new Intl.NumberFormat("de-DE", { maximumFractionDigits: 2 }).format(n);
/** Rend la question à poser (texte allemand) ou "" si la valeur est plausible. */
export function verbrauchPlausibelFrage(v) {
  const n = v == null || v === "" ? NaN : +v;
  if (!(n > VERBRAUCH_PLAUSIBEL_MAX)) return "";
  return `${plausibelZahl(n)} l/100 km ist ungewöhnlich hoch (mehr als ${VERBRAUCH_PLAUSIBEL_MAX}). Wirklich so speichern? Gemeint war vielleicht ${plausibelZahl(n / 10)} l/100 km.`;
}
export function kostenPlausibelFrage(v) {
  const n = v == null || v === "" ? NaN : +v;
  if (!(n > KOSTEN_PLAUSIBEL_MAX)) return "";
  return `${euroTausend(n)} ist ein ungewöhnlich hoher Betrag (mehr als ${euroTausend(KOSTEN_PLAUSIBEL_MAX)}). Wirklich so speichern?`;   // n°91 : l'euro passe par la maison (euroTausend)
}

// ---------- AUD-D10-303 (04.11.2026) — « nicht gesendet » ----------
//  Mesuré : l'Übernahme signée s'affichait (« ZULETZT EINGETRAGEN: 12500 KM ·
//  ÜBERNAHME ») alors qu'aucun PATCH state:fuhrpark n'était parti — l'écriture
//  attendait dans la file de l'appareil, et l'écran ne le disait pas.
//  `eintraege` est ce que `ausstehendeSchreibungen()` rend ; `vorher` l'instantané
//  `{clef: ts}` pris avant le geste. Rend vrai si CE geste attend encore l'envoi
//  (entrée nouvelle ou horodatage bougé), quel qu'en soit le motif (netz inclus).
export const NICHT_GESENDET_PROTOKOLL = "Nicht gesendet — das Protokoll liegt nur auf diesem Gerät und wird automatisch nachgesendet, sobald die Verbindung steht.";
export function fuhrparkStempel(eintraege, key) {
  const e = (eintraege || []).find((x) => x && x.key === key);
  return e ? e.ts || "?" : null;
}
export function fuhrparkNichtGesendet(eintraege, key, vorher = null) {
  const e = (eintraege || []).find((x) => x && x.key === key);
  if (!e) return false;
  return vorher == null || (e.ts || "?") !== vorher;
}

// ---------- Validation du formulaire véhicule ----------
export const kennzeichenNorm = (s) => clean(s).toUpperCase();

/** null = valide, sinon clé du message d'erreur (tt).
 *  `vorhandene` sert au contrôle d'unicité du Kennzeichen (hors soi-même). */
export function fahrzeugFehler(f, vorhandene = []) {
  const x = f || {};
  const kz = kennzeichenNorm(x.kennzeichen);
  if (!kz) return "Kennzeichen ist Pflicht";
  if (x.typ !== "auto" && x.typ !== "bus") return "Fahrzeugtyp wählen";
  if (x.verbrauch != null && String(x.verbrauch) !== "" && !(+x.verbrauch > 0))
    return "Verbrauch muss größer 0 sein";
  if (x.status != null && !FAHRZEUG_STATUS.includes(x.status)) return "Unbekannter Status"; if (fz02An()) { const tdf = kalenderDatumFehler(x.tuevBis, "TÜV-Datum"); if (tdf) return tdf; }   // FZ-02 (09-K4) : un 30 février n'existe pas
  const ohneLeer = (k) => kennzeichenNorm(k).replace(/\s+/g, ""); const eigen = x.id && vorhandene.find((v) => v && v.id === x.id); const kzNeu = !eigen || kennzeichenNorm(eigen.kennzeichen) !== kz; if (vorhandene.some((v) => v && v.id !== x.id && (kennzeichenNorm(v.kennzeichen) === kz || (kzNeu && ohneLeer(v.kennzeichen) === ohneLeer(kz)))))   // REV-FUHRPARK 18 (P099-05) : « gg-js123 » = « GG-JS 123 » (l'espace ne distingue rien, le trait d'union si) ; une plaque INCHANGÉE n'est pas re-jugée — deux fiches anciennes restent éditables
    return "Kennzeichen bereits vergeben";
  return null;
}

// ---------- Zuordnung véhicule ↔ MA, HISTORISÉE ----------
//  Miroir exact du trigger serveur fahrzeug_zuordnung_sync : tout
//  changement clôt la période ouverte (bis=jetzt) et en ouvre une
//  nouvelle si un MA est nommé. Pure : retourne le nouveau tableau.
export function zuordnungenAktualisiert(zuordnungen, neu, jetztIso) {
  const { fahrzeugId, mitarbeiterId, mitarbeiterName } = neu || {};
  // n°417 (K-0263, mesuré en production le 29.08) : la fermeture d'une période
  // ouverte n'était qu'un `bis` posé sur l'entrée existante — l'Historie
  // affichait, après un retrait, STRICTEMENT le même « qui · quand » qu'avant.
  // Le geste qui ferme (retrait, ou nouvelle assignation) laisse désormais sa
  // marque : beendetVon / beendetAm, lus par herkunftText.
  const beendet = { beendetVon: (neu && neu.zugeordnetVon) || "", beendetAm: jetztIso };
  const zu = (zuordnungen || []).map((z) =>
    z.fahrzeugId === fahrzeugId && !z.bis ? { ...z, bis: jetztIso, ...beendet } : z);
  // Comme zuordnungMitPeriode : on repart du rec fourni au lieu de le
  // reconstruire, sinon zugeordnetVon / zugeordnetAm sont perdus et la
  // Zuordnung n'a plus d'auteur (Wortlaut : nom + date sur toute Zuordnung).
  if (mitarbeiterId)
    zu.push({ ...(neu || {}), mitarbeiterName: mitarbeiterName || null,
      von: jetztIso, bis: null });
  return zu;
}

/** Historique d'un véhicule — période ouverte d'abord, puis plus récentes. */
export function historieVon(zuordnungen, fahrzeugId) {
  return (zuordnungen || [])
    .filter((z) => z.fahrzeugId === fahrzeugId)
    .sort((a, b) => (!a.bis === !b.bis ? String(b.von || "").localeCompare(String(a.von || "")) : a.bis ? 1 : -1));
}

// ---------- Zuordnung par PÉRIODE PRÉCISE (Wortlaut §126) ----------
//  « le zuordnung des voiture doit etre fait ds une perode precise parceque les
//    conducteurs de voitures changent rapidement » : chaque affectation porte un
//  Gültigkeitszeitraum (von→bis) ; l'historique permet de savoir QUI conduisait
//  QUEL véhicule à QUELLE date — utilisé par « Fahrten je Fahrzeug » et la conso.
const dtag = (x) => (x ? (/^\d{4}-\d{2}-\d{2}$/.test(String(x)) ? String(x) : (berlinTag(x) || String(x).slice(0, 10))) : null);   // MOD-FUHRPARK 4 (11.11.2026) : le JOUR DE BERLIN — `slice` lisait le jour UTC : une Zuordnung posée à 00:30 (23:30Z la veille) prenait déjà les Fahrten de la veille

/** R33 · DÉCISION DU 27.10 (Koordinator, par délégation du Inhaber) —
 *  PLUSIEURS VOITURES COURANTES POUR UN HOMME : SEULEMENT AVEC MOTIF, PARTOUT.
 *  Rend le véhicule COURANT, autre que `fahrzeugId`, que `mitarbeiterId`
 *  tient déjà (miroir `fahrzeug.mitarbeiterId`, ou période ouverte), sinon
 *  null. `S` = { fahrzeuge, zuordnungen }. */
export function fahrzeugAndersBesetzt(S, fahrzeugId, mitarbeiterId) {
  if (!mitarbeiterId) return null;
  const fz = (S && S.fahrzeuge) || [];
  const direkt = fz.find((x) => x && x.id !== fahrzeugId && x.mitarbeiterId === mitarbeiterId);
  if (direkt) return direkt;
  const offen = ((S && S.zuordnungen) || []).find((z) => z && z.fahrzeugId !== fahrzeugId
    && z.mitarbeiterId === mitarbeiterId && !z.bis);
  return offen ? (fz.find((x) => x && x.id === offen.fahrzeugId) || { id: offen.fahrzeugId, kennzeichen: offen.fahrzeugId }) : null;
}

/** Combien de véhicules courants l'homme tient (miroir), `fahrzeugId` compris. */
export function fahrzeugeVon(S, mitarbeiterId) {
  if (!mitarbeiterId) return 0;
  return ((S && S.fahrzeuge) || []).filter((x) => x && x.mitarbeiterId === mitarbeiterId).length;
}

/** Le refus nomme QUI et QUELLE plaque ; il finit par « Grund angeben » :
 *  l'écran pose alors la question du motif (`periodeGrundKlaeren`). */
export function zweitesFahrzeugText(wer, fahrzeug) {
  const k = (fahrzeug && (fahrzeug.kennzeichen || fahrzeug.id)) || "?";
  return `${wer || "Mitarbeiter"} fährt bereits ${k} — dort zuerst freigeben oder Grund angeben`;
}

/** Affectation (période) couvrant `dateIso` pour un véhicule (la plus récemment
 *  ouverte en cas de chevauchement au jour de bascule). von ≤ jour ≤ bis (bis
 *  null = ouverte). @returns la zuordnung ou null. */
export function mitarbeiterFuerFahrzeugAm(zuordnungen, fahrzeugId, dateIso) {
  const d = dtag(dateIso);
  if (!fahrzeugId || !d) return null;
  const cands = (zuordnungen || []).filter((z) =>
    z.fahrzeugId === fahrzeugId && dtag(z.von) && dtag(z.von) <= d && (!z.bis || d <= dtag(z.bis)));
  if (!cands.length) return null;
  cands.sort((a, b) => String(b.von || "").localeCompare(String(a.von || "")));
  return cands[0];
}

/** A4 23.12 — « Zuordnen » depuis le plan écrit une période BORNÉE : le conducteur permanent ne bouge pas (n°330), et
 *  trois écrans disaient « niemand zugeordnet » ou « frei » d'une voiture attribuée ce jour-là. La période en cours qui
 *  nomme quelqu'un d'autre que le permanent, ou `null` : un fait à côté du permanent, jamais à sa place. */
export function befristetZugeordnet(zuordnungen, fahrzeug, heuteIso) {
  if (!fahrzeug) return null;
  const z = mitarbeiterFuerFahrzeugAm(zuordnungen, fahrzeug.id, heuteIso);
  return z && z.bis && z.mitarbeiterId && z.beendetGrund !== "Mitarbeiter entfernt" && z.mitarbeiterId !== fahrzeug.mitarbeiterId
    ? { maId: z.mitarbeiterId, name: z.mitarbeiterName || "", bis: dtag(z.bis) } : null;
}

/** DÉFAUT n°330 — la carte disait « personne » ET « depuis le 22.08 ».
 *  `mitarbeiterFuerFahrzeugAm` rend N'IMPORTE QUELLE période couvrant le jour,
 *  y compris une période BORNÉE (von→bis) qui, par construction, ne rend
 *  personne conducteur courant. La carte lisait le NOM dans `f.mitarbeiterId`
 *  et la DATE dans cette période-là : deux autorités, une seule ligne, et un
 *  véhicule libre affiché « depuis » une date. Le nom et la date viennent
 *  désormais de la MÊME période — celle du conducteur courant, ou rien.
 *  @returns la zuordnung du conducteur courant couvrant `dateIso`, sinon null. */
export function laufendePeriodeDesFahrers(zuordnungen, fahrzeug, dateIso) {
  const maId = fahrzeug && fahrzeug.mitarbeiterId;
  if (!maId) return null;
  const z = mitarbeiterFuerFahrzeugAm(zuordnungen, fahrzeug.id, dateIso);
  return z && z.mitarbeiterId === maId ? z : null;
}

/** Véhicule affecté à un Mitarbeiter à une date donnée (selon les périodes
 *  historisées). @returns fahrzeugId ou null. Base du tracé date-exact. */
export function fahrzeugFuerMitarbeiterAm(zuordnungen, mitarbeiterId, dateIso) {
  const d = dtag(dateIso);
  if (!mitarbeiterId || !d) return null;
  const cands = (zuordnungen || []).filter((z) =>
    z.mitarbeiterId === mitarbeiterId && dtag(z.von) && dtag(z.von) <= d && (!z.bis || d <= dtag(z.bis)));
  if (!cands.length) return null;
  cands.sort((a, b) => String(b.von || "").localeCompare(String(a.von || "")));
  return cands[0].fahrzeugId;
}

/** Deux périodes se recouvrent-elles au JOUR près ? (bis vide = ouverte). */
function periodenUeberlappen(z, von, bis) {
  const a1 = dtag(z && z.von), a2 = dtag(z && z.bis);
  const b1 = dtag(von), b2 = dtag(bis);
  if (!a1 || !b1) return false;
  return (!b2 || a1 <= b2) && (!a2 || b1 <= a2);
}

/** Validation d'une saisie de période (formulaire « Neue Periode »).
 *
 *  02.09.2026, agents — « Deux Zuordnungen concurrentes sur le même véhicule le
 *  même jour, sans refus ni motif » : la fonction ne recevait même pas le tableau
 *  des zuordnungen, le chevauchement lui était structurellement invisible. Le
 *  DOSSIER R12 §IV pose pourtant la règle mot pour mot — « deux Zuordnungen
 *  simultanees sur le meme vehicule (UNE gagne avec motif pour l autre) » : le
 *  créneau déjà pris se refuse, et ne cède qu'à un MOTIF explicite (`grund`),
 *  qui est alors porté par la période fermée (voir `zuordnungMitPeriode`).
 *  Symétrique du même défaut : le même Mitarbeiter portait deux périodes
 *  OUVERTES sur deux véhicules, et les Fahrten étaient imputées à la mauvaise
 *  plaque. `id` exclut la période qu'on est en train d'éditer. */
export function zuordnungPeriodeFehler({ mitarbeiterId, von, bis, fahrzeugId, id, grund, zuordnungen } = {}) {
  if (!mitarbeiterId) return "Mitarbeiter wählen";
  if (!von) return "Von-Datum ist Pflicht";
  if (bis && dtag(bis) < dtag(von)) return "Bis muss nach Von liegen";
  if (grund || !Array.isArray(zuordnungen)) return null;
  if (fahrzeugId) {
    // `(bis || z.bis)` : une période OUVERTE qui succède à une période OUVERTE
    // est la RELÈVE nominale du §126 — le chemin ouvert la clôt proprement à
    // `von` (« les conducteurs changent rapidement »). Ce n'est pas un
    // chevauchement ; on ne refuse que ce que l'écriture ne résout pas seule.
    const belegt = zuordnungen.find((z) => z && z.id !== id && z.fahrzeugId === fahrzeugId
      && z.mitarbeiterId && z.mitarbeiterId !== mitarbeiterId && (bis || z.bis)
      && periodenUeberlappen(z, von, bis));
    if (belegt) return `Fahrzeug ist in diesem Zeitraum bereits vergeben (${belegt.mitarbeiterName || belegt.mitarbeiterId}) — Grund angeben`;
  }
  if (!bis) {
    // R33 — UNE PERIODE QU'ON ROUVRE (edition, `id` connu) ne ferme rien :
    // contrairement a la saisie neuve (`zuordnungMitPeriode` clot l'ouverte),
    // `periodeBearbeiten` ne touche qu'elle. Vider « Bis » derriere une autre
    // periode ouverte du meme vehicule posait donc DEUX conducteurs courants.
    const nochOffen = id && fahrzeugId && zuordnungen.find((z) => z && z.id !== id
      && z.fahrzeugId === fahrzeugId && !z.bis && z.mitarbeiterId);
    if (nochOffen) return `Fahrzeug hat bereits eine offene Periode (${nochOffen.mitarbeiterName || nochOffen.mitarbeiterId}) — diese zuerst beenden`;
    const anderes = zuordnungen.find((z) => z && z.id !== id && z.mitarbeiterId === mitarbeiterId
      && !z.bis && z.fahrzeugId && z.fahrzeugId !== fahrzeugId);
    if (anderes) return "Mitarbeiter hat bereits ein anderes Fahrzeug offen — Grund angeben";
    // ============================================================
    //  BUGS-947 S137-8 — UNE RELEVE NE REMONTE PAS LE TEMPS.
    //
    //  Le controle de chevauchement ci-dessus exige `(bis || z.bis)` : pour
    //  DEUX periodes OUVERTES il ne tourne donc jamais, parce qu une periode
    //  ouverte qui succede a une periode ouverte est la releve nominale du
    //  §126. Mais c est vrai dans un seul sens. Quand la nouvelle commence
    //  AVANT l ancienne — B au 01.09 derriere un A ouvert au 10.09 —
    //  `zuordnungMitPeriode` ferme A a son propre `von` (il refuse une duree
    //  negative) : A devient 10.09→10.09, et B, ouverte depuis le 01.09, la
    //  recouvre. Deux conducteurs portent le meme vehicule le 10.09, et les
    //  Fahrten de ce jour s imputent a la mauvaise plaque.
    //
    //  La releve ne vaut donc que vers l AVANT. Comme le reste de cette porte,
    //  elle cede a un MOTIF explicite (`grund`, teste plus haut) : l homme qui
    //  sait ce qu il fait corrige l historique, l ecran distrait ne le fait pas.
    // ============================================================
    const spaeter = fahrzeugId && zuordnungen.find((z) => z && z.id !== id
      && z.fahrzeugId === fahrzeugId && !z.bis
      && z.mitarbeiterId && z.mitarbeiterId !== mitarbeiterId
      && dtag(z.von) && dtag(z.von) > dtag(von));
    if (spaeter) return `Fahrzeug ist seit dem ${dtag(spaeter.von)} offen vergeben (${spaeter.mitarbeiterName || spaeter.mitarbeiterId})`
      + " — eine Übernahme kann nicht davor beginnen; Grund angeben";
  }
  return null;
}

/** Ajout d'une période EXPLICITE (von→bis) à l'historique. Deux cas :
 *   · bis vide  → nouvelle période OUVERTE = conducteur courant : clôt la période
 *                 ouverte existante du véhicule à `von`, ouvre la nouvelle ;
 *   · bis fixé  → période BORNÉE = ajout/correction dans l'historique, sans
 *                 toucher la période courante (permet d'enregistrer un passé/futur).
 *  Pure : retourne le nouveau tableau. */
export function zuordnungMitPeriode(zuordnungen, neu) {
  const { fahrzeugId, mitarbeiterId, mitarbeiterName, von, bis } = neu || {};
  let zu = (zuordnungen || []).slice();
  // AUDIT 24.07 (scénario Fuhrpark) : cette fonction reconstruisait l'objet
  // champ par champ et JETAIT donc tout le reste — dont zugeordnetVon /
  // zugeordnetAm. La Zuordnung sur période perdait son auteur, alors que le
  // Wortlaut l'exige sur TOUTE Zuordnung. On repart du rec fourni.
  const basis = { ...(neu || {}), mitarbeiterName: mitarbeiterName || null };
  // 02.09.2026, agents — « n°417 n'est réparé que sur UN des deux chemins de
  // fermeture ». `zuordnungenAktualisiert` nomme celui qui ferme (beendetVon /
  // beendetAm, lus par herkunftText) ; cette porte-ci — celle du §126, la
  // « période précise », justement celle que le Wortlaut réclame — fermait
  // muette, et l'Historie retombait mot pour mot dans le récit de n°417.
  // Second volet du même geste — « Une période fermée AVANT d'avoir commencé » :
  // `bis: von` ne comparait jamais le `von` de la NOUVELLE période à celui de
  // l'ancienne, et écrivait des périodes à durée négative (« du 10.09 au
  // 01.09 »). On ne ferme donc jamais avant le début.
  const schliesst = (z, ende) => ({
    ...z,
    bis: !z.von || String(ende) >= String(z.von) ? ende : z.von,
    beendetVon: (neu && neu.zugeordnetVon) || "",
    beendetAm: (neu && neu.zugeordnetAm) || ende,
    ...(neu && neu.grund ? { beendetGrund: String(neu.grund) } : {}),
  });
  if (!bis) {
    zu = zu.map((z) => z.fahrzeugId === fahrzeugId && !z.bis ? schliesst(z, von) : z);
    if (mitarbeiterId) zu.push({ ...basis, bis: null });
  } else if (mitarbeiterId) {
    // DOSSIER R12 §IV — « deux Zuordnungen simultanees sur le meme vehicule
    // (UNE gagne avec motif pour l autre) ». 02.09.2026, agents : une période
    // BORNÉE était empilée sans regarder qui occupait le créneau, et le perdant
    // restait comptable d'un véhicule qu'il ne conduisait plus. La nouvelle
    // gagne ; celle qu'elle recouvre est fermée à son `von` et porte le motif.
    zu = zu.map((z) => (z.fahrzeugId === fahrzeugId && z.id !== (neu && neu.id)
      && z.mitarbeiterId && z.mitarbeiterId !== mitarbeiterId
      && periodenUeberlappen(z, von, bis)) ? schliesst(z, von) : z);
    zu.push({ ...basis, bis });
  }
  return zu;
}

/** Édition des bornes d'une période (von et/ou bis) — édition facile de
 *  l'historique (Wortlaut §126 : « éditable facilement »). Pure. */
export function periodeBearbeiten(zuordnungen, id, { von, bis } = {}) {
  return (zuordnungen || []).map((z) => z.id === id
    ? { ...z, ...(von !== undefined ? { von } : {}), ...(bis !== undefined ? { bis: bis || null } : {}) }
    : z);
}

/** Suppression d'une période de l'historique. Pure. */
export function periodeLoeschen(zuordnungen, id) {
  return (zuordnungen || []).filter((z) => z.id !== id);
}

// ---------- Tri & liste pour l'Anfrage (Stepper ④ / Leitstand) ----------
/** stillgelegt en queue, sinon Kennzeichen en ordre naturel (numeric :
 *  « GG-JS 88 » avant « GG-JS 214 », comme l'attend un humain). */
export function fahrzeugeSortiert(fahrzeuge) {
  return [...(fahrzeuge || [])].sort((a, b) => {
    const sa = a.status === "stillgelegt", sb = b.status === "stillgelegt";
    if (sa !== sb) return sa ? 1 : -1;
    return kennzeichenNorm(a.kennzeichen)
      .localeCompare(kennzeichenNorm(b.kennzeichen), "de", { numeric: true });
  });
}

/** Ce que consomment le Stepper MA (④) et le Leitstand : véhicules non
 *  stillgelegt, Verbrauch DÉJÀ résolu (fiche > Einstellung > Standard) —
 *  le Bus programmable arrive ainsi tel quel dans le calcul du Vorschlag. */
export function listeFuerAnfrage(fahrzeuge, einstellungen = {}) {
  return fahrzeugeSortiert((fahrzeuge || []).filter((f) => f && f.status !== "stillgelegt"))
    .map((f) => {
      const v = effektiverVerbrauch(f, einstellungen);
      return {
        id: f.id, kennzeichen: f.kennzeichen, name: f.name || null,
        typ: f.typ || "auto", status: f.status || "verfuegbar",
        mitarbeiterId: f.mitarbeiterId || null,
        verbrauch: v.wert, verbrauchQuelle: v.quelle,
        // 09.08 (test final) : la date de TÜV VOYAGE avec le véhicule.
        // Sans elle, l'avertissement « ⛔ TÜV » de l'étape ④ — écrit, traduit,
        // et annoncé par le commentaire de fahrzeugNutzungssperre ci-dessus
        // (« on avertit à la sélection dans la Kraftstoff-Anfrage ») — ne
        // pouvait JAMAIS s'afficher : `f.tuevBis` arrivait toujours vide.
        // Mesuré en production : DA-ERB 550, expiré depuis février, proposé
        // sans un mot alors que sa fiche Fuhrpark porte l'interdiction.
        tuevBis: f.tuevBis || null,
      };
    });
}

// ============================================================
//  P5 — 1) TÜV & WARTUNG : rappels J-60 / J-30 (Wortlaut : « rappels
//  J-60/J-30 »). Fenêtre PLUS LARGE que la TÜV-Ampel de la fiche
//  (tuevInfo, J-30/J-7) — c'est le radar d'anticipation du Fuhrpark :
//  vert > 60 j · orange ≤ 60 (bald) · rot ≤ 30 (dringend) ou dépassé.
// ============================================================
export const WARTUNG_WARNUNG = { bald: 60, dringend: 30 };

export function tuevWartungInfo(tuevBis, now = new Date()) {
  if (!tuevBis) return null;
  // BUGS-947 S137-7 : le jour se lit a BERLIN, nomme (voir `tageBisBerlin`).
  const tage = tageBisBerlin(tuevBis, now);
  if (tage == null) return null;
  if (tage < 0) return { stufe: "abgelaufen", farbe: "rot", tage };
  const [bald, dringend] = warnTage("tuev");   // = WARTUNG_WARNUNG (60 et 30), ou la Frist réglée
  if (tage <= dringend) return { stufe: "dringend", farbe: "rot", tage };
  if (tage <= bald) return { stufe: "bald", farbe: "orange", tage };
  return { stufe: "ok", farbe: "gruen", tage };
}

/** Véhicules dont le TÜV est proche (≤ 60 j) ou dépassé — plus urgent
 *  d'abord ; stillgelegt en queue. Pour le radar « TÜV & Wartung ». */
export function wartungFaellig(fahrzeuge, now = new Date()) {
  return (fahrzeuge || [])
    .map((f) => ({ fahrzeug: f, tuev: tuevWartungInfo(f && f.tuevBis, now) }))
    .filter((x) => x.tuev && x.tuev.stufe !== "ok")
    .sort((a, b) => {
      const sa = a.fahrzeug.status === "stillgelegt", sb = b.fahrzeug.status === "stillgelegt";
      if (sa !== sb) return sa ? 1 : -1;
      return a.tuev.tage - b.tuev.tage;
    });
}

// ============================================================
//  P5 — 2) EREIGNISSE (Wortlaut : « pannes / Unfall / Wartung : type,
//  date, description, coût, pièce jointe »). Fonctions pures ; le
//  fichier joint (dateiId) est géré par le repository/écran.
// ============================================================
export const EREIGNIS_TYPEN = ["panne", "unfall", "wartung", "tuev", "sonstiges"];

export function ereignisTypLabel(t) {
  switch (t) {
    case "panne":   return "Panne";
    case "unfall":  return "Unfall";
    case "wartung": return "Wartung";
    case "tuev":    return "TÜV / HU";
    case "bussgeld": return "Bußgeld";   // T07 : n'existe que derrière fuhrpark:bussgeld_abzug (bussgeld.js)
    case "sonstiges":
    default:        return "Sonstiges";
  }
}

/** Chip couleur (classes .kf-chip.*) + icône d'un type d'Ereignis. */
export function ereignisTypInfo(t) {
  switch (t) {
    case "unfall":  return { farbe: "rot",    ic: "💥" };
    case "panne":   return { farbe: "orange", ic: "🛠" };
    case "wartung": return { farbe: "blau",   ic: "🔧" };
    case "tuev":    return { farbe: "blau",   ic: "📋" };
    case "bussgeld": return { farbe: "orange", ic: "🚨" };   // T07
    case "sonstiges":
    default:        return { farbe: "grau",   ic: "📝" };
  }
}

/** DÉFAUT n°329 — un entretien daté du 15.10 était rangé EN TÊTE d'une boîte
 *  intitulée « LETZTE WARTUNGEN », c'est-à-dire de ce qui est FAIT. La date
 *  était écrite, affichée, et servait même au tri : personne ne la comparait
 *  à aujourd'hui. Dix lignes plus haut, sur le MÊME écran, `tuevWartungInfo`
 *  sait pourtant le faire. Même convention de jour que la TÜV-Ampel.
 *  @returns {kuenftig, tage} ou null si pas de date lisible. */
export function ereignisZeitlage(datum, now = new Date()) {
  if (!datum) return null;
  // BUGS-947 S137-7 : le jour se lit a BERLIN, nomme (voir `tageBisBerlin`).
  const tage = tageBisBerlin(datum, now);
  if (tage == null) return null;
  return { kuenftig: tage > 0, tage };
}

export function ereignisFehler(e, { bussgeld = false } = {}) {   // T07 : `bussgeld` = l'interrupteur fuhrpark:bussgeld_abzug, lu par l'appelant (AUS : le type reste refusé)
  const x = e || {};
  if (!x.fahrzeugId) return "Fahrzeug wählen";
  if (!EREIGNIS_TYPEN.includes(x.typ) && !(bussgeld && x.typ === "bussgeld")) return "Ereignistyp wählen";
  const datumFehler = !x.datum ? "Datum ist Pflicht" : ereignisDatumFehler(x.datum); if (datumFehler) return datumFehler;   // REP.4
  if (!clean(x.beschreibung)) return "Beschreibung ist Pflicht";
  if (x.kosten != null && String(x.kosten) !== "" && !(+x.kosten >= 0)) return "Kosten dürfen nicht negativ sein";
  return null;
}

/** Ereignisse (d'un véhicule ou tous), enrichis (kennzeichen) et triés
 *  du plus récent au plus ancien. */
export function ereignisseAngereichert(ereignisse, fahrzeuge, fahrzeugId = null) {
  const fzById = new Map((fahrzeuge || []).map((f) => [f.id, f]));
  return (ereignisse || [])
    .filter((e) => !fahrzeugId || e.fahrzeugId === fahrzeugId)
    .map((e) => {
      const f = fzById.get(e.fahrzeugId);
      return { ...e, kennzeichen: f ? f.kennzeichen : e.fahrzeugId, fahrzeugName: f ? (f.name || null) : null };
    })
    .sort((a, b) => String(b.datum || "").localeCompare(String(a.datum || "")));
}

export function ereignisseKosten(ereignisse) {
  return (ereignisse || []).reduce((s, e) => s + (+e.kosten || 0), 0);
}

// ============================================================
//  P5 — 3) KFZ-KOSTEN (Wortlaut : « kfz_steuer / versicherung /
//  leasing / reparatur → remontent Statistiker/Verwaltung »).
//  Ledger PROPRE au Fuhrpark ; le Statistiker (P7) agrège cette
//  source EN PLUS des Kosten de la Verwaltung.
// ============================================================
export const KFZ_KOSTEN_ART = ["kfz_steuer", "versicherung", "leasing", "reparatur", "sonstiges"];

export function kfzKostenArtLabel(a) {
  switch (a) {
    case "kfz_steuer":   return "Kfz-Steuer";
    case "versicherung": return "Versicherung";
    case "leasing":      return "Leasing";
    case "reparatur":    return "Reparatur";
    case "sonstiges":
    default:             return "Sonstiges";
  }
}

export function kfzKostenFehler(k) {
  const x = k || {};
  if (!KFZ_KOSTEN_ART.includes(x.art)) return "Kostenart wählen";
  if (x.betrag == null || String(x.betrag) === "" || isNaN(+x.betrag)) return "Betrag ist Pflicht";
  if (fz02An() ? !(+x.betrag > 0) : +x.betrag < 0) return +x.betrag < 0 ? "Betrag darf nicht negativ sein" : "Betrag muss größer 0 sein";   // FZ-02 (09-K4) : 0 € n'est pas une Kostenposition (AUS : comme avant)
  return null;
}

export function kfzKostenSumme(positionen) {
  return (positionen || []).reduce((s, x) => s + (+x.betrag || 0), 0);
}

export function kfzKostenNachArt(positionen) {
  const m = {};
  for (const p of positionen || []) m[p.art] = (m[p.art] || 0) + (+p.betrag || 0);
  return m;
}

export function kfzKostenNachFahrzeug(positionen) {
  const m = {};
  for (const p of positionen || []) { const k = p.fahrzeugId || "—"; m[k] = (m[k] || 0) + (+p.betrag || 0); }
  return m;
}

/** Kfz-Kosten enrichies (kennzeichen), plus récentes d'abord. */
export function kfzKostenAngereichert(positionen, fahrzeuge) {
  const fzById = new Map((fahrzeuge || []).map((f) => [f.id, f]));
  return (positionen || [])
    .map((p) => {
      const f = fzById.get(p.fahrzeugId);
      return { ...p, kennzeichen: f ? f.kennzeichen : (p.fahrzeugId || null), fahrzeugName: f ? (f.name || null) : null };
    })
    .sort((a, b) => String(b.datum || "").localeCompare(String(a.datum || "")));
}

// ============================================================
//  P5 — 4) FAHRTEN JE FAHRZEUG (Wortlaut : « tracé reconstitué depuis
//  l'Einsatzplanung + Anfragen Kraftstoff genehmigt, filtre Tag/
//  Woche/Monat »).
//  Deux sources fusionnées, par véhicule :
//    (1) Anfragen Kraftstoff GENEHMIGT portant un fahrzeugId → le MA a
//        choisi ce véhicule ; km & Betrag réels, Start/Ziel.
//    (2) Einsatzplanung : Einsätze « mit Auto » d'un MA, rattachés au
//        véhicule qui lui est ZUGEORDNET (fahrzeuge.mitarbeiterId).
//  Une Anfrage sur une Schicht masque la ligne plan de même schichtId
//  (pas de doublon). Filtre Tag/Woche/Monat sur la date de la Fahrt.
// ============================================================
/** einsaetze : [{ id (=schichtId), name, datumIso, baustelle, uhrzeit, auto }]
 *  anfragen  : liste du Leitstand (les non-genehmigt sont ignorées ici). */
export function fahrtenJeFahrzeug({ fahrzeuge, mitarbeiter, einsaetze, anfragen, zuordnungen = null, periode = "woche", ankerIso } = {}) {
  const key = ankerIso ? periodenKey(ankerIso, periode) : null;
  const passt = (iso) => key == null || periodenKey(iso, periode) === key;

  const idVonName = new Map((mitarbeiter || []).map((m) => [String(m.name || "").trim().toLowerCase(), m.id]));
  const fzVonMaId = new Map();
  for (const f of fahrzeuge || []) if (f && f.mitarbeiterId) fzVonMaId.set(f.mitarbeiterId, f.id);

  const proFz = new Map();          // fzId -> [fahrt]
  const abgedeckt = new Set();      // "fzId|schichtId" déjà couvert par une Anfrage
  const push = (fzId, fahrt) => { if (!proFz.has(fzId)) proFz.set(fzId, []); proFz.get(fzId).push(fahrt); };

  // (1) Anfragen genehmigt avec véhicule choisi
  for (const a of anfragen || []) {
    if (!a || !a.fahrzeugId || !istGenehmigt(a.status)) continue;
    const wann = anfrageZeitpunkt(a) || a.createdAt; if (!passt(wann)) continue;   // MOD-FUHRPARK 5 (11.11.2026) : le jour de la SCHICHT (R3.4 K2), plus celui du dépôt — sinon la même Fahrt comptait en octobre (Anfrage) ET en novembre (plan)
    push(a.fahrzeugId, {
      id: a.id, quelle: "anfrage", datumIso: wann,
      name: a.name || null,
      von: a.startAdresse || null,
      nach: a.zielAdresse || (a.schichtInfo && a.schichtInfo.baustelle) || null,
      km: kmDerAnfrage(a),
      betrag: betragDerAnfrage(a),
      zweck: (a.schichtInfo && a.schichtInfo.baustelle) || a.besonderheitGrund || null,
      besonderheit: !!a.besonderheit,
      schichtId: a.schichtId || null,
    });
    if (a.schichtId) abgedeckt.add(a.fahrzeugId + "|" + a.schichtId);
  }

  // (2) Einsatzplanung — Einsätze « mit Auto » du MA → véhicule zugeordnet à la
  //     DATE de la Fahrt (affectation historisée von→bis, Wortlaut §126) ; repli
  //     sur l'affectation courante (fahrzeuge.mitarbeiterId) si aucune période
  //     ne couvre la date.
  for (const e of einsaetze || []) {
    if (!e || !e.auto) continue;
    const maId = idVonName.get(String(e.name || "").trim().toLowerCase());
    if (!maId) continue;                                   // MA inconnu → pas de tracé fiable
    const fzId = fahrzeugFuerMitarbeiterAm(zuordnungen, maId, e.datumIso) || fzVonMaId.get(maId);
    if (!fzId) continue;                                   // MA sans véhicule → pas de tracé fiable
    if (!passt(e.datumIso)) continue;
    if (e.id && abgedeckt.has(fzId + "|" + e.id)) continue; // déjà une Anfrage sur cette Schicht
    push(fzId, {
      id: "plan-" + (e.id || (e.name + "-" + e.datumIso)), quelle: "plan", datumIso: e.datumIso,
      name: e.name || null, von: null, nach: e.baustelle || null,
      km: null, betrag: null, zweck: e.baustelle || null,
      besonderheit: false, schichtId: e.id || null, uhrzeit: e.uhrzeit || null,
    });
  }

  // Assemblage par véhicule (tous, même sans Fahrt) + totaux
  return (fahrzeuge || []).map((f) => {
    const fahrten = (proFz.get(f.id) || [])
      .sort((a, b) => String(a.datumIso || "").localeCompare(String(b.datumIso || "")));
    return {
      fahrzeug: f,
      fahrten,
      summe: {
        anzahl: fahrten.length,
        km: Math.round(fahrten.reduce((s, x) => s + (+x.km || 0), 0) * 10) / 10,
        betrag: Math.round(fahrten.reduce((s, x) => s + (+x.betrag || 0), 0) * 100) / 100,
      },
    };
  });
}

// ============================================================
//  Wortlaut 23.07 — (1) FÜHRERSCHEIN-DATENBANK
//  Contrôle du permis de CHAQUE Mitarbeiter avant toute remise de
//  véhicule (Zuordnung, Übergabe-Protokoll, QR-Selbstabholung).
// ============================================================
export const FS_KLASSEN = ["B", "BE", "C1", "C1E", "C", "CE"];

/** Statut du Führerschein d'un MA : fehlt | abgelaufen | laeuft_ab | gueltig. */
export function fuehrerscheinStatus(fs, now = new Date()) {
  if (!fs || !clean(fs.nummer)) return { status: "fehlt", label: "Führerschein fehlt", farbe: "rot", fahrbereit: false };
  if (fs.gueltigBis) {
    // BUGS-947 (16.10.2026) : meme regle que la TUV-Ampel juste au-dessus —
    // le jour est celui de BERLIN, nomme. Un permis perime est un fait du
    // document, pas une lecture de l horloge de celui qui regarde l ecran ;
    // sous Los Angeles, « hier » se lisait « laeuft in 0 Tagen ab », un
    // libelle qu aucune des six langues ne porte.
    {
      const tage = tageBisBerlin(fs.gueltigBis, now);
      if (tage == null) return { status: "gueltig", label: "gültig", farbe: "gruen", fahrbereit: true };
      if (tage < 0) return { status: "abgelaufen", label: "Führerschein abgelaufen", farbe: "rot", fahrbereit: false, tage };
      if (tage <= warnTage("fuehrerschein")[0]) return { status: "laeuft_ab", label: `läuft ${inTagenWort(tage)} ab`, farbe: "orange", fahrbereit: true, tage };  // REP.5 : 60, ou la Frist réglée
    }
  }
  return { status: "gueltig", label: "gültig", farbe: "gruen", fahrbereit: true };
}

// ---- DÉFAUT n°332 — « FEHLT » ET « ABGELAUFEN » NE SE VALENT PAS.
//  Les deux fermaient la porte de la Zuordnung avec LA MÊME phrase
//  (« Zuordnung gesperrt: <label> — Führerschein zuerst im Fuhrpark
//  erfassen/prüfen. »), et cette phrase n'arrivait qu'APRÈS le geste.
//  La doctrine existe déjà dans l'application, écrite et motivée dans
//  `fahrgemeinschaft/logic.js#fuehrerscheinPruefen` : un permis PÉRIMÉ est
//  un fait établi sur un document réel, un permis ABSENT est une lacune de
//  dossier. Le Fuhrpark refuse les deux (décision de Proprietaire du 07.08,
//  JOSAN-P1-033 — elle n'est PAS touchée ici) : ce qui change, c'est ce
//  qu'il DIT, et le moment où il le dit.
//  Une seule source pour toutes les portes : Zuordnung immédiate, Zuordnung
//  par période, remise des clés, assistant de planification.
//  `st` est le STATUT rendu par `fuehrerscheinStatus`, pas la fiche.
export function fuehrerscheinSperre(st) {
  if (!st || st.fahrbereit) return null;
  if (st.status === "abgelaufen")
    return { art: "abgelaufen", grund: "Führerschein abgelaufen",
      hinweis: "Fahren ist nicht erlaubt — erst den neuen Führerschein eintragen." };
  return { art: "fehlt", grund: "Kein Führerschein erfasst",
    hinweis: "In der Akte ist keiner eingetragen. Fuhrpark oder Geschäftsführung können ihn im Fuhrpark unter „Führerscheine“ eintragen, danach geht es weiter." };
} /** REV-FUHRPARK 2 (11.11.2026, P009-07) : la consigne de `sp.hinweis` est pour le FUHRPARK ; le Mitarbeiter qui signe lui-même (`selbst`) ne peut pas l'exécuter — il lit à qui s'adresser. Le refus ne change pas. */ export function fuehrerscheinSperreHinweis(sp, selbst = false) { if (!sp) return ""; if (!selbst) return sp.hinweis; return sp.art === "abgelaufen" ? "Fahren ist nicht erlaubt — melde dich beim Fuhrpark und zeige dort deinen neuen Führerschein." : "Melde dich beim Fuhrpark — dein Führerschein muss dort erst eingetragen werden."; } export const FS_PFLEGE_REFUS = "Keine Berechtigung — Führerscheine pflegt der Fuhrpark";   // REV-FUHRPARK 12 (P069-02) : la phrase du serveur

// ---------- S48 (05.09.2026) — LE REFUS DU PERMIS DIT SA DATE, LISIBLE ----------
//  Scénario S48, « Der Fahrer verliert am Mittwoch seinen Schein », cellule
//  « Fuhrpark (QR) » : le refus de l'Übernahme doit se lire « Führerschein
//  abgelaufen seit 09.09.2026 » ; signature d'échec nommée par le scénario :
//  « le refus au QR ne porte pas sa date ».
//
//  ÉTAT MESURÉ À L'ÉCRAN (voie 3, 05.09.2026) : la date était bien là — sous
//  sa forme MACHINE. Le sheet du QR rendait « Führerschein abgelaufen
//  (2026-09-09) », et la FÜHRERSCHEIN-DATENBANK rendait sa colonne « Gültig
//  bis » en ISO brut : le mesureur a posé le permis de Braun au 12.03.2029,
//  a cherché « 12.03.2029 » dans la table, ne l'a pas trouvé, et a conclu à
//  un défaut de son instrument. C'était l'écran. Une date ISO n'est pas une
//  date pour un homme sur un parking à 05:20.
//
//  Le S44 a tranché la MÊME question pour le TÜV, quatre-vingts lignes plus
//  haut dans ce fichier (`tuevDatumLabel`, `tuevSperrGrund`). Le permis reçoit
//  le même gabarit, mot pour mot : le mot passe par `tt()`, la date reste une
//  date, et les deux refus que le même homme lit sur le même écran parlent
//  enfin la même langue. `fuehrerscheinSperre` n'est PAS touché : c'est la
//  serrure — elle refuse, elle est traduite, la Zuordnung et le dépôt s'y
//  assoient. Ceci est ce que l'ÉCRAN MONTRE. Seul « Führerschein abgelaufen
//  seit » est neuf (rendu dans i18n_manquant).
export const FS_SEIT_WORT = "Führerschein abgelaufen seit";
export const FS_BIS_WORT = "Führerschein nur gültig bis";

/** « 2026-09-09 » → « 09.09.2026 ». La même fonction pure que celle du TÜV :
 *  ni locale, ni fuseau, ni `Date` — une échéance ne doit pas glisser d'un
 *  jour en changeant de machine. */
export const fuehrerscheinDatumLabel = tuevDatumLabel;

/** null quand l'homme peut prendre le volant ; sinon les pièces du refus,
 *  séparées comme celles du TÜV : `wort` et `hinweis` sont des clés `tt()`,
 *  `datum` est la date telle qu'on la lit. `datum` est VIDE quand la fiche
 *  n'en porte pas — « Kein Führerschein erfasst » n'a pas de date, et une
 *  date inventée mentirait plus qu'un blanc ; dans ce cas `wort` retombe sur
 *  le motif nu du n°332. */
export function fuehrerscheinSperrGrund(fsAkte, now = new Date()) {
  const sp = fuehrerscheinSperre(fuehrerscheinStatus(fsAkte, now));
  if (!sp) return null;
  const { wort, datum } = fuehrerscheinSperrTeile(sp, fsAkte);
  return { art: sp.art, wort, datum, grund: sp.grund, hinweis: sp.hinweis };
}

/** LES DEUX PIÈCES DU REFUS pour une serrure DÉJÀ DÉCIDÉE — le mot (clé
 *  `tt()`) et la date en clair (jamais traduite : c'est une date).
 *
 *  05.09.2026 au soir, S45 CONFIRMATION KONF2 — POURQUOI CETTE FONCTION EXISTE.
 *  La règle « `datum` ? `FS_SEIT_WORT` : `grund` » (décision de Proprietaire n°26c)
 *  était écrite DEUX FOIS : ici, pour la porte, et à la main dans l'écran
 *  (`FuhrparkBereich.jsx#fsMelden`), où elle était restée à l'ancienne forme
 *  « abgelaufen (30.06.2026) ». Le mesureur a donc lu à l'écran, mot pour mot,
 *  une phrase que la porte ne dit plus — et l'a classée « doctrine non
 *  tranchée » alors que la décision 26c la tranche. Le refus de l'écran arrive
 *  AVANT l'aller-retour : c'est LUI que l'homme lit, jamais celui du dépôt.
 *  Une règle lue en un seul endroit ne peut plus diverger au prochain
 *  correctif. `sp` vient de `fuehrerscheinSperre` (aujourd'hui) ou de
 *  `fuehrerscheinSperreFuerZeitraum` (sur la période) : les deux se composent
 *  pareil. */
export function fuehrerscheinSperrTeile(sp, fsAkte, now = new Date()) {
  const datum = sp && sp.art === "abgelaufen" && fsAkte && fsAkte.gueltigBis
    ? fuehrerscheinDatumLabel(fsAkte.gueltigBis) : "";
  // Z0 25.12 : ein Schein, der erst während der Periode endet, ist heute noch gültig ; « abgelaufen seit » + künftiges Datum war falsch
  const kommt = datum && String(fsAkte.gueltigBis).slice(0, 10) >= berlinTag(now);
  return { wort: datum ? (kommt ? FS_BIS_WORT : FS_SEIT_WORT) : ((sp && sp.grund) || ""), datum };
}

/** Le motif COMPLET en une ligne allemande : « <Nom> · Führerschein abgelaufen
 *  seit <JJ.MM.AAAA> — <où compléter> ». Prend la FICHE (ce que les quatre
 *  portes du repository ont sous la main) et rend `null` quand rien ne s'oppose.
 *
 *  DÉCISION DE PROPRIETAIRE DU 05.09.2026, n°26c-date (ENTSCHEIDUNGEN-26 §C) —
 *  « La maison partout, SAUF LA DATE EN CLAIR : `fuehrerscheinSperrText` dit
 *  “abgelaufen seit 30.06.2026” (quatre portes) ».
 *
 *  CE QUI ÉTAIT ÉCRIT ICI, ET POURQUOI ÇA NE TIENT PLUS. Ce commentaire disait
 *  « ici la date reste ISO, et c'est délibéré — ce texte est celui que le DÉPÔT
 *  lève, pas celui que l'écran compose ». C'était vrai du mécanisme et faux de
 *  l'usage : ces quatre `throw` remontent tels quels au toast (`catch (e) →
 *  toast(tt(e.message))`, FuhrparkBereich.jsx), donc l'homme LIT ce texte. Le
 *  scénario S45 le nommait déjà (« abgelaufen seit 30.06.2026 ») et le S48
 *  avait corrigé la même famille sur l'écran (`fuehrerscheinSperrGrund`) en
 *  laissant le dépôt derrière. Les deux refus que le même homme lit sur le même
 *  écran parlent enfin la même langue.
 *
 *  Le mot est `FS_SEIT_WORT`, celui de l'écran — aucune clé neuve. Sans date au
 *  dossier (« Kein Führerschein erfasst »), on retombe sur le motif nu : une
 *  date inventée mentirait plus qu'un blanc. */
export function fuehrerscheinSperrText(fsAkte, name, now = new Date()) {
  const sp = fuehrerscheinSperre(fuehrerscheinStatus(fsAkte, now));
  if (!sp) return null;
  return (clean(name) ? clean(name) + " · " : "") + fsSperrKopf(sp, fsAkte) + " — " + sp.hinweis;
}

/** « Führerschein abgelaufen seit 30.06.2026 », ou le motif nu quand la fiche
 *  ne porte pas de date. Une seule composition pour les quatre portes — et,
 *  depuis le 05.09 au soir, pour l'écran aussi, par les mêmes PIÈCES
 *  (`fuehrerscheinSperrTeile`) : lui doit traduire le mot sans traduire la
 *  date, il ne peut donc pas recevoir la phrase toute faite. */
function fsSperrKopf(sp, fsAkte) {
  const { wort, datum } = fuehrerscheinSperrTeile(sp, fsAkte);
  return datum ? `${wort} ${datum}` : wort;
}

/** n°408 (K-0263, mesuré en production le 29.08) — « Neue Periode » jugeait
 *  le permis AUJOURD'HUI et acceptait une période entièrement postérieure à
 *  son expiration. Wortlaut 170 : « pas de Zuordnung sans permis valable —
 *  l'absent refusé comme le périmé » ; A12 : « le permis jugé à la date de la
 *  SCHICHT ». Décision de Proprietaire (02.09) : valable sur TOUTE la période —
 *  au début (von) et à la fin (bis ; pour une période ouverte, von). */
export function fuehrerscheinSperrTextFuerZeitraum(fsAkte, name, von, bis) {
  const t = fuehrerscheinSperreFuerZeitraum(fsAkte, von, bis);
  if (!t) return null;
  // 05.09.2026, n°26c-date + S48 : la MÊME date en clair que les trois autres
  // portes, et les bornes de la période avec — un refus qui cite « 2026-09-10 »
  // à un homme qui a saisi « 10.09.2026 » l'oblige à traduire de tête.
  const kopf = (clean(name) ? clean(name) + " · " : "")
    + fsSperrKopf(t.sperre, fsAkte) + " — " + t.sperre.hinweis;
  return t.imZeitraum
    ? kopf + ` — innerhalb der Periode (${fuehrerscheinDatumLabel(String(von).slice(0, 10))}`
      + ` – ${fuehrerscheinDatumLabel(String(bis).slice(0, 10))})`
    : kopf;
}

/** LA MÊME DÉCISION, NUE — pour l'écran (03.09, reste de n°408).
 *
 *  Le dépôt tenait la règle et l'écran ne la tenait pas : `periodeSpeichern`
 *  appelait `fsRefus(pMa)`, qui juge le permis à l'instant du clic, jamais aux
 *  dates saisies. La règle était écrite, juste, relue par le dépôt — et rien
 *  ne l'appelait là où l'homme clique. Elle ne se recopie pas dans l'écran :
 *  elle se rend ici, et les deux portes s'y assoient.
 *
 *  Deux torts, pas un. TROP PERMISSIF : permis valable aujourd'hui, période
 *  entièrement postérieure à son expiration — l'écran laissait passer, le
 *  dépôt refusait après l'aller-retour. TROP SÉVÈRE, et c'est celui qui
 *  mordait : permis expiré aujourd'hui, période entièrement PASSÉE quand il
 *  valait — le dépôt l'accepte (historique légitime), l'écran la refusait,
 *  avec un motif parlant d'une date étrangère à la saisie.
 *
 *  @returns null si rien ne s'oppose, sinon { sperre, imZeitraum } — `imZeitraum`
 *           dit que le permis est mort PENDANT la période (borne `bis`) et non
 *           avant qu'elle commence : c'est ce qui autorise le refus à nommer la
 *           période, plutôt qu'une date que l'écran ne montre nulle part.
 */
export function fuehrerscheinSperreFuerZeitraum(fsAkte, von, bis) {
  const anfang = von ? new Date(von) : new Date();
  // Une date illisible ne fait pas tomber la porte : on retombe sur le
  // jugement d'aujourd'hui, comme avant, plutôt que de laisser passer.
  const amAnfang = fuehrerscheinSperre(fuehrerscheinStatus(fsAkte, isNaN(anfang) ? new Date() : anfang));
  if (amAnfang) return { sperre: amAnfang, imZeitraum: false };
  if (isNaN(anfang)) return null;
  const ende = bis ? new Date(bis) : null;
  if (!ende || isNaN(ende) || ende <= anfang) return null;
  const amEnde = fuehrerscheinSperre(fuehrerscheinStatus(fsAkte, ende));
  return amEnde ? { sperre: amEnde, imZeitraum: true } : null;
}



// ---- DÉFAUT n°333 — LE COMPTEUR COMPTAIT DES CLÉS, PAS DES HOMMES.
//  L'en-tête annonçait `(Object.keys(fuehrerscheine).length / mitarbeiter.length)`.
//  Mesuré le 22.08 en production : `(5/69)` au-dessus d'un tableau de 69 lignes
//  dont 68 disaient « FÜHRERSCHEIN FEHLT ». Sur les cinq clés, QUATRE ne
//  correspondaient à aucun Mitarbeiter et TROIS ne portaient aucun numéro.
//  Le fait « cette clé n'appartient à personne » est établi et lu par le
//  tableau une ligne plus bas ; le titre ne le lisait pas. Le numérateur et
//  le dénominateur doivent parler du MÊME ensemble : les hommes de la liste.
export function fuehrerscheinBestand(fuehrerscheine, mitarbeiter, now = new Date()) {
  const fs = fuehrerscheine || {};
  const liste = (mitarbeiter || []).filter(Boolean);
  const ids = new Set(liste.map((m) => m.id));
  let erfasst = 0, fahrbereit = 0, abgelaufen = 0, laeuftAb = 0;
  for (const m of liste) {
    const st = fuehrerscheinStatus(fs[m.id], now);
    if (st.status === "fehlt") continue;
    erfasst++;
    if (st.status === "abgelaufen") abgelaufen++;
    else { fahrbereit++; if (st.status === "laeuft_ab") laeuftAb++; }
  }
  // Jamais effacées en silence : une clé sans homme se DIT (invariant IDENTITY).
  const verwaisteIds = Object.keys(fs).filter((k) => !ids.has(k));
  return { gesamt: liste.length, erfasst, fehlt: liste.length - erfasst,
    fahrbereit, laeuftAb, abgelaufen, verwaist: verwaisteIds.length, verwaisteIds };
}

/** Libellé d'une option « Fahrer wählen » : le permis se lit AVANT le geste.
 *  Vert = rien à dire ; les trois autres états se nomment. `t` traduit les
 *  parties FIXES (le nom et le nombre de jours n'ont pas à l'être). */
export function fahrerOptionLabel(roh, fs, t = (s) => s) { const name = roh || t("Person ohne Namen");   // Z3 (25.12) : jamais « undefined »
  if (!fs || fs.status === "gueltig") return name;
  if (fs.status === "laeuft_ab") return "⏳ " + name + " — " + t(fs.label);
  return "⛔ " + name + " — " + t((fuehrerscheinSperre(fs) || {}).grund);
}

// ============================================================
//  Wortlaut 23.07 — (2)+(5) ÜBERGABE/RÜCKNAHME-PROTOKOLL (in-App,
//  signé sur le téléphone, remise/restitution EN ENTREPRISE) +
//  self-service par QR quand le Manager n'est pas là (modèle Material-QR).
// ============================================================
export const PROTOKOLL_ART = [["uebernahme", "Fahrzeug-Übernahme"], ["rueckgabe", "Fahrzeug-Rückgabe"]];
export const TANKSTAND = ["voll", "3/4", "1/2", "1/4", "leer"];

// « Le Kilometerstand laissé VIDE passe la porte du protocole et devient 0 »
// (02.09.2026, agents) : la garde lisait `!(+x.km >= 0)`, or `+"" === 0`, donc
// `0 >= 0`, donc AUCUN refus — et l'écran produit exactement ce bord
// (FahrzeugProtokollSheet.jsx:23 `useState("")` ; un input number vide rend "",
// pas undefined). Le protocole SIGNÉ inscrivait alors 0 km au dossier.
// Même jour, même équipe — « Le compteur peut RECULER entre deux protocoles » :
// la fonction ne relisait jamais le protocole précédent. Elle reçoit désormais
// les protocoles du dossier et exige la monotonie du compteur.
export function protokollFehler(p, protokolle) {
  const x = p || {};
  if (!x.fahrzeugId) return "Fahrzeug wählen";
  if (!clean(x.maName)) return "Mitarbeiter ist Pflicht";
  if (x.art !== "uebernahme" && x.art !== "rueckgabe") return "Art wählen (Übernahme / Rückgabe)";
  const km = typeof x.km === "string" ? x.km.trim() : x.km;
  if (km === "" || km == null || !(Number(km) >= 0)) return "Kilometerstand ist Pflicht";
  const vorheriges = letztesProtokoll(protokolle, x.fahrzeugId);
  if (vorheriges && Number(vorheriges.km) >= 0 && Number(km) < Number(vorheriges.km))
    return `Kilometerstand kann nicht zurückgehen (zuletzt ${vorheriges.km} km)`;
  if (!clean(x.zustand)) return "Zustand des Fahrzeugs ist Pflicht (zustimmen)";
  if (x.art === "uebernahme" && !x.bedingungenOk) return "Die schriftlichen Bedingungen müssen bestätigt werden";
  if (x.art === "uebernahme" && !x.schaedenUebernahme) return "Die Übernahme von Schäden/Strafen muss bestätigt werden";
  if (!x.unterschriftId) return "Unterschrift auf dem Telefon ist Pflicht";
  return null;
}

/** Dernier protocole d'un véhicule (état courant : chez qui ?).
 *
 *  05.09.2026, S11 (confirmation KONF2) — UN PV RÉVOQUÉ N'EST PLUS L'ÉTAT.
 *  Le retrait du 04.09 dit mot pour mot : « ON NE SUPPRIME RIEN … ce qui se
 *  répare, c'est l'ÉTAT : le véhicule retourne dans la main où il était ».
 *  Le dossier, lui, continuait de LIRE le PV révoqué comme le dernier :
 *   ① `protokollFehler` en tirait le plancher du compteur — un PV signé par
 *      erreur à 999 999 km, puis révoqué, verrouillait la voiture POUR
 *      TOUJOURS (« Kilometerstand kann nicht zurückgehen (zuletzt 999999 km) »)
 *      et le retrait ne réparait donc que la moitié de l'état ;
 *   ② `FahrzeugProtokollSheet` en tirait `startArt` — après le retrait d'une
 *      Übernahme, le sheet proposait encore la RÜCKGABE d'une voiture que
 *      plus personne n'a.
 *  Le PV révoqué reste au dossier et à l'écran (chip « widerrufen ») : il ne
 *  fait simplement plus l'état.
 *
 *  05.09.2026 AU SOIR, S11 (second passage) — DEUX LECTURES DE « LE DERNIER »,
 *  ET ELLES SE CONTREDISAIENT. Cette fonction lisait « plus récent » À
 *  L'HORLOGE (`ts`, tri décroissant) ; `protokollWiderrufen` a dû apprendre le
 *  04.09 à le lire dans l'ORDRE DE CRÉATION — « deux PV du même véhicule nés
 *  dans la même milliseconde étaient chacun plus récent que l'autre, et aucun
 *  ne se révoquait plus ». Sur cette égalité, `sort` est STABLE : il rendait
 *  le PREMIER du tableau, c'est-à-dire LE PLUS ANCIEN — l'exact contraire de
 *  ce que le retrait appelle « le plus récent ». La maison tenait donc deux
 *  réponses opposées à une seule question : chez qui est cette voiture ?
 *  Et depuis ce matin la réponse est LUE PAR UN HOMME — le plancher du
 *  compteur à la porte (`protokollFehler`), le chiffre écrit sous le champ
 *  (`.fz-prot-kmvor`) et `startArt` en sortent tous les trois.
 *
 *  UNE SEULE LECTURE, celle du retrait : le dernier PV NON RÉVOQUÉ de ce
 *  véhicule dans l'ordre du dossier. `protokollAnlegen` ajoute TOUJOURS en
 *  queue (repository.js), `protokollWiderrufen` marque SUR PLACE et la
 *  suppression d'un véhicule ne filtre que le sien : l'ordre du tableau EST
 *  l'ordre de création, jamais réordonné. L'invariant qui les réconcilie se
 *  lit alors en une phrase : `letztesProtokoll` désigne exactement le PV pour
 *  lequel `protokollWiderrufen` ne trouve « aucun plus récent ». */
export function letztesProtokoll(protokolle, fahrzeugId) {
  const liste = protokolle || [];
  for (let i = liste.length - 1; i >= 0; i--) {
    const p = liste[i];
    if (p && p.fahrzeugId === fahrzeugId && !p.widerrufen) return p;
  }
  return null;
}

// ============================================================
//  Wortlaut 23.07 — (3) TÜV-MELDUNGEN ÉTAGÉES : 2 mois / 1 mois /
//  1 semaine avant expiration. Ids déterministes → jamais de spam.
// ============================================================
export const TUEV_STUFEN = [60, 30, 7];

/** Stufen atteintes pour un véhicule : [{stufe, tage, abgelaufen}] (tage restants).
 *
 *  Q59 — 02.09.2026, agents : « L'échelier TÜV n'a pas de plancher, et le titre
 *  de la cloche ment sur son propre texte ». `TUEV_STUFEN.filter(s => tage <= s)`
 *  n'avait que la borne HAUTE : un TÜV expiré depuis deux ans (tage = -730)
 *  ouvrait les TROIS échelons à la fois, donc SIX notifications (trois familles
 *  × deux destinataires) pour une seule voiture. Proprietaire a tranché : « bug franc,
 *  réparer comme la recommandation ». Deux gestes, donc :
 *   · un PLANCHER — un TÜV déjà périmé n'est plus un échelier, c'est UNE seule
 *     relance, la plus urgente (7 = kritisch) ;
 *   · l'expiration se NOMME à la source (`abgelaufen`), au lieu de laisser
 *     chaque consommateur refaire le jugement — la sentinelle ne le faisait
 *     qu'à moitié (le texte lisait `tage < 0`, le titre et la priorité non). */
export function tuevMeldungStufen(fahrzeug, now = new Date()) {
  if (!fahrzeug || !fahrzeug.tuevBis) return [];
  // BUGS-947 (16.10.2026) : `+ "T23:59:59"` est la fin du jour SUR LE POSTE.
  // La clause ⑪ du banc R12/A12 exige que `tuevInfo` et cet echelier ne
  // disent pas deux verites : ils lisent donc le MEME jour, celui de Berlin.
  const tage = tageBisBerlin(fahrzeug.tuevBis, now);
  if (tage == null) return [];
  const abgelaufen = tage < 0;
  const stufen = abgelaufen ? [TUEV_STUFEN[TUEV_STUFEN.length - 1]] : (() => { const w = warnTage("tuev"); return TUEV_STUFEN.filter((_, i) => tage <= w[i]); })();   // le libellé reste 60 / 30 / 7 (id de la cloche), le jour suit la Frist
  return stufen.map((stufe) => ({ stufe, tage, abgelaufen }));
}

// ============================================================
//  Wortlaut 23.07 — (4) PANNEN : MA documente → Fuhrpark schätzt →
//  Rechnung an die Leitung. Statuts du cycle sur l'Ereignis (typ panne).
// ============================================================
export const PANNE_STATUS = ["gemeldet", "geschaetzt", "an_leitung", "erledigt"];
// AUD-D10-305 (04.11.2026) : une panne SAISIE PAR LE FUHRPARK (ni meldungVon
// ni meldungMaId) s'affichait « vom Mitarbeiter gemeldet ». Le second
// argument (l'Ereignis) dit qui l'a portée ; sans lui, la lecture d'hier.
export function panneStatusInfo(s, ereignis = null) {
  if ((s === "gemeldet" || !s) && ereignis && !ereignis.meldungMaId && !ereignis.meldungVon)
    return { label: "vom Fuhrpark erfasst", farbe: "rot" };
  switch (s) {
    case "geschaetzt": return { label: "Kosten geschätzt", farbe: "blau" };
    case "an_leitung": return { label: "Rechnung bei der Leitung", farbe: "orange" }; case "freigegeben": return { label: "Reparatur freigegeben", farbe: "gruen" }; case "abgelehnt": return { label: "Reparatur abgelehnt", farbe: "rot" };   // GF-11
    case "erledigt":   return { label: "erledigt", farbe: "gruen" };
    case "gemeldet":
    default:           return { label: "vom Mitarbeiter gemeldet", farbe: "rot" };
  }
}

// ============================================================
//  S46 (05.09.2026) — « la boîte annonce CE QUE LA SUPPRESSION EMPORTE ».
//  Mesuré à l'écran le 05.09 : la confirmation nommait bien sa cible en clair
//  (« P-FZ-HAN-JS-412 », jamais un UUID — c'était déjà juste) mais récitait des
//  CATÉGORIES sans un seul chiffre : « Zuordnungen, Ereignisse, Kosten und
//  Versicherungen werden ebenfalls gelöscht. » Or `fuhrparkRepository.loeschen`
//  COMPTE déjà exactement ce qu'il emporte — mais seulement APRÈS, pour le
//  Verlauf (details.geloescht, n°390/n°129). L'homme qui décide, lui, ne lisait
//  rien. Doctrine n°145 : un geste sans retour dit ce qu'il coûte AVANT.
//  Le décompte est donc calculé ICI, une seule fois, et lu des DEUX côtés :
//  la boîte avant le geste, la trace après. Les deux ne peuvent plus diverger.
//  NB : `fahrzeugAnfragen` ne porte PAS de `fahrzeugId` (une Anfrage est la
//  demande d'UN VÉHICULE en général : {id, maId, maName, grund, status}) — elle
//  n'entre donc dans aucun des deux décomptes, et la cascade ne l'emporte pas.
// ============================================================

/** Les collections qui partent avec un véhicule, DANS L'ORDRE OÙ ON LES LIT.
 *  `ein`/`mehr` sont des clés tt() (singulier / pluriel allemand). */
export const FAHRZEUG_KASKADE_ARTEN = [
  { schluessel: "protokolle",    ein: "Protokoll",     mehr: "Protokolle" },
  { schluessel: "dokumente",     ein: "Dokument",      mehr: "Dokumente" },
  { schluessel: "zuordnungen",   ein: "Zuordnung",     mehr: "Zuordnungen" },
  { schluessel: "ereignisse",    ein: "Ereignis",      mehr: "Ereignisse" },
  { schluessel: "kfzKosten",     ein: "Kfz-Kosten-Posten", mehr: "Kfz-Kosten-Posten" },
  { schluessel: "versicherungen", ein: "Versicherung", mehr: "Versicherungen" },
];

// ------------------------------------------------------------
//  05.09.2026 · S46, LE RÉSIDU RENDU LE MATIN — « LA 1 DEMANDE DE VÉHICULE
//  N'ÉTAIT RATTACHABLE À AUCUN VÉHICULE ».
//
//  Le tableau d'impact du scénario veut que la boîte annonce « 1 protocole,
//  2 documents, 1 DEMANDE DE VÉHICULE ouverte ». Le rendu du 05.09 (46.fix
//  .json, `offen` ①) a mesuré l'empêchement : une Fahrzeug-Anfrage s'écrivait
//  `{ id, maId, maName, grund, status, createdAt }` — ZÉRO `fahrzeugId`.
//  C'était la demande d'UN véhicule en général, jamais d'un véhicule donné :
//  la boîte annonçait 2 postes sur 3 et ne pouvait pas annoncer le troisième
//  sans mentir. Deux voies avaient été laissées à Proprietaire ; c'est la (a) —
//  « ajouter un fahrzeugId OPTIONNEL à la Fahrzeug-Anfrage quand elle vise un
//  véhicule précis, et alors la compter et la fermer à la suppression ».
//
//  ELLE EST COMPTÉE À PART, ET C'EST TOUTE LA DIFFÉRENCE. `FAHRZEUG_KASKADE_
//  ARTEN` énumère ce qui est DÉTRUIT ; une demande d'homme, non. La doctrine
//  de la maison — n°168/n°430, citée par ce dépôt lui-même dans
//  `mitarbeiterEntfernt` — dit « on n'EFFACE pas les faits, on les FERME et
//  on les NOMME », et le scénario S46 l'écrit noir sur blanc deux lignes plus
//  haut, pour l'autre demande de la même journée : « Les demandes ouvertes
//  liées au véhicule sont FERMÉES AVEC MOTIF, PAS EFFACÉES ». La suppression
//  les ferme donc, avec « Fahrzeug entfernt », et prévient leur auteur : rien
//  ne pend plus à un `fahrzeugId` mort (« aucun orphelin ») et personne
//  n'attend en silence une réponse qui ne viendra jamais.
//
//  Une demande SANS `fahrzeugId` — la demande générale, celle que le banc
//  n°390 protège — n'est comptée par AUCUN véhicule et ne bouge pas d'un
//  cheveu : c'est exactement la distinction que ce champ crée.
// ------------------------------------------------------------
/** Les demandes de véhicule OUVERTES qui nomment ce véhicule-là. */
export function offeneFahrzeugAnfragen(bestand, fahrzeugId) {
  return ((bestand && bestand.fahrzeugAnfragen) || [])
    .filter((a) => a && a.fahrzeugId === fahrzeugId && (a.status || "offen") === "offen");
}

/** Ce que la suppression de `fahrzeugId` emporte, collection par collection.
 *  `bestand` = l'état Fuhrpark (ou l'aperçu du hook) ; les clés absentes valent 0.
 *  Le filtre est le MÊME que celui de la cascade : `x.fahrzeugId === id`.
 *  `offeneAnfragen` vit à côté des artes : elles ne sont pas détruites, elles
 *  sont FERMÉES — la boîte le dit dans sa propre phrase. */
/** 06.11.2026 · LAUF 4, F1-2 (audit-kosten) — CE QUI EST DE L'ARGENT NE PART
 *  PAS AVEC LA VOITURE. Kfz-Kosten, polices et Ereignisse chiffres sont deja
 *  dans la Statistik, mois clos compris : le retrait d'un vehicule les garde
 *  (le vehicule est archive). La boite et la trace lisent la meme regle. */
export function fahrzeugKostenBleibt(schluessel, x) {
  if (schluessel === "kfzKosten" || schluessel === "versicherungen") return true;
  if (schluessel === "ereignisse") return !!x && (Number(x.kosten) || 0) > 0;
  return false;
}

export function fahrzeugKaskadeUmfang(bestand, fahrzeugId) {
  const b = bestand || {};
  const eigene = (arr) => (Array.isArray(arr) ? arr : [])
    .filter((x) => x && x.fahrzeugId === fahrzeugId);
  const umfang = { kostenBleiben: 0 };
  for (const art of FAHRZEUG_KASKADE_ARTEN) {
    const alle = eigene(b[art.schluessel]);
    const bleiben = alle.filter((x) => fahrzeugKostenBleibt(art.schluessel, x)).length;
    umfang[art.schluessel] = alle.length - bleiben;
    umfang.kostenBleiben += bleiben;
  }
  umfang.offeneAnfragen = offeneFahrzeugAnfragen(b, fahrzeugId).length;
  return umfang;
}

/** Le décompte en lignes lisibles : [{ schluessel, anzahl, ein, mehr }], les
 *  zéros retirés (on n'annonce pas ce qui n'existe pas — la cascade sait aussi
 *  ne rien trouver, et la boîte doit alors le DIRE au lieu de mentir). */
export function fahrzeugKaskadeZeilen(umfang) {
  const u = umfang || {};
  return FAHRZEUG_KASKADE_ARTEN
    .filter((art) => (+u[art.schluessel] || 0) > 0)
    .map((art) => ({ schluessel: art.schluessel, anzahl: +u[art.schluessel] || 0,
      ein: art.ein, mehr: art.mehr }));
}

/** La phrase de la boîte, chiffrée. `uebersetzen` = tt (injecté pour garder
 *  cette fonction pure et testable hors React). */
export function fahrzeugKaskadeText(umfang, uebersetzen) {
  const t = typeof uebersetzen === "function" ? uebersetzen : (s) => s;
  const zeilen = fahrzeugKaskadeZeilen(umfang);
  // S46 (05.09.2026) — la SECONDE phrase, et pas un poste de la première :
  // une demande d'homme n'est pas détruite, elle est fermée. Mélanger les deux
  // dans « Mit gelöscht werden … » ferait annoncer une destruction qui n'a pas
  // lieu — le contraire même de ce que la boîte doit à celui qui décide.
  const offen = +((umfang || {}).offeneAnfragen) || 0;
  let anfragenSatz = offen
    ? " " + offen + " " + t(offen === 1 ? "offene Fahrzeug-Anfrage" : "offene Fahrzeug-Anfragen")
      + " " + t("wird mit dem Grund „Fahrzeug entfernt“ geschlossen.")
    : "";
  const bleibt = +((umfang || {}).kostenBleiben) || 0;
  if (bleibt) anfragenSatz += " " + bleibt + " " + t(bleibt === 1 ? "Kosten-Posten bleibt" : "Kosten-Posten bleiben")
    + " " + t("in der Statistik; das Fahrzeug wird archiviert.");
  if (!zeilen.length)
    return (offen || bleibt)
      ? t("Es wird nichts weiter gelöscht.") + anfragenSatz
      : t("Es hängt nichts weiter an diesem Fahrzeug.");
  const teile = zeilen.map((z) => z.anzahl + " " + t(z.anzahl === 1 ? z.ein : z.mehr));
  const liste = teile.length > 1
    ? teile.slice(0, -1).join(", ") + " " + t("und") + " " + teile[teile.length - 1]
    : teile[0];
  return t("Mit gelöscht werden:") + " " + liste + "." + anfragenSatz;
}

// ---------- SIM5 · ABW-FUHRPARK-03 — « BEI MIR » SE LIT SUR L'ACTE ----------
//  Prouvé à l'écran par DEUX lignes indépendantes, deux passes chacune, même
//  build : M01 (Alice, conductrice de SIM5-VA, Übernahme SIGNÉE le 21.10 à
//  100 km) lit « Aktuell ist dir kein Fahrzeug zugeordnet » sous son propre
//  compte, tandis que la carte du véhicule porte « FREI » côté Fuhrpark.
//  Le contrôle positif désigne la cause : M05 (SIM5-VC, Übernahme signée)
//  VOIT son véhicule. Le même écran sait donc afficher — ce qui manque n'est
//  pas la vue, c'est l'AUTORITÉ qu'elle interroge. `App.jsx:20415` lit
//  EXCLUSIVEMENT le miroir `fahrzeug.mitarbeiterId`, jamais les protocoles
//  signés. Or ce miroir est dérivé, et il se perd : une Rückgabe le met à
//  null, `protokollWiderrufen` le réécrit, la suppression d'une période le
//  vide. Une seule autorité, et fragile : quand elle tombe, la prise en
//  charge signée devient invisible à celui même qui l'a signée.
//
//  La règle rend donc le véhicule depuis les ACTES, dans cet ordre :
//    1. le MIROIR — l'autorité déjà lue ; rien ne change pour qui l'a (M05) ;
//    2. le dernier protocole NON RÉVOQUÉ du véhicule, s'il est une Übernahme
//       à son nom — exactement la lecture que `protokollWiderrufen` fait
//       déjà pour savoir si un protocole est encore le dernier (l.1337).
//
//  CE QUI N'Y EST PAS, ET POURQUOI. Les `zuordnungen` n'y entrent PAS. Une
//  période OUVERTE pose déjà le miroir (`zuordnungPeriodeSpeichern`, l.419-421)
//  : elle n'ajouterait rien. Une période BORNÉE est de l'historique — la
//  maison le dit mot pour mot (« une période bornée ne retire la voiture à
//  personne », l.416-418) et le DÉFAUT n°330 a déjà été payé pour l'avoir
//  oublié. La lire ici rendrait « bei mir » un véhicule que personne ne
//  conduit.
/** Est-ce lui ? Idiome `maIdOderName` de la maison : l'id d'abord, le nom
 *  ensuite — `protokollAnlegen` écrit `maId: p.maId || null`, un protocole
 *  peut donc ne porter que le nom. @param wer id, ou {id, name}. */
function istDieserMa(maId, maName, wer) {
  const id = clean(wer && typeof wer === "object" ? wer.id : wer);
  const name = clean(wer && typeof wer === "object" ? wer.name : "");
  if (id && clean(maId)) return clean(maId) === id;
  if (name && clean(maName)) return clean(maName).toLowerCase() === name.toLowerCase();
  return false;
}

/** Le véhicule « bei mir » d'un salarié, lu sur l'acte et non sur le miroir.
 *  @param bestand {fahrzeuge, protokolle} — le dossier Fuhrpark.
 *  @param wer id du Mitarbeiter, ou {id, name}.
 *  @returns {fahrzeug, grund:"zugeordnet"|"uebernahme", protokoll} ou null. */
export function meinFahrzeug(bestand, wer) {
  const fahrzeuge = (bestand && bestand.fahrzeuge) || [];
  const id = clean(wer && typeof wer === "object" ? wer.id : wer);
  const imSpiegel = id ? fahrzeuge.find((f) => f && clean(f.mitarbeiterId) === id) : null;
  if (imSpiegel) return { fahrzeug: imSpiegel, grund: "zugeordnet", protokoll: null };
  // BA-05 / R-04 (M2.audit-flotte) : UNE seule lecture du dernier PV, `letztesProtokoll` (l'ordre
  // d'ÉCRITURE du tableau). Trier par `ts` (l'horloge du téléphone) laissait au MA une voiture rendue
  // quand le rendu portait une heure plus ancienne que la prise.
  for (const f of fahrzeuge) {
    const letztes = letztesProtokoll((bestand && bestand.protokolle) || [], f.id);
    if (letztes && letztes.art === "uebernahme" && istDieserMa(letztes.maId, letztes.maName, wer))
      return { fahrzeug: f, grund: "uebernahme", protokoll: letztes };
  }
  return null;
}

/** DEUXIÈME INSTANCE — le conducteur PAPIER doit VOIR sa pièce.
 *  `protokollAnlegen` n'est appelé QUE par le chemin numérique : un dépôt au
 *  Fahrzeugpostfach ne touche jamais `mitarbeiterId`, donc aucun champ ne
 *  peut jamais nommer le conducteur d'un protocole papier. SOLL tranché
 *  (22.10 14 h 45, point 5), Wortlaut « rien n'est perdu en silence » : il
 *  doit au moins voir que son protocole existe. Deux autorités, aucune
 *  inventée : la pièce qui NOMME son conducteur (`maId`/`maName`, que la
 *  porte du dépôt sait désormais écrire), et la période qui lie ce véhicule
 *  à cet homme — ici elle ne rend pas la voiture « bei mir », elle dit
 *  seulement que la pièce le concerne.
 *  @returns [{fahrzeug, dokument, grund:"papier"|"periode"}] — jamais null. */
export function meineFahrzeugProtokolle(bestand, wer) {
  const fahrzeuge = (bestand && bestand.fahrzeuge) || [];
  const zuordnungen = (bestand && bestand.zuordnungen) || [];
  const id = clean(wer && typeof wer === "object" ? wer.id : wer);
  const name = clean(wer && typeof wer === "object" ? wer.name : "");
  const aus = [];
  for (const d of ((bestand && bestand.dokumente) || [])) {
    if (!d || clean(d.art) !== "uebergabeprotokoll") continue;
    const f = fahrzeuge.find((x) => x && x.id === d.fahrzeugId);
    if (!f) continue;
    const seine = zuordnungen.some((z) => z && z.fahrzeugId === f.id
      && ((id && clean(z.mitarbeiterId) === id)
        || (name && clean(z.mitarbeiterName)
          && clean(z.mitarbeiterName).toLowerCase() === name.toLowerCase())));
    const grund = istDieserMa(d.maId, d.maName, wer) ? "papier" : (seine ? "periode" : null);
    if (grund) aus.push({ fahrzeug: f, dokument: d, grund });
  }
  return aus;
}

// ============================================================
//  30.10.2026 · K3-FUHRPARK-M (Business-Audit 09, M2 / M5 / M6) — DER FAHRER
//  SIEHT SEINEN TÜV UND SEINEN ADAC, UND DER NEUE TÜV WIRD DORT EINGETRAGEN,
//  WO DIE GLOCKE HINFÜHRT. Am Dateiende : das LAUF-4-Drehbuch zitiert diese
//  Datei mit Zeilennummern.
// ============================================================
/** M2 · Der TÜV-Chip auf der MA-Karte « MEIN FAHRZEUG » (dieselbe Skala wie
 *  `tuevInfo`, derselbe Berliner Tag). `null` ohne lesbares TÜV-Datum. */
// 04.11.2026 · AUD-D20-G5-007 (Business-Audit) — « TÜV BIS » et « gültig bis » SANS DATE chez le Mitarbeiter : l'écran
// (legacy/App.jsx:20438, :20374) formate par `dateLabel`, qui ne lit qu'un objet Date et rend "" pour la chaîne ISO du
// magasin. Le jour (Berlin) devient une Date à midi — lisible par tout formateur de jour, sans glissement de fuseau.
function tagAlsDatum(x) {
  const t = berlinTag(x);
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t || "");
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12) : null;
}
export function maTuevChip(fahrzeug, now = new Date()) {
  const t = tuevInfo(fahrzeug && fahrzeug.tuevBis, now);
  if (!t) return null;
  const abgelaufen = t.stufe === "abgelaufen";
  return {
    farbe: t.farbe, tage: t.tage, abgelaufen, datum: tagAlsDatum(fahrzeug.tuevBis) || fahrzeug.tuevBis, datumIso: berlinTag(fahrzeug.tuevBis) || null,   // AUD-D20-G5-007
    text: abgelaufen ? "TÜV abgelaufen — Fahrzeug nicht nutzen, Fuhrpark anrufen"
      : t.stufe === "ok" ? "TÜV bis" : "TÜV läuft bald ab",
  };
}

/** M6 · Was der Fahrer bei einer Panne braucht : der ADAC-Schutz seines
 *  Fahrzeugs (Nummer, gültig bis). `null`, wenn das Fahrzeug kein ADAC hat. */
export function maAdacZeile(fahrzeug) {
  if (!fahrzeug || !fahrzeug.adac) return null;
  return { nummer: clean(fahrzeug.adacNummer) || null, bis: fahrzeug.adacBis || null };
}

/** M6 · Dieselbe Angabe als ein Satz (Karte und Panne-Dialog). */
export function maAdacText(fahrzeug, fmtDatum = (d) => d) {
  const a = maAdacZeile(fahrzeug);
  if (!a) return null;
  // AUD-D20-G5-007 : la chaîne d'abord (formateur d'hier), sinon le jour en Date (dateLabel de l'écran) ; aucune date
  // écrite → pas de « gültig bis » orphelin.
  const lesbar = (v) => { try { const r = v == null ? "" : fmtDatum(v); return r == null ? "" : clean(String(r)); } catch { return ""; } };
  const bis = a.bis ? (lesbar(a.bis) || lesbar(tagAlsDatum(a.bis))) : "";
  return `🛟 ADAC${a.nummer ? "-Nr. " + a.nummer : ""}${bis ? " · gültig bis " + bis : ""}`;
}

/** M5 · Das neue TÜV-Datum aus der Eingabe : « TT.MM.JJJJ » oder
 *  « JJJJ-MM-TT », STRENG (kein 30.02., kein zweistelliges Jahr).
 *  Rend die ISO-Form oder `null`. */
export function tuevDatumLesen(text) {
  const s = String(text == null ? "" : text).trim();
  let j, m, t;
  let x = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(s);
  if (x) [t, m, j] = [+x[1], +x[2], +x[3]];
  else if ((x = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s))) [j, m, t] = [+x[1], +x[2], +x[3]];
  else return null;
  const d = new Date(Date.UTC(j, m - 1, t));
  if (d.getUTCFullYear() !== j || d.getUTCMonth() !== m - 1 || d.getUTCDate() !== t) return null;
  return `${String(j).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(t).padStart(2, "0")}`;
}

// ============================================================
//  QCM 30.10.2026 · LOS-F1 — DIE ENTSCHEIDE DES INHABERS ZUM FUHRPARK.
//
//  Quelle: docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md auf
//  `docs/inhaber-entscheide` — FP.1, REP.1, REP.4, REP.5, FP.2, K15.2b.
//  Jede Antwort ist ein Entscheid; der Wortlaut steht über jedem Absatz.
//
//  WARUM AM ENDE DER DATEI: LAUF-4/drehbuch zitiert Zeilen dieser Datei mit
//  fester Nummer (`scripts/v10/lauf4/kontrollen.mjs:1868` → `logic.js:42`,
//  `drehbuch/2026-12-03.v3.json` → `:161`, dazu 22 weitere in
//  `PROFILE-LAUF-4.json` und `HERITAGE-LAUF-4.json`). Neuer Code darf keine
//  Zeile verschieben. Die drei Stellen, die oben doch angefasst wurden
//  (`tuevInfo` 82/83, `fuehrerscheinStatus` 810), sind zeilengleich ersetzt
//  und in keiner dieser Zitatlisten genannt.
// ============================================================

// ---------- REP.5 — EINE EINZIGE WARNSTAFFEL: 60/30/7 ----------
//  Wortlaut des Inhabers: « Parc auto : une seule échelle d'alerte →
//  a) Oui, une seule échelle 60/30/7 ».
//
//  WAS GEMESSEN WAR. Der Fuhrpark trug seine Tageszahlen an fünf Stellen
//  getrennt im Quelltext: `tuevInfo` (7 und 30), `WARTUNG_WARNUNG` (60 und
//  30), `fuehrerscheinStatus` (60), `TUEV_STUFEN` (60/30/7) und der Schirm
//  (`components/FuhrparkBereich.jsx`, 30). Fünf Abschriften derselben
//  Staffel: ändert einer eine Zahl, sagen zwei Bildschirme am selben Tag
//  zwei Wahrheiten über dasselbe Datum — genau das, was der Inhaber mit
//  „eine einzige Staffel“ ausschließt.
//
//  WAS HIER STEHT. Eine benannte Quelle (`FUHRPARK_WARN_STUFEN`), ein
//  Name je Stufe, und eine Leiter (`fuhrparkWarnStufe`), die aus der Staffel
//  gelesen wird und nicht aus einer Zahl im Code. Die Bank
//  `qcm-los-f1-fuhrpark.test.js` liest zusätzlich den QUELLTEXT des Moduls
//  und fällt, sobald irgendeine Leiter des Fuhrparks eine Tagesgrenze
//  benutzt, die keine Sprosse dieser Staffel ist.
export const FUHRPARK_WARN_STUFEN = TUEV_STUFEN;              // [60, 30, 7]

/** Der deutsche Name je Sprosse. Nur diese drei Sprossen gibt es. */
// 31.10.2026 · Nachtrag K3-PRÜFER-W (#43) — „die eine Quelle ist genau
// genommen eineinhalb": die drei Zahlen standen hier ein ZWEITES Mal als
// Schlüssel. Wer die Staffel ändert, musste zwei Stellen anfassen, und ⑤
// merkte es nicht (ein Schlüssel ist keine Reihe). Die Namen hängen jetzt
// an den Sprossen selbst — von weit nach nah, in der Ordnung der Staffel.
const FUHRPARK_WARN_WORTE = ["bald", "dringend", "kritisch"];
export const FUHRPARK_WARN_NAMEN = Object.freeze(Object.fromEntries(
  FUHRPARK_WARN_STUFEN.map((s, i) => [s, FUHRPARK_WARN_WORTE[i] || "kritisch"])));

/** Die eine Leiter: aus Resttagen die Sprosse der einen Staffel.
 *  `abgelaufen` liegt unter der Staffel (ein überschrittenes Datum ist keine
 *  Vorwarnung mehr), `ok` darüber. `stufe` ist die Sprossenzahl selbst, damit
 *  Glocke und Ampel denselben Schlüssel tragen.
 *  @returns {{name, stufe, farbe, tage}} — `stufe` null bei `ok`/`abgelaufen`. */
export function fuhrparkWarnStufe(tage) {
  if (tage == null || !Number.isFinite(+tage)) return null;
  const t = +tage;
  if (t < 0) return { name: "abgelaufen", stufe: null, farbe: "rot", tage: t };
  const w = warnTage("tuev");
  for (let i = FUHRPARK_WARN_STUFEN.length - 1; i >= 0; i--) {
    const s = FUHRPARK_WARN_STUFEN[i];
    if (t <= w[i]) return { name: FUHRPARK_WARN_NAMEN[s], stufe: s, farbe: s <= 30 ? "rot" : "orange", tage: t };
  }
  return { name: "ok", stufe: null, farbe: "gruen", tage: t };
}

// ---------- REP.4 — EREIGNISDATUM HÖCHSTENS HEUTE + 5 JAHRE ----------
//  Wortlaut des Inhabers: « Parc auto : date d'événement dans le futur →
//  a) Au plus aujourd'hui + 5 ans ».
//
//  `ereignisFehler` verlangte ein Datum, aber keine Obergrenze: ein Tippfehler
//  im Jahr (2206 statt 2026) ging durch die Tür und stand danach als „letzte
//  Wartung“ im Dossier — `ereignisZeitlage` (n°329) kann ein künftiges Datum
//  nur ANZEIGEN, abgewiesen wurde es nie. Die Grenze ist der Tag von Berlin,
//  wie bei jeder anderen Frist dieses Moduls (`tageBisBerlin`), damit das
//  Urteil nicht an der Uhr dessen hängt, der das Formular ausfüllt.
export const EREIGNIS_ZUKUNFT_JAHRE = 5;
export const EREIGNIS_ZUKUNFT_REFUS = "Datum liegt zu weit in der Zukunft (höchstens heute + 5 Jahre)";

/** Die Obergrenze als ISO-Tag (Berlin): heute + `EREIGNIS_ZUKUNFT_JAHRE`.
 *  B-01 / K1E-12 (K1-Entscheid 31.10.): gibt es den Tag im Zieljahr nicht
 *  (29.02. → kein Schaltjahr), gilt der letzte Tag des Zielmonats, der 28.02.
 *  So wirkte die Grenze schon vorher; nur das errechnete Datum wird gültig. */
export function ereignisDatumGrenze(now = new Date()) {
  const heute = berlinTag(now);
  if (!heute) return null;
  const [j, m, t] = String(heute).split("-");
  const zielJahr = +j + EREIGNIS_ZUKUNFT_JAHRE;
  const letzter = new Date(Date.UTC(zielJahr, +m, 0)).getUTCDate();
  return `${String(zielJahr).padStart(4, "0")}-${m}-${String(Math.min(+t, letzter)).padStart(2, "0")}`;
}

/** null = in Ordnung, sonst der Refus (tt-Schlüssel). */
export function ereignisDatumFehler(datum, now = new Date()) {
  if (!datum) return null;
  const grenze = ereignisDatumGrenze(now);
  const tag = berlinTag(datum);
  if (!grenze || !tag) return null;
  return tag > grenze ? EREIGNIS_ZUKUNFT_REFUS : null;
}

// ---------- K15.2b — ÜBERNAHME EINES FAHRZEUGS IN DER WERKSTATT ----------
//  Wortlaut des Inhabers: « Prendre un véhicule "au garage" ou "immobilisé" →
//  a) Refuser la prise en charge, comme pour le covoiturage (⚠ retrait) ».
//
//  WAS GEMESSEN WAR. `protokollAnlegen` (repository.js) prüfte bei einer
//  Übernahme den TÜV (`fahrzeugNutzungssperre`) und den Führerschein
//  (`fuehrerscheinSperrText`) — den ZUSTAND des Fahrzeugs nicht. Ein Wagen
//  mit `status: "werkstatt"` oder `"stillgelegt"` ließ sich also per QR
//  selbst abholen; die Karte sagte es (`fahrzeugWarnung`, n°418), aber
//  niemand hielt die Hand auf. Die Fahrgemeinschaft weist denselben Wagen
//  seit dem 02.09 ab (`fahrgemeinschaft/logic.js#FAHRT_GESPERRTE_STATUS`).
//
//  AUSDRÜCKLICHE RÜCKNAHME (⚠ retrait): Was bisher nur gemeldet wurde, wird
//  jetzt verweigert. Der Entscheid vom 02.09 (n°418) bleibt dort, wo er
//  gilt — die ZUORDNUNG darf weiter vorbereiten, `fahrzeugWarnung` ist
//  unverändert. Verweigert wird allein die ÜBERNAHME, der Griff zum
//  Schlüssel. Die Regel wohnt hier, nicht in `fahrgemeinschaft/logic.js`:
//  jenes Modul importiert den Fuhrpark, umgekehrt gäbe es einen Importkreis.
export const UEBERNAHME_GESPERRTE_STATUS = Object.freeze({
  werkstatt: "Fahrzeug ist in der Werkstatt",
  stillgelegt: "Fahrzeug ist stillgelegt",
});

/** null = die Übernahme darf unterschrieben werden, sonst der Refus.
 *  Dasselbe Schlusswort wie beim TÜV (`TUEV_SPERR_HINWEIS`), damit ein Mensch
 *  an allen Türen des Fuhrparks denselben Satz liest. */
export function uebernahmeStatusSperre(fahrzeug) {
  const wort = UEBERNAHME_GESPERRTE_STATUS[clean(fahrzeug && fahrzeug.status)];
  return wort ? `${wort} — ${TUEV_SPERR_HINWEIS}` : null;
}

// ---------- FP.1 — DER FAHRER LIEST ADAC-AUSWEIS UND VERSICHERUNG ----------
//  Wortlaut des Inhabers: « Le conducteur lit la carte ADAC et l'assurance →
//  a) Oui, lecture seule, ces deux types de documents seulement ».
//
//  Drei Dinge stehen in diesem Satz, und alle drei stehen hier:
//   · DER FAHRER — nicht ein Profil. Wer das Fahrzeug hat, sagt `meinFahrzeug`
//     (Zuordnung oder unterschriebene Übernahme), die Autorität, die dieses
//     Modul für „bei mir“ schon trägt. Kein Recht wandert dafür in den Code
//     und kein Recht der Rechte-Matrix wird gelockert.
//   · NUR LESEND — hier wird gelesen und nichts geschrieben. Die Schreibtür
//     des Postfachs (`fahrzeugDokumentAnlegen`/`-Loeschen`) verlangt
//     unverändert `fuhrparkRechtFehler`; ein Fahrer kommt dort nicht durch.
//   · NUR DIESE ZWEI ARTEN — eine geschlossene Liste. `fahrzeugschein`,
//     `tuev`, `rechnung` und `sonstiges` bleiben dem Fuhrpark; das eigene
//     `uebergabeprotokoll` sieht der Fahrer weiterhin über
//     `meineFahrzeugProtokolle` (eigener Entscheid vom 22.10, nicht dieser).
export const FAHRER_DOK_ARTEN = Object.freeze(["adac", "versicherung"]);

/** Darf der Fahrer eine Dokumentart seines Fahrzeugs lesen? */
export function fahrerDarfDokumentLesen(art) {
  return FAHRER_DOK_ARTEN.includes(clean(art));
}

/** Die Papiere, die der Fahrer seines Fahrzeugs lesen darf — nur lesend.
 *  @param bestand {fahrzeuge, protokolle, dokumente} — das Fuhrpark-Dossier.
 *  @param wer id des Mitarbeiters, oder {id, name}.
 *  @returns [{fahrzeug, dokument, art, grund}] — leer, wenn er keines hat. */
export function meineFahrzeugPapiere(bestand, wer) {
  const meines = meinFahrzeug(bestand, wer);
  if (!meines) return [];
  return ((bestand && bestand.dokumente) || [])
    .filter((d) => d && d.fahrzeugId === meines.fahrzeug.id && fahrerDarfDokumentLesen(d.art))
    .map((d) => ({ fahrzeug: meines.fahrzeug, dokument: d, art: clean(d.art), grund: meines.grund }));
}

// ---------- FP.2 — DIE GLOCKE GEHT AUCH AN DEN, DER DEN WAGEN HAT ----------
//  Wortlaut des Inhabers: « Parc auto : cloche aussi pour qui a le véhicule
//  par protocole → a) Oui ».
//
//  `FuhrparkWaechter` schickte die TÜV-Staffel an `dispo:fuhrpark` und
//  `dispo:chefin`. Wer den Wagen tatsächlich fährt, erfuhr nichts — und ein
//  abgelaufener TÜV ist für ihn das gesetzliche Verbot, am nächsten Morgen
//  loszufahren. Gelesen wird der AKT, nicht der Spiegel: das letzte nicht
//  widerrufene Protokoll dieses Fahrzeugs, wenn es eine Übernahme ist. Fehlt
//  es, bleibt die Glocke bei den zwei Büroprofilen — es wird niemand
//  erfunden, und der Spiegel `mitarbeiterId` entscheidet hier nichts.
/** Der Mitarbeiter, der dieses Fahrzeug per Protokoll hat, oder null. */
export function fahrerPerProtokoll(protokolle, fahrzeugId) {
  const letztes = letztesProtokoll(protokolle, fahrzeugId);
  if (!letztes || letztes.art !== "uebernahme") return null;
  const id = clean(letztes.maId);
  return id ? { maId: id, maName: clean(letztes.maName) || null, protokoll: letztes } : null;
}

/** Die Empfänger einer Fuhrpark-Glocke zu einem Fahrzeug, in fester Ordnung:
 *  die zwei Büroprofile, dann der Mann, der den Wagen hat.
 *  Feste Ordnung, weil die Glocken-Ids daraus gebaut werden. */
export const FUHRPARK_GLOCKE_BUERO = Object.freeze(["dispo:fuhrpark", "dispo:chefin"]);

// ------------------------------------------------------------
//  31.10.2026 · Auflage (b) von K3-PRÜFER-W (#43) — ZWEI ANTWORTEN AUF
//  DIESELBE FRAGE, UND KEINE ENTHIELT DIE ANDERE.
//
//  Der Train (`e404daaac`, Business-Audit 09 M2, K3-FUHRPARK-M) läutet beim
//  Mann aus dem SPIEGEL `f.mitarbeiterId`, aber nur wenn der TÜV ABGELAUFEN
//  ist. Dieses Los (FP.2) läutet beim Mann aus dem AKT — dem letzten
//  Übernahme-Protokoll — und auf JEDER Sprosse, weil der Inhaber genau das
//  sagt: « cloche aussi pour qui a le véhicule PAR PROTOCOLE → a) Oui ».
//
//  Der Prüfer hat gemessen, was eine Seitenwahl kostet: nähme der Train
//  mechanisch diese Seite, fiele ein Fall still weg — ein Wagen, der per
//  ZUORDNUNG bei jemandem steht, OHNE Übernahme-Protokoll. Dort läutete es
//  bei niemandem mehr.
//
//  Hier steht deshalb die VEREINIGUNG, und sie nimmt keiner der beiden
//  Regeln etwas weg und erfindet nichts dazu:
//    · Protokoll vorhanden  → dieser Mann, auf JEDER Sprosse (FP.2);
//    · kein Protokoll, aber der Spiegel nennt einen Mann → dieser Mann,
//      wenn der TÜV ABGELAUFEN ist (die Regel des Trains, Wort für Wort).
//  Mehr als die zwei Regeln zusammen wäre eine dritte, die niemand
//  entschieden hat.
// ------------------------------------------------------------
export function fuhrparkGlockeEmpfaenger(fahrzeug, protokolle, { abgelaufen = false } = {}) {
  // Der Aufrufer darf weiter die blosse Id reichen (dann gibt es keinen Spiegel).
  const fz = fahrzeug && typeof fahrzeug === "object" ? fahrzeug : null;
  const fahrzeugId = fz ? fz.id : fahrzeug;
  const fahrer = fahrerPerProtokoll(protokolle, fahrzeugId);
  if (fahrer) return [...FUHRPARK_GLOCKE_BUERO, "ma:" + fahrer.maId];
  const spiegel = clean(fz && fz.mitarbeiterId);
  if (abgelaufen && spiegel) return [...FUHRPARK_GLOCKE_BUERO, "ma:" + spiegel];
  return [...FUHRPARK_GLOCKE_BUERO];
}

// ============================================================
//  03.11.2026 (Inhaber, abends) — « pour le Fuhrpark, quand on fait
//  l'Übergabe-Protokoll, la voiture doit être automatiquement zugeordnet au
//  Mitarbeiter ». Le PV signé n'écrit plus que la pièce ; l'attribution suit
//  par la porte `zuordnen`, la MÊME que le select « Aktueller Fahrer
//  (sofort) » de `fzzuord` (même garde, même droit, même CAS, même Verlauf).
//  Ces deux fonctions sont le plan et la phrase de ce second pas.
// ============================================================

/** Ce que le PV demande à la Zuordnung, lu sur la pièce elle-même
 *  (`mitarbeiterIdVorher` est l'état au moment de la signature).
 *   - `zuordnen`         Übernahme vers un autre homme (ou un véhicule libre)
 *   - `freigeben`        Rückgabe d'un véhicule attribué (= le « — frei — » manuel)
 *   - `unveraendert`     même homme, ou Rückgabe d'un véhicule déjà libre : rien à écrire
 *   - `ohne_mitarbeiter` Übernahme sans Mitarbeiter reconnu (nom hors liste) */
export function protokollZuordnungsPlan(protokoll) {
  const p = protokoll || {};
  const vorher = clean(p.mitarbeiterIdVorher) || null;
  if (p.art === "uebernahme") {
    const ziel = clean(p.maId) || null;
    if (!ziel) return { schritt: "ohne_mitarbeiter", ziel: null, vorher };
    return { schritt: ziel === vorher ? "unveraendert" : "zuordnen", ziel, vorher };
  }
  if (p.art === "rueckgabe")
    return { schritt: vorher ? "freigeben" : "unveraendert", ziel: null, vorher };
  return { schritt: "unveraendert", ziel: vorher, vorher };
}

/** La phrase que l'écran montre après le PV : de qui à qui, ou pourquoi
 *  l'attribution n'a PAS suivi. `vorlage` est la clé tt() (le patron),
 *  `werte` les morceaux qui se posent après traduction ; `text` est la phrase
 *  allemande déjà composée (Verlauf, cloche, bancs). `art` : "ok" | "warn".
 *  Rend `null` quand il n'y a rien à dire. */
export function protokollZuordnungMeldung(z) {
  if (!z || !z.status) return null;
  const werte = { kennzeichen: clean(z.kennzeichen) || "—", von: clean(z.vonName) || clean(z.von) || "—",
    an: clean(z.anName) || clean(z.an) || "—", grund: clean(z.fehler) || "—" };
  const satz = (vorlage, art) => ({ vorlage, werte, art,
    text: vorlage.replace(/\{(\w+)\}/g, (_, k) => (k in werte ? werte[k] : "{" + k + "}")) });
  switch (z.status) {
    case "zugeordnet":
      return z.von ? satz("Zuordnung: {kennzeichen} von {von} an {an} übergeben", "ok")
        : satz("Zuordnung: {kennzeichen} ist jetzt {an} zugeordnet", "ok");
    case "freigegeben":
      return satz("Zuordnung beendet: {kennzeichen} ist nicht mehr {von} zugeordnet", "ok");
    case "unveraendert":
      return z.an ? satz("Zuordnung unverändert: {kennzeichen} bleibt bei {an}", "ok") : null;
    case "kein_recht":
      return z.an
        ? satz("Protokoll gespeichert — die Zuordnung von {kennzeichen} an {an} braucht jemanden mit Schreibrecht „Fuhrpark“", "warn")
        : satz("Protokoll gespeichert — die Freigabe von {kennzeichen} braucht jemanden mit Schreibrecht „Fuhrpark“", "warn");
    case "ohne_mitarbeiter":
      return satz("Protokoll gespeichert — {an} steht nicht in der Mitarbeiterliste: die Zuordnung von {kennzeichen} bitte im Tab „Zuordnung“ setzen", "warn");
    case "fehlgeschlagen":
      return satz("Protokoll gespeichert — Zuordnung von {kennzeichen} nicht geändert: {grund}", "warn");
    default: return null;
  }
}

// Audit métier 10.11.2026 (tank-fuhrpark m2) — UNE seule échelle de couleur pour le TÜV : celle de la TÜV-Ampel
// (`tuevInfo` : orange ≤ 30 · rot ≤ 7 ou dépassé). Le radar « TÜV & Wartung » garde sa FENÊTRE d'anticipation
// (J-60, `wartungFaellig`) ; un véhicule qui n'y est que pour le rappel (31–60 j) est gris, pas orange.
export function tuevAmpelFarbe(tuevBis, now = new Date()) {
  const t = tuevInfo(tuevBis, now);
  if (!t) return "grau";
  return t.farbe === "gruen" ? "grau" : t.farbe;
}
