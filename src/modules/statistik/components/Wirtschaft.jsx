// ============================================================
//  ÉCRAN WIRTSCHAFT — §E1, update 9 du concept de professionnalisation du
//  28.09.2026 (Wortlaut 219, clauses 228 et 249).
//
//  CE QU'IL REMPLACE. La « Defizitanalyse » (`DefizitTab` de
//  StatistikBereich.jsx) posait un score et une liste de leviers. Proprietaire :
//  « diagnostic démontrable, pas seulement un score ». Cet écran montre
//  donc, dans cet ordre et jamais dans un autre :
//
//    ① CE QU'ON SAIT (la complétude) — avant tout mot de déficit ;
//    ② LE VERDICT, avec son mot exact (bestätigt ou vermutet) ;
//    ③ LES TROIS NIVEAUX D'ERLÖS, chacun dépliable jusqu'à ses actes ;
//    ④ QUI PÈSE, sans qu'un euro finance deux promesses ;
//    ⑤ LA RÉFÉRENCE COMPARABLE, au dénominateur qu'on choisit et qu'on voit ;
//    ⑥ LES SÉRIES par KW ou par mois, et l'écart au budget des projets ;
//    ⑦ LE SIMULATEUR, qui ne touche rien ;
//    ⑧ LES BEFUNDE, qui deviennent des tâches avec propriétaire, délai et
//       preuve de correction.
//
//  AUCUNE ARITHMÉTIQUE ICI. Tout vient de `../wirtschaft.js`, pur et
//  mesuré par ses bancs. L'écran choisit, affiche et appelle des portes ;
//  il ne calcule pas un euro. C'est ce qui permet au banc de la recette de
//  juger la vérité sans monter React.
//
//  CLAUSE 249 — aucune saisie ne refuse lettre par lettre : les champs de
//  texte sont des `GeduldigesFeld` (jugement à la sortie, motif sous le
//  champ), et le simulateur garde ses chiffres en texte tant qu'on n'a pas
//  demandé le calcul.
//
//  CLAUSE 228 — une colonne sous 430 px, en-tête collant, actions en bas,
//  cibles de 44 px, aucun défilement horizontal ; les styles vivent dans le
//  bloc nommé ANKER-E1-WIRTSCHAFT de src/styles.js, en jetons de P0, sans
//  une seule couleur en dur.
// ============================================================
import { leerSatz } from "../../../lib/planUngelesen.js"; import { Fragment, useMemo, useState } from "react"; import ZahlTeile, { Zahl, ZahlTuer, ZahlTeileZeile } from "./ZahlAuf.jsx"; import { useZahlAuf } from "../zahlAuf1224.js"; import { zahlOeffnetAn, rechnungZiel, verlaufTeile, vergleichTeile } from "../zahlTeile1224.js"; import { feldZiel } from "../../../lib/navigation/feldZiel1224.js"; import { weekIndexForDate } from "../../../lib/woche.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { useQuery } from "@tanstack/react-query"; import { anzeigeTag } from "../../../lib/dates.js"; import { periodenFenster } from "../logic.js"; import { BEFUND_STATUS_WORT, SZENARIO_WORT, BELEG_ART_WORT, wortAus } from "../kostenKategorien.js"; import { DROLE_LABEL, darfSchreiben, ansichtenVon, siehtLohnJePerson } from "../../../lib/roles.js";
import { tt } from "../../../i18n.js"; import { eingangsZeile } from "../../../lib/geld.js";   // M2 hotfix marge : les trois niveaux partent de l'encaissé de la ligne
import { euro, clean, prozent, zahlAusDe } from "../../../lib/format.js";
// BUGS-947 · S189-3 : le mois d'un instant À BERLIN. `lib/dates.js` le rend
// par Intl (l'heure d'été se déplace, un décalage écrit à la main mentirait).
import { berlinTag } from "../../../lib/dates.js";
import GeduldigesFeld from "../../../components/GeduldigesFeld.jsx"; import InfoLage from "./InfoLage.jsx"; import { controllingInfoAn } from "../wirtschaftLage.js"; import { baustelleLage } from "../baustelleLage.js"; import { periodenKey, periodenTitel } from "../logic.js"; import { heuteIso } from "../../../lib/dates.js";
import DatumFeld from "../../../components/DatumFeld.jsx";
import { ohneText } from "../quellenGelesen1224.js"; import { gegenSicht, ergebnisFuerUrteil, lohnAblageHinweis, lohnLuecke } from "../wirtschaftGleich1224.js"; import { berlinZeit } from "../../../lib/dates.js";
import { befundRepository } from "../befunde.js";
import { BefundRueckwege } from "./BefundRueckwege.jsx"; import { befundMonateZu } from "../befundRueckwege.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import {
  erloesStufenJeBaustelle, lueckenJeBaustelle, vollstaendigkeit, defizitUrteil,
  herkunft, betragWort, beitragsRangliste, vergleichsReferenz, VERGLEICH_NENNER,
  NENNER_WORT, reihen, REIHEN_ACHSEN, budgetAbweichung, szenarioRechnen,
  ursacheArt, befundFehler, doppelVerdacht, nennerWert, DEFIZIT_SEL, startBaustelle, kostenBewegungen,
  erloesBewegungen,   // 04.11.2026 · AUD-D17-005
  einsatzKennzahlenJeBaustelle,   // P038-2 : les Schichten non confirmées, comme le Cockpit
} from "../wirtschaft.js"; import { lohnPforteMarkiert } from "../firmenkosten.js";

/** Les profils qui peuvent PORTER un Befund (koordination/logic.js#KOORD_ROLLEN,
 *  restreint à ceux qui ont un levier sur l'argent d'un chantier). */
const BESITZER = ["verwaltung", "lohn", "kraftstoff", "material", "fuhrpark",
  "einsatzleiter", "teamleiter", "lnb", "statistiker"];

const URTEIL_KLASSE = {
  defizit_bestaetigt: "wis-rot", defizit_vermutet: "wis-orange",
  kein_defizit: "wis-gruen", unbekannt: "wis-grau",
};

/** Un montant rendu SELON SON ÉTAT : jamais un zéro nu quand rien n'a été
 *  mesuré. Le mot vient du moteur (`betragWort`), pas d'ici. */
function Betrag({ posten, anker }) {
  const p = posten || null;
  const real = p && p.zustand === "real";
  return (
    <span className={"wis-betrag" + (real ? "" : " wis-offen")} data-anker={anker}
      title={real ? "" : tt(p && p.grund ? p.grund : "Betrag unbekannt")}>
      {tt(betragWort(p))}
    </span>
  );
}

/** Une somme, sa formule et sa réserve. Le triangle ouvre la DESCENTE :
 *  les actes source, par identifiant. Un acte sans identifiant se montre
 *  comme un trou nommé, jamais comme un lien mort. */
