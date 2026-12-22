// ============================================================
//  S6 · 01.10.2026 — L'ERFAHRUNGSGEDÄCHTNIS : LA STATISTIQUE AVEC SON
//  PÉRIMÈTRE (fonctions pures).
//  (Concept concret v1, §4 : « Sur les six derniers dossiers comparables,
//   quatre retours concernaient la signature client » ; concept « entreprise
//   vivante » v1, §11 : « Une suggestion indique les cas comparables, leur
//   nombre et leurs limites » ; Wortlaut 268 et Wortlaut 274.)
//
//  UNE STATISTIQUE SANS PÉRIMÈTRE N'EST PAS UNE STATISTIQUE. Chaque chiffre
//  rendu ici voyage avec : combien de cas, quelle période, quelles Baustellen,
//  quels motifs, quelles sources, et ce qui a été LAISSÉ DEHORS et pourquoi.
//  Sous TROIS cas comparables, la fonction rend le compte et refuse de
//  conclure : `aussage` vaut `null`, et la phrase le dit.
//
//  « COMPARABLE » EST DÉFINI, ET LA DÉFINITION SE MONTRE (mission S6, ②) :
//  même client, même modèle de LN, même type de prestation. LA MESURE DIT
//  QUE LE TROISIÈME CRITÈRE N'EXISTE PAS DANS LA MAISON : aucun champ de
//  `src/` ne porte une Leistungsart (grep `leistungsart` : zéro occurrence le
//  01.10.2026). Le critère n'est donc PAS appliqué, et la définition affichée
//  le dit (« Leistungsart: nicht erfasst ») au lieu de faire croire qu'il a
//  filtré. Le jour où un champ existera, `VERGLEICH.leistungsart` passera à
//  `angewandt` et les cas sans valeur sortiront du compte en étant comptés.
//
//  AUCUNE PERSONNE DANS LE RÉSULTAT. Le Verlauf d'un rejet porte le nom de
//  qui a rejeté et de qui avait déposé (`details.wer`) : rien de cela n'est
//  copié. La statistique parle d'un client et d'un modèle de document — une
//  corrélation « ne justifie pas une décision automatique sur une personne »
//  (§11), et une statistique qui ne porte aucun nom ne peut en viser aucun.
//
//  D'OÙ VIENNENT LES CAS (le LN-Dossier, à ses deux étages) :
//   · le LN CLASSIQUE — un dossier par Baustelle et Leistungszeitraum
//     (`lnWarteschlange`, ln/dossier.js), dont les retours sont les entrées
//     `ln_abgelehnt` du Verlauf qui visent un de ses jours ; le motif est
//     celui du catalogue fermé `ABLEHNUNG_GRUENDE` (management.js) ;
//   · le LN DIGITAL — un document par racine de versions (`state:dokumente`),
//     dont les retours sont ses décisions `korrektur_angefordert`, reliées à
//     leur ligne de Verlauf quand elle existe. Leur motif est un TEXTE LIBRE :
//     aucun catalogue ne le range, et la statistique le compte « Motiv nicht
//     kategorisiert » au lieu de le deviner dans les mots.
// ============================================================
import { clean, slug } from "../format.js";
import { ABLEHNUNG_GRUENDE, grundLabel } from "../../modules/ln/management.js"; import { statistikMotivAn } from "../dokument/vitesseServeurFix1222.js";   // C2-ROUGES p15
import { istLeistungsnachweisVorlage, istLnwVorlage, LNW_VORLAGE_ID } from "../lnwVordruck.js";

/** Les six derniers — le nombre du §4. C'est un PARAMÈTRE, pas une loi :
 *  Proprietaire peut le changer (rapport S6, `offen`). */
export const FENSTER = 6;
/** En dessous, l'app compte et ne conclut pas (mission S6, ②). */
export const MINDEST_FAELLE = 3;

/** La définition de « comparable », critère par critère, avec son état. */
export const VERGLEICH = Object.freeze({
  kunde: Object.freeze({ text: "derselbe Kunde", angewandt: true }),
  modell: Object.freeze({ text: "dasselbe Muster des Leistungsnachweises", angewandt: true }),
  leistungsart: Object.freeze({ text: "dieselbe Leistungsart", angewandt: false,
    grund: "Leistungsart: nicht erfasst — die App führt dieses Feld nicht; das Kriterium wird nicht angewandt." }),
});

export const UNKATEGORISIERT = "unkategorisiert";
export const MOTIV_UNKATEGORISIERT_TEXT = "Motiv nicht kategorisiert";
export const KEINE_AUSSAGE_TEXT = "Weniger als drei vergleichbare Dossiers — keine Aussage.";

