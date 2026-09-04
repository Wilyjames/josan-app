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
import { Fragment, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { FUNKTIONEN, weekEinsaetze } from "../../../lib/woche.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { projekteRepository, PROJEKTE_QK } from "../repository.js";
import {
  projektIst, budgetStand, budgetHinweis, nachtragKandidaten, unbekannteNummern, fnCode, mitIstKorrektur,
  baustellenRegister, baustellenVorschlaegeFuerProjekt,
} from "../logic.js";
// §9.3 : le chemin des statuts et la vue d'ensemble vivent ici — une seule
// source pour l'écran et le repository.
import { NACHTRAG_UEBERGANG, nachtragUebersicht, forecast, nachtragErkennen } from "../nachtrag.js";
import { rechteDienst } from "../../../lib/dienste.js";
// n°123 : la boîte de la maison — jamais `window.confirm`, invisible en
// WebView native et incapable de dire ce qu'on perd.
import { frage } from "../../../lib/frage.js";
import DatumFeld from "../../../components/DatumFeld.jsx";
import { nachtragEinreichen } from "../../../lib/befehle.metier.js";

const CODES = FUNKTIONEN.map(fnCode);
const STATUS_FARBE = { erfasst: "slate", pruefung: "amber", eingereicht: "amber", genehmigt: "green", abgelehnt: "red", abgerechnet: "blue" };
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
  if (!stand.gesamt) return <span className="fns">{tt("Kein Budget gesetzt")}</span>;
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
    ? <>✎ {ist.gesamtStunden.toFixed(1)} h {tt("(von Hand korrigiert)")} · {ist.schichten} {tt("Schichten im Plan")}</>
    : <>{ist.schichten} {tt("Schichten")} · {ist.gesamtStunden.toFixed(1)} h</>;
}

