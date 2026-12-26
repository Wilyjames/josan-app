// ============================================================
//  MonatsAbschluss — fermer le mois, et le tenir fermé.
//
//  P8. Le panneau vit dans l'écran du Lohn-Monat : c'est là que les chiffres
//  se forment, donc c'est là qu'on les arrête. Trois états, trois messages :
//    · le mois n'est pas prêt → on dit CE QUI manque, point par point ;
//    · il est prêt → on ferme, et on garde la photo ;
//    · il est fermé → on montre la photo, et l'écart s'il a bougé.
// ============================================================
import { FolgenLohnTor } from "../../zwillingFolgen/FolgenTor.jsx"; import { useState, useRef } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx"; import { lohnMineurAn, LOHN_MINEURS } from "../../../lib/lohnMineurs.js";   // D1 (13.11) : lohn:glocken_nur_lohn
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { tt } from "../../../i18n.js";
import { lesbar } from "../../../lib/farbeLesbar.js";
import { euroTausend as euro, euroOderStrich } from "../../../lib/format.js";   // 04.11.2026 · AUD-D16-G5-004 : l'euro des écrans Lohn porte son point de milliers
import { C } from "../../../styles.js"; import { leseZustand } from "../../../lib/leseZustand.js"; import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx"; import { useLeseFehler, quelleNeuLaden } from "../../../lib/leseFehlerHook.js";
// 04.09.2026 — RÈGLE (1) DE PROPRIETAIRE (13 h 30) : « avant un acte qui peut être
// très important, on doit demander si elle est sûre ET dire que c'est
// irréversible ». Fermer un mois de paie est l'exemple que la règle cite mot
// pour mot, et le module `abschluss` n'importait même pas `frage` (audit
// bestaetigung-kacheln A1-2, § E point 2). Il l'importe maintenant.
import { frage } from "../../../lib/frage.js"; import { logEreignis, verlaufAkteur, akteurPerson } from "../../../lib/verlauf.js"; import { lohnAusgleich, abschlussVorher, ausgezahltFrageNoetig, nachtragGleichtAus, nurNachtrag } from "../../lohn/lohnAusgleich.js"; import { schalterAn } from "../../../lib/schalterKarte.js";   // LN-ABGLEICH : bereits ausgezahlt / Ausgleich
import { rechteDienst } from "../../../lib/dienste.js"; import { q2An } from "../../zwillingRegler/q2/schalter.js"; import AbschlussHindernisse from "../../zwillingRegler/q2/AbschlussHindernisse.jsx";   // Z1 Q2 6.L4 (zwilling:q2_konzept_1213 ; AUS : rien)
import "./monatZiele.css";   // M3.css-cibles-app (12.11.2026, wagon W7) : flèches ‹ › du mois ≥ 44 px en tactile
import { DROLE_LABEL, schreibRollen } from "../../../lib/roles.js"; import { wiederOeffnenText, grundBeiErzwungen, schliessenNotiz, nurEinmal, feldFuerMonat, verlaufWarnung, nachRefus } from "../dialogTexte.js";   // 17-M1/M2/M3
import { abschlussRepository, archivMeldung, ABSCHLUSS_KEY } from "../repository.js"; import { pfaendungFesthalten } from "../../lohn/pfaendung.js";
import { schnappschuss, abweichungZumSchnappschuss, abschlussFehlerText, stundenText,
  // S99 (06.09) : « quels mois sont fermés ? » — voir le bloc du même nom
  // plus bas, et `logic.js`.
  geschlosseneMonate } from "../logic.js";
import { monthLabel, heuteIso, berlinDatum, berlinZeit } from "../../../lib/dates.js"; import { monatLaeuftNoch, abschliessbarAb } from "../logic.js"; import { lohnkostenBeimAbschluss, LOHNKOSTEN_QK } from "../../statistik/lohnkosten.js";   // AUD-D16-G5-002 · T41 P33 (A4)

// 16.10.2026 · BUGS-947 S089-2 — le format des heures vit en logique pure
// (`stundenText`) : il se trompait d'une heure entiere dans le negatif, et un
// format d'heures est une regle que le JSX ne doit pas tenir tout seul.
const std = stundenText;

// Chaque point de contrôle sait OÙ ses cas sont regroupés et traitables.
// Un chiffre « 6 offen » qu'on ne peut pas ouvrir oblige à chercher soi-même
// où sont ces six — et on ne cherche pas, on ferme le mois quand même.
const ZIEL = {
  bestaetigt: { view: "unbest", wo: "Bestätigungen" },
  // Les Ist-Zeiten à trancher sont regroupées dans le Cockpit
  // (« IST-ZEITEN BESTÄTIGEN »), pas dans la Durchführung.
  ist: { view: "cockpit", wo: "Cockpit — Ist-Zeiten bestätigen" },
  belege: { view: "fuel", wo: "Kraftstoff" },
  ln: { view: "ln", wo: "Leistungsnachweise" },
  kosten: { view: "statzuord", wo: "Kosten-Zuordnung" },
  // ------------------------------------------------------------
  //  06.09.2026 — S99 (KONF2) · DEUX CHIFFRES QUI NE DISAIENT PAS OÙ.
  //
  //  `abschlussPruefung` rend SEPT points ; cette table en connaissait CINQ.
  //  Les deux plus récents — `lohnpruefung` (n°236, les blocages du
  //  Prüfassistent) et `klaerung` (les cas de paie encore en discussion) —
  //  tombaient dans le `else` : un `<b>N offen</b>` nu, sans un mot sur
  //  l'endroit où sont ces N. C'est exactement ce que le commentaire
  //  ci-dessus interdit, et c'est ce que la confirmation a lu à l'écran :
  //  chip « 5 OFFEN », mais seulement DEUX flèches ouvrables
  //  (« 1 offen → », « 2 offen → »).
  //
  //  ILS NE PORTENT PAS DE `view`, ET C'EST VOULU. Leurs cas ne vivent pas
  //  dans une autre vue : ils sont sur CET écran — le Prüfassistent est le
  //  panneau du haut (`PruefassistentPanel`), les Klärungen sont un onglet
  //  du même écran (`seg === "klaerung"`). Une flèche qui « navigue » vers
  //  l'endroit où l'on est déjà ment ; un NOM, lui, suffit à ne plus
  //  chercher. Sans `view`, `oeffenbar` reste faux : aucun bouton mort.
  //  Les deux mots sont ceux que l'app emploie déjà (« PRÜFASSISTENT »,
  //  « Klärungen ») — aucune clef neuve au dictionnaire.
  // ------------------------------------------------------------
  lohnpruefung: { wo: "PRÜFASSISTENT" },
  klaerung: { wo: "Klärungen" },
};

