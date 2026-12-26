// ============================================================
//  DurchfuehrungBoard — l'Einsatzplaner constate, APRÈS coup, si chaque
//  Mitarbeiter a fait sa Schicht (Wortlaut 24.07 : « le einsatzplaner doit
//  pouvoir dire signifier a la fin si le mitarbeiter a fait le schicht ou
//  pas »).
//
//  Parti pris d'usage : le cas NORMAL est « tout le monde était là ». Un
//  bouton confirme donc toute la liste d'un coup, et seules les EXCEPTIONS se
//  saisissent à la main — sinon personne ne remplirait l'écran.
//
//  Un « nicht durchgeführt » touche le salaire : le motif est donc obligatoire
//  et le Mitarbeiter est prévenu (repository).
// ============================================================
import { useRef, useState } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx"; import SucheKopf from "../../suche/SucheKopf.jsx"; import { zuSchirm } from "../../suche/ziel.js"; import { durchfuehrungSuchQuellen, dfSchluessel } from "../sucheQuellen.js"; import { DurchfuehrungAbgleichPanel } from "../../zwillingRegler/verhalten/PlanIstAbgleich.jsx"; import AbgleichImBlock from "../../zwillingRegler/verhalten/AbgleichImBlock.jsx";   /* Z1 fix 5 (13.12) : Plan/Ist, clé zwilling:modul_verhalten_1213 (AUS : rien) */   /* SUCHE-MODULE L5 */
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js"; import { schalterAn } from "../../../data/backendFlag.js";   // FAUTE-A2-partiels-10 (13.11) : interrupteur du motif ✗→✓ (fin de fichier ; les numéros de ce fichier sont cités)
import { akteurPerson, verlaufAkteur } from "../../../lib/verlauf.js";
import { C } from "../../../styles.js";
import { DAYS_S, dateLabel, isoDay, monthLabel } from "../../../lib/dates.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { maByName } from "../../../lib/lohn.js";
import { effektiveZelle } from "../../../lib/woche.js";
// 16.10.2026 · BUGS-947 S119-1 — `splitUhrzeit` est LE lecteur d'horaire de la
// maison : c'est lui qui a construit `z0.von`/`z0.bis`, et deux lectures d'un
// même « 07.00-15.00 » inventaient un ecart qui n'existait pas.
import { splitUhrzeit } from "../../../lib/format.js";
import { herkunftText } from "../../../lib/herkunft.js";
import StabilesFeld from "../../../components/StabilesFeld.jsx";
import { useDurchfuehrung } from "../hooks.js";
// Cahier §3/§4 (Bloc 4.3) : les questions du LN-Managements atterrissent ICI —
// l'Einsatzleitung répond, la réponse reste accrochée à la Schicht.
import { klaerungRepository, offeneKlaerungen, KLAERUNG_QK } from "../../ln/klaerung.js"; import KlaerungFristChip from "../../ln/components/KlaerungFristChip.jsx";   // L3 v2 (C11) : ln:klaerung_frist_1130
// Bloc 13 : les Lohn-Klärungen — la question du Lohnbüros se répond ICI.
import { lohnKlaerungRepository, LOHN_KLAERUNG_QK } from "../../lohn/klaerung.js";
import { durchMeta, AUSFALL_GRUENDE, grundLabel } from "../logic.js"; import { planRefVon } from "../planTor.js"; import KrankAmTag, { krankFolgetag, krankFrageOffen, krankTagFrage } from "./KrankAmTag.jsx"; import { antwortBestaetigt, mitAntwortBestaetigen } from "../krankBestaetigt1224.js"; import { krankMonatZu } from "../krankMonatZu1224.js"; import { krankTagAn } from "../../../lib/krankTagAntwort1224.js"; import { ZEITBEFUND_QK } from "../../zeitbefund/logic.js"; import { zeitbefundRepository } from "../../zeitbefund/repository.js";   // DURCH-1 (21.11) : l'empreinte de la ligne voyage avec le geste (durchfuehrung:plan_tor_1121, AUS = rien de plus)
import { widersprueche, schichtDifferenz, istJeSchicht } from "../differenz.js";
// §5.2 — l'Ampel de clôture et le motif qui revient.
import { abschlussAmpel, abschlussUebersicht,
  abschlussDatenJeSchicht } from "../abschluss.js";
import { abschlussRepository } from "../../abschluss/repository.js";
// §14.1/§14.2 — le droit vient de la matrice des profils, et l acte passe
// par la commande qui porte ses sept etapes.
import { rechteDienst } from "../../../lib/dienste.js";
import { durchfuehrungAbschliessen } from "../../../lib/befehle.metier.js"; import { befundZuerstLegen } from "../befundWarten1226.js"; import BefundWartetHinweis from "./BefundWartetHinweis.jsx"; import { KRANK_DF_GLOCKE_NICHT_GESENDET } from "../../abwesenheit/krankDfTexte.js";   // N4 (13.12)
import PraesenzKontrolle from "./PraesenzKontrolle.jsx"; import AblehnungKorrigieren from "../../bestaetigung/components/AblehnungKorrigieren.jsx"; import { useBestaetigung } from "../../bestaetigung/hooks.js";   // HOTFIX 10.11.2026 (Proprietaire) : une Schicht refusée puis travaillée — la ligne où on clique « Durchgeführt » porte aussi le geste qui corrige le refus (même ligne : les numéros de ce fichier sont cités par LAUF-4)
import { monatZuVorab } from "../../abschluss/monatZuKlartext.js"; import KpiKachel from "../../../components/KpiKachel.jsx"; import { LeerOderFehlerSchalter } from "../../gemeinsam/FehlerZustand.jsx"; import { DURCH_KEY } from "../logic.js"; import { nochOhneLohn, abwesendeNamen, MASSE_ABWESEND_SCHALTER } from "../bestaetigenPruefung.js"; import { befundKarte } from "../../zeitbefund/leser.js"; import { absageBleibtAn, abgesagtSatz, mitAbsageFrage } from "../absageTor1226.js"; import { abwesenheitsPruefer } from "../../abwesenheit/deckung.js"; import { sGet } from "../../../lib/storage.js"; import LageZuerst from "./LageZuerst.jsx"; import { lageZuerstAn, durchfuehrungLage, heuteLaufend } from "../lageZuerst.js"; import { praesenzVergleich } from "../../ln/klaerung.js"; import { dayDate } from "../../../lib/dates.js"; import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx"; import { useLeseFehler } from "../../../lib/leseFehlerHook.js";   // T28 (12.11) : la panne n'est pas « rien »

// r3638 · K1-BAU-MATUX : die gemeinsame Kachel — `onOpen` macht sie klickbar (Tastatur, Fokus, Zeiger).
const Kpi = KpiKachel;

