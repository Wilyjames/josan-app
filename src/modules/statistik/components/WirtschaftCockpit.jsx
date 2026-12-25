/* eslint-disable react-refresh/only-export-components -- 03.09.2026, K-1677 (vague de rejeu, R19) : `kraftstoffModusWort` compose les DEUX mots du regime — ceux de `logic.js#KRAFTSTOFF_MODUS_WORT` — pour la phrase du §B.2 ; elle est exportee pour que le banc `agenten-axe-r19-a9-k1677-*` la mette a l epreuve sur un `fuelModus` reel, sans monter tout le cockpit (useQuery, notifications, PDF). */
// ============================================================
//  WIRTSCHAFT-COCKPIT — Konzept 07.08 §M : le tableau de pilotage.
//  Rouges d'abord, puis orange, puis données incomplètes, puis vertes.
//  Chaque ligne s'ouvre : Ursachen (§I) · Entscheidungscenter (§J/§K) ·
//  Simulation (§L, ne touche jamais le réel). Les alertes §P partent en
//  cloches à id déterministe (elles se remplacent). Les seuils §H et la
//  Verwaltungsregel §B.9 se règlent ici, jamais dans le code.
// ============================================================
import { leerSatz, zahlOderStrich, zahlenUngewiss } from "../../../lib/planUngelesen.js"; import { useWurzelMarke, unterSecKind } from "../../gemeinsam/wurzelMarke.js";
import { useEffect, useMemo, useRef, useState } from "react"; import { useAutomatikDarf } from "../../../lib/automatikTor.js"; import { secIkone } from "../../gemeinsam/SecIkone.jsx"; import SecFalte from "../../gemeinsam/SecFalte.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { useQuery } from "@tanstack/react-query"; import { useSinnMelden, statistikKonstate } from "../../zwillingZustand/assistenten.js"; import { heuteIso as sinnHeute } from "../../../lib/dates.js";   // Z1 fix 4 (zeilenneutral)
import { tt } from "../../../i18n.js"; import Hinweis from "../../../components/Hinweis.jsx";   // MOBIL-B (30.11.2026) · P2-5 : le `title` au tap et au focus
import InfoLage from "./InfoLage.jsx"; import Ohne, { SpalteOderLuecke } from "./Ohne.jsx"; import { SPALTEN_WORT, NICHT_DEIN_BEREICH, NICHT_GELESEN, kraftstoffOhneRecht, fehltSpalte, ohneText } from "../quellenGelesen1224.js"; import { controllingInfoAn, wirtschaftLageOderNull } from "../wirtschaftLage.js"; import { fuenfMaengelAn } from "../../../lib/fuenfMaengel.js";   // M9 (01.12) : ui:fuenf_maengel_1201 — le clic souris sur la puce Status déplie la ligne (hier : rien)
// BUGS-947 L13 : l'analyseur de nombres allemands vient de `lib/format.js`
// depuis l'unification — un seul endroit décide ce que vaut « 1.150,50 ».
import { euro, clean, prozent, zahlAusDe } from "../../../lib/format.js";
import { sGet } from "../../../lib/storage.js"; import { anzeigeTag, berlinTag, berlinZeit } from "../../../lib/dates.js";
import { entscheidungUmsetzen } from "../../../lib/befehle.metier.js";
import { STATISTIK_ALARM_EMPFAENGER } from "../entscheidungen.js";
import { entscheidungRepository, wirtschaftRegelnRepository } from "../entscheidungen.js";
import { pilotUebersicht, wirtschaftsAlarme, ursachenAusVergleich, simulation,
  verwaltungsPauschale, doppelVerdacht, WIRTSCHAFT_REGELN_STANDARD,
  // n°92 : le rattachement projet → Baustellen, testable hors du composant.
  projektZeitraeume,
  // 30.09.2026 · E1 (update 9) : les trois niveaux d'Erlös d'une ligne — le
  // payé, le facturé, l'ouvert — calculés au même endroit que l'écran neuf.
  erloesStufenJeBaustelle,
  // R3.3 : heures et Schichten non confirmées, lues sur la période affichée.
  einsatzKennzahlenJeBaustelle,
} from "../wirtschaft.js"; import { entscheidungFristPflichtAn } from "../wirtschaft.js";   /* ST-02 */ import { lohnPforteMarkiert } from "../firmenkosten.js"; import { eingangsZeile } from "../../../lib/geld.js";   // P038-1 : la porte de la paie marque ses Schichten
// 03.09.2026 · K-1677 — le mot du régime vient du DOMICILE UNIQUE (logic.js),
// pas d'une troisième copie recopiée d'un écran voisin.
import { defizitAnalyse, periodenKey, periodenTitel, kraftstoffModusInfo, KRAFTSTOFF_MODUS_WORT, periodenFenster } from "../logic.js"; import { ZahlTuer } from "./ZahlAuf.jsx"; import { zahlZeigen } from "../zahlAuf1224.js"; import { SUMME, zahlOeffnetAn } from "../zahlTeile1224.js"; import { anschlussRentab, zeileWieRentab, lohnAblageHinweis } from "../wirtschaftGleich1224.js";
import { notificationsRepository } from "../../notifications/repository.js"; import { alarmGlockenVormerken, alarmGlockenGeste, alarmLotWennGelesen } from "../alarmGlocken.js"; import { BEREICH_WORT, wortAus, entscheidungenLeerWort } from "../kostenKategorien.js"; import { erloesOffenJeBaustelle, hatEchteVerwaltungInPeriode, wirtschaftRegelnAusForm } from "../wirtschaft.js";
// n°124 : la boîte de la maison remplace la fenêtre système —
// invisible en WebView native, et validée d'un geste distrait.
import { frage } from "../../../lib/frage.js";
import { darfSchreiben } from "../../../lib/roles.js"; import { lnAlarmZiel } from "../kostenZiel1224.js";
import DatumFeld from "../../../components/DatumFeld.jsx";
import ZahlFeld from "../../../components/ZahlFeld.jsx"; /* AUD-D10-301 (04.11.2026) : un champ numérique avalait la virgule (« 7,5 » → 75) */ 
/* 04.09.2026, ronde RESPONSIVE — LES QUATRE COULEURS D'ETAT SONT DES CLASSES,
 * plus des hexadecimaux poses en ligne. Un fond ecrit dans le JSX ignore le
 * theme sombre : la pastille « Rot » gardait son #A2332F sur fond noir, et le
 * banc design.schrift ne peut pas juger une couleur calculee. Les variantes
 * `.wchip.red|.amber|.slate|.green` portent deja les deux themes. */
const STATUS_CHIP = { rot: "red", orange: "amber", unvollstaendig: "slate", gruen: "green" };
const STATUS_WORT = { rot: "Rot", orange: "Orange", unvollstaendig: "Unvollständig", gruen: "Grün" };
const R2 = (x) => Math.round((+x || 0) * 100) / 100;

/*  03.09.2026 · K-1677 (vague de rejeu, R19) — LES MÊMES DEUX MOTS QUE LA
 *  PASTILLE, dans la phrase d'un reproche. Ce cockpit-ci n'affiche pas de
 *  pastille (ses « Fehlend » sont des PHRASES, ordonnées par poids : un
 *  élément coloré au milieu d'une liste de reproches se lirait comme un
 *  reproche de plus). Il compose donc la même clé, prise au même domicile —
 *  `KRAFTSTOFF_MODUS_WORT` de `logic.js`. Deux régimes mêlés se disent en
 *  DEUX comptes chiffrés, jamais en un mot moyen : « teils » cacherait
 *  COMBIEN de semaines sont réellement datées.
 *  La clé passe par la variable (dette nommée du 03.09) : ses cinq
 *  traductions ne sont pas encore au dictionnaire, et `src/i18n.auto.js`
 *  n'appartient pas à cet agent. Le jour où elles y entrent, ce détour n'a
 *  plus lieu d'être. */
export function kraftstoffModusWort(info) {
  if (!info) return "";
  if (info.modus === "gemischt")
    return `${tt(KRAFTSTOFF_MODUS_WORT.tag)} (${info.tag}) · ${tt(KRAFTSTOFF_MODUS_WORT.woche)} (${info.woche})`;
  return tt(KRAFTSTOFF_MODUS_WORT[info.modus]);
}

