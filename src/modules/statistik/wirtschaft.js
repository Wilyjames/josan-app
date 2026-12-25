// ============================================================
//  BAUSTELLEN-WIRTSCHAFTLICHKEIT — Konzept 07.08 (docs/KONZEPT-
//  STATISTIK-2026-08-07.md), logique PURE. Le module répond à quatre
//  questions : quels coûts, bien affectés ? rentable ? quelles décisions
//  pour revenir au vert ?
//
//  Rien ici ne lit le stockage : l'appelant apporte les positions déjà
//  collectées (sammler.js + rentabilitaetJeBaustelle) — règle 19 : pas
//  une deuxième saisie. La SIMULATION (§L) est pure par construction :
//  elle rend un nouveau calcul, jamais une écriture.
// ============================================================
import { clean, euro, prozent, zahlAusDe } from "../../lib/format.js"; import { anteilDerRechnung, restNetto } from "../../lib/geld.js"; import { schalterAn as eingSchalterAn } from "../../lib/schalterKarte.js";   // M2 hotfix marge : la part d'une facture, une seule règle · ST-17 : lecteur statistik:eingang_gedeckelt
// 30.09.2026 · §E1 (update 9, Wortlaut 219) — la SEMAINE ISO et la MÉDIANE
// viennent de leur domicile unique : `lib/dates.js` et `statistik/logic.js`.
// Une seconde copie de l'une ou de l'autre finit toujours par diverger, et
// c'est précisément la médiane qui décide ici si un chantier est « au-dessus
// des autres » — deux médianes, deux verdicts.
import { isoWeek, isoDay, tagStart, monatZahl } from "../../lib/dates.js"; import { schalterAn as wirtSchalterAn } from "../../lib/schalterKarte.js";   // ST-02 (train 41) : statistik.entscheidung_frist_pflicht
import { kostenVollAn } from "./kostenVoll1224.js"; import { ohneText } from "./quellenGelesen1224.js"; import { KAT_LABEL } from "./kostenKategorien.js"; import { median, inPeriode, positionenDerPeriode, expandRecurring, kostenHorizont } from "./logic.js";
import { VERLAUF_EHRLICH_SCHALTER, WIRTSCHAFT_SIGNAL_TAGE, WIRTSCHAFT_OHNE_TAG, wirtschaftBasisText } from "../../lib/zwilling/verlaufEhrlichText.js";   // Z1 V394 (13.12) : clé zwilling:verlauf_ehrlich_1213, lue par le lecteur de la carte (AUS : la ligne d'hier)

const R2 = (x) => Math.round((+x || 0) * 100) / 100;

/* ------------------------------------------------------------
 *  BUGS-947 · S189-4 / S190-2 — UN NOMBRE ALLEMAND SE LIT AVEC UN ANALYSEUR,
 *  PAS AVEC `+x`. LA LECTURE A DEMENAGE.
 *
 *  `+"1.150,50"` vaut NaN, `NaN || 0` vaut 0, et ce zero s enregistrait
 *  comme une MESURE. La regle n a pas bouge — une absence et un zero ne
 *  disent pas la meme chose, donc ce qui n est pas un nombre rend `null`,
 *  jamais 0 — mais la FONCTION, elle, a bouge : trois lots l avaient
 *  recopiee le meme jour, faute d avoir le droit de toucher `src/lib/**`.
 *  Elle vit maintenant dans `src/lib/format.js`, avec son histoire et le
 *  pourquoi de son nom (un `zahlDe` prive de `kraftstoff` fait l INVERSE).
 *  Une seule lecture pour les 57 points d appel.
 * ---------------------------------------------------------- */

// ------------------------------------------------------------
//  §E — L'IDENTIFIANT ÉCONOMIQUE STABLE : un coût = une identité.
//  kostenart + quellmodul + quellobjektId + zeitraum + baustelleId.
// ------------------------------------------------------------
export function kostenId({ kostenart, quellmodul, quellobjektId, zeitraum, baustelleId } = {}) {
  return [clean(kostenart) || "?", clean(quellmodul) || "?",
    clean(quellobjektId) || "?", clean(zeitraum) || "?",
    clean(baustelleId) || "-"].join("|").toLowerCase();
}

/** §E — deux positions qui SEMBLENT être le même coût : même source
 *  (module+objet) sous deux katégories, ou même art+période+Baustelle au
 *  même montant depuis deux modules. Alerte, jamais suppression muette. */
export function doppelVerdacht(positionen = []) {
  const out = [];
  // §E — l'identité économique composite : la MÊME identité portée par deux
  // positions différentes est un double certain, pas un soupçon.
  const jeIdent = new Map();
  for (const p of positionen || []) {
    if (!p || !p.id) continue;
    const ident = kostenId({ kostenart: p.kategorie, quellmodul: p.quelle,
      quellobjektId: p.quelleId || p.quellobjektId,
      zeitraum: String(p.datum || "").slice(0, 7), baustelleId: p.baustelle });
    if (ident.includes("|?|")) continue;            // identité incomplète : rien à jurer
    if (!jeIdent.has(ident)) jeIdent.set(ident, []);
    jeIdent.get(ident).push(p);
  }
  // 24.12.2026, Gegenprobe E6 : ein Haus mit zwei Bewohnern und einem leeren Platz gibt drei Positionen mit derselben
  // Haus-Nummer. Das sind TEILE einer Rechnung, kein Doppel. Sie zählen hier nicht.
  const teil = (p) => !!(p.belegung || p.leerstand || /(^|:)zuordnung:/.test(String(p.id)));
  for (const [ident, alle] of jeIdent) {
    const liste = alle.filter((p) => !teil(p));
    if (!liste.length) continue;
    const ids = [...new Set(liste.map((p) => p.id))];
    if (ids.length > 1)
      out.push({ typ: "gleiche_identitaet", quelle: ident, positionen: ids,
        text: `${KAT_LABEL[liste[0].kategorie] || liste[0].kategorie} · ${euro(liste[0].betrag)}${clean(liste[0].baustelle) ? ` · ${clean(liste[0].baustelle)}` : ""} · ${monatZahl(liste[0].datum)}: ${ids.length === 2 ? "zwei" : ids.length} Positionen aus derselben Quelle, für denselben Monat und dieselbe Baustelle — sicher doppelt.` });
  }
  const jeQuelle = new Map();
  for (const p of positionen || []) {
    if (!p) continue;
    const q = (clean(p.quelle) || "?") + "|" + (clean(p.quelleId || p.quellobjektId) || "?");
    if (q.includes("|?")) continue;                 // sans objet source, rien à comparer
    if (!jeQuelle.has(q)) jeQuelle.set(q, []);
    jeQuelle.get(q).push(p);
  }
  for (const [q, liste] of jeQuelle) {
    const arten = new Set(liste.map((p) => clean(p.kategorie)));
    if (liste.length > 1 && arten.size > 1)
      out.push({ typ: "gleiche_quelle", quelle: q,
        positionen: liste.map((p) => p.id),
        text: `Gleiche Quelle in ${arten.size} Kategorien (${[...arten].map((a) => KAT_LABEL[a] || a).join(", ")}) — doppelt?` });
  }
  // même mois + même Baustelle NOMMÉE + même montant, sources différentes —
  // même à travers DEUX catégories (§E : « Tankbeleg dans Kraftstoff ET dans
  // une Rechnung »). Sans Baustelle, pas de rapprochement : trop de bruit.
  const jeForm = new Map();
  for (const p of positionen || []) {
    if (!p || !(+p.betrag > 0) || !clean(p.baustelle)) continue;
    const k = [String(p.datum || "").slice(0, 7),
      clean(p.baustelle).toLowerCase(), R2(p.betrag)].join("|");
    if (!jeForm.has(k)) jeForm.set(k, []);
    jeForm.get(k).push(p);
  }
  for (const liste of jeForm.values()) {
    const quellen = new Set(liste.map((p) => clean(p.quelle)));
    if (liste.length > 1 && quellen.size > 1) {
      const arten = [...new Set(liste.map((p) => clean(p.kategorie)))];
      out.push({ typ: "gleicher_betrag", positionen: liste.map((p) => p.id),
        text: `${arten.join("/")} · ${euro(liste[0].betrag)} zweimal im selben Monat auf ${liste[0].baustelle} (${[...quellen].join(" + ")}) — doppelt?` });
    }
  }

  // Gegenprobe A3 (24.12.2026) : ein Kosten von Hand (Miete, Leasing, Schulung), den eine Abteilung schon meldet. Einer von beiden nennt keine Baustelle :
  // gleiche Art, gleicher Monat, gleicher Betrag, zwei Quellen. Nur ein Hinweis, nichts wird gelöscht.
  if (kostenVollAn()) {
    const herkunft = (p) => clean(p.quelle) || (p.eigen ? "eigene Kosten" : clean(p.erstelltRolle) || "?"), jeArt = new Map(), schon = new Set(out.flatMap((x) => x.positionen));
    for (const p of positionen || []) {
      if (!p || !p.id || !(+p.betrag > 0) || !p.datum || teil(p) || schon.has(p.id)) continue;
      const k = [String(p.datum).slice(0, 7), p.kategorie === "frei" ? `frei:${clean(p.kategorieFrei).toLowerCase()}` : clean(p.kategorie), R2(p.betrag)].join("|"); jeArt.set(k, [...(jeArt.get(k) || []), p]);
    }
    for (const l of jeArt.values()) {
      const vonHand = l.filter((p) => p.eigen), andere = l.filter((p) => !p.eigen && vonHand.some((h) => herkunft(h) !== herkunft(p) && (!clean(h.baustelle) || !clean(p.baustelle))));
      if (vonHand.length && andere.length) out.push({ typ: "von_hand_und_abteilung", positionen: [...vonHand, ...andere].map((p) => p.id),
        text: `${KAT_LABEL[l[0].kategorie] || clean(l[0].kategorieFrei) || l[0].kategorie} · ${euro(l[0].betrag)} · ${monatZahl(l[0].datum)}: von Hand erfasst und aus der Abteilung, doppelt?` });
    }
  }

  // ------------------------------------------------------------
  //  11.08 · DÉFAUT n°78 — LA SAISIE MANUELLE EN DOUBLE N'ÉTAIT JAMAIS VUE.
  //
  //  Les trois passes ci-dessus rapprochent des positions VENUES D'UN MODULE :
  //  elles s'appuient toutes sur `quelle`/`quelleId`, et écartent d'emblée ce
  //  qui n'en a pas (« identité incomplète : rien à jurer »). Prudence juste —
  //  mais elle laissait dehors le double comptage le PLUS banal : quelqu'un
  //  saisit deux fois la même facture à la main.
  //
  //  Mesuré à l'écran le 11.08 : deux coûts `fremdleistung` de 777,00 €, même
  //  date, même libellé, saisis coup sur coup. Le cockpit n'a rien dit — et
  //  les 1554 € sont partis dans la répartition comme s'ils étaient deux
  //  charges distinctes.
  //
  //  C'est un SOUPÇON, pas une certitude : une maison peut réellement payer
  //  deux fois le même montant le même jour. D'où le mot « doppelt? », et
  //  d'où le fait qu'on ne supprime rien — on montre, l'humain tranche.
  // ------------------------------------------------------------
  const jeHand = new Map();
  for (const p of positionen || []) {
    if (!p || !p.id || !(+p.betrag > 0)) continue;
    // Uniquement ce que les passes précédentes ne peuvent pas juger : sans
    // source, elles passent leur chemin. Avec source, elles ont déjà tranché.
    if (clean(p.quelle) || clean(p.quelleId || p.quellobjektId)) continue;
    const k = [clean(p.kategorie).toLowerCase(), R2(p.betrag),
      String(p.datum || "").slice(0, 10),
      clean(p.bezeichnung).toLowerCase()].join("|");
    if (!jeHand.has(k)) jeHand.set(k, []);
    jeHand.get(k).push(p);
  }
  for (const liste of jeHand.values()) {
    if (liste.length < 2) continue;
    const p = liste[0];
    out.push({ typ: "gleiche_handerfassung", positionen: liste.map((x) => x.id),
      text: `${clean(p.bezeichnung) || clean(p.kategorie)} · ${euro(p.betrag)} — `
        + `${liste.length}× von Hand am selben Tag erfasst (${String(p.datum || "").slice(0, 10)}) — doppelt?` });
  }
  return out;
}

// ------------------------------------------------------------
//  §H — GRÜN, ORANGE, ROT : seuils RÉGLABLES, jamais en dur. Le statut
//  écoute la marge ET la Prognose (§H : « une Baustelle encore rentable
//  peut être rouge si sa Prognose montre une perte certaine »)
//  ET la qualité des données (règle 11 : verte incomplète = provisoire).
// ------------------------------------------------------------
export const WIRTSCHAFT_REGELN_STANDARD = {
  margeGruen: 12,          // % — au-dessus : vert
  margeOrange: 5,          // % — en-dessous : rouge
  qualitaetMin: 70,        // % — sous ce niveau, un vert devient provisoire
  verwaltungMethode: "keine",   // §B.9 : keine | prozent_erloes | je_schicht | je_monat
  verwaltungWert: 0,
  prognoseHorizontTage: 30,
};
export const wirtschaftRegelnMitStandard = (r) => ({ ...WIRTSCHAFT_REGELN_STANDARD, ...(r || {}) });