// 03.09.2026 — PROPRIETAIRE TRANCHE (Q30). La trace de cloture nommait DEUX profils
// en dur : « Lohnbuchhaltung » si le profil etait lohn, « Geschaeftsfuehrung »
// sinon. Depuis que la matrice est reglable, d autres profils franchissent la
// porte — et le journal les rangeait tous sous un nom qui n etait pas le leur.
// La table des libelles en connait quatorze : on ecrit celui qui a agi.
const akteurName = (drole) => akteurPerson(verlaufAkteur()) || tt(DROLE_LABEL[drole] || "Geschäftsführung");   // FAUTE-A2-partiels-28 (13.11) : geschlossenVon / wiedergeoeffnetVon portent la PERSONNE de la session (« mit deinem Namen ») ; le libellé du rôle seulement à défaut

export default function MonatsAbschluss({ monat, monatLabel, pruefung, lohnRes, drole, toast, goto, lohnkostenRechnen = null,   // T41 P33 (A4) : ({ vonMonat, bisMonat }) → lohnkostenJeBaustelle, fourni par qui tient les taux (abschluss:lohnkosten_beim_abschluss)
  // 02.09.2026 — decision de Proprietaire, les 245 : la surcharge de la matrice
  // (`stammdaten.schreibrechte`) entre par la porte, comme au Wochenplan
  // (App.jsx) et au Fuhrpark. Tant que l'écran parent ne la passe pas, `null`
  // = la règle standard : le comportement d'aujourd'hui, inchangé.
  schreibRechte = null,
  // ============================================================
  //  05.09.2026, S79 — LE MODE « ÉTAT & RÉOUVERTURE ».
  //
  //  Le panneau ne vivait QUE dans le Lohn-Monat (`lohnauto`), l'écran où les
  //  chiffres se forment. C'est juste pour FERMER : la clôture prend une photo
  //  du salaire, et une photo se prend là où le salaire se calcule. Ce n'est
  //  PAS juste pour ROUVRIR : rouvrir ne demande qu'un motif, et le droit
  //  `abschluss` est réglable dans la matrice (§14.2) — un Teamleiter à qui la
  //  Geschäftsführung donne ce droit n'avait AUCUNE entrée de menu qui mène à
  //  la porte. Mesuré à l'écran le 04.09 (S79, sonde `_s76-80-pilotage`) : le
  //  droit d'écriture est dynamique, la visibilité de l'écran était statique,
  //  et les deux ne se rencontraient jamais.
  //
  //  `nurZustand` rend le panneau SANS les chiffres du mois en cours : l'état
  //  (offen / geschlossen), la photo déjà prise, la porte de réouverture avec
  //  son motif obligatoire, et le renvoi vers le Lohn-Monat pour la clôture
  //  elle-même. Aucun droit n'est élargi : `darfSchliessen` reste le seul juge,
  //  et sans `lohnRes` on n'offre pas un bouton qui figerait une photo vide.
  // ============================================================
  nurZustand = false,
  // 05.11.2026 · LN-ABGLEICH : ein Monat der Liste « nach der alten Regel ausgezahlt » (`bezahltAlt`, sd.bereitsAusgezahltAlt)
  // photographiert beim ERSTEN Schließen « bereits ausgezahlt » = Brutto alt (`ausgleichEigen` = lohnAusgleichBauer(...).eigen(monat)),
  // sonst ginge der Ausgleich alt → neu mit der Photo verloren (lohnAusgleich.js#abschlussVorher).
  ausgleichEigen = null, bezahltAlt = null, abzugSperre = null, planTor = null, planHinweis = "", standFrisch = null, frageLive = null }) {   // M3 08.12 (audit Lohn n°11) : `abzugSperre` = { art, text, detail } tant que les retenues du mois ne sont pas lues (lohn/abzugSperre.js) — la photo partirait sans elles ; null = rien ne change
  const [busy, setBusy] = useState(false); const [archivStand, setArchivStand] = useState(null); // AUDIT 17-H2 : les livres du mois après la clôture (`archivFolgen`)
  const [grundSatz, setGrundSatz] = useState(null); const grund = feldFuerMonat(grundSatz, monat, ""); const setGrund = (wert) => setGrundSatz({ monat, wert });   // 11.11.2026 · mod-abschluss F5 : le motif et le formulaire appartiennent à LEUR mois (le panneau n'est pas remonté quand on change de mois)
  const [offenSatz, setOffenSatz] = useState(null); const oeffnenOffen = feldFuerMonat(offenSatz, monat, false); const setOeffnenOffen = (wert) => setOffenSatz({ monat, wert }); const [zahltSatz, setZahltSatz] = useState(null); const ausgezahlt = feldFuerMonat(zahltSatz, monat, null); const geste = useRef(false);   // rev 11.11 : un double tap ne pose pas deux questions (busy ne tombe qu'APRÈS la question)

  // §14.2 — fermer un mois est un droit comme un autre : il se lit et se
  // regle dans la matrice, il ne se recopie pas dans un composant.
  //
  // 02.09.2026 — decision de Proprietaire, les 245 : l'écran LIT LE RÉGLAGE.
  // L'ancienne règle — `rechteDienst.darf("abschluss", drole || "")`, sans le
  // troisième argument — remplacée ici : elle rendait la matrice réglable
  // pour rien. La GF ajoutait la Verwaltung au domaine, l'écran gardait le
  // bouton caché ; elle retirait la Lohnbuchhaltung, le bouton restait
  // affiché. Le dépôt juge maintenant la même surcharge (repository.js) —
  // les deux étages disent enfin la même chose.
  const lf = useLeseFehler(ABSCHLUSS_KEY), ohneRecht = !!(lf && lf.abgelehnt);   // A4 26.12. : der Teamleiter liest den Stand nicht, die offenen Punkte des Monats schon ; er sieht sie wieder, wie am 22.12.
  const darfSchliessen = !ohneRecht && rechteDienst.darf("abschluss", drole || "", schreibRechte);

  // TanStack Query plutôt qu'un useEffect + setState : c'est le mécanisme de
  // la maison pour lire, et il ne déclenche pas de rendu en cascade.
  const q = useQuery({
    queryKey: ["abschluss", monat],
    queryFn: () => abschlussRepository.fuerMonat(monat),
  });
  const ab = q.data || null;
  const laedt = q.isLoading;
  const laden = () => queryClient.invalidateQueries({ queryKey: ["abschluss"] });

  const geschlossen = !!(ab && ab.status === "geschlossen");
  const zahltFrage = schalterAn("lohn:schon_ausgezahlt_frage_1224") && ausgezahltFrageNoetig(ab);   // D1 (24.12, COORD4) : sans la réponse, le mois suivant retenait deux fois une correction
  const abweichung = ab && ab.schnappschuss && !abzugSperre   // A5 (23.12.2026) : une semaine ou une retenue non lue n'est pas « verändert seit dem Abschluss »
    ? abweichungZumSchnappschuss(ab.schnappschuss, lohnRes) : null;

  // ============================================================
  //  06.09.2026 — S99 (KONF2) · LE REGISTRE ENTIER, PAS LE SEUL MOIS AFFICHÉ.
  //
  //  Le panneau ne lisait QUE `fuerMonat(monat)` : debout dessus, on savait
  //  l'état d'UN mois et de pas un autre. La confirmation du 05.09 l'a payé
  //  cher — le mesureur, sur cet écran même, a dû écrire « aucun mois réel
  //  n'est actuellement clos » en le déduisant du seul mois qui s'affichait,
  //  et les quatre refus de S99 (LN re-zuordnen ×2, Rückzahlung solder,
  //  Bestätigung) sont restés inconfirmables faute de savoir OÙ était un mois
  //  clos. La carte entière est déjà lue ailleurs sous cette même clef
  //  (`DurchfuehrungBoard` l.92, `PraesenzKontrolle` l.77) : une entrée de
  //  cache de plus, aucune requête de plus, et la clef `["abschluss"]` est
  //  celle que `laden()` invalide déjà — la ligne se rafraîchit toute seule
  //  après une clôture ou une réouverture.
  //
  //  MOTS : aucune clef neuve au dictionnaire (`i18n.auto.js` ne s'écrit pas
  //  depuis une vague de correction). « geschlossen » et « Monat » sont au
  //  catalogue dans les six langues ; la graphie des mois vient de
  //  `monthLabel`, qui suit déjà la langue active.
  // ============================================================
  const alleQ = useQuery({
    queryKey: ["abschluss"],
    queryFn: () => abschlussRepository.list(),
  });
  const andereGeschlossen = geschlosseneMonate(alleQ.data).filter((m) => m !== monat);

  // ============================================================
  //  04.09.2026 — RÈGLE (1) : ON DEMANDE, ET ON DIT QUE C'EST ENDGÜLTIG.
  //
  //  Le bouton fermait le mois de paie AU PREMIER CLIC. Rien n'était demandé,
  //  rien n'était dit : ni que les heures et les taux se verrouillent, ni que
  //  seule la Geschäftsführung peut rouvrir. `wort:"SCHLIESSEN"` parce que
  //  l'acte emporte le mois ENTIER de tous les hommes — le mot à taper est
  //  réservé, dit la doctrine, aux gestes qui emportent beaucoup.
  //
  //  « Trotzdem schließen » porte en plus le compte de points restés ouverts :
  //  fermer sur des points ouverts est un choix, il doit être fait les yeux
  //  ouverts. Sans `eingabe`, `frage()` rend un BOOLÉEN — d'où `if (!ja)`.
  // ============================================================
  const schliessen = async (erzwungen) => {
    if (monatLaeuftNoch(monat, heuteIso())) { toast && toast(`${tt("Monat schließen")} — ${tt("erst nach dem Monatsende möglich")}`, "err"); return; } if (abzugSperre) { toast && toast(tt(abzugSperre.text) + (abzugSperre.detail ? ` (${abzugSperre.detail})` : ""), abzugSperre.art === "fehler" ? "err" : undefined); return; }   // AUD-D16-G5-002 : la porte du geste, pas seulement le bouton · M3 08.12 n°11 : pas de photo sans les retenues
    if (planTor && !(await planTor("Monatsabschluss"))) return;   // A5 (23.12) : une semaine d'avant non lue se demande, elle ne bloque pas
    const altStand = abschlussVorher({ monat, abschluss: ab, bezahltAlt, eigen: ausgleichEigen });   // LN-ABGLEICH 05.11.2026 : erster Abschluss eines Monats « alte Regel » → bereits ausgezahlt = Brutto alt ; ohne Stand : verweigert, mit Grund
    if (altStand.sperre) { toast && toast(tt(altStand.sperre), "err"); return; }
    const offen = (pruefung && pruefung.offenGesamt) || 0;
    const ja = await frage({
      titel: `${tt("Monat")} ${monatLabel} ${tt("endgültig schließen?")}`,
      text: tt("Ein Schnappschuss des Lohnstands wird festgehalten."),
      details: <>{frageLive}{[
        tt("Danach sind Stunden, Sätze und Zuschläge dieses Monats gesperrt."),
        Array.isArray(bezahltAlt) && bezahltAlt.includes(monat) && !(ab && ab.schnappschuss) ? tt("Nach der alten Regel ausgezahlt: der Abschluss hält « bereits ausgezahlt » = Brutto alt je Person fest; der Ausgleich (neu − alt) bleibt für den ersten nicht ausgezahlten Folgemonat.") : "",   // LN-ABGLEICH 05.11.2026
        erzwungen && offen
          ? `${tt("Es sind noch")} ${offen} ${tt("Punkte offen — sie werden im Abschluss vermerkt.")}`
          : "",
        wiederOeffnenText(schreibRollen("abschluss", schreibRechte).map((r) => DROLE_LABEL[r] || r)),   // 17-M1 : die wirkliche Liste
      ].filter(Boolean).join("\n")}</>,
      gefahr: true,
      wort: "SCHLIESSEN", ...grundBeiErzwungen(erzwungen),   // 17-M3 : « trotzdem » nur mit Grund
      okLabel: tt("Monat schließen"),
    });
    const notiz = schliessenNotiz(ja, erzwungen); if (notiz === false) return;
    setBusy(true);
    try {
      const stand = standFrisch ? await standFrisch() : null;   // D2 (24.12) : la photo garde ce qui est vrai MAINTENANT ; un montant changé depuis le clic → rien n'est fermé, et l'écran le dit
      if (stand && (stand.anders || stand.sperre)) { toast && toast(stand.anders || tt(stand.sperre.text), "err"); setBusy(false); return; }
      const res = (stand && stand.res) || lohnRes;
      const nachtragZaehlt = schalterAn("lohn:nachtrag_ausgleich_1224");   // D1b : ce mois sera compensé par le suivant s'il change après la clôture
      const r = await abschlussRepository.schliessen({
        monat, akteur: akteurName(drole), rolle: drole,
        schreibRechte, hintergrund: true,
        erzwungen, notiz, schnappschuss: schnappschuss({ monat, lohnRes: res, pruefung, vorher: altStand.vorher, nachtragZaehlt }),   // LN-ABGLEICH : die neue Photo ERBT « bereits ausgezahlt » der ersten ; erster Abschluss eines Monats « alte Regel » : bereits ausgezahlt = Brutto alt
      }); await pfaendungFesthalten(monat, res, toast); const aus = lohnAusgleich({ monat, abschluss: altStand.abschluss, res }); if (aus && aus.summe.personen) { try { await logEreignis({ domaene: "lohn", aktion: "lohn_ausgleich_vorgemerkt", akteur: akteurName(drole), ref: monat, vorher: `${tt("bereits ausgezahlt")} ${euro(aus.summe.bereitsAusgezahlt)}`, nachher: `${tt("neu")} ${euro(aus.summe.neu)} · ${tt("Ausgleich im Folgemonat")} ${euro(aus.summe.ausgleich)}`, grund: (ab && ab.wiedergeoeffnetGrund) || null, details: { monat, summe: aus.summe, standVom: aus.stand.erstelltAm, standVorMonatsende: aus.stand.vorMonatsende, jeMitarbeiter: [...aus.jeMa.values()].map((z) => ({ name: z.name, maId: z.maId, bereitsAusgezahlt: z.bereitsAusgezahlt, neu: z.neu, ausgleich: z.ausgleich, azkBereitsAusgezahltStunden: z.azkBereitsAusgezahltStunden, azkBereitsAusgezahltEuro: z.azkBereitsAusgezahltEuro })) } }); } catch { /* die Spur macht die Schließung nicht ungeschehen */ } }   // LN-ABGLEICH (Inhaber « B ») : wieder geschlossen — was schon ausgezahlt war, was neu ist und was der Folgemonat ausgleicht, steht im Verlauf
      toast && toast(`🔒 ${monatLabel} ${tt("geschlossen")}`); const vw = verlaufWarnung(r); if (vw && toast) toast(vw, "err"); if (lohnkostenRechnen) lohnkostenBeimAbschluss(monat, lohnkostenRechnen).then((rs) => { const f = rs.find((x) => x.fehler); if (f) toast && toast(`${tt("Lohnkosten je Baustelle nicht hinterlegt")} (${f.key}): ${f.fehler}`, "warn"); if (rs.some((x) => x.geschrieben)) queryClient.invalidateQueries({ queryKey: LOHNKOSTEN_QK }); });   // TRANCHÉ 3 · T41 P33 (A4) : la photo du coût salarial se dépose à la clôture, sous abschluss:lohnkosten_beim_abschluss (AUS : rien)
      laden(); archivFolgen(r, monat, setArchivStand, toast); // AUDIT 17-H2 : les livres suivent sans tenir l'écran, et leur résultat se DIT
    } catch (e) { nachRefus(e, { toast, laden, text: abschlussFehlerText }); }   // 11.11.2026 · mod-abschluss F4 : après un refus on RELIT — le mois peut être déjà fermé (autre appareil, panne après le verrou)
    setBusy(false);
  };

  // ============================================================
  //  05.09.2026, S79 — ROUVRIR UN MOIS DE PAIE SE DEMANDE AUSSI.
  //
  //  La clôture pose la question depuis le 04.09 (règle (1) de Proprietaire) ; la
  //  RÉOUVERTURE, elle, partait au premier clic sur « Öffnen ». C'est pourtant
  //  le geste qui DÉVERROUILLE les heures, les taux et les suppléments de tout
  //  un mois pour tous les hommes — et depuis ce jour la porte est atteignable
  //  par tout profil que la matrice nomme, pas seulement par les trois du
  //  standard. On redit donc ce qui va se passer, motif compris, avant d'agir.
  //  Pas de `wort:` : le motif obligatoire est déjà la frappe qui engage.
  //
  //  LES MOTS SONT CEUX DU VOISIN, PAS DES NEUFS. `LohnBereich#freigabeZurueck`
  //  pose déjà la même question pour le même fait (« les heures et les taux
  //  redeviennent modifiables, ton nom et ton motif partent au Verlauf ») et sa
  //  phrase est traduite dans les cinq langues. On ne rouvre pas la paie
  //  autrement dans deux écrans, et le n°232 ne reçoit aucune clef muette.
  // ============================================================
  const oeffnen = async () => {
    const ja = await frage({
      titel: tt("Monat wieder öffnen"),
      text: `${monatLabel} · „${grund.trim()}“`,
      details: <>{lohnMineurAn(LOHN_MINEURS.GLOCKEN_NUR_LOHN) ? tt("Die Stunden und Sätze dieses Monats werden wieder änderbar. Der Vorgang steht mit deinem Namen und diesem Grund im Verlauf; die Lohnbuchhaltung wird benachrichtigt.") : tt("Die Stunden und Sätze dieses Monats werden wieder änderbar. Der Vorgang steht mit deinem Namen und diesem Grund im Verlauf; Geschäftsführung und Lohnbuchhaltung werden benachrichtigt.")}<FolgenLohnTor geste="oeffnen" daten={{ monat, abw: abweichung, ausgezahlt: zahltFrage ? ausgezahlt : null }} /></>,   // 17-M2 / m8 (07.11.2026, Wortlaut n°560 ②) : so meldet repository.js oeffnen (dispo:lohn ; der master sieht sie mit)
      gefahr: true,
      okLabel: tt("Öffnen"),
    });
    if (!ja) return;
    setBusy(true);
    try {
      const r = await abschlussRepository.oeffnen({ monat, grund, rolle: drole, schreibRechte,
        akteur: akteurName(drole), ...(zahltFrage ? { ausgezahlt } : {}) });
      toast && toast(tt("Monat wieder geöffnet")); const vw = verlaufWarnung(r); if (vw && toast) toast(vw, "err");   // TRANCHÉ 3
      setOeffnenOffen(false); setGrund(""); setZahltSatz(null);
      laden();
    } catch (e) { nachRefus(e, { toast, laden, text: abschlussFehlerText }); }   // mod-abschluss F4 : idem — « nicht geschlossen » = quelqu'un a déjà rouvert
    setBusy(false);
  };

  const lese = leseZustand([q]); const satzOhneRecht = ohneRecht ? <p className="hint" role="status" data-anker="abschluss.kein-recht">{tt("Ob der Monat offen oder geschlossen ist, weiß das Lohnbüro.")}</p> : null; if (ohneRecht && !pruefung) return <section className="sec"><div className="sec-b">{satzOhneRecht}</div></section>; if (!ohneRecht && (lese.zustand === "fehler" || lf)) return <section className="sec"><div className="sec-b"><LeseFehlerHinweis fehler className="hint" onErneut={() => Promise.all([quelleNeuLaden(ABSCHLUSS_KEY), lese.erneut()])} text={tt("Abschluss-Stand nicht lesbar — ob der Monat offen oder geschlossen ist, ist unbekannt.")} /></div></section>; if (laedt && !ohneRecht) return <section className="sec"><div className="sec-b"><div className="skel-karte" role="status" aria-busy="true" aria-label={tt("Lädt …")}><div className="skel skel-z lang" /><div className="skel skel-z mittel" /></div></div></section>; // W1-j (17-M5): Lesefehler ist kein offener Monat, beim Laden Skelett statt nichts

  return (
    <section className="sec">
      <div className="sec-h">
        <span className="sec-n">{secIkone(geschlossen ? "🔒" : "📋")}</span>
        <span className="sec-t">{tt("MONATSABSCHLUSS")} — {monatLabel}</span>
        <span className="grow" />
        {ohneRecht ? <span className="wchip">{tt("nur Lohnbüro")}</span> : geschlossen
          ? <span className="wchip" style={{ background: "var(--flaeche-tief)", color: "var(--st-ok)" }} data-anker="lohn-abschluss-zustand-geschlossen" data-id={monat}>
            ✓ {tt("geschlossen")}{ab.geschlossenVon ? " · " + ab.geschlossenVon : ""}</span>
          : pruefung && pruefung.bereit
            ? <span className="wchip" style={{ background: "var(--flaeche-tief)", color: "var(--st-ok)" }} data-anker="lohn-abschluss-zustand-bereit" data-id={monat}>{tt("bereit")}</span>
            // 05.09.2026, S79 : sans `pruefung` (mode `nurZustand`) le panneau
            // ne SAIT pas combien de points restent ouverts. Il disait
            // « — offen », un tiret qui se lit comme un chiffre manquant ; il
            // dit maintenant l'état qu'il connaît vraiment : le mois est ouvert.
            : <span className="wchip" style={{ background: "var(--flaeche-tief)", color: "var(--st-warn)" }} data-anker="lohn-abschluss-zustand-offen" data-id={monat}>
              {pruefung ? `${pruefung.offenGesamt} ${tt("offen")}` : tt("offen")}</span>}
      </div>
      <div className="sec-b">{satzOhneRecht}
        {/* S99 (06.09) — LES AUTRES MOIS FERMÉS, NOMMÉS ICI ET NULLE PART
            AILLEURS. La ligne se lit dans LES DEUX états du panneau : sur un
            mois ouvert elle dit où sont les verrous, sur un mois clos elle dit
            qu'il n'est pas seul. Elle ne paraît que s'il y en a — un mois
            ouvert dans une maison sans aucune clôture n'a rien à annoncer. */}
        {archivStand && archivStand.monat === monat && <ArchivHinweis stand={archivStand} />}{andereGeschlossen.length > 0 && (
          <div className="hint" title={andereGeschlossen.join(" · ")}>
            🔒 {tt("Monat")} {tt("geschlossen")}:{" "}
            {andereGeschlossen.map((m) => monthLabel(m) || m).join(" · ")}
          </div>
        )}
        {!geschlossen && (
          <>
            <div className="hint">
              {tt("Ein Monat, der nicht geschlossen wird, hört nie auf: jemand korrigiert später eine Schicht, und der bereits gezahlte Lohn stimmt nicht mehr mit dem überein, was die App zeigt. Beim Schließen wird ein Stand festgehalten — danach ist jede Abweichung sichtbar statt unbemerkt.")}
            </div>
            {pruefung && pruefung.punkte.map((p) => {
              const ziel = ZIEL[p.id];
              // `ziel.view` et non `ziel` : un point qui nomme sa place SANS
              // avoir de vue à soi (Prüfassistent, Klärungen — ils sont sur
              // cet écran) ne doit pas fabriquer un bouton qui appellerait
              // `goto(undefined)`.
              const oeffenbar = !!(p.offen && ziel && ziel.view && goto);
              return (
                <div key={p.id} className="drow">
                  {/* 04.09 (08 h), K-1923/K-1946 : l encre vient de la classe — le theme sombre a son jeton.
                      04.09 (20 h), ronde RESPONSIVE : la largeur de 20 px et la graisse partent aussi dans
                      la classe (`.ma-punkt`) — plus rien en px dans le JSX. */}
                  <span className={"ma-punkt " + (p.offen ? "amber" : "green")}>
                    {p.offen ? "•" : "✓"}</span>
                  <span className="b w150">{tt(p.label)}</span>
                  {p.offen
                    ? <>
                      {/* Ce qui est ouvert doit s'OUVRIR : le chiffre mène là où
                          ces cas sont regroupés et se traitent. */}
                      {oeffenbar
                        ? <button className="linkbtn" style={{ color: "var(--st-warn)", fontWeight: 800 }}
                          title={`${tt("Öffnen in")} ${tt(ziel.wo)}`}
                          onClick={() => goto(ziel.view)}>
                          {p.offen} {tt("offen")} →</button>
                        : <b style={{ color: lesbar(C.amber) }}>{p.offen} {tt("offen")}</b>}
                      <span className="fns">{tt(p.hinweis)}</span>
                      {/* S99 (06.09) : le LIEU se dit même quand il ne se
                          clique pas — un chiffre ouvert sans adresse est le
                          défaut que la table ci-dessus nomme. */}
                      {ziel && <span className="fns">· {tt(ziel.wo)}</span>}
                    </>
                    : <span className="fns">{tt("in Ordnung")}</span>}
                </div>
              );
            })}{q2An() ? <AbschlussHindernisse pruefung={pruefung} monat={monat} heute={heuteIso()} ziel={ZIEL} goto={goto} /> : null}{/* Z1 Q2 6.L4 : ce qui empêche de clore, par titulaire */}
            {/* 04.11.2026 · AUD-D16-G5-002 — Wortlaut (156) : la clôture suit le mois
                calendaire. Avant son dernier jour, ni « Monat schließen » ni « Trotzdem
                schließen » : on dit à partir de quand. */}
            {darfSchliessen && !nurZustand && monatLaeuftNoch(monat, heuteIso()) && (
              <div className="hint" data-anker="lohn-abschluss-monatsende" style={{ marginTop: 10 }}>
                🔒 {tt("Monat schließen")} — {tt("erst nach dem Monatsende möglich")} ({tt("ab")} {berlinDatum(abschliessbarAb(monat))})
              </div>
            )}
            {darfSchliessen && !nurZustand && !monatLaeuftNoch(monat, heuteIso()) && (
              <div className="kf-beleg-row" style={{ marginTop: 10 }}>
                {pruefung && pruefung.bereit
                  ? <button className="btn-prim" disabled={busy || !!abzugSperre} title={abzugSperre ? tt(abzugSperre.text) : undefined} data-anker="lohn-abschluss-schliessen" onClick={() => nurEinmal(geste, () => schliessen(false))}>
                    🔒 {tt("Monat schließen")}</button>
                  : <button className="btn-ghost" disabled={busy || !!abzugSperre} data-anker="lohn-abschluss-erzwungen" onClick={() => nurEinmal(geste, () => schliessen(true))}
                    title={abzugSperre ? tt(abzugSperre.text) : tt("Der Monat wird geschlossen, obwohl noch Punkte offen sind. Das wird festgehalten.")}>
                    🔒 {tt("Trotzdem schließen")}</button>}
                {pruefung && !pruefung.bereit && !abzugSperre &&
                  <span className="fns">{tt("Die offenen Punkte werden im Abschluss vermerkt.")}</span>}{abzugSperre && <span className={abzugSperre.art === "fehler" ? "hint rot" : "fns"} role={abzugSperre.art === "fehler" ? "alert" : undefined} data-testid="lohn-abschluss-abzug-sperre">{tt(abzugSperre.text)}</span>}{/* M3 08.12 n°11 */}
              </div>
            )}
            {/* 05.09.2026, S79 — ON NE FERME PAS UN MOIS SANS SA PHOTO. Ici les
                chiffres du mois ne sont pas calculés (`lohnRes` absent) : un
                bouton « schließen » figerait un instantané vide, exactement le
                cas dégradé que `repository.js:116-127` décrit et qu'on ne
                fabrique pas exprès. On dit donc OÙ la clôture se prend — avec
                les mots que l'app emploie déjà ailleurs, jamais une phrase
                neuve qui retomberait en allemand chez un lecteur turc (n°232). */}
            {darfSchliessen && nurZustand && (
              <div className="hint" style={{ marginTop: 10 }}>
                🔒 {tt("Monat schließen")} — {goto ? <button className="linkbtn" title={`${tt("Öffnen in")} ${tt("Lohn-Monat")}`} onClick={() => goto("lohnauto", { tab: "monat", monat })}>{tt("Öffnen in")} {tt("Lohn-Monat")} →</button> : <>{tt("Öffnen in")} {tt("Lohn-Monat")}</>}   {/* P068-D3 : le renvoi s’ouvre, comme celui des points ouverts */}
              </div>
            )}
          </>
        )}

        {/* ============================================================
            04.09.2026 — UN MOIS FERMÉ SANS PHOTO N'AVAIT PLUS DE SORTIE.

            CE QUI ÉTAIT MESURÉ : cette ligne exigeait `ab.schnappschuss` pour
            rendre TOUT le bloc du mois clos — les chiffres ET le bouton
            « Monat wieder öffnen ». Or le dépôt autorise explicitement une
            photo nulle (`repository.js:128` : `schnappschuss || (alt && alt
            .schnappschuss) || null`, cas décrit `:116-127` — refermé par un
            appelant nu, reprise après panne, mois fermé sans calcul de paie).
            Dans ce cas l'écran ne rendait RIEN : ni chiffre, ni écart, ni
            porte. Le mois de paie restait verrouillé pour toujours, et le seul
            geste qui le rouvre — `oeffnen`, motif obligatoire, trace n°158 —
            était inatteignable pour master, chefin et lohn à la fois.

            LA CONDITION SE COUPE EN DEUX : la photo ne commande plus que les
            CHIFFRES. Le mois clos, lui, rend toujours sa porte de retour.
            Aucune ligne de dépôt : la porte existait, l'écran la cachait.
            ============================================================ */}
        {geschlossen && (
          <>
            {ab.schnappschuss && ab.schnappschuss.lohn ? <>
            {/* 05.09.2026 — PREMIUM §5.3 : ces chiffres se comparent l'un à
                l'autre, donc ils sont à CHASSE FIXE. `lohn-summen` n'est qu'un
                ancrage de territoire — `kf-lt-betraege` reste en place. */}
            <div className="kf-lt-betraege lohn-summen" style={{ marginBottom: 8 }}>
              <div className="kf-lt-b"><span className="lbl" style={{ margin: 0 }}>{tt("Mitarbeiter")}</span>
                <b>{ab.schnappschuss.lohn.mitarbeiter}</b></div>
              <div className="kf-lt-b"><span className="lbl" style={{ margin: 0 }}>{tt("Netto-Stunden")}</span>
                <b>{std(ab.schnappschuss.lohn.netMin)}</b></div>
              <div className="kf-lt-b frei"><span className="lbl" style={{ margin: 0 }}>{tt("Brutto")}</span>
                {/* 02.09.2026, les 245 : une photo prise sans calcul de paie
                    n'a PAS de brut — `null`, plus le zéro d'autrefois. Un
                    « 0,00 € » serait un mensonge ; le tiret dit qu'on n'a pas
                    regardé. Même règle que le versé juste en dessous. */}
                <b>{euroOderStrich(ab.schnappschuss.lohn.brutto)}</b></div>
              {/* n°240 : ce que les hommes ont RÉELLEMENT touché ce mois-là.
                  Même libellé que la table du Lohn — un seul mot pour un seul
                  montant. Absent des photos prises avant le n°240 : on ne
                  fabrique pas un versé qu'on n'a pas figé. */}
              {ab.schnappschuss.lohn.auszahlung != null &&
                <div className="kf-lt-b frei"><span className="lbl" style={{ margin: 0 }}>{tt("Auszahlung €")}</span>
                  <b>{euro(ab.schnappschuss.lohn.auszahlung)}</b></div>}
              {ab.schnappschuss.rentabilitaet &&
                <div className="kf-lt-b"><span className="lbl" style={{ margin: 0 }}>{tt("Gewinn")}</span>
                  <b>{euro(ab.schnappschuss.rentabilitaet.gewinn)}</b></div>}
            </div>
            {ab.erzwungen &&
              <div className="hint" style={{ color: lesbar(C.amber) }}>
                ⚠ {tt("Beim Schließen waren noch")} {ab.schnappschuss.offenBeimSchliessen} {tt("Punkte offen.")}
                {ab.notiz ? ` „${ab.notiz}“` : ""}
              </div>}
            {/* n°240 — DEUX montants, donc DEUX écarts. Le brut peut ne pas
                bouger pendant que le versé bouge : un Abzug posé ou retiré
                après la clôture ne touche que le second. Chaque ligne ne
                s'affiche que si SON montant a bougé. */}
            {ab.schnappschuss && abzugSperre && abzugSperre.art === "fehler" && <div className="hint" role="alert" data-testid="lohn-abschluss-nicht-vergleichbar">⚠ {tt("Der Abschluss-Stand gilt. Der Vergleich mit heute fehlt, weil nicht alles geladen ist.")}</div>}{planHinweis && abweichung && abweichung.auffaellig && <div className="hint orange" role="alert" data-testid="lohn-abschluss-frueher">⚠ {tt("Eine frühere Woche ist nicht geladen. Der Unterschied kann davon kommen: erst neu laden, dann entscheiden.")}</div>}{abweichung && Math.abs(abweichung.differenz) >= 1 &&
              <div className="hint" style={{ color: lesbar(C.red), fontWeight: 700 }}>
                ⚠ {tt("Der Monat hat sich seit dem Abschluss verändert")}:
                {" "}{euro(abweichung.damals)} → {euro(abweichung.jetzt)}
                {" "}({abweichung.differenz > 0 ? "+" : ""}{euro(abweichung.differenz)}).
                {" "}{tt(nurNachtrag(ab) ? "Der Folgemonat gleicht den Unterschied aus." : "Bitte erklären oder Monat neu abschließen.")}
              </div>}
            {abweichung && abweichung.auszahlungDifferenz != null
              && Math.abs(abweichung.auszahlungDifferenz) >= 1 &&
              <div className="hint" style={{ color: lesbar(C.red), fontWeight: 700 }}>
                ⚠ {tt("Die Auszahlung hat sich seit dem Abschluss verändert")}:
                {" "}{euro(abweichung.auszahlungDamals)} → {euro(abweichung.auszahlungJetzt)}
                {" "}({abweichung.auszahlungDifferenz > 0 ? "+" : ""}{euro(abweichung.auszahlungDifferenz)}).
                {" "}{nachtragGleichtAus(ab, abweichung) ? tt("Der Folgemonat gleicht den Unterschied aus.") : tt("Bitte erklären oder Monat neu abschließen.")}
              </div>}
            {abweichung && !abweichung.auffaellig && (abweichung.damals != null || abweichung.auszahlungDifferenz != null) &&
              <div className="hint" style={{ color: C.green }}>
                ✓ {tt("Unverändert seit dem Abschluss.")}</div>}
            {/* Une photo prise avant le n°240 n'a pas de versé. Le dire, plutôt
                que de laisser croire que le ✓ vert couvre aussi ce montant. */}
            {abweichung && abweichung.auszahlungDamals == null &&
              <div className="fns" style={{ color: lesbar(C.amber) }}>
                {tt("Beim Abschluss wurde keine Auszahlung festgehalten — nur der Brutto-Vergleich ist möglich.")}</div>}
            </> : <div className="hint" style={{ color: lesbar(C.amber) }}>
              🔒 {tt("Monat geschlossen")}{ab.geschlossenVon ? " · " + ab.geschlossenVon : ""}
            </div>}

            {darfSchliessen && !oeffnenOffen &&
              <button className="linkbtn" data-anker="lohn-abschluss-oeffnen" data-testid="master-mois-reouvrir" data-id={monat} onClick={() => setOeffnenOffen(true)}>
                {tt("Monat wieder öffnen")}</button>}
            {darfSchliessen && oeffnenOffen && (
              <div className="kf-beleg-row" style={{ marginTop: 8 }}>
                {/* 04.09.2026 — RÈGLE (3), audit-felder B/territoire 2 (l.238) :
                    un motif qui rouvre un mois de paie mérite un vrai champ,
                    et une étiquette qui ne disparaît pas à la frappe. */}
                <label className="lbl grow" style={{ minWidth: 0 }}>
                  {tt("Warum wird der Monat wieder geöffnet?")}
                  <textarea className="inp ta" rows={3} value={grund} data-anker="lohn-abschluss-oeffnen-grund" data-id={monat}
                    onChange={(e) => setGrund(e.target.value)} />
                </label>
                {zahltFrage && <div role="radiogroup" aria-label={tt("Wurde dieser Monat schon ausgezahlt?")} data-anker="lohn-abschluss-ausgezahlt">
                  <span className="lbl">{tt("Wurde dieser Monat schon ausgezahlt?")}</span>
                  <div className="seg">{[["ja", "Ja"], ["nein", "Nein"]].map(([w, t]) => <button key={w} type="button" role="radio" aria-checked={ausgezahlt === w}
                    className={ausgezahlt === w ? "on" : ""} onClick={() => setZahltSatz({ monat, wert: w })}>{tt(t)}</button>)}</div>
                  {ausgezahlt && <div className="fns">{tt(ausgezahlt === "ja" ? "Was sich ändert, gleicht der Folgemonat aus." : "Ausgezahlt wird, was der neue Abschluss festhält.")}</div>}
                </div>}
                <button className="btn-ghost sm" disabled={busy || !grund.trim() || (zahltFrage && !ausgezahlt)} title={!grund.trim() ? tt("Bitte zuerst den Grund schreiben") : zahltFrage && !ausgezahlt ? tt("Bitte zuerst sagen, ob schon ausgezahlt wurde") : ""} data-anker="lohn-abschluss-oeffnen-bestaetigen" data-id={monat} onClick={() => nurEinmal(geste, oeffnen)}>
                  {tt("Öffnen")}</button>
              </div>
            )}
            {/* ============================================================
                05.09.2026, S13 — LE FILET SE DIT LÀ OÙ LE GESTE SE FAIT.

                Le dépôt photographie la maison AVANT de rouvrir (repository.js
                → `monatOeffnenSicherung`, lib/backup.js) et pose la date dans
                `sicherungVorOeffnenVom`. Sans cette ligne, celui qui vient de
                rouvrir un mois de paie ne saurait pas qu'un chemin de retour
                existe. Le RETOUR, lui, vit chez l'Administrator (System-Health
                · Datensicherung) : c'est lui seul qui restaure la maison
                entière. On nomme donc l'écran, jamais la clé technique.
                ============================================================ */}
            {/* LES MOTS SONT CEUX QUE LE DICTIONNAIRE PORTE DÉJÀ. « Stand vom »
                et « Wiederherstellen » vivent dans les six langues (n°232 :
                aucune phrase de ce panneau ne retombe en allemand) ; le nom de
                l'écran où vit le retour, lui, est un nom propre — il ne se
                traduit pas plus dans cette ligne que dans le menu. */}
            {ab.sicherungVorOeffnenVom && <SicherungHinweis monat={monat} vom={ab.sicherungVorOeffnenVom} />}
            {/* 11.11.2026 · mod-abschluss F1/F2 — la ligne vit dans `SicherungHinweis` (fin de fichier) : elle se rend AUSSI
                sur le mois ROUVERT (plus bas, hors du bloc `geschlossen`) et sa date se dit à Berlin (`berlinZeit`). */}
            {/* 05.09.2026 (verificateur) — la ponctuation se range avec le
                    reste de la ligne ({" · "} deux caracteres plus haut) : le
                    nom du menu « System-Health » ne se traduit pas (il est ecrit
                    ainsi dans les cinq langues), mais le deux-points colle a lui
                    faisait passer un JSXText entier hors de tt(). */}
            {/* (ligne neutre : les numéros de ligne de ce fichier sont cités par des bancs) */}
            {/* (ligne neutre) */}
            {ab.verlauf && ab.verlauf.length > 1 &&
              <div className="fns" style={{ marginTop: 6, color: lesbar(C.slate) }}>
                {ab.verlauf.length} {tt("Einträge im Verlauf")}
                {ab.wiedergeoeffnetGrund ? ` · ${tt("zuletzt geöffnet")}: „${ab.wiedergeoeffnetGrund}“` : ""}
              </div>}
          </>
        )}
        {!geschlossen && ab && ab.sicherungVorOeffnenVom && <SicherungHinweis monat={monat} vom={ab.sicherungVorOeffnenVom} />}
        {/* ============================================================
            05.09.2026, S96 — LA RÈGLE DU VERROU SE DIT LÀ OÙ LE VERROU VIT.

            CE QUI ÉTAIT MESURÉ (S96, cellule « Abschluss » du tableau
            d'impact : « 0 Abschluss — et la règle est dite à l'écran ») : la
            moitié CODE est tenue depuis le 03.09 — `state:monatsabschluss` est
            dans `KOMPLETT_LEEREN` (demo/global.js, « les deux doctrines ») et
            dans `ZUSATZ_BACKUP_KEYS` (lib/backup.js), donc la sortie d'usine
            emporte les mois clos ET sait les rendre. La moitié ÉCRAN n'existait
            nulle part : ni ce panneau, ni la carte du Werksreset ne disaient un
            mot du sort du verrou. Le lendemain d'une sortie d'usine, la
            Lohnbuchhaltung retrouve septembre OUVERT alors qu'elle l'avait
            fermé, et aucun écran ne lui dit pourquoi — elle croit à une perte,
            pas à une règle.

            LA PHRASE EST RENDUE DANS LES DEUX ÉTATS, ET C'EST LA RAISON DE SA
            PLACE. Après le reset il n'y a plus AUCUN mois fermé : une phrase
            réservée au bloc `geschlossen` serait invisible exactement au moment
            où on la cherche. Elle vit donc en pied de panneau, mois ouvert
            comme mois fermé.

            Elle ne dit rien de neuf : elle récite ce que le code fait déjà — ce
            qui se SAISIT part, ce qui se PARAMÈTRE reste (n°41bis), le bouton
            « tableaux » ne touche à aucun mois, et le filet du Werksreset rend
            le verrou avec la matière qu'il ferme.

            ET LES MOTS SONT CEUX DU VOISIN, PAS DES NEUFS — la même règle que
            le bloc S79 juste au-dessus, pour la même raison (n°232). Une phrase
            allemande neuve serait rendue TELLE QUELLE à un lecteur turc ou
            polonais : `tt()` rend sa clé quand le dictionnaire ne la connaît
            pas, et les deux gardes de la maison le mesurent (le banc n°232 de
            ce panneau, `i18n.coverage` pour tout `src/`).

            24.12.2026 — LE TÉLÉGRAMME SE LISAIT COMME UN FAIT. « Werksreset
            ausgeführt: Monat geschlossen → offen » paraissait sous tout mois,
            aussi après une simple réouverture : l'écran affirmait un reset qui
            n'a jamais eu lieu. La règle se dit maintenant comme une règle.

            ET IL N'EMPLOIE PAS « Monat wieder öffnen », QUI EST UNE PORTE, PAS
            UN FAIT. Cette phrase-là est le libellé du bouton de réouverture, et
            trois bancs voisins mesurent son ABSENCE pour dire « ce profil n'a
            pas le droit » (`agenten-bau-monat-ohne-foto-hat-eine-tuer`, S79).
            La recopier dans une ligne d'explication ferait croire à une porte
            là où il n'y en a pas — et rendrait ces bancs aveugles.
            ============================================================ */}
        <div className="fns" style={{ marginTop: 8, color: lesbar(C.slate) }}>
          🏭 {tt("Gut zu wissen: Nach einem Werksreset ist jeder geschlossene Monat wieder offen.")}
          {" "}{tt("Vorher wird eine vollständige Sicherung angelegt; damit lässt sich das Zurücksetzen rückgängig machen.")}
        </div>
      </div>
    </section>
  );
}