export function StufenKarte({ summe, anker, ton, oeffne = null }) {   // c-stat 06 : exporté pour son banc (P038-5)
  const [offen, setOffen] = useState(false);
  const teile = herkunft(summe);
  return (
    <div className={"wis-stufe" + (ton ? " wis-stufe-" + ton : "")} data-anker={anker}>
      <div className="wis-stufe-kopf">
        <span className="wis-stufe-titel">{tt(summe.titel || "")}</span>
        <span className="wis-stufe-zahl">
          <ZahlTuer an={zahlOeffnetAn() && !!teile.length} tat={() => setOffen((o) => !o)}>{summe.fest ? euro(summe.wert)
            : (summe.wert ? euro(summe.wert) : tt("nicht gemessen"))}</ZahlTuer>
        </span>
      </div>
      {!summe.fest && summe.schaetzung > 0 &&
        <div className="wis-schaetzung" data-anker={anker + ".schaetzung"}>
          {tt("Geschätzt")}: {euro(summe.schaetzung)} — {tt("kein fester Erlös")}
        </div>}
      {summe.vorbehalt &&
        <div className="wis-vorbehalt" role="note" data-anker={anker + ".vorbehalt"}>
          {tt(summe.vorbehalt)}
        </div>}
      <button type="button" className="wis-mehr" onClick={() => setOffen((o) => !o)}
        aria-expanded={offen} data-anker={anker + ".herkunft-schalter"}
        title={teile.length ? tt("Die Belege hinter dieser Zahl zeigen")
          : tt("Keine Belege hinter dieser Zahl")}>
        {offen ? "▾" : "▸"} {teile.length} {teile.length === 1 ? tt("Beleg") : tt("Belege")}{/* c-stat 06 (P038-5) : « 1 Beleg » */}
      </button>
      {offen &&
        <ul className="wis-belege" data-anker={anker + ".herkunft"}>
          <li className="wis-formel">{tt("Formel")}: {tt(summe.formel || "")}</li>
          {teile.length === 0 &&
            <li className="wis-leer">{tt("Keine Belege — die Zahl steht ohne Quelle da.")}</li>}
          {teile.map((t, i) => (
            <li key={(t.id || "?") + ":" + i} className={t.erreichbar ? "" : "wis-ohne-id"}
              data-anker={anker + ".beleg"} data-beleg-art={t.art} data-beleg-id={t.id || ""}>
              <span className="wis-beleg-art">{tt(wortAus(BELEG_ART_WORT, t.art) || "Beleg")}</span>
              <span className="wis-beleg-id">{t.id || tt("ohne Kennung")}</span>
              <span className="wis-beleg-label">{tt(t.label || "")}</span>
              <ZahlTuer an={zahlOeffnetAn() && t.art === "rechnung" && !!t.id} tat={oeffne ? () => oeffne(t.id) : null}><Betrag posten={t} anker={anker + ".beleg-betrag"} /></ZahlTuer>
            </li>
          ))}
        </ul>}
    </div>
  );
}

/** La garde de l'hôte : sans contexte (la Rentabilität pas encore construite),
 *  l'écran ÉCRIT qu'il n'a pas mesuré, au lieu de tomber avec la page. Les
 *  hooks de l'écran restent dans WirtschaftInhalt, donc inconditionnels. */
export default function Wirtschaft({ ctx }) {
  if (!ctx || !ctx.rentab || !ctx.rentab.res || !ctx.rentab.geld) {
    return <div className="wis-leer" data-anker="wirtschaft.ungelesen">{tt("nicht gemessen")}</div>;
  }
  return <WirtschaftInhalt ctx={ctx} />;
}