export function baustellenStatus({ marge = null, prognoseMarge = null,
  datenQualitaet = null, regeln = null, lohnVorlaeufig = 0, ohne = "" } = {}) {   // ba-07 F7 : `lohnVorlaeufig` = Schichten dont la paie ne compte pas encore le Lohn
  const R = wirtschaftRegelnMitStandard(regeln);
  const gruende = [];
  let stufe = "gruen";
  if (marge == null) { stufe = "unvollstaendig"; gruende.push("keine Marge berechenbar — Daten fehlen"); }
  else if (marge < R.margeOrange) { stufe = "rot"; gruende.push(`Marge ${prozent(marge)} unter ${prozent(R.margeOrange)}`); }
  else if (marge < R.margeGruen) { stufe = "orange"; gruende.push(`Marge ${prozent(marge)} unter ${prozent(R.margeGruen)}`); }
  // la Prognose peut DÉGRADER, jamais embellir (§H).
  if (prognoseMarge != null && prognoseMarge < R.margeOrange && stufe !== "rot") {
    stufe = "rot"; gruende.push(`Prognose ${prozent(prognoseMarge)} — Verlust absehbar`);
  } else if (prognoseMarge != null && prognoseMarge < R.margeGruen && stufe === "gruen") {
    stufe = "orange"; gruende.push(`Prognose ${prozent(prognoseMarge)} unter Ziel`);
  }
  const provisorisch = (datenQualitaet != null && datenQualitaet < R.qualitaetMin) || lohnVorlaeufig > 0;   // ba-07 F7 : un Lohn inconnu n'est jamais 0 € (G15 GESAMT-K4)
  if (datenQualitaet != null && datenQualitaet < R.qualitaetMin) gruende.push(`Datenqualität ${prozent(datenQualitaet)} — Bild unvollständig`); if (lohnVorlaeufig > 0) { if (stufe === "gruen") stufe = "unvollstaendig"; gruende.push(`${lohnVorlaeufig} Schichten nicht bestätigt — Lohn vorläufig`); }
  if (ohne) { if (stufe !== "rot") stufe = "unvollstaendig"; gruende.push(`${ohne} gerechnet — Kosten zu niedrig`); return { stufe, provisorisch: true, gruende }; }   /* 24.12. : eine Kostenquelle ist nicht gelesen — die Marge kann nur schlechter sein : Rot bleibt Rot, Grün und Orange sind nicht bewiesen. */ return { stufe, provisorisch, gruende };
}

// ------------------------------------------------------------
//  §G — PROGNOSE ZUM PROJEKTENDE : le rythme des coûts déjà courus,
//  projeté sur ce qui reste — plus les Restkosten connus. Une PROJECTION
//  assumée, marquée comme telle (§O : Geschätzt), jamais un fait.
// ------------------------------------------------------------
// ============================================================
//  12.08 · DÉFAUT n°92 — LA PROGNOSE LISAIT TROIS CHAMPS QUI N'EXISTENT
//  SUR AUCUN PROJET.
//
//  Le commentaire disait l'intention : « la Prognose vit sur les PROJEKTE
//  réels : leur période donne le couru et le restant ». Le câblage, lui,
//  lisait `p.baustelle`, `p.von` et `p.bis`.
//
//  Or un projet stocké porte `zeitraum: { von, bis }` — et **aucun champ
//  `baustelle`** : il rassemble ses chantiers par Projekt-Nr et A-Nummern,
//  c'est écrit dans son propre écran. Les trois lectures tombaient donc
//  toujours à vide.
//
//  Conséquence mesurée : la colonne Prognose affichait « — » sur les sept
//  lignes, et j'ai d'abord cru à la règle « pas de prévision sans base
//  réelle ». La règle est juste ; ce n'est pas elle qui parlait. **Aucune
//  donnée, quelle qu'elle soit, n'aurait pu allumer cette colonne.**
//
//  Troisième forme de défaut du projet : la règle est juste, elle est lue —
//  mais rien ne l'appelle jamais.
// ============================================================

/** Les périodes de projet, ramenées à leurs Baustellen. Le rattachement suit
 *  les trois voies que le projet revendique lui-même, dans cet ordre :
 *    1. `baustellen[]` — celles qu'un humain lui a assignées à la main
 *       (« Baustelle von Hand zuordnen ») : le plus explicite gagne ;
 *    2. ses A-Nummern ;
 *    3. son titre, quand une Baustelle le porte.
 *  Oublier la première aurait refait le n°92 sous une autre forme : une
 *  assignation qu'on saisit et que personne ne lit.
 *  `heute` est injecté pour qu'un banc puisse se placer dans le temps.
 *  Retour : { [baustelle-normalisée]: { tageGelaufen, tageRest } }. */
export function projektZeitraeume({ projekte = [], zeilen = [], heute = new Date(), fenster = null } = {}) {
  const by = Object.create(null);
  const norm = (x) => clean(x).toLowerCase();
  for (const p of projekte || []) {
    const von = clean(p && p.zeitraum && p.zeitraum.von);
    const bis = clean(p && p.zeitraum && p.zeitraum.bis);
    if (!von || !bis) continue;
    const dVon = new Date(von + "T00:00:00"), dBis = new Date(bis + "T23:59:59");
    if (isNaN(dVon) || isNaN(dBis)) continue;
    const gelaufen = Math.max(0, Math.round((heute - dVon) / 86400000));
    const rest = Math.max(0, Math.round((dBis - heute) / 86400000));
    // Un projet fini n'a plus de « reste » : sa Prognose serait son Ist.
    if (!(gelaufen > 0 && rest > 0)) continue;
    // 24.12.2026, Gegenprobe E4 : die Kosten der Zeile gelten für den gewählten Zeitraum (`fenster`), die Tage zählten
    // aber seit Projektbeginn. `tageImFenster` = die Tage des Projekts, die IM Zeitraum schon gelaufen sind : der Takt
    // (Kosten je Tag) wird mit denselben Tagen gerechnet wie die Kosten. Ohne `fenster` : wie bisher.
    let imFenster = null;
    if (fenster && fenster.von && fenster.bis) {
      const fVon = new Date(fenster.von + "T00:00:00"), fBis = new Date(fenster.bis + "T23:59:59");
      if (!isNaN(fVon) && !isNaN(fBis)) imFenster = Math.max(0, Math.round((Math.min(heute, fBis) - Math.max(dVon, fVon)) / 86400000));
    }
    const anrs = new Set((p.anrs || []).map(norm).filter(Boolean));
    const zugeordnet = new Set((p.baustellen || []).map(norm).filter(Boolean));
    const titel = norm(p.titel);
    for (const z of zeilen || []) {
      const k = norm(z && z.baustelle);
      if (!k) continue;
      const trifft = zugeordnet.has(k)
        || (clean(z.anr) && anrs.has(norm(z.anr)))
        || (titel && k === titel);
      if (!trifft) continue;
      // ============================================================
      //  BUGS-947 · S192-5 — LE DERNIER PROJET DE LA LISTE GAGNAIT.
      //
      //  `by[k] = …` écrasait : quand DEUX projets en cours touchent la même
      //  Baustelle (un projet-cadre et un lot, deux tronçons d'une même
      //  rue), la Prognose de ce chantier prenait les jours du projet lu en
      //  DERNIER. Autrement dit elle dépendait de l'ordre de
      //  `state:projekte` — une prévision qui change quand on réordonne une
      //  liste n'est pas une prévision — et rien ne le signalait.
      //
      //  ON FUSIONNE, et dans le sens qui ne raccourcit rien : le plus de
      //  jours DÉJÀ courus (la base du taux journalier est la plus large) et
      //  le plus de jours RESTANTS (l'engagement le plus long). Et le cas se
      //  NOMME, comme `budgetAbweichung` nomme les siens : `projekte` compte
      //  ceux qui ont contribué, pour qu'un écran puisse le dire au lieu de
      //  servir un chiffre dont personne ne connaît la source.
      // ============================================================
      const da = by[k];
      by[k] = da
        ? { tageGelaufen: Math.max(da.tageGelaufen, gelaufen),
          tageRest: Math.max(da.tageRest, rest),
          projekte: (da.projekte || 1) + 1, mehrdeutig: true,
          ...(imFenster != null || da.tageImFenster != null ? { tageImFenster: Math.max(da.tageImFenster || 0, imFenster || 0) } : {}) }
        : { tageGelaufen: gelaufen, tageRest: rest, projekte: 1, ...(imFenster != null ? { tageImFenster: imFenster } : {}) };
    }
  }
  return by;
}

export function prognoseRechnen({ erloesIst = 0, erloesOffen = 0, kostenIst = 0,
  restKosten = 0, tageGelaufen = 0, tageRest = 0, tageBasis = null } = {}) {
  // 27.10.2026 R3.3 Inhaber-Entscheid (Etappe 2, 2) : la Prognose est SYMÉTRIQUE.
  // Le rythme couru se projette sur ce qui reste — pour les coûts ET pour les
  // Erlöse (§G). Projeter les seuls coûts rougissait toute Baustelle à mi-course
  // (100k Erlös / 80k Kosten à 50 % : −60 % au lieu de 20 %). Les montants connus
  // une fois (Forderungen offen, Restkosten) restent chacun de leur côté.
  // E4 (24.12.2026) : `tageBasis` = die Tage, für die `kostenIst` und `erloesIst` wirklich gelten (der gewählte Zeitraum).
  // Mit ihr wird der Takt auf das GANZE Projekt gelegt (gelaufen + Rest) : Monat und Jahr sagen bei gleichem Takt dasselbe.
  // Ohne sie (null) : wie bisher, Ist + Takt mal Resttage.
  const mitBasis = tageBasis != null, basis = mitBasis ? +tageBasis || 0 : tageGelaufen;
  const laeuft = tageGelaufen > 0 && tageRest > 0 && basis > 0;
  const hoch = (ist) => (!laeuft ? 0 : mitBasis ? (ist / basis) * (tageGelaufen + tageRest) - ist : (ist / tageGelaufen) * tageRest);
  const lauf = hoch(kostenIst);
  const laufErloes = hoch(erloesIst);
  const kostenEnde = R2(kostenIst + restKosten + lauf);
  const erloesEnde = R2(erloesIst + erloesOffen + laufErloes);
  const ergebnis = R2(erloesEnde - kostenEnde);
  return { erloesEnde, kostenEnde, ergebnis,
    marge: erloesEnde > 0 ? R2(ergebnis / erloesEnde * 100) : null,
    art: "geschaetzt" };
}

// ------------------------------------------------------------
//  §I — L'ANALYSE DES CAUSES : chaque écart Plan→Ist par Kostenart,
//  trié du plus lourd, cause principale nommée. `zeilen` :
//  [{kostenart, soll, ist, offen?, hinweis?}].
// ------------------------------------------------------------
export function ursachenAnalyse({ zeilen = [], erloesOffen = 0, erloesGruende = [] } = {}) {
  const ursachen = [];
  for (const z of zeilen || []) {
    const abw = R2((+z.ist || 0) - (+z.soll || 0));
    if (abw <= 0) continue;
    // Sans Soll/médiane, « über Plan » serait un mensonge — on dit ce qu'on
    // sait : le montant existe, la base de comparaison manque.
    const ohneBasis = !!z.unsicher && !(+z.soll > 0);
    ursachen.push({ bereich: z.kostenart, abweichung: abw,
      text: ohneBasis
        ? `${z.kostenart}: ${euro(abw)} — ohne Vergleichsbasis`
        : `${z.kostenart}: +${euro(abw)} über Plan${z.hinweis ? " — " + z.hinweis : ""}`,
      art: z.strukturell ? "strukturell" : "punktuell",
      unsicher: !!z.unsicher });
  }
  if (erloesOffen > 0)
    ursachen.push({ bereich: "Erlöse", abweichung: R2(erloesOffen),
      text: `Erlöse: ${euro(erloesOffen)} nicht gesichert${erloesGruende.length ? " — " + erloesGruende.join(", ") : ""}`,
      art: "punktuell", unsicher: false });
  ursachen.sort((a, b) => b.abweichung - a.abweichung);
  return ursachen.map((u, i) => ({ ...u, rang: i === 0 ? "hauptursache" : "nebenursache" }));
}

// ------------------------------------------------------------
//  §L — LE SIMULATEUR : « que se passe-t-il si… ». Entrée = l'état réel
//  (lecture seule) + une liste de mesures ; sortie = nouveau Ergebnis,
//  nouvelle marge, nouveau statut. `massnahmen` :
//  [{label, kostenDelta?, erloesDelta?}] — négatif = économie.
// ------------------------------------------------------------
export function simulation({ erloes = 0, kosten = 0, massnahmen = [],
  datenQualitaet = null, regeln = null } = {}) {
  let k = +kosten || 0, e = +erloes || 0;
  const schritte = [];
  for (const m of massnahmen || []) {
    k = R2(k + (+m.kostenDelta || 0));
    e = R2(e + (+m.erloesDelta || 0));
    const erg = R2(e - k);
    const marge = e > 0 ? R2(erg / e * 100) : null;
    schritte.push({ label: m.label || "Maßnahme", ergebnis: erg, marge,
      status: baustellenStatus({ marge, datenQualitaet, regeln }).stufe });
  }
  const ergebnis = R2(e - k);
  const marge = e > 0 ? R2(ergebnis / e * 100) : null;
  return { vorher: { ergebnis: R2(erloes - kosten),
      marge: erloes > 0 ? R2((erloes - kosten) / erloes * 100) : null },
    nachher: { erloes: e, kosten: k, ergebnis, marge,
      status: baustellenStatus({ marge, datenQualitaet, regeln }).stufe },
    schritte };
}

// ------------------------------------------------------------
//  §O — DATENQUALITÄT : combien du tableau est FERME ? Chaque manque
//  nommé pèse ; le pourcentage dit ce qu'on sait, la liste dit ce qui
//  manque. `fehlend` : [{text, gewicht?}] (gewicht 1 par défaut).
// ------------------------------------------------------------
export function datenQualitaet({ fehlend = [], basisGewicht = 20 } = {}) {
  const last = (fehlend || []).reduce((s, f) => s + (+f.gewicht || 1), 0);
  const prozent = Math.max(0, Math.round((1 - last / Math.max(basisGewicht, last || 1)) * 100));
  return { prozent, fehlend: (fehlend || []).map((f) => f.text) };
}

// ------------------------------------------------------------
//  §K — LE SUIVI DES DÉCISIONS : les huit statuts du concept, et la
//  mesure « prévu contre obtenu » qui dit si une décision MARCHE.
// ------------------------------------------------------------
export const ENTSCHEIDUNG_STATUS = ["Vorgeschlagen", "In Prüfung", "Entschieden",
  "In Umsetzung", "Umgesetzt", "Abgelehnt", "Wirkung bestätigt", "Ohne Wirkung"]; export const ENTSCHEIDUNG_GESCHLOSSEN = ["Abgelehnt", "Wirkung bestätigt", "Ohne Wirkung"];   // statistik W3 : UNE liste des statuts clos (Cockpit ET Wirtschaftsbuch)