export default function WirtschaftCockpit({ ctx }) { const pilotMarke = useWurzelMarke("data-rf-pilotage", unterSecKind); /* M3 11.11 PR-verw-l-06 : remplace :has(> .sec tr[data-baustelle]) */
  // 23.09.2026 : la surcharge des Stammdaten descend aussi, sinon l ecran juge
  // sur le standard pendant que la porte (torWache) juge sur la surcharge.
  const { rentab, toast, drole, schreibRechte = null } = ctx;   // drole : le profil, pour les droits (§14.2)
  const { geld, res } = rentab;
  const akteur = drole || "Statistiker";
  const [offenRow, setOffenRow] = useState(null);     // baustelle dépliée
  const [regelForm, setRegelForm] = useState(null);

  const qE = useQuery({ queryKey: ["statistik", "entscheidungen"], queryFn: () => entscheidungRepository.liste() });
  const qR = useQuery({ queryKey: ["statistik", "wirtschaftregeln"], queryFn: () => wirtschaftRegelnRepository.lesen() });
  const entscheidungen = useMemo(() => qE.data || [], [qE.data]); useSinnMelden("statistik_entscheidungen", (l) => statistikKonstate(l, sinnHeute()), qE.isSuccess && Array.isArray(qE.data) ? qE.data : null);   // Z1 fix 4 (zwilling:alle_sinne_1213, AUS : rien ne part)
  const regeln = qR.data || WIRTSCHAFT_REGELN_STANDARD;

  // §F — les Erlöse encore OUVERTS : les Forderungen (fakturiert, nicht
  // bezahlt) par Baustelle — jamais présentées comme liquidité.
  const schluessel = (b) => clean(b).toLowerCase();
  const erloesOffenBy = useMemo(() => {
    // mod-statistik 7 (11.11.2026) : par les `anteile` de la facture, comme le détail de la ligne —
    // plus par le texte du registre (wirtschaft.js#erloesOffenJeBaustelle).
    return erloesOffenJeBaustelle(geld.forderungen, res.zeilen);
     
     
     
     
     
  }, [geld.forderungen, res.zeilen]);

  // §G — la Prognose vit sur les PROJEKTE réels : leur période donne le
  // couru et le restant. Sans projet daté, la Prognose se tait (honnête).
  const qPj = useQuery({ queryKey: ["statistik", "projekte"],
    queryFn: async () => (await sGet("state:projekte", [])) || [] });
  // n°92 : le rattachement projet → Baustellen vit dans le moteur, mesurable.
  // Il lisait ici trois champs (`p.baustelle`, `p.von`, `p.bis`) qu'aucun
  // projet ne porte — la colonne Prognose ne pouvait s'allumer sous AUCUNE
  // donnée.
  const zeitraumBy = useMemo(
    () => projektZeitraeume({ projekte: qPj.data || [], zeilen: res.zeilen, fenster: periodenFenster(ctx.periode, ctx.anker) }),   // E4 : der Takt mit den Tagen des gewählten Zeitraums
    [qPj.data, res.zeilen, ctx.periode, ctx.anker]);

  // §B.9 — la Verwaltungspauschale par règle s'AJOUTE aux lignes (marquée),
  // puis §O : ce qui manque, nommé par Baustelle.
  const zeilenMitVerwaltung = useMemo(() => {
    // ============================================================
    //  BUGS-947 · S189-5 / S189-6 — L'ARRONDI MANGEAIT LA PAUSCHALE.
    //
    //  `R2` arrondit au CENTIÈME : la semaine valait 0,23 mois au lieu de
    //  0,230769…, et surtout le JOUR valait 0,03 au lieu de 0,033333 — 10 %
    //  de Verwaltungspauschale perdus sur la vue journalière, chaque jour.
    //  Une part de période n'est pas un montant en euros : elle n'a aucune
    //  raison de s'arrêter au centième, et le produit final, LUI, est bien
    //  arrondi par `verwaltungsPauschale`.
    //
    //  Et toute autre période (il n'y en a pas d'autre aujourd'hui, mais le
    //  repli décidait quand même) valait 1/30 de mois, soit un jour : on
    //  nomme les quatre cas, et le repli reste le jour.
    // ============================================================
    const monate = ctx.periode === "jahr" ? 12 : ctx.periode === "quartal" ? 3 : ctx.periode === "monat" ? 1   // AUD-D17-004
      : ctx.periode === "woche" ? 12 / 52 : 1 / 30;
    // Regel 3 : des Verwaltungskosten RÉELS déjà saisis font taire la Pauschale.
    const echte = hatEchteVerwaltungInPeriode(ctx.st.alleKosten, ctx.periode, ctx.anker);   // mod-statistik 8 (11.11.2026) : « dans la période », plus dans toute la liste
    const pauschale = verwaltungsPauschale({ zeilen: res.zeilen, regeln, monat: res.ankerKey,
      monate, hatEchteVerwaltung: echte });
    const je = new Map(pauschale.map((p) => [schluessel(p.baustelle), p.betrag]));
    return res.zeilen.map((z) => {
      const v = je.get(schluessel(z.baustelle)) || 0;
      if (!v) return { ...z, verwaltung: 0 };
      const kosten = R2(z.kosten + v), gewinn = R2(z.erloes - kosten);
      // E3 (24.12.2026) : die Zahlen der Rentabilität bleiben an der Zeile (`ohneVerwaltung`) : die Tabelle zeigt unter
      // « Kosten » dieselbe Zahl wie die Rentabilität, die Pauschale steht mit ihrem eigenen Namen daneben.
      return { ...z, verwaltung: v, kosten, gewinn,
        marge: z.erloes > 0 ? R2(gewinn / z.erloes * 100) : null,
        ohneVerwaltung: { kosten: z.kosten, gewinn: z.gewinn, marge: z.marge } };
    });
     
  }, [res.zeilen, regeln, res.ankerKey, ctx.periode, ctx.anker, ctx.st.alleKosten]);

  // §B.1 — la part des Schichten NON CONFIRMÉES, par Baustelle (comptée
  // depuis les Einsätze de la période — geld.all porte le flag).
  // §G — les heures NETTES par Baustelle (zählende Schichten) : la base
  // des indicateurs « pro Mitarbeiterstunde ».
  // R3.3 : les deux se comptent sur la PÉRIODE affichée — avant, `geld.all`
  // entier (1.000 € d'octobre / 100 h de toujours = 10 €/h au lieu de 100 €/h).
  const zeitraum = periodenTitel(periodenKey(ctx.anker, ctx.periode), ctx.periode); /* A6 (23.12.) : kein Betrag ohne Zeitraum, der Umschalter steht weit unten */ const kennzahlen = useMemo(() => einsatzKennzahlenJeBaustelle({ einsaetze: lohnPforteMarkiert(geld.all, geld), periode: ctx.periode, anker: ctx.anker, netBy: geld.netBy, lohnZaehlt: geld.lohnNicht instanceof Set ? (e) => !geld.lohnNicht.has(e.id) : null }),   // P038-1 : la liste MARQUÉE par la porte de la paie · ba-07 F7 : + le juge de la paie, celui du Lohn affiché (union, train 33)
    [geld, ctx.periode, ctx.anker]);
  const unbestBy = kennzahlen.unbestaetigt;
  const stundenBy = kennzahlen.stunden;

  // §B.2 · K-1677 — sous quelle règle le carburant estimé a-t-il été DATÉ.
  // Ce cockpit ne filtre aucune période : toutes les semaines qui versent le
  // qualifient (`wochen = null`).
  const kraftstoffModus = useMemo(() => kraftstoffModusInfo(geld && geld.fuelModus), [geld]);

  const fehlendBy = useMemo(() => {
    const by = Object.create(null);
    const echt = ctx.st.echterKraftstoff instanceof Set ? ctx.st.echterKraftstoff : new Set();
    for (const z of zeilenMitVerwaltung) {
      const k = schluessel(z.baustelle);
      const f = [];
      if (z.anzahl > 0 && !(z.erloes > 0))
        f.push({ text: tt("keine Erlöse erfasst — LN/Rechnung fehlt"), gewicht: 6 });
      if ((erloesOffenBy[k] || 0) > 0)
        f.push({ text: tt("offene Forderungen") + `: ${euro(erloesOffenBy[k])}`, gewicht: 2 });
      // §B.1 : des heures pas encore bestätigt = un Lohn encore PROVISOIRE.
      if (unbestBy[k] > 0)
        f.push({ text: `${unbestBy[k]} ${tt("Schichten nicht bestätigt — Lohn vorläufig")}`,
          gewicht: Math.min(6, unbestBy[k]), lohnVorlaeufig: true, anzahl: unbestBy[k] });   // ba-07 F7 : jamais Grün sur un Lohn vorläufig
      // §B.2 : le carburant estimé n'est pas un coût prouvé.
      //
      // 03.09.2026 · K-1677 (vague de rejeu, R19) — CE COCKPIT ÉTAIT LE
      // TROISIÈME ÉCRAN, ET LE SEUL QUI JUGEAIT SANS DIRE LA RÈGLE. Il
      // JUGE le carburant estimé (« pas de justificatif ») alors que depuis
      // Q23 « estimé » ne veut plus dire la même chose selon le régime :
      // sous « tag » la DATE est mesurée (l'euro d'un jour va aux Einsätze
      // de CE jour), sous « woche » elle est moyennée sur toute la semaine.
      // Le reproche reste vrai dans les deux cas — c'est le litre et son
      // prix qui sont devinés, pas la date — mais un patron qui lit
      // « geschätzt » sans le régime ne peut pas savoir s'il doit se méfier
      // aussi du MOIS auquel ces euros sont tombés. Le mot vient du domicile
      // unique (`logic.js#kraftstoffModusInfo`), jamais d'une quatrième
      // copie ; le régime qualifie ici TOUTES les semaines qui versent, ce
      // cockpit ne filtrant aucune période (comme le cockpit du patron).
      for (const k of z.ohne || []) f.push({ text: `${tt(SPALTEN_WORT[k])} ${tt(k === "kraftstoff" && kraftstoffOhneRecht() ? NICHT_DEIN_BEREICH : NICHT_GELESEN)}`, gewicht: k === "lohn" ? 6 : k === "kraftstoff" ? 1 : 3 });   /* 24.12. : nicht gelesen ist ein Mangel der Daten, keine 0 */ if (z.kraftstoff > 0 && !echt.has(z.baustelle))
        f.push({ text: tt("Kraftstoff geschätzt — keine echten Belege")
          + (kraftstoffModus ? " · " + kraftstoffModusWort(kraftstoffModus) : ""), gewicht: 1 });
      if (f.length) by[k] = f;
    }
    return by;

  }, [zeilenMitVerwaltung, erloesOffenBy, unbestBy, ctx.st.echterKraftstoff, kraftstoffModus]);

  const pilot = useMemo(() => pilotUebersicht({ zeilen: zeilenMitVerwaltung,
    entscheidungen, regeln, erloesOffenBy, fehlendBy, zeitraumBy }),
  [zeilenMitVerwaltung, entscheidungen, regeln, erloesOffenBy, fehlendBy, zeitraumBy]);

  const alarme = useMemo(() => {
    // ============================================================
    //  11.08 · DÉFAUT n°81 — UNE ALARME QUI NE POUVAIT JAMAIS S'ÉTEINDRE.
    //
    //  Les deux montants étaient ADDITIONNÉS ici, alors que le moteur les
    //  sépare :
    //    · `nichtZugeordnet` — un coût qui ATTEND sa Baustelle. Il faut agir.
    //    · `nichtUmgelegt`   — un coût que quelqu'un a marqué « nicht umlegen
    //                          (Gemeinkosten, keine Baustelle) ». C'est une
    //                          DÉCISION, pas un oubli.
    //
    //  Mesuré à l'écran : 1000 € posés en « nicht umlegen » déclenchaient
    //  « 1000 € Kosten sind keiner Baustelle zugeordnet — sie warten ». Ils
    //  n'attendaient rien. L'alarme ne pouvait pas s'éteindre : l'assigner
    //  contredisait la décision, ne pas l'assigner la laissait crier à vie.
    //
    //  Une alarme qu'on ne peut pas traiter devient du bruit — et le bruit
    //  cache celles qui comptent. Seul ce qui attend alarme désormais ; ce
    //  qui est écarté reste VISIBLE (Regel 2/8) au bandeau de traçabilité,
    //  où il se lit comme un fait, pas comme un appel à l'action.
    // ============================================================
    const nichtZugeordnet = R2(res.pauschal.nichtZugeordnet || 0);
    const ohneErloes = pilot.rows.filter((r) => r.anzahl > 0 && !(r.erloes > 0))
      .reduce((sum, r) => sum + r.anzahl, 0);
    return wirtschaftsAlarme({ rows: pilot.rows, regeln, nichtZugeordnet,
      offeneStundenText: ohneErloes > 0
        ? `${ohneErloes} ${tt("Schichten geleistet oder geplant, ohne LN/Rechnung nicht fakturierbar")} (${res.ankerKey}).`
        : "" });
  }, [pilot.rows, regeln, res.pauschal, res.ankerKey]);
  // §E — deux positions qui semblent être le MÊME coût : alerte, jamais
  // une absorption silencieuse.
  const doppel = useMemo(() => doppelVerdacht(ctx.st.alleKosten || []), [ctx.st.alleKosten]);

  const quelleFehlt = !!(res.summe && (res.summe.ohne || []).some((k) => k !== "lohn"));   /* 24.12. : aus einer Rechnung mit Lücke geht keine Glocke an andere Profile */ const automatik = useAutomatikDarf();   // §P — (23.12 : pas avant que les réglages soient lus) chaque alerte part en cloche à id DÉTERMINISTE : elle se
  // remplace au fil des recalculs, elle ne s'empile jamais.
  useEffect(() => { if (!automatik) return;
    // n°60 : ces alarmes ouvrent `view: "rentab"` — « Rentabilität je
    // Baustelle », le premier écran du Statistiker — et ne partaient qu'à la
    // Geschäftsführung. Celui dont c'est le métier ne les recevait pas.
    const lot = [];   // La GF tranche, le Statistiker instruit : les deux comptent. — R3.3.1 : les MÊMES avis, rassemblés…
    for (const a of alarmLotWennGelesen(alarme, qE.data, qR.data, quelleFehlt ? undefined : true).slice(0, 12))   // mod-statistik 9 (11.11.2026) : aucun avis tant que décisions et règles ne sont pas LUES
      for (const drole of STATISTIK_ALARM_EMPFAENGER)
        lot.push({
          id: `stat-alarm:${drole}:${a.typ}:${String(a.baustelle || "-").toLowerCase().replace(/[^a-z0-9äöüß]+/g, "-")}`,
          an: "dispo:" + drole, typ: "statistik_" + a.typ,
          prioritaet: a.prio === "wichtig" ? "wichtig" : "info",
          titel: tt("Wirtschaftlichkeit") + (a.baustelle ? `: ${a.baustelle}` : ""),
          text: `[${res.ankerKey}] ` + a.text, ziel: { view: "rentab" },
        }); alarmGlockenVormerken(lot, notificationsRepository);   // …partent en UN lot, au premier geste dans l'écran (R3.5), seulement s'ils ont changé (alarmGlocken.js)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- res.ankerKey suit alarme
  }, [alarme, qE.data, qR.data, quelleFehlt, automatik]);

  const regelnSpeichern = async () => {
    try {
      // ============================================================
      //  BUGS-947 · S189-8 — DES SEUILS QUI NE DISENT PLUS RIEN.
      //
      //  Les champs sont lus par `+e.target.value` : vider un champ y met
      //  `0` (et `+""` vaut 0), donc « Grün ab Marge » tombait à 0 % sans un
      //  mot — toute Baustelle devenait verte. Et rien ne vérifiait l'ORDRE :
      //  orange au-dessus de vert rend le feu incohérent, puisque la règle
      //  lit « vert à partir de X, orange à partir de Y < X ».
      //
      //  Le geste est réversible (↺ Auf Standard) et réservé à trois
      //  profils : on ne refuse donc pas un seuil BAS, qui peut être voulu.
      //  On refuse ce qui n'est PAS un nombre et ce qui n'a pas de sens.
      // ============================================================
      const zahlen = { margeGruen: tt("Grün ab Marge (%)"),
        margeOrange: tt("Orange ab Marge (%)"),
        qualitaetMin: tt("Qualitäts-Schwelle (%)"),
        verwaltungWert: tt("Verwaltungs-Wert") };
      for (const [feld, wort] of Object.entries(zahlen)) {
        const v = regelForm[feld];
        if (v === "" || v == null || !Number.isFinite(+v))
          throw new Error(`${wort}: ${tt("bitte eine Zahl eintragen")}`);
      }
      if (+regelForm.margeOrange > +regelForm.margeGruen)
        throw new Error(tt("Orange ab Marge muss unter Grün ab Marge liegen."));
      await wirtschaftRegelnRepository.setzen(wirtschaftRegelnAusForm(regelForm), akteur);   // mod-statistik 10 (11.11.2026) : les champs gardent ce qui est TAPÉ (plus de `+valeur` : "" devenait 0 et la garde ci-dessus ne sonnait jamais)
      setRegelForm(null);
      toast && toast(tt("Regeln gespeichert ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };
  /* 04.09.2026, ronde 7 (ronde-6-offen, rang 2) — LE RETOUR AU STANDARD.
     « ✏ Regeln ändern » réécrit les quatre seuils qui décident quelle
     Baustelle est ROUGE — donc laquelle exige une décision (règle 13). Rien
     ne les ramenait au standard de la maison, et l'écran n'affiche nulle part
     les valeurs d'origine : une fois poussé, un seuil ne revenait plus. Motif
     obligatoire, état d'avant et d'après au Verlauf, cloche à la GF et au
     Statistiker — et le droit se demande à la matrice, comme partout. */
  const darfRegeln = darfSchreiben("kosten", drole);
  const regelnZuruecksetzen = async () => {
    const a = await frage({
      titel: tt("Wirtschafts-Regeln auf Standard zurücksetzen?"), gefahr: true,
      text: `${tt("Grün ab Marge")}: ${prozent(regeln.margeGruen)} · ${tt("Orange ab Marge")}: ${prozent(regeln.margeOrange)} · `
        + `${tt("Qualitäts-Schwelle")}: ${regeln.qualitaetMin} %`,
      /* 04.09.2026, audit A2-20 — CE QUI PART, ET QU'AUCUN ÉCRAN NE REMONTRE.
         Les quatre seuils décident quelle Baustelle est ROUGE, donc laquelle
         exige une décision. Le Verlauf les garde, mais ce panneau ne les
         réaffiche jamais : l'écrasement lui-même ne se défait pas d'un
         bouton — il faudrait retaper les anciens chiffres de mémoire. La
         boîte les montre AVANT, et le dit. */
      details: tt("Die vier Schwellen werden mit dem Haus-Standard überschrieben. Das Überschreiben ist endgültig: der alte Stand steht nur noch im Verlauf und müsste von Hand neu eingegeben werden."),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true },
      okLabel: tt("Auf Standard zurücksetzen"),
    });
    if (!a || !a.ok) return;
    try {
      await wirtschaftRegelnRepository.zuruecksetzen({ akteur, grund: a.text });
      setRegelForm(null);
      toast && toast(tt("Regeln auf Standard zurückgesetzt ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };

  /* 04.09.2026, règle 2 de Proprietaire (13 h 30) · audit C-19 — UNE ALERTE QUI
     NOMME UNE BAUSTELLE S'OUVRE SUR ELLE. Les lignes de WIRTSCHAFTS-ALARME
     désignaient un chantier en rouge et laissaient le lecteur le chercher à
     la main dans le tableau juste en dessous ; le geste d'ouverture existait
     déjà à deux blocs de là (la ligne du Pilotage, `setOffenRow`). C'est le
     MÊME geste, recopié — pas une invention. Le nom vient du tableau, jamais
     de l'alerte : `schluessel()` réconcilie les casses, et une alerte
     globale (« gesamt ») ou orpheline reste un texte, sans faux bouton. */
  const alarmZiel = (name) => {
    const n = schluessel(name || "");
    if (!n) return null;
    const r = pilot.rows.find((x) => schluessel(x.baustelle) === n);
    return r ? r.baustelle : null;
  };
  /* 04.09.2026 (16 h 45), Proprietaire : « ▸ Öffnen ne marche pas ». Il MARCHAIT — il ouvrait la ligne du Pilotage
     deux blocs plus bas, hors de l'écran, sans un mot : pour l'œil, rien. Une ouverture qui n'est pas vue n'est
     pas une ouverture. La ligne visée défile au centre, prend le focus et un halo d'une seconde (.tr-fokus). */
  const [springe, setSpringe] = useState(null); const infoAn = controllingInfoAn(), lage = useMemo(() => (!infoAn ? null : wirtschaftLageOderNull({ rows: pilot.rows, heute: sinnHeute(), zeitraum, regeln, doppel, kosten: ctx.st.alleKosten, entscheidungenGelesen: Array.isArray(qE.data), nichtZugeordnet: res.pauschal.nichtZugeordnet, firma: (anschlussRentab(res) || {}).firma, forderungen: geld.forderungen, echterKraftstoff: ctx.st.echterKraftstoff, einsaetze: lohnPforteMarkiert(geld.all, geld), periode: ctx.periode, anker: ctx.anker, lohnBy: geld.lohnBy })), [infoAn, qE.data, pilot.rows, zeitraum, regeln, doppel, ctx.st.alleKosten, ctx.st.echterKraftstoff, res, geld, ctx.periode, ctx.anker]);   // A6 (23.12.) INFO-STANDARD
  const alarmOeffnen = (name) => { const b = alarmZiel(name); if (b) { setOffenRow(b); setSpringe((s) => ({ b, n: (s ? s.n : 0) + 1 })); } };
  useEffect(() => {
    if (!springe || typeof document === "undefined") return;
    const id = requestAnimationFrame(() => {
      const tr = Array.from(document.querySelectorAll("tr[data-baustelle]")).find((x) => x.getAttribute("data-baustelle") === springe.b);
      if (!tr) return;
      if (typeof tr.scrollIntoView === "function") tr.scrollIntoView({ block: "center", behavior: "smooth" });
      tr.classList.add("tr-fokus");
      if (typeof tr.focus === "function") tr.focus({ preventScroll: true });
      setTimeout(() => tr.classList.remove("tr-fokus"), 1600);
    });
    return () => cancelAnimationFrame(id);
  }, [springe]);

  return (
    <div className="kf-lt stk" onPointerDownCapture={alarmGlockenGeste} onKeyDownCapture={alarmGlockenGeste}>
      {/* ---------- §P : les alertes, d'abord ---------- */}
      {lage && <InfoLage lage={lage} drole={drole} goto={ctx.goto} oeffnen={alarmOeffnen} />}{(alarme.length > 0 || doppel.length > 0) &&
        <section className="sec">
          <div className="sec-h"><span className="sec-n">{secIkone("🚨")}</span>
            <span className="sec-t">{tt("WIRTSCHAFTS-ALARME")} · {zeitraum} ({alarme.length + doppel.length}{res.summe && res.summe.ohne ? ` · ${ohneText(res.summe, tt)}` : ""})</span></div>
          <div className="sec-b">
            {alarme.map((a, i, l) => {
              const ziel = alarmZiel(a.baustelle), ln = lnAlarmZiel(l, i, { zeilen: zeilenMitVerwaltung, geld, weeks: ctx.data && ctx.data.weeks, goto: ctx.goto, drole });   // FONCTIONS-1 24.12 : « LN/Rechnung fehlt » führt zur Schicht im LN-Schirm
              /* 14.10.2026, ANC3 — `statistiker-alarme` (2 cit.) : « la lecture et
                 l'ouverture d'une alarme ». `alarmOeffnen` fait défiler la ligne du
                 Pilotage ; la ligne qui le déclenche n'avait pas d'ancre. Elle la
                 porte, avec le chantier à côté — c'est lui qui identifie l'alarme. */
              return (
                <div key={i} className={"drow" + (ziel && !ln ? " klickbar" : "")}
                  data-anker="statistiker-alarme" data-id={a.baustelle}
                  {...(ziel && !ln ? {   /* zwei Ziele : zwei Knöpfe, kein Knopf im Knopf */
                    role: "button", tabIndex: 0,
                    title: `${tt("Öffnen")}: ${ziel}`,
                    onClick: () => alarmOeffnen(a.baustelle),
                    onKeyDown: (ev) => {
                      if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); alarmOeffnen(a.baustelle); }
                    },
                  } : {})}>
                  <span className={"wchip " + (a.prio === "wichtig" ? "red" : "amber")}>
                    {a.baustelle || tt("gesamt")}</span>
                  <span className="grow">{a.text}</span>
                  {ln ? <span className="wl-alarm-tat no-print">{ziel ? <button type="button" className="btn sm" onClick={() => alarmOeffnen(a.baustelle)}>{tt("Öffnen")}</button> : null}<button type="button" className="btn sm" data-anker="statistik.alarm-ln" onClick={() => ctx.goto("ln", ln)}>{tt("Leistungsnachweis öffnen")}</button></span> : ziel && <span className="fns no-print">▸ {tt("Öffnen")}</span>}
                </div>);
            })}
            {doppel.map((d, i) => (
              <div key={"dp" + i} className="drow">
                <span className="wchip red">{tt("doppelt?")}</span>
                <span className="grow">{d.text}</span>
              </div>))}
          </div>
        </section>}

      {/* ---------- §M : le tableau de pilotage ---------- */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("🎛")}</span>
          <span className="sec-t">{tt("BAUSTELLEN-PILOTAGE")} · {zeitraum} — 🔴&nbsp;{zahlOderStrich(pilot.kennzahlen.rot)} · 🟠&nbsp;{zahlOderStrich(pilot.kennzahlen.orange)} · ⚪&nbsp;{zahlOderStrich(pilot.kennzahlen.unvollstaendig)} · 🟢&nbsp;{zahlOderStrich(pilot.kennzahlen.gruen)}{res.summe && res.summe.ohne ? ` · ${ohneText(res.summe, tt)}` : ""}</span>
          <span className="grow" />
          {pilot.kennzahlen.potenzialGesamt > 0 &&
            <span className="wchip green">{tt("Potenzial offen")}: {euro(pilot.kennzahlen.potenzialGesamt)}</span>}
        </div>
        <div className="sec-b">
          <div className="hint">{tt("Rot zuerst, dann Orange, dann unvollständige Daten, dann Grün. Jede Zeile öffnet Ursachen, Entscheidungen und Simulation. Die Prognose bis Projektende kann eine heute noch rentable Baustelle rot färben — besser jetzt als bei Projektende.")}</div>
          {/* 05.09.2026, langue de design §9.2 — NEUF COLONNES D'ARGENT SUR
              390 px. Le tableau reste un vrai `table` dans son cadre (la
              sonde de l'alerte lit toujours `tr[data-baustelle]`, le focus et
              le halo `.tr-fokus` ne bougent pas) ; sous 620 px la feuille le
              replie en cartes — une Baustelle, une carte — et chaque cellule
              porte l'etiquette de sa colonne. */}
          <div className="table-scroll ts-karten" style={{ marginTop: "var(--sp-2)" }}>
            <table className="tbl tbl-karten wis-pilot"><thead><tr>
              <th>{tt("Baustelle")}</th><th className="r">{tt("Erlöse")}</th>
              <th className="r">{tt("Kosten")}</th><th className="r">{tt("Ergebnis mit Plan")}</th>
              <th className="r">{tt("Marge")}</th><th className="r">{tt("Prognose bis Projektende")}</th>
              <th>{tt("Status")}</th><th className="r">{tt("Potenzial")}</th><th>{tt("Entscheidung")}</th>
            </tr></thead><tbody>
              {pilot.rows.map((r, i) => (
                <tr data-anker="statistiker-pilotage" key={r.baustelle} style={{ cursor: "pointer" }} data-baustelle={r.baustelle} tabIndex={-1} ref={i === 0 ? pilotMarke : undefined}
                  className="klickbar"
                  onClick={() => setOffenRow(offenRow === r.baustelle ? null : r.baustelle)}>
                  <td className="b" data-lbl={tt("Baustelle")}>{offenRow === r.baustelle ? "▾ " : "▸ "}{r.baustelle}</td>
                  <td className="r tnum" data-lbl={tt("Erlöse")}>{tuer(r, "erloes", euro(r.erloes))}{r.margeBasis === "rechnung" ? (r.offenDazu > 0 ? <small className="muted" data-anker="wirtschaft-cockpit.offen-dazu"> · {tt("dazu offen aus anderer Zeit")}: {euro(r.offenDazu)}</small> : null) : r.erloesOffen > 0 &&
                    <span className="fns" title={tt("davon offene Forderungen — kein verfügbares Geld")}> +{tuer(r, "zuKassieren", euro(r.erloesOffen))}</span>}</td>
                  <td className="r tnum" data-lbl={tt("Kosten")}>{tuer(r, "kosten", euro(zeileWieRentab(r).kosten))}<Ohne von={r} />{r.verwaltung > 0 ? <small className="muted" data-anker="wirtschaft.cockpit.verwaltung" style={{ display: "block" }}>+ {euro(r.verwaltung)} {tt("Verwaltung")}</small> : null}</td>
                  <td data-lbl={tt("Ergebnis mit Plan")} className={"r tnum " + (zeileWieRentab(r).gewinn < 0 ? "st-rot" : "")}>{tuer(r, "gewinn", euro(zeileWieRentab(r).gewinn))}<Ohne von={r} />{r.verwaltung > 0 ? <small className={"muted" + (r.gewinn < 0 ? " st-rot" : "")} style={{ display: "block" }}>{tt("nach Verwaltung")} {euro(r.gewinn)}</small> : null}</td>
                  <td className="r tnum" data-lbl={tt("Marge")}>{r.marge == null ? prozent(zeileWieRentab(r).marge) : tuer(r, "marge", prozent(zeileWieRentab(r).marge))}{r.zuKassieren > 0 ? <small className="muted"> · {tuer(r, "zuKassieren", euro(r.zuKassieren))} {tt("zu kassieren")}</small> : null}{r.marge != null ? <Ohne von={r} /> : null}</td>
                  <td className="r tnum" data-lbl={tt("Prognose bis Projektende")} title={r.prognose ? tt("geschätzt — Lauf der Kosten + offene Posten") : ""}>
                    {r.prognose ? <>{euro(r.prognose.ergebnis)}<Ohne von={r} />{r.prognoseBasis ? <small className="muted" data-verlauf-ehrlich="basis" style={{ display: "block" }}>{tt(r.prognoseBasis.text)}</small> : null}</> : r.prognoseVerlauf ? <small className="muted" data-verlauf-ehrlich="zu_wenig">{tt(r.prognoseVerlauf.text)}</small> : "—"}</td>{/* M9 (01.12) : puce Status ci-dessous, mausDurch sous ui:fuenf_maengel_1201, commentaire hors de la balise (réserve M3 (2)) (hier : la puce arrêtait tout clic) */}
                  <td data-lbl={tt("Status")}><Hinweis mausDurch={fuenfMaengelAn()} className={"wchip " + (STATUS_CHIP[r.status.stufe] || "slate")}
                    title={r.status.gruende.join(" · ")}>
                    {tt(STATUS_WORT[r.status.stufe])}{r.status.provisorisch ? " · " + tt("vorläufig") : ""}</Hinweis></td>
                  <td className="r tnum" data-lbl={tt("Potenzial")}>{r.potenzial > 0 ? euro(r.potenzial) : "—"}</td>
                  <td data-lbl={tt("Entscheidung")}>{r.entscheidungenOffen
                    ? <span className="wchip blue">{r.entscheidungenOffen} {tt("offen")}</span>
                    : r.status.stufe === "rot" ? <span className="wchip red">{tt("fehlt")}</span> : "—"}</td>
                </tr>))}
            </tbody></table>
          </div>
            {/* E1 (24.12.2026) : der Anschluss an die Rentabilität, unter der Tabelle, außerhalb ihres Rollrahmens (am Telefon schnitt der Rahmen die letzte Zeile ab). */}
            {(() => { const a = anschlussRentab(res, pilot.rows); if (!a) return null; return (
              <p className="hint" role="note" data-anker="wirtschaft.cockpit.anschluss" style={{ margin: "var(--sp-2) 0 0" }}>
                {tt("Baustellen zusammen")}: {tt("Kosten")} <b className="tnum"><ZahlTuer an={zahlOeffnetAn()} tat={() => zahlZeigen(SUMME, "kosten")}>{euro(a.baustellen.kosten)}</ZahlTuer></b>, {tt("Ergebnis mit Plan")} <b className="tnum"><ZahlTuer an={zahlOeffnetAn()} tat={() => zahlZeigen(SUMME, "gewinn")}>{euro(a.baustellen.gewinn)}</ZahlTuer></b>.
                {a.firma.betrag > 0 ? <>{" "}{tt("Dazu ohne Baustelle")}: <b className="tnum"><ZahlTuer an={zahlOeffnetAn()} tat={() => zahlZeigen(SUMME, "kosten")}>{euro(a.firma.betrag)}</ZahlTuer></b>. {tt("Summe wie in der Rentabilität")}: {tt("Kosten")} <b className="tnum"><ZahlTuer an={zahlOeffnetAn()} tat={() => zahlZeigen(SUMME, "kosten")}>{euro(a.firma.kosten)}</ZahlTuer></b>, {tt("Ergebnis mit Plan")} <b className="tnum"><ZahlTuer an={zahlOeffnetAn()} tat={() => zahlZeigen(SUMME, "gewinn")}>{euro(a.firma.gewinn)}</ZahlTuer></b>.</> : <>{" "}{tt("Das ist die Summe der Rentabilität.")}</>}
                {a.verwaltung > 0 ? <>{" "}{tt("Verwaltungspauschale, nur hier gerechnet")}: <b className="tnum">{euro(a.verwaltung)}</b>.</> : null}
                {lohnAblageHinweis(rentab, berlinZeit) ? <span data-anker="wirtschaft.cockpit.lohn-ablage" style={{ display: "block" }}>ℹ {lohnAblageHinweis(rentab, berlinZeit)}</span> : null}
              </p>); })()}
          {!pilot.rows.length && <div className="empty" style={{ marginTop: "var(--sp-2)" }}>
            <span className="empty-ic" aria-hidden="true">🎛</span>
            {tt(leerSatz("Keine Baustelle im Zeitraum."))}</div>}
        </div>
      </section>

      {offenRow && (() => {
        const r = pilot.rows.find((x) => x.baustelle === offenRow);
        if (!r) return null;
        return <BaustellenDetail key={r.baustelle} row={r} alle={pilot.rows}
          entscheidungen={entscheidungen} regeln={regeln} toast={toast} akteur={akteur} drole={drole}
          schreibRechte={schreibRechte} lesung={{ isError: qE.isError, data: qE.data }}
          forderungen={geld.forderungen} periode={ctx.periode} anker={ctx.anker}
          unbestaetigt={unbestBy[schluessel(r.baustelle)] || 0}
          stunden={stundenBy[schluessel(r.baustelle)] || 0} />;
      })()}

      {/* ---------- §H/§B.9 : les Regeln ---------- */}
      <SecFalte
        kopf={<><span className="sec-n">{secIkone("⚙")}</span>
          <span className="sec-t">{tt("WIRTSCHAFTS-REGELN")}</span></>}>
        <div className="sec-b">
          {!regelForm
            ? <div className="uk-fakten" style={{ marginTop: "var(--sp-2)" }}>
                <span>🟢 {tt("Grün ab Marge")}: <b>{prozent(regeln.margeGruen)}</b></span>
                <span>🟠 {tt("Orange ab Marge")}: <b>{prozent(regeln.margeOrange)}</b></span>
                <span>📊 {tt("Qualitäts-Schwelle")}: <b>{regeln.qualitaetMin + " %"}</b></span>
                <span>🗂 {tt("Verwaltungskosten")}: <b>{regeln.verwaltungMethode === "keine" ? (zahlenUngewiss() ? "–" : tt("keine"))
                  : regeln.verwaltungMethode === "prozent_erloes" ? regeln.verwaltungWert + " % " + tt("vom Erlös")
                    : regeln.verwaltungMethode === "je_schicht" ? euro(regeln.verwaltungWert) + " " + tt("je Schicht")
                      : euro(regeln.verwaltungWert) + " " + tt("im Monat")}</b></span>
                {darfRegeln && <button className="btn-ghost sm no-print" data-anker="statistiker-wirtschaftsregeln-aendern" onClick={() => setRegelForm({ ...regeln })}>✏ {tt("Regeln ändern")}</button>}
                {darfRegeln && <button className="btn-ghost sm no-print" data-anker="statistiker-wirtschaftsregeln-reset" onClick={regelnZuruecksetzen}>↺ {tt("Auf Standard zurücksetzen")}</button>}
                {!darfRegeln && <span className="fns">{tt("Nur Geschäftsführung, Administrator und Statistiker ordnen Kosten zu.")}</span>}
              </div>
            : <div className="fgrid no-print" style={{ marginTop: "var(--sp-2)" }}>
                <label>{tt("Grün ab Marge (%)")}
                  <ZahlFeld className="inp" value={regelForm.margeGruen}
                    onChange={(e) => setRegelForm({ ...regelForm, margeGruen: e.target.value })} /></label>
                <label>{tt("Orange ab Marge (%)")}
                  <ZahlFeld className="inp" value={regelForm.margeOrange}
                    onChange={(e) => setRegelForm({ ...regelForm, margeOrange: e.target.value })} /></label>
                <label>{tt("Qualitäts-Schwelle (%)")}
                  <input className="inp" type="number" min="0" max="100" value={regelForm.qualitaetMin}
                    onChange={(e) => setRegelForm({ ...regelForm, qualitaetMin: e.target.value })} /></label>
                <label>{tt("Verwaltungs-Methode")}
                  <JosanWahl className="inp" value={regelForm.verwaltungMethode}
                    onChange={(e) => setRegelForm({ ...regelForm, verwaltungMethode: e.target.value })}>
                    <option value="keine">{tt("keine")}</option>
                    <option value="prozent_erloes">{tt("% vom Erlös")}</option>
                    <option value="je_schicht">{tt("Betrag je Schicht")}</option>
                    <option value="je_monat">{tt("Betrag im Monat, auf alle Baustellen verteilt")}</option>
                  </JosanWahl></label>
                <label>{tt("Verwaltungs-Wert")}
                  <ZahlFeld className="inp" min="0" value={regelForm.verwaltungWert}
                    onChange={(e) => setRegelForm({ ...regelForm, verwaltungWert: e.target.value })} /></label>
                <div className="fakt">
                  <button className="btn-ghost sm" onClick={() => setRegelForm(null)}>{tt("Abbrechen")}</button>
                  <button className="btn-prim uk-btn" onClick={regelnSpeichern}>{tt("Speichern")}</button>
                </div>
              </div>}
        </div>
      </SecFalte>
    </div>
  );
}

// ============================================================
//  Le détail d'UNE Baustelle : §I Ursachen · §J/§K Entscheidungen ·
//  §L Simulation. Tout part de la ligne déjà calculée — règle 19.
// ============================================================
// §14.2 — `drole` descend jusqu ici : le droit de faire avancer une
// decision se lit dans la matrice, il ne se devine pas du libelle d acteur.
const POSTEN_SPALTE = Object.freeze({ pauschal: "pauschalUmlage", sonstige: "sonstigeRest" }), tuer = (r, s, inhalt) => <ZahlTuer an={zahlOeffnetAn()} tat={(e) => { e.stopPropagation(); zahlZeigen(r.baustelle, s); }}>{inhalt}</ZahlTuer>;   // Z2 25.12. : öffnet dieselbe Zahl in der Rentabilität darunter
function BaustellenDetail({ row, alle, entscheidungen, regeln, toast, akteur, drole,
  unbestaetigt = 0, stunden = 0, schreibRechte = null, forderungen = null, periode = null, anker = null, lesung = null }) {   // mod-statistik 9b : `lesung` — l'état de la lecture des décisions
  // §F (E1, update 9) — `row.erloes` est l'ENCAISSÉ : les Zahlungseingänge que
  // le Geld-Motor a rattachés à la Baustelle. Il se lisait « fakturiert », et
  // « offene Forderungen » lisait un champ que personne ne remplissait. Les
  // trois niveaux viennent d'une seule fonction ; sans registre lu, on l'écrit.
  const forderungenGelesen = Array.isArray(forderungen);
  // 27.10.2026 R3.3 E2 (6) : « fakturiert » de la période ; les Forderungen ouvertes à part (toutes, au jour).
  const stufen = erloesStufenJeBaustelle({ zeile: eingangsZeile(row), forderungen: forderungenGelesen ? forderungen : [], periode, anker });
  const betragWort = (s, gelesen = true) => (!gelesen ? tt("nicht gemessen") : (s.fest ? euro(s.wert) : tt("unbekannt")));
  const [neuForm, setNeuForm] = useState(null);
  const [massnahmen, setMassnahmen] = useState([]);
  const [simForm, setSimForm] = useState({ label: "", betrag: "", art: "kosten" });

  // §I — les causes : l'écart aux médianes des Baustellen comparables.
  const ursachen = useMemo(() => {
    const d = defizitAnalyse(row, alle);
    return ursachenAusVergleich({ posten: (d && d.posten) || [],
      erloesOffen: row.erloesOffen || 0,
      erloesGruende: row.erloesOffen > 0 ? [tt("offene Forderungen")] : [] });
  }, [row, alle]);

  const meine = entscheidungen.filter((e) =>
    clean(e.baustelle).toLowerCase() === clean(row.baustelle).toLowerCase());

  // §G — les indicateurs par unité : la Baustelle en chiffres tenables.
  const direkteKosten = R2(row.kosten - (row.pauschalUmlage || 0) - (row.verwaltung || 0));
  const kennzahlen = [
    { mitKosten: true, l: tt("Deckungsbeitrag"), w: euro(R2(row.erloes - direkteKosten)) },
    { mitKosten: true, l: tt("Kosten je Schicht"), s: "kosten", w: row.anzahl > 0 ? euro(R2(row.kosten / row.anzahl)) : "—" },
    { mitKosten: true, l: tt("Kosten je Einsatztag"), s: "kosten", w: row.tage > 0 ? euro(R2(row.kosten / row.tage)) : "—" },
    { l: tt("Erlös je Schicht"), s: "erloes", w: row.anzahl > 0 ? euro(R2(row.erloes / row.anzahl)) : "—" },
    { mitKosten: true, l: tt("Kosten je Mitarbeiterstunde"), s: "kosten", w: stunden > 0 ? euro(R2(row.kosten / stunden)) : "—" },
    { l: tt("Erlös je Mitarbeiterstunde"), s: "erloes", w: stunden > 0 ? euro(R2(row.erloes / stunden)) : "—" },
  ];
  // §N — la structure des coûts : Ist par poste, médiane comparable en Soll.
  const struktur = useMemo(() => {
    const d = defizitAnalyse(row, alle);
    return ((d && d.posten) || []).filter((p) => p.wert > 0 || p.median > 0 || fehltSpalte(row, p.key));
  }, [row, alle]);

  // §L — la simulation, jamais le réel.
  const sim = useMemo(() => massnahmen.length
    ? simulation({ erloes: row.erloes, kosten: row.kosten, massnahmen,
      datenQualitaet: row.qualitaet && row.qualitaet.prozent, regeln })
    : null, [row, massnahmen, regeln]);

  // §14.2 — le droit de bouger une décision vient de la matrice, jamais d'une
  // liste recopiée dans un JSX (roles.js:756, domaine « entscheidung »).
  const darfEntscheiden = darfSchreiben("entscheidung", drole, schreibRechte);
  // 23.09.2026 : proposer et corriger SA proposition ont leur domaine
  // (roles.js, « entscheidung_vorschlag ») ; trancher reste « entscheidung ».
  const darfVorschlagen = darfSchreiben("entscheidung_vorschlag", drole, schreibRechte);
  const vorschlagen = async () => {
    try {
      await entscheidungRepository.vorschlagen({ ...neuForm, baustelle: row.baustelle }, akteur);
      setNeuForm(null);
      toast && toast(tt("Entscheidung vorgeschlagen ✓ — der Verantwortliche ist informiert"));
    } catch (e) { toast && toast(e.message, "err"); }
  };
  const statusWechsel = async (e, status, rueckweg = false) => {
    try {
      let notiz = null;
      if (status === "Abgelehnt" || rueckweg) {
        /* 04.09.2026, audit A2-21 + décision de session (§F) — UNE DÉCISION
           QUI SE TRANCHE D'UN CLIC DEMANDE « BIST DU SICHER ? ». La boîte ne
           demandait qu'un motif, sans jamais nommer CE QU'ON refuse ni ce que
           ça coûte : refuser une mesure, c'est refuser son potentiel. Elle
           nomme donc la Maßnahme, la Baustelle et le potentiel mensuel.
           Pas de mot d'irréversibilité : « ↩ Ablehnung aufheben » existe
           deux boutons plus loin, et la doctrine du 04.09 réserve la phrase
           à ce qui ne se répare pas — la promettre ici serait un mensonge. */
        const potenzial = (+e.potenzialKosten || 0) + (+e.potenzialErloes || 0);
        const a = await frage({
          titel: rueckweg ? tt("Ablehnung wirklich aufheben?") : tt("Entscheidung wirklich ablehnen?"),
          gefahr: true,
          text: `${e.massnahme || e.problem || tt("Entscheidung")} · ${e.baustelle || tt("gesamt")}`
            + (potenzial > 0 ? ` · ${tt("Potenzial")} ${euro(potenzial)}/${tt("Monat")}` : ""),
          details: rueckweg
            ? tt("Die Ablehnung wird aufgehoben — der alte Stand bleibt im Verlauf.")
            : tt("Das Potenzial dieser Maßnahme zählt danach nicht mehr. Die Ablehnung lässt sich später mit „Ablehnung aufheben“ wieder zurücknehmen."),
          eingabe: { label: rueckweg ? tt("Grund der Aufhebung (Pflicht)") : tt("Grund der Ablehnung (Pflicht)"), pflicht: true },
          okLabel: rueckweg ? tt("Ablehnung aufheben") : tt("Ablehnen") });
        if (!a || !a.ok) return;
        notiz = a.text;
      }
      const { auswirkungen } = await entscheidungUmsetzen({ id: e.id, status, akteur, notiz, drole });
      const z = auswirkungen.find((a) => a.was === "zyklus");
      toast && toast(tt("Status gesetzt ✓") + (z ? " · " + tt(z.text) : ""));
    } catch (err) { toast && toast(err.message, "err"); }
  };
  // ============================================================
  //  BUGS-947 · S190-2 / S190-3 / S190-4 — LE POINT DÉCIMAL ÉTAIT MANGÉ.
  //
  //  `replace(/\./g, "")` retirait TOUS les points, sans regarder ce qui
  //  suit : « 1.5 » devenait 15, « 1500.50 » devenait 150050. Et ce chiffre-là
  //  n'est pas affiché, il est ENREGISTRÉ comme la Wirkung mesurée d'une
  //  décision — un facteur 10 ou 100 sur un résultat d'économie, sans un mot.
  //
  //  Le clavier de la maison écrit « 1.150,50 », mais un clavier numérique de
  //  téléphone, un copier-coller d'un tableur en locale anglaise ou une main
  //  pressée écrivent « 1500.50 ». La règle qui distingue les deux est celle
  //  que `zahlAusDe` (statistik/wirtschaft.js) applique : la VIRGULE décide — si
  //  elle est là, les points sont des milliers ; sinon, des points en groupes
  //  de trois sont des milliers et tout autre point est une décimale.
  //
  //  `zahlAusDe` rend `null` sur ce qui n'est pas un nombre : un zéro inventé
  //  serait enregistré comme une mesure, et une absence n'est pas un zéro.
  // ============================================================
  // (Lot 11b : `zahlAus` vit désormais dans `wirkungGeste`, bas du fichier.)
  /** 04.09.2026 (audit §6.6, « Wirkung mesurée — le chiffre ») — UNE MESURE
   *  FAUSSE SE RECTIFIE. La porte `wirkungErfassen` est ré-appelable depuis le
   *  premier jour (elle ne teste jamais le statut) ; c'est CET écran qui
   *  fermait la porte : `📏 Wirkung erfassen` n'était rendu que pour « In
   *  Umsetzung | Umgesetzt », donc il disparaissait au moment même où la
   *  mesure était posée. 15 000 € frappés pour 1 500 € restaient. Aucune
   *  doctrine ne dit qu'une mesure fausse ne se rectifie pas — celle qui est
   *  écrite (`entscheidungen.js:94-97`) dit que la Wirkung est MESURÉE et non
   *  posée par un clic de statut : rectifier une mesure, c'est mesurer.
   *  Le 4ᵉ argument `notiz` existait et n'était jamais renseigné : la
   *  correction, elle, l'exige. */
  /* 04.09.2026, ronde 7 (ronde-6-offen, rang 4) — LA FAUTE DE FRAPPE D'UNE
     PROPOSITION. La doctrine citée (`entscheidungen.js:5-6`, « une proposition
     ne disparaît JAMAIS après validation ») est intouchable et n'est PAS
     touchée : rien n'est supprimé, aucun statut ne recule, le `verlauf` ne
     perd pas une ligne — il en gagne une. Elle ne dit simplement rien d'un
     `massnahme` mal frappé, qui se traînait jusqu'au résultat mesuré parce
     que la seule sortie était de refuser la proposition pour en reproposer
     une — ce qui casse justement la SUITE que la doctrine protège.
     La porte borne le geste à `Vorgeschlagen` : dès qu'un humain a regardé
     (« In Prüfung »), le texte sur lequel il s'est prononcé ne bouge plus. */
  const [korrForm, setKorrForm] = useState(null);
  const korrigieren = async () => {
    const a = await frage({ titel: tt("Grund der Korrektur? (Pflicht)"),
      text: tt("Der Vorschlag wird berichtigt. Der alte Wortlaut bleibt im Verlauf."),
      eingabe: { label: tt("Grund"), pflicht: true }, okLabel: tt("Korrigieren") });
    if (!a || !a.ok) return;
    try {
      await entscheidungRepository.korrigieren({ id: korrForm.id,
        felder: { problem: korrForm.problem, massnahme: korrForm.massnahme,
          verantwortlich: korrForm.verantwortlich, frist: korrForm.frist },
        grund: a.text, akteur });
      setKorrForm(null);
      toast && toast(tt("Vorschlag korrigiert ✓"));
    } catch (err) { toast && toast(err.message, "err"); }
  };

  // Lot 11b (05.11.2026) : le geste vit dans `wirkungGeste` (bas du fichier), pour que le banc le JOUE — même questions, même porte.
  const wirkungRufe = useRef({});   // les clefs d'envoi EN COURS, par décision et par geste
  const wirkung = (e, korrektur = false) => wirkungGeste({ e, korrektur, rufe: wirkungRufe.current, akteur, toast });

  return (
    <>
      {/* ---------- §N : Kostenstruktur + §F : Erlösstruktur ---------- */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("🧮")}</span>
          <span className="sec-t">{tt("KOSTENSTRUKTUR & ERLÖSE")} — {row.baustelle}</span></div>
        <div className="sec-b">
          <div className="uk-fakten">
            {kennzahlen.map((k) => <span key={k.l}>{k.l}: <b>{k.s && k.w !== "—" ? tuer(row, k.s, k.w) : k.w}</b>{k.mitKosten && row.ohne ? <small className="muted"> ({ohneText(row, tt)})</small> : null}</span>)}
          </div>
          {struktur.length > 0 &&
            <div className="table-scroll ts-karten" style={{ marginTop: "var(--sp-2)" }}>
              {/* 04.09.2026, ronde RESPONSIVE — quatre colonnes d'argent en
                  cartes sous 620 px (`karten` + `data-l`), le tableau reste un
                  vrai `<table>` dans son cadre a defilement. Le rouge de
                  l'ecart vient de `.st-rot` (jeton du theme), plus de
                  « #A2332F » ecrit dans le JSX. */}
              <table className="tbl tbl-karten"><thead><tr>
                <th>{tt("Kostenart")}</th><th className="r">{tt("Ist")}</th>
                <th className="r">{tt("Vergleich (Median)")}</th><th className="r">{tt("Abweichung")}</th>
              </tr></thead><tbody>
                {struktur.map((p) => (
                  <tr key={p.key}>
                    <td className="b" data-lbl={tt("Kostenart")}>{p.label}
                      {p.key === "lohn" && unbestaetigt > 0 &&
                        <span className="fns" title={tt("Schichten nicht bestätigt — Lohn vorläufig")}> · {tt("vorläufig")}</span>}
                    </td>
                    <td className="r tnum" data-lbl={tt("Ist")}><SpalteOderLuecke von={row} spalte={p.key}>{p.wert ? tuer(row, POSTEN_SPALTE[p.key] || p.key, euro(p.wert)) : euro(p.wert)}</SpalteOderLuecke></td>
                    <td className="r tnum" data-lbl={tt("Vergleich (Median)")}>{p.median > 0 ? euro(p.median) : "—"}</td>
                    <td data-lbl={tt("Abweichung")} className={"r tnum " + (p.ueberMedian > 0 ? "st-rot" : "")}>
                      {p.median > 0 && !fehltSpalte(row, p.key) ? (p.ueberMedian > 0 ? "+" : "") + euro(p.ueberMedian) : "—"}</td>
                  </tr>))}
                {(row.verwaltung || 0) > 0 &&
                  <tr><td className="b" data-lbl={tt("Kostenart")}>{tt("Verwaltung (Pauschale)")}</td>
                    <td className="r tnum" data-lbl={tt("Ist")}>{euro(row.verwaltung)}</td>
                    <td className="r" data-lbl={tt("Vergleich (Median)")}>—</td>
                    <td className="r" data-lbl={tt("Abweichung")}>—</td></tr>}
              </tbody></table>
            </div>}
          {/* §F : les niveaux d'Erlös — le payé n'est jamais confondu avec le facturé ni avec l'ouvert (E1). */}
          <div className="uk-fakten" style={{ marginTop: "var(--sp-2)" }} data-anker="wirtschaft-cockpit.erloes-stufen">
            <span>✅ {tt("Erlöse eingegangen")}: <b>{row.eingegangen ? tuer(row, "eingegangen", betragWort(stufen.eingegangen)) : betragWort(stufen.eingegangen)}</b></span>
            <span>⏳ {tt("offene Forderungen (alle, Stichtag)")}: <b>{betragWort(stufen.forderung, forderungenGelesen)}</b></span>
            <span>💰 {tt("Erlöse fakturiert (in der Periode)")}: <b>{betragWort(stufen.fakturiert, forderungenGelesen)}</b></span>
            {row.prognose && <span>🔮 {tt("Prognose bis Projektende")}: <b>{euro(row.prognose.ergebnis)}</b>{row.ohne ? ` (${ohneText(row, tt)})` : ""} <span className="fns">({tt("geschätzt")}{row.prognoseBasis ? `, ${tt(row.prognoseBasis.text)}` : ""})</span></span>}{!row.prognose && row.prognoseVerlauf ? <span data-verlauf-ehrlich="zu_wenig">🔮 {tt("Prognose bis Projektende")}: {tt(row.prognoseVerlauf.text)}</span> : null}{/* Z1 V394 (13.12) : clé zwilling:verlauf_ehrlich_1213 (AUS : rien) */}
          </div>
        </div>
      </section>

      {/* ---------- §I : Ursachen ---------- */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("🔍")}</span>
          <span className="sec-t">{tt("URSACHEN")} — {row.baustelle}</span>
          <span className="grow" />
          <span className="wchip slate" title={(row.qualitaet.fehlend || []).join(" · ") || tt("nichts fehlt")}>
            {tt("Datenqualität")}: {row.qualitaet.prozent} %</span>
        </div>
        <div className="sec-b">
          {ursachen.map((u, i) => (
            <div key={i} className="drow">
              <span className={"wchip " + (u.rang === "hauptursache" ? "red" : "amber")}>
                {u.rang === "hauptursache" ? tt("Hauptursache") : tt("Nebenursache")}</span>
              <span className="grow">{u.text}
                {u.art === "strukturell" && <span className="fns"> · {tt("strukturell")}</span>}
                {u.unsicher && <span className="fns"> · {tt("Daten unsicher")}</span>}</span>
            </div>))}
          {!ursachen.length && <div className="empty">
            <span className="empty-ic" aria-hidden="true">🔍</span>
            {tt("Keine Auffälligkeit gegen vergleichbare Baustellen.")}</div>}
        </div>
      </section>

      {/* ---------- §J/§K : Entscheidungscenter ---------- */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("✅")}</span>
          <span className="sec-t">{tt("ENTSCHEIDUNGSCENTER")} ({meine.length})</span>
          <span className="grow" />
          {/* 23.09.2026 : le bouton suit le domaine « entscheidung_vorschlag »,
              le meme que la porte (`je: { vorschlagen }` dans entscheidungen.js). */}
          {darfVorschlagen && <button className="btn-ghost sm no-print" data-anker="statistiker-entscheidung-vorschlagen" onClick={() => setNeuForm({ problem: "", massnahme: "",
            verantwortlich: "", bereich: "lohn", kostenAktuell: "", potenzialKosten: "",
            potenzialErloes: "", frist: "", vertrauen: "mittel" })}>
            + {tt("Entscheidung vorschlagen")}</button>}
        </div>
        <div className="sec-b">
          {meine.map((e) => (
            <div key={e.id} className="uk-karte" data-anker={"entscheidung." + e.id}>
              <div className="uk-kopf">
                <b className="uk-name">{e.massnahme}</b>
                <span className={"wchip " + (e.status === "Wirkung bestätigt" ? "green"
                  : e.status === "Ohne Wirkung" || e.status === "Abgelehnt" ? "red" : "blue")}>{tt(e.status)}</span>
                {(+e.potenzialKosten > 0 || +e.potenzialErloes > 0) &&
                  <span className="wchip green">{tt("Potenzial")}: {euro((+e.potenzialKosten || 0) + (+e.potenzialErloes || 0))}</span>}
                {e.erreicht != null && <span className="wchip slate">{tt("erreicht")}: {euro(e.erreicht)}</span>}
              </div>
              <div className="uk-fakten">
                <span>❗ {e.problem}</span>
                <span>👤 {e.verantwortlich}</span>
                {e.frist && <span>📅 {anzeigeTag(e.frist)}</span>}
                <span>🧩 {tt(wortAus(BEREICH_WORT, e.bereich))}</span>
                {+e.kostenAktuell > 0 && <span>💸 {tt("kostet aktuell")}: {euro(+e.kostenAktuell)}</span>}
                {e.vertrauen && <span>🎯 {tt("Vertrauen")}: {tt(e.vertrauen)}</span>}
              </div>
              {/* §K/§M Verlauf : le chemin de la décision, pas seulement son état. */}
              {(e.verlauf || []).length > 1 &&
                <div className="uk-fakten" style={{ marginTop: 4 }}>
                  {(e.verlauf || []).map((v, vi) => (
                    <span key={vi} className="fns">{vi > 0 ? "→ " : ""}{tt(v.status)}
                      {" "}{c3oxPaieTag(v.ts)}{v.von ? " · " + v.von : ""}</span>))}{/* M9 c3ox-paie (30.11) : le JOUR DE BERLIN de l'étape (`ts`, un instant : entscheidungen.js l.103, 163) (hier : le jour UTC, la veille entre 00:00 et 01:00/02:00) */}
                </div>}
              {/* 04.09.2026 — LA SORTIE DES TROIS ÉTATS TERMINAUX.
                  `folge` est strictement croissant et cette barre se vidait dès
                  « Abgelehnt | Wirkung bestätigt | Ohne Wirkung » : la carte se
                  figeait pour toujours, alors que la PORTE
                  (`entscheidungen.js:100-106`) n'a jamais testé le statut
                  courant — seule l'interface fermait. Deux boutons rouvrent,
                  chacun avec son motif obligatoire, et ils ne s'affichent que
                  pour le profil qui a le droit (`darfSchreiben("entscheidung")`
                  — le Statistiker VOYAIT ces boutons sans en avoir le droit). */}
              {/* 23.09.2026 : le bloc s ouvre a qui peut TRANCHER ou CORRIGER sa
                  proposition ; chaque bouton garde son propre droit. */}
              {(darfEntscheiden || darfVorschlagen) && <div className="uk-akt no-print">
                {darfEntscheiden && <>
                {["In Prüfung", "Entschieden", "In Umsetzung", "Umgesetzt"].includes(nextStatus(e.status)) &&
                  <button className="btn-ghost sm" data-anker="entscheidung.status-weiter" data-id={e.id} data-wert={nextStatus(e.status)} onClick={() => statusWechsel(e, nextStatus(e.status))}>
                    → {tt(nextStatus(e.status))}</button>}
                {!["Abgelehnt", "Wirkung bestätigt", "Ohne Wirkung"].includes(e.status) && <>
                  {["In Umsetzung", "Umgesetzt"].includes(e.status) &&
                    <button className="btn-ghost sm" data-anker="entscheidung.wirkung" data-id={e.id} onClick={() => wirkung(e)}>📏 {tt("Wirkung erfassen")}</button>}
                  <button className="btn-ghost sm" data-anker="entscheidung.ablehnen" data-id={e.id} data-wert="Abgelehnt" onClick={() => statusWechsel(e, "Abgelehnt")}>✗ {tt("Ablehnen (mit Grund)")}</button>
                </>}
                {e.status === "Abgelehnt" &&
                  <button className="btn-ghost sm" data-anker="entscheidung.ablehnung-aufheben" data-id={e.id} data-wert="In Prüfung" onClick={() => statusWechsel(e, "In Prüfung", true)}>
                    ↩ {tt("Ablehnung aufheben (mit Grund)")}</button>}
                {["Wirkung bestätigt", "Ohne Wirkung"].includes(e.status) &&
                  <button className="btn-ghost sm" data-anker="entscheidung.wirkung-korrigieren" data-id={e.id} onClick={() => wirkung(e, true)}>
                    ✏ {tt("Messung korrigieren")}</button>}
                </>}
                {darfVorschlagen && e.status === "Vorgeschlagen" &&
                  <button data-anker="statistiker-entscheidung-korrigieren" className="btn-ghost sm" onClick={() => setKorrForm({ id: e.id,
                    problem: e.problem, massnahme: e.massnahme,
                    verantwortlich: e.verantwortlich, frist: e.frist || "" })}>
                    ✏ {tt("Vorschlag korrigieren")}</button>}
              </div>}
              {korrForm && korrForm.id === e.id &&
                <div className="fgrid no-print" style={{ marginTop: "var(--sp-2)" }}>
                  <label className="f2">{tt("Problem")}
                    <input className="inp" value={korrForm.problem}
                      onChange={(ev) => setKorrForm({ ...korrForm, problem: ev.target.value })} /></label>
                  <label className="f2">{tt("Entscheidung / Maßnahme")}
                    <input className="inp" value={korrForm.massnahme}
                      onChange={(ev) => setKorrForm({ ...korrForm, massnahme: ev.target.value })} /></label>
                  <label>{tt("Verantwortlich (Pflicht)")}
                    <input className="inp" value={korrForm.verantwortlich}
                      onChange={(ev) => setKorrForm({ ...korrForm, verantwortlich: ev.target.value })} /></label>
                  <label>{tt(entscheidungFristPflichtAn() ? "Frist (Pflicht)" : "Frist")}
                    <DatumFeld className="inp" value={korrForm.frist || ""}
                      onChange={(ev) => setKorrForm({ ...korrForm, frist: ev.target.value })} /></label>
                  <div className="fakt">
                    <button className="btn-ghost sm" onClick={() => setKorrForm(null)}>{tt("Abbrechen")}</button>
                    <button className="btn-prim uk-btn" onClick={korrigieren}>{tt("Korrigieren")}</button>
                  </div>
                </div>}
              {!darfEntscheiden &&
                <div className="hint">{tt("Nur Geschäftsführung, Administrator und Teamleiter bewegen eine Entscheidung.")}</div>}
            </div>))}
          {!meine.length && <div className="empty">
            <span className="empty-ic" aria-hidden="true">{lesung && lesung.data === undefined ? "…" : "✅"}</span>
            {lesung && lesung.data === undefined ? tt(entscheidungenLeerWort(lesung)) : tt("Noch keine Entscheidung. Steht eine Baustelle auf Rot, ist eine Entscheidung Pflicht.")}</div>}

          {neuForm &&
            <div className="fgrid no-print" style={{ marginTop: "var(--sp-2)" }}>
              <label className="f2">{tt("Problem")}
                <input className="inp" value={neuForm.problem} onChange={(e) => setNeuForm({ ...neuForm, problem: e.target.value })} /></label>
              <label className="f2">{tt("Entscheidung / Maßnahme")}
                <input className="inp" value={neuForm.massnahme} onChange={(e) => setNeuForm({ ...neuForm, massnahme: e.target.value })} /></label>
              <label>{tt("Verantwortlich (Pflicht)")}
                <input className="inp" value={neuForm.verantwortlich} onChange={(e) => setNeuForm({ ...neuForm, verantwortlich: e.target.value })} /></label>
              <label>{tt("Bereich")}
                <JosanWahl className="inp" value={neuForm.bereich} onChange={(e) => setNeuForm({ ...neuForm, bereich: e.target.value })}>
                  {["lohn", "kraftstoff", "fuhrpark", "unterkunft", "material", "erloes", "sonstiges"].map((b) =>
                    <option key={b} value={b}>{tt(wortAus(BEREICH_WORT, b))}</option>)}
                </JosanWahl></label>
              <label>{tt("Ersparnis-Potenzial €/Monat")}
                <ZahlFeld className="inp" geld value={neuForm.potenzialKosten}
                  onChange={(e) => setNeuForm({ ...neuForm, potenzialKosten: e.target.value })} /></label>
              <label>{tt("Mehrerlös-Potenzial €")}
                <ZahlFeld className="inp" geld value={neuForm.potenzialErloes}
                  onChange={(e) => setNeuForm({ ...neuForm, potenzialErloes: e.target.value })} /></label>
              <label>{tt("Aktuelle Kosten des Problems €")}
                <ZahlFeld className="inp" geld value={neuForm.kostenAktuell}
                  onChange={(e) => setNeuForm({ ...neuForm, kostenAktuell: e.target.value })} /></label>
              <label>{tt("Vertrauen")}
                <JosanWahl className="inp" value={neuForm.vertrauen}
                  onChange={(e) => setNeuForm({ ...neuForm, vertrauen: e.target.value })}>
                  <option value="hoch">{tt("hoch")}</option>
                  <option value="mittel">{tt("mittel")}</option>
                  <option value="niedrig">{tt("niedrig")}</option>
                </JosanWahl></label>
              <label>{tt(entscheidungFristPflichtAn() ? "Frist (Pflicht)" : "Frist")}
                <DatumFeld className="inp" value={neuForm.frist}
                  onChange={(e) => setNeuForm({ ...neuForm, frist: e.target.value })} /></label>
              <div className="fakt">
                <button className="btn-ghost sm" onClick={() => setNeuForm(null)}>{tt("Abbrechen")}</button>
                <button className="btn-prim uk-btn" onClick={vorschlagen}>{tt("Vorschlagen")}</button>
              </div>
            </div>}
        </div>
      </section>

      {/* ---------- §L : Simulation ---------- */}
      {/* 14.10.2026, ANC3 — `statistiker-simulation` (3 cit.) : la Simulation du
          Wirtschafts-Cockpit (§L, « ändert nie die echten Zahlen »). Rien n'y
          était ancré. */}
      <section className="sec" data-anker="statistiker-simulation">
        <div className="sec-h"><span className="sec-n">{secIkone("🧪")}</span>
          <span className="sec-t">{tt("SIMULATION")} — {tt("ändert NIE die echten Daten")}</span></div>
        <div className="sec-b">
          <div className="uk-akt no-print" style={{ flexWrap: "wrap" }}>
            {/* 04.09.2026, audit des champs (R8 + faute e) — DEUX LARGEURS EN
                PIXELS ET AUCUNE ÉTIQUETTE. Le placeholder faisait office de
                titre : dès la première frappe, plus personne ne savait ce que
                le champ portait. Étiquette nommée (`.lbl`) et largeurs de la
                maison en `ch`, qui suivent la traduction au lieu de la
                rogner. */}
            <label className="lbl">{tt("Maßnahme")}
              <input className="inp w-kurz" placeholder={tt("Maßnahme (z. B. ein Fahrzeug weniger)")}
                value={simForm.label} onChange={(e) => setSimForm({ ...simForm, label: e.target.value })} /></label>
            <label className="lbl">{tt("Betrag")} (€)
              <ZahlFeld className="inp w-betrag" geld placeholder="€"
                value={simForm.betrag} onChange={(e) => setSimForm({ ...simForm, betrag: e.target.value })} /></label>
            <JosanWahl className="inp w-kurz" aria-label={tt("Art der Maßnahme")} value={simForm.art}
              onChange={(e) => setSimForm({ ...simForm, art: e.target.value })}>
              <option value="kosten">{tt("Ersparnis (Kosten −)")}</option>
              <option value="erloes">{tt("Mehrerlös (+)")}</option>
            </JosanWahl>
            <JosanWahl className="inp w-kurz" aria-label={tt("Bereich")} value={simForm.bereich || "sonstiges"}
              onChange={(e) => setSimForm({ ...simForm, bereich: e.target.value })}>
              {["lohn", "kraftstoff", "fuhrpark", "unterkunft", "material", "erloes", "sonstiges"].map((b) =>
                <option key={b} value={b}>{tt(wortAus(BEREICH_WORT, b))}</option>)}
            </JosanWahl>
            <button className="btn-ghost sm" onClick={() => {
              if (!simForm.label.trim() || !(+simForm.betrag > 0)) return;
              setMassnahmen([...massnahmen, simForm.art === "kosten"
                ? { label: simForm.label, bereich: simForm.bereich || "sonstiges", kostenDelta: -Math.abs(+simForm.betrag) }
                : { label: simForm.label, bereich: simForm.bereich || "sonstiges", erloesDelta: Math.abs(+simForm.betrag) }]);
              setSimForm({ label: "", betrag: "", art: simForm.art });
            }}>+ {tt("hinzufügen")}</button>
            {massnahmen.length > 0 &&
              <button className="btn-ghost sm" onClick={() => setMassnahmen([])}>{tt("zurücksetzen")}</button>}
          </div>
          {sim && <>
            <div className="uk-fakten" style={{ marginTop: "var(--sp-2)" }}>
              <span>{tt("vorher")}: <b>{euro(sim.vorher.ergebnis)}</b> ({prozent(sim.vorher.marge)})</span>
              <span>→ {tt("nachher")}: <b>{euro(sim.nachher.ergebnis)}</b> ({prozent(sim.nachher.marge)}){row.ohne ? ` · ${ohneText(row, tt)}` : ""}</span>
              <span className={"wchip " + (STATUS_CHIP[sim.nachher.status] || "slate")}>{tt(STATUS_WORT[sim.nachher.status])}</span>
            </div>
            {sim.schritte.map((s, i) => (
              <div key={i} className="drow">
                <span className="wchip slate">{i + 1}</span>
                <span className="grow">{s.label} → {euro(s.ergebnis)} · {prozent(s.marge)} · {tt(STATUS_WORT[s.status])}</span>
              </div>))}
            <div className="uk-fakten" style={{ marginTop: "var(--sp-2)" }}>
              <span>🧩 {tt("betroffene Module")}: <b>{[...new Set(massnahmen.map((m) => m.bereich || "sonstiges"))].map((b) => tt(wortAus(BEREICH_WORT, b))).join(", ")}</b></span>
              <span className="fns">⚠ {tt("operative Risiken vor der Umsetzung mit den Verantwortlichen prüfen")}</span>
            </div>
          </>}
          {!sim && <div className="hint" style={{ marginTop: "var(--sp-2)" }}>{tt("Maßnahmen hinzufügen — die Simulation rechnet sofort, gespeichert wird nichts.")}</div>}
        </div>
      </section>
    </>
  );
}

/** Le pas suivant du cycle §K — l'écran ne propose que l'ordre naturel. */
function nextStatus(status) {
  const folge = { "Vorgeschlagen": "In Prüfung", "In Prüfung": "Entschieden",
    "Entschieden": "In Umsetzung", "In Umsetzung": "Umgesetzt" };
  return folge[status] || "";
}

/** Lot 11b (05.11.2026) — le geste « 📏 Wirkung erfassen » / « ✏ Messung korrigieren »,
 *  sorti du composant pour que le banc le joue avec le vrai `frage()` et la vraie porte. */
export async function wirkungGeste({ e, korrektur = false, rufe = {}, akteur, toast }) {
  // Lot 11b — LA CLEF EST FRAPPÉE AU CLIC, avant toute question, et gardée par
  // décision et par geste dans `rufe` (la ref de BaustellenDetail, motif de
  // ZuordnungKarte/pRufRef) : le second clic d'un double clic — dont `frage()`
  // met la chaîne de questions en file sans dédoublonner — envoie la MÊME clef,
  // et la porte rend le premier résultat au lieu d'une seconde ligne (ou d'un
  // refus). Remise à zéro APRÈS succès seulement : un envoi refusé ou abandonné
  // garde sa clef pour le nouvel essai du même geste.
  const platz = String(e && e.id) + (korrektur ? "|korrektur" : "|erfassen");
  const ruf = (rufe[platz] = rufe[platz] || ("r-" + Math.random().toString(36).slice(2, 12) + "-" + Date.now().toString(36)));
  const zahlAus = (s) => zahlAusDe(s);   // voir l'en-tête « LE CHIFFRE » dans BaustellenDetail
  let grund = null;
  if (korrektur) {
    const g = await frage({ titel: tt("Grund der Korrektur? (Pflicht)"),
      text: tt("Die gemessene Wirkung wird ersetzt. Der alte Wert bleibt im Verlauf."),
      eingabe: { label: tt("Grund"), pflicht: true }, okLabel: tt("Weiter") });
    if (!g || !g.ok) return;
    grund = g.text;
  }
  const a1 = await frage({ titel: tt("Erreichte ERSPARNIS in € (nach Messzeitraum)?"),
    eingabe: { label: tt("Ersparnis €"), vorgabe: "0" }, okLabel: tt("Weiter") });
  if (!a1 || !a1.ok) return;
  const k = zahlAus(a1.text);
  if (k == null) return;
  const a2 = await frage({ titel: tt("Erreichter MEHRERLÖS in €?"),
    eingabe: { label: tt("Mehrerlös €"), vorgabe: "0" }, okLabel: tt("Erfassen") });
  if (!a2 || !a2.ok) return;
  const er = zahlAus(a2.text);
  if (er == null) return;
  try {
    const fertig = await entscheidungRepository.wirkungErfassen(e.id, k + er, akteur, grund,
      { erreichtKosten: k, erreichtErloes: er, clientRequestId: ruf });   // Lot 11 : la clef de CE geste (un double clic ou un rejeu de la même mesure ne fait pas deux lignes)
    if (rufe[platz] === ruf) delete rufe[platz];   // succès : le prochain geste délibéré aura sa propre clef
    toast && toast(tt(fertig.status) + (fertig.wirkung.quote != null ? ` — ${fertig.wirkung.quote} % ${tt("vom Plan")}` : ""));
  } catch (err) { toast && toast(err.message, "err"); }
}
// M9 c3ox-paie (30.11) : le JOUR DE BERLIN d'un instant (`v.ts` du Verlauf d'une Entscheidung, l.764), modèle `instantTag` (kraftstoff/belegStellvertretend.js). Une Date → son jour de Berlin ; un jour seul (« 2026-11-20 ») reste ce jour ; un instant SANS fuseau se lit en UTC (on ajoute « Z ») ; un instant que le moteur ne sait pas lire garde ses dix premiers caractères (la lecture d'hier) ; un illisible : "".
export function c3oxPaieTag(x) { if (x instanceof Date) return Number.isNaN(x.getTime()) ? "" : (berlinTag(x) || ""); const s = String(x == null ? "" : x).trim(); if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s; const m = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2}.*)$/.exec(s); if (!m) return ""; const iso = m[1] + "T" + m[2]; return berlinTag(/(Z|[+-]\d{2}(:?\d{2})?)$/i.test(iso) ? iso : iso + "Z") || m[1]; }