/** Les limites nommées, une par code. L'écran les rend telles quelles. */
export const GRENZE_TEXT = Object.freeze({
  quelle_klassisch_nicht_gelesen: "Klassische Leistungsnachweise nicht gelesen.",
  quelle_digital_nicht_gelesen: "Digitale Leistungsnachweise nicht gelesen.",
  quelle_verlauf_nicht_gelesen: "Verlauf nicht gelesen — Rückgaben klassischer Nachweise unbekannt.",
  ohne_zeitraum: "Dossiers ohne Leistungszeitraum, nicht gezählt",
  ohne_kunde: "Dossiers ohne Kunde, nicht gezählt",
  ohne_modell: "Dossiers ohne geregeltes Muster, nicht gezählt",
  unkategorisiert: "Rückgaben mit frei formuliertem Motiv, nicht kategorisiert",
  modell_aus_stammdaten: "Klassische Nachweise: Muster aus den heutigen Kundenstammdaten, nicht aus dem Dokument.",
  zwei_quellen: "Klassische und digitale Nachweise zusammengezählt: ein Kasten zählt einmal, eine Akte über mehrere Wochen kann mehrfach zählen.",
  leistungsart_nicht_erfasst: VERGLEICH.leistungsart.grund,
});

const txt = (v) => clean(v);
const nurListe = (v) => (Array.isArray(v) ? v.filter(Boolean) : []);
const gleich = (a, b) => { const x = slug(a), y = slug(b); return !!x && x === y; };
const MOTIV_IDS = new Set(ABLEHNUNG_GRUENDE.map((g) => g.id)); const motivDer = (e) => (statistikMotivAn() ? txt(e.grundCode) || txt(e.motiv) : txt(e.motiv));   // C2-ROUGES p15 (fix:statistik_motiv_1222) : la porte écrit le motif dans `grundCode` (ablage.korrekturAnfordern) ; AUS = `motiv` seul, comme hier

/** Le libellé d'un motif : celui du catalogue, ou la phrase qui dit qu'il
 *  n'y en a pas. Jamais un identifiant nu. */
export function motivLabel(motiv) {
  if (!motiv || motiv === UNKATEGORISIERT) return MOTIV_UNKATEGORISIERT_TEXT;
  return MOTIV_IDS.has(motiv) ? grundLabel(motiv) : MOTIV_UNKATEGORISIERT_TEXT;
}

// ------------------------------------------------------------
//  LES CAS — un dossier = une Baustelle et sa période.
// ------------------------------------------------------------

/**
 *  Les cas du LN CLASSIQUE. `dossiers` : la liste de `lnWarteschlange`
 *  (ou `null` si non lue). `verlauf` : les entrées du Verlauf, vive et
 *  archive (ou `null`). `modellFuer(kunde)` : le modèle réglé chez ce Kunde
 *  AUJOURD'HUI (la photo d'un LN papier ne dit pas son modèle) — `null` s'il
 *  n'est pas réglé.
 *
 *  Rend `null` quand les dossiers n'ont pas été lus. Sans Verlauf, rend les
 *  cas avec `rueckgabenBekannt: false` : « je n'ai pas lu les retours » n'est
 *  pas « il n'y a pas eu de retour ».
 */
export function faelleAusKlassisch({ dossiers = null, verlauf = null, modellFuer = null } = {}) {
  if (dossiers == null) return null;
  const vl = verlauf == null ? null : nurListe(verlauf);
  const abgelehnt = vl ? vl.filter((e) => e.aktion === "ln_abgelehnt") : null;
  return nurListe(dossiers).map((d) => {
    const keys = new Set(nurListe(d.tage).map((t) => txt(t.key)).filter(Boolean));
    const rueckgaben = abgelehnt == null ? [] : abgelehnt
      .filter((e) => keys.has(txt(e.ref)))
      .map((e) => {
        const g = e.details && typeof e.details === "object" ? txt(e.details.grundId) : "";
        return {
          motiv: MOTIV_IDS.has(g) ? g : UNKATEGORISIERT,
          am: txt(e.ts) || null, verlaufId: txt(e.id) || null,
          dokumentId: null, version: null, text: null,
        };
      });
    const kunde = txt(d.kunde) || null;
    const muster = txt(d.muster) || (kunde && typeof modellFuer === "function" ? txt(modellFuer(kunde)) : "");
    return {
      id: txt(d.id), quelle: "klassisch",
      kasten: d.weekTag != null && d.bi != null ? `${txt(d.weekTag)}|${d.bi}` : null,
      kunde, kundeQuelle: kunde ? "plan" : null,
      modell: muster ? LNW_VORLAGE_ID(muster) : null,
      modellQuelle: muster ? "kundenstammdaten" : null,
      leistungsart: null,
      baustelle: txt(d.titel) || null,
      von: d.zeitraum ? txt(d.zeitraum.von) || null : null,
      bis: d.zeitraum ? txt(d.zeitraum.bis) || txt(d.zeitraum.von) || null : null,
      rueckgaben, rueckgabenBekannt: abgelehnt != null,
    };
  });
}