export function entscheidungFehler(e) {
  if (!clean(e && e.problem)) return "Problem ist Pflicht";
  if (!clean(e && e.massnahme)) return "Maßnahme (Entscheidung) ist Pflicht";
  if (!clean(e && e.verantwortlich)) return "Verantwortlicher ist Pflicht (Regel 14)";
  if (!clean(e && e.baustelle)) return "Baustelle ist Pflicht";
  if (entscheidungFristPflichtAn() && !clean(e && e.frist)) return "Frist ist Pflicht (K20.15)"; return null;   // ST-02 (QCM K20.15, propriétaire : « échéance obligatoire, effet attendu facultatif ») : sous EIN, une mesure sans Frist n'entre pas (elle ne serait jamais überfällig) ; le potentiel reste facultatif
}
export const ENTSCHEIDUNG_FRIST_PFLICHT_SCHALTER = "statistik.entscheidung_frist_pflicht"; export function entscheidungFristPflichtAn() { try { return wirtSchalterAn(ENTSCHEIDUNG_FRIST_PFLICHT_SCHALTER); } catch { return false; } }
/** La Wirkung : obtenu contre prévu — au moins 60 % du prévu = bestätigt. */
export function wirkungBewerten({ geplant = 0, erreicht = null } = {}) {
  if (erreicht == null) return { urteil: "offen", quote: null };
  const g = +geplant || 0;
  const quote = g > 0 ? R2(erreicht / g * 100) : null;
  // Sans potentiel chiffré au départ, un effet mesuré POSITIF reste un
  // effet — on ne le condamne pas faute de plan.
  if (!(g > 0)) return { urteil: +erreicht > 0 ? "Wirkung bestätigt" : "Ohne Wirkung", quote };
  return { urteil: erreicht >= g * 0.6 ? "Wirkung bestätigt" : "Ohne Wirkung", quote };
}


// ------------------------------------------------------------
//  §M — LE TABLEAU DE PILOTAGE : chaque ligne de rentabilité reçoit son
//  statut, sa Prognose, son potentiel de décisions et son ordre — rouges
//  d'abord, puis orange, puis données incomplètes, puis vertes.
//  Entrées : les `zeilen` de rentabilitaetJeBaustelle (règle 19 : on ne
//  recompte rien), les décisions (§K), les règles (§H), et par Baustelle
//  l'optionnel : Erlöse offen, Restkosten, temps couru/restant, manques.
// ------------------------------------------------------------
export function pilotUebersicht({ zeilen = [], entscheidungen = [], regeln = null,
  erloesOffenBy = {}, restKostenBy = {}, zeitraumBy = {}, fehlendBy = {} } = {}) {
  const R = wirtschaftRegelnMitStandard(regeln);
  const key = (b) => clean(b).toLowerCase();
  // Lookup sûr : une Baustelle nommée « constructor » ne doit pas lire le
  // prototype ; la clé se cherche normalisée PUIS telle quelle.
  const hol = (obj, k, roh) => {
    if (obj && Object.prototype.hasOwnProperty.call(obj, k)) return obj[k];
    if (obj && Object.prototype.hasOwnProperty.call(obj, roh)) return obj[roh];
    return undefined;
  };
  const offeneJeBaustelle = new Map();
  for (const e of entscheidungen || []) {
    if (ENTSCHEIDUNG_GESCHLOSSEN.includes(e.status)) continue;
    const k = key(e.baustelle);
    if (!offeneJeBaustelle.has(k)) offeneJeBaustelle.set(k, { anzahl: 0, potenzial: 0 });
    const o = offeneJeBaustelle.get(k);
    o.anzahl += 1;
    o.potenzial = R2(o.potenzial + (+e.potenzialKosten || 0) + (+e.potenzialErloes || 0));
  }
  const rows = (zeilen || []).map((z) => {
    const k = key(z.baustelle);
    const erloesOffen = +hol(erloesOffenBy, k, z.baustelle) || 0;
    const restKosten = +hol(restKostenBy, k, z.baustelle) || 0;
    const zeit = hol(zeitraumBy, k, z.baustelle) || null;
    const offenDazu = z.margeBasis === "rechnung" ? Math.max(0, R2(erloesOffen - (+z.zuKassieren || 0))) : erloesOffen;   // Z2, 25.12.2026 : steht der Erlös schon auf Rechnungen, ist ihr offener Rest darin ; dazu kommt nur, was aus anderer Zeit offen ist
    const prognose = prognoseRechnen({ erloesIst: z.erloes, erloesOffen: offenDazu,
      kostenIst: z.kosten, restKosten,
      tageGelaufen: zeit ? +zeit.tageGelaufen || 0 : 0,
      tageRest: zeit ? +zeit.tageRest || 0 : 0,
      tageBasis: zeit && zeit.tageImFenster != null ? +zeit.tageImFenster || 0 : null });
    const qualitaet = datenQualitaet({ fehlend: hol(fehlendBy, k, z.baustelle) || [] });
    // La Prognose ne compte comme signal que si elle a une vraie base
    // (temps restant connu ou Erlöse/Restkosten ouverts renseignés).
    // Z1 V394 (13.12, clé zwilling:verlauf_ehrlich_1213) : la Prognose se montre dès le premier jour couru et dit sa base
    // (ordre du Chef, 24.12.2026 ; hier : 14 jours). La couleur et la cloche ne la suivent qu'à partir de WIRTSCHAFT_SIGNAL_TAGE jours. AUS : hier.
    // E4 (24.12.2026) : die Basis, die der Schirm nennt (« aus N gelaufenen Tagen »), sind die Tage des gewählten Zeitraums : dieselben, mit denen der Takt gerechnet ist.
    const tageBasis = zeit && (+zeit.tageRest || 0) > 0 && wirtSchalterAn(VERLAUF_EHRLICH_SCHALTER) ? Math.max(0, +(zeit.tageImFenster != null ? zeit.tageImFenster : zeit.tageGelaufen) || 0) : null, zuKurz = tageBasis === 0, ohneSignal = tageBasis != null && tageBasis < WIRTSCHAFT_SIGNAL_TAGE;
    const prognoseAktiv = !zuKurz && (!!zeit || erloesOffen > 0 || restKosten > 0);
    const status = baustellenStatus({ marge: z.marge,
      prognoseMarge: prognoseAktiv && !ohneSignal ? prognose.marge : null,
      datenQualitaet: qualitaet.prozent, regeln: R, lohnVorlaeufig: (hol(fehlendBy, k, z.baustelle) || []).reduce((s, f) => s + (f && f.lohnVorlaeufig ? (+f.anzahl || 1) : 0), 0), ohne: ohneText(z) }); const lohnVorlaeufig = (hol(fehlendBy, k, z.baustelle) || []).reduce((s, f) => s + (f && f.lohnVorlaeufig ? (+f.anzahl || 1) : 0), 0);   // ba-07 F7
    const offen = offeneJeBaustelle.get(k) || { anzahl: 0, potenzial: 0 };
    return { ...z, status, prognose: prognoseAktiv ? prognose : null, ...(zuKurz ? { prognoseVerlauf: { tage: 0, text: WIRTSCHAFT_OHNE_TAG } } : tageBasis ? { prognoseBasis: { tage: tageBasis, text: wirtschaftBasisText(tageBasis), ...(ohneSignal ? { ohneSignal: true } : {}) } } : {}),
      erloesOffen, offenDazu, qualitaet, potenzial: offen.potenzial, entscheidungenOffen: offen.anzahl, lohnVorlaeufig };   // ba-07 F7 : la ligne porte le compte, l'alarme le lit
  });
  const rang = { rot: 0, orange: 1, unvollstaendig: 2, gruen: 3 };
  rows.sort((a, b) => (rang[a.status.stufe] - rang[b.status.stufe])
    || ((a.gewinn ?? 0) - (b.gewinn ?? 0)));
  return { rows,
    kennzahlen: {
      rot: rows.filter((r) => r.status.stufe === "rot").length,
      orange: rows.filter((r) => r.status.stufe === "orange").length,
      unvollstaendig: rows.filter((r) => r.status.stufe === "unvollstaendig").length,
      gruen: rows.filter((r) => r.status.stufe === "gruen").length,
      potenzialGesamt: R2(rows.reduce((s, r) => s + r.potenzial, 0)),
    } };
}

// ------------------------------------------------------------
//  §I (bis) — les causes SANS budget par poste : la comparaison à la
//  médiane des autres Baustellen (defizitAnalyse existante) devient des
//  zeilen d'ursachenAnalyse. `posten` : [{label, wert, median}].
// ------------------------------------------------------------
export function ursachenAusVergleich({ posten = [], erloesOffen = 0, erloesGruende = [] } = {}) {
  return ursachenAnalyse({
    zeilen: (posten || []).map((p) => ({ kostenart: p.label,
      soll: +p.median || 0, ist: +p.wert || 0,
      hinweis: p.median > 0 ? `Median vergleichbarer Baustellen: ${euro(p.median)}` : "",
      strukturell: p.median > 0 && p.wert >= p.median * 1.5,
      unsicher: !(p.median > 0) })),
    erloesOffen, erloesGruende });
}

// ------------------------------------------------------------
//  §P — LES ALERTES PRIORITAIRES : chacune mène à une décision ou à un
//  contrôle, jamais au vague. Rendues triées, prêtes pour la cloche
//  (l'écran les émet avec des ids déterministes).
// ------------------------------------------------------------
export function wirtschaftsAlarme({ rows = [], nichtZugeordnet = 0,
  offeneStundenText = "", regeln = null } = {}) {
  const R = wirtschaftRegelnMitStandard(regeln);
  const alarme = [];
  for (const r of rows || []) {
    if (r.prognose && !(r.prognoseBasis && r.prognoseBasis.ohneSignal) && r.prognose.marge != null && r.prognose.marge < R.margeOrange
      && r.marge != null && r.marge >= R.margeOrange)
      alarme.push({ typ: "prognose_rot", baustelle: r.baustelle, prio: "wichtig",
        text: `${r.baustelle}: aktuell ${prozent(r.marge)} Marge, aber die Prognose fällt auf ${prozent(r.prognose.marge)} — Gegensteuern jetzt.${r.ohne ? ` (${ohneText(r)})` : ""}` });
    if (r.status && r.status.stufe === "rot" && !r.entscheidungenOffen)
      alarme.push({ typ: "rot_ohne_entscheidung", baustelle: r.baustelle, prio: "wichtig",
        text: `${r.baustelle} ist rot, aber es gibt keine offene Entscheidung dazu.${r.ohne ? ` (${ohneText(r)})` : ""}` });
    if (r.erloesOffen > 0 && (!(r.erloes > 0) || r.erloesOffen >= r.erloes * 0.1))
      alarme.push({ typ: "erloes_offen", baustelle: r.baustelle, prio: "info",
        text: `${r.baustelle}: ${euro(r.erloesOffen)} Erlöse noch nicht gesichert.` });
    if (r.qualitaet && r.qualitaet.prozent < R.qualitaetMin)
      alarme.push({ typ: "daten_unvollstaendig", baustelle: r.baustelle, prio: "info",
        text: `${r.baustelle}: Datenqualität ${prozent(r.qualitaet.prozent)} — ${(r.qualitaet.fehlend || []).slice(0, 3).join(", ") || "Angaben fehlen"}.` }); else if (r.lohnVorlaeufig > 0) alarme.push({ typ: "lohn_vorlaeufig", baustelle: r.baustelle, prio: "info", text: `${r.baustelle}: ${r.lohnVorlaeufig} Schichten nicht bestätigt — Lohn vorläufig.` });   // ba-07 F7 (rejeu M1) : un Lohn vorläufig alarme même quand la qualité reste au-dessus du seuil
  }
  if (nichtZugeordnet > 0)
    alarme.push({ typ: "nicht_zugeordnet", baustelle: null, prio: "wichtig",
      text: `${euro(nichtZugeordnet)} Kosten sind keiner Baustelle zugeordnet — sie verschwinden nicht, sie warten (Regel 8).` });
  if (clean(offeneStundenText))
    alarme.push({ typ: "stunden_ohne_ln", baustelle: null, prio: "info", text: clean(offeneStundenText) });
  const prioRang = { wichtig: 0, info: 1 };
  return alarme.sort((a, b) => prioRang[a.prio] - prioRang[b.prio]);
}

