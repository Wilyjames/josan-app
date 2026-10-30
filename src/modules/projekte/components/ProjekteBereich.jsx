// ============================================================
//  PROJEKTE & NACHTRÄGE — l'écran du Projektmanagers (n°108).
//  TROIS ÉTAGES, jamais énorme (exigence explicite) :
//   1 · cartes projets (Kunde · Projekt-Nr · barre de budget · Ampel) ;
//   2 · dans un projet : tableau par PÉRIODE (KW / Monat / Jahr) —
//       pas de liste de Baustellen ;
//   3 · une période DÉPLIÉE montre ses Baustellen (lien Postfach).
//  Le SOLL est einstellbar en détail (budget global, prix par fonction —
//  catalogue par Kunde en défaut —, heures par fonction, matériel,
//  personnel, exigences). Les candidats Nachtrag sortent pré-chiffrés ;
//  l'homme erfasst, reicht ein, la décision du Kunde s'enregistre.
// ============================================================
import { Fragment, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
// 04.09.2026, ronde « formatage » : les heures passent par l'autorité de la
// maison — « 0,0 h », jamais « 0.0 h » (format.js, à la suite du n°90).
import { euro, prozent, stunden, uid } from "../../../lib/format.js";
// 30.10.2026 · QCM K21.13 — la pièce du Nachweis passe par la porte de
// fichiers de la maison (compression, plafond, relecture) avant d'être
// référencée : jamais un renvoi vers un fichier qui n'existe pas.
import { prepFile, saveFile } from "../../../lib/files.js";
import { FUNKTIONEN, weekEinsaetze } from "../../../lib/woche.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { projekteRepository, PROJEKTE_QK } from "../repository.js";
import {
  projektIst, budgetStand, budgetHinweis, nachtragKandidaten, unbekannteNummern, fnCode, mitIstKorrektur,
  baustellenRegister, baustellenVorschlaegeFuerProjekt,
} from "../logic.js"; import { zahlDe } from "../logic.js";
// §9.3 : le chemin des statuts et la vue d'ensemble vivent ici — une seule
// source pour l'écran et le repository.
import { NACHTRAG_UEBERGANG, NACHTRAG_STATUS_WORT, nachtragUebersicht, forecast, nachtragErkennen,
  // 30.10.2026 · QCM K21.13 / K21.17 — le Nachweis et l'encaissement se lisent
  // par les MEMES fonctions que la porte et le document du client.
  nachtragNachweis, nachtragZahlungSummeCt } from "../nachtrag.js";
import { rechteDienst } from "../../../lib/dienste.js";
import { akteurPerson, verlaufAkteur } from "../../../lib/verlauf.js";
// n°123 : la boîte de la maison — jamais `window.confirm`, invisible en
// WebView native et incapable de dire ce qu'on perd.
import { frage } from "../../../lib/frage.js";
import DatumFeld from "../../../components/DatumFeld.jsx"; import TarifFeld from "../../../components/TarifFeld.jsx"; import { kommaText } from "../../../lib/tarifZahl.js"; // EXT-08 : même ligne, les citations par numéro tiennent
import { nachtragEinreichen } from "../../../lib/befehle.metier.js";
import MachbarkeitPanel from "./MachbarkeitPanel.jsx";

const CODES = FUNKTIONEN.map(fnCode);
// 04.09.2026 — la MÊME couleur dit le même degré partout sur cet écran :
// le liseré de la carte (.kf-item), le jeton d'état (.kf-chip) et la jauge
// lisent tous `stand.stufe`. Une seule table, pas trois `? :` recopiés.
const STUFE_FARBE = { ok: "gruen", warnung: "orange", ueber: "rot", offen: "grau", ohne_preis: "orange" };   // R3.4 P1
const STATUS_CHIP = { erfasst: "grau", pruefung: "orange", eingereicht: "orange", genehmigt: "gruen", abgelehnt: "rot", abgerechnet: "blau" };
const AKTION_LABEL = { eingereicht: "einreichen", genehmigt: "genehmigt (Kunde)", abgelehnt: "abgelehnt (Kunde)", abgerechnet: "abgerechnet", erfasst: "zurück zu erfasst", pruefung: "zur Prüfung geben" };

/** La barre de budget — verte, ambre à 80 %, rouge au-delà de 100 %. */
// ============================================================
//  12.08 · DÉFAUT n°89 (b) — LA BARRE PLAFONNAIT LE CHIFFRE, PAS SEULEMENT
//  LA BARRE.
//
//  Mesuré en production sur FINALTEST-PROJEKT-001 : budget 600 €, consommé
//  1 750 €. L'écran affichait **« 100 % · Rest: −1150,00 € »**.
//
//  Le `Math.min(100, …)` est juste pour la LARGEUR — une barre ne déborde pas
//  de son cadre. Appliqué au TEXTE, il transformait un dépassement de presque
//  trois fois le budget en « tout juste plein ». Le reste négatif à côté
//  disait la vérité, mais c'est le pourcentage qu'on lit d'abord.
// ============================================================
function BudgetBalken({ stand }) {
  if (!stand.gesamt) return <span className="fns">{tt("Kein Budget gesetzt")}</span>; if (stand.ohnePreis) return <span className="fns" data-anker="projekte.budget.ohne-preis">{tt("Kein Preis hinterlegt — Budgetverbrauch nicht messbar")}</span>; // R3.4 P1 : des heures, aucun prix — « 0 % » mentirait
  // La jauge, elle, arrondit à l'entier depuis toujours — « 83 % », aucun
  // séparateur décimal, donc rien à corriger ici (et le banc du 04.09 tient
  // à ce `title` mot pour mot : on ne le réécrit pas pour le plaisir).
  const pct = Math.round((stand.quote || 0) * 100);
  const breite = Math.min(100, Math.max(0, pct)); // la barre, elle, reste dans son cadre
  // n°114 — quand des avenants ont élargi le cadre, le pourcentage change de
  // dénominateur. On dit alors D'OÙ il vient : un chiffre qui bouge sans
  // raison visible se fait soupçonner, et à juste titre.
  const herkunft = stand.nachtrag
    ? ` (${euro(stand.basis)} + ${euro(stand.nachtrag)} ${tt("genehmigte Nachträge")})` : "";
  return (
    <>
      <div className="pj-balken" title={`${euro(stand.verbraucht)} / ${euro(stand.gesamt)}${herkunft}`}>
        <div className={"pj-fuell " + stand.stufe} style={{ width: breite + "%" }} />
        {/* 04.09.2026, règle (4) de Wilfrid · audit des cadres, point 7 :
            `.pj-balken` a une hauteur fixe de 22 px et `overflow:hidden`.
            La FAMILLE 6 donne l'ellipse — une ellipse sans `title` cache
            le chiffre au lieu de le couper proprement. Le texte entier
            reste donc lisible au survol, comme `DateiVorschau.jsx:51`. */}
        <span className="pj-balken-t" title={`${pct} % · ${tt("Rest")}: ${euro(stand.rest)}`}>{pct} % · {tt("Rest")}: {euro(stand.rest)}</span>
      </div>
      {!!stand.nachtrag && (
        <div className="fns">{tt("Rahmen")}: {euro(stand.gesamt)}{herkunft}</div>
      )}
    </>
  );
}

/** n°89 (a) — les heures d'un Ist CORRIGÉ À LA MAIN ne se lisent pas comme
 *  un décompte du plan. Mesuré : « 0 Schichten · 70.0 h » — un compteur de
 *  vacations à zéro à côté de soixante-dix heures, sans un mot. Le drapeau
 *  `korrigiert` existait ; il n'était lu qu'au fond du détail, pas là où la
 *  contradiction se voit. */
function IstKopf({ ist }) {
  return ist.korrigiert
    ? <>✎ {stunden(ist.gesamtStunden)} {tt("(von Hand korrigiert)")} · {ist.schichten} {tt("Schichten im Plan")}</>
    : <>{ist.schichten} {tt("Schichten")} · {stunden(ist.gesamtStunden)}</>;
}

/** ============================================================
 *  04.09.2026, ronde « formatage » (Wilfrid, 17 h 20, capture de la liste
 *  des huit projets) — « PROJEKTE & NACHTRÄGE (8) doit être mieux formaté ».
 *
 *  Ce qu'on lisait : un titre, « Kein Budget gesetzt » en gris, et tout au
 *  bout de la ligne « 0 Schichten · 0.0 h » — trois informations de rangs
 *  différents sur une seule ligne, un point décimal allemand en moins, et
 *  RIEN d'aligné d'une carte à l'autre : huit lignes de longueurs
 *  différentes, l'œil ne peut comparer aucun projet à son voisin.
 *
 *  La loi de la maison : « un chiffre-clé = SA ligne (grand), son étiquette
 *  au-dessus en petites capitales, sa sous-ligne EN DESSOUS en `.fns` ». Le
 *  bloc de droite la porte — le montant consommé en grand, le décompte des
 *  vacations dessous —, et sa largeur minimale en `ch` met les huit cartes
 *  sur la même colonne. Deux éléments distincts, jamais collés.
 *  ============================================================ */
function ZahlBlock({ gross, klein, titel }) {
  return (
    <span className="pj-zahl tnum" title={titel}>
      <b>{gross}</b>
      <span className="fns">{klein}</span>
    </span>
  );
}

/** Une case de la ligne méta : l'étiquette en petites capitales (`.lbl`),
 *  la valeur en dessous, tabulaire — Budget · Soll · Ist · Abweichung
 *  tombent ainsi les uns sous les autres d'une carte à la suivante. */
function MetaZahl({ label, wert, titel }) {
  return (
    <span className="pj-mz tnum" title={titel}>
      <span className="lbl">{label}</span>
      <b>{wert}</b>
    </span>
  );
}

// 01.10.2026 · S7 — `verf`, `antraege` et `qualis` viennent de l'hôte (App.jsx) :
// ce sont des états de l'application, pas des magasins que ce module lit.
// Absents, ils entrent à `null` dans « Machbarkeit prüfen », qui dit alors
// « nicht gelesen » au lieu de rendre « faisable ».
export default function ProjekteBereich({ data, drole, akteur: akteurName, toast, verf = null, antraege = null, qualis = null }) {
  const weeks = useMemo(() => (data && data.weeks) || [], [data]);
  // 01.10.2026 · QUI DÉCIDE A UN NOM (Wortlaut 260, n°159).
  //  Cette ligne déduisait l'acteur du PROFIL : « Administrator »,
  //  « Geschäftsführung », sinon « Projektmanager ». Un Nachtrag saisi par le
  //  Teamleiter portait donc `erfasstVon: "Projektmanager"`, et l'écran rendait
  //  « Genehmigt · Geschäftsführung » sur une décision d'argent. Le nom vient
  //  de l'hôte (`unterzeichnerName`, la même source que les zones de signature
  //  de la Phase C), la session est le repli, et `null` vaut mieux qu'un rôle :
  //  `akteurPerson` refuse tout libellé de profil.
  const akteur = akteurPerson(akteurName) || akteurPerson(verlaufAkteur()) || null;
  // §14.2 — deux droits distincts, tous deux dans la matrice : faire
  // avancer un dossier, et TRANCHER (§9.3 : seule la Geschaeftsfuehrung).
  const darfSchreiben = rechteDienst.darf("nachtrag", drole);
  // §9.3 : « nur die Geschäftsführung entscheidet über einen Nachtrag ».
  // Le Projektmanager prépare et soumet ; il n'accepte pas à la place du client.
  const darfEntscheiden = rechteDienst.darf("nachtrag_entscheiden", drole);

  const q = useQuery({ queryKey: PROJEKTE_QK, queryFn: async () => ({
    projekte: await projekteRepository.liste(),
    nachtraege: await projekteRepository.nachtraege(),
    kataloge: await projekteRepository.kataloge(),
  }) });
  const projekte = useMemo(() => (q.data && q.data.projekte) || [], [q.data]);
  const nachtraege = useMemo(() => (q.data && q.data.nachtraege) || [], [q.data]);
  const kataloge = useMemo(() => (q.data && q.data.kataloge) || {}, [q.data]);

  const [offenId, setOffenId] = useState(null);
  const [ansicht, setAnsicht] = useState("kw");
  const [aufgeklappt, setAufgeklappt] = useState(null); // clé de période dépliée
  const [neuOffen, setNeuOffen] = useState(false);
  const [form, setForm] = useState({ titel: "", kunde: "", pnr: "", shareId: "", sap: "", anrs: "", von: "", bis: "", budget: "" });
  const [katalogKunde, setKatalogKunde] = useState("");
  const [begruendung, setBegruendung] = useState({}); // ref -> texte
  // n°115 : le motif de la DÉCISION — id du Nachtrag -> texte. Il part dans
  // le `verlauf` et dans l'événement ; sans lui, un refus reste inexplicable.
  const [entscheidGrund, setEntscheidGrund] = useState({});
  const [registerSuche, setRegisterSuche] = useState("");
  const [registerKunde, setRegisterKunde] = useState(null); // Kunde déplié
  // n°108 : un Nachtrag que la machine ne voit pas — saisie LIBRE.
  // 30.10.2026 · QCM K21.13 / K21.17 — le Nachweis d'un Nachtrag (pièces,
  // Einsätze, Leistungsnachweise) et son Zahlungseingang, par id de Nachtrag.
  // Deux formulaires ouverts un à la fois : la carte reste lisible.
  const [nachweisId, setNachweisId] = useState(null);
  const [nachweisForm, setNachweisForm] = useState({ einsaetze: "", lnIds: "", dateien: [] });
  const [zahlId, setZahlId] = useState(null);
  const [zahlForm, setZahlForm] = useState({ betrag: "", datum: "", hinweis: "" });
  const nachweisDateiRef = useRef(null);
  const [freiOffen, setFreiOffen] = useState(false);
  const [frei, setFrei] = useState({ betreff: "", menge: "", einheit: "h", betrag: "", begruendung: "" });
  // n°112 : rattacher une Baustelle à la main.
  const [bstNeu, setBstNeu] = useState("");

  const projekt = projekte.find((p) => p.id === offenId) || null;
  const katalog = useMemo(() => projekt ? (kataloge[projekt.kunde] || {}) : {}, [projekt, kataloge]);
  const planIst = useMemo(() => projekt ? projektIst({ weeks, projekt, katalogKunde: katalog }) : null,
    [weeks, projekt, katalog]);
  // n°109 : le plan propose, la réalité corrige — tout ce qui chiffre
  // (budget, candidats, en-têtes) suit la valeur CORRIGÉE.
  const ist = useMemo(() => planIst ? mitIstKorrektur(planIst, projekt, katalog) : null,
    [planIst, projekt, katalog]);
  const projektNachtraege = useMemo(() => nachtraege.filter((n) => projekt && n.projektId === projekt.id)
    .sort((a, b) => String(b.ts).localeCompare(String(a.ts))), [nachtraege, projekt]);
  // n°114 : le cadre du jour, avenants accordés compris — pas celui du
  // premier jour. Sans eux, l'écran criait « dépassé » sur un projet que le
  // client venait justement d'élargir.
  const stand = useMemo(() => projekt ? budgetStand(projekt, ist, projektNachtraege) : null,
    [projekt, ist, projektNachtraege]);
  // 04.09.2026, ronde « formatage » : le Soll de la Maßnahme en heures — la
  // somme des heures commandées par fonction. `null` quand RIEN n'est saisi :
  // l'écran écrit alors « — ». « 0,0 h » affirmerait qu'on a commandé zéro
  // heure, ce qui n'est pas la même chose que « on ne sait pas encore ».
  const sollGesamtH = useMemo(() => {
    const v = Object.values((projekt && projekt.sollStunden) || {}).filter((x) => x != null && x !== "");
    return v.length ? v.reduce((s, x) => s + (+x || 0), 0) : null;
  }, [projekt]);
  const kandidaten = useMemo(() => projekt
    ? nachtragKandidaten({ projekt, ist, katalogKunde: katalog, vorhandene: nachtraege }) : [],
    [projekt, ist, katalog, nachtraege]);
  // n°116 : le budget se PILOTE, il ne se facture pas. L'alerte vit à côté de
  // la barre — là où on lit déjà le budget — et non dans une liste dont chaque
  // ligne porte un bouton « Als Nachtrag erfassen ».
  const budgetWarnung = useMemo(() => projekt
    ? budgetHinweis({ projekt, ist, nachtraege: projektNachtraege }) : null,
    [projekt, ist, projektNachtraege]);
  const vorschlaege = useMemo(() => unbekannteNummern({ weeks, projekte }), [weeks, projekte]);
  // n°108 : le REGISTRE — toutes les Baustellen classées Kunde → Nummern.
  const register = useMemo(() => baustellenRegister({ weeks }), [weeks]);
  // §9.3 — deux faits que `projektIst` ne rend pas : jusqu'à QUAND on a
  // réellement travaillé, et COMBIEN de personnes distinctes. Sans eux,
  // « prolongation » et « personnel en plus » resteraient muets.
  const istRand = useMemo(() => {
    if (!projekt) return { bisDatum: "", personen: 0 };
    const orte = new Set((projekt.baustellen || []).map((b) => String(b).toLowerCase()));
    const leute = new Set();
    let bis = "";
    for (const w of weeks) {
      for (const e of weekEinsaetze(w) || []) {
        if (!e || (orte.size && !orte.has(String(e.baustelle || "").toLowerCase()))) continue;
        if (e.name) leute.add(e.name);
        const d = dayDate(w.monday, e.tag);
        const iso = d ? isoDay(d) : "";
        if (iso && iso > bis) bis = iso;
      }
    }
    return { bisDatum: bis, personen: leute.size };
  }, [weeks, projekt]);
  const registerGefiltert = useMemo(() => {
    const s = registerSuche.trim().toLowerCase();
    if (!s) return register;
    return register.map((g) => ({ ...g,
      eintraege: g.eintraege.filter((e) =>
        [g.kunde, ...(e.namen || []), ...(e.pnrs || []), ...(e.anrs || []), ...(e.saps || []), ...(e.shareIds || [])]
          .some((x) => String(x || "").toLowerCase().includes(s))) }))
      .filter((g) => g.eintraege.length);
  }, [register, registerSuche]);
  const kunden = useMemo(() => [...new Set([...Object.keys(kataloge), ...projekte.map((p) => p.kunde)].filter(Boolean))].sort(), [kataloge, projekte]);
  // n°112 : les Vorschläge du projet + toutes les Baustellen du plan (saisie manuelle).
  const bstVorschlaege = useMemo(() => projekt
    ? baustellenVorschlaegeFuerProjekt({ weeks, projekt }) : [], [weeks, projekt]);
  const alleBaustellen = useMemo(() =>
    [...new Set(register.flatMap((g) => g.eintraege.flatMap((e) => e.namen || [])))].sort(), [register]);
  const uebernehmen = async (c) => {
    try {
      await projekteRepository.aendern(projekt.id, (p) => ({
        anrs: [...new Set([...(p.anrs || []), ...(c.anrs || [])])],
        baustellen: [...new Set([...(p.baustellen || []), ...(c.namen || [])])],
      }), akteur);
      toast && toast(tt("Baustelle übernommen ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };

  const anlegen = async (vor) => {
    try {
      const f = vor ? { titel: vor.baustelle || "", kunde: vor.kunde || "", pnr: vor.pnr || "",
        anrs: vor.anr ? [vor.anr] : [] } : { ...form, anrs: form.anrs.split(",").map((x) => x.trim()).filter(Boolean) };
      const neu = await projekteRepository.anlegen(f, akteur);
      setNeuOffen(false); setForm({ titel: "", kunde: "", pnr: "", shareId: "", sap: "", anrs: "", von: "", bis: "", budget: "" });
      setOffenId(neu.id);
      // BUGS-947 · S185-7 — ET QUAND RIEN N'A ÉTÉ CRÉÉ, ON LE DIT. La porte
      // reconnaît le double clic (même titre, même Projekt-Nr, même Kunde,
      // écrit à l'instant) et rend le projet qui existe déjà. L'écran
      // annonçait quand même « Projekt angelegt ✓» : il ouvrait un projet
      // déjà là en faisant croire qu'il venait de naître.
      toast && toast(neu && neu.schonVorhanden
        ? tt("Dieses Projekt gibt es schon — es wird geöffnet, nichts wurde neu angelegt.")
        : tt("Projekt angelegt ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };
  // Lot 522 : un champ COMPOSÉ (zeitraum, budget, sollStunden, preise,
  // istKorrektur, les listes de Zuordnung) se passe en fonction `(p) => …`,
  // lue par le repository sur le projet COURANT du magasin, jamais sur le
  // `projekt` de ce rendu : deux blurs rapprochés écrivaient l'un sur l'autre.
  const sollSetzen = async (patch) => {
    try { await projekteRepository.aendern(projekt.id, patch, akteur); }
    catch (e) { toast && toast(e.message, "err"); }
  };
  // ============================================================
  //  04.09.2026, règle (1) de Wilfrid · audit A1-13 — LE « × » QUI
  //  DÉPLAÇAIT UN BUDGET SANS UN MOT.
  //
  //  Les deux croix de « BAUSTELLEN DES PROJEKTS » appelaient `sollSetzen`
  //  EN DIRECT : un clic distrait sur une puce large de trois caractères
  //  retirait une A-Nr ou une Baustelle du Projekt. Ce n'est pas un
  //  affichage : `projektIst` et `budgetStand` lisent CETTE liste. Le
  //  chiffre d'affaires et les coûts de la Zuordnung retirée cessent
  //  aussitôt de compter dans le budget et dans le forecast des Nachträge —
  //  la jauge saute, et rien ne dit pourquoi.
  //
  //  La doctrine du 04.09 nomme « Zuordnung » ; l'acte est très important
  //  sans être irréversible (on ré-attache d'un clic, juste en dessous) :
  //  la question est due, le mot d'irréversibilité ne l'est pas.
  // ============================================================
  const zuordnungEntfernen = async (was, name, patch) => {
    const a = await frage({
      titel: tt("Zuordnung aus dem Projekt entfernen?"),
      text: `${tt(was)} ${name} — ${projekt.titel || projekt.pnr || projekt.id}`,
      details: tt("Erlöse und Kosten dieser Zuordnung zählen danach nicht mehr zum Projekt-Budget.") + "\n"
        + tt("Rückgängig: unten wieder zuordnen — die Baustelle selbst bleibt bestehen."),
      gefahr: true, okLabel: tt("Zuordnung entfernen"),
    });
    if (!a) return;
    await sollSetzen(patch);
    toast && toast(tt("Zuordnung entfernt ✓"));
  };
  /** n°123 — la porte de sortie d'une Maßnahme.
   *
   *  On NOMME le projet et ce qu'il emporte (ses Nachträge), on exige le mot
   *  LÖSCHEN comme pour une Baustelle, et on demande le MOTIF — que le
   *  repository réclame déjà et qui part au Verlauf. Une suppression sans
   *  raison consignée est une trace qui ne sert à personne six mois plus tard.
   *
   *  Ce qui NE part pas : les Baustellen du projet. Un chantier existe
   *  indépendamment de la Maßnahme qui le regroupe — c'est la leçon du n°121,
   *  où confondre les deux aurait détruit ce que personne n'avait demandé. */
  const projektLoeschen = async () => {
    const nomme = projekt.titel || projekt.pnr || projekt.id;
    const a = await frage({
      titel: tt("Projekt wirklich löschen?"), text: nomme, gefahr: true,
      // 04.09.2026, règle (1) de Wilfrid · audit A2-37 : « le plus proche de
      // la conformité de toute l'app — il manque littéralement une phrase ».
      // `projekteRepository.loeschen` n'a pas de Papierkorb (audit §0.3) :
      // le projet et ses Nachträge ne reviennent pas. La ligne du Verlauf
      // dit qu'on gardera la TRACE de l'acte, pas la Maßnahme.
      details: `${projektNachtraege.length} ${tt("Nachtrag/Nachträge")} · `
        + `${(projekt.baustellen || []).length} ${tt("zugeordnete Baustelle(n) bleiben bestehen")}\n\n`
        + tt("Dieser Schritt ist unwiderruflich: das Projekt und seine Nachträge kommen nicht in den Papierkorb.") + "\n"
        + tt("Die Löschung wird im Verlauf protokolliert."),
      wort: tt("LÖSCHEN"), okLabel: tt("OK, löschen"),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, platzhalter: tt("z. B. Testdaten") },
    });
    if (!a || !a.ok) return;
    try {
      await projekteRepository.loeschen(projekt.id, akteur, a.text);
      setOffenId(null); setAufgeklappt(null);
      toast && toast(tt("Projekt gelöscht ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };
  const erfassen = async (k) => {
    try {
      const n = await projekteRepository.nachtragErfassen({ projektId: projekt.id, ref: k.ref, typ: k.typ,
        betreff: k.betreff, menge: k.menge, einheit: k.einheit, betrag: k.betrag,
        begruendung: begruendung[k.ref] || "" }, akteur);
      // S186-7 : même règle que le projet — un doublon reconnu se dit.
      toast && toast(n && n.schonVorhanden
        ? tt("Dieser Nachtrag ist schon erfasst — es wurde kein zweiter angelegt.")
        : tt("Nachtrag erfasst ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };
  const statusSetzen = async (n, status) => {
    // §14.1 : l'écran ne fait que proposer les pas possibles — la commande
    // vérifie le droit, le circuit, et dit ce que le pas entraîne.
    // n°115 : …et le MOTIF part avec. La commande refuse une Ablehnung sans
    // lui ; le message revient par le `catch` et s'affiche tel quel.
    const notiz = (entscheidGrund[n.id] || "").trim();
    // K21.17 : le numéro de facture du pas « abgerechnet », saisi dans la
    // boîte ci-dessous. Vide partout ailleurs — aucun autre pas ne l'écrit.
    let rechnungNr = "";
    // ============================================================
    //  04.09.2026 — DÉCISION DE LA SESSION (audit §F) : les décisions non
    //  destructrices mais IMPORTANTES, prises d'un clic direct avec motif,
    //  reçoivent aussi la question « Bist du sicher ? ».
    //
    //  Ici la porte est celle du Kunde : « genehmigt » fait entrer le montant
    //  du Nachtrag dans l'Erlös du projet (§9.3 — « Erlös seulement si
    //  genehmigt »), « abgelehnt » le retire, et « abgerechnet » ferme la
    //  ligne. Trois boutons `.btn-ghost sm` alignés côte à côte, à la souris
    //  comme au pouce : la voisine du bouton qu'on visait décide des milliers
    //  d'euros. On NOMME donc le Nachtrag et son MONTANT avant le geste.
    //
    //  Le mot d'irréversibilité n'est dû qu'à « abgerechnet » : c'est le seul
    //  statut d'où `NACHTRAG_UEBERGANG` (nachtrag.js:145) ne repart nulle
    //  part. Un refus se retravaille (l.144), un accord s'abrègne encore.
    //  Le motif n'est PAS redemandé ici — il est déjà saisi dans le champ
    //  « Grund der Entscheidung » juste au-dessus ; la boîte le RELIT, pour
    //  qu'on voie partir ce qu'on a écrit, et la commande refuse toujours
    //  une Ablehnung sans lui (n°115).
    // ============================================================
    if (status === "genehmigt" || status === "abgelehnt" || status === "abgerechnet") {
      const wirkung = status === "genehmigt"
        ? tt("Der Betrag zählt danach zum Erlös des Projekts — Budget-Rahmen und Rentabilität ändern sich.")
        : status === "abgelehnt"
          ? tt("Der Betrag zählt nicht zum Erlös. Ein abgelehnter Nachtrag lässt sich später wieder zur Prüfung geben.")
          : tt("Dieser Schritt ist endgültig: ein abgerechneter Nachtrag hat keinen weiteren Schritt mehr.");
      // ============================================================
      //  30.10.2026 · QCM K21.17 — LA BOÎTE DE « abgerechnet » DEMANDE LE
      //  NUMÉRO DE FACTURE. C'est le pas qui affirme qu'une facture existe ;
      //  il ne part donc plus sans la nommer. Le champ est capturé par la
      //  boîte de la maison (`eingabe`), qui rend `{ ok, text }` — et jamais
      //  la chaîne nue, pour qu'un texte vide ne se lise pas « annulé ».
      //  L'ENCAISSEMENT N'EST PAS DEMANDÉ ICI : il est facultatif et il
      //  s'écrit après coup, sur la carte (bloc « Zahlungseingang »).
      // ============================================================
      const sicher = await frage({
        titel: tt("Bist du sicher?"),
        text: `${n.nr} · ${n.betreff || tt(n.typLabel || n.typ)} — ${euro(n.betrag)}`,
        ...(status === "abgerechnet"
          ? { eingabe: { label: tt("Rechnungsnummer (Pflicht)"), pflicht: true } } : {}),
        // 17.09.2026 — la boîte relisait le motif pour les TROIS pas. Or le
        // champ « Grund der Entscheidung » n'est rendu qu'en face d'un
        // genehmigt/abgelehnt offert (l.1035) : au pas « abgerechnet » il est
        // toujours vide, et la boîte de la facturation parlait donc chaque
        // fois d'une Ablehnung qui n'est pas à l'ordre du jour. Le motif écrit
        // se montre toujours ; le rappel de l'obligation ne se dit que là où
        // la porte l'exige vraiment.
        details: wirkung
          + (notiz ? `\n\n${tt("Grund der Entscheidung")}: ${notiz}`
            : status === "abgerechnet" ? ""
              : "\n\n" + tt("Kein Grund eingetragen — bei einer Ablehnung verlangt ihn die Tür.")),
        gefahr: status !== "genehmigt",
        okLabel: tt(AKTION_LABEL[status] || status),
      });
      if (status === "abgerechnet") {
        if (!sicher || !sicher.ok) return;
        rechnungNr = sicher.text;
      } else if (!sicher) return;
    }
    try {
      const { auswirkungen } = await nachtragEinreichen({ nachtrag: n, status, akteur, drole, notiz, rechnungNr });
      const erloes = auswirkungen.find((a) => a.was === "erloes");
      toast && toast(tt("Gespeichert ✓") + (erloes ? " · " + tt(erloes.text) : ""));
      setEntscheidGrund((g) => ({ ...g, [n.id]: "" }));
    } catch (e) { toast && toast(e.message, "err"); }
  };
  // ------------------------------------------------------------
  //  30.10.2026 · QCM K21.13 — LE NACHWEIS S'ATTACHE ICI, SUR LA CARTE.
  //  Le formulaire s'ouvre sur l'état DÉJÀ écrit (on complète, on n'efface
  //  pas par surprise) ; la pièce passe par la porte de fichiers de la maison
  //  AVANT d'être référencée — jamais un renvoi vers un fichier qui n'existe
  //  pas (même doctrine que l'Anlage d'un Bericht).
  // ------------------------------------------------------------
  const nachweisOeffnen = (n) => {
    const nw = nachtragNachweis(n);
    setNachweisForm({ einsaetze: nw.einsaetze.join(", "), lnIds: nw.lnIds.join(", "),
      dateien: nw.dateien });
    setNachweisId(n.id);
  };
  const nachweisDateiWaehlen = async (ev) => {
    const d = ev.target.files && ev.target.files[0];
    ev.target.value = "";
    if (!d) return;
    try {
      const pf = await prepFile(d, 1600);
      const fid = uid();
      await saveFile(fid, pf);
      setNachweisForm((x) => ({ ...x, dateien: [...(x.dateien || []),
        { dateiId: fid, name: pf.name, typ: pf.type || null }] }));
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const nachweisSpeichern = async (n) => {
    const liste = (txt) => String(txt || "").split(",").map((x) => x.trim()).filter(Boolean);
    try {
      await projekteRepository.nachtragNachweisSetzen({ id: n.id,
        dateien: nachweisForm.dateien || [],
        einsaetze: liste(nachweisForm.einsaetze), lnIds: liste(nachweisForm.lnIds) }, akteur);
      setNachweisId(null);
      toast && toast(tt("Nachweis gespeichert ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };
  // K21.17 — l'encaissement : facultatif, autant de fois qu'il le faut, et il
  // ne change ni le statut ni l'Erlös (la somme facturée y compte déjà).
  const zahlungSpeichern = async (n) => {
    try {
      await projekteRepository.nachtragZahlung({ id: n.id, betrag: zahlForm.betrag,
        datum: zahlForm.datum, hinweis: zahlForm.hinweis }, akteur);
      setZahlId(null); setZahlForm({ betrag: "", datum: "", hinweis: "" });
      toast && toast(tt("Zahlungseingang erfasst ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };
  const pdf = async (n) => {
    try {
      const { nachtragDokument } = await import("../export.js");
      const { erzeugePremiumPdf } = await import("../../../lib/export/pdf.js");
      await erzeugePremiumPdf(nachtragDokument({ projekt, nachtrag: n }));
      toast && toast(tt("PDF exportiert"));
    } catch (e) { toast && toast(e.message || tt("Export fehlgeschlagen"), "err"); }
  };
  const projektPdf = async () => {
    try {
      const { projektDokument } = await import("../export.js");
      const { erzeugePremiumPdf } = await import("../../../lib/export/pdf.js");
      await erzeugePremiumPdf(projektDokument({ projekt, ist, budget: stand, ansicht }));
      toast && toast(tt("PDF exportiert"));
    } catch (e) { toast && toast(e.message || tt("Export fehlgeschlagen"), "err"); }
  };

  // ============ ÉTAGE 1 — les cartes projets ============
  if (!projekt) return (
    <div className="kf-lt stk">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">📁</span>
          <span className="sec-t">{tt("PROJEKTE & NACHTRÄGE")} ({projekte.length})</span>
          {/* `.sec-act` porte déjà le `margin-left:auto` et la marge de droite
              de tous les en-têtes de la maison — un `style` en pixels de plus
              ne faisait que redire, moins bien, ce que la feuille sait. */}
          {darfSchreiben && <div className="sec-act no-print">
            <button className="btn-ghost sm"
              onClick={() => setNeuOffen(!neuOffen)}>➕ {tt("Neues Projekt")}</button></div>}
        </div>
        <div className="sec-b">
          <div className="hint">{tt("Jedes Projekt (Maßnahme) sammelt seine Baustellen über die Nummern des Kastens — Projekt-Nr. zuerst, sonst A-Nummer. Budget & Soll werden am Anfang eingestellt; das Ist kommt aus dem Plan, KW für KW. Abweichungen werden zu Nachtrags-Kandidaten — erfasst, eingereicht, entschieden, abgerechnet.")}</div>
          {/* 14.10.2026, ANC3 — `pm-projekt-anlegen` (7 cit.) nomme « le bouton
              Neues Projekt, les champs du formulaire (Kunde, Projekt-Nr.,
              A-Nummern, Share-ID, SAP-Nr., von, bis, Budget) ET son Anlegen ».
              Une ancre nomme UN élément (banc n°467 ④) : c'est la feuille qui
              tient les champs ET le bouton « Anlegen » qui la porte. Le bouton
              « ➕ Neues Projekt » n'est que son interrupteur — il ne rend cette
              feuille visible que quand `neuOffen`, et c'est elle que la fiche
              décrit par le détail. */}
          {neuOffen && <div className="fgrid no-print pj-abstand" data-anker="pm-projekt-anlegen">
            <label>{tt("Titel (Maßnahme)")}
              <input className="inp" value={form.titel} onChange={(e) => setForm({ ...form, titel: e.target.value })} /></label>
            <label>{tt("Kunde")}
              <input className="inp" list="pj-kunden" value={form.kunde} onChange={(e) => setForm({ ...form, kunde: e.target.value })} /></label>
            <datalist id="pj-kunden">{kunden.map((k) => <option key={k} value={k} />)}</datalist>
            <label>{tt("Projekt-Nr.")}
              <input className="inp" value={form.pnr} onChange={(e) => setForm({ ...form, pnr: e.target.value })} /></label>
            <label>{tt("A-Nummern (Komma)")}
              <input className="inp" value={form.anrs} onChange={(e) => setForm({ ...form, anrs: e.target.value })} /></label>
            <label>{tt("Share-ID (FWD)")}
              <input className="inp" value={form.shareId} onChange={(e) => setForm({ ...form, shareId: e.target.value })} /></label>
            <label>{tt("SAP-Nr. (FWD)")}
              <input className="inp" value={form.sap} onChange={(e) => setForm({ ...form, sap: e.target.value })} /></label>
            <label>{tt("von")}
              <DatumFeld className="inp" value={form.von} onChange={(e) => setForm({ ...form, von: e.target.value })} /></label>
            <label>{tt("bis")}
              <DatumFeld className="inp" value={form.bis} onChange={(e) => setForm({ ...form, bis: e.target.value })} /></label>
            <label>{tt("Budget (€, vom Kunden)")}
              <input className="inp" type="number" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} /></label>
            <div className="fakt">
              <button className="btn-ghost sm" onClick={() => setNeuOffen(false)}>{tt("Abbrechen")}</button>
              <button className="btn-dark" onClick={() => anlegen(null)}>{tt("Anlegen")}</button>
            </div>
          </div>}
          {!projekte.length && !neuOffen &&
            <div className="hint">{tt("Noch kein Projekt — oben anlegen, oder unten aus den Nummern des Plans übernehmen.")}</div>}
          {/* ============================================================
              04.09.2026, ronde « formatage » — LA LISTE DES PROJETS.
              Une `.kf-liste` de `.kf-item` : le liseré gauche dit le degré
              du budget, l'en-tête porte le titre et les jetons du Kasten,
              la ligne méta aligne Budget · Soll · Ist · Abweichung, et le
              bloc de droite met le montant consommé de tous les projets sur
              la MÊME colonne. Ce que Wilfrid voyait avant : trois faits de
              rangs différents empilés sur une ligne, rien d'alignable.
              ============================================================ */}
          <div className="kf-liste pj-abstand">
          {projekte.map((p) => {
            // AUDIT 06.08 (JOSAN-P1-031) — la carte calculait le budget sur l'Ist
            // BRUT du plan, alors que la vue du projet ouvert applique
            // `mitIstKorrektur`. Le n°109(a) dit pourtant : « une valeur saisie
            // REMPLACE celle du plan pour CE code (budget consommé et candidats
            // Nachtrag suivent la valeur corrigée) ». Le Projektmanager corrigeait
            // l'Ist à la main, ouvrait le projet — 100 % — puis revenait à la
            // liste et lisait 83 %. Deux chiffres pour le même projet, selon
            // l'écran. La correction s'applique désormais aux deux endroits.
            const pIstRoh = projektIst({ weeks, projekt: p, katalogKunde: kataloge[p.kunde] || {} });
            const pIst = mitIstKorrektur(pIstRoh, p, kataloge[p.kunde] || {});
            // n°114 : la LISTE lit le même cadre que la vue ouverte — la leçon
            // du n°109(b) juste au-dessus vaut aussi pour les avenants.
            const pStand = budgetStand(p, pIst, nachtraege.filter((n) => n.projektId === p.id));
            // BUGS-947 · JOSAN-V2-L16 (C-SUR) — « PRÜFUNG » N'ÉTAIT PAS
            // COMPTÉ OUVERT. Le circuit du §9.3 est erfasst → pruefung →
            // eingereicht → genehmigt/abgelehnt → abgerechnet : un Nachtrag
            // EN RELECTURE est aussi peu réglé qu'un Nachtrag saisi, et le
            // compte de la carte le sautait. Un projet dont tous les
            // avenants étaient en Prüfung affichait « 0 offen » pendant que
            // la vue ouverte en listait trois.
            const offenN = nachtraege.filter((n) => n.projektId === p.id
              && ["erfasst", "pruefung", "eingereicht"].includes(n.status)).length;
            const genehmigtEur = nachtraege.filter((n) => n.projektId === p.id && ["genehmigt", "abgerechnet"].includes(n.status))
              .reduce((s, n) => s + (n.betrag || 0), 0);
            // Le Soll de la Maßnahme (heures commandées) et l'écart que la
            // réalité a creusé — c'est LUI qui fabrique les Nachtrag-Kandidaten,
            // il a donc sa place sur la carte, chiffré, et non deux écrans plus
            // loin. `null` quand aucun Soll n'est saisi : « — », jamais « 0,0 h »,
            // qui affirmerait qu'on n'a rien commandé.
            const sollH = Object.values(p.sollStunden || {}).reduce((s, v) => s + (+v || 0), 0);
            const hatSoll = Object.values(p.sollStunden || {}).some((v) => v != null && v !== "");
            const abwH = hatSoll ? pIst.gesamtStunden - sollH : null;
            return (
              <div key={p.id} data-anker="projekte.projekt" className={"kf-item klickbar " + (STUFE_FARBE[pStand.stufe] || "grau")}
                onClick={() => setOffenId(p.id)} role="button" tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && setOffenId(p.id)}>
                <div className="kf-item-h">
                  <span aria-hidden="true">📁</span>
                  <b className="kf-item-t">{p.titel || p.pnr || "—"}</b>
                  {p.kunde && <span className="kf-chip blau">{p.kunde}</span>}
                  {p.pnr && <span className="kf-chip grau">📋 {p.pnr}</span>}
                  {/* Le jeton d'ÉTAT du budget — la même couleur que le liseré
                      et que la jauge. « Kein Budget gesetzt » n'est plus une
                      ligne grise perdue sous le titre : c'est un état, il se
                      lit comme les autres. */}
                  <span className={"kf-chip " + (STUFE_FARBE[pStand.stufe] || "grau")}>
                    {!pStand.gesamt ? tt("Kein Budget gesetzt") : pStand.ohnePreis ? tt("Kein Preis hinterlegt") : `${prozent((pStand.quote || 0) * 100)} ${tt("Budget")}`}</span>
                  {pIst.korrigiert && <span className="kf-chip grau">✎ {tt("(von Hand korrigiert)")}</span>}
                  {offenN > 0 && <span className="kf-chip orange">⚖ {offenN} {tt("Nachtrag offen")}</span>}
                  {genehmigtEur > 0 && <span className="kf-chip gruen">✓ {euro(genehmigtEur)} {tt("genehmigt")}</span>}
                  <ZahlBlock gross={euro(pStand.verbraucht)}
                    klein={`${pIst.schichten} ${tt("Schichten")} · ${stunden(pIst.gesamtStunden)}`}
                    titel={tt("Verbraucht")} />
                </div>
                <div className="kf-item-z">
                  <MetaZahl label={tt("Budget")} wert={pStand.gesamt ? euro(pStand.gesamt) : "—"} />
                  <MetaZahl label={tt("Soll")} wert={hatSoll ? stunden(sollH) : "—"} />
                  <MetaZahl label={tt("Ist")} wert={stunden(pIst.gesamtStunden)} />
                  <MetaZahl label={tt("Abweichung")}
                    wert={abwH == null ? "—" : (abwH > 0 ? "+" : "") + stunden(abwH)} />
                </div>
                {!!pStand.gesamt && <BudgetBalken stand={pStand} />}
              </div>);
          })}
          </div>
          {/* 17.09.2026 — ces vignettes se rendaient pour TOUT LE MONDE et le
              droit ne vivait que dans le `onClick` : un profil sans le domaine
              `nachtrag` voyait un bouton ordinaire, le pressait, et rien ne se
              passait — ni projet, ni toast, ni motif. Un bouton qui ne dit pas
              son refus est pire qu'un bouton absent (décision du 09.08). Les
              Vorschläge du même Kunde, plus bas (l.744), se cachaient déjà
              ainsi : la même porte prend la même forme. */}
          {darfSchreiben && vorschlaege.length > 0 && <>
            <div className="hint pj-abstand">💡 {tt("Nummern im Plan OHNE Projekt — übernehmen legt das Projekt an (nichts geschieht automatisch):")}</div>
            {/* `.kf-lt-akt` EST la rangée de boutons de la maison — même
                gouttière, même retour à la ligne, et la loi du pouce (44 px)
                en dessous de 640 (styles.js:2930). */}
            <div className="kf-lt-akt pj-abstand">
              {vorschlaege.slice(0, 8).map((v, i) => (
                <button key={i} className="btn-ghost sm" onClick={() => anlegen(v)}>
                  ➕ {v.pnr ? "📋 " + v.pnr : "A-Nr " + v.anr}{v.kunde ? ` · ${v.kunde}` : ""}</button>))}
            </div>
          </>}
          {/* n°108 : LE BAUSTELLEN-REGISTER — toutes les Baustellen du plan,
              classées Kunde → Projekt-Nr → A-Nummer (+ Share-ID/SAP).
              Compact : un Kunde se déplie, la recherche traverse tout. */}
          <div className="kf-item pj-abstand">
            <div className="kf-item-h">
              <span aria-hidden="true">🗂</span>
              <b className="kf-item-t">{tt("Baustellen-Register — nach Kunde, Projekt-Nr, A-Nummer, SAP")}</b>
              <span className="grow" />
              <input className="inp w-kurz no-print" value={registerSuche}
                placeholder={tt("Suchen: Kunde, Baustelle, Nummer …")}
                onChange={(e) => setRegisterSuche(e.target.value)} />
            </div>
            {!registerGefiltert.length &&
              <div className="hint">{tt("Nichts gefunden — das Register füllt sich aus dem Wochenplan (Kunde + Nummern im Kasten).")}</div>}
            {registerGefiltert.map((g) => {
              const offen = registerKunde === g.kunde || !!registerSuche.trim();
              return (
                <div key={g.kunde} className="kf-liste pj-abstand">
                  <button className="linkbtn" onClick={() => setRegisterKunde(offen ? null : g.kunde)}>
                    {offen ? "▾" : "▸"} <b>{g.kunde}</b> · {g.eintraege.length} {tt("Baustelle(n)")} · {g.eintraege.reduce((s, e) => s + e.schichten, 0)} {tt("Schichten")}
                  </button>
                  {offen && <div className="table-scroll pj-abstand">
                    <table className="tbl"><thead><tr>
                      <th>{tt("Baustelle")}</th><th>{tt("Projekt-Nr.")}</th><th>{tt("A-Nr.")}</th>
                      <th className="abw-md">{tt("Share-ID")}</th><th className="abw-md">{tt("SAP")}</th>
                      <th className="r">{tt("Schichten")}</th><th>{tt("Wochen")}</th>
                    </tr></thead><tbody>
                      {g.eintraege.map((e, i) => (
                        <tr key={i}>
                          {/* n°111 : UNE ligne par chantier réel — le nom le plus
                              fréquent porte la ligne, les variantes en infobulle. */}
                          <td className="b" title={(e.namen || []).length > 1 ? (e.namen || []).join(" · ") : undefined}>
                            {e.baustelle}{(e.namen || []).length > 1 ? <span className="fns"> +{e.namen.length - 1}</span> : null}</td>
                          <td>{(e.pnrs || []).length ? e.pnrs.map((p) => <span key={p} className="kf-chip blau pj-zelle-chip">📋 {p}</span>) : "—"}</td>
                          <td className="tnum">{(e.anrs || []).join(", ") || "—"}</td>
                          <td className="abw-md">{(e.shareIds || []).join(", ") || "—"}</td>
                          <td className="abw-md">{(e.saps || []).join(", ") || "—"}</td>
                          <td className="r tnum">{e.schichten}</td>
                          <td className="fns">{e.wochen.length <= 2 ? e.wochen.join(", ") : `${e.wochen[0]} → ${e.wochen[e.wochen.length - 1]} (${e.wochen.length})`}</td>
                        </tr>))}
                    </tbody></table>
                  </div>}
                </div>);
            })}
          </div>

          {/* Le catalogue de prix PAR KUNDE — le défaut de chaque projet. */}
          {/* 14.10.2026, ANC3 — `pm-projekt-bearbeiten` (12 cit.) : le bandeau de
              correction d'un projet, avec son champ « Kunde wählen/tippen … ».
              Le catalogue de prix qu'il coiffe EST ancré (`projekte.preiskatalog.`,
              une ancre construite par poste) ; le bandeau, lui, ne l'était pas. */}
          <div className="kf-item no-print pj-abstand" data-anker="pm-projekt-bearbeiten">
            <div className="kf-item-h">
              <span aria-hidden="true">💶</span>
              <b className="kf-item-t">{tt("Preiskatalog je Kunde (€/h Verkauf)")}</b>
              <span className="grow" />
              <input className="inp w-kurz" list="pj-kunden" placeholder={tt("Kunde wählen/tippen …")}
                value={katalogKunde} onChange={(e) => setKatalogKunde(e.target.value)} />
            </div>
            {katalogKunde && <div className="table-scroll tarif-matrix pj-abstand">
              <table className="tbl"><thead><tr>{CODES.map((c) => <th key={c} className="r">{c}</th>)}</tr></thead>
                {/* ============================================================
                    17.09.2026 — LE CATALOGUE S'ÉCRIVAIT À CHAQUE FRAPPE.
                    Le champ était contrôlé et appelait `katalogSetzen` sur
                    `onChange` : taper « 48.5 » posait QUATRE prix de vente
                    successifs — « 4 », « 48 », « 48. », « 48.5 » — et quatre
                    lignes `katalog_preis` au Verlauf. Trois de ces prix sont
                    faux, et ce catalogue est le DÉFAUT de tout projet du
                    Kunde : entre deux frappes, un candidat Nachtrag pouvait
                    se chiffrer à 4 €/h. Les voisins de cet écran (Budget,
                    Soll, Preis, Ist) écrivent au `blur` depuis toujours ;
                    la même saisie prend la même forme. La clef porte le Kunde :
                    changer de client doit remonter des champs neufs, sinon
                    un champ non contrôlé garderait le prix du précédent.
                   ============================================================ */}
                <tbody><tr>{CODES.map((c) => (
                  <td key={katalogKunde.trim() + "|" + c} className="r" data-anker={"projekte.preiskatalog." + katalogKunde.trim() + "." + c}><TarifFeld className="inp cell w-betrag"
                    defaultValue={(kataloge[katalogKunde.trim()] || {})[c] ?? ""} placeholder="—" disabled={!darfSchreiben}
                    onBlur={(e) => projekteRepository.katalogSetzen(katalogKunde.trim(), c, e.target.value, akteur)
                      .catch((err) => toast && toast(err.message, "err"))} /></td>))}
                </tr></tbody></table>
            </div>}
          </div>
        </div>
      </section>
    </div>
  );

  // ============ ÉTAGE 2 — UN projet ============
  const perioden = (ist.perioden[ansicht] || []);
  /* 14.10.2026, ANC3 — la racine de l'écran porte le nom de la vue
     (`hoch474-projekte`, 4 cit., V3 ; décision ④, forme K16), comme
     `BilanzSchirm.jsx:39`. */
  return (
    <div className="kf-lt stk" data-anker="projekte">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">📁</span>
          <span className="sec-t" data-anker="projekte.titel">{projekt.titel || projekt.pnr}</span>
          {/* Les trois boutons de l'en-tête dans UNE rangée `.sec-act` +
              `.kf-lt-akt` : une seule gouttière, un seul retour à la ligne,
              plus trois marges en pixels qui ne s'accordaient pas (10 / 6 / 6). */}
          <div className="sec-act no-print"><div className="kf-lt-akt">
          <button className="btn-ghost sm" onClick={projektPdf}>📄 {tt("PDF")}</button>
          {/* ============================================================
              13.08 · DÉFAUT n°123 — UN PROJET NE POUVAIT PAS ÊTRE SUPPRIMÉ.

              Trouvé en finissant S-150 : `projekteRepository.loeschen()`
              existe depuis toujours — motif obligatoire, journalisation,
              écriture sérialisée — et **aucun écran ne l'appelait**. Une
              Maßnahme créée par erreur, un doublon, un projet de test :
              rien ne pouvait en sortir. Deuxième famille de ce journal :
              une fonction complète, et personne pour l'appeler.

              Le garde-fou est celui des Baustellen — le mot LÖSCHEN — plus
              le MOTIF, que le repository exige déjà et qui part au Verlauf.
              ============================================================ */}
          {darfSchreiben && (
            <button className="btn-ghost sm danger" data-anker="pm-projekt-loeschen"
              onClick={projektLoeschen}>🗑 {tt("Löschen")}</button>
          )}
          <button className="btn-ghost sm" data-anker="projekte.zurueck" onClick={() => { setOffenId(null); setAufgeklappt(null); }}>← {tt("Alle Projekte")}</button>
          </div></div>
        </div>
        <div className="sec-b">
          <div className="uk-fakten">
            {projekt.kunde && <span>💼 {projekt.kunde}</span>}
            {projekt.pnr && <span>📋 {tt("Projekt")}: {projekt.pnr}</span>}
            {projekt.shareId && <span>{tt("🔗 Share-ID:")} {projekt.shareId}</span>}
            {projekt.sap && <span>{tt("🗂 SAP:")} {projekt.sap}</span>}
            {(projekt.anrs || []).length > 0 && <span>{tt("A-Nr:")} {projekt.anrs.join(", ")}</span>}
            {(projekt.zeitraum && (projekt.zeitraum.von || projekt.zeitraum.bis)) &&
              <span>📆 {projekt.zeitraum.von || "…"} → {projekt.zeitraum.bis || "…"}</span>}
          </div>
          {/* Le budget en toutes lettres AVANT sa jauge : quatre cases —
              Budget · Soll · Ist · Abweichung — étiquette en petites
              capitales, chiffre tabulaire en dessous. La jauge illustre ; ce
              sont ces quatre nombres qu'on relit. */}
          <div className="kf-item-z pj-abstand">
            <MetaZahl label={tt("Budget")} wert={stand.gesamt ? euro(stand.gesamt) : "—"}
              titel={stand.nachtrag ? `${euro(stand.basis)} + ${euro(stand.nachtrag)}` : undefined} />
            <MetaZahl label={tt("Soll")} wert={sollGesamtH != null ? stunden(sollGesamtH) : "—"} />
            <MetaZahl label={tt("Ist")} wert={stunden(ist.gesamtStunden)} />
            <MetaZahl label={tt("Abweichung")}
              wert={sollGesamtH == null ? "—"
                : (ist.gesamtStunden - sollGesamtH > 0 ? "+" : "") + stunden(ist.gesamtStunden - sollGesamtH)} />
            <MetaZahl label={tt("Verbraucht")} wert={euro(stand.verbraucht)} />
            <MetaZahl label={tt("Rest")} wert={stand.gesamt ? euro(stand.rest) : "—"} />
          </div>
          <div className="kf-liste pj-abstand"><BudgetBalken stand={stand} /></div>
          {/* n°116 — l'alerte de PILOTAGE, à côté du budget qu'elle commente.
              Elle informe ; elle ne propose plus de facturer un avenant.
              (Décision Wilfrid du 13.08, en jouant S-100.) */}
          {budgetWarnung && (
            /* Pas un `wchip` : celui-ci passe la phrase en CAPITALES, et une
               ligne entière de majuscules crie — précisément ce qu'on vient de
               retirer à cette alerte. Elle se lit comme la ligne « Rahmen »
               au-dessus, avec la seule couleur pour dire son degré. */
            /* 04.09.2026 : et plus une couleur en dur dans le JSX. Deux
               teintes du thème (`C.amber` / `C.red`) écrites une fois dans la
               feuille — le mode sombre les suivait déjà pour tout le reste de
               l'écran, sauf pour cette ligne-là. */
            <div className={"fns pj-warn" + (budgetWarnung.stufe === "ueber" ? " ueber" : "")}>
              {budgetWarnung.stufe === "ueber" ? "⚠" : "◔"} {tt(budgetWarnung.text)}
            </div>
          )}
          {/* §9.4 FORECAST — la marge ACQUISE et la marge possible ne se
              confondent pas. Un Nachtrag non accordé n'est pas de la
              recette : il attend le oui du client. */}
          {(() => {
            const f = forecast({
              budgetCt: Math.round((stand.gesamt || 0) * 100),
              istKostenCt: Math.round((stand.verbraucht || 0) * 100),
              erloesGesichertCt: Math.round((+projekt.erloes || 0) * 100),
              nachtraege: projektNachtraege.map((n) => ({ status: n.status,
                betragCt: Math.round((+n.betrag || 0) * 100) })),
            });
            return (
              /* `.kf-item-z` replie déjà ses jetons (flex-wrap dans la feuille) —
                 le `style` ne faisait que le redire, avec une marge en pixels. */
              <div className="kf-item-z pj-abstand">
                <span className={"kf-chip " + (f.margeSicherCt < 0 ? "rot" : "gruen")}>
                  {tt("Marge gesichert")}: {euro(f.margeSicherCt / 100)}</span>
                {f.erloesMoeglichCt > 0 &&
                  <span className="kf-chip orange">
                    {tt("möglich bis")}: {euro(f.margeMoeglichCt / 100)}</span>}
                {f.ueberBudget && <span className="kf-chip rot">
                  {tt("Budget überschritten")}: {euro((f.kostenGesamtCt - f.budgetCt) / 100)}</span>}
                {f.hinweis && <span className="fns">{tt(f.hinweis)}</span>}
              </div>
            );
          })()}
        </div>
      </section>

      {/* ---- 01.10.2026 · S7 : « MACHBARKEIT PRÜFEN » (concept concret v1 §1).
          Le panneau simule, propose A/B/C et leur prix ; un humain enregistre
          une variante (Verlauf) et l'accepte sous conditions. Rien n'écrit le
          Wochenplan ici. La clé suit le projet : un autre projet repart d'une
          Anfrage neuve. ---- */}
      <div data-anker="machbarkeit.tor">
        <MachbarkeitPanel key={projekt.id} projekt={projekt}
          weeks={data && Array.isArray(data.weeks) ? data.weeks : null}
          sd={data && data.stammdaten ? data.stammdaten : null}
          verf={verf} antraege={antraege} qualis={qualis} katalogKunde={katalog}
          drole={drole} akteur={akteur} toast={toast} />
      </div>

      {/* ---- n°112 : LES BAUSTELLEN DU PROJET — Vorschläge + main ---- */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">🛠</span>
          <span className="sec-t" data-anker="projekte.baustellen">{tt("BAUSTELLEN DES PROJEKTS")}</span></div>
        <div className="sec-b">
          {/* Ce qui est rattaché : les numéros et les noms — retirables. */}
          <div className="uk-fakten">
            {projekt.pnr && <span>📋 {projekt.pnr}</span>}
            {(projekt.anrs || []).map((a) => <span key={"a" + a}>{tt("A-Nr")} {a}
              {darfSchreiben && <button className="edp-del no-print pj-weg"
                onClick={() => zuordnungEntfernen("A-Nr", a,
                  (p) => ({ anrs: (p.anrs || []).filter((x) => x !== a) }))}>{tt("×")}</button>}</span>)}
            {(projekt.baustellen || []).map((n) => <span key={"b" + n}>🛠 {n}
              {darfSchreiben && <button className="edp-del no-print pj-weg"
                onClick={() => zuordnungEntfernen("Baustelle", n,
                  (p) => ({ baustellen: (p.baustellen || []).filter((x) => x !== n) }))}>{tt("×")}</button>}</span>)}
            {!(projekt.pnr || (projekt.anrs || []).length || (projekt.baustellen || []).length) &&
              <span className="fns">{tt("Noch nichts zugeordnet — unten übernehmen oder von Hand eintragen.")}</span>}
          </div>
          {/* Les VORSCHLÄGE : les grappes du même Kunde qui n'appartiennent pas encore. */}
          {darfSchreiben && bstVorschlaege.length > 0 && <>
            <div className="hint">💡 {tt("Passende Baustellen dieses Kunden — übernehmen ordnet ihre Nummern und Namen dem Projekt zu (nichts geschieht automatisch):")}</div>
            <div className="kf-lt-akt pj-abstand">
              {/* 14.10.2026, ANC3 — `pm-baustellen-uebernehmen` (1 cit.) : le geste
                  qui rattache les numéros de chantier au projet. La SECTION est
                  ancrée (`projekte.baustellen`), le geste ne l'était pas. */}
              {bstVorschlaege.slice(0, 8).map((c, i) => (
                <button key={i} className="btn-ghost sm" data-anker="pm-baustellen-uebernehmen" data-id={c.baustelle} onClick={() => uebernehmen(c)}
                  title={[...(c.anrs || []), ...(c.pnrs || [])].join(", ")}>
                  ➕ {c.baustelle}{(c.anrs || []).length ? ` · A-Nr ${c.anrs.join(", ")}` : ""} · {c.schichten} {tt("Schichten")}</button>))}
            </div>
          </>}
          {/* La MAIN : n'importe quelle Baustelle du plan, ou un nom libre. */}
          {darfSchreiben && <div className="fgrid no-print pj-abstand">
            <label className="f2">{tt("Baustelle von Hand zuordnen (Name)")}
              <input className="inp" list="pj-alle-baustellen" value={bstNeu}
                onChange={(e) => setBstNeu(e.target.value)} /></label>
            <datalist id="pj-alle-baustellen">{alleBaustellen.map((n) => <option key={n} value={n} />)}</datalist>
            <div className="fakt">
              <button className="btn-ghost sm" disabled={!bstNeu.trim()}
                onClick={async () => {
                  await sollSetzen((p) => ({ baustellen: [...new Set([...(p.baustellen || []), bstNeu.trim()])] }));
                  setBstNeu(""); toast && toast(tt("Baustelle zugeordnet ✓"));
                }}>➕ {tt("zuordnen")}</button>
            </div>
          </div>}
        </div>
      </section>

      {/* ---- LE SOLL, einstellbar en détail ---- */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">🎯</span><span className="sec-t" data-anker="projekte.soll">{tt("SOLL — WAS DER KUNDE BESTELLT HAT")}</span></div>
        <div className="sec-b">
          <div className="fgrid no-print">
            <label>{tt("Budget (€, vom Kunden)")}
              <input className="inp" type="number" defaultValue={(projekt.budget || {}).gesamt || ""} disabled={!darfSchreiben}
                onBlur={(e) => { const v = +e.target.value || 0; sollSetzen((p) => ({ budget: { ...(p.budget || {}), gesamt: v } })); }} /></label>
            <label>{tt("Personal (Soll, frei)")}
              <input className="inp" defaultValue={projekt.sollPersonal || ""} disabled={!darfSchreiben}
                onBlur={(e) => sollSetzen({ sollPersonal: e.target.value })} /></label>
            <label className="f2">{tt("Anforderungen der Maßnahme (frei)")}
              <input className="inp" defaultValue={projekt.anforderungen || ""} disabled={!darfSchreiben}
                onBlur={(e) => sollSetzen({ anforderungen: e.target.value })} /></label>
            {/* ============================================================
                12.08 · n°92 (suite) — LA PÉRIODE NE SE SAISISSAIT QU'À LA
                CRÉATION.

                Le détail l'AFFICHAIT (« 📆 von → bis ») sans jamais permettre
                de la corriger. Un chantier dont les dates glissent — le cas
                courant — restait figé sur celles du premier jour, et la
                Prognose, qui vit de cette période, restait hors d'atteinte
                pour tout projet déjà créé.

                Réparer le déclencheur du n°92 sans ouvrir ce champ aurait
                laissé la colonne vide malgré tout : le câblage aurait été
                juste, et inutilisable.
               ============================================================ */}
            <label>{tt("Zeitraum von")}
              <DatumFeld className="inp" defaultValue={(projekt.zeitraum || {}).von || ""} disabled={!darfSchreiben}
                onBlur={(e) => { const v = e.target.value; sollSetzen((p) => ({ zeitraum: { ...(p.zeitraum || {}), von: v } })); }} /></label>
            <label>{tt("bis")}
              <DatumFeld className="inp" defaultValue={(projekt.zeitraum || {}).bis || ""} disabled={!darfSchreiben}
                onBlur={(e) => { const v = e.target.value; sollSetzen((p) => ({ zeitraum: { ...(p.zeitraum || {}), bis: v } })); }} /></label>
          </div>
          <div className="hint">{tt("Je Funktion: Soll-Stunden und Verkaufspreis. Leerer Preis = Katalog des Kunden.")}</div>
          <div className="table-scroll tarif-matrix">
            <table className="tbl"><thead><tr><th /> {CODES.map((c) => <th key={c} className="r">{c}</th>)}</tr></thead>
              <tbody>
                {/* 04.09.2026 : les largeurs NOMMÉES de la maison (R8) au lieu
                    de trois « 68 px » recopiés — `w-menge` pour des heures,
                    `w-betrag` pour un montant, en `ch` : le champ suit la
                    taille du texte, il ne la contredit plus. */}
                <tr><td className="b">{tt("Soll (h)")}</td>{CODES.map((c) => (
                  <td key={c} className="r"><TarifFeld className="inp cell w-menge" disabled={!darfSchreiben}
                    defaultValue={(projekt.sollStunden || {})[c] ?? ""} placeholder="—"
                    onBlur={(e) => { const v = e.target.value === "" ? undefined : +e.target.value; sollSetzen((p) => ({ sollStunden: { ...(p.sollStunden || {}), [c]: v } })); }} /></td>))}</tr>
                <tr><td className="b">{tt("Preis €/h")}</td>{CODES.map((c) => (
                  <td key={c} className="r"><TarifFeld className="inp cell w-betrag" disabled={!darfSchreiben}
                    defaultValue={(projekt.preise || {})[c] ?? ""} placeholder={katalog[c] != null ? kommaText(katalog[c]) : "—"}
                    onBlur={(e) => { const v = e.target.value === "" ? undefined : +e.target.value; sollSetzen((p) => ({ preise: { ...(p.preise || {}), [c]: v } })); }} /></td>))}</tr>
                {/* n°109 : le IST est ÉDITABLE — le plan propose (filigrane),
                    la réalité corrige ; champ vidé = retour à l'automatique. */}
                <tr><td className="b" title={tt("Editierbar — das Plan-Ist steht als Vorschlag im Feld; leer = automatisch")}>{tt("Ist (h)")} ✎</td>{CODES.map((c) => {
                  const ueber = (projekt.sollStunden || {})[c] != null && (ist.stunden[c] || 0) > +(projekt.sollStunden || {})[c];
                  const korr = (projekt.istKorrektur || {})[c];
                  // 04.09.2026 : le rouge du dépassement et le fond doré d'une
                  // valeur corrigée à la main étaient écrits en dur ICI — deux
                  // couleurs que le mode sombre ne pouvait pas suivre. Elles
                  // passent en classes (`.inp.ueber`, `.inp.korr`) ; le sens
                  // reste exactement le même.
                  return (
                  <td key={c} className="r"><TarifFeld
                    className={"inp cell w-menge" + (ueber ? " ueber" : "")
                      + (korr != null && korr !== "" ? " korr" : "")}
                    disabled={!darfSchreiben}
                    defaultValue={korr ?? ""} placeholder={planIst.stunden[c] ? stunden(planIst.stunden[c]) : "·"}
                    title={korr != null && korr !== "" ? tt("von Hand korrigiert — leeren = zurück zum Plan") : tt("Plan-Wert — tippen zum Korrigieren")}
                    onBlur={(e) => { const v = e.target.value === "" ? undefined : +e.target.value; sollSetzen((p) => ({ istKorrektur: { ...(p.istKorrektur || {}), [c]: v } })); }} /></td>);
                })}</tr>
              </tbody></table>
          </div>
          <div className="fgrid no-print pj-abstand">
            <label className="f2">{tt("Material (Soll) — Name: Menge, Komma-getrennt (z. B. ATWS: 4, Funkgerät: 8)")}
              <input className="inp" disabled={!darfSchreiben}
                defaultValue={(projekt.sollMaterial || []).map((m) => `${m.name}: ${m.menge}`).join(", ")}
                onBlur={(e) => sollSetzen({ sollMaterial: e.target.value.split(",").map((x) => {
                  const [name, menge] = x.split(":"); return { name: (name || "").trim(), menge: +(menge || 0) };
                }).filter((m) => m.name) })} /></label>
          </div>
        </div>
      </section>

      {/* ---- ÉTAGE 2/3 : le tableau par période, dépliable ---- */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">📈</span>
          {/* n°89 (a) : le même en-tête portait la même contradiction. */}
          <span className="sec-t" data-anker="projekte.verlauf">{tt("VERLAUF")} — <IstKopf ist={ist} /> · {euro(ist.verbraucht)}</span>
          <div className="sec-act no-print"><div className="pj-tabs">
            {[["kw", "KW"], ["monat", tt("Monat")], ["jahr", tt("Jahr")]].map(([k, l]) => (
              <button key={k} className={ansicht === k ? "on" : ""} onClick={() => { setAnsicht(k); setAufgeklappt(null); }}>{l}</button>))}
          </div></div>
        </div>
        <div className="sec-b">
          {ist.korrigiert && <div className="hint">✎ {tt("Das Ist wurde von Hand korrigiert — Budget und Kandidaten folgen der Korrektur; die Perioden unten zeigen den Plan.")}</div>}
          {!perioden.length && <div className="hint">{tt("Noch kein Einsatz trägt die Nummern dieses Projekts.")}</div>}
          {!!perioden.length && <div className="table-scroll ts-karten">
            {/* 04.09.2026, ronde RESPONSIVE — les periodes d'un projet sont une
                LISTE DE LECTURE : sous 620 px chaque periode devient une carte
                (`karten` + `data-l`), le libelle en titre et les trois chiffres
                sur leurs lignes, montant tabulaire a droite. Au-dessus de
                620 px le tableau ne bouge pas. */}
            <table className="tbl tbl-karten"><thead><tr>
              <th>{tt("Zeitraum")}</th><th className="r">{tt("Schichten")}</th>
              <th className="r">{tt("Stunden")}</th><th className="r">{tt("Verbraucht")}</th><th className="c no-print" /></tr></thead>
              <tbody>{perioden.map((z) => (<Fragment key={z.key}>
                <tr>
                  <td className="b" data-lbl={tt("Zeitraum")}>{z.label}</td>
                  <td className="r tnum" data-lbl={tt("Schichten")}>{z.schichten}</td>
                  <td className="r tnum" data-lbl={tt("Stunden")}>{stunden(z.stunden)}</td>
                  <td className="r tnum" data-lbl={tt("Verbraucht")}>{euro(z.verbraucht)}</td>
                  <td className="c no-print"><button className="linkbtn"
                    onClick={() => setAufgeklappt(aufgeklappt === z.key ? null : z.key)}>
                    {aufgeklappt === z.key ? "▾ " + tt("zu") : "▸ " + z.baustellen.length + " " + tt("Baustellen")}</button></td>
                </tr>
                {aufgeklappt === z.key && z.baustellen.map((bst) => (
                  <tr key={bst.key} className="pj-bst">
                    <td colSpan={5}>
                      <span className="fns">🛠 {bst.titel}{bst.anr ? ` · A-Nr ${bst.anr}` : ""}{bst.pnr ? ` · 📋 ${bst.pnr}` : ""} · {bst.weekTag}</span>
                    </td>
                  </tr>))}
              </Fragment>))}</tbody></table>
          </div>}
        </div>
      </section>

      {/* ---- Les CANDIDATS de la machine ---- */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">💡</span>
          <span className="sec-t" data-anker="projekte.nachtrag-kandidaten">{tt("NACHTRAG-KANDIDATEN — DIE MASCHINE ERKENNT, DER MENSCH ENTSCHEIDET")} ({kandidaten.length})</span></div>
        {/* §9.3 — les détections que la comparaison au Soll ne peut PAS voir :
            du monde en plus, une prolongation, un changement demandé par le
            client, un véhicule ou un hébergement de plus. Elles complètent
            les candidats ci-dessous, elles ne les remplacent pas. */}
        {(() => {
          const erk = nachtragErkennen({
            plan: { stunden: Object.values(projekt.sollStunden || {})
              .reduce((s, v) => s + (+v || 0), 0),
            bisDatum: (projekt.zeitraum && projekt.zeitraum.bis) || "" },
            ist: { stunden: ist.gesamtStunden,
              bisDatum: istRand.bisDatum,
              personen: istRand.personen,
              kundenaenderungen: projekt.kundenaenderungen || [] } });
          if (!erk.funde.length) return null;
          return (
            <div className="sec-b">
              <div className="hint">{tt("Über das Vereinbarte hinaus gearbeitet — was hier steht, ist noch kein Nachtrag: es ist der Hinweis, dass einer fällig sein könnte.")}</div>
              <div className="kf-liste pj-abstand">
                {erk.funde.map((f, i) => (
                  <div key={i} className="kf-item orange">
                    <div className="kf-item-h">
                      <b className="kf-item-t">{tt(f.wort)}</b>
                      <span className="grow" />
                      {f.menge && <span className="kf-chip grau">{f.menge}</span>}
                      <span className={"kf-chip " + (f.sicherheit === "gemessen" ? "blau" : "grau")}>
                        {tt(f.sicherheit === "gemessen" ? "gemessen" : "Hinweis")}</span>
                    </div>
                    <div className="kf-item-z"><span className="fns">{tt(f.text)}</span></div>
                  </div>))}
              </div>
            </div>);
        })()}
        <div className="sec-b">
          {!kandidaten.length && <div className="hint">{tt("Nichts über dem Soll — alles im Rahmen.")}</div>}
          {/* 04.09.2026 : un candidat est une LIGNE d'une liste — jeton de type
              à gauche, objet qui replie au milieu, montant à droite en
              tabulaire, aligné d'une ligne à l'autre. La même forme que les
              constats juste au-dessus ; le `.uk-karte` en faisait des blocs. */}
          <div className="kf-liste">
          {kandidaten.map((k) => (
            <div key={k.ref} className="kf-item orange">
              <div className="kf-item-h">
                <span className="kf-chip orange">{tt(k.typLabel)}</span>
                <b className="kf-item-t">{k.betreff}</b>
                {k.betrag > 0 && <ZahlBlock gross={euro(k.betrag)}
                  klein={k.menge ? `${zahlDe(k.menge)} ${k.einheit || ""}`.trim() : tt("geschätzt")} />}
              </div>
              {darfSchreiben && <div className="fgrid no-print pj-abstand">
                <label className="f2">{tt("Begründung (kommt ins Dokument)")}
                  <input className="inp" value={begruendung[k.ref] || ""}
                    onChange={(e) => setBegruendung({ ...begruendung, [k.ref]: e.target.value })} /></label>
                <div className="fakt"><button className="btn-dark" data-anker="projekte.nachtrag-erfassen" onClick={() => erfassen(k)}>⚖ {tt("Als Nachtrag erfassen")}</button></div>
              </div>}
            </div>))}
          </div>
        </div>
      </section>

      {/* ---- Les Nachträge erfasst : le circuit + le PDF ---- */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">⚖</span>
          <span className="sec-t" data-anker="projekte.nachtraege">{tt("NACHTRÄGE")} ({projektNachtraege.length})</span>
          {/* §9.3 — ce qui est acquis, ce qui est encore en jeu, et ce qui
              dort depuis trop longtemps. Un Nachtrag oublié en « erfasst »
              est une prestation offerte au client. */}
          <span className="sec-act fns">{tt(nachtragUebersicht(
            projektNachtraege.map((n) => ({ ...n, betragCt: Math.round((+n.betrag || 0) * 100) }))).text)}</span>
        </div>
        <div className="sec-b">
          {/* n°108 : la saisie LIBRE — pour ce que la machine ne détecte pas. */}
          {darfSchreiben && <div className="no-print pj-abstand">
            {!freiOffen
              ? <button className="btn-ghost sm" onClick={() => setFreiOffen(true)}>➕ {tt("Nachtrag frei erfassen")}</button>
              : <div className="fgrid">
                <label className="f2">{tt("Betreff")}
                  <input className="inp" value={frei.betreff} onChange={(e) => setFrei({ ...frei, betreff: e.target.value })} /></label>
                <label>{tt("Menge")}
                  <input className="inp w-menge" type="number" step="0.5" value={frei.menge} onChange={(e) => setFrei({ ...frei, menge: e.target.value })} /></label>
                <label>{tt("Einheit")}
                  <input className="inp w-kurz" value={frei.einheit} onChange={(e) => setFrei({ ...frei, einheit: e.target.value })} /></label>
                <label>{tt("Betrag €")}
                  <input className="inp w-betrag" type="number" step="0.01" value={frei.betrag} onChange={(e) => setFrei({ ...frei, betrag: e.target.value })} /></label>
                <label className="f2">{tt("Begründung (kommt ins Dokument)")}
                  <input className="inp" value={frei.begruendung} onChange={(e) => setFrei({ ...frei, begruendung: e.target.value })} /></label>
                <div className="fakt">
                  <button className="btn-ghost sm" onClick={() => setFreiOffen(false)}>{tt("Abbrechen")}</button>
                  <button className="btn-dark" onClick={async () => {
                    try {
                      const n = await projekteRepository.nachtragErfassen({ projektId: projekt.id, typ: "frei",
                        betreff: frei.betreff, menge: +frei.menge || 0, einheit: frei.einheit,
                        betrag: +frei.betrag || 0, begruendung: frei.begruendung }, akteur);
                      setFreiOffen(false); setFrei({ betreff: "", menge: "", einheit: "h", betrag: "", begruendung: "" });
                      toast && toast(n && n.schonVorhanden
                        ? tt("Dieser Nachtrag ist schon erfasst — es wurde kein zweiter angelegt.")
                        : tt("Nachtrag erfasst ✓"));
                    } catch (e) { toast && toast(e.message, "err"); }
                  }}>⚖ {tt("Erfassen")}</button>
                </div>
              </div>}
          </div>}
          {!projektNachtraege.length && <div className="hint">{tt("Noch keiner erfasst.")}</div>}
          {/* 04.09.2026 : UNE ligne par Nachtrag — le numéro et l'état à
              gauche, l'objet qui replie, le montant à droite en tabulaire.
              Le liseré de la carte porte la couleur du statut : on voit d'un
              coup d'œil ce qui dort en « erfasst » et ce qui est acquis. */}
          <div className="kf-liste">
          {projektNachtraege.map((n) => {
            // §9.3 : le chemin autorisé vit dans nachtrag.js — une seule
            // source, pour que l'écran et le repository ne divergent pas.
            const naechste = (NACHTRAG_UEBERGANG[n.status] || [])
              .filter((s) => darfEntscheiden || (s !== "genehmigt" && s !== "abgelehnt"));
            return (
              /* 14.10.2026, ANC3 — `chefin-nachtrag` (14 cit.) : LE GESTE QUI
                 TRANCHE un Nachtrag. Le circuit est ancré de bout en bout
                 (`projekte.nachtrag-kandidaten`, `.nachtrag-erfassen`,
                 `.nachtraege`, `.nachtrag-pdf`, `.nachtrag-status`) mais aucune
                 de ces cinq ancres ne nomme la DÉCISION : on pouvait suivre un
                 Nachtrag sans pouvoir le trancher. La carte porte le nom avec son
                 identité à côté, et le bouton de transition gagne `data-wert`
                 (l'idiome de `notation.notation.schuld-entscheiden`) : la
                 décision se vise alors exactement —
                 `[data-anker="chefin-nachtrag"][data-id=…] [data-wert="genehmigt"]`. */
              <div key={n.id} className={"kf-item " + (STATUS_CHIP[n.status] || "grau")} data-anker="chefin-nachtrag" data-id={n.id}>
                <div className="kf-item-h">
                  <span className="kf-chip grau">{n.nr}</span>
                  {/* 17.09.2026 — la pastille disait la CLEF de la machine
                      (« pruefung »), pas le mot du concept. `NACHTRAG_STATUS_WORT`
                      existe pour cela dans nachtrag.js, où vivent déjà le chemin
                      et la vue d'ensemble : une seule table de mots, sinon
                      l'écran et le refus de la porte ne nomment pas le même
                      état (nachtrag.js:155 cite déjà cette table). */}
                  <span className={"kf-chip " + (STATUS_CHIP[n.status] || "grau")}>
                    {tt(NACHTRAG_STATUS_WORT[n.status] || n.status)}</span>
                  <b className="kf-item-t">{n.betreff}</b>
                  <ZahlBlock gross={euro(n.betrag)}
                    klein={n.menge > 0 ? `${zahlDe(n.menge)} ${n.einheit || ""}`.trim() : tt(n.typLabel || n.typ)} />
                </div>
                <div className="kf-item-z">
                  <span className="fns">{tt(n.typLabel || n.typ)}</span>
                  {n.begruendung && <span className="fns">💬 {n.begruendung}</span>}
                  {/* 30.10.2026 · QCM K21.13 — CE QUE LE DOSSIER PORTE, DIT SUR
                      LA CARTE. Le document du client lit la même mesure
                      (`nachtragNachweis`) : l'écran et le PDF ne peuvent plus
                      dire deux choses du même Nachweis. Un Nachtrag SANS
                      Nachweis le dit — il ne se tait pas. */}
                  {(() => {
                    const nw = nachtragNachweis(n);
                    return nw.anzahl
                      ? <span className="fns" data-anker="projekte.nachtrag-nachweis">
                          📎 {tt("Nachweis")}: {nw.dateien.length} {tt("Anlage(n)")}
                          {" · "}{nw.einsaetze.length} {tt("Einsatz/Einsätze")}
                          {" · "}{nw.lnIds.length} {tt("Leistungsnachweis(e)")}</span>
                      : <span className="fns" data-anker="projekte.nachtrag-nachweis">
                          📎 {tt("Nachweis: noch keiner angehängt")}</span>;
                  })()}
                  {/* K21.17 — le numéro de facture, et ce qui est encaissé. Le
                      reste à encaisser se lit à côté : une facture émise n'est
                      pas un encaissement. */}
                  {n.rechnungNr && <span className="fns" data-anker="projekte.nachtrag-rechnung">
                    🧾 {tt("Rechnung")}: {n.rechnungNr}</span>}
                  {n.status === "abgerechnet" && (() => {
                    const bezahltCt = nachtragZahlungSummeCt(n);
                    const offenCt = Math.round((+n.betrag || 0) * 100) - bezahltCt;
                    return <span className="fns" data-anker="projekte.nachtrag-zahlung">
                      💶 {tt("Zahlungseingang")}: {euro(bezahltCt / 100)}
                      {offenCt > 0 ? ` · ${tt("offen")} ${euro(offenCt / 100)}` : ` · ${tt("vollständig")}`}</span>;
                  })()}
                </div>
                {/* ------------------------------------------------------------
                    30.10.2026 · QCM K21.13 — LE NACHWEIS S'ATTACHE. Trois
                    morceaux, tous facultatifs un par un : la pièce, les
                    Einsätze (SID) et les Leistungsnachweise. Le formulaire
                    s'ouvre sur ce qui est DÉJÀ écrit : « speichern » complète,
                    il ne vide pas par surprise.
                    ------------------------------------------------------------ */}
                {darfSchreiben && <div className="no-print pj-abstand">
                  {nachweisId !== n.id
                    ? <button className="btn-ghost sm" data-anker="projekte.nachtrag-nachweis-oeffnen"
                        onClick={() => nachweisOeffnen(n)}>📎 {tt("Nachweis anhängen")}</button>
                    : <div className="fgrid">
                      <label className="f2">{tt("Einsätze (SID, mit Komma getrennt)")}
                        <input className="inp" value={nachweisForm.einsaetze}
                          data-anker="projekte.nachtrag-nachweis-einsaetze"
                          onChange={(e) => setNachweisForm({ ...nachweisForm, einsaetze: e.target.value })} /></label>
                      <label className="f2">{tt("Leistungsnachweise (IDs, mit Komma getrennt)")}
                        <input className="inp" value={nachweisForm.lnIds}
                          data-anker="projekte.nachtrag-nachweis-ln"
                          onChange={(e) => setNachweisForm({ ...nachweisForm, lnIds: e.target.value })} /></label>
                      <div className="f2">
                        <span className="fns">📎 {(nachweisForm.dateien || []).length} {tt("Anlage(n)")}</span>
                        {/* `hidden` (l'attribut HTML), pas un `style` en dur :
                            cet écran n'en porte qu'UN, la largeur de la jauge,
                            et son banc de format le garde. */}
                        <input ref={nachweisDateiRef} type="file" accept="image/*,application/pdf" hidden
                          data-anker="projekte.nachtrag-nachweis-datei" onChange={nachweisDateiWaehlen} />
                        <button className="btn-ghost sm"
                          onClick={() => nachweisDateiRef.current && nachweisDateiRef.current.click()}>
                          ＋ {tt("Datei anhängen")}</button>
                      </div>
                      <div className="fakt">
                        <button className="btn-ghost sm" onClick={() => setNachweisId(null)}>{tt("Abbrechen")}</button>
                        <button className="btn-dark" data-anker="projekte.nachtrag-nachweis-speichern"
                          onClick={() => nachweisSpeichern(n)}>{tt("Nachweis speichern")}</button>
                      </div>
                    </div>}
                </div>}
                {/* K21.17 — l'encaissement : FACULTATIF, et seulement sur un
                    Nachtrag facturé. Il n'avance aucun statut. */}
                {darfSchreiben && n.status === "abgerechnet" && <div className="no-print pj-abstand">
                  {zahlId !== n.id
                    ? <button className="btn-ghost sm" data-anker="projekte.nachtrag-zahlung-oeffnen"
                        onClick={() => { setZahlForm({ betrag: "", datum: isoDay(new Date()), hinweis: "" }); setZahlId(n.id); }}>
                        💶 {tt("Zahlungseingang erfassen (freiwillig)")}</button>
                    : <div className="fgrid">
                      <label>{tt("Betrag €")}
                        <input className="inp w-betrag" type="number" step="0.01" value={zahlForm.betrag}
                          data-anker="projekte.nachtrag-zahlung-betrag"
                          onChange={(e) => setZahlForm({ ...zahlForm, betrag: e.target.value })} /></label>
                      <label>{tt("Datum")}
                        <DatumFeld className="inp w-datum" value={zahlForm.datum}
                          onChange={(e) => setZahlForm({ ...zahlForm, datum: e.target.value })} /></label>
                      <label className="f2">{tt("Hinweis")}
                        <input className="inp" value={zahlForm.hinweis}
                          onChange={(e) => setZahlForm({ ...zahlForm, hinweis: e.target.value })} /></label>
                      <div className="fakt">
                        <button className="btn-ghost sm" onClick={() => setZahlId(null)}>{tt("Abbrechen")}</button>
                        <button className="btn-dark" data-anker="projekte.nachtrag-zahlung-speichern"
                          onClick={() => zahlungSpeichern(n)}>{tt("Zahlungseingang speichern")}</button>
                      </div>
                    </div>}
                </div>}
                {/* n°115 — la décision porte son motif. Il est OBLIGATOIRE
                    pour une Ablehnung (décision du 09.08 : « un refus exige
                    son motif ») et bienvenu pour un accord : le numéro de
                    commande du client a sa place ici. Le texte rejoint le
                    `verlauf` du Nachtrag et l'événement, et il part au
                    Projektmanager avec la notification. */}
                {darfSchreiben && naechste.some((s) => s === "genehmigt" || s === "abgelehnt") && (
                  <label className="lbl pj-abstand">
                    {tt("Grund der Entscheidung (Pflicht bei Ablehnung)")}
                    {/* 04.09.2026, règle (3) de Wilfrid · audit des champs,
                        territoire 5 : ce champ n'avait AUCUNE className —
                        ni bordure, ni rayon, ni padding, ni la police de la
                        maison, à côté de boutons `.btn-ghost`. Le motif d'un
                        refus qui part au client se tapait dans un champ nu. */}
                    <input type="text" className="inp" value={entscheidGrund[n.id] || ""}
                      onChange={(e) => setEntscheidGrund((g) => ({ ...g, [n.id]: e.target.value }))} />
                  </label>
                )}
                <div className="kf-lt-akt no-print">
                  <button className="btn-ghost sm" data-anker="projekte.nachtrag-pdf" onClick={() => pdf(n)}>📄 {tt("PDF (für den Kunden)")}</button>
                  {darfSchreiben && naechste.map((s) => (
                    <button key={s} className="btn-ghost sm" data-anker="projekte.nachtrag-status" data-wert={s} onClick={() => statusSetzen(n, s)}>→ {tt(AKTION_LABEL[s] || s)}</button>))}
                </div>
                {/* Et une fois décidé, le motif se LIT — sinon on l'aurait
                    écrit pour un journal que personne n'ouvre. */}
                {(() => {
                  const d = [...(n.verlauf || [])].reverse()
                    .find((v) => (v.nach === "abgelehnt" || v.nach === "genehmigt") && String(v.notiz || "").trim());
                  return d ? (
                    <div className="fns">⚖ {tt(d.nach === "abgelehnt" ? "Abgelehnt" : "Genehmigt")}
                      {/* Les dossiers d'avant le 01.10 portent un libellé de
                          profil dans ce champ : il ne se rend pas comme un nom.
                          Le vrai auteur de ces mouvements est au Verlauf, qui
                          l'a toujours écrit par `akteurPerson`. */}
                      {akteurPerson(d.akteur) ? ` · ${akteurPerson(d.akteur)}` : ""} — {d.notiz}</div>
                  ) : null;
                })()}
              </div>);
          })}
          </div>
          <div className="hint">{tt("Genehmigte Nachträge zählen zum Erlös des Projekts — die Rentabilität des Statistikers wird wahr.")}</div>
        </div>
      </section>
    </div>
  );
}