/**
 *  Les cas du LN DIGITAL. Une racine de versions = un cas ; ses retours
 *  sont les décisions `korrektur_angefordert` de TOUTES ses versions, sauf le
 *  choix du papier (« Demander le papier ne signifie pas refuser la
 *  prestation », concept LN digital §3.5). `kundeFuer(baustelleKey)` rend le
 *  Kunde du plan quand le document ne le porte pas encore (un document né de
 *  la préparation n'a de Kunde qu'après sa Zuordnung — mesuré : `nachfuehren`
 *  ne le pose pas).
 */
export function faelleAusDokumenten({ dokumente = null, verlauf = null, kundeFuer = null } = {}) {
  if (dokumente == null) return null;
  const vl = verlauf == null ? [] : nurListe(verlauf)
    .filter((e) => e.aktion === "ausgangsdokument_korrektur_angefordert");
  const gruppen = new Map();
  for (const d of nurListe(dokumente)) {
    if (!istLeistungsnachweisVorlage(d.vorlage)) continue;
    const w = txt(d.wurzel) || txt(d.id);
    if (!w) continue;
    (gruppen.get(w) || gruppen.set(w, []).get(w)).push(d);
  }
  const raus = [];
  for (const [wurzel, versionen] of gruppen) {
    const sortiert = [...versionen].sort((a, b) => (Number(b.version) || 0) - (Number(a.version) || 0));
    const letzte = sortiert[0];
    const rueckgaben = [];
    // S061-7 (BUGS-947) — DEUX RETOURS IDENTIQUES CITAIENT LA MEME LIGNE.
    //  Le rapprochement se faisait sur l identifiant du document ET le texte du
    //  motif : deux retours portant le MEME motif sur la MEME version — ce qui
    //  arrive, un document revient deux fois pour la meme raison — trouvaient
    //  tous deux la PREMIERE ligne du Verlauf. La seconde ligne n etait citee
    //  par personne, et celui qui remonte a la source depuis le second retour
    //  tombait sur l acte du premier. Seule la REFERENCE etait fausse (le compte
    //  et les motifs etaient justes), mais une reference fausse est ce qui sert
    //  a verifier.
    //  Une ligne deja citee ne se cite plus : les retours sont parcourus dans
    //  l ordre, et chacun prend la premiere ligne encore libre.
    const verlaufVergeben = new Set();
    for (const v of sortiert) {
      for (const e of nurListe(v.entscheidungen)) {
        if (e.art !== "korrektur_angefordert" || txt(e.anfrageArt) === "papier") continue;
        const zeile = vl.find((z) => z.ref && txt(z.ref.id) === txt(v.id)
          && z.details && txt(z.details.grund) === txt(e.grund)
          && !verlaufVergeben.has(txt(z.id))) || null;
        if (zeile) verlaufVergeben.add(txt(zeile.id));
        rueckgaben.push({
          motiv: MOTIV_IDS.has(motivDer(e)) ? motivDer(e) : UNKATEGORISIERT,
          am: txt(e.am) || null, verlaufId: zeile ? txt(zeile.id) : null,
          dokumentId: txt(v.id), version: Number(v.version) > 0 ? Number(v.version) : null,
          text: txt(e.grund) || null,
        });
      }
    }
    const kundeDok = txt(letzte.kunde);
    const kundePlan = !kundeDok && typeof kundeFuer === "function" ? txt(kundeFuer(letzte.baustelle)) : "";
    raus.push({
      id: wurzel, quelle: "digital",
      kasten: txt(letzte.baustelle) || null,
      kunde: kundeDok || kundePlan || null,
      kundeQuelle: kundeDok ? "dokument" : (kundePlan ? "plan" : null),
      modell: istLnwVorlage(letzte.vorlage) ? txt(letzte.vorlage) : null,
      modellQuelle: istLnwVorlage(letzte.vorlage) ? "dokument" : null,
      leistungsart: null,
      baustelle: txt(letzte.baustelle) || null,
      von: letzte.zeitraum ? txt(letzte.zeitraum.von) || null : null,
      bis: letzte.zeitraum ? txt(letzte.zeitraum.bis) || txt(letzte.zeitraum.von) || null : null,
      rueckgaben, rueckgabenBekannt: true,
    });
  }
  return raus;
}