// ------------------------------------------------------------
//  §B.9 — VERWALTUNGSKOSTEN par règle, jamais arbitraires : une position
//  DÉRIVÉE par Baustelle selon la méthode réglée (§H regeln). Id stable —
//  recalculée à chaque lecture, jamais dédoublée (règle 3).
// ------------------------------------------------------------
export function verwaltungsPauschale({ zeilen = [], regeln = null, monat = "",
  monate = 1, hatEchteVerwaltung = false } = {}) {
  const R = wirtschaftRegelnMitStandard(regeln);
  const wert = +R.verwaltungWert || 0;
  if (R.verwaltungMethode === "keine" || !(wert > 0)) return [];
  // Regel 3 : des Verwaltungskosten RÉELS déjà saisis dans la période
  // rendent la Pauschale muette — jamais les deux à la fois.
  if (hatEchteVerwaltung) return [];
  const out = [];
  // 24.12.2026, Gegenprobe E2 : « Betrag im Monat » ist EIN Betrag der Firma. Vorher bekam ihn JEDE Baustelle
  // (1.000 € im Monat, 3 Baustellen, ein Jahr : 36.000 € statt 12.000 €). Jetzt wird er verteilt : nach Schichten,
  // ohne Schichten zu gleichen Teilen. In Cent gerechnet, der Rest geht an die größte Baustelle : die Summe stimmt.
  const jeMonat = new Map();
  if (R.verwaltungMethode === "je_monat") {
    const liste = (zeilen || []).filter((z) => z && clean(z.baustelle));
    const gesamtCt = Math.round(wert * Math.max(+monate || 1, 0) * 100);
    const schichten = liste.reduce((s, z) => s + Math.max(+z.anzahl || 0, 0), 0);
    const gewicht = (z) => (schichten > 0 ? Math.max(+z.anzahl || 0, 0) : 1);
    const nenner = schichten > 0 ? schichten : liste.length;
    let verteilt = 0, groesste = null;
    for (const z of liste) {
      const ct = nenner > 0 ? Math.floor(gesamtCt * gewicht(z) / nenner) : 0;
      jeMonat.set(z, ct); verteilt += ct;
      if (gewicht(z) > 0 && (!groesste || gewicht(z) > gewicht(groesste))) groesste = z;
    }
    if (groesste) jeMonat.set(groesste, jeMonat.get(groesste) + (gesamtCt - verteilt));
  }
  for (const z of zeilen || []) {
    let betrag = 0;
    if (R.verwaltungMethode === "prozent_erloes") betrag = (+z.erloes || 0) * wert / 100;
    else if (R.verwaltungMethode === "je_schicht") betrag = (+z.anzahl || 0) * wert;
    else if (R.verwaltungMethode === "je_monat") betrag = (jeMonat.get(z) || 0) / 100;
    if (!(betrag > 0)) continue;
    out.push({ id: `verwaltung:pauschale:${clean(z.baustelle).toLowerCase()}:${monat || "gesamt"}`,
      kategorie: "verwaltung", baustelle: z.baustelle, betrag: R2(betrag),
      bezeichnung: `Verwaltung (${R.verwaltungMethode === "prozent_erloes" ? wert + " % vom Erlös"
        : R.verwaltungMethode === "je_schicht" ? euro(wert) + " je Schicht" : euro(wert) + " im Monat, verteilt"})`,
      quelle: "statistik_regel", erstelltRolle: "statistiker",
      pauschalisiert: true, abgeleitet: true });
  }
  return out;
}

// ============================================================
//  §E1 — L'ÉCRAN WIRTSCHAFT : LE DIAGNOSTIC QUI SE DÉMONTRE.
//
//  Concept de professionnalisation du 28.09.2026, update 9 (Wortlaut 219) :
//  « Defizitanalyse : diagnostic démontrable, pas seulement un score. »
//
//  CE QUE LE 07.08 AVAIT DÉJÀ, ET CE QUI MANQUAIT. Le bloc du haut sait
//  répartir, classer, prévoir et simuler. Il lui manquait la chose que
//  Proprietaire demande d'abord : dire de quoi il PARLE quand il parle d'argent.
//  Quatre manques mesurés sur la tête de branche, le 30.09 :
//
//   ① UN ZÉRO MUET. `row.erloes` vaut 0 aussi bien pour un chantier
//      réellement gratuit que pour un chantier dont la facture n'est pas
//      encore saisie. Le cockpit écrit « Erlöse fakturiert: 0,00 € » dans
//      les deux cas, et `defizitAnalyse` en tire « Kein Erlös zugeordnet ».
//      Quatre situations, un seul chiffre.
//
//   ② LE LIBELLÉ « FAKTURIERT » EST FAUX. Le chiffre qu'il nomme
//      (`WirtschaftCockpit.jsx:661`) vient de `buildGeld`, qui n'alloue que
//      `r.eingNetto` — l'ENCAISSÉ. Une facture émise et impayée n'y est pas.
//      L'écran dit donc « facturé » d'un chiffre qui dit « encaissé », et
//      l'écart entre les deux est justement ce qu'un patron veut voir.
//
//   ③ LA SOUSTRACTION DOUBLE. `defizitAnalyse` pose un levier
//      « erloes_fehlt » qui réclame TOUT `row.kosten`, puis un levier par
//      poste au-dessus de la médiane. Le même euro de Fremdleistung est
//      compté dans les deux : la somme des leviers dépasse le trou réel,
//      et un plan d'action bâti là-dessus promet plus qu'il n'existe.
//
//   ④ LE MOT « DÉFICIT » ARRIVE AVANT LA COMPLÉTUDE. Rien n'empêche
//      aujourd'hui d'appeler « defizit » un chantier dont la seule facture
//      n'est pas encore rentrée. Proprietaire : « signaler le niveau de
//      complétude avant d'appeler cela un déficit ».
//
//  CE BLOC RÉPOND AUX QUATRE, EN LOGIQUE PURE. Il ne lit aucun magasin, ne
//  pose aucune écriture, et n'invente aucune valeur : `null` n'est pas `0`,
//  « unbekannt » est un état, et un montant qui n'a pas été mesuré ne
//  descend JAMAIS dans une somme.
// ============================================================

/* ------------------------------------------------------------
 *  ① LES QUATRE ÉTATS D'UN MONTANT, ET LE DRAPEAU QUI DESCEND.
 *
 *  Concept : « `0 € réel`, `montant inconnu`, `donnée non affectée` et
 *  `facture en attente` sont quatre états, et le drapeau d'inconnu descend
 *  dans le moteur ».
 *
 *  DESCENDRE, c'est le mot important. Un total qui contient un inconnu
 *  n'est pas un total : c'est un plancher. `betragSumme` additionne donc
 *  ce qui est MESURÉ, compte à part ce qui ne l'est pas, et rend `fest:
 *  false` — l'écran n'a plus à deviner s'il peut écrire le chiffre tout
 *  seul. Une estimation reste possible (`schaetzwert`) mais vit dans son
 *  propre champ : elle ne se mélange jamais au ferme.
 * ---------------------------------------------------------- */

/** Les quatre états, dans l'ordre du concept. */
export const BETRAG_ZUSTAENDE = ["real", "unbekannt", "nicht_zugeordnet", "rechnung_offen"];

/** Le mot de chaque état. Clé de `tt()` : un état qui reste allemand ne se
 *  lit pas par les cinq langues de la maison. */
export const BETRAG_ZUSTAND_WORT = {
  real: "gemessen",
  unbekannt: "Betrag unbekannt",
  nicht_zugeordnet: "Daten nicht zugeordnet",
  rechnung_offen: "Rechnung ausstehend",
};

/** Ce qu'on ÉCRIT pour un poste. Un zéro mesuré se dit « 0 € real » et non
 *  « 0,00 € » : sur un écran de déficit, un zéro nu se lit comme une
 *  absence, et l'absence est un autre état. */
export function betragWort(p) {
  if (!p) return BETRAG_ZUSTAND_WORT.unbekannt;
  if (p.zustand !== "real") return BETRAG_ZUSTAND_WORT[p.zustand] || BETRAG_ZUSTAND_WORT.unbekannt;
  return +p.wert === 0 ? "0 € real" : euro(p.wert);
}

/** Un poste de montant qui SAIT ce qu'il est.
 *  `wert` n'existe que pour l'état `real` ; les autres portent au plus un
 *  `schaetzwert`, jamais confondu avec du ferme. */
export function betragPosten({ wert = null, zustand = null, schaetzwert = null,
  art = "", id = null, label = "", quelle = null, grund = "" } = {}) {
  const gewaehlt = BETRAG_ZUSTAENDE.includes(zustand) ? zustand
    : (wert == null ? "unbekannt" : "real");
  return {
    // `wert == null` et `wert === 0` sont DEUX choses : le premier n'entre
    // dans aucune somme, le second y entre pour zéro.
    wert: gewaehlt === "real" ? R2(wert) : null,
    schaetzwert: gewaehlt === "real" ? null
      : (schaetzwert == null || schaetzwert === "" ? null : R2(schaetzwert)),
    zustand: gewaehlt,
    art: clean(art) || null,
    id: clean(id) || null,
    label: clean(label) || null,
    quelle: clean(quelle) || null,
    grund: clean(grund) || null,
  };
}

/** La somme qui dit ce qu'elle ne sait pas.
 *  Rend `wert` (le ferme SEUL), `schaetzung` (ce que les états ouverts
 *  valent au mieux, à part), `fest` (aucun état ouvert), et la liste des
 *  postes par état — c'est elle que la descente par identifiants relit. */
export function betragSumme(posten = [], { titel = "", formel = "" } = {}) {
  const liste = (Array.isArray(posten) ? posten : []).filter(Boolean);
  const je = { real: [], unbekannt: [], nicht_zugeordnet: [], rechnung_offen: [] };
  for (const p of liste) {
    const eimer = Object.prototype.hasOwnProperty.call(je, p.zustand) ? p.zustand : "unbekannt";
    je[eimer].push(p);
  }
  const wert = R2(je.real.reduce((s, p) => s + (+p.wert || 0), 0));
  const schaetzung = R2(BETRAG_ZUSTAENDE.filter((z) => z !== "real")
    .reduce((s, z) => s + je[z].reduce((t, p) => t + (+p.schaetzwert || 0), 0), 0));
  const offeneArten = BETRAG_ZUSTAENDE.filter((z) => z !== "real" && je[z].length > 0);
  return {
    wert, schaetzung,
    fest: offeneArten.length === 0,
    titel: clean(titel) || null,
    formel: clean(formel) || null,
    teile: liste,
    real: je.real,
    unbekannt: je.unbekannt,
    nichtZugeordnet: je.nicht_zugeordnet,
    rechnungOffen: je.rechnung_offen,
    offeneArten,
    // La phrase que l'écran pose SOUS le chiffre : elle nomme ce qui manque
    // au lieu de laisser croire que le chiffre est le tout.
    vorbehalt: offeneArten.length === 0 ? null
      : offeneArten.map((z) => `${je[z].length}× ${BETRAG_ZUSTAND_WORT[z]}`).join(" · "),
  };
}

/** La descente par identifiants : les actes source d'un chiffre, filtrables
 *  par nature (`rechnung`, `ln`, `schicht`, `bewegung`, `kostenposition`).
 *  Concept : « descente jusqu'au LN, à la facture, à la Schicht et au
 *  mouvement par identifiants ». Un poste SANS id ne se montre pas comme
 *  cliquable : il se montre comme un trou nommé. */
export function herkunft(summe, { art = null } = {}) {
  const teile = summe && Array.isArray(summe.teile) ? summe.teile : [];
  const gefiltert = art ? teile.filter((p) => p.art === art) : teile;
  return gefiltert.map((p) => ({
    art: p.art, id: p.id, label: p.label, quelle: p.quelle,
    wert: p.wert, schaetzwert: p.schaetzwert, zustand: p.zustand,
    // Sans identifiant, il n'y a rien à ouvrir : on le DIT, on ne fabrique
    // pas un lien mort (leçon du n°92 : une règle que rien n'appelle).
    erreichbar: !!p.id,
  }));
}

/* ------------------------------------------------------------
 *  ② LES TROIS NIVEAUX D'ERLÖS, ET LE LIBELLÉ RÉPARÉ.
 *
 *  Concept : « CA facturé, encaissé, exécuté non encore facturé ».
 *  Le registre porte déjà les deux premiers (`eingNetto`, `offen`) ; le
 *  troisième vient des Leistungsnachweise et des Schichten qu'aucune
 *  facture ne couvre encore. Une facture stornée ne compte nulle part,
 *  mais elle reste LISTÉE : un montant écarté ne s'évapore pas.
 * ---------------------------------------------------------- */

const istStorniert = (r) => r === true
  || String((r && r.status) || "").toLowerCase().startsWith("storn")
  || !!(r && r.storniert === true);

/** `rechnungen` : lignes du registre — { nr, netto?, eingNetto?, offen?,
 *  status?, baustelle?, datum? }. `erbracht` : prestations sans facture —
 *  { id|lnId|schichtId, betrag?, baustelle?, grund? }. */
export function erloesStufen({ rechnungen = [], erbracht = [] } = {}) {
  const fakt = [], eing = [], erb = [], storniert = [];
  for (const r of (Array.isArray(rechnungen) ? rechnungen : [])) {
    if (!r) continue;
    const id = clean(r.nr) || clean(r.id) || null;
    if (istStorniert(r)) {
      storniert.push(betragPosten({ zustand: "nicht_zugeordnet", art: "rechnung", id,
        schaetzwert: r.netto == null ? null : r.netto, quelle: "rechnungsregister",
        label: id || "Rechnung", grund: "storniert — zählt in keiner Stufe" }));
      continue;
    }
    const hatEing = r.eingNetto != null && r.eingNetto !== "";
    const hatOffen = r.offen != null && r.offen !== "";
    const netto = (r.netto != null && r.netto !== "") ? +r.netto
      : (hatEing || hatOffen ? R2((+r.eingNetto || 0) + (+r.offen || 0)) : null);
    // Stufe 1 — FAKTURIERT : ce que la maison a facturé, payé ou non. C'est
    // CE chiffre que le mot « fakturiert » nomme, et pas l'autre.
    fakt.push(betragPosten({ wert: netto, art: "rechnung", id,
      label: id || "Rechnung", quelle: "rechnungsregister",
      grund: netto == null ? "kein Netto-Betrag im Register" : "" }));
    // Stufe 2 — EINGEGANGEN : l'argent réellement arrivé.
    eing.push(betragPosten({ wert: hatEing ? +r.eingNetto : null, art: "rechnung", id,
      label: id || "Rechnung", quelle: "rechnungsregister",
      grund: hatEing ? "" : "kein Zahlungseingang erfasst" }));
  }
  for (const e of (Array.isArray(erbracht) ? erbracht : [])) {
    if (!e) continue;
    const id = clean(e.id) || clean(e.lnId) || clean(e.schichtId) || null;
    const art = clean(e.lnId) ? "ln" : (clean(e.schichtId) ? "schicht" : (clean(e.art) || "ln"));
    const hat = e.betrag != null && e.betrag !== "";
    // Stufe 3 — ERBRACHT, NOCH NICHT FAKTURIERT. L'état est
    // `rechnung_offen` : la prestation existe, la facture manque. Son
    // montant reste une ESTIMATION et n'entre dans aucun ferme.
    erb.push(betragPosten({ zustand: "rechnung_offen", schaetzwert: hat ? +e.betrag : null,
      art, id, label: clean(e.label) || id || "Leistung", quelle: clean(e.quelle) || "ln",
      grund: clean(e.grund) || (hat ? "Rechnung noch nicht gestellt" : "Betrag unbekannt") }));
  }
  const fakturiert = betragSumme(fakt, { titel: "Erlöse fakturiert",
    formel: "Summe Netto aller nicht stornierten Rechnungen (eingegangen + offen)" });
  const eingegangen = betragSumme(eing, { titel: "Erlöse eingegangen",
    formel: "Summe der tatsächlich eingegangenen Netto-Beträge" });
  const erbrachtOffen = betragSumme(erb, { titel: "Erbracht, noch nicht fakturiert",
    formel: "Leistungen ohne zugeordnete Rechnung — Schätzung, kein Erlös" });
  return {
    fakturiert, eingegangen, erbrachtOffen, storniert,
    // La créance : facturé moins encaissé. Elle n'est PAS de la liquidité,
    // et elle n'est pas non plus un manque à gagner : c'est de l'argent dû.
    forderung: (fakturiert.fest && eingegangen.fest)
      ? { wert: R2(fakturiert.wert - eingegangen.wert), fest: true,
        formel: "fakturiert − eingegangen" }
      : { wert: null, fest: false, formel: "fakturiert − eingegangen",
        grund: "eine der beiden Stufen ist unvollständig" },
  };
}