// ============================================================
//  AUDIT 17-H2 (30.10.2026) — EN FIN DE FICHIER : les lignes au-dessus sont
//  citées par numéro (LAUF-4/drehbuch), rien ne se décale.
//
//  Avant, `schliessen` attendait les livres de 17 Abteilungen (10–30 s
//  « busy » sur 390 px) et personne ne lisait `dokumentationen.fehler` : le
//  toast disait toujours « geschlossen ». Le mois est maintenant clos dès le
//  verrou écrit ; les livres suivent, et leur résultat se dit.
// ============================================================
function archivFolgen(r, monat, setArchivStand, toast) {
  if (!r || !r.archivLaeuft) return;
  setArchivStand({ monat, laeuft: true });
  r.archivLaeuft.then((d) => {
    const m = archivMeldung(d);
    setArchivStand(m ? { monat, ...m } : null);
    if (m && m.typ === "err" && toast) toast(m.text, "err");
  });
}

function ArchivHinweis({ stand }) {
  return (
    <div className="hint" data-testid="lohn-abschluss-archiv"
      style={stand.typ === "err" ? { color: lesbar(C.red), fontWeight: 700 } : undefined}>
      📚 {stand.laeuft ? tt("Monatsbücher werden archiviert …") : stand.text}
    </div>
  );
}

// ============================================================
//  11.11.2026 · mod-abschluss F1/F2 — LE FILET SE DIT AUSSI SUR LE MOIS ROUVERT.
//
//  La ligne « Stand vom … » n'était rendue que dans le bloc `geschlossen` :
//  juste après la réouverture (le seul moment où le chemin de retour sert),
//  le mois est « offen » et elle disparaissait — elle ne revenait qu'une fois
//  le mois refermé. Et sa date sortait de `toLocaleString()` : la langue et le
//  fuseau du NAVIGATEUR (« 10/4/2026, 12:30:00 AM »), pas le jour de Berlin
//  que tout le reste de l'app écrit.
// ============================================================
function SicherungHinweis({ monat, vom }) {
  return (
    <div className="fns" data-anker="lohn-abschluss-oeffnen-sicherung" data-id={monat} style={{ marginTop: 6, color: lesbar(C.slate) }}>
      ↶ {tt("Stand vom")} {berlinZeit(vom)}
      {" · "}{tt("Wiederherstellen")}{": "}{tt("System-Health")}
    </div>
  );
}