/** Les deux étages réunis. Un même Kasten tenu en classique ET en digital
 *  est UN cas : le digital (qui porte son modèle) le garde, et les retours
 *  classiques s'y ajoutent. `null` + `null` = non lu ; une seule source lue
 *  suffit pour rendre une liste. */
export function faelleVereinen(klassisch, digital) {
  if (klassisch == null && digital == null) return null;
  const dig = nurListe(digital);
  const kaesten = new Map(dig.filter((f) => f.kasten).map((f) => [f.kasten, f]));
  const raus = dig.map((f) => ({ ...f, rueckgaben: [...f.rueckgaben] }));
  const proKasten = new Map(raus.filter((f) => f.kasten).map((f) => [f.kasten, f]));
  for (const k of nurListe(klassisch)) {
    const zwilling = k.kasten && kaesten.has(k.kasten) ? proKasten.get(k.kasten) : null;
    if (zwilling) { zwilling.rueckgaben.push(...k.rueckgaben); zwilling.auchKlassisch = true; continue; }
    raus.push(k);
  }
  return raus;
}

// ------------------------------------------------------------
//  LA STATISTIQUE.
// ------------------------------------------------------------

/**
 *  « Sur les N derniers dossiers comparables, K concernaient tel motif. »
 *
 *  @param faelle   les cas (`faelleVereinen`), ou `null` si rien n'a été lu
 *  @param kontext  { kunde, modell, ausschliessen: [ids], vor: "AAAA-MM-JJ" }
 *                  — le dossier qu'on prépare, et la date avant laquelle un
 *                  dossier compte comme passé (sa période doit commencer
 *                  avant ; à défaut, tout ce qui n'est pas exclu compte)
 *  @param quellen  { klassisch, digital, verlauf } : true = lu, false = non lu
 *
 *  Rend `null` quand AUCUNE source n'a été lue. Sinon un objet qui porte
 *  toujours `definition`, `faelle` (le compte), `zeitraum`, `baustellen`,
 *  `motive`, `grenzen` et `quellen` (les ids d'où viennent les retours) ;
 *  `aussage` n'existe qu'à partir de trois cas.
 */