/* ------------------------------------------------------------
 *  ③ LA COMPLÉTUDE AVANT TOUT MOT DE DÉFICIT.
 *
 *  Proprietaire : « signaler le niveau de complétude avant d'appeler cela un
 *  déficit ». Trois lacunes SUFFISENT à retirer le mot : une facture qui
 *  manque, un montant inconnu, une donnée non affectée. Les autres pèsent
 *  sur le pourcentage sans interdire le mot.
 * ---------------------------------------------------------- */

/** Le poids de chaque nature de lacune, et sa force de blocage. */
export const LUECKE_ARTEN = {
  rechnung_fehlt: { gewicht: 3, sperrt: true, wort: "Rechnung fehlt" },
  betrag_unbekannt: { gewicht: 3, sperrt: true, wort: "Betrag unbekannt" },
  nicht_zugeordnet: { gewicht: 2, sperrt: true, wort: "Daten nicht zugeordnet" },
  stunden_offen: { gewicht: 2, sperrt: false, wort: "Stunden noch nicht bestätigt" },
  beleg_fehlt: { gewicht: 1, sperrt: false, wort: "Beleg fehlt" },
  regel_fehlt: { gewicht: 2, sperrt: false, wort: "Regel fehlt" },
};

export function vollstaendigkeit({ luecken = [], basisGewicht = 12 } = {}) {
  const liste = (Array.isArray(luecken) ? luecken : []).filter(Boolean).map((l) => {
    const meta = Object.prototype.hasOwnProperty.call(LUECKE_ARTEN, l.art)
      ? LUECKE_ARTEN[l.art] : LUECKE_ARTEN.beleg_fehlt;
    return { art: l.art, wort: meta.wort, sperrt: meta.sperrt,
      gewicht: l.gewicht == null ? meta.gewicht : +l.gewicht,
      text: clean(l.text) || meta.wort, ref: clean(l.ref) || null };
  });
  const last = liste.reduce((s, l) => s + l.gewicht, 0);
  const prozent = Math.max(0, Math.round((1 - last / Math.max(basisGewicht, last || 1)) * 100));
  const sperrend = liste.filter((l) => l.sperrt);
  // « VOLLSTÄNDIG » NE SE NÉGOCIE PAS AU POURCENTAGE. Une seule lacune, si
  // légère soit-elle, suffit à ce que le tableau ne soit pas complet : un
  // seuil (« au-dessus de 90 %, on dit complet ») rendrait invisible le
  // Tankbeleg manquant et referait le zéro muet sous un autre nom.
  const stufe = sperrend.length ? "unzureichend" : (liste.length ? "teilweise" : "vollstaendig");
  return { prozent, stufe, luecken: liste, sperrend,
    // LE VERROU DU MOT. Tant qu'il est faux, aucune surface n'écrit
    // « Defizit » : elle écrit « Defizit vermutet », et elle dit pourquoi.
    darfDefizitHeissen: sperrend.length === 0,
    grund: sperrend.length
      ? sperrend.map((l) => l.text).join(" · ")
      : null };
}

/** Le verdict, et le MOT qui va avec. Quatre issues, jamais un score nu. */
export function defizitUrteil({ ergebnis = null, vollstaendig = null } = {}) {
  const v = vollstaendig || vollstaendigkeit({ luecken: [] });
  if (ergebnis == null)
    return { urteil: "unbekannt", wort: "Ergebnis unbekannt",
      satz: "Das Ergebnis lässt sich nicht berechnen — es fehlen Beträge.",
      darfDefizitHeissen: false, vollstaendigkeit: v };
  if (+ergebnis >= 0)
    return { urteil: "kein_defizit", wort: "Kein Defizit",
      satz: `Ergebnis ${euro(ergebnis)}.`,
      darfDefizitHeissen: v.darfDefizitHeissen, vollstaendigkeit: v };
  // ------------------------------------------------------------
  //  01.10.2026 · WORTLAUT 318, « corrige » — LA MÊME PHRASE NE SE DIT PAS
  //  DEUX FOIS SUR LE MÊME ÉCRAN.
  //
  //  MESURÉ AU NAVIGATEUR avant cette ligne : la phrase des lacunes était
  //  rendue DEUX fois sur l'écran de la Wirtschaft — compte relevé dans le
  //  texte de la page, pas estimé à l'œil : une fois dans la bande rouge des
  //  manques, une fois ici, recopiée avec son montant. Au téléphone cela
  //  coûtait trois lignes sur les sept de la boîte du verdict.
  //
  //  CE QUI NE CHANGE PAS, ET C'EST L'ESSENTIEL. La garde de la clause 249 —
  //  la complétude avant le mot « déficit » — reste entière : le verrou
  //  `darfDefizitHeissen` est intact, le mot reste « vermutet », et la
  //  CONDITION de sa levée est toujours dite. C'est la bande rouge qui porte
  //  le détail des lacunes, et le verdict y renvoie en quelques mots au lieu
  //  de la réciter. Rien n'est retiré à l'écran : la même information s'y lit
  //  une fois au lieu de deux.
  // ------------------------------------------------------------
  if (!v.darfDefizitHeissen)
    return { urteil: "defizit_vermutet", wort: "Defizit vermutet",
      satz: `Rechnerisch ${euro(ergebnis)} — aber das Bild ist nicht vollständig.`
        + " Erst wenn die oben genannten Lücken geschlossen sind, ist es ein bestätigtes Defizit.",
      darfDefizitHeissen: false, vollstaendigkeit: v };
  return { urteil: "defizit_bestaetigt", wort: "Defizit bestätigt",
    satz: `Defizit ${euro(Math.abs(ergebnis))} bei ${prozent(v.prozent)} Datenvollständigkeit.`,
    darfDefizitHeissen: true, vollstaendigkeit: v };
}

/* ------------------------------------------------------------
 *  ④ LES SÉRIES, PAR KW ET PAR MOIS.
 *  Concept : « Séries par KW et par mois ». Une période sans mesure rend
 *  `null`, jamais un point à zéro : une courbe qui retombe à zéro raconte
 *  une faillite là où il n'y a qu'une saisie en retard.
 * ---------------------------------------------------------- */

export const REIHEN_ACHSEN = ["kw", "monat"];

export function reihenKey(iso, achse = "monat") {
  const s = clean(iso).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  if (achse === "monat") return s.slice(0, 7);
  const d = new Date(s + "T00:00:00");
  if (isNaN(d)) return null;
  // L'année ISO d'une semaine n'est pas toujours celle de la date : le
  // 31.12 peut appartenir à la KW 1 de l'année suivante. On prend l'année
  // du jeudi de la semaine, comme la norme.
  const jeudi = new Date(d);
  jeudi.setDate(jeudi.getDate() + 3 - ((jeudi.getDay() + 6) % 7));
  return `${jeudi.getFullYear()}-KW${String(isoWeek(d)).padStart(2, "0")}`;
}

/** 28.10.2026 · R3.4 S1 — les KOSTEN d'une ligne de Rentabilität comme
 *  mouvements datés, lus sur `zeile.kostenJeTag` (le moteur range chaque
 *  centime sous son jour). Le test d'écran mesurait 1,26 € dans la série pour
 *  431,45 € de Kosten : la série ne lisait que les positions directes.
 *  INVARIANT : Σ betrag = `zeile.kosten`, au centime. Ce que le moteur n'a pas
 *  daté (clé "") et l'écart d'un Lohn posé après coup (agrégat serveur,
 *  `mitLohnkosten`) partent SANS date — la série les compte « ohne Datum »,
 *  jamais dans un mois inventé. */
export function kostenBewegungen(zeile) {
  if (!zeile) return [];
  const out = [];
  let summeCt = 0;
  for (const [tag, betrag] of Object.entries(zeile.kostenJeTag || {})) {
    const c = Math.round((+betrag || 0) * 100);
    if (!c) continue;
    summeCt += c;
    out.push({ datum: tag || null, art: "kosten", betrag: c / 100,
      id: tag ? `kosten:${tag}` : "kosten:ohne-tag", quelle: "rentabilitaet" });
  }
  const restCt = Math.round((+zeile.kosten || 0) * 100) - summeCt;
  if (restCt) out.push({ datum: null, art: "kosten", betrag: restCt / 100,
    id: "kosten:ohne-tagesbezug", label: "Kosten ohne Tagesbezug (z. B. Lohn-Agregat)",
    quelle: "rentabilitaet" });
  return out;
}

/** `bewegungen` : [{ datum, art, betrag?, id?, label?, quelle? }] où `art`
 *  vaut `erloes_fakturiert`, `erloes_eingegangen`, `erbracht` ou `kosten`. */
export function reihen({ bewegungen = [], achse = "monat", kostenFenster = null } = {}) {   // mod-statistik 11 (11.11.2026) : `kostenFenster` {von, bis} — la fenêtre où les Kosten SONT mesurées (la période affichée)
  const gewaehlt = REIHEN_ACHSEN.includes(achse) ? achse : "monat";
  const je = new Map();
  const ohneDatum = [];
  for (const b of (Array.isArray(bewegungen) ? bewegungen : [])) {
    if (!b) continue;
    const key = reihenKey(b.datum, gewaehlt);
    if (!key) {
      // Une écriture sans date n'entre dans AUCUNE période. On la compte à
      // part : elle est la première lacune que la complétude nommera.
      ohneDatum.push(b);
      continue;
    }
    if (!je.has(key)) je.set(key, { key, achse: gewaehlt,
      erloesFakturiert: [], erloesEingegangen: [], erbracht: [], kosten: [] });
    const eimer = je.get(key);
    const ziel = b.art === "erloes_fakturiert" ? eimer.erloesFakturiert
      : b.art === "erloes_eingegangen" ? eimer.erloesEingegangen
        : b.art === "erbracht" ? eimer.erbracht : eimer.kosten;
    const offen = b.art === "erbracht";
    ziel.push(betragPosten({
      wert: offen ? null : (b.betrag == null || b.betrag === "" ? null : +b.betrag),
      zustand: offen ? "rechnung_offen" : null,
      schaetzwert: offen ? (b.betrag == null || b.betrag === "" ? null : +b.betrag) : null,
      art: clean(b.quelle) || clean(b.art), id: b.id, label: b.label,
      quelle: clean(b.quelle) || null }));
  }
  const kVon = kostenFenster ? reihenKey(kostenFenster.von, gewaehlt) : null, kBis = kostenFenster ? reihenKey(kostenFenster.bis, gewaehlt) : null;
  const punkte = [...je.values()].sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0))
    .map((p) => {
      const fakturiert = betragSumme(p.erloesFakturiert, { titel: "Erlöse fakturiert" });
      const eingegangen = betragSumme(p.erloesEingegangen, { titel: "Erlöse eingegangen" });
      const erbracht = betragSumme(p.erbracht, { titel: "Erbracht, nicht fakturiert" });
      const kosten = betragSumme(p.kosten, { titel: "Kosten" });
      // mod-statistik 11 : les factures viennent du registre ENTIER, les Kosten de la seule période affichée. Un
      // point hors de cette fenêtre n'a pas « 0,00 € de Kosten » : il n'a pas de mesure (`kostenGemessen: false`).
      const draussen = !!kostenFenster && ((kVon && p.key < kVon) || (kBis && p.key > kBis)) && kosten.teile.length === 0;
      const rechenbar = !draussen && fakturiert.fest && kosten.fest
        && (fakturiert.teile.length > 0 || kosten.teile.length > 0);
      return { key: p.key, achse: p.achse, fakturiert, eingegangen, erbracht, kosten, kostenGemessen: !draussen,
        // Pas de point de courbe sans base : `null` se DESSINE comme un trou.
        ergebnis: rechenbar ? R2(fakturiert.wert - kosten.wert) : null,
        fest: rechenbar };
    });
  // 04.11.2026 · AUD-D17-005 — Σ des périodes + « ohne Tagesbezug » = total :
  // la ligne sans date porte ses MONTANTS, plus seulement leur nombre (staging
  // VT2609-B04 : 8876,91 € de Kosten que le tableau ne montrait nulle part).
  const summeOhne = (art) => R2(ohneDatum.filter((b) => (art === "kosten"
    ? !["erloes_fakturiert", "erloes_eingegangen", "erbracht"].includes(b.art) : b.art === art))
    .reduce((s, b) => s + (+b.betrag || 0), 0));
  return { achse: gewaehlt, punkte, ohneDatum: ohneDatum.length,
    ohneDatumBelege: ohneDatum.map((b) => clean(b.id) || clean(b.label) || "?"),
    ohneDatumSumme: { fakturiert: summeOhne("erloes_fakturiert"), kosten: summeOhne("kosten") } };
}

/* ------------------------------------------------------------
 *  ⑤ L'ÉCART AU BUDGET, EN RELIANT `projekte`.
 *  Le budget vit sur le projet (`projekt.budget.gesamt`), les coûts sur la
 *  Baustelle. Le rattachement suit les TROIS voies que le projet revendique
 *  lui-même — les mêmes que `projektZeitraeume`, jamais une quatrième.
 *  Sans budget saisi, on écrit « Regel fehlt », pas « 0 € de budget ».
 * ---------------------------------------------------------- */