function WirtschaftInhalt({ ctx }) {
  const { rentab, toast, drole, anker } = ctx;
  const { geld, res } = rentab;
  // `Array.isArray` et non `res.zeilen || []` : un repli muet transforme une
  // absence de mesure en liste vide, et l'écran se met alors à dire « aucune
  // Baustelle » là où la Rentabilität n'a simplement pas encore répondu.
  const zeilen = useMemo(() => (Array.isArray(res.zeilen) ? res.zeilen : []), [res.zeilen]);
  const forderungen = useMemo(
    () => (Array.isArray(geld.forderungen) ? geld.forderungen : []), [geld.forderungen]);
  const kostenPositionen = useMemo(
    () => (ctx.st && Array.isArray(ctx.st.alleKosten) ? ctx.st.alleKosten : []), [ctx.st]);
  const akteur = drole || "Statistiker"; const darf = darfSchreiben("kosten", drole, ctx.schreibRechte);   // mod-statistik 29 (11.11.2026) : les trois gestes d'un Befund ne s'offrent qu'à qui la porte (`torWache("kosten")`) laisse passer — sinon un bouton qui ne rend qu'un refus

  const [sel, setSel] = useState(() => {
    let gemerkt = ""; try { gemerkt = sessionStorage.getItem(DEFIZIT_SEL) || ""; } catch { /* noop */ }   // 27.10.2026 : « Analysieren » de la Rentabilität
    return startBaustelle(zeilen, gemerkt);
  });
  const [nenner, setNenner] = useState("einsatztag");
  const [achse, setAchse] = useState("monat");
  const zeile = zeilen.find((r) => r.baustelle === sel) || zeilen[0] || null;
  // ============================================================
  //  BUGS-947 · S188-7 / S188-8 — L'ÉCRAN REGARDAIT DEUX BAUSTELLEN À LA FOIS.
  //
  //  `sel` est posé UNE SEULE FOIS, dans l'initialisateur de `useState` : au
  //  tout premier rendu, quand `zeilen` peut encore être vide (la
  //  Rentabilität n'a pas répondu) ou porter d'autres chantiers qu'après un
  //  changement de période. `zeile`, lui, retombe sur `zeilen[0]`. Les deux
  //  divergeaient alors, et tout ce qui filtrait par `sel` — les doublons,
  //  les séries, la liste des Befunde — parlait d'une AUTRE Baustelle que les
  //  chiffres affichés. Pire : `befundAnlegen` posait `baustelle: ''` (ou un
  //  nom périmé) sur un constat dont le `vorherWert` venait de `zeile`.
  //
  //  Un écran, une Baustelle : celle que les chiffres montrent. `selEff` est
  //  cette seule autorité, et `sel` ne sert plus qu'au choix de l'homme.
  // ============================================================
  const selEff = zeile ? zeile.baustelle : "";

  /* ---------- ③ LES TROIS NIVEAUX ---------- */
  const stufen = useMemo(
    // 27.10.2026 R3.3 E2 (6) : « fakturiert » de la PÉRIODE ; les Forderungen à part.
    () => erloesStufenJeBaustelle({ zeile: eingangsZeile(zeile), forderungen, periode: ctx.periode, anker: ctx.anker }),
    [zeile, forderungen, ctx.periode, ctx.anker]);

  /* ---------- ⑤ LA RÉFÉRENCE COMPARABLE ---------- */
  const vergleich = useMemo(
    () => (zeile ? vergleichsReferenz({ zeile, alle: zeilen, feld: "kosten", nenner }) : null),
    [zeile, zeilen, nenner]);

  /* ---------- ① LA COMPLÉTUDE, ② LE VERDICT ---------- */
  // P038-2 (11.11.2026) : les Schichten non confirmées de la Baustelle sur la période — la MÊME lecture que le Cockpit (WirtschaftCockpit.jsx).
  const unbestaetigt = useMemo(() => (zeile ? einsatzKennzahlenJeBaustelle({ einsaetze: lohnPforteMarkiert(geld.all, geld), periode: ctx.periode, anker: ctx.anker }).unbestaetigt[clean(zeile.baustelle).toLowerCase()] || 0 : 0),
    [zeile, geld, ctx.periode, ctx.anker]);
  const voll = useMemo(
    () => vollstaendigkeit({ luecken: zeile ? [...lueckenJeBaustelle({ zeile, stufen, vergleich, unbestaetigt }), ...lohnLuecke(zeile, rentab)] : [] }),   // D2 : ohne Lohn ist das Bild nicht 100 %
    [zeile, stufen, vergleich, unbestaetigt, rentab]);
  const urteil = useMemo(
    () => defizitUrteil({ ergebnis: ergebnisFuerUrteil(zeile, rentab), vollstaendig: voll }),
    [zeile, voll, rentab]);
  const gegen = gegenSicht(zeile, rentab);   // 24.12.2026, Gegenprobe D2 : dieselben Wörter wie die Rentabilität

  /* ---------- ④ QUI PÈSE, SANS DOUBLE COMPTAGE ---------- */
  const doppelt = useMemo(() => {
    const eigene = kostenPositionen.filter((k) => k && clean(k.baustelle) === clean(selEff));
    return doppelVerdacht(eigene);
  }, [kostenPositionen, selEff]);
  /* A6 (23.12.2026) INFO-STANDARD : diese Baustelle in einem Satz, dann ihre Fälle ; AUS = null, die Seite wie bisher. */
  const infoAn = controllingInfoAn(), lage = useMemo(() => (!infoAn || !zeile ? null : baustelleLage({ zeile, forderung: stufen.forderung && stufen.forderung.wert, lohnUnbekannt: !!(rentab.lohnDatenFehlen && !rentab.ausAgregat), zeitraum: periodenTitel(periodenKey(ctx.anker, ctx.periode), ctx.periode), heute: heuteIso(),
    doppel: doppelt, kosten: kostenPositionen, echterKraftstoff: ctx.st && ctx.st.echterKraftstoff, forderungen, einsaetze: lohnPforteMarkiert(geld.all, geld), periode: ctx.periode, anker: ctx.anker, lohnBy: geld.lohnBy })),
  [infoAn, zeile, stufen, rentab.lohnDatenFehlen, rentab.ausAgregat, doppelt, kostenPositionen, forderungen, geld, ctx.st, ctx.periode, ctx.anker]);
  const wa = useZahlAuf(), wt = { za: wa, k: selEff, drole: ctx.drole, goto: ctx.goto, q: { res: rentab.res, geld, weeks: ctx.data && ctx.data.weeks, alleKosten: ctx.st && ctx.st.alleKosten, periode: ctx.periode, anker: ctx.anker, lohnUnbekannt: !!(rentab.lohnDatenFehlen && !rentab.ausAgregat), jePerson: siehtLohnJePerson(ctx.drole), agregatTs: rentab.ausAgregat ? rentab.agregatTs || ctx.anker : null }, fest: true }; const wz = (s, x) => <Zahl za={wa} k={selEff} z="oben" s={s}>{x}</Zahl>, vz = (s, x) => <Zahl za={wa} k={selEff} z="vgl" s={s}>{x}</Zahl>, rechnungAuf = (nr) => { const ziel = rechnungZiel(nr, (v) => typeof ctx.goto === "function" && (ansichtenVon(ctx.drole) || []).includes(v)); if (ziel) { ctx.goto(ziel.view, ziel.opt); feldZiel({ feld: ziel.feld }); } };  const hin = (ziel) => { const el = typeof document === "undefined" ? null : document.querySelector(`[data-anker="${ziel}"]`); if (el) el.scrollIntoView({ block: "start", behavior: "smooth" }); };   // W4 → hatRecht('sonder.verdienst_je_person')

  const beitraege = useMemo(() => {
    if (!zeile) return { rang: [], gedeckt: 0, ungedeckt: null, doppeltVermieden: 0 };
    const liste = [];
    // Un doublon certain est une cause CONFIRMÉE : deux actes nommés.
    for (const d of doppelt) {
      const belege = (d.positionen || []).map((id) => ({ art: "kostenposition", id }));
      const art = ursacheArt({ belege }).art;
      liste.push({ key: "doppelt:" + (d.positionen || []).join("+"), label: d.text,
        betrag: null, art, belege, deckt: (d.positionen || []).slice(1) });
    }
    // Un écart au comparable est une HYPOTHÈSE, toujours (corrélation).
    if (vergleich && vergleich.vergleichbar && vergleich.abweichung > 0) {
      // BUGS-947 · S189-1 — LE MONTANT MULTIPLIAIT TOUJOURS PAR DES JOURS.
      // L'écart rendu par `vergleichsReferenz` est PAR UNITÉ DU NENNER choisi
      // (par Einsatztag, par Schicht, par 100 € d'Erlös, ou absolu). Cette
      // ligne reprenait `tage` dès que le nenner n'était pas « schicht » :
      // sur « je 100 € Erlös », l'écart par centaine d'euros se multipliait
      // par un nombre de JOURS, et sur « absolut » l'écart se multipliait
      // aussi — le chiffre proposé au Befund était faux d'un facteur
      // quelconque. `nennerWert` est l'autorité du dénominateur, la même que
      // celle qui a calculé l'écart : on la lit au lieu de la deviner.
      const nennerW = nennerWert(zeile, vergleich.nenner) || 0;
      liste.push({ key: "ueber_median", art: "hypothese", belege: [],
        label: `${tt("Kosten")} ${NENNER_WORT[vergleich.nenner]}: `
          + `${euro(vergleich.eigen)} ${tt("gegen Median")} ${euro(vergleich.median)}`,
        betrag: nennerW > 0 ? Math.round(vergleich.abweichung * nennerW * 100) / 100 : null,
        deckt: ["kosten_ueber_median"] });
    }
    // Une facture qui manque n'est pas un déficit : c'est un Erlös absent.
    if (stufen.erbrachtOffen.teile.length)
      liste.push({ key: "rechnung_fehlt", art: "bestaetigt",
        label: tt("Leistung erbracht, Rechnung fehlt"), betrag: null,
        belege: stufen.erbrachtOffen.teile.filter((p) => p.id)
          .map((p) => ({ art: p.art, id: p.id })),
        deckt: ["erloes_fehlt"] });
    return beitragsRangliste({ luecke: zeile.gewinn < 0 ? zeile.gewinn : null, beitraege: liste });
    // S189-1 : `nenner` n'est plus lu ici — le dénominateur vient de
    // `vergleich.nenner`, qui est déjà dans les dépendances.
  }, [zeile, doppelt, vergleich, stufen]);

  /* ---------- ⑥ SÉRIES ET BUDGET ---------- */
  const qPj = useQuery({ queryKey: ["statistik", "projekte-budget"],
    queryFn: async () => (await import("../../../lib/storage.js")).sGet("state:projekte", []) });
  const budget = useMemo(
    () => (zeile ? (budgetAbweichung({ projekte: Array.isArray(qPj.data) ? qPj.data : [],
      zeilen }).find((b) => b.baustelle === zeile.baustelle) || null) : null),   // mod-statistik 12 : toutes les lignes — un projet à plusieurs Baustellen compare SA somme à SON budget
    [qPj.data, zeile, zeilen]);

  const serie = useMemo(() => {
    const bew = [];
    // ============================================================
    //  BUGS-947 · S189-2 — « FAKTURIERT » PORTAIT LE RESTE À PAYER.
    //
    //  `f.offen` est ce qui reste DÛ, pas ce qui a été FACTURÉ. Une facture
    //  à moitié encaissée entrait donc dans la série pour sa moitié, et une
    //  facture soldée pour zéro : la courbe du facturé racontait l'impayé.
    //  Le montant facturé est le `netto` du registre (`betrag` pour une
    //  ligne saisie à la main), et l'encaissé est son `eingNetto` — il a sa
    //  propre série, au lieu d'être soustrait en douce de la première.
    //
    //  CE QUI RESTE INCOMPLET, ET IL FAUT LE SAVOIR : `geld.forderungen` ne
    //  porte QUE les créances ouvertes (`lib/geld.js` : `if(r.offen>0.005)`).
    //  Une facture entièrement payée n'y figure pas du tout, donc elle reste
    //  absente de la série. La réparation complète demande le registre
    //  entier, qui est hors du périmètre de ce lot — signalé au rapport.
    // ============================================================
    // 04.11.2026 · AUD-D17-005 — LA RÉPARATION COMPLÈTE. Staging, VT2609-B04 :
    // « fakturiert 18500,00 € » au total, 0,00 € chaque mois — la série ne
    // lisait que les créances OUVERTES, datées par `von` (souvent vide).
    // `geld.rechnungen` porte le registre ENTIER, payé ou non, avec la part
    // de chaque Baustelle (`anteile`, la même affectation que l'Erlös de la
    // Rentabilité) : le mois est celui de la facture (datum, sinon von).
    bew.push(...erloesBewegungen(geld, forderungen, selEff));
    // R3.4 S1 : TOUTES les Kosten de la ligne, au jour où le moteur les a
    // rangées — Σ des mois (+ « ohne Datum ») = Kosten de la ligne. Avant :
    // les seules Kosten-Positionen directes (1,26 € sur 431,45 €, test d'écran).
    bew.push(...kostenBewegungen(zeile));
    return reihen({ bewegungen: bew, achse, kostenFenster: periodenFenster(res.periode, anker) });   // mod-statistik 11 : hors de la période affichée, les Kosten ne sont pas mesurées
  }, [geld, forderungen, zeile, selEff, achse, res.periode, anker]);

  /* ---------- ⑦ LE SIMULATEUR ---------- */
  const [szAuf, setSzAuf] = useState(true);
  const [vglAuf, setVglAuf] = useState(szAuf), [bfAuf, setBfAuf] = useState(szAuf);   // 24.12. : trois sections qui se ferment d'un toucher ; ouvertes d'elles-mêmes (Chef : « tu me les remets »)
  const [sz, setSz] = useState({ naechte: "", preisNacht: "", fahrten: "", kostenJeFahrt: "",
    stunden: "", satzAlt: "", satzNeu: "", reBetrag: "" });
  const [szErgebnis, setSzErgebnis] = useState(null);
  const szFeld = (k) => (e) => setSz((s) => ({ ...s, [k]: e.target.value }));
  const rechnen = () => {
    if (!zeile) return;
    const liste = [];
    if (sz.naechte || sz.preisNacht || sz.fahrten || sz.kostenJeFahrt)
      liste.push({ art: "hotel_statt_fahrten", naechte: sz.naechte, preisNacht: sz.preisNacht,
        fahrten: sz.fahrten, kostenJeFahrt: sz.kostenJeFahrt });
    if (sz.stunden || sz.satzAlt || sz.satzNeu)
      liste.push({ art: "stundensatz", stunden: sz.stunden, satzAlt: sz.satzAlt, satzNeu: sz.satzNeu });
    if (sz.reBetrag) liste.push({ art: "fehlende_rechnung", betrag: sz.reBetrag });
    setSzErgebnis(szenarioRechnen({ erloes: zeile.erloes, kosten: zeile.kosten, szenarien: liste }));
  };

  /* ---------- ⑧ LES BEFUNDE ---------- */
  const qB = useQuery({ queryKey: ["statistik", "befunde"], queryFn: () => befundRepository.liste() });
  const befunde = useMemo(
    () => (Array.isArray(qB.data) ? qB.data : []).filter((b) => clean(b.baustelle) === clean(selEff)),
    [qB.data, selEff]);
  // Les mois des Befunde affichés, et lesquels sont CLOS (lecture seule) : les
  // boutons de retour se grisent là où la porte refuserait. Inconnu = ouvert.
  const befundMonate = useMemo(() => [...new Set(befunde.map((b) => clean(b.monat)).filter((m) => /^\d{4}-\d{2}$/.test(m)))].sort(), [befunde]);
  const qZu = useQuery({ queryKey: ["abschluss", "befundMonateZu", befundMonate.join(",")], enabled: befundMonate.length > 0,
    queryFn: () => befundMonateZu(befundMonate, abschlussRepository),   // c-stat 03 (S-INDEX-15) : UNE lecture de state:abschluss, plus une par mois affiché
    });
  const [form, setForm] = useState({ titel: "", besitzerRolle: "verwaltung", frist: "",
    nachweis: "", ausVergleich: false, belege: [], betrag: null });
  const [nachher, setNachher] = useState({});

  const formKandidat = { ...form, baustelle: selEff, ursacheArt: form.ausVergleich ? "hypothese"
    : ursacheArt({ belege: form.belege }).art };
  const formFehler = befundFehler(formKandidat);

  const vorschlagen = (b) => { setBfAuf(true); setForm({
    titel: clean(b.label).slice(0, 120),
    besitzerRolle: b.key.startsWith("doppelt") ? "verwaltung"
      : (b.key === "rechnung_fehlt" ? "lnb" : "einsatzleiter"),
    frist: "", nachweis: "", ausVergleich: b.art === "hypothese" && !b.belege.length,
    belege: b.belege || [], betrag: b.betrag == null ? null : b.betrag,
  }); };

  const anlegen = async () => {
    try {
      // ============================================================
      //  BUGS-947 · S189-3 — LE VERROU DU MOIS CLOS SAUTAIT EN SILENCE.
      //
      //  `res.ankerKey` est la clé FORMATÉE de la période : « 2026-09 » en
      //  vue mensuelle, mais « 2026-W40 » par semaine et « 2026 » par année.
      //  `slice(0,7)` en tirait « 2026-W0 » ou « 2026 » — et `monatsTor`
      //  commence par `if (!/^\d{4}-\d{2}$/.test(monat)) return`. Hors de la
      //  vue mensuelle, la garde du mois clos ne gardait donc RIEN, et le
      //  Befund partait avec un mois inventé, qui empêchait ensuite sa propre
      //  clôture de se juger.
      //
      //  Le mois se prend sur la DATE d'ancrage, pas sur son étiquette — et
      //  à Berlin, nommé, parce qu'un instant proche de minuit appartient à
      //  un autre jour selon le fuseau du lecteur.
      // ============================================================
      await befundRepository.befundAnlegen({ ...form, baustelle: selEff,
        vorherWert: zeile ? zeile.gewinn : null,
        monat: berlinTag(anker || new Date()).slice(0, 7)
          || String(res.ankerKey || "").slice(0, 7) }, akteur);
      setForm({ titel: "", besitzerRolle: "verwaltung", frist: "", nachweis: "",
        ausVergleich: false, belege: [], betrag: null });
      qB.refetch();
      toast(tt("Befund angelegt."));
    } catch (e) { toast(tt(e.message), "err"); }
  };
  const ruf = async (fn, ok) => {
    try { await fn(); qB.refetch(); toast(tt(ok)); }
    catch (e) { toast(tt(e.message), "err"); }
  };

  if (!zeile) return (
    <div className="kf-lt stk wis" data-anker="wirtschaft.schirm">
      <section className="sec"><div className="sec-b">
        <div className="empty" data-anker="wirtschaft.leer">
          <span className="empty-ic" aria-hidden="true">🔎</span>
          {tt(leerSatz("Keine Baustellen mit Aktivität in diesem Zeitraum."))}
        </div>
      </div></section>
    </div>
  );

  return (
    <div className="kf-lt stk wis" data-anker="wirtschaft.schirm">

      {/* ---------- EN-TÊTE COLLANT ---------- */}
      <div className="wis-kopf" data-anker="wirtschaft.kopf">
        <div className="wis-kopf-zeile">
          <h2 className="wis-titel">{tt("Wirtschaft")}</h2>
          <label className="wis-wahl">
            <span className="wis-wahl-w">{tt("Baustelle")}</span>
            {/* S188-7 : le menu montre la Baustelle DONT LES CHIFFRES SONT
                À L'ÉCRAN. Avec `sel`, il affichait un nom absent de la liste
                (ou rien) pendant que la page chiffrait le premier chantier. */}
            <JosanWahl className="inp" value={selEff} onChange={(e) => setSel(e.target.value)}
              data-anker="wirtschaft.baustelle-wahl">
              {zeilen.map((z) => (
                <option key={z.baustelle} value={z.baustelle}>{z.baustelle}</option>
              ))}
            </JosanWahl>
          </label>
        </div>

        {/* ① LA COMPLÉTUDE PARLE AVANT LE VERDICT */}
        <div className={"wis-voll wis-voll-" + voll.stufe} data-anker="wirtschaft.vollstaendigkeit">
          <span className="wis-voll-zahl">{prozent(voll.prozent)}</span>
          <span className="wis-voll-wort">
            {tt(voll.stufe === "vollstaendig" ? "Datenbild vollständig"
              : voll.stufe === "teilweise" ? "Datenbild teilweise" : "Datenbild unzureichend")}
          </span>
          {voll.luecken.length > 0 &&
            <ul className="wis-luecken" data-anker="wirtschaft.luecken">
              {voll.luecken.map((l, i) => (
                <li key={l.art + i} className={l.sperrt ? "wis-sperrt" : ""}
                  data-anker="wirtschaft.luecke" data-luecke-art={l.art}>
                  {l.sperrt ? "⛔" : "•"} {tt(l.text)}
                </li>
              ))}
            </ul>}
        </div>

        {/* ② LE VERDICT, AVEC SON MOT EXACT */}
        <div className={"wis-urteil " + (URTEIL_KLASSE[urteil.urteil] || "wis-grau")}
          role="status" data-anker="wirtschaft.urteil" data-urteil={urteil.urteil}>
          <b>{tt(urteil.wort)}</b> <span>{tt(urteil.satz)}</span>
        </div>
      </div>

      <InfoLage lage={lage} drole={drole} goto={ctx.goto} oeffnen={hin} />

      {/* ---------- ③ LES TROIS NIVEAUX D'ERLÖS ---------- */}
      <section className="sec"><div className="sec-b">
        <h3 className="wis-h3" data-anker="wirtschaft.erloes">{tt("Erlöse in drei Stufen")}</h3>
        <p className="wis-hinweis">
          {tt("„Fakturiert“ ist, was die Rechnung sagt. „Eingegangen“ ist, was auf dem Konto steht. Beides ist selten dasselbe.")}
        </p>
        <div className="wis-stufen">
          <StufenKarte summe={stufen.fakturiert} ton="eins" anker="wirtschaft.erloes.fakturiert" oeffne={rechnungAuf} />
          <StufenKarte summe={stufen.eingegangen} ton="zwei" anker="wirtschaft.erloes.eingegangen" />
          <StufenKarte summe={stufen.erbrachtOffen} ton="drei" anker="wirtschaft.erloes.erbracht" />
          <StufenKarte summe={stufen.forderung} ton="eins" anker="wirtschaft.erloes.forderung" oeffne={rechnungAuf} />
          {/* 04.11.2026 · AUD-D17-001 : la facture que le Rechnungsabgleich ne rapproche pas se NOMME. */}
          {stufen.nichtZugeordnet && stufen.nichtZugeordnet.teile.length > 0 &&
            <StufenKarte summe={stufen.nichtZugeordnet} ton="drei" anker="wirtschaft.erloes.nicht-zugeordnet" oeffne={rechnungAuf} />}
        </div>
        <div className="wis-gegen" data-anker="wirtschaft.kosten">
          <span>{tt("Kosten")}</span><b data-anker="wirtschaft.kosten.wert">{wz("kosten", gegen.kosten)}{ohneText(zeile, tt) ? <small className="muted" data-anker="wirtschaft.kosten.ohne" style={{ fontWeight: 400, marginLeft: "var(--sp-2)", whiteSpace: "nowrap" }}>{ohneText(zeile, tt)}</small> : null}</b>
          <span>{tt("Ergebnis mit Plan")}</span>
          <b data-anker="wirtschaft.ergebnis.wert" data-ton={gegen.ton} className={gegen.ton === "rot" ? "wis-rot-t" : gegen.ton === "gruen" ? "wis-gruen-t" : undefined}>{wz("gewinn", tt(gegen.ergebnis))}</b>
          <span>{tt("Marge")}</span>
          <b data-anker="wirtschaft.marge.wert">{zeile.marge == null ? tt(gegen.marge) : wz("marge", tt(gegen.marge))}</b>{zeile.zuKassieren != null && <><span>{tt("Noch zu kassieren")}</span><b data-anker="wirtschaft.zu-kassieren">{zeile.zuKassieren ? wz("zuKassieren", euro(zeile.zuKassieren)) : euro(zeile.zuKassieren)}</b></>}
        </div><ZahlTeile {...wt} z="oben" />
        {gegen.hinweis && <p className="wis-hinweis" role="note" data-anker="wirtschaft.ohne-lohn" style={{ marginTop: "var(--sp-3)" }}>⚠ {tt(gegen.hinweis)}</p>}
        {lohnAblageHinweis(rentab, berlinZeit) && <p className="wis-hinweis" role="note" data-anker="wirtschaft.lohn-ablage" style={{ marginTop: "var(--sp-3)" }}>ℹ {lohnAblageHinweis(rentab, berlinZeit)}</p>}
      </div></section>

      {/* ---------- ④ QUI PÈSE ---------- */}
      <section className="sec"><div className="sec-b">
        <h3 className="wis-h3" data-anker="wirtschaft.beitraege">{tt("Wer trägt die Lücke")}{beitraege.rang.length > 4 ? ` (${beitraege.rang.length})` : ""}</h3>
        {beitraege.doppeltVermieden > 0 &&
          <p className="wis-hinweis" data-anker="wirtschaft.beitraege.doppelt">
            {euro(beitraege.doppeltVermieden)} {tt("wurden NICHT zweimal gezählt — derselbe Euro finanziert nicht zwei Versprechen.")}
          </p>}
        {beitraege.rang.length === 0 &&
          <div className="wis-leer">{tt("Kein benannter Beitrag — die Lücke ist noch unerklärt.")}</div>}
        <ul className="wis-rang">
          {beitraege.rang.map((b) => (
            <li key={b.key} className={"wis-rang-z" + (b.angerechnet ? "" : " wis-stumm")}
              data-anker="wirtschaft.beitrag" data-beitrag-art={b.art}>
              <span className={"wis-art wis-art-" + b.art}>
                {tt(b.art === "bestaetigt" ? "Bestätigte Ursache" : "Hypothese")}
              </span>
              <span className="wis-rang-t">{tt(b.label)}</span>
              <span className="wis-rang-b">
                {b.betrag == null ? tt("Betrag unbekannt") : euro(b.betrag)}
              </span>
              {b.hinweis && <span className="wis-rang-h">{tt(b.hinweis)}</span>}
              <button type="button" className="btn-ghost wis-knopf" onClick={() => vorschlagen(b)}
                data-anker="wirtschaft.beitrag.vorschlagen"
                title={tt("Diesen Beitrag als Befund vorbereiten")}>
                {tt("Als Befund")}
              </button>
            </li>
          ))}
        </ul>
        {beitraege.ungedeckt != null && beitraege.ungedeckt > 0 &&
          <div className="wis-ungedeckt" data-anker="wirtschaft.beitraege.ungedeckt">
            {euro(beitraege.ungedeckt)} {tt("der Lücke sind durch nichts erklärt.")}
          </div>}
      </div></section>

      {/* ---------- ⑤ LA RÉFÉRENCE COMPARABLE ---------- */}
      <section className="sec"><div className="sec-b">
        <details className="wis-falte" open={vglAuf} onToggle={(e) => setVglAuf(e.currentTarget.open)}>
        <summary><h3 className="wis-h3" data-anker="wirtschaft.vergleich">{tt("Vergleichbare Referenz")}</h3></summary>
        <div className="wis-nenner" data-anker="wirtschaft.vergleich.nenner">
          {VERGLEICH_NENNER.map((n) => (
            <button key={n} type="button"
              className={"chip-pick wis-chip" + (n === nenner ? " an" : "")}
              aria-pressed={n === nenner} onClick={() => setNenner(n)}
              data-anker="wirtschaft.vergleich.nenner-wahl" data-nenner={n}>
              {tt(NENNER_WORT[n])}
            </button>
          ))}
        </div>
        {!vergleich.vergleichbar
          ? <div className="wis-leer" data-anker="wirtschaft.vergleich.kein">
            {tt(vergleich.grund)} — {tt("ohne belastbare Basis wird hier nichts verglichen.")}
          </div>
          : <div className="wis-vergleich" data-anker="wirtschaft.vergleich.ergebnis">
            <div><span>{tt("Diese Baustelle")}</span><b>{vz("eigen", euro(vergleich.eigen))}</b></div>
            <div><span>{tt("Median von")} {vergleich.basis}</span><b>{vz("median", euro(vergleich.median))}</b></div>
            <div><span>{tt("Abweichung")}</span>
              <b className={vergleich.abweichung > 0 ? "wis-rot-t" : "wis-gruen-t"}>
                {vz("abweichung", euro(vergleich.abweichung))}
                {vergleich.abweichungProzent != null && ` (${prozent(vergleich.abweichungProzent)})`}
              </b></div>
            <p className="wis-formel">{tt("Formel")}: {tt(vergleich.formel)}</p>
          </div>}<ZahlTeile {...wt} z="vgl" fest wahl={setSel} rechne={(a) => vergleichTeile(vergleich, a.s, zeile, nennerWert(zeile, vergleich.nenner))} />
        </details>
      </div></section>

      {/* ---------- ⑥ SÉRIES ET BUDGET ---------- */}
      <section className="sec"><div className="sec-b">
        <h3 className="wis-h3" data-anker="wirtschaft.reihen">{tt("Verlauf")}</h3>
        <div className="wis-nenner" data-anker="wirtschaft.reihen.achse">
          {REIHEN_ACHSEN.map((a) => (
            <button key={a} type="button"
              className={"chip-pick wis-chip" + (a === achse ? " an" : "")}
              aria-pressed={a === achse} onClick={() => setAchse(a)}
              data-anker="wirtschaft.reihen.achse-wahl" data-achse={a}>
              {tt(a === "kw" ? "nach KW" : "nach Monat")}
            </button>
          ))}
        </div>
        {serie.punkte.length === 0
          ? <div className="wis-leer">{tt("Keine datierten Bewegungen in diesem Zeitraum.")}</div>
          : <div className="wis-tabelle-halt">
            <table className="wis-tabelle" data-anker="wirtschaft.reihen.tabelle">
              <thead><tr>
                <th>{tt(achse === "kw" ? "KW" : "Monat")}</th>
                <th className="num">{tt("Erlöse fakturiert")}</th>
                <th className="num">{tt("Kosten")}</th>
                <th className="num">{tt("Ergebnis")}</th>
              </tr></thead>
              <tbody>
                {serie.punkte.map((p) => (<Fragment key={p.key}>
                  <tr data-anker="wirtschaft.reihen.punkt" data-punkt={p.key}>
                    <td>{/^\d{4}-\d{2}$/.test(p.key) ? `${p.key.slice(5)}.${p.key.slice(0, 4)}` : p.key}</td>
                    <td className="num">{p.fakturiert.fest ? <Zahl za={wa} k={p.key} s="fakturiert" leer={!p.fakturiert.wert}>{euro(p.fakturiert.wert)}</Zahl> : tt("nicht gemessen")}</td>
                    <td className="num">{p.kosten.fest && p.kostenGemessen !== false ? <Zahl za={wa} k={p.key} s="kosten" leer={!p.kosten.wert}>{euro(p.kosten.wert)}</Zahl> : tt("nicht gemessen")}</td>
                    <td className="num">{p.ergebnis == null ? tt("nicht berechenbar") : <Zahl za={wa} k={p.key} s="ergebnis">{euro(p.ergebnis)}</Zahl>}</td>
                  </tr><ZahlTeileZeile {...wt} k={p.key} spalten={4} rechne={(a, darf) => verlaufTeile(p, a.s, { weeks: ctx.data && ctx.data.weeks, darf, wochenIndex: (tag) => weekIndexForDate(ctx.data || { weeks: [] }, new Date(tag + "T12:00:00")) })} /></Fragment>
                ))}
                {serie.ohneDatum > 0 && serie.ohneDatumSumme &&
                  <tr data-anker="wirtschaft.reihen.ohne-tagesbezug">
                    <td>{tt("ohne Tagesbezug")}</td>
                    <td className="num">{euro(serie.ohneDatumSumme.fakturiert)}</td>
                    <td className="num">{euro(serie.ohneDatumSumme.kosten)}</td>
                    <td className="num">—</td>
                  </tr>}
              </tbody>
            </table>
          </div>}
        {serie.ohneDatum > 0 &&
          <div className="wis-vorbehalt" data-anker="wirtschaft.reihen.ohne-datum">
            {serie.ohneDatum} {tt(serie.ohneDatum === 1 ? "Bewegung ohne Datum: sie steht in keiner Periode." : "Bewegungen ohne Datum — sie stehen in keiner Periode.")}
          </div>}

        <h3 className="wis-h3" data-anker="wirtschaft.budget">{tt("Budget des Projekts")}</h3>
        {!budget || budget.zustand !== "gemessen"
          ? <div className="wis-leer" data-anker="wirtschaft.budget.kein">
            {tt(budget ? budget.grund : "Kein Projekt für diese Baustelle")}
          </div>
          : <div className="wis-vergleich" data-anker="wirtschaft.budget.ergebnis">
            <div><span>{tt("Budget")}</span><b>{euro(budget.budget)}</b></div>
            <div><span>{tt("Ist")}{budget.baustellenImBudget ? ` (${budget.baustellenImBudget.length} ${tt("Baustellen des Projekts")})` : ""}</span><b>{euro(budget.ist)}</b></div>
            <div><span>{tt("Abweichung")}</span>
              <b className={budget.abweichung > 0 ? "wis-rot-t" : "wis-gruen-t"}>
                {euro(budget.abweichung)}
                {budget.abweichungProzent != null && ` (${prozent(budget.abweichungProzent)})`}
              </b></div>
          </div>}
      </div></section>

      {/* ---------- ⑦ LE SIMULATEUR ---------- */}
      <section className="sec"><div className="sec-b">
        {/* 24.12. : ouvert d'emblée, il se ferme d'un toucher */}
        <details className="wis-falte" open={szAuf} onToggle={(e) => setSzAuf(e.currentTarget.open)}>
        <summary><h3 className="wis-h3" data-anker="wirtschaft.simulator">{tt("Szenario")}</h3></summary>
        <p className="wis-hinweis" data-anker="wirtschaft.simulator.hinweis">
          {tt("Szenario — es wird nichts gebucht: kein Lohn, keine Rechnung, keine Kostenposition.")}
        </p>
        <div className="wis-sim">
          <fieldset className="wis-sim-g" data-anker="wirtschaft.simulator.hotel">
            <legend>{tt("Hotelnächte statt Fahrten")}</legend>
            <label className="field"><span>{tt("Nächte")}</span>
              <input className="inp num" inputMode="decimal" value={sz.naechte}
                onChange={szFeld("naechte")} data-anker="wirtschaft.simulator.naechte" /></label>
            <label className="field"><span>{tt("Preis je Nacht")}</span>
              <input className="inp num" inputMode="decimal" value={sz.preisNacht}
                onChange={szFeld("preisNacht")} data-anker="wirtschaft.simulator.preis-nacht" /></label>
            <label className="field"><span>{tt("Fahrten")}</span>
              <input className="inp num" inputMode="decimal" value={sz.fahrten}
                onChange={szFeld("fahrten")} data-anker="wirtschaft.simulator.fahrten" /></label>
            <label className="field"><span>{tt("Kosten je Fahrt")}</span>
              <input className="inp num" inputMode="decimal" value={sz.kostenJeFahrt}
                onChange={szFeld("kostenJeFahrt")} data-anker="wirtschaft.simulator.kosten-fahrt" /></label>
          </fieldset>
          <fieldset className="wis-sim-g" data-anker="wirtschaft.simulator.satz">
            <legend>{tt("Stundensatz ändert sich")}</legend>
            <label className="field"><span>{tt("Stunden")}</span>
              <input className="inp num" inputMode="decimal" value={sz.stunden}
                onChange={szFeld("stunden")} data-anker="wirtschaft.simulator.stunden" /></label>
            <label className="field"><span>{tt("Satz alt")}</span>
              <input className="inp num" inputMode="decimal" value={sz.satzAlt}
                onChange={szFeld("satzAlt")} data-anker="wirtschaft.simulator.satz-alt" /></label>
            <label className="field"><span>{tt("Satz neu")}</span>
              <input className="inp num" inputMode="decimal" value={sz.satzNeu}
                onChange={szFeld("satzNeu")} data-anker="wirtschaft.simulator.satz-neu" /></label>
          </fieldset>
          <fieldset className="wis-sim-g" data-anker="wirtschaft.simulator.rechnung">
            <legend>{tt("Fehlende Rechnung kommt")}</legend>
            <label className="field"><span>{tt("Betrag")}</span>
              <input className="inp num" inputMode="decimal" value={sz.reBetrag}
                onChange={szFeld("reBetrag")} data-anker="wirtschaft.simulator.re-betrag" /></label>
          </fieldset>
        </div>
        <button type="button" className="btn wis-knopf" onClick={rechnen}
          data-anker="wirtschaft.simulator.rechnen">{tt("Szenario rechnen")}</button>
        {szErgebnis &&
          <div className="wis-sim-out" role="status" data-anker="wirtschaft.simulator.ergebnis">
            <div><span>{tt("Vorher")}</span><b>{euro(szErgebnis.vorher.ergebnis)}</b></div>
            <div><span>{tt("Nachher")}</span><b>{euro(szErgebnis.nachher.ergebnis)}</b></div>
            <ul className="wis-belege">
              {szErgebnis.schritte.map((s, i) => (
                <li key={i} data-anker="wirtschaft.simulator.schritt">
                  {tt(s.label)} — <span className="wis-formel">{s.formel}</span> → {euro(s.ergebnis)}
                </li>
              ))}
              {szErgebnis.abgelehnt.map((s, i) => (
                <li key={"x" + i} className="wis-ohne-id" data-anker="wirtschaft.simulator.abgelehnt">
                  {tt(wortAus(SZENARIO_WORT, s.art) || "Szenario")}: {tt(s.grund)}
                </li>
              ))}
            </ul>
          </div>}
        </details>
      </div></section>

      {/* ---------- ⑧ LES BEFUNDE ---------- */}
      <section className="sec"><div className="sec-b">
        <h3 className="wis-h3" data-anker="wirtschaft.befunde">{tt("Befunde und Aufgaben")}</h3>

        <details className="wis-falte" open={bfAuf} onToggle={(e) => setBfAuf(e.currentTarget.open)}>
        <summary><b>{tt("Befund anlegen")}</b></summary>
        <div className="wis-form" data-anker="wirtschaft.befund.form">
          <label className="field"><span>{tt("Titel")}</span>
            <GeduldigesFeld value={form.titel} ankerName="wirtschaft.befund.titel"
              onCommit={(v) => setForm((f) => ({ ...f, titel: v }))}
              className="inp" data-anker="wirtschaft.befund.titel" /></label>
          <label className="field"><span>{tt("Eigentümer")}</span>
            <JosanWahl className="inp" value={form.besitzerRolle}
              onChange={(e) => setForm((f) => ({ ...f, besitzerRolle: e.target.value }))}
              data-anker="wirtschaft.befund.besitzer">
              {BESITZER.map((r) => <option key={r} value={r}>{tt(wortAus(DROLE_LABEL, r))}</option>)}
            </JosanWahl></label>
          <label className="field"><span>{tt("Frist")}</span>
            <DatumFeld value={form.frist} data-anker="wirtschaft.befund.frist"
              onChange={(e) => setForm((f) => ({ ...f, frist: e.target.value }))} /></label>
          <label className="field wis-breit"><span>{tt("Nachweis der Korrektur")}</span>
            <GeduldigesFeld value={form.nachweis} mehrzeilig ankerName="wirtschaft.befund.nachweis"
              onCommit={(v) => setForm((f) => ({ ...f, nachweis: v }))}
              className="inp" data-anker="wirtschaft.befund.nachweis" /></label>
          <div className="wis-art-zeile" data-anker="wirtschaft.befund.ursache">
            <span className={"wis-art wis-art-" + formKandidat.ursacheArt}>
              {tt(formKandidat.ursacheArt === "bestaetigt" ? "Bestätigte Ursache" : "Hypothese")}
            </span>
            <span className="wis-hinweis">
              {tt(ursacheArt({ belege: form.belege, ausVergleich: form.ausVergleich }).grund)}
            </span>
          </div>
        </div>

        <div className="aktionen-unten wis-aktionen" data-anker="wirtschaft.aktionen">
          <button type="button" className="btn wis-knopf" onClick={anlegen}
            disabled={!!formFehler || !darf} data-anker="wirtschaft.befund.anlegen"
            title={!darf ? tt("Nur Geschäftsführung, Administrator und Statistiker ordnen Kosten zu.") : formFehler ? tt(formFehler) : tt("Befund anlegen und den Eigentümer benachrichtigen")}>
            {tt("Befund anlegen")}
          </button>
        </div>
        </details>

        {/* Relecture K3-t4 : une relecture qui échoue AVEC une liste en cache (React
            Query v5 garde `data`) ne la masque pas — elle le dit, au-dessus. */}
        {qB.isError && qB.data !== undefined &&
          <p className="wis-hinweis" role="alert" data-anker="wirtschaft.befunde.veraltet">
            {tt("Neu laden fehlgeschlagen — die Liste zeigt den zuletzt gelesenen Stand.")}</p>}
        {qB.isError && qB.data === undefined
          ? <div className="wis-leer" role="alert" data-anker="wirtschaft.befunde.fehler">
            {tt("Befunde nicht gelesen — die Liste konnte nicht geladen werden.")}</div>
          : qB.isPending
          ? <div className="wis-leer" role="status" data-anker="wirtschaft.befunde.laedt">
            {tt("Befunde werden geladen …")}</div>
          : befunde.length === 0
          ? <div className="wis-leer" data-anker="wirtschaft.befunde.leer">
            {tt("Noch kein Befund auf dieser Baustelle.")}</div>
          : <ul className="wis-befunde" data-anker="wirtschaft.befunde.liste">
            {befunde.map((b) => (
              <li key={b.id} className={"wis-befund wis-b-" + b.status}
                data-anker="wirtschaft.befund" data-id={b.id} data-befund-status={b.status}>
                <div className="wis-befund-kopf">
                  <span className={"wis-art wis-art-" + b.ursacheArt}>
                    {tt(b.ursacheArt === "bestaetigt" ? "Bestätigte Ursache" : "Hypothese")}
                  </span>
                  <b>{b.titel}</b>
                  <span className="wis-befund-st">{tt(wortAus(BEFUND_STATUS_WORT, b.status))}</span>
                </div>
                <div className="wis-befund-zeile">
                  <span>{tt("Eigentümer")}: {tt(wortAus(DROLE_LABEL, b.besitzerRolle))}</span>
                  <span>{tt("Frist")}: {anzeigeTag(b.frist)}</span>
                  <span>{tt("Nachweis")}: {b.nachweis}</span>
                  <span>{b.betrag == null ? tt("Betrag unbekannt") : euro(b.betrag)}</span>
                </div>
                {b.wirkung &&
                  <div className="wis-wirkung" data-anker="wirtschaft.befund.wirkung">
                    {tt(b.wirkung.satz)}
                  </div>}
                <div className="wis-befund-akt">
                  {!b.aufgabeId && b.status !== "zurueckgenommen" && b.status !== "abgeschlossen" &&
                    <button type="button" className="btn-ghost wis-knopf" disabled={!darf}
                      onClick={() => ruf(() => befundRepository.aufgabeVerknuepfen({ id: b.id, akteur }),
                        "Aufgabe verknüpft.")}
                      data-anker="wirtschaft.befund.aufgabe"
                      title={!darf ? tt("Nur Geschäftsführung, Administrator und Statistiker ordnen Kosten zu.") : tt("Eine Aufgabe beim Eigentümer anlegen")}>
                      {tt("Aufgabe anlegen")}</button>}
                  {b.aufgabeId && <span className="wis-befund-st"
                    data-anker="wirtschaft.befund.aufgabe-id">{tt("Aufgabe")} {b.aufgabeId}</span>}
                  {b.status !== "abgeschlossen" && b.status !== "zurueckgenommen" && <>
                    <input className="inp num wis-nachher" inputMode="decimal" disabled={!darf}
                      placeholder={tt("Ergebnis nachher")} aria-label={tt("Ergebnis nachher")}
                      value={nachher[b.id] == null ? "" : nachher[b.id]}
                      onChange={(e) => setNachher((n) => ({ ...n, [b.id]: e.target.value }))}
                      data-anker="wirtschaft.befund.nachher" />
                    {/* BUGS-947 · S189-4 — LE CHAMP PART ANALYSÉ, OU IL NE
                        PART PAS. Le texte brut filait à la porte, qui
                        lisait « 1.150,50 » comme 0 et enregistrait ce zéro
                        comme la mesure d'après. `zahlAusDe` lit le clavier
                        allemand ; ce qui n'est pas un nombre rend `null` et
                        le bouton reste fermé, avec sa raison dans le
                        titre — on ne convertit pas une absence en zéro. */}
                    <button type="button" className="btn-ghost wis-knopf"
                      disabled={!darf || zahlAusDe(nachher[b.id]) == null}
                      title={!darf ? tt("Nur Geschäftsführung, Administrator und Statistiker ordnen Kosten zu.") : !clean(nachher[b.id])
                        ? tt("Ohne Ergebnis nachher ist die Wirkung nicht messbar")
                        : zahlAusDe(nachher[b.id]) == null
                          ? tt("Keine Zahl — bitte z. B. 1.150,50 eingeben")
                          : tt("Befund abschließen und Vorher/Nachher festhalten")}
                      onClick={() => ruf(() => befundRepository.befundAbschliessen({ id: b.id,
                        nachherWert: zahlAusDe(nachher[b.id]),
                        grund: tt("Korrektur nachgewiesen: ") + b.nachweis, akteur }),
                        "Befund abgeschlossen.")}
                      data-anker="wirtschaft.befund.abschliessen">{tt("Abschließen")}</button>
                  </>}
                  <BefundRueckwege befund={b} akteur={akteur} drole={drole}
                    schreibRechte={ctx.schreibRechte} ruf={ruf}
                    monatZu={!!(qZu.data && qZu.data[clean(b.monat)])}
                    monatLaedt={/^\d{4}-\d{2}$/.test(clean(b.monat)) && qZu.isPending} />
                </div>
              </li>
            ))}
          </ul>}
      </div></section>
    </div>
  );
}