export default function DurchfuehrungBoard({ week, data, drole = "", toast, ist = {}, anwesen = {},
  setIst, setAnwesen, mutiereAnwesen = null, schreibRechte = null, onMonat = null }) {
  const best = useBestaetigung(week); const df = useDurchfuehrung(week, { welt: best.statusMap });   // HOTFIX 10.11 : le tri-état de la semaine — pour dire le refus sur sa ligne, et pour que la liste (`unbestaetigt`) se relise quand une correction passe
  /* A2-TERRAIN 1223 : constats pas lus (ou lecture tombée sans copie) → aucune ligne ne se dit « offen », rien ne se confirme en masse */ const durchLeseFehler = useLeseFehler(DURCH_KEY); const nichtGelesen = !df.laedt && !!durchLeseFehler && !Object.keys(df.state || {}).length; const befundeDa = !df.laedt && !nichtGelesen; const [ausfallFuer, setAusfallFuer] = useState(null); // schichtKey+name en cours de saisie
  // §5.2 — sur un mois CLOS, « Durchgeführt » n'est plus un simple clic :
  // il faut un motif. Sans ce panneau, le garde-fou serait un mur — la
  // correction serait interdite au lieu d'être documentée.
  const [korrFuer, setKorrFuer] = useState(null);
  const [korrGrund, setKorrGrund] = useState("");
  // Test final 09.08 · S-072 — LE MOTIF PART VIDE, ET C'EST LE POINT.
  // Il valait `nicht_erschienen` par défaut, et le <select> n'avait pas
  // d'option vide : le garde-fou `if (!grundId)` ne pouvait jamais se
  // déclencher, et l'étiquette « Pflicht » ne demandait rien. Cliquer
  // « Speichern » sans rien choisir inscrivait « Nicht erschienen (ohne
  // Abmeldung) » — le plus lourd des six — sur la Schicht, dans la cloche
  // envoyée au Mitarbeiter, ET dans sa note (−5, avec ce texte en motif).
  // Or « Krank gemeldet » et « ohne Abmeldung » sont moralement opposés.
  // Décision du 09.08 : nommer n'est pas condamner — encore faut-il que
  // quelqu'un ait nommé.
  const [grundId, setGrundId] = useState("");
  const [notiz, setNotiz] = useState("");
  const [filter, setFilter] = useState("offen"); const laeuft = useRef(new Set()); // offen | alle · MOD-DF-1111 ④ : `laeuft` — les lignes dont un constat est en route (`df.busy` ne couvre que le geste de masse) · REV-DF-1111 R4 : PAR LIGNE, une autre ligne reste tapable

  // 01.10.2026 — QUI AGIT A UN NOM. Ce module passait un libellé de rôle pour
  // une personne dans chaque écriture ; la personne de la session d'abord, le
  // rôle en dernier recours (patron de la maison, App.jsx l.2530).
  const akteur = akteurPerson(verlaufAkteur()) || DROLE_LABEL[drole] || tt("Einsatzplanung");
  const klaerQ = useQuery({ queryKey: KLAERUNG_QK, queryFn: () => klaerungRepository.liste() });
  const offeneFragen = offeneKlaerungen(klaerQ.data || []).filter((k) => k.status === "offen");
  const [antwortFuer, setAntwortFuer] = useState(null);
  const [antwortTxt, setAntwortTxt] = useState("");
  // Bloc 13 : les questions du Lohnbüros (« Frage gesendet ») attendent ici.
  const lohnKlaerQ = useQuery({ queryKey: LOHN_KLAERUNG_QK, queryFn: () => lohnKlaerungRepository.liste() });
  const lohnFragen = (lohnKlaerQ.data || []).filter((f) => f.status === "Frage gesendet");
  const [lohnAntwortFuer, setLohnAntwortFuer] = useState(null);
  const [lohnAntwortTxt, setLohnAntwortTxt] = useState("");
  // 06.09.2026 — LE TROISIEME ARGUMENT. Le domaine `durchfuehrung` est
  // reglable (Stammdaten › Schreibrechte) et cet ecran ne lisait pas le
  // reglage : `darfSchreiben(bereich, drole)` sans surcharge. Le meme fil que
  // S38 a tendu au board Unbestaetigt le 05.09. Le repli sur `data.stammdaten`
  // sert l appelant qui ne passe pas encore la prop.
  const darf = rechteDienst.darf("durchfuehrung", drole,
    schreibRechte || (data && data.stammdaten && data.stammdaten.schreibrechte) || null);
  const sd = data && data.stammdaten;
  const maIdVon = (name) => { const m = maByName(sd, name); return (m && m.id) || null; };
  // §5.2 — les clôtures de mois : lues AVANT le retour anticipé, sinon le
  // hook ne s'appellerait pas au même rang à chaque rendu.
  const abwQ = useQuery({ queryKey: ["antraege", "durchfuehrung"], queryFn: () => sGet("state:antraege", []) }); const zusatzQ = useQuery({ queryKey: ZEITBEFUND_QK, queryFn: () => zeitbefundRepository.list(), enabled: krankTagAn() || lageZuerstAn() }); /* A6 1224 : les décomptes, pour dire ce que la paie compte */ const abschluesse = useQuery({ queryKey: ["abschluss"], queryFn: () => abschlussRepository.list() });

  if (!week) return <div className="empty">{tt("Keine Woche geladen.")}</div>;

  const abwesend = abwesenheitsPruefer({ antraege: Array.isArray(abwQ.data) ? abwQ.data : [], monday: week.monday }); const krankFrageVon = (z) => { const danach = krankFolgetag(z, { abwesend, state: df.state, week, ist, zusatz: zusatzQ.data }); return krankTagFrage(z, { state: df.state, week, antrag: abwesend(z) || danach, folgetag: !!danach, ist, zusatz: zusatzQ.data, liste: df.liste, sd }); }; const sichtbar = df.liste.filter((z) => (filter && filter.nur ? filter.nur.includes(`${z.name}|${z.schichtKey}`) : filter === "alle" || z.status === "offen" || krankFrageOffen(krankFrageVon(z))));   /* Z4 1224 : une Schicht constatée dont la question Krank attend reste « offen » */   /* SUCHE-MODULE L5 : la recherche lit TOUTE la semaine ; arrivée, elle passe sur « alle ». */ const suchKopf = <SucheKopf modulId="durchfuehrung" quellen={durchfuehrungSuchQuellen({ zeilen: df.liste, label: { status: (x) => tt(durchMeta(x).label), tag: (z) => `${tt(DAYS_S[z.tag] || "")} ${z.datum ? dateLabel(z.datum) : ""}`.trim() }, oeffnen: (k) => zuSchirm("durchfuehrung", k, { aktuelleView: "durchfuehrung" }) })} views={["durchfuehrung"]} view="durchfuehrung" beimZiel={() => setFilter("alle")} label={tt("Durchführung durchsuchen")} platzhalter={tt("Mitarbeiter, Baustelle oder Tag suchen")} kurz={tt("Durchführung durchsuchen")} />;

  // §5.2 — les mois CLOS que touche la semaine affichée. Une semaine peut
  // enjamber deux mois : celui d'avant peut être fermé et celui d'après non.
  const geschlosseneMonate = (() => {
    const monate = new Set(df.liste.map((z) => isoDay(z.datum).slice(0, 7)).filter(Boolean));
    const S = abschluesse.data || {};
    return [...monate].filter((m) => S[m] && S[m].status === "geschlossen").sort();
  })();

  // Konzept Optimierung 08.08 §5.1 — LES CONTRADICTIONS : un état du
  // monde qui ne peut pas être vrai en même temps se MONTRE (l'homme
  // tranche), il ne se corrige jamais tout seul. Calculées par Schicht,
  // uniquement sur les lignes déjà constatées — juger un constat qui n'a
  // pas eu lieu n'aurait aucun sens.
  const konflikte = (() => {
    const je = new Map();
    for (const z of df.liste) {
      if (z.status === "offen") continue;
      const k = z.block + ":" + z.tag;
      if (!je.has(k)) je.set(k, { z0: z, personen: [] });
      // CORRECTION 08.08 (500 scénarios, famille 08) : on ne passait que
      // { name, anwesend }. La PREMIÈRE contradiction du concept — « absent,
      // mais des heures saisies » — n'avait donc aucune heure à regarder et
      // ne pouvait jamais se déclencher. Les vraies heures sont dans
      // `state:ist` (prop `ist`, clé = id de l'Einsatz) : une Ist-Zeit
      // CONFIRMÉE (`st:"ok"`) est exactement ce que le Lohn paiera. Constater
      // « nicht durchgeführt » pendant que des heures partent en paie est le
      // cas que le contrôle de la famille nomme mot pour mot : « pas d'heures
      // de Lohn basées sur des données contradictoires ».
      const iz = (ist || {})[z.id];
      const echt = iz && iz.st === "ok" && iz.von && iz.bis ? iz : null;
      je.get(k).personen.push({ name: z.name, anwesend: z.status === "durchgefuehrt",
        von: echt ? echt.von : "", bis: echt ? echt.bis : "" });
    }
    const out = [];
    for (const { z0, personen } of je.values()) {
      const blk = (week.blocks || [])[z0.block];
      const tagStatus = (blk && blk.days && blk.days[z0.tag] && blk.days[z0.tag].status) || "";
      // `nachtschicht: true` reste volontaire ICI : les heures de la Schicht
      // viennent du Kasten, où « 22:00-06:00 » est un service de nuit normal.
      // La faute de saisie se juge sur les Ist-Zeiten, pas sur le plan.
      //
      // 16.10.2026 · BUGS-947 S119-3 — LE PLAN VIENT DU KASTEN, PAS DU REEL.
      // Les deux cotes recevaient le MEME tableau `personen` : la seconde
      // contradiction (« anwesend, aber nicht eingeplant ») comparait donc une
      // liste a elle-meme et ne pouvait jamais se declencher. Le plan se relit
      // du Kasten, par `effektiveZelle`, exactement comme la section des
      // differences un peu plus bas.
      const geplanteNamen = (blk && blk.pers ? blk.pers : [])
        .map((pp) => (pp.perDay || [])[z0.tag])
        .map((pd) => effektiveZelle(pd).name)
        .filter(Boolean)
        .map((name) => ({ name, anwesend: true }));
      for (const w of widersprueche({ plan: { personen: geplanteNamen },
        ist: { ...(({ von = "", bis = "" }) => ({ von, bis }))(personen.find((p) => p.von && p.bis) || {}), nachtschicht: true, personen },   // REV-DF-1111 R2 : les heures RÉELLES (Ist confirmée), pas celles du plan — sinon chaque Ausfallschicht bezahlt constatée se disait « mit Zeiten erfasst »
        status: tagStatus }))
        out.push({ ...w, baustelle: z0.baustelle, tag: z0.tag, datum: z0.datum });
    }
    return out;
  })();
  // Konzept Optimierung 08.08 §5.1 — LA DURCHFÜHRUNG PAR DIFFÉRENCE.
  // C'est le titre même de la section, et c'était la moitié qui manquait :
  // l'Einsatzleiter ne doit pas RESAISIR une Schicht qui s'est déroulée
  // comme prévu — il doit voir CE QUI A CHANGÉ. Quand rien n'a bougé, on
  // le dit en une ligne au lieu de dérouler une liste identique au plan.
  const differenzen = (() => {
    // n°193 : le groupement du RÉEL vit dans `differenz.js`, avec la règle
    // qu'il porte — une ligne encore OUVERTE n'est pas une absence constatée.
    // S119-2 : les Ist-Zeiten confirmees partent avec la liste, sinon aucune
    // personne du reel ne porte d'heure et l'ecart d'heures reste invisible.
    const je = istJeSchicht(df.liste, ist || {});
    const out = [];
    for (const { z0, ist } of je.values()) {
      const blk = (week.blocks || [])[z0.block];
      // le PLAN de cette Schicht : qui devait y être, d'après le Kasten.
      // Wortlaut 376 (07.10.2026) : « c est le nom de abgerechnet als qui va
      // au chantier ». Le plan lisait `gemeldet` : un remplaçant écrit en
      // « abgerechnet als » apparaissait ABSENT et le remplacé ATTENDU, alors
      // que le réel était juste. On lit la personne effective, la même que
      // `weekEinsaetze`, la Bestätigung et le Lohn.
      const geplant = (blk && blk.pers ? blk.pers : [])
        .map((p) => (p.perDay || [])[z0.tag])
        .map((pd) => effektiveZelle(pd).name)
        .filter(Boolean)
        .map((name) => ({ name, anwesend: true }));
      if (!geplant.length) continue;
      const D = (blk && blk.days && blk.days[z0.tag]) || {};
      // 16.10.2026 · BUGS-947 S119-1 — UNE SEULE LECTURE DE L'HORAIRE DU
      // KASTEN. `split("-")` ne connait ni le tiret cadratin « – » ni le
      // point de « 07.00 », alors que `z0.von`/`z0.bis` viennent de
      // `splitUhrzeit`, qui les accepte tous deux et normalise en « 07:00 ».
      // « 07.00-15.00 » donnait donc un ecart d'heures INVENTE, et la
      // journee ne pouvait plus jamais etre « wie geplant ».
      const [pv, pb] = splitUhrzeit(D.uhrzeit).map((x) => x || "");
      const diff = schichtDifferenz({
        plan: { personen: geplant, von: pv, bis: pb },
        ist: { personen: ist.map((p) => ({ ...p, grund: tt(grundLabel(p.grund)) || p.grund })), von: z0.von, bis: z0.bis }, datum: z0.datum || null });
      out.push({ ...diff, schluessel: z0.block + ":" + z0.tag, baustelle: z0.baustelle, tag: z0.tag, datum: z0.datum });
    }
    return out;
  })();
  /* A2-TERRAIN 1223 : « genau wie geplant » se dit d'une Schicht ENTIÈREMENT constatée ; celles où une personne reste ouverte se comptent à part */ const nochOffen = new Set(df.liste.filter((z) => z.status === "offen").map((z) => z.block + ":" + z.tag)); const wieGeplant = differenzen.filter((d) => d.wieGeplant && !nochOffen.has(d.schluessel));
  const abweichend = differenzen.filter((d) => !d.wieGeplant);

  // §5.2 — l'état de clôture de chaque Schicht constatée. Ce qui n'est pas
  // su n'est pas réclamé : sans donnée sur le matériel ou le LN, la ligne
  // ne se plaint pas de leur absence.
  // n°194 : `durchgefuehrt` et `statusGesetzt` lisaient TOUS DEUX le statut du
  // jour — un seul fait, réclamé deux fois sous deux noms. Le groupement vit
  // désormais dans `abschluss.js`, où chaque question lit SA donnée : les
  // constats de ligne pour l'un, le statut du jour pour l'autre.
  // 02.09.2026 — décision de Proprietaire, les 245 : la TROISIÈME question, « les
  // Ist-Zeiten ont-elles été saisies ? », reçoit enfin SA donnée. `df.liste`
  // ne porte que les heures du PLAN (`{ ...e }`) ; le dossier réel est celui
  // que l'écran tient déjà en main — `ist`, clé `Einsatz.id`, la table même
  // que PraesenzKontrolle remplit et que la paie relit.
  const schichtAmpeln = abschlussDatenJeSchicht(df.liste, (block, tag) => {
    const blk = (week.blocks || [])[block];
    return ((blk && blk.days && blk.days[tag]) || {}).status;
  }, ist).map(abschlussAmpel);

  const zeilenId = (z) => `${z.name}|${z.schichtKey}`; const hinZu = (q) => setTimeout(() => { const e = document.querySelector(q); if (e) e.scrollIntoView({ block: "start", behavior: "smooth" }); }, 60);
  const imAbschluss = (z) => geschlosseneMonate.includes(isoDay(z.datum).slice(0, 7));
  // §5.2 — ce que le geste de masse peut réellement faire : les Schichten
  // d'un mois clos exigent un motif par ligne, elles n'y entrent pas.
  const hatAbgesagt = (z) => absageBleibtAn() && (best.statusMap.get(z.id) || {}).st === "abgelehnt", abgesagtOffen = df.liste.filter((z) => z.status === "offen" && !imAbschluss(z) && hatAbgesagt(z)); const ohneAbwesende = (() => { try { return schalterAn(MASSE_ABWESEND_SCHALTER) === true; } catch { return false; } })();   /* A2-TERRAIN 1223 : la même règle que « Situation bestätigen » (deckung.js) */ const keineOffenText = abgesagtOffen.length ? "Offen sind nur Schichten von Personen, die abgesagt haben oder abwesend sind — einzeln feststellen." : df.liste.some((z) => z.status === "offen" && !imAbschluss(z)) ? "Offen sind nur Schichten von Personen, die laut Antrag abwesend sind — einzeln feststellen." : "Alle offenen Schichten liegen in einem abgeschlossenen Monat — einzeln mit Grund erfassen."; /* A6 1224 : la vraie raison */ const machbareOffene = df.liste.filter((z) => z.status === "offen" && !imAbschluss(z) && !(ohneAbwesende && abwesend(z)) && !hatAbgesagt(z));

  const setze = async (z, status, extra = {}) => { const lk = zeilenId(z); if (laeuft.current.has(lk)) return false; laeuft.current.add(lk);   // MOD-DF-1111 ④ : le second tap n'est pas un second geste · ③ : rend `true` quand c'est écrit, `false` quand c'est refusé
    try {
      const erg = await mitAbsageFrage(zeileText(z), (mit) => befundZuerstLegen({
        tag: week.tag, name: z.name, maId: maIdVon(z.name), schichtKey: z.schichtKey, planRef: planRefVon(z),
        status, akteur, drole, baustelle: z.baustelle, overrides: schreibRechte || (sd && sd.schreibrechte) || null,   // FAUTE-A2-partiels-26 : les mêmes surcharges que `darf` (lues par la commande sous EIN)
        datumLabel: z.datum ? dateLabel(z.datum) : "",
        // §5.2 : la commande doit pouvoir juger — sans la DATE elle ne sait
        // pas si le mois est clos, sans le PROFIL elle ne sait pas qui écrit.
        schichtDatum: z.datum ? isoDay(z.datum) : "",
        ...extra, ...mit,
      }, z.status, durchfuehrungAbschliessen), undefined, status === "durchgefuehrt" && z.status !== status && hatAbgesagt(z)); if (erg && erg.nein) return false;
      toast && toast("✓ " + tt(durchMeta(status).label)); const km = erg && erg.ergebnis && erg.ergebnis.krankmeldung; if (km && km.benachrichtigt === false) toast && toast(tt(KRANK_DF_GLOCKE_NICHT_GESENDET), "warn"); return true;   // N4 (13.12, app-A MOYEN) : la Verwaltung non sonnée (cloche tombée) — l'écran le DIT
    } catch (e) { toast && toast(tt(e.message || "Fehlgeschlagen"), "err"); return false; } finally { laeuft.current.delete(lk); }
  };

  /* Z4 1224 : la réponse Krank confirme aussi la Schicht, si cette personne en a déjà le droit */ const bstVon = (z) => (best.statusMap.get(z.id) || {}).st || "", bestaetigtMit = (z) => antwortBestaetigt(z, { st: bstVon(z), drole, schreibRechte: schreibRechte || (sd && sd.schreibrechte) || null }), krankSetze = async (z, status, extra = {}) => { const st = bstVon(z), ok = await setze(z, status, extra); if (ok && extra.tagAntwort) try { if (await mitAntwortBestaetigen({ week, z, tagAntwort: extra.tagAntwort, st, drole, schreibRechte: schreibRechte || (sd && sd.schreibrechte) || null, akteur })) { await best.refresh(); toast && toast(tt("Die Schicht ist auch bestätigt.")); } } catch (e) { toast && toast(`${tt("Die Antwort ist gespeichert, die Schicht ist aber nicht bestätigt:")} ${tt(e.message || "Fehlgeschlagen")}`, "err"); } return ok; };   // La ligne que la boîte montre : QUI, QUAND, OÙ. Un « es-tu sûr ? » qui ne
  // nomme pas son objet ne demande rien — il fait cliquer.
  const zeileText = (z) => `${z.name} · ${tt(DAYS_S[z.tag])} ${z.datum ? dateLabel(z.datum) : ""}`
    + ` · 🛠 ${z.baustelle || "—"}`;

  const ausfallSpeichern = async (z) => {
    if (!grundId) return toast && toast(tt("Bitte einen Grund wählen"), "warn");
    // ============================================================
    //  RÈGLE DE PROPRIETAIRE, 04.09.2026 · audit A1-7.
    //  « Nicht durchgeführt » RETIRE la paie de cette Schicht — l'étiquette
    //  du champ le dit elle-même. C'était l'un des rares actes d'argent de
    //  l'app à partir sur un seul clic, sans question.
    //  La boîte NE DIT PAS « unwiderruflich » : « ↩ Feststellung
    //  zurücknehmen » existe deux boutons plus loin. Promettre l'irréversible
    //  là où il ne l'est pas use le mot pour les endroits où il compte.
    // ============================================================
    if (!await frage({
      titel: tt("Schicht als nicht durchgeführt festhalten?"),
      text: zeileText(z),
      details: (maIdVon(z.name) ? tt("Die Schicht wird nicht vergütet. Der Mitarbeiter wird benachrichtigt.") : tt("Die Schicht wird nicht vergütet.") + " " + tt("Kein Mitarbeiterprofil zu diesem Namen gefunden — es geht keine Benachrichtigung raus."))   // REV-DF-1111 D4 (TRANCHÉ) : sans maId, ni cloche ni note — la boîte ne le promet plus
        + "\n" + tt("Grund") + ": " + tt(grundLabel(grundId)),
      gefahr: true,
      okLabel: tt("Nicht durchgeführt festhalten"),
    })) return;
    if (!await setze(z, "nicht_durchgefuehrt", { grundId, notiz })) return;   // MOD-DF-1111 ③ : refusé (mois clos, réseau…) — le motif et la note restent sous les yeux
    setAusfallFuer(null); setNotiz(""); setGrundId("");
  };

  // ============================================================
  //  RÈGLE DE PROPRIETAIRE, 04.09.2026 · audit A1-8.
  //  « Feststellung zurücknehmen » DÉFAIT un constat déjà tranché, donc une
  //  décision de paie déjà prise — dans les deux sens : une Schicht payée
  //  redevient ouverte, une Schicht non payée aussi. Le motif est
  //  obligatoire ; il part au Verlauf avec le geste (`notiz`), sans quoi le
  //  journal montrerait un aller-retour que personne ne sait expliquer.
  // ============================================================
  const feststellungZuruecknehmen = async (z) => {
    const a = await frage({
      titel: tt("Feststellung zurücknehmen?"),
      text: zeileText(z),
      details: tt("Die Schicht wird wieder offen. Die bereits getroffene Entscheidung über den Lohn dieser Schicht fällt damit weg und muss neu getroffen werden."),
      gefahr: true,
      eingabe: { label: "Grund (Pflicht)", pflicht: true, mehrzeilig: true },
      okLabel: tt("Feststellung zurücknehmen"),
    });
    if (!a.ok) return;
    await setze(z, "offen", { notiz: a.text.trim() });
  };

  const alleBestaetigen = async (nur = null) => {
    // 02.09.2026, agents · « Le geste de masse écrase un “nicht durchgeführt”
    // et laisse la pénalité de −5 ». Le repository sait désormais défaire ce
    // qu'il écrase, mais reprendre une note demande de savoir DE QUI : les
    // constats écrits avant cette date ne portent pas encore leur maId. On le
    // donne donc ici aussi, comme le fait `setze` ligne par ligne.
    const offene = (Array.isArray(nur) ? machbareOffene.filter((z) => nur.includes(zeilenId(z))) : machbareOffene).map((z) => ({ ...z, planRef: planRefVon(z), maId: maIdVon(z.name), gesehen: z.status }));   // FAUTE-A2-partiels-22 : le statut que la boîte montre (lu par la porte sous EIN)
    if (!offene.length) return;
    // Un constat en lot engage la paie de plusieurs personnes : la boîte les
    // nomme, pour qu'on voie CE QU'ON valide avant de le valider.
    if (!await frage({
      titel: tt("Alle noch offenen Schichten als durchgeführt bestätigen?"), gefahr: false,
      text: `${offene.length} ${tt("Schicht(en)")}`,
      details: [...new Set(offene.map((o) => o.name).filter(Boolean))].join(", ") + nochOhneLohn(offene, tt("Nicht bestätigt, Lohn erst nach Bestätigung"), (o) => `${tt(DAYS_S[o.tag])} ${o.datum ? dateLabel(o.datum) : ""}`) + abwesendeNamen(offene, abwesend, tt("Laut genehmigtem Antrag abwesend"), (o) => `${tt(DAYS_S[o.tag])} ${o.datum ? dateLabel(o.datum) : ""}`) + (!Array.isArray(nur) && abgesagtOffen.length ? `\n\n⚠ ${abgesagtSatz(abgesagtOffen)}` : "") || undefined,   // A2-TERRAIN 1223 : le oui en lot ne lève pas une Ablehnung ; la boîte nomme qui restera sans paie
      okLabel: tt("Alle bestätigen"),
    })) return;
    try {
      const res = await df.alleDurchgefuehrt({ tag: week.tag, eintraege: offene, akteur });
      // §5.2 : ce qui a été LAISSÉ de côté se dit. Un total qui compte les
      // Schichten non traitées ferait croire que tout est fait.
      const ueber = (res && res.uebersprungen ? res.uebersprungen.length : 0);
      toast && toast("✓ " + tt("Alle als durchgeführt erfasst") + ` (${(res && res.anzahl) || 0})`
        + (ueber ? ` · ${ueber} ${tt("aus abgeschlossenen Monaten übersprungen")}` : "") + (res && res.geaendert && res.geaendert.length ? ` · ${tt("inzwischen anders festgestellt, nicht überschrieben")}: ${res.geaendert.map((g) => g.name).join(", ")}` : "") + (res && res.abgesagt ? ` · ${abgesagtSatz(res.abgesagt)}` : ""));   // FAUTE-A2-partiels-22
    } catch (e) { toast && toast(tt(e.message || "Fehlgeschlagen"), "err"); }
  };

  return (
    <div className="kf-lt rf-komm rf-komm-df" aria-busy={df.laedt || undefined}>{suchKopf}<BefundWartetHinweis />{nichtGelesen && <LeseFehlerHinweis quelle={DURCH_KEY} fehler className="hint" text={tt("Die Feststellungen konnten nicht gelesen werden. Solange das so ist, zeigt und bestätigt diese Seite keine Schicht.")} />}
      {/* §5.2 — LE MOIS EST-IL ENCORE OUVERT ? La règle doit se lire AVANT
          de buter dessus : sur un mois clos, un constat n'est plus un
          constat, c'est une correction — profil autorisé, motif obligatoire,
          et elle entre au Verlauf sous son nom. */}
      {geschlosseneMonate.length > 0 &&
        <div className="hint" style={{ borderLeft: `3px solid ${C.amber}` }}>
          🔒 {tt("Abgeschlossener Monat")}: {geschlosseneMonate.map(monthLabel).join(" · ")}.
          {" "}{tt("Eine Änderung daran ist eine Korrektur: Grund ist Pflicht, sie wird im Verlauf als späte Korrektur bzw. Nachtrag geführt — und „Alle als durchgeführt“ lässt diese Schichten aus.")}
        </div>}

      {befundeDa && lageZuerstAn() && <LageZuerst darf={darf} busy={df.busy} onListe={(f) => { setFilter({ nur: f.eintraege }); hinZu('[data-anker="df.zeilen"]'); }} onAlle={(f) => alleBestaetigen(f.eintraege)} onPraesenz={(f) => hinZu(`[data-praesenz="${f.ziel.bi}|${f.ziel.tag}"]`)} lage={durchfuehrungLage({ liste: df.liste, abwesend, gesperrt: imAbschluss, statusVon: (z) => best.statusMap.get(z.id), istVon: ((k) => (z) => k.istFuer({ ...z, date: z.datum, monday: week.monday, weekTag: week.tag }))(befundKarte({ ist: ist || {}, zusatz: zusatzQ.data || {} })), heute: heuteLaufend(praesenzVergleich(week, { ist, anwesen, durchfuehrung: df.state }), (t) => dayDate(week.monday, t)) })} />}{/* §5.2 — LA VUE D'ENSEMBLE. Le chiffre qui compte n'est pas « combien
          sont vertes » mais QUEL MOTIF revient : trente Schichten bloquées
          sur le même point ne sont pas trente oublis, c'est un défaut de
          processus. */}
      {(() => {
        const u = abschlussUebersicht(schichtAmpeln);
        if (!u.gesamt) return null;
        return (
          <section className="sec" data-anker="df.abschluss">
            <div className="sec-h"><span className="sec-n">{secIkone("✔")}</span>
              <span className="sec-t">{tt("ABSCHLUSS")} — {Math.floor(u.quote)} % {tt("vollständig")}</span>
              <span className="grow" />
              {u.rot > 0 && <span className="kf-chip rot">{u.rot} {tt(u.rot === 1 ? "Schicht nicht abschließbar" : "Schichten nicht abschließbar")}</span>}
              {u.gelb > 0 && <span className="kf-chip orange">{u.gelb} {tt(u.gelb === 1 ? "Schicht mit offenen Punkten" : "Schichten mit offenen Punkten")}</span>}
              {u.gruen > 0 && <span className="kf-chip gruen">{u.gruen} {tt(u.gruen === 1 ? "Schicht vollständig" : "Schichten vollständig")}</span>}
            </div>
            {u.haeufigsteGruende.length > 0 &&
              <div className="sec-b">
                <div className="hint">{tt("Was am häufigsten fehlt — wenn derselbe Punkt immer wiederkehrt, ist es kein Vergessen, sondern eine Lücke im Ablauf.")}</div>
                <div className="kf-liste" style={{ marginTop: "var(--sp-2)" }}>
                  {u.haeufigsteGruende.map((g, i) => (
                    <div key={i} className="kf-item-z">
                      <span className="kf-chip grau">{`${g.anzahl}×`}</span>
                      <span>{tt(g.was)}</span>
                    </div>))}
                </div>
              </div>}
          </section>);
      })()}

      {/* §5.1 — LA DURCHFÜHRUNG PAR DIFFÉRENCE. Ce qui s'est passé comme
          prévu tient en une ligne ; ce qui a changé se détaille. C'est le
          sens même de la section : ne pas faire resaisir ce qui n'a pas
          bougé. */}
      {differenzen.length > 0 &&
        <section className="sec" data-anker="df.abweichungen">
          <div className="sec-h"><span className="sec-n">{secIkone("≠")}</span>
            <span className="sec-t">{tt("WAS ANDERS WAR")} ({abweichend.length})</span>
            {wieGeplant.length > 0 &&
              <span className="sec-act fns">
                ✓ {wieGeplant.length} {tt("Schicht(en) genau wie geplant")}</span>}
          </div>
          <div className="sec-b">{nochOffen.size > 0 && <div className="hint" data-testid="df-noch-offen">{nochOffen.size} {tt(nochOffen.size === 1 ? "Schicht ist noch nicht fertig festgestellt." : "Schichten sind noch nicht fertig festgestellt.")}</div>}
            {!abweichend.length
              ? (nochOffen.size > 0 ? null : <div className="okrow">✓ <span>{tt("Alles lief wie geplant — nichts nachzutragen.")}</span></div>)
              : <>
                <div className="hint">{tt("Nur die Unterschiede zum Plan. Was gleich geblieben ist, steht hier nicht — es muss auch nicht bestätigt werden.")}</div>
                {abweichend.map((dz, i) => (
                  <div key={i} className="kf-item orange" style={{ marginTop: "var(--sp-2)" }}>
                    <div className="kf-item-h">
                      <b className="kf-item-t">🚧 {dz.baustelle || tt("Schicht")}</b>
                      <span className="grow" />
                      {dz.datum && <span className="kf-chip grau">{dateLabel(dz.datum)}</span>}
                      <span className="kf-chip orange">{dz.unterschiede.length} {tt("Abweichung(en)")}</span>
                    </div>
                    {dz.unterschiede.map((u, j) => (
                      <div key={j} className="kf-item-z"><span>• {tt(u.text)}</span></div>
                    ))}
                  </div>))}
              </>}
          </div>
        </section>}

      {/* Konzept Optimierung 08.08 §5.1 — LES CONTRADICTIONS, en tête :
          elles ne bloquent rien, elles disent ce qui ne peut pas être
          vrai en même temps. L'Einsatzleitung tranche. */}
      {konflikte.length > 0 &&
        <section className="sec" data-anker="df.widersprueche">
          <div className="sec-h"><span className="sec-n">{secIkone("⚠")}</span>
            <span className="sec-t">{tt("Widersprüche")} ({konflikte.length})</span></div>
          <div className="sec-b">
            <div className="hint">{tt("Diese Angaben können nicht gleichzeitig stimmen — bitte prüfen. Nichts wird automatisch korrigiert.")}</div>
            {konflikte.map((k, i) => (
              <div key={i} className="drow">
                <span className="wchip red">{k.baustelle || tt("Schicht")}</span>
                <span className="grow">{k.text}
                  {k.datum ? <span className="fns"> · {dateLabel(k.datum)}</span> : null}</span>
              </div>))}
          </div>
        </section>}

      {/* Bloc 4.3 : les Klärungen du LN-Managements — répondre ICI, la
          réponse reste rattachée à la Schicht. */}
      {darf && offeneFragen.length > 0 &&
        <section className="sec">
          <div className="sec-h"><span className="sec-n">{secIkone("❓")}</span>
            <span className="sec-t">{tt("KLÄRUNGEN DES LN-MANAGEMENTS")} ({offeneFragen.length})</span></div>
          <div className="sec-b">
            {offeneFragen.map((k) => (
              <div key={k.id} className="ln-panel" style={{ marginBottom: 8 }} data-anker="einsatzleiter-durch-klaerung-ln" data-id={k.id}>
                <div className="fns"><b>🚧 {k.baustelle || `${k.ref.weekTag} · Kasten ${k.ref.bi + 1}`}</b>
                  {" · "}{k.von} · {new Date(k.createdAt).toLocaleString(undefined, { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })} <KlaerungFristChip k={k} /></div>
                <div style={{ marginTop: 4 }}>❓ {k.frage}</div>
                {antwortFuer === k.id
                  ? <div className="rowbtns no-print" style={{ marginTop: "var(--sp-2)" }}>
                      <textarea className="inp grow" rows={2} placeholder={tt("Antwort — sie bleibt an der Schicht")}
                        value={antwortTxt} onChange={(e) => setAntwortTxt(e.target.value)} />
                      <button className="btn-mini" onClick={async () => {
                        try { await klaerungRepository.antworten(k.id, antwortTxt, akteur);
                          setAntwortFuer(null); setAntwortTxt("");
                          toast && toast(tt("Beantwortet — das LN-Management ist benachrichtigt.")); }
                        catch (e) { toast && toast(e.message, "err"); }
                      }}>{tt("Antworten")}</button>
                      <button className="linkbtn" onClick={() => setAntwortFuer(null)}>{tt("Abbrechen")}</button>
                    </div>
                  : <button className="btn-mini no-print" style={{ marginTop: "var(--sp-2)" }}
                      onClick={() => { setAntwortFuer(k.id); setAntwortTxt(""); }}>💬 {tt("Antworten")}</button>}
              </div>))}
          </div>
        </section>}
      {/* Bloc 13 : les Klärungen du LOHNBÜROS — répondre ici, la réponse
          revient sur le cas (« Antwort erhalten ») et le Lohn est prévenu. */}
      {darf && lohnFragen.length > 0 &&
        <section className="sec">
          <div className="sec-h"><span className="sec-n">{secIkone("⚖")}</span>
            <span className="sec-t">{tt("KLÄRUNGEN DES LOHNBÜROS")} ({lohnFragen.length})</span></div>
          <div className="sec-b">
            {lohnFragen.map((f) => (
              <div key={f.id} className="ln-panel" style={{ marginBottom: 8 }} data-anker="einsatzleiter-durch-klaerung-lohn" data-id={f.id}>
                <div className="fns"><b>{f.name}</b>{f.schicht ? <> · 🚧 {f.schicht}</> : null}
                  {" · "}{f.von} · {new Date(f.frageTs || f.createdAt).toLocaleString(undefined, { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</div>
                <div className="fns" style={{ marginTop: 2 }}>⚖ {f.grund}</div>
                <div style={{ marginTop: 4 }}>❓ {f.frage}</div>
                {lohnAntwortFuer === f.id
                  ? <div className="rowbtns no-print" style={{ marginTop: "var(--sp-2)" }}>
                      <textarea className="inp grow" rows={2} placeholder={tt("Antwort — sie bleibt am Fall")}
                        value={lohnAntwortTxt} onChange={(e) => setLohnAntwortTxt(e.target.value)} />
                      <button className="btn-mini" onClick={async () => {
                        try { await lohnKlaerungRepository.antworten(f.id, lohnAntwortTxt, akteur);
                          setLohnAntwortFuer(null); setLohnAntwortTxt("");
                          toast && toast(tt("Beantwortet — das Lohnbüro ist benachrichtigt.")); }
                        catch (e) { toast && toast(e.message, "err"); }
                      }}>{tt("Antworten")}</button>
                      <button className="linkbtn" onClick={() => setLohnAntwortFuer(null)}>{tt("Abbrechen")}</button>
                    </div>
                  : <button className="btn-mini no-print" style={{ marginTop: "var(--sp-2)" }}
                      onClick={() => { setLohnAntwortFuer(f.id); setLohnAntwortTxt(""); }}>💬 {tt("Antworten")}</button>}
              </div>))}
          </div>
        </section>}
      <section className="sec" data-anker="df.schichten">
        <div className="sec-h"><span className="sec-n">{secIkone("✓")}</span>
          <span className="sec-t">{tt("DURCHFÜHRUNG DER SCHICHTEN")}</span>
          <span className="sec-act">
            <button className={"btn-ghost sm" + (filter === "offen" ? " on" : "")} data-anker="df.filter-offen" onClick={() => setFilter("offen")}>
              {tt("Nur offene")}</button>
            <button className={"btn-ghost sm" + (filter === "alle" ? " on" : "")} onClick={() => setFilter("alle")}>
              {tt("Alle")}</button>
          </span></div>
        <div className="sec-sub">{tt("Nach der Schicht: hat der Mitarbeiter sie tatsächlich geleistet? Das ist NICHT die Bestätigung (Zusage vorher), sondern die Feststellung danach. Eine nicht durchgeführte Schicht wird nicht vergütet.")}</div>
        <div className="sec-b">
          {!befundeDa ? (df.laedt ? <div className="hint">{tt("Lädt …")}</div> : null) : <div className="kpis">
            <Kpi l="Beendet" sub="Einsätze dieser Woche, je Person gezählt" v={df.bilanz.faellig} titel="Alle Schichten zeigen" onOpen={() => setFilter("alle")} />
            <Kpi l="Noch offen" v={df.bilanz.offen} c={df.bilanz.offen ? C.amber : C.green} titel="Nur offene zeigen" onOpen={() => setFilter("offen")} />
            <Kpi l="Durchgeführt" v={df.bilanz.durchgefuehrt} c={C.green} />
            <Kpi l="Nicht durchgeführt" v={df.bilanz.nichtDurchgefuehrt} c={df.bilanz.nichtDurchgefuehrt ? C.red : C.ink} />
          </div>}
          {/* Décision 08.08 : les annulées quittent la liste — mais elles se
              disent, sinon la liste passerait pour complète. */}
          {df.abgesagt.length > 0 && (
            <div className="fns" style={{ marginTop: "var(--sp-2)" }}>
              🚫 {df.abgesagt.length} {tt(df.abgesagt.length === 1 ? "Schicht storniert oder ausgefallen, hier ist nichts festzustellen" : "Schichten storniert oder ausgefallen, hier ist nichts festzustellen")}
              {": "}{[...new Set(df.abgesagt.map((z) => z.name))].join(", ")}
            </div>
          )}
          {darf && befundeDa && df.bilanz.offen > 0 &&
            <div className="kf-lt-akt no-print" style={{ marginTop: "var(--sp-2)" }}>
              <button className="bst-ok" data-anker="df.alle-bestaetigen" disabled={df.busy || !machbareOffene.length} title={machbareOffene.length ? "" : tt(keineOffenText)} onClick={() => alleBestaetigen()}>
                {/* §5.2 : le compte annonce ce qui sera VRAIMENT fait — les
                    Schichten d'un mois clos en sont exclues, promettre 22 et
                    en faire 0 serait pire que de ne rien proposer. */}
                ✓ {tt("Alle offenen als durchgeführt bestätigen")} ({machbareOffene.length})
              </button>
              <span className="fns" data-testid="df-alle-hinweis">{tt(machbareOffene.length ? "Nur die Ausnahmen danach einzeln erfassen." : keineOffenText)}</span>
            </div>}
        </div>
      </section>

      {befundeDa && <AbgleichImBlock zeilen={df.liste} machbar={machbareOffene} ist={ist} anwesen={anwesen} week={week}><DurchfuehrungAbgleichPanel zeilen={df.liste} machbar={machbareOffene} ist={ist} anwesen={anwesen} darf={darf} df={df} week={week} akteur={akteur} maIdVon={maIdVon} toast={toast} /></AbgleichImBlock>}<section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("📋")}</span>
          <span className="sec-t" data-anker="df.zeilen">{tt("BEENDETE SCHICHTEN")}{befundeDa ? ` (${sichtbar.length})` : ""}</span>{filter && filter.nur ? <span className="sec-act"><button className="btn-ghost sm" data-anker="df.nur-weg" onClick={() => setFilter("offen")}>{tt("Alle offenen zeigen")}</button></span> : null}</div>
        <div className="sec-b">
          {df.laedt && <div className="hint">{tt("Lädt …")}</div>}
          {befundeDa && !sichtbar.length &&
            <LeerOderFehlerSchalter quelle={DURCH_KEY}><div className="empty">{filter === "offen"
              ? tt("Nichts offen — alle beendeten Schichten sind erfasst.")
              : tt("Noch keine Schicht dieser Woche ist beendet.")}</div></LeerOderFehlerSchalter>}

          {(befundeDa ? sichtbar : []).map((z) => {
            const m = durchMeta(z.status);
            const offenAusfall = ausfallFuer === zeilenId(z);
            const krankTag = krankFrageVon(z); const fragt = !!krankTag && !krankTag.antwort && darf && !imAbschluss(z); return (
              <div key={zeilenId(z)} data-anker="df.zeile" data-such-key={dfSchluessel(z)} className={"kf-item " + (z.status === "durchgefuehrt" ? "gruen"
                : z.status === "nicht_durchgefuehrt" ? "rot" : "")}>
                <div className="kf-item-h">
                  <b className="kf-item-t">👤 {z.name}</b>
                  {/* 04.09.2026, ronde RESPONSIVE — un nom de chantier composé
                      poussait cette ligne hors de la carte : la marge, le
                      `min-width:0` et la coupure du mot vivent maintenant dans
                      la règle `.kf-item-h>.kf-item-g`, qui connaît l'écran. */}
                  <span className="kf-item-g">
                    {tt(DAYS_S[z.tag])} {z.datum ? dateLabel(z.datum) : ""} · {z.uhrzeit || "—"} · 🛠 {z.baustelle}
                  </span>
                  <span className={"kf-chip " + m.chip}>{m.ic} {tt(m.label)}</span>
                </div>{z.status === "offen" && abwesend(z) && !krankTag && <div className="kf-item-z" data-testid="df-abwesend"><span className="fns">⚠ {tt("Laut genehmigtem Antrag an diesem Tag abwesend")}</span></div>}{z.unbestaetigt && <div className="kf-item-z" data-testid="df-unbestaetigt"><span className="fns">⚠ {tt("Schicht nicht bestätigt – Lohn erst nach Bestätigung")}</span></div>}{/* W3 · 27.10 (coordinateur) : le Konstat reste permis, mais la paie suit la MÊME règle que l'Abrechnung (porte de confirmation, woche.js:877) — le board le dit */}{/* HOTFIX 10.11.2026 (Proprietaire) : « quand on clique qu il a durchgeführt la Schicht ses heures ne sont pas comptées » — un REFUS ne se lève pas par le constat ; il se corrige ici, avec motif, et la paie suit. */}{(() => { const bst = best.statusMap.get(z.id); return bst && bst.st === "abgelehnt" ? <AblehnungKorrigieren week={week} einsatz={z} status={bst} drole={drole} toast={toast} schreibRechte={schreibRechte || (sd && sd.schreibrechte) || null} onKorrigiert={() => best.refresh()} /> : null; })()}

                {krankTag ? <KrankAmTag z={z} frageStand={krankTag} fragt={fragt} busy={df.busy} setze={krankSetze} bestaetigtMit={bestaetigtMit(z)} zeileText={zeileText} monatZu={imAbschluss(z) ? krankMonatZu(isoDay(z.datum).slice(0, 7), { drole, schreibRechte, onMonat }) : null} /> : null}{z.status === "nicht_durchgefuehrt" &&
                  <div className="kf-item-z">
                    <span>⛔ {tt(grundLabel(z.grundId)) || tt("Nicht durchgeführt")}
                      {z.notiz ? ` · 📝 „${z.notiz}“` : ""}</span>
                    {herkunftText(z) && <span className="fns">· {herkunftText(z)}</span>}
                  </div>}
                {z.status === "durchgefuehrt" && herkunftText(z) &&
                  <div className="kf-item-z"><span className="fns">{tt("Erfasst von")} {herkunftText(z)}</span></div>}

                {darf &&
                  <div className="kf-lt-akt no-print">
                    {z.status !== "durchgefuehrt" && !fragt &&
                      <button className="bst-ok" data-anker="df.durchgefuehrt" disabled={df.busy}
                        title={imAbschluss(z) ? tt("Abgeschlossener Monat — Grund angeben") : ""}
                        onClick={() => (imAbschluss(z)
                          ? (monatZuVorab(isoDay(z.datum)) ? (toast && toast(monatZuVorab(isoDay(z.datum)), "err")) : (setKorrFuer(korrFuer === zeilenId(z) ? null : zeilenId(z)), setKorrGrund("")))
                          : hakenSetzen(z, { setze, zeileText }))}>
                        ✓ {tt("Durchgeführt")}{imAbschluss(z) ? " 🔒" : ""}
                      </button>}
                    {z.status !== "nicht_durchgefuehrt" && !fragt &&
                      <button className="btn-ghost sm" data-anker="df.nicht-durchgefuehrt" disabled={df.busy}
                        onClick={() => { setAusfallFuer(offenAusfall ? null : zeilenId(z)); setNotiz(""); setGrundId(""); /* MOD-DF-1111 ② : le motif repart VIDE à chaque ouverture (S-072) — celui d'une autre ligne ne se propose pas */ }}>
                        ✗ {tt("Nicht durchgeführt")}
                      </button>}
                    {/* ============================================================
                        14.10.2026, ANC3 — TROIS NOMS POUR UN SEUL BOUTON, ET LA
                        PLACE N'EST QUE DE DEUX.
                        Deux fiches du Drehbuch nomment CE geste :
                        `einsatzleiter-durch-zuruecknehmen` (2 cit., V3) et
                        `chefin-durchfuehrung` (1 cit., V3) — l'extraction le dit
                        elle-même : « MÊME ENDROIT, une seule pose sert les deux
                        noms de fiche ». Et le bouton porte DÉJÀ
                        `data-anker="df.zuruecknehmen"`, que le Drehbuch cite (1
                        fichier) et que le Tutorial du Teamleiter vise : on ne la
                        renomme donc pas.
                        Un élément ne porte qu'un `data-anker`. Les deux noms
                        neufs se posent donc ainsi :
                          · l'enveloppe `.jt-tor` (display:contents, aucune boîte)
                            porte `einsatzleiter-durch-zuruecknehmen`, le plus
                            cité, au schéma K16 ;
                          · le bouton gagne `data-testid="chefin-durchfuehrung"` —
                            `code-anker.mjs` relève `data-anker` ET `data-testid`
                            littéraux comme ancres du code (« les seuls que Chrome
                            trouvera »), et c'est l'unique emplacement qui reste
                            sans toucher à ce qui est déjà consommé.
                        ============================================================ */}
                    {z.status !== "offen" &&
                      <div className="jt-tor" data-anker="einsatzleiter-durch-zuruecknehmen" data-id={zeilenId(z)}>
                      <button className="linkbtn" data-anker="df.zuruecknehmen" data-testid="chefin-durchfuehrung" disabled={df.busy} onClick={() => feststellungZuruecknehmen(z)}>
                        <span data-anker="durchfuehrung.krank-df-zuruecknehmen">↩ {tt("Feststellung zurücknehmen")}</span>{/* T41 ba04-8 (K7, décision M4) : l'ancre du retrait de la Krankmeldung krank-df — même geste, aucun changement d'écran */}
                      </button>
                      </div>}
                  </div>}

                {/* §5.2 — la correction d'un mois clos : un motif, et elle
                    entre au Verlauf sous son nom (späte Korrektur / Nachtrag). */}
                {korrFuer === zeilenId(z) &&
                  <div className="kf-lt-form no-print">
                    <label className="kf-k">🔒 {tt("Korrektur in einem abgeschlossenen Monat — Grund ist Pflicht")}</label>
                    <StabilesFeld mehrzeilig className="inp" rows={3} value={korrGrund}
                      placeholder={tt("Warum wird das nachträglich geändert?")}
                      onChange={(e) => setKorrGrund(e.target.value)} />
                    <div className="kf-lt-akt">
                      <button className="bst-ok" disabled={df.busy || !korrGrund.trim()}
                        onClick={async () => {
                          if (!await setze(z, "durchgefuehrt", { notiz: korrGrund.trim() })) return;   // MOD-DF-1111 ③
                          setKorrFuer(null); setKorrGrund("");
                        }}>✓ {tt("Korrektur speichern")}</button>
                      <button className="linkbtn" onClick={() => setKorrFuer(null)}>{tt("Abbrechen")}</button>
                    </div>
                  </div>}

                {offenAusfall &&
                  <div className="kf-lt-form no-print">
                    <label className="kf-k" style={{ whiteSpace: "normal" }}>{tt("Grund (Pflicht — die Schicht wird nicht vergütet)")}</label>
                    <JosanWahl className="inp" value={grundId} onChange={(e) => setGrundId(e.target.value)}>
                      <option value="">{tt("— Grund wählen —")}</option>
                      {AUSFALL_GRUENDE.map((g) => <option key={g.id} value={g.id}>{tt(g.label)}</option>)}
                    </JosanWahl>
                    <StabilesFeld mehrzeilig className="inp" rows={3} value={notiz}
                      placeholder={tt("Ergänzung (optional) — z. B. „telefonisch um 06:40 abgemeldet“")}
                      onChange={(e) => setNotiz(e.target.value)} />
                    <div className="kf-lt-akt">
                      {/* Le bouton dit CE QUI MANQUE au lieu d'attendre le clic
                          pour le reprocher — un motif part au Mitarbeiter et
                          dans sa note, il se choisit les yeux ouverts. */}
                      {/* S38 — SOURCE UNIQUE : le libellé du bouton porte déjà
                          la phrase du refus ; l'infobulle reprend la MÊME. */}
                      <button className="bst-ok" disabled={df.busy || !grundId}
                        title={!grundId ? tt("Zuerst einen Grund wählen") : ""}
                        onClick={() => ausfallSpeichern(z)}>
                        ✓ {grundId ? tt("Speichern & Mitarbeiter informieren") : tt("Zuerst einen Grund wählen")}
                      </button>
                      <button className="linkbtn" onClick={() => setAusfallFuer(null)}>{tt("Abbrechen")}</button>
                    </div>
                  </div>}
              </div>
            );
          })}
        </div>
      </section>
      {/* Bloc 7 (mission 48) : Planung ⇄ tatsächliche Durchführung — le
          comparatif complet, les corrections et la décision finale. */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("⚖")}</span>
          <div><div className="sec-t">{tt("PRÄSENZ-KONTROLLE — PLAN ⇄ REALITÄT")}</div>
            <div className="sec-sub">{tt("Wer war wirklich da · Ersatz · echte Zeiten · Abweichungen — bestätigen und abschließen.")}</div></div></div>
        {/* `sec-b` : la respiration commune a toutes les sections. */}
        <div className="sec-b">
          <PraesenzKontrolle week={week} drole={drole} ist={ist} anwesen={anwesen}
            setIst={setIst} setAnwesen={setAnwesen} mutiereAnwesen={mutiereAnwesen} toast={toast}
            schreibRechte={schreibRechte || (sd && sd.schreibrechte) || null}/>
        </div>
      </section>
    </div>
  );
}

// ============================================================
//  13.11.2026 · FAUTE-A2-partiels-10 — ✗ → ✓ EST AUSSI UN RETOUR SUR UN
//  CONSTAT DE PAIE. A1-8 (feststellungZuruecknehmen) : défaire un constat
//  tranché, « dans les deux sens », demande un motif. ✗→offen le demandait ;
//  ✗→✓ (qui repaie la Schicht et retire la note et la cloche) partait sur un
//  clic, Verlauf `grund: null`. Interrupteur
//  read_from["durchfuehrung.haken_mit_grund"] = "an"
//  (docs/schalter/durchfuehrung-haken-mit-grund.md). Absent = AUS : le même
//  appel qu'avant, mot pour mot. Une ligne « offen » ne change jamais.
//  Écrit en fin de fichier : ses numéros de ligne sont cités ailleurs.
// ============================================================
export const HAKEN_MIT_GRUND_SCHALTER = "durchfuehrung.haken_mit_grund";
export const hakenMitGrundAn = () => { try { return schalterAn(HAKEN_MIT_GRUND_SCHALTER); } catch { return false; } };
export async function hakenSetzen(z, { setze, zeileText, frageFn = frage }) {
  if (!z || z.status !== "nicht_durchgefuehrt" || !hakenMitGrundAn()) return setze(z, "durchgefuehrt");
  const a = await frageFn({
    titel: tt("Schicht doch als durchgeführt festhalten?"),
    text: zeileText(z),
    details: tt("Die Schicht wird wieder vergütet. Die Feststellung „nicht durchgeführt“ und ihr Grund fallen weg."),
    gefahr: true,
    eingabe: { label: "Grund (Pflicht)", pflicht: true, mehrzeilig: true },
    okLabel: tt("Durchgeführt festhalten"),
  });
  if (!a || !a.ok || !String(a.text || "").trim()) return false;
  return setze(z, "durchgefuehrt", { notiz: String(a.text).trim() });
}