export function budgetAbweichung({ projekte = [], zeilen = [] } = {}) {
  const norm = (x) => clean(x).toLowerCase();
  const je = new Map(); const jeProjekt = new Map();   // mod-statistik 12 (11.11.2026) : les lignes que CHAQUE projet couvre
  for (const p of (Array.isArray(projekte) ? projekte : [])) {
    if (!p) continue; const meine = new Set(); jeProjekt.set(p, meine);
    const anrs = new Set((p.anrs || []).map(norm).filter(Boolean));
    const zugeordnet = new Set((p.baustellen || []).map(norm).filter(Boolean));
    const titel = norm(p.titel);
    const budget = p.budget && +p.budget.gesamt > 0 ? +p.budget.gesamt : null;   // A6 (23.12.) : 0 € ist kein Budget, sondern ein leeres Feld
    for (const z of (Array.isArray(zeilen) ? zeilen : [])) {
      const k = norm(z && z.baustelle);
      if (!k) continue;
      const trifft = zugeordnet.has(k)
        || (clean(z.anr) && anrs.has(norm(z.anr)))
        || (titel && k === titel);
      if (!trifft) continue; meine.add(k);
      // Deux projets sur la même Baustelle : on additionne les budgets et on
      // NOMME les deux. Écraser le premier ferait mentir l'écart.
      const schon = je.get(k);
      if (!schon) je.set(k, { baustelle: z.baustelle, budget, quellen: [p],
        projekte: [{ id: p.id || null, titel: clean(p.titel) || null, budget }] });
      else {
        schon.projekte.push({ id: p.id || null, titel: clean(p.titel) || null, budget }); schon.quellen.push(p);
        schon.budget = (schon.budget == null && budget == null) ? null
          : R2((schon.budget || 0) + (budget || 0));
      }
    }
  }
  return (Array.isArray(zeilen) ? zeilen : []).map((z) => {
    const k = norm(z && z.baustelle);
    const treffer = je.get(k) || null;
    const budget = treffer ? treffer.budget : null;
    // mod-statistik 12 : le budget vit sur le PROJET. Quand le projet couvre plusieurs lignes, l'Ist est la somme
    // de leurs Kosten — comparer le budget entier à UNE Baustelle rendait « −70 % » vert sur un projet à +20 %.
    const gruppe = new Set([k]); for (const p of (treffer ? treffer.quellen : [])) for (const x of jeProjekt.get(p) || []) gruppe.add(x);
    const teile = (Array.isArray(zeilen) ? zeilen : []).filter((x) => gruppe.has(norm(x && x.baustelle)));
    const istBaustelle = z && z.kosten != null ? R2(z.kosten) : null;
    const ist = gruppe.size > 1 ? (teile.every((x) => x && x.kosten != null) ? R2(teile.reduce((s, x) => s + (+x.kosten || 0), 0)) : null) : istBaustelle;
    const mehr = gruppe.size > 1 ? { istBaustelle, baustellenImBudget: teile.map((x) => x.baustelle) } : {};
    if (budget == null || ist == null)
      return { baustelle: z && z.baustelle, budget: null, ist, ...mehr,
        abweichung: null, abweichungProzent: null,
        projekte: treffer ? treffer.projekte : [],
        zustand: treffer ? "regel_fehlt" : "kein_projekt",
        grund: !treffer ? "Kein Projekt für diese Baustelle"
          : (budget == null ? "Regel fehlt: kein Budget im Projekt hinterlegt"
            : "Kosten unbekannt") };
    return { baustelle: z.baustelle, budget, ist, ...mehr,
      abweichung: R2(ist - budget),
      abweichungProzent: budget > 0 ? R2((ist - budget) / budget * 100) : null,
      projekte: treffer.projekte, zustand: "gemessen", grund: null };
  });
}

/* ------------------------------------------------------------
 *  ⑥ LA RÉFÉRENCE COMPARABLE, AU BON DÉNOMINATEUR.
 *
 *  Recette du concept : « deux chantiers de tailles différentes sont
 *  comparés au bon dénominateur ». C'est le défaut exact de
 *  `defizitAnalyse` : elle compare des MONTANTS ABSOLUS à la médiane des
 *  autres Baustellen. Un chantier de 100 jours coûte dix fois plus qu'un
 *  chantier de 10 jours sans être un centime moins sain, et le levier
 *  « liegt 900 % über dem Median » envoie corriger ce qui va bien.
 *
 *  Ici, le dénominateur est un CHOIX déclaré, la base de comparaison est
 *  comptée, et quand elle est trop mince la fonction le dit au lieu de
 *  rendre un écart qui n'a pas de sens.
 * ---------------------------------------------------------- */

export const VERGLEICH_NENNER = ["einsatztag", "schicht", "erloes", "absolut"];
export const NENNER_WORT = {
  einsatztag: "je Einsatztag", schicht: "je Schicht",
  erloes: "je 100 € Erlös", absolut: "absolut (ohne Nenner)",
};

/** Le dénominateur d'une ligne, ou `null` s'il n'est pas mesuré. */
export function nennerWert(zeile, nenner = "einsatztag") {
  if (!zeile) return null;
  if (nenner === "absolut") return 1;
  if (nenner === "einsatztag") return +zeile.tage > 0 ? +zeile.tage : null;
  if (nenner === "schicht") return +zeile.anzahl > 0 ? +zeile.anzahl : null;
  if (nenner === "erloes") return +zeile.erloes > 0 ? R2(+zeile.erloes / 100) : null;
  return null;
}

export function vergleichsReferenz({ zeile = null, alle = [], feld = "kosten",
  nenner = "einsatztag", kunde = null, art = null, mindestBasis = 2,
  bandbreite = 3 } = {}) {
  const gewaehlt = VERGLEICH_NENNER.includes(nenner) ? nenner : "einsatztag";
  const eigenNenner = nennerWert(zeile, gewaehlt);
  const eigenWert = zeile && zeile[feld] != null ? +zeile[feld] : null;
  const leer = (grund) => ({ nenner: gewaehlt, nennerWort: NENNER_WORT[gewaehlt],
    feld, eigen: null, median: null, abweichung: null, abweichungProzent: null,
    basis: 0, vergleichbar: false, grund, kandidaten: [] });
  if (eigenWert == null) return leer("Eigener Wert unbekannt");
  if (eigenNenner == null) return leer(`Nenner unbekannt (${NENNER_WORT[gewaehlt]})`);
  const eigen = R2(eigenWert / eigenNenner);
  // QUI EST COMPARABLE. Même Kunde si on l'exige, même type de mission si on
  // le nomme, et un VOLUME du même ordre : `bandbreite` fois plus grand ou
  // plus petit, pas au-delà. C'est la « même période, même volume » du
  // concept, écrite en une règle qu'un banc peut jouer.
  const kandidaten = [];
  for (const r of (Array.isArray(alle) ? alle : [])) {
    if (!r || r === zeile) continue;
    if (clean(r.baustelle) && clean(r.baustelle) === clean(zeile.baustelle)) continue;
    if (kunde && clean(r.kunde) !== clean(kunde)) continue;
    if (art && clean(r.art) !== clean(art)) continue;
    const n = nennerWert(r, gewaehlt);
    if (n == null) continue;
    if (r[feld] == null) continue;
    if (gewaehlt !== "absolut"
      && (n > eigenNenner * bandbreite || n * bandbreite < eigenNenner)) continue;
    kandidaten.push({ baustelle: r.baustelle, wert: R2(+r[feld] / n), nenner: n });
  }
  if (kandidaten.length < mindestBasis)
    return { ...leer(`Zu wenige vergleichbare Baustellen (${kandidaten.length} von ${mindestBasis})`),
      eigen, kandidaten };
  const med = median(kandidaten.map((k) => k.wert));
  return { nenner: gewaehlt, nennerWort: NENNER_WORT[gewaehlt], feld,
    eigen, median: R2(med),
    abweichung: R2(eigen - med),
    abweichungProzent: med > 0 ? R2((eigen - med) / med * 100) : null,
    basis: kandidaten.length, vergleichbar: true, grund: null, kandidaten,
    formel: `${feld} ÷ ${NENNER_WORT[gewaehlt]}, verglichen mit dem Median von ${kandidaten.length} Baustellen` };
}

/* ------------------------------------------------------------
 *  ⑦ LE CLASSEMENT DES CONTRIBUTEURS, SANS SOUSTRACTION DOUBLE.
 *
 *  Le défaut ③ du préambule. `defizitAnalyse` réclame `row.kosten` entier
 *  pour « aucun Erlös rapproché », PUIS l'excédent de chaque poste : le
 *  même euro de Fremdleistung finance deux promesses. Ici, un contributeur
 *  déclare ce qu'il RECOUVRE (`deckt`), et deux contributeurs qui
 *  recouvrent la même matière ne comptent qu'une fois — le plus grand
 *  garde le montant, l'autre reste visible avec `angerechnet: 0` et son
 *  motif. Rien n'est caché ; rien n'est compté deux fois.
 * ---------------------------------------------------------- */

export function beitragsRangliste({ luecke = null, beitraege = [] } = {}) {
  const liste = (Array.isArray(beitraege) ? beitraege : []).filter(Boolean)
    .map((b) => ({
      key: clean(b.key) || clean(b.label) || "?",
      label: clean(b.label) || clean(b.key) || "?",
      betrag: b.betrag == null || b.betrag === "" ? null : R2(b.betrag),
      deckt: Array.isArray(b.deckt) ? b.deckt.map((x) => clean(x)).filter(Boolean) : [],
      art: b.art === "bestaetigt" ? "bestaetigt" : "hypothese",
      belege: Array.isArray(b.belege) ? b.belege : [],
      grund: clean(b.grund) || null,
    }))
    .sort((a, b) => (b.betrag == null ? -1 : b.betrag) - (a.betrag == null ? -1 : a.betrag));
  const belegt = new Set();
  let gedeckt = 0;
  const rang = liste.map((b) => {
    if (b.betrag == null)
      return { ...b, angerechnet: null, rang: null,
        hinweis: "Betrag unbekannt — zählt nicht in die Deckung" };
    const kollision = b.deckt.filter((m) => belegt.has(m));
    if (kollision.length)
      return { ...b, angerechnet: 0, rang: null,
        hinweis: `Bereits durch einen größeren Hebel gedeckt (${kollision.join(", ")}) — `
          + "nicht zweimal gezählt" };
    for (const m of b.deckt) belegt.add(m);
    gedeckt = R2(gedeckt + b.betrag);
    return { ...b, angerechnet: b.betrag, hinweis: null };
  });
  let n = 0;
  for (const r of rang) if (r.angerechnet > 0) r.rang = ++n;
  const ziel = luecke == null ? null : Math.abs(R2(luecke));
  return { rang, gedeckt,
    summeRoh: R2(liste.reduce((s, b) => s + (b.betrag || 0), 0)),
    doppeltVermieden: R2(liste.reduce((s, b) => s + (b.betrag || 0), 0) - gedeckt),
    luecke: ziel,
    ungedeckt: ziel == null ? null : R2(Math.max(0, ziel - gedeckt)),
    // Un plan qui promet plus que le trou n'est pas un plan : c'est un
    // double comptage qui n'a pas été vu. On le dit AVANT qu'il serve.
    ueberdeckt: ziel != null && gedeckt > ziel ? R2(gedeckt - ziel) : 0 };
}

/* ------------------------------------------------------------
 *  ⑧ LE SIMULATEUR LOCAL — PUR PAR CONSTRUCTION.
 *
 *  Concept : « Simulateur local : `x nuits d'hôtel au lieu de y trajets`,
 *  `tarif €/h change`, `facture manquante reçue`, sans modifier une
 *  écriture. » Les trois scénarios sont NOMMÉS ici, avec leur formule ;
 *  un scénario auquel il manque une entrée est REFUSÉ, jamais calculé
 *  avec un zéro de remplacement.
 * ---------------------------------------------------------- */

export const SZENARIO_ARTEN = ["hotel_statt_fahrten", "stundensatz", "fehlende_rechnung", "frei"];

const zahl = (x) => (x == null || x === "" ? null : zahlAusDe(x));   // mod-statistik 3 (11.11.2026) : « 19,5 » et « 2.500,00 » sont des nombres (champs inputMode="decimal") ; « 2.500 » vaut 2500, plus 2,50

/** Un scénario → une mesure chiffrée, ou un refus motivé. */
export function szenarioSchritt(sz) {
  const art = sz && SZENARIO_ARTEN.includes(sz.art) ? sz.art : null;
  if (!art) return { ok: false, art: sz && sz.art ? clean(sz.art) : null,
    grund: "Unbekannte Szenario-Art" };
  if (art === "hotel_statt_fahrten") {
    const naechte = zahl(sz.naechte), preis = zahl(sz.preisNacht);
    const fahrten = zahl(sz.fahrten), jeFahrt = zahl(sz.kostenJeFahrt);
    if (naechte == null || preis == null || fahrten == null || jeFahrt == null)
      return { ok: false, art, grund: "Nächte, Preis je Nacht, Fahrten und Kosten je Fahrt werden alle gebraucht" };
    const delta = R2(naechte * preis - fahrten * jeFahrt);
    return { ok: true, art, kostenDelta: delta, erloesDelta: 0,
      label: `${naechte} Hotelnächte statt ${fahrten} Fahrten`,
      formel: `${naechte} × ${euro(preis)} − ${fahrten} × ${euro(jeFahrt)} = ${euro(delta)}` };
  }
  if (art === "stundensatz") {
    const stunden = zahl(sz.stunden), alt = zahl(sz.satzAlt), neu = zahl(sz.satzNeu);
    if (stunden == null || alt == null || neu == null)
      return { ok: false, art, grund: "Stunden, alter und neuer Satz werden gebraucht" };
    const delta = R2(stunden * (neu - alt));
    return { ok: true, art, kostenDelta: delta, erloesDelta: 0,
      label: `Stundensatz ${euro(alt)} → ${euro(neu)}`,
      formel: `${stunden} h × (${euro(neu)} − ${euro(alt)}) = ${euro(delta)}` };
  }
  if (art === "fehlende_rechnung") {
    const betrag = zahl(sz.betrag);
    if (betrag == null)
      return { ok: false, art, grund: "Der Betrag der fehlenden Rechnung wird gebraucht" };
    return { ok: true, art, kostenDelta: 0, erloesDelta: R2(betrag),
      label: `Fehlende Rechnung ${clean(sz.nr) ? clean(sz.nr) + " " : ""}eingegangen`,
      formel: `Erlös + ${euro(betrag)}` };
  }
  const k = zahl(sz.kostenDelta), e = zahl(sz.erloesDelta);
  if (k == null && e == null)
    return { ok: false, art, grund: "Ein freies Szenario braucht einen Kosten- oder Erlös-Betrag" };
  return { ok: true, art, kostenDelta: k || 0, erloesDelta: e || 0,
    label: clean(sz.label) || "Freies Szenario",
    formel: `Kosten ${euro(k || 0)} · Erlös ${euro(e || 0)}` };
}