export function statistik({ faelle = null, kontext = null, quellen = null } = {}) {
  if (faelle == null) return null;
  const k = kontext && typeof kontext === "object" ? kontext : {};
  const q = quellen && typeof quellen === "object" ? quellen : {};
  const grenzen = [];
  if (q.klassisch === false) grenzen.push({ code: "quelle_klassisch_nicht_gelesen", anzahl: null });
  if (q.digital === false) grenzen.push({ code: "quelle_digital_nicht_gelesen", anzahl: null });
  if (q.verlauf === false) grenzen.push({ code: "quelle_verlauf_nicht_gelesen", anzahl: null });
  grenzen.push({ code: "leistungsart_nicht_erfasst", anzahl: null });

  const definition = {
    kriterien: Object.entries(VERGLEICH).map(([schluessel, c]) => ({
      schluessel, text: c.text, angewandt: c.angewandt,
      wert: schluessel === "kunde" ? (txt(k.kunde) || null)
        : schluessel === "modell" ? (txt(k.modell) || null) : null,
    })),
    fenster: FENSTER, mindest: MINDEST_FAELLE,
  };
  const leer = (grund) => ({
    gelesen: true, definition, faelle: 0, fenster: FENSTER, zeitraum: null, baustellen: [],
    motive: [], mitRueckgabe: 0, aussage: null, grund, grenzen, quellen: [], faelleIds: [],
  });
  // UN CRITÈRE INCONNU DANS LE DOSSIER PRÉPARÉ : pas de comparaison. Comparer
  // sur le client seul quand le modèle n'est pas réglé élargirait le cercle
  // sans le dire.
  if (!txt(k.kunde)) return leer("kunde_unbekannt");
  if (!txt(k.modell)) return leer("modell_unbekannt");

  const aus = new Set(nurListe(k.ausschliessen).map(txt));
  const vor = txt(k.vor);
  let ohneZeitraum = 0, ohneKunde = 0, ohneModell = 0;
  const kandidaten = [];
  for (const f of nurListe(faelle)) {
    if (aus.has(txt(f.id)) || (f.kasten && aus.has(txt(f.kasten)))) continue;
    if (!f.kunde) { ohneKunde += 1; continue; }
    if (!gleich(f.kunde, k.kunde)) continue;
    if (!f.modell) { ohneModell += 1; continue; }
    if (!gleich(f.modell, k.modell)) continue;
    if (!f.von || !f.bis) { ohneZeitraum += 1; continue; }
    if (vor && !(f.von < vor)) continue;
    kandidaten.push(f);
  }
  if (ohneZeitraum) grenzen.push({ code: "ohne_zeitraum", anzahl: ohneZeitraum });
  if (ohneKunde) grenzen.push({ code: "ohne_kunde", anzahl: ohneKunde });
  if (ohneModell) grenzen.push({ code: "ohne_modell", anzahl: ohneModell });

  const fenster = kandidaten
    .sort((a, b) => b.bis.localeCompare(a.bis) || b.von.localeCompare(a.von) || a.id.localeCompare(b.id))
    .slice(0, FENSTER);
  if (fenster.some((f) => f.modellQuelle === "kundenstammdaten"))
    grenzen.push({ code: "modell_aus_stammdaten", anzahl: fenster.filter((f) => f.modellQuelle === "kundenstammdaten").length });
  if (fenster.some((f) => f.quelle === "klassisch") && fenster.some((f) => f.quelle === "digital"))
    grenzen.push({ code: "zwei_quellen", anzahl: null });

  const n = fenster.length;
  const zeitraum = n ? {
    von: fenster.map((f) => f.von).sort()[0],
    bis: fenster.map((f) => f.bis).sort().slice(-1)[0],
  } : null;
  const baustellen = [...new Set(fenster.map((f) => f.baustelle).filter(Boolean))];

  // LES MOTIFS : par motif, le nombre de DOSSIERS qui en portent au moins un,
  // et le nombre de retours. « Quatre retours concernaient la signature » se
  // lit en dossiers — un dossier retourné trois fois pour la même raison ne
  // fait pas trois dossiers.
  const proMotiv = new Map();
  let unkategorisiert = 0;
  for (const f of fenster) {
    const gesehen = new Set();
    for (const r of nurListe(f.rueckgaben)) {
      const m = r.motiv || UNKATEGORISIERT;
      if (m === UNKATEGORISIERT) unkategorisiert += 1;
      const e = proMotiv.get(m) || { motiv: m, label: motivLabel(m), faelle: 0, rueckgaben: 0 };
      e.rueckgaben += 1;
      if (!gesehen.has(m)) { e.faelle += 1; gesehen.add(m); }
      proMotiv.set(m, e);
    }
  }
  if (unkategorisiert) grenzen.push({ code: "unkategorisiert", anzahl: unkategorisiert });
  const motive = [...proMotiv.values()].sort((a, b) => b.faelle - a.faelle || b.rueckgaben - a.rueckgaben
    || a.motiv.localeCompare(b.motiv));
  const mitRueckgabe = fenster.filter((f) => nurListe(f.rueckgaben).length > 0).length;
  const rueckgabenUnbekannt = fenster.filter((f) => f.rueckgabenBekannt === false).length;

  const quellenListe = fenster.flatMap((f) => nurListe(f.rueckgaben).map((r) => ({
    fall: f.id, baustelle: f.baustelle, motiv: r.motiv, motivLabel: motivLabel(r.motiv),
    am: r.am, verlaufId: r.verlaufId, dokumentId: r.dokumentId, version: r.version, text: r.text,
  })));

  // LE SEUIL : sous trois cas, on COMPTE et on ne CONCLUT pas.
  const haupt = motive.find((m) => m.motiv !== UNKATEGORISIERT) || null;
  const aussage = n >= MINDEST_FAELLE && haupt && rueckgabenUnbekannt === 0
    ? { faelle: n, motiv: haupt.motiv, motivLabel: haupt.label, motivFaelle: haupt.faelle }
    : null;
  return {
    gelesen: true, definition, faelle: n, fenster: FENSTER, zeitraum, baustellen,
    motive, mitRueckgabe, rueckgabenUnbekannt, aussage,
    grund: n < MINDEST_FAELLE ? "zu_wenig_faelle"
      : (rueckgabenUnbekannt ? "rueckgaben_nicht_gelesen" : (haupt ? null : "kein_kategorisiertes_motiv")),
    grenzen, quellen: quellenListe, faelleIds: fenster.map((f) => f.id),
  };
}