export default function ProjekteBereich({ data, drole, toast }) {
  const weeks = useMemo(() => (data && data.weeks) || [], [data]);
  const akteur = drole === "master" ? "Administrator" : drole === "chefin" ? "Geschäftsführung" : "Projektmanager";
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
      await projekteRepository.aendern(projekt.id, {
        anrs: [...new Set([...(projekt.anrs || []), ...(c.anrs || [])])],
        baustellen: [...new Set([...(projekt.baustellen || []), ...(c.namen || [])])],
      }, akteur);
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
      toast && toast(tt("Projekt angelegt ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };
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
      await projekteRepository.nachtragErfassen({ projektId: projekt.id, ref: k.ref, typ: k.typ,
        betreff: k.betreff, menge: k.menge, einheit: k.einheit, betrag: k.betrag,
        begruendung: begruendung[k.ref] || "" }, akteur);
      toast && toast(tt("Nachtrag erfasst ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };
  const statusSetzen = async (n, status) => {
    // §14.1 : l'écran ne fait que proposer les pas possibles — la commande
    // vérifie le droit, le circuit, et dit ce que le pas entraîne.
    // n°115 : …et le MOTIF part avec. La commande refuse une Ablehnung sans
    // lui ; le message revient par le `catch` et s'affiche tel quel.
    const notiz = (entscheidGrund[n.id] || "").trim();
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
      const sicher = await frage({
        titel: tt("Bist du sicher?"),
        text: `${n.nr} · ${n.betreff || tt(n.typLabel || n.typ)} — ${euro(n.betrag)}`,
        details: wirkung + "\n\n"
          + (notiz ? `${tt("Grund der Entscheidung")}: ${notiz}`
            : tt("Kein Grund eingetragen — bei einer Ablehnung verlangt ihn die Tür.")),
        gefahr: status !== "genehmigt",
        okLabel: tt(AKTION_LABEL[status] || status),
      });
      if (!sicher) return;
    }
    try {
      const { auswirkungen } = await nachtragEinreichen({ nachtrag: n, status, akteur, drole, notiz });
      const erloes = auswirkungen.find((a) => a.was === "erloes");
      toast && toast(tt("Gespeichert ✓") + (erloes ? " · " + tt(erloes.text) : ""));
      setEntscheidGrund((g) => ({ ...g, [n.id]: "" }));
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
          <span className="grow" />
          {darfSchreiben && <button className="btn-ghost sm no-print" style={{ margin: "0 10px" }}
            onClick={() => setNeuOffen(!neuOffen)}>➕ {tt("Neues Projekt")}</button>}
        </div>
        <div className="sec-b">
          <div className="hint">{tt("Jedes Projekt (Maßnahme) sammelt seine Baustellen über die Nummern des Kastens — Projekt-Nr. zuerst, sonst A-Nummer. Budget & Soll werden am Anfang eingestellt; das Ist kommt aus dem Plan, KW für KW. Abweichungen werden zu Nachtrags-Kandidaten — erfasst, eingereicht, entschieden, abgerechnet.")}</div>
          {neuOffen && <div className="fgrid no-print" style={{ marginTop: 10 }}>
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
              <button className="btn-prim" style={{ width: "auto" }} onClick={() => anlegen(null)}>{tt("Anlegen")}</button>
            </div>
          </div>}
          {!projekte.length && !neuOffen &&
            <div className="hint" style={{ marginTop: 8 }}>{tt("Noch kein Projekt — oben anlegen, oder unten aus den Nummern des Plans übernehmen.")}</div>}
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
            const offenN = nachtraege.filter((n) => n.projektId === p.id && ["erfasst", "eingereicht"].includes(n.status)).length;
            const genehmigtEur = nachtraege.filter((n) => n.projektId === p.id && ["genehmigt", "abgerechnet"].includes(n.status))
              .reduce((s, n) => s + (n.betrag || 0), 0);
            return (
              <div key={p.id} className="uk-karte pj-karte" onClick={() => setOffenId(p.id)} role="button" tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && setOffenId(p.id)}>
                <div className="uk-kopf">
                  <b className="uk-name">📁 {p.titel || p.pnr || "—"}</b>
                  {p.kunde && <span className="wchip blue">{p.kunde}</span>}
                  {p.pnr && <span className="wchip slate">📋 {p.pnr}</span>}
                  {offenN > 0 && <span className="wchip amber">⚖ {offenN} {tt("Nachtrag offen")}</span>}
                  {genehmigtEur > 0 && <span className="wchip green">✓ {euro(genehmigtEur)} {tt("genehmigt")}</span>}
                  <span className="grow" />
                  <span className="fns tnum"><IstKopf ist={pIst} /></span>
                </div>
                <BudgetBalken stand={pStand} />
              </div>);
          })}
          {vorschlaege.length > 0 && <>
            <div className="hint" style={{ marginTop: 12 }}>💡 {tt("Nummern im Plan OHNE Projekt — übernehmen legt das Projekt an (nichts geschieht automatisch):")}</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {vorschlaege.slice(0, 8).map((v, i) => (
                <button key={i} className="btn-ghost sm" onClick={() => darfSchreiben && anlegen(v)}>
                  ➕ {v.pnr ? "📋 " + v.pnr : "A-Nr " + v.anr}{v.kunde ? ` · ${v.kunde}` : ""}</button>))}
            </div>
          </>}
          {/* n°108 : LE BAUSTELLEN-REGISTER — toutes les Baustellen du plan,
              classées Kunde → Projekt-Nr → A-Nummer (+ Share-ID/SAP).
              Compact : un Kunde se déplie, la recherche traverse tout. */}
          <div className="uk-karte" style={{ marginTop: 14 }}>
            <div className="uk-kopf">
              <b className="uk-name">🗂 {tt("Baustellen-Register — nach Kunde, Projekt-Nr, A-Nummer, SAP")}</b>
              <span className="grow" />
              <input className="inp no-print" style={{ maxWidth: 240 }} value={registerSuche}
                placeholder={tt("Suchen: Kunde, Baustelle, Nummer …")}
                onChange={(e) => setRegisterSuche(e.target.value)} />
            </div>
            {!registerGefiltert.length &&
              <div className="hint" style={{ marginTop: 8 }}>{tt("Nichts gefunden — das Register füllt sich aus dem Wochenplan (Kunde + Nummern im Kasten).")}</div>}
            {registerGefiltert.map((g) => {
              const offen = registerKunde === g.kunde || !!registerSuche.trim();
              return (
                <div key={g.kunde} style={{ marginTop: 8 }}>
                  <button className="linkbtn" onClick={() => setRegisterKunde(offen ? null : g.kunde)}>
                    {offen ? "▾" : "▸"} <b>{g.kunde}</b> · {g.eintraege.length} {tt("Baustelle(n)")} · {g.eintraege.reduce((s, e) => s + e.schichten, 0)} {tt("Schichten")}
                  </button>
                  {offen && <div className="table-scroll" style={{ marginTop: 6 }}>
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
                          <td>{(e.pnrs || []).length ? e.pnrs.map((p) => <span key={p} className="wchip blue" style={{ marginRight: 3 }}>📋 {p}</span>) : "—"}</td>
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
          <div className="uk-karte no-print" style={{ marginTop: 14 }}>
            <div className="uk-kopf"><b className="uk-name">💶 {tt("Preiskatalog je Kunde (€/h Verkauf)")}</b>
              <input className="inp" list="pj-kunden" style={{ maxWidth: 220 }} placeholder={tt("Kunde wählen/tippen …")}
                value={katalogKunde} onChange={(e) => setKatalogKunde(e.target.value)} />
            </div>
            {katalogKunde && <div className="table-scroll" style={{ marginTop: 8 }}>
              <table className="tbl"><thead><tr>{CODES.map((c) => <th key={c} className="r">{c}</th>)}</tr></thead>
                <tbody><tr>{CODES.map((c) => (
                  <td key={c} className="r"><input className="inp cell" type="number" step="0.5" style={{ width: 74 }}
                    value={(kataloge[katalogKunde.trim()] || {})[c] ?? ""} placeholder="—" disabled={!darfSchreiben}
                    onChange={(e) => projekteRepository.katalogSetzen(katalogKunde.trim(), c, e.target.value, akteur)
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
  return (
    <div className="kf-lt stk">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">📁</span>
          <span className="sec-t">{projekt.titel || projekt.pnr}</span>
          <span className="grow" />
          <button className="btn-ghost sm no-print" style={{ margin: "0 6px" }} onClick={projektPdf}>📄 {tt("PDF")}</button>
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
            <button className="btn-ghost sm no-print danger" style={{ marginRight: 6 }}
              onClick={projektLoeschen}>🗑 {tt("Löschen")}</button>
          )}
          <button className="btn-ghost sm no-print" style={{ marginRight: 10 }} onClick={() => { setOffenId(null); setAufgeklappt(null); }}>← {tt("Alle Projekte")}</button>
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
          <div style={{ marginTop: 8 }}><BudgetBalken stand={stand} /></div>
          {/* n°116 — l'alerte de PILOTAGE, à côté du budget qu'elle commente.
              Elle informe ; elle ne propose plus de facturer un avenant.
              (Décision Wilfrid du 13.08, en jouant S-100.) */}
          {budgetWarnung && (
            /* Pas un `wchip` : celui-ci passe la phrase en CAPITALES, et une
               ligne entière de majuscules crie — précisément ce qu'on vient de
               retirer à cette alerte. Elle se lit comme la ligne « Rahmen »
               au-dessus, avec la seule couleur pour dire son degré. */
            <div className="fns" style={{ marginTop: 4, fontWeight: 700,
              color: budgetWarnung.stufe === "ueber" ? "#A2332F" : "#B07D2B" }}>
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
              <div className="kf-item-z" style={{ flexWrap: "wrap", marginTop: 6 }}>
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

      {/* ---- n°112 : LES BAUSTELLEN DU PROJET — Vorschläge + main ---- */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">🛠</span>
          <span className="sec-t">{tt("BAUSTELLEN DES PROJEKTS")}</span></div>
        <div className="sec-b">
          {/* Ce qui est rattaché : les numéros et les noms — retirables. */}
          <div className="uk-fakten">
            {projekt.pnr && <span>📋 {projekt.pnr}</span>}
            {(projekt.anrs || []).map((a) => <span key={"a" + a}>{tt("A-Nr")} {a}
              {darfSchreiben && <button className="edp-del no-print" style={{ marginLeft: 4 }}
                onClick={() => zuordnungEntfernen("A-Nr", a,
                  { anrs: (projekt.anrs || []).filter((x) => x !== a) })}>{tt("×")}</button>}</span>)}
            {(projekt.baustellen || []).map((n) => <span key={"b" + n}>🛠 {n}
              {darfSchreiben && <button className="edp-del no-print" style={{ marginLeft: 4 }}
                onClick={() => zuordnungEntfernen("Baustelle", n,
                  { baustellen: (projekt.baustellen || []).filter((x) => x !== n) })}>{tt("×")}</button>}</span>)}
            {!(projekt.pnr || (projekt.anrs || []).length || (projekt.baustellen || []).length) &&
              <span className="fns">{tt("Noch nichts zugeordnet — unten übernehmen oder von Hand eintragen.")}</span>}
          </div>
          {/* Les VORSCHLÄGE : les grappes du même Kunde qui n'appartiennent pas encore. */}
          {darfSchreiben && bstVorschlaege.length > 0 && <>
            <div className="hint" style={{ marginTop: 8 }}>💡 {tt("Passende Baustellen dieses Kunden — übernehmen ordnet ihre Nummern und Namen dem Projekt zu (nichts geschieht automatisch):")}</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {bstVorschlaege.slice(0, 8).map((c, i) => (
                <button key={i} className="btn-ghost sm" onClick={() => uebernehmen(c)}
                  title={[...(c.anrs || []), ...(c.pnrs || [])].join(", ")}>
                  ➕ {c.baustelle}{(c.anrs || []).length ? ` · A-Nr ${c.anrs.join(", ")}` : ""} · {c.schichten} {tt("Schichten")}</button>))}
            </div>
          </>}
          {/* La MAIN : n'importe quelle Baustelle du plan, ou un nom libre. */}
          {darfSchreiben && <div className="fgrid no-print" style={{ marginTop: 8 }}>
            <label className="f2">{tt("Baustelle von Hand zuordnen (Name)")}
              <input className="inp" list="pj-alle-baustellen" value={bstNeu}
                onChange={(e) => setBstNeu(e.target.value)} /></label>
            <datalist id="pj-alle-baustellen">{alleBaustellen.map((n) => <option key={n} value={n} />)}</datalist>
            <div className="fakt">
              <button className="btn-ghost sm" disabled={!bstNeu.trim()}
                onClick={async () => {
                  await sollSetzen({ baustellen: [...new Set([...(projekt.baustellen || []), bstNeu.trim()])] });
                  setBstNeu(""); toast && toast(tt("Baustelle zugeordnet ✓"));
                }}>➕ {tt("zuordnen")}</button>
            </div>
          </div>}
        </div>
      </section>

      {/* ---- LE SOLL, einstellbar en détail ---- */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">🎯</span><span className="sec-t">{tt("SOLL — WAS DER KUNDE BESTELLT HAT")}</span></div>
        <div className="sec-b">
          <div className="fgrid no-print">
            <label>{tt("Budget (€, vom Kunden)")}
              <input className="inp" type="number" defaultValue={(projekt.budget || {}).gesamt || ""} disabled={!darfSchreiben}
                onBlur={(e) => sollSetzen({ budget: { ...(projekt.budget || {}), gesamt: +e.target.value || 0 } })} /></label>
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
                onBlur={(e) => sollSetzen({ zeitraum: { ...(projekt.zeitraum || {}), von: e.target.value } })} /></label>
            <label>{tt("bis")}
              <DatumFeld className="inp" defaultValue={(projekt.zeitraum || {}).bis || ""} disabled={!darfSchreiben}
                onBlur={(e) => sollSetzen({ zeitraum: { ...(projekt.zeitraum || {}), bis: e.target.value } })} /></label>
          </div>
          <div className="hint" style={{ marginTop: 8 }}>{tt("Je Funktion: Soll-Stunden und Verkaufspreis. Leerer Preis = Katalog des Kunden.")}</div>
          <div className="table-scroll">
            <table className="tbl"><thead><tr><th /> {CODES.map((c) => <th key={c} className="r">{c}</th>)}</tr></thead>
              <tbody>
                <tr><td className="b">{tt("Soll (h)")}</td>{CODES.map((c) => (
                  <td key={c} className="r"><input className="inp cell" type="number" style={{ width: 68 }} disabled={!darfSchreiben}
                    defaultValue={(projekt.sollStunden || {})[c] ?? ""} placeholder="—"
                    onBlur={(e) => sollSetzen({ sollStunden: { ...(projekt.sollStunden || {}), [c]: e.target.value === "" ? undefined : +e.target.value } })} /></td>))}</tr>
                <tr><td className="b">{tt("Preis €/h")}</td>{CODES.map((c) => (
                  <td key={c} className="r"><input className="inp cell" type="number" step="0.5" style={{ width: 68 }} disabled={!darfSchreiben}
                    defaultValue={(projekt.preise || {})[c] ?? ""} placeholder={katalog[c] != null ? String(katalog[c]) : "—"}
                    onBlur={(e) => sollSetzen({ preise: { ...(projekt.preise || {}), [c]: e.target.value === "" ? undefined : +e.target.value } })} /></td>))}</tr>
                {/* n°109 : le IST est ÉDITABLE — le plan propose (filigrane),
                    la réalité corrige ; champ vidé = retour à l'automatique. */}
                <tr><td className="b" title={tt("Editierbar — das Plan-Ist steht als Vorschlag im Feld; leer = automatisch")}>{tt("Ist (h)")} ✎</td>{CODES.map((c) => {
                  const ueber = (projekt.sollStunden || {})[c] != null && (ist.stunden[c] || 0) > +(projekt.sollStunden || {})[c];
                  const korr = (projekt.istKorrektur || {})[c];
                  return (
                  <td key={c} className="r"><input className="inp cell" type="number" step="0.5" style={{ width: 68,
                      ...(ueber ? { borderColor: "#A2332F", color: "#A2332F", fontWeight: 800 } : {}),
                      ...(korr != null && korr !== "" ? { background: "rgba(176,137,60,.10)" } : {}) }}
                    disabled={!darfSchreiben}
                    defaultValue={korr ?? ""} placeholder={planIst.stunden[c] ? planIst.stunden[c].toFixed(1) : "·"}
                    title={korr != null && korr !== "" ? tt("von Hand korrigiert — leeren = zurück zum Plan") : tt("Plan-Wert — tippen zum Korrigieren")}
                    onBlur={(e) => sollSetzen({ istKorrektur: { ...(projekt.istKorrektur || {}), [c]: e.target.value === "" ? undefined : +e.target.value } })} /></td>);
                })}</tr>
              </tbody></table>
          </div>
          <div className="fgrid no-print" style={{ marginTop: 8 }}>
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
          <span className="sec-t">{tt("VERLAUF")} — <IstKopf ist={ist} /> · {euro(ist.verbraucht)}</span>
          <span className="grow" />
          <div className="pj-tabs no-print">
            {[["kw", "KW"], ["monat", tt("Monat")], ["jahr", tt("Jahr")]].map(([k, l]) => (
              <button key={k} className={ansicht === k ? "on" : ""} onClick={() => { setAnsicht(k); setAufgeklappt(null); }}>{l}</button>))}
          </div>
        </div>
        <div className="sec-b">
          {ist.korrigiert && <div className="hint">✎ {tt("Das Ist wurde von Hand korrigiert — Budget und Kandidaten folgen der Korrektur; die Perioden unten zeigen den Plan.")}</div>}
          {!perioden.length && <div className="hint">{tt("Noch kein Einsatz trägt die Nummern dieses Projekts.")}</div>}
          {!!perioden.length && <div className="table-scroll">
            <table className="tbl"><thead><tr>
              <th>{tt("Zeitraum")}</th><th className="r">{tt("Schichten")}</th>
              <th className="r">{tt("Stunden")}</th><th className="r">{tt("Verbraucht")}</th><th className="c no-print" /></tr></thead>
              <tbody>{perioden.map((z) => (<Fragment key={z.key}>
                <tr>
                  <td className="b">{z.label}</td>
                  <td className="r tnum">{z.schichten}</td>
                  <td className="r tnum">{z.stunden.toFixed(1)}</td>
                  <td className="r tnum">{euro(z.verbraucht)}</td>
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
          <span className="sec-t">{tt("NACHTRAG-KANDIDATEN — DIE MASCHINE ERKENNT, DER MENSCH ENTSCHEIDET")} ({kandidaten.length})</span></div>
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
              <div className="kf-liste" style={{ marginTop: 8 }}>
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
          {kandidaten.map((k) => (
            <div key={k.ref} className="uk-karte">
              <div className="uk-kopf">
                <span className="wchip amber">{tt(k.typLabel)}</span>
                <b className="uk-name" style={{ fontSize: "var(--fs-md)" }}>{k.betreff}</b>
                <span className="grow" />
                {k.betrag > 0 && <b className="tnum">{euro(k.betrag)}</b>}
              </div>
              {darfSchreiben && <div className="fgrid no-print" style={{ marginTop: 6 }}>
                <label className="f2">{tt("Begründung (kommt ins Dokument)")}
                  <input className="inp" value={begruendung[k.ref] || ""}
                    onChange={(e) => setBegruendung({ ...begruendung, [k.ref]: e.target.value })} /></label>
                <div className="fakt"><button className="btn-dark" onClick={() => erfassen(k)}>⚖ {tt("Als Nachtrag erfassen")}</button></div>
              </div>}
            </div>))}
        </div>
      </section>

      {/* ---- Les Nachträge erfasst : le circuit + le PDF ---- */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">⚖</span>
          <span className="sec-t">{tt("NACHTRÄGE")} ({projektNachtraege.length})</span>
          {/* §9.3 — ce qui est acquis, ce qui est encore en jeu, et ce qui
              dort depuis trop longtemps. Un Nachtrag oublié en « erfasst »
              est une prestation offerte au client. */}
          <span className="sec-act fns">{tt(nachtragUebersicht(
            projektNachtraege.map((n) => ({ ...n, betragCt: Math.round((+n.betrag || 0) * 100) }))).text)}</span>
        </div>
        <div className="sec-b">
          {/* n°108 : la saisie LIBRE — pour ce que la machine ne détecte pas. */}
          {darfSchreiben && <div className="no-print" style={{ marginBottom: 10 }}>
            {!freiOffen
              ? <button className="btn-ghost sm" onClick={() => setFreiOffen(true)}>➕ {tt("Nachtrag frei erfassen")}</button>
              : <div className="fgrid">
                <label className="f2">{tt("Betreff")}
                  <input className="inp" value={frei.betreff} onChange={(e) => setFrei({ ...frei, betreff: e.target.value })} /></label>
                <label>{tt("Menge")}
                  <input className="inp" type="number" step="0.5" value={frei.menge} onChange={(e) => setFrei({ ...frei, menge: e.target.value })} /></label>
                <label>{tt("Einheit")}
                  <input className="inp" value={frei.einheit} onChange={(e) => setFrei({ ...frei, einheit: e.target.value })} /></label>
                <label>{tt("Betrag €")}
                  <input className="inp" type="number" step="0.01" value={frei.betrag} onChange={(e) => setFrei({ ...frei, betrag: e.target.value })} /></label>
                <label className="f2">{tt("Begründung (kommt ins Dokument)")}
                  <input className="inp" value={frei.begruendung} onChange={(e) => setFrei({ ...frei, begruendung: e.target.value })} /></label>
                <div className="fakt">
                  <button className="btn-ghost sm" onClick={() => setFreiOffen(false)}>{tt("Abbrechen")}</button>
                  <button className="btn-dark" onClick={async () => {
                    try {
                      await projekteRepository.nachtragErfassen({ projektId: projekt.id, typ: "frei",
                        betreff: frei.betreff, menge: +frei.menge || 0, einheit: frei.einheit,
                        betrag: +frei.betrag || 0, begruendung: frei.begruendung }, akteur);
                      setFreiOffen(false); setFrei({ betreff: "", menge: "", einheit: "h", betrag: "", begruendung: "" });
                      toast && toast(tt("Nachtrag erfasst ✓"));
                    } catch (e) { toast && toast(e.message, "err"); }
                  }}>⚖ {tt("Erfassen")}</button>
                </div>
              </div>}
          </div>}
          {!projektNachtraege.length && <div className="hint">{tt("Noch keiner erfasst.")}</div>}
          {projektNachtraege.map((n) => {
            // §9.3 : le chemin autorisé vit dans nachtrag.js — une seule
            // source, pour que l'écran et le repository ne divergent pas.
            const naechste = (NACHTRAG_UEBERGANG[n.status] || [])
              .filter((s) => darfEntscheiden || (s !== "genehmigt" && s !== "abgelehnt"));
            return (
              <div key={n.id} className="uk-karte">
                <div className="uk-kopf">
                  <b className="uk-name">{n.nr}</b>
                  <span className={"wchip " + (STATUS_FARBE[n.status] || "slate")}>{tt(n.status)}</span>
                  <span className="fns">{tt(n.typLabel || n.typ)}</span>
                  <span className="grow" />
                  <b className="tnum">{euro(n.betrag)}</b>
                </div>
                <div className="uk-fakten">
                  <span>{n.betreff}</span>
                  {n.begruendung && <span>💬 {n.begruendung}</span>}
                  {n.menge > 0 && <span>{n.menge} {n.einheit}</span>}
                </div>
                {/* n°115 — la décision porte son motif. Il est OBLIGATOIRE
                    pour une Ablehnung (décision du 09.08 : « un refus exige
                    son motif ») et bienvenu pour un accord : le numéro de
                    commande du client a sa place ici. Le texte rejoint le
                    `verlauf` du Nachtrag et l'événement, et il part au
                    Projektmanager avec la notification. */}
                {darfSchreiben && naechste.some((s) => s === "genehmigt" || s === "abgelehnt") && (
                  <label className="fns" style={{ display: "block", marginTop: 6 }}>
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
                <div className="uk-akt no-print">
                  <button className="btn-ghost sm" onClick={() => pdf(n)}>📄 {tt("PDF (für den Kunden)")}</button>
                  {darfSchreiben && naechste.map((s) => (
                    <button key={s} className="btn-ghost sm" onClick={() => statusSetzen(n, s)}>→ {tt(AKTION_LABEL[s] || s)}</button>))}
                </div>
                {/* Et une fois décidé, le motif se LIT — sinon on l'aurait
                    écrit pour un journal que personne n'ouvre. */}
                {(() => {
                  const d = [...(n.verlauf || [])].reverse()
                    .find((v) => (v.nach === "abgelehnt" || v.nach === "genehmigt") && String(v.notiz || "").trim());
                  return d ? (
                    <div className="fns">⚖ {tt(d.nach === "abgelehnt" ? "Abgelehnt" : "Genehmigt")}
                      {d.akteur ? ` · ${d.akteur}` : ""} — {d.notiz}</div>
                  ) : null;
                })()}
              </div>);
          })}
          <div className="hint" style={{ marginTop: 8 }}>{tt("Genehmigte Nachträge zählen zum Erlös des Projekts — die Rentabilität des Statistikers wird wahr.")}</div>
        </div>
      </section>
    </div>
  );
}