/** Le scénario complet. Il RENVOIE un calcul et ne touche rien : aucune
 *  importation de magasin n'existe dans ce fichier, et le banc de la
 *  recette le prouve en comptant les écritures du monde AVANT et APRÈS. */
export function szenarioRechnen({ erloes = 0, kosten = 0, szenarien = [],
  datenQualitaet = null, regeln = null } = {}) {
  const schritte = [], abgelehnt = [];
  for (const sz of (Array.isArray(szenarien) ? szenarien : [])) {
    const s = szenarioSchritt(sz);
    if (s.ok) schritte.push(s); else abgelehnt.push(s);
  }
  const roh = simulation({ erloes, kosten, datenQualitaet, regeln,
    massnahmen: schritte.map((s) => ({ label: s.label,
      kostenDelta: s.kostenDelta, erloesDelta: s.erloesDelta })) });
  return { ...roh,
    schritte: roh.schritte.map((s, i) => ({ ...s, formel: schritte[i] ? schritte[i].formel : null,
      art: schritte[i] ? schritte[i].art : null })),
    abgelehnt,
    // Le contrat, écrit dans le retour : l'écran l'affiche, le banc le lit.
    schreibt: false,
    hinweis: "Szenario — es wird nichts gebucht: kein Lohn, keine Rechnung, keine Kostenposition." };
}

/* ------------------------------------------------------------
 *  ⑨ CAUSE CONFIRMÉE, HYPOTHÈSE, ET LA TÂCHE QUI EN SORT.
 *
 *  Proprietaire : « distinguer cause confirmée de hypothèse, sans déduire la
 *  causalité de la seule corrélation ». La règle est dure et tient en une
 *  ligne : ce qui vient d'une COMPARAISON est une hypothèse, toujours.
 *  Une cause confirmée exige au moins un acte NOMMÉ — une facture, un LN,
 *  une Schicht, un mouvement — dont l'identifiant est connu.
 * ---------------------------------------------------------- */

export const URSACHE_ARTEN = ["bestaetigt", "hypothese"];

export function ursacheArt({ belege = [], ausVergleich = false } = {}) {
  const liste = Array.isArray(belege) ? belege.filter((b) => b && clean(b.id)) : [];
  if (ausVergleich)
    return { art: "hypothese", belege: liste,
      grund: "Aus einem Vergleich abgeleitet — eine Korrelation ist keine Ursache" };
  if (!liste.length)
    return { art: "hypothese", belege: [],
      grund: "Kein benannter Beleg — ohne Quelle bleibt es eine Vermutung" };
  return { art: "bestaetigt", belege: liste,
    grund: `Belegt durch ${liste.length} benannte Quelle(n): `
      + liste.map((b) => `${b.art || "Beleg"} ${b.id}`).join(", ") };
}

/** Ce qu'une suggestion DOIT porter avant de devenir une tâche : un
 *  propriétaire, un délai, et la preuve qui dira qu'elle est corrigée.
 *  Les trois sont exigés par le concept ; sans eux la porte refuse. */
export function befundFehler(b) {
  if (!clean(b && b.titel)) return "Titel ist Pflicht";
  if (!clean(b && b.baustelle)) return "Baustelle ist Pflicht";
  if (!clean(b && b.besitzerRolle)) return "Eigentümer ist Pflicht — eine Aufgabe ohne Eigentümer wird nie erledigt";
  if (!clean(b && b.frist)) return "Frist ist Pflicht";
  if (!clean(b && b.nachweis)) return "Nachweis der Korrektur ist Pflicht — woran erkennt man, dass es behoben ist?";
  if (!URSACHE_ARTEN.includes(clean(b && b.ursacheArt)))
    return "Ursache muss „bestätigt“ oder „Hypothese“ sein";
  return null;
}

/** La tâche telle que la porte de D2 (koordinationRepository.todoSpeichern)
 *  l'attend. `vorschlagKey` rend le geste idempotent : deux clics sur la
 *  même suggestion ne font pas deux tâches. */
export function aufgabeAusBefund(b) {
  if (!b) return null;
  const artWort = b.ursacheArt === "bestaetigt" ? "Bestätigte Ursache" : "Hypothese";
  return {
    titel: clean(b.titel),
    beschreibung: [
      `${artWort}: ${clean(b.ursacheGrund) || clean(b.titel)}`,
      clean(b.baustelle) ? `Baustelle: ${clean(b.baustelle)}` : "",
      b.betrag != null ? `Wirkung: ${euro(b.betrag)}` : "Wirkung: Betrag unbekannt",
      `Nachweis der Korrektur: ${clean(b.nachweis)}`,
      (Array.isArray(b.belege) && b.belege.length)
        ? "Belege: " + b.belege.map((x) => `${x.art || "Beleg"} ${x.id}`).join(", ")
        : "Belege: keine benannt",
    ].filter(Boolean).join("\n"),
    besitzerRolle: clean(b.besitzerRolle),
    deadline: clean(b.frist) || null,
    // LE VOCABULAIRE EST CELUI DE LA PORTE QUI REÇOIT, pas celui de la
    // Statistik : `koordination/logic.js#TODO_PRIO` connaît trois mots
    // (info, wichtig, kritisch) et `TODO_QUELLE` trois autres. Inventer
    // « normal » ou « statistik_befund » ferait refuser la tâche par
    // `todoFehler` — un lien mort de plus, et personne pour le voir.
    prioritaet: b.ursacheArt === "bestaetigt" ? "wichtig" : "info",
    quelle: "auto_vorschlag",
    vorschlagKey: `befund:${clean(b.id) || clean(b.baustelle) + ":" + clean(b.titel)}`,
    refTabelle: "statistik_befunde",
    refId: clean(b.id) || null,
  };
}

/* ------------------------------------------------------------
 *  ⑩ UNE ACTION CLÔTURÉE GARDE AVANT ET APRÈS.
 *  Recette du concept. Sans les deux images, « corrigé » est une parole ;
 *  avec elles, c'est une mesure. Un avant sans après reste « offen ».
 * ---------------------------------------------------------- */

export function abschlussBild({ vorher = null, nachher = null } = {}) {
  // BUGS-947 · S189-4 — ICI NAISSAIT LE ZÉRO MESURÉ. `R2(x)` est
  // `Math.round((+x||0)*100)/100` : « 1.150,50 » comme « 1150,50 » donnaient
  // `+x = NaN`, donc 0, donc `messbar: true` — et `befundAbschliessen`
  // enregistrait 0 € comme résultat d'après, sans un mot d'erreur. Un
  // nombre allemand se lit avec `zahlAusDe`, et ce qui n'est PAS un nombre
  // reste `null` : la clôture est alors refusée (« nicht messbar »), au
  // lieu d'inventer une mesure.
  const mess = (x) => {
    if (x == null || x === "") return null;
    const z = zahlAusDe(x);
    return z == null ? null : R2(z);
  };
  const v = mess(vorher);
  const n = mess(nachher);
  if (v == null && n == null)
    return { vorher: null, nachher: null, veraenderung: null, messbar: false,
      satz: "Weder Vorher noch Nachher gemessen — nicht messbar." };
  if (v == null)
    return { vorher: null, nachher: n, veraenderung: null, messbar: false,
      satz: "Kein Vorher-Wert festgehalten — die Wirkung lässt sich nicht messen." };
  if (n == null)
    return { vorher: v, nachher: null, veraenderung: null, messbar: false,
      satz: "Nachher noch nicht gemessen — die Maßnahme bleibt offen." };
  return { vorher: v, nachher: n, veraenderung: R2(n - v), messbar: true,
    satz: `Vorher ${euro(v)} → nachher ${euro(n)} (${n - v >= 0 ? "+" : ""}${euro(R2(n - v))}).` };
}

/* ------------------------------------------------------------
 *  ⑫ LES TROIS NIVEAUX POUR UNE LIGNE DE RENTABILITÉ.
 *
 *  Règle 19 du concept du 07.08 : on ne recompte rien. `buildGeld` a déjà
 *  réparti l'ENCAISSÉ sur les Baustellen (par Rechnungs-Nr au Kasten, par
 *  A-Nummer, par lien manuel, par nom) et mis de côté les créances. Cette
 *  fonction ne refait pas ce travail : elle l'HABILLE des quatre états, de
 *  sorte que l'écran n'ait plus une seule addition à faire lui-même.
 *
 *  C'est ici que le libellé faux se répare. Ce que le cockpit appelle
 *  « Erlöse fakturiert » est `zeile.erloes`, c'est-à-dire l'ENCAISSÉ : il
 *  devient la stufe 2, et la stufe 1 reçoit enfin son vrai contenu.
 * ---------------------------------------------------------- */
// 27.10.2026 R3.3 INHABER-ENTSCHEID (Etappe 2, Punkt 6) — « fakturiert » mêlait
// l'encaissé DE LA PÉRIODE et TOUTES les créances ouvertes, de n'importe quelle
// date : une facture de juin, encore ouverte, gonflait « fakturiert » d'octobre.
// Avec `periode`/`anker` : « fakturiert (in der Periode) » = encaissé de la
// période + créances dont la facture (datum, sinon von) tombe dans la période ;
// « offene Forderungen » reste à part : TOUTES, au jour (Stichtag).
// Sans période : la lecture d'avant, inchangée.
export function erloesStufenJeBaustelle({ zeile = null, forderungen = [], erbracht = [], periode = null, anker = null } = {}) {
  const z = zeile || {};
  const mitPeriode = !!periode && anker != null;
  const rechnungsTag = (f) => String((f && (f.datum || f.von)) || "").slice(0, 10);
  const inDerPeriode = (f) => { const t = rechnungsTag(f); return !!t && inPeriode(t, periode, anker); };
  const name = clean(z.baustelle);
  const eingPosten = [betragPosten({
    wert: z.erloes == null || z.erloes === "" ? null : +z.erloes,
    art: "rentabilitaet", id: name || null, quelle: "geld.erloes",
    label: "Zugeordnete Zahlungseingänge",
    grund: z.erloes == null ? "kein Erlös zugeordnet" : "" })];
  // 04.11.2026 · AUD-D17-001 — la part d'une créance pour CETTE Baustelle vient
  // de l'affectation de `buildGeld` (`f.anteile`, même base que l'encaissé) ;
  // le texte `baustelle` du registre ne fait plus foi. Une créance que rien ne
  // rapproche (`anteile === null`) ne compte pour aucune Baustelle : elle se
  // NOMME « nicht zugeordnet », sur la Baustelle que son texte désigne.
  // Sans `anteile` (lecteur ancien), la lecture d'avant, inchangée.
  const gleich = (a) => clean(a).toLowerCase() === name.toLowerCase();
  const anteilHier = (f) => rechnungsAnteil(f, name);
  const alleForderungen = (Array.isArray(forderungen) ? forderungen : []).filter(Boolean);
  const fordDerBaustelle = alleForderungen
    .map((f) => ({ f, q: anteilHier(f) })).filter((x) => x.q > 0);
  const fordOhneAbgleich = alleForderungen.filter((f) => ("anteile" in f) && !f.anteile && gleich(f.baustelle));
  const alsPosten = (liste) => liste
    .map(({ f, q }) => betragPosten({ wert: f.offen == null || f.offen === "" ? null : R2(restNetto(f) * q),
      art: "rechnung", id: clean(f.nr) || null, quelle: "rechnungsregister",
      label: `${clean(f.nr) || "Rechnung"} offen${restNetto(f) !== +f.offen ? " (netto)" : ""}${q < 1 ? ` (Anteil ${String(R2(q * 100)).replace(".", ",")} %)` : ""}`,
      grund: f.offen == null ? "Offener Betrag unbekannt" : "" }));
  const fordPosten = alsPosten(fordDerBaustelle);
  const fordPeriode = mitPeriode ? alsPosten(fordDerBaustelle.filter((x) => inDerPeriode(x.f))) : fordPosten;
  // Stufe 3 — ce qui est fait et pas encore facturé. Sans liste fournie, on
  // n'INVENTE pas : quand la ligne dit elle-même qu'aucun Erlös n'existe en
  // face de ses coûts (`erloesFehlt`), on pose UN état « facture en attente »
  // au montant inconnu. C'est un état, pas un zéro, et surtout pas une
  // estimation fabriquée à partir des coûts.
  const erbPosten = (Array.isArray(erbracht) ? erbracht : [])
    .filter((e) => e && (!clean(e.baustelle) || clean(e.baustelle).toLowerCase() === name.toLowerCase()))
    .map((e) => betragPosten({ zustand: "rechnung_offen",
      schaetzwert: e.betrag == null || e.betrag === "" ? null : +e.betrag,
      art: clean(e.lnId) ? "ln" : (clean(e.schichtId) ? "schicht" : "ln"),
      id: clean(e.id) || clean(e.lnId) || clean(e.schichtId) || null,
      label: clean(e.label) || "Leistung", quelle: clean(e.quelle) || "ln" }));
  if (!erbPosten.length && z.erloesFehlt)
    erbPosten.push(betragPosten({ zustand: "rechnung_offen", art: "baustelle",
      id: name || null, quelle: "rentabilitaet",
      label: "Leistung erbracht, keine Rechnung zugeordnet",
      grund: "Rechnung ausstehend — Betrag unbekannt" }));
  return {
    fakturiert: mitPeriode
      ? betragSumme([...eingPosten, ...fordPeriode], { titel: "Erlöse fakturiert (in der Periode)",
        formel: "Zahlungseingänge der Periode + offene Rechnungen mit Rechnungsdatum in der Periode" })
      : betragSumme([...eingPosten, ...fordPosten], { titel: "Erlöse fakturiert",
        formel: "zugeordnete Zahlungseingänge + offene Forderungen dieser Baustelle" }),
    eingegangen: betragSumme(eingPosten, { titel: "Erlöse eingegangen",
      formel: "was der Geld-Motor dieser Baustelle an Zahlungseingängen zugeordnet hat" }),
    erbrachtOffen: betragSumme(erbPosten, { titel: "Erbracht, noch nicht fakturiert",
      formel: "Leistungen ohne zugeordnete Rechnung — Schätzung, kein Erlös" }),
    forderung: betragSumme(fordPosten, { titel: mitPeriode ? "Offene Forderungen (alle, Stichtag)" : "Offene Forderungen",
      formel: "Summe der offenen Beträge im Rechnungsregister" }),
    // AUD-D17-001 : ce que le registre nomme pour cette Baustelle sans que le
    // Rechnungsabgleich l'ait rapproché — ni 0 muet, ni Erlös.
    nichtZugeordnet: betragSumme(fordOhneAbgleich.map((f) => betragPosten({ zustand: "nicht_zugeordnet",
      schaetzwert: f.offen == null || f.offen === "" ? null : restNetto(f), art: "rechnung", id: clean(f.nr) || null,
      quelle: "rechnungsregister", label: `${clean(f.nr) || "Rechnung"} offen`,
      grund: "nicht zugeordnet — Rechnungsabgleich offen" })), { titel: "Rechnungen nicht zugeordnet",
      formel: "offene Rechnungen dieser Baustelle, die der Rechnungsabgleich keinem Einsatz zuordnet" }),
  };
}

/** 04.11.2026 · AUD-D17-005 — la part d'une facture pour UNE Baustelle : celle
 *  de l'affectation (`anteile`, buildGeld) ; sans elle (lecteur ancien), le
 *  texte du registre. `null` = non rapprochée : 0 partout. */
export function rechnungsAnteil(r, baustelle) {
  // M2 hotfix marge (11.11.2026) : la règle vit dans `lib/geld.js`, là où `anteile` naît —
  // la marge sur factures (`margeRechnungAnwenden`) lit la MÊME part que Wirtschaft.
  return anteilDerRechnung(r, baustelle);
}

/** Les factures d'une série : le registre ENTIER (`geld.rechnungen`) quand le
 *  moteur le fournit, sinon les seules créances (lecture d'avant). */
export function serienRechnungen(geld, forderungen = []) {
  if (geld && Array.isArray(geld.rechnungen)) return geld.rechnungen;
  return (Array.isArray(forderungen) ? forderungen : []).filter(Boolean).map((f) => ({ ...f,
    netto: f.netto != null ? +f.netto : (f.betrag != null ? +f.betrag : R2((+f.eingNetto || 0) + (+f.offen || 0))) }));
}

/** 04.11.2026 · AUD-D17-005 — les mouvements d'Erlös d'UNE Baustelle pour la
 *  série : chaque facture du registre au jour de la facture (datum, sinon
 *  von), pour la part que l'affectation lui donne. */
export function erloesBewegungen(geld, forderungen = [], baustelle = "") {
  const out = [];
  for (const r of serienRechnungen(geld, forderungen)) {
    const q = rechnungsAnteil(r, baustelle);
    const roh = r.datum || r.von || "", t = roh ? tagStart(roh) : null, datum = t ? isoDay(t) : "";   // M10-B2 (04.12) : le jour LOCAL d'un horodatage d'import (« 01.12.2026 » rangé « 2026-11-30T23:00Z »), pas ses 10 caractères
    if (!(q > 0) || !datum) continue;
    const fakturiert = R2((+r.netto || 0) * q);
    if (fakturiert > 0)
      out.push({ datum, art: "erloes_fakturiert", betrag: fakturiert, id: r.nr, quelle: "rechnungsregister" });
    const eingegangen = R2((+r.eingNetto || 0) * q);
    const eingBetrag = eingangGedeckeltAn() ? R2(Math.min(eingegangen, Math.max(0, fakturiert))) : eingegangen; if (eingBetrag > 0)   // ST-17 : EIN, l'encaissé ne dépasse jamais le facturé net d'avoirs (= l'Erlös de buildGeld)
      out.push({ datum, art: "erloes_eingegangen", betrag: eingBetrag, id: r.nr, quelle: "rechnungsregister" });
  }
  return out;
} export const EINGANG_GEDECKELT_SCHALTER = "statistik:eingang_gedeckelt"; export function eingangGedeckeltAn() { try { return eingSchalterAn(EINGANG_GEDECKELT_SCHALTER); } catch { return false; } }   // ST-17 (train 42), AUS par défaut

/* ------------------------------------------------------------
 *  ⑬ LES LACUNES D'UNE LIGNE, NOMMÉES — l'entrée de la complétude.
 *  L'écran ne décide pas de ce qui manque : il relit ce que les trois
 *  niveaux et la ligne disent déjà. Sans cette fonction, chaque surface
 *  fabriquerait sa propre liste, et deux écrans donneraient deux verdicts
 *  sur le même chantier.
 * ---------------------------------------------------------- */
export function lueckenJeBaustelle({ zeile = null, stufen = null, vergleich = null, unbestaetigt = 0 } = {}) {   // P038-2 (11.11.2026) : `unbestaetigt` — les Schichten de la période que ni la Zusage ni la paie n'ont confirmées (einsatzKennzahlenJeBaustelle), comme le Cockpit les compte
  const z = zeile || {};
  const out = [];
  if (+unbestaetigt > 0)   // P038-2 : LUECKE_ARTEN.stunden_offen existait, aucun producteur ne l'émettait — Wirtschaft disait « 83 % » quand le Controlling disait « 42 Schichten nicht bestätigt — Lohn vorläufig »
    out.push({ art: "stunden_offen", ref: clean(z.baustelle) || null,
      text: `${+unbestaetigt} ${+unbestaetigt === 1 ? "Schicht" : "Schichten"} nicht bestätigt — Lohn vorläufig` });
  const s = stufen || erloesStufenJeBaustelle({ zeile: z });
  if (s.erbrachtOffen.teile.length)
    out.push({ art: "rechnung_fehlt", ref: clean(z.baustelle) || null,
      text: `${s.erbrachtOffen.teile.length}× Leistung ohne Rechnung` });
  for (const p of s.fakturiert.unbekannt)
    out.push({ art: "betrag_unbekannt", ref: p.id,
      text: `${p.label || p.id || "Position"}: ${p.grund || "Betrag unbekannt"}` });
  if (+z.pauschalUmlage > 0 && +z.kosten > 0 && +z.pauschalUmlage >= 0.15 * +z.kosten)
    out.push({ art: "nicht_zugeordnet", ref: clean(z.baustelle) || null,
      text: `${euro(z.pauschalUmlage)} Kosten sind nur pauschal umgelegt, nicht direkt zugeordnet` });
  if (vergleich && vergleich.vergleichbar === false)
    out.push({ art: "regel_fehlt", ref: null,
      text: `Kein belastbarer Vergleich: ${vergleich.grund}` });
  return out;
}

// 27.10.2026 · ORDRE DE PROPRIETAIRE — « rien ne doit être redondant » : l'ancienne
// Defizitanalyse (`DefizitTab`) quitte l'écran Wirtschaft qu'elle doublait.
// La Baustelle que « Analysieren » de la Rentabilität a choisie était lue par
// elle SEULE : la clé vit désormais ici, et l'écran Wirtschaft la lit.
export const DEFIZIT_SEL = "statistik:defizit:baustelle";
/** La Baustelle à ouvrir : celle que la Rentabilität a choisie si elle est
 *  connue (ou si les lignes ne sont pas encore là), sinon le premier déficit. */
export function startBaustelle(zeilen = [], gemerkt = "") {
  if (gemerkt && (!zeilen.length || zeilen.some((r) => r.baustelle === gemerkt))) return gemerkt;
  const defizit = zeilen.find((r) => r.defizit) || zeilen.find((r) => r.erloesFehlt);
  return (defizit || zeilen[0] || { baustelle: "" }).baustelle;
}

// ============================================================
//  R3.3 — LES HEURES ET LES SCHICHTEN NON CONFIRMÉES D'UNE PÉRIODE.
//  Le cockpit divisait les coûts DE LA PÉRIODE par les heures de TOUS les
//  temps (« Kosten je Mitarbeiterstunde »), et comptait les Schichten non
//  confirmées d'autres mois. Les deux se lisent désormais sur la période
//  affichée. Clé : le nom de Baustelle en minuscules (celle du cockpit).
// ============================================================
export function einsatzKennzahlenJeBaustelle({ einsaetze = [], periode = "jahr", anker = new Date(), lohnZaehlt = null, netBy = null } = {}) {   // D9 stat-mineurs (C.aud-stat 07.11, fabec2574) : `netBy` = geld.netBy, les heures que le Lohn a payées (Ist, Zeitbefund) ; sans lui, les minutes du plan · ba-07 F7 (12.11.2026) : `lohnZaehlt(e)` = le juge de la PAIE ; une Schicht payable qu'elle refuse est un Lohn VORLÄUFIG
  const stunden = Object.create(null);
  const unbestaetigt = Object.create(null);
  for (const e of einsaetze || []) {
    if (!e || !inPeriode(e.date, periode, anker)) continue;
    const k = clean(e.baustelle).toLowerCase();
    if (!k) continue;
    if (!e.abwesendBezahlt && (e.unbestaetigt || e.lohnZaehltNicht || (typeof lohnZaehlt === "function" && e.wirk && e.wirk.lohn && !lohnZaehlt(e)))) unbestaetigt[k] = (unbestaetigt[k] || 0) + 1;   // P038-1 (11.11.2026) : aussi la Schicht que la porte de la paie ne paie pas encore (marquée par firmenkosten.js#lohnPforteMarkiert) · ba-07 F7 : ou refusée par le juge `lohnZaehlt` — union (train 33), une Schicht ne compte qu'une fois
    const net = netBy ? +(netBy[e.id] || 0) : +e.net; if (e.wirk && e.wirk.zaehlt && net > 0) stunden[k] = (stunden[k] || 0) + net / 60;   // D9 : heures du Lohn si netBy
  }
  return { stunden, unbestaetigt };
}

/* ------------------------------------------------------------
 *  mod-statistik 7..10 (11.11.2026) — QUATRE LECTURES DU COCKPIT, SORTIES DE
 *  L'ÉCRAN POUR ÊTRE MESURÉES (WirtschaftCockpit.jsx les appelle).
 * ---------------------------------------------------------- */

/** mod-statistik 7 — les Forderungen ouvertes par Baustelle, par la MÊME règle que le détail
 *  (`rechnungsAnteil` : les `anteile` de la facture, AUD-D17-001). Le tableau de pilotage lisait le TEXTE
 *  `f.baustelle` du registre à 100 % : une facture rattachée à BAU-ECHT mais libellée « Sammel Kunde Nord »
 *  donnait 0 € au tableau et 1.000 € dans le détail de la même ligne. Clé : nom en minuscules. */
export function erloesOffenJeBaustelle(forderungen = [], zeilen = []) {
  const by = Object.create(null);
  for (const z of zeilen || []) {
    const k = clean(z && z.baustelle).toLowerCase();
    if (!k || k in by) continue;
    const s = R2((forderungen || []).reduce((t, f) => t + restNetto(f) * rechnungsAnteil(f, z.baustelle), 0));
    if (s > 0) by[k] = s;
  }
  return by;
}

/** mod-statistik 8 — Regel 3 : des Verwaltungskosten RÉELS « déjà saisis DANS LA PÉRIODE » font taire la
 *  Pauschale. L'écran cherchait dans TOUTE la liste, sans période : un seul coût « verwaltung » de 2025
 *  éteignait la Pauschale de chaque Baustelle, pour toujours. Même fenêtre que le moteur
 *  (`positionenDerPeriode` sur les récurrences dépliées jusqu'au horizon). */
export function hatEchteVerwaltungInPeriode(alleKosten = [], periode, anker) {
  const echt = (k) => !!k && k.kategorie === "verwaltung" && !k.pauschalisiert;
  const kandidaten = (alleKosten || []).filter(echt);
  if (!kandidaten.length) return false;
  return positionenDerPeriode(expandRecurring(kandidaten, { bis: kostenHorizont(periode, anker) }), periode, anker).some(echt);
}

/** mod-statistik 10 — le refus du formulaire des règles, ou `null`. Un champ VIDÉ reste « vide » (les champs
 *  ne passent plus par `+valeur`, qui faisait de "" un 0 enregistré sans un mot). */
export function wirtschaftRegelnFormFehler(form) {
  const f = form || {};
  const felder = { margeGruen: "Grün ab Marge (%)", margeOrange: "Orange ab Marge (%)",
    qualitaetMin: "Qualitäts-Schwelle (%)", verwaltungWert: "Verwaltungs-Wert" };
  for (const [feld, wort] of Object.entries(felder)) {
    const v = f[feld];
    if (v == null || (typeof v === "string" && clean(v) === "") || zahlAusDe(v) == null) return { feld, wort };
  }
  if (zahlAusDe(f.margeOrange) > zahlAusDe(f.margeGruen)) return { feld: "margeOrange", ordnung: true };
  return null;
}
/** Le formulaire en nombres (virgule allemande comprise) — ce que la porte reçoit. */
export function wirtschaftRegelnAusForm(form) {
  const f = form || {};
  return { ...f, margeGruen: zahlAusDe(f.margeGruen), margeOrange: zahlAusDe(f.margeOrange),
    qualitaetMin: zahlAusDe(f.qualitaetMin), verwaltungWert: zahlAusDe(f.verwaltungWert) };
}
