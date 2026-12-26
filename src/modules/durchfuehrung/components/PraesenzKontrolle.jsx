// ============================================================
//  PraesenzKontrolle — Bloc 7 (mission 48) : le comparatif
//  Planung ⇄ tatsächliche Durchführung, ENFIN à l'écran.
//
//  · Einsatzleiter (et master/chefin/teamleiter) : corrige les présences
//    (anwesend/abwesend par personne), corrige les horaires réels
//    (von/bis → state:ist), valide la situation finale, clôture le
//    contrôle. Les fonctions se corrigent dans le plan (colonne du
//    Kasten) — lien direct.
//  · LN-Management (lnb) : lecture + Klärung (question à l'Einsatz-
//    leitung) — le fil vit déjà sur la Schicht (modules/ln/klaerung).
//  Statut par Kasten-jour : les six états suggérés, dérivés des faits.
// ============================================================
import { useMemo, useRef, useState, useEffect } from "react"; import { useTabellenRunde } from "../../../lib/useTabellenRunde.js";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { DAYS_S, dayDate, dateLabel, berlinZeit, isoDay, monthLabel, heuteIso } from "../../../lib/dates.js";
import { praesenzVergleich, klaerungRepository, KLAERUNG_KEY } from "../../ln/klaerung.js"; import { leseFehlerFuer } from "../../../lib/leseFehler.js"; import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx";   // M3 audit-fix 08.12 (13)
import { KONTROLLE_KEY, kontrolleRepository, kontrollKey, kontrollStatus, unbesetzteSchichten, wiederoeffnenMitGrundAn } from "../kontrolle.js";
// S05 (05.09.2026) — la règle du motif d'absence vit en logique pure : cet
// écran n'est pas la seule porte de `state:anwesen` (le SAKRA écrit aussi).
// S63 (06.09.2026) — et la règle du cadenas non plus : `offeneAbwesenheiten`
// dit qui est absent SANS constat, donc quelles Schichten la paie va payer.
// S119-4 (16.10.2026) — `normierteIstZeit` juge et normalise une heure saisie ;
// la regle vit en logique pure parce que cet ecran n'est pas la seule porte de
// `state:ist`.
import { praesenzGrundFehler, praesenzAktion, praesenzWortlaut,
  offeneAbwesenheiten, statusVon, dsKey, istFaellig, normierteIstZeit, istDauerPruefung,
  DURCH_QK } from "../logic.js";
import { korrekturKontext, durchfuehrungRepository } from "../repository.js";
// S04 — la différence Ist ./. geplant se dit en clair (« +0:40 »), et le
// calcul vit dans la logique pure, pas dans le JSX.
import { istAbweichung } from "../differenz.js";
import { abschlussRepository, ABSCHLUSS_KEY } from "../../abschluss/repository.js";
import { istMarkeNachKorrektur } from "../../zeitbefund/abrechnung.js"; import { istEntscheidGlockeNach } from "../../zeitbefund/istAbweichungGlocke.js"; import { notificationsRepository } from "../../notifications/repository.js";   // n°227a
import { verlaufAkteur, logEreignis } from "../../../lib/verlauf.js";
import { rechteDienst } from "../../../lib/dienste.js";
// S119-5 : `schreibFehlerText` est LE mot de la maison pour une ecriture qui
// n'a pas tenu (collision de file comprise) ; on n'en ecrit pas un second.
import { schreibFehlerText, sGet } from "../../../lib/storage.js";
import { bestaetigenPruefung, pruefungText, abschlussEineFrageAn } from "../bestaetigenPruefung.js"; import { abwesenheitsPruefer } from "../../abwesenheit/deckung.js"; import { schalterAn } from "../../../data/backendFlag.js";   // FAUTE-A2-partiels-11 (13.11) : interrupteur, voir la fin du fichier
import { DROLE_LABEL } from "../../../lib/roles.js"; import FolgenTor from "../../zwillingFolgen/FolgenTor.jsx"; import { weekEinsaetze as wocheEinsaetzeG2 } from "../../../lib/woche.js";
import { checkinAbgleichAn, checkinKarte, maIdKarte, checkinFuer, checkinWiderspruch, checkinStand, kontrollStatusMitCheckin } from "../checkinAbgleich.js"; import { statusLesenFuer, CHECKIN_STATUS } from "../../antraege/checkinStatus.js";   // M3 L2 vague 2 (C06) : le check-in du MA à côté de la Präsenz du Sakra, sous praesenz:checkin_abgleich_1130 (AUS : rien n'est lu ni peint)

const STATUS_FARBE = {
  "noch nicht gemeldet": "red", "vom SAKRA gemeldet": "blue",
  "Abweichung gemeldet": "amber", "in Klärung": "amber",
  "vom Einsatzleiter bestätigt": "green", "bestätigt": "green", "abgeschlossen": "green",
};

export default function PraesenzKontrolle({ week, drole, ist = {}, anwesen = {},
  setAnwesen, mutiereAnwesen = null, setIst, toast, schreibRechte = null }) {
  // 24.09.2026 — l'écriture passe par la file de `state:anwesen` et pose UNE
  // entrée (App.jsx `mutiereAnwesen`) : deux constats de suite tenaient l'un
  // sur l'écran et l'autre nulle part. Repli sur l'ancienne plume tant qu'un
  // appelant ne donne pas la file (LnManagementView la rend en lecture).
  // 16.10.2026 · BUGS-947 S119-5 — UNE ECRITURE QUI RATE NE SE TAIT PLUS.
  // Le `.catch(() => {})` avalait l'echec : l'ecran gardait son etat, le
  // Verlauf enregistrait quand meme le changement, et personne n'apprenait
  // que `state:anwesen` n'avait rien recu. L'appelant attend desormais le
  // verdict et dit le motif.
  const anwesenSchreiben = (pk, wert) => (typeof mutiereAnwesen === "function"
    ? mutiereAnwesen(pk, wert)
    : setAnwesen({ ...anwesen, [pk]: wert }));
  // 16.10.2026 · BUGS-947 S119-4 — LA CARTE DES IST-ZEITEN LA PLUS FRAICHE.
  // Les deux ecritures partaient de la prop `ist` capturee au rendu : deux
  // sorties de champ rapides (le second blur avant que l'hote ne rende)
  // ecrasaient l'une l'autre. Ce ref porte la prop, ET ce que cet ecran vient
  // d'ecrire : deux gestes de suite se composent au lieu de se perdre.
  const istRef = useRef(ist); const laeuft = useRef(new Set()); const einmal = async (schl, fn) => { if (laeuft.current.has(schl)) return; laeuft.current.add(schl); try { return await fn(); } finally { laeuft.current.delete(schl); } };   // MOD-DF-1111 ⑧ : un geste en route — le second tap n'écrit pas une seconde ligne de Verlauf · REV-DF-1111 R4 : par personne / par carte, une autre ligne reste tapable
  useEffect(() => { istRef.current = ist; }, [ist]); const anwesenRef = useRef(anwesen); useEffect(() => { anwesenRef.current = anwesen; }, [anwesen]);   // PR-tl-c-02 : la présence relue APRÈS la boîte
  // §14.2 — meme matrice que la Durchfuehrung : une seule liste de profils.
  // ============================================================
  //  06.09.2026 · ORDRE DE PROPRIETAIRE (03 h 15) — « ce module doit egalement
  //  etre vu et bearbeitet par le Lohn ».
  //
  //  LE DROIT EXISTAIT DEJA DES DEUX COTES, et c'est la mesure : la vue
  //  `durchfuehrung` est dans `DISPO_ALLOW.lohn` (11.08, « vue ET
  //  bearbeitet »), et `SCHREIB_BEREICHE.durchfuehrung.standard` nomme
  //  `lohn`. Ce qui manquait, c'est le TROISIEME ARGUMENT : la porte se
  //  lisait `darfSchreiben(bereich, drole)` — sans la surcharge que la
  //  Geschaeftsfuehrung regle dans Stammdaten › Schreibrechte. Le reglage
  //  du domaine etait donc DECORATIF sur cet ecran : le meme defaut que
  //  S38 a retire au board Unbestaetigt le 05.09.
  // ============================================================
  const darf = rechteDienst.darf("durchfuehrung", drole, schreibRechte);
  // Qui décide : l'acteur de session (Bloc 2) — nom + rôle vont dans la trace.
  const akteur = (verlaufAkteur() && verlaufAkteur().name) || null;
  // 04.11.2026 · AUD-D07-G2-008 — ce que l'écran AFFICHE et inscrit comme
  // « bestätigt von » : une personne ou une fonction, jamais l'adresse de
  // connexion du compte (la trace du Verlauf garde, elle, son acteur).
  const akteurAnzeige = akteur && !/@/.test(akteur) ? akteur : (DROLE_LABEL[drole] || akteur || null);
  const [klaerungen, setKlaerungen] = useState([]);
  const [elkStand, setElkStand] = useState({ tag: null, m: {} });   // M3 audit-fix 08.12 (13) : la carte des contrôles PORTE sa semaine
  const [leseStand, setLeseStand] = useState({ tag: null, fehler: false });   // M3 audit-fix 08.12 (13) : une lecture tombée se dit (« nicht gelesen »)
  const [abschluesse, setAbschluesse] = useState({});
  const [nachladen, setNachladen] = useState(0);
  // S63 — LE CONSTAT DE LA DURCHFÜHRUNG, lu ICI. C'est lui, et lui seul, qui
  // commande la paie ; cet écran ne pouvait pas savoir qu'il allait verrouiller
  // une absence que personne n'avait constatée. Même clé de requête que le
  // board (`DURCH_QK`) : le repository l'invalide à chaque constat, les deux
  // panneaux du même écran ne peuvent donc pas diverger d'un clic.
  const durchQ = useQuery({ queryKey: DURCH_QK, queryFn: () => durchfuehrungRepository.list() });
  const wochenTag = (week && week.tag) || null;
  useEffect(() => { let ok = true; const tag = wochenTag; let fehlt = false; const fiel = () => { fehlt = true; };
    const klQ = klaerungRepository.liste().then((l) => { if (ok) setKlaerungen(l || []); }).catch(fiel);
    const elQ = kontrolleRepository.liste(tag).then((m) => { if (ok) setElkStand({ tag, m: m || {} }); }).catch(fiel);
    // §5.2 (n°239) — l'écran doit SAVOIR que le mois est clos AVANT de buter
    // dessus : c'est ce qui lui permet de réclamer le motif au lieu de se
    // faire refuser l'écriture avec un message d'erreur.
    const abQ = abschlussRepository.list().then((a) => { if (ok) setAbschluesse(a || {}); }).catch(fiel);
    // M3 audit-fix 08.12 (13) : `sGet` ne lève jamais (repli vide) — la chute se lit au registre des lectures.
    Promise.all([klQ, elQ, abQ]).then(() => { if (ok) setLeseStand({ tag, fehler: fehlt || !!leseFehlerFuer([KLAERUNG_KEY, KONTROLLE_KEY, ABSCHLUSS_KEY]) }); });
    return () => { ok = false; };
  }, [wochenTag, nachladen]);
  // C06 (vague 2) — LE TÉLÉPHONE DU MA, LU À CÔTÉ (jamais fusionné). AUS : aucune requête, rien de peint.
  const abgleich = checkinAbgleichAn();
  const [checkins, setCheckins] = useState(null);
  const wochenMontag = week && week.monday ? isoDay(dayDate(week.monday, 0)) : null;
  const tabRunde = useTabellenRunde(/^ma_checkin_status$/); useEffect(() => { if (!abgleich) return undefined; let ok = true;
    statusLesenFuer(drole, wochenMontag || null).then((l) => { if (ok && Array.isArray(l)) setCheckins(l); }, () => {});
    return () => { ok = false; };
  }, [abgleich, drole, wochenMontag, nachladen, tabRunde]);
  const ckKarte = useMemo(() => checkinKarte(abgleich ? checkins : null), [abgleich, checkins]);
  const ckMaIds = useMemo(() => maIdKarte(abgleich && week ? wocheEinsaetzeG2(week) : []), [abgleich, week]);
  const ckZeile = (g, p) => (abgleich && week ? checkinFuer({ weekTag: week.tag, g, p, maIds: ckMaIds, karte: ckKarte }) : null);

  // M3 audit-fix 08.12 (13) : au changement de semaine, la carte d'avant ne vaut plus rien — vide jusqu'à la lecture de la nouvelle
  const elk = elkStand.tag === wochenTag ? elkStand.m : {};
  const nichtGelesen = leseStand.tag === wochenTag && leseStand.fehler;
  const gruppen = useMemo(() => praesenzVergleich(week, { ist, anwesen }), [week, ist, anwesen]);
  // S04, passage de confirmation (05.09.2026) — CE QUE LE FILTRE A ÉCARTÉ.
  // `praesenzVergleich` ne voit que les postes NOMMÉS ; une Schicht dont
  // aucun poste ne porte de nom disparaît sans un mot, et l'écran disait
  // alors « Keine zählenden Schichten » d'une semaine qui en portait une.
  const unbesetzt = useMemo(() => unbesetzteSchichten(week), [week]);
  // 10.09.2026 (P1, react-hooks/set-state-in-effect) : le volet se rouvre ou
  // se replie quand le JOUR ou le COMPTE change — sans effet. Schéma « état
  // dérivé du rendu précédent » de la doc React : l'état mémorise la clef qui
  // l'a posé ; une clef neuve repose la valeur par défaut pendant le rendu.
  const unbesetztSchluessel = `${wochenTag}|${unbesetzt.length}`;
  const [unbesetztZustand, setUnbesetztZustand] = useState(() => ({ schluessel: unbesetztSchluessel, offen: unbesetzt.length <= 3 }));
  if (unbesetztZustand.schluessel !== unbesetztSchluessel) {
    setUnbesetztZustand({ schluessel: unbesetztSchluessel, offen: unbesetzt.length <= 3 });
  }
  const unbesetztOffen = unbesetztZustand.schluessel === unbesetztSchluessel ? unbesetztZustand.offen : unbesetzt.length <= 3;
  const setUnbesetztOffen = (offen) => setUnbesetztZustand({ schluessel: unbesetztSchluessel, offen });
  // Le jour RÉEL d'un groupe (le magasin ne connaît que l'index du jour).
  const gruppenDatum = (g) => isoDay(dayDate(week && week.monday, g.tag));
  const monatZu = (m) => !!(abschluesse && abschluesse[m] && abschluesse[m].status === "geschlossen");
  const imAbschluss = (g) => monatZu(String(gruppenDatum(g) || "").slice(0, 7));
  // Une semaine peut enjamber deux mois : celui d'avant peut être fermé et
  // celui d'après non.
  const geschlosseneMonate = [...new Set((gruppen || [])
    .map((g) => String(gruppenDatum(g) || "").slice(0, 7)).filter((m) => m && monatZu(m)))].sort();
  if (!week) return null;

  const klaerungenVon = (bi, d) => (klaerungen || []).filter((k) =>
    k.ref && k.ref.weekTag === week.tag && +k.ref.bi === +bi && +k.ref.tag === +d);

  // ============================================================
  //  06.09.2026 · S63 — QUI EST ABSENT SANS QUE PERSONNE NE L'AIT CONSTATÉ.
  //  La règle et son motif vivent en logique pure (`offeneAbwesenheiten`,
  //  durchfuehrung/logic.js) ; ici on lui apporte seulement les trois faits
  //  qu'elle demande : le constat de CET homme sur CETTE Schicht (même clé
  //  `dsKey` que le board, une seule autorité), la fin de Schicht, et le motif
  //  déjà saisi — celui qui distingue « Krank (AU) » d'« unentschuldigt ».
  //
  //  TANT QUE LE CONSTAT N'EST PAS CHARGÉ (`stand` indéfini), on n'accuse
  //  PERSONNE : une accusation fondée sur une table pas encore lue serait un
  //  faux, et un faux qui refuse un geste est pire que le silence qu'on
  //  répare. La porte, elle, ne se contente pas d'attendre — elle VA CHERCHER
  //  la table avant de juger (voir `entscheiden`).
  // ============================================================
  const luecken = (g, stand = durchQ.data) => (!stand ? []
    : offeneAbwesenheiten(((g && g.personen) || []).map((p) => ({
      ...p,
      befund: statusVon(stand, week.tag, p.name,
        dsKey({ block: g.bi, tag: g.tag, pi: p.pi })),
      faellig: istFaellig({ tag: g.tag, von: (p.geplant || {}).von, bis: (p.geplant || {}).bis },
        week.monday),
      grund: (anwesen && typeof anwesen[p.id] === "object" && anwesen[p.id]
        && anwesen[p.id].grund) || "",
    }))));

  const entscheiden = async (g, status) => {
    try {
      // ============================================================
      //  06.09.2026 · S63 — LE CADENAS NE SE FERME PLUS SUR UNE CONTRADICTION.
      //
      //  Mesuré à l'écran DEUX FOIS (KONF1 voie5 : cinq clics sur ce bouton,
      //  compteurs immobiles ; KONF2 voie2 : « le déclencheur s'atteint en
      //  fermant une Kontrolle »). La boîte de ce bouton promet que « les
      //  Anwesenheiten … gehen so in den Lohn » : c'est faux, seul le constat
      //  de la Durchführung commande la paie. Fermer ici sur un `abwesend`
      //  non constaté verrouillait donc une Schicht PAYÉE à un homme absent,
      //  sans une cloche pour le lui dire.
      //
      //  On ne constate rien à sa place (S-072 : « nommer n'est pas
      //  condamner ») — on REFUSE de verrouiller le silence, en nommant les
      //  hommes, leur motif, et le bouton qui tranche.
      // ============================================================
      if (status === "abgeschlossen") {
        // La table du constat, même si l'écran vient d'ouvrir : un cadenas ne
        // se pose pas sur une donnée qu'on n'a pas encore lue.
        const stand = durchQ.data
          || await durchfuehrungRepository.list().catch(() => ({}));
        const fehlt = luecken(g, stand);
        if (fehlt.length) {
          toast && toast("⛔ "
            + tt("Abwesend, aber nichts festgestellt — die Schicht würde bezahlt")
            + ": " + fehlt.map((l) => l.name + (l.grund ? ` („${l.grund}“)` : "")).join(" · ")
            + " · " + tt("Die Anwesenheit allein geht nicht in den Lohn — nur die Feststellung der Durchführung. Zuerst unter „BEENDETE SCHICHTEN“ feststellen (✓ Durchgeführt oder ✗ Nicht durchgeführt), dann abschließen."),
          "err");
          return;
        }
      }
      // 04.11.2026 · AUD-D07-G2-007 — « bestätigt » se juge aussi : pas avant
      // le début de la Schicht ; et la boîte nomme qui n'est pas contrôlé et
      // qui est présent malgré une absence ACCORDÉE (relue avant de juger).
      let vorab = ""; const einMalFragen = status === "abgeschlossen" && !imAbschluss(g) && abschlussEineFrageAn(); if (pruefungGilt(status)) {   // FAUTE-A2-partiels-11 (13.11) : sous EIN, le cadenas (geste plus fort) passe par les mêmes gardes que « bestätigen » — pas avant le début, les « noch nicht geprüft » nommés
        const antraege = await sGet("state:antraege", []).catch(() => []);
        const proId = new Map(wocheEinsaetzeG2(week).map((e) => [e.id, e]));
        const abw = abwesenheitsPruefer({ antraege: Array.isArray(antraege) ? antraege : [], monday: week.monday });
        const pr = bestaetigenPruefung({ g, datumIso: gruppenDatum(g),
          abwesend: (p) => abw(proId.get(p.id) || { name: p.name, tag: g.tag }) });
        if (pr.fehler) { toast && toast("⛔ " + tt(pr.fehler), "err"); return; }
        if (pr.ungeprueft.length || pr.widerspruch.length) {
          const hinweise = pruefungText(pr, tt); if (einMalFragen) vorab = hinweise; const ja = einMalFragen || await frage({ titel: status === "abgeschlossen" ? tt("Kontrolle trotzdem abschließen?") : tt("Situation trotzdem bestätigen?"), gefahr: true,
            text: `${g.baustelle || "—"} · ${gruppenDatum(g) ? dateLabel(dayDate(week.monday, g.tag)) : ""}`,
            // (A2-TERRAIN 1223 : ces lignes vivent dans `bestaetigenPruefung.js#pruefungText`, mot pour mot)
            details: hinweise,
            okLabel: status === "abgeschlossen" ? tt("Trotzdem abschließen") : tt("Trotzdem bestätigen") });
          if (!ja) return;
        }
      }
      const dd = dayDate(week.monday, g.tag);
      const schichtDatum = gruppenDatum(g);
      const wann = dd ? dateLabel(dd) : (g.datum || "");
      // ============================================================
      //  n°239 — §5.2 : SUR UN MOIS CLOS, CE N'EST PLUS UNE DÉCISION,
      //  C'EST UNE CORRECTION.
      //
      //  Le motif devient OBLIGATOIRE — pour les trois statuts, y compris
      //  « ↩ wieder öffnen », qui est précisément le geste par lequel une
      //  attestation payée se défaisait en silence. La garde tient de toute
      //  façon dans le repository ; ici on la DEMANDE, pour que la personne
      //  voie la règle avant de buter dessus.
      // ============================================================
      let bemerkung = null;
      if (imAbschluss(g)) {
        const a = await frage({
          titel: tt("Korrektur in einem abgeschlossenen Monat — Grund ist Pflicht"), gefahr: false,
          text: `${g.baustelle || "—"}${wann ? " · " + wann : ""}`,
          details: tt("Der Monat ist abgeschlossen und bezahlt. Diese Änderung wird im Verlauf als späte Korrektur bzw. Nachtrag geführt — mit deinem Namen und diesem Grund."),
          eingabe: { label: "Warum wird das nachträglich geändert?",
            pflicht: true, mehrzeilig: true },
          okLabel: tt("Korrektur speichern"),
        });
        if (!a.ok) return;
        bemerkung = a.text.trim() || null;
      } else if (status === "abgeschlossen") {
        // Clôturer une Präsenz-Kontrolle : la remarque est facultative, mais elle
        // entre au Verlauf. La réponse est { ok, text } — un texte vide n'est PAS
        // une annulation, et une annulation n'écrit rien du tout.
        // ============================================================
        //  RÈGLE DE PROPRIETAIRE, 04.09.2026 · audit A2-24.
        //  La boîte existait, la PHRASE manquait — et c'est elle qui dit ce
        //  qu'on perd. Le commentaire de cet écran le dit déjà de lui-même :
        //  les Ist-Zeiten « portent l'argent », elles sont « die Grundlage
        //  der LN-Prüfung ». La clôture les VERROUILLE (n°95) et elles
        //  partent ainsi au Lohn.
        //  Le mot est « endgültig », mais SOUS CONDITION : « ↩ wieder
        //  öffnen » existe. La forme conditionnelle est celle que l'audit
        //  retient pour le Werksreset (A2-25) — dire l'irréversible sans
        //  mentir sur la porte de retour.
        //  `gefahr` repasse à true : §0.1 de l'audit — un `gefahr:false`
        //  EXPLICITE posé sur un acte qui ferme de l'argent est un vrai
        //  manque, pas une nuance de couleur.
        // ============================================================
        const a = await frage({
          titel: tt("Kontrolle abschließen?"), gefahr: true,
          text: `${g.baustelle || "—"}${wann ? " · " + wann : ""}`,
          details: tt("Die Ist-Zeiten und die Anwesenheiten dieser Schicht werden gesperrt und gehen so in den Lohn. Ohne ausdrückliches Wiederöffnen ist dieser Schritt endgültig."),
          eingabe: { label: "Bemerkung zum Abschluss? (optional — kommt in den Verlauf)", mehrzeilig: true },
          okLabel: tt("Kontrolle abschließen"), ...(vorab ? { titel: tt("Kontrolle trotzdem abschließen?"), details: vorab + "\n\n" + tt("Die Ist-Zeiten und die Anwesenheiten dieser Schicht werden gesperrt und gehen so in den Lohn. Ohne ausdrückliches Wiederöffnen ist dieser Schritt endgültig."), okLabel: tt("Trotzdem abschließen") } : {}),
        });
        if (!a.ok) return;
        bemerkung = a.text.trim() || null;
      } else if (status === "offen" && wiederoeffnenMitGrundAn()) { const a = await frage({ titel: tt("Kontrolle wieder öffnen?"), gefahr: true, text: `${g.baustelle || "—"}${wann ? " · " + wann : ""}`, details: tt("Die Bestätigung bzw. der Abschluss dieser Schicht wird aufgehoben. Wer und wann bleiben im Verlauf."), eingabe: { label: "Grund (Pflicht)", pflicht: true, mehrzeilig: true }, okLabel: tt("Wieder öffnen") }); if (!a || !a.ok || !String(a.text || "").trim()) return; bemerkung = String(a.text).trim(); }   // FAUTE-A2-partiels-27 (13.11) : sous EIN, rouvrir demande un motif (A1-8)
      await kontrolleRepository.setzen({ tag: week.tag, bi: g.bi, d: g.tag, status,
        wer: akteurAnzeige || null, bemerkung, baustelle: g.baustelle,
        // §5.2 : sans la DATE la commande ne sait pas si le mois est clos,
        // sans le PROFIL elle ne sait pas qui écrit.
        schichtDatum, rolle: drole });
      setNachladen((x) => x + 1);
      toast && toast(status === "offen" ? tt("Kontrolle wieder geöffnet") : tt("Gespeichert — im Verlauf dokumentiert"));
    } catch (e) { toast && toast(e.message, "err"); }
  };

  // ============================================================
  //  n°239 · BALAYAGE DE FAMILLE — LES QUATRE AUTRES PORTES DE CET ÉCRAN.
  //
  //  La décision de contrôle n'était pas seule à écrire un fait d'un mois
  //  clos. Les Ist-Zeiten (× 2) et la présence par personne (× 2) écrivaient
  //  DROIT dans `state:ist` / `state:anwesen` — sans motif, sans contrôle de
  //  profil, et sans la moindre ligne de Verlauf. Ce sont pourtant elles qui
  //  portent l'argent : « une Ist-Zeit CONFIRMÉE est exactement ce que le
  //  Lohn paiera » (DurchfuehrungBoard, famille 08).
  //
  //  La leçon du n°238 tenait en une phrase : quand on corrige une famille de
  //  portes, IL FAUT COMPTER LES PORTES. Il y en a cinq ici.
  //
  //  Rend `false` quand la correction est refusée ou annulée. Sur un mois
  //  OUVERT, la fonction rend `true` sans rien demander : le geste de tous les
  //  jours ne change pas d'un pouce.
  // ============================================================
  const korrekturFreigabe = async (g, was) => {
    if (!imAbschluss(g)) return true;
    const dd = dayDate(week.monday, g.tag);
    const a = await frage({
      titel: tt("Korrektur in einem abgeschlossenen Monat — Grund ist Pflicht"), gefahr: false,
      text: `${was.person || "—"} · ${g.baustelle || "—"}${dd ? " · " + dateLabel(dd) : ""}`,
      details: `${was.text} — ${tt("Der Monat ist abgeschlossen und bezahlt. Diese Änderung wird im Verlauf als späte Korrektur bzw. Nachtrag geführt — mit deinem Namen und diesem Grund.")}`,
      eingabe: { label: "Warum wird das nachträglich geändert?",
        pflicht: true, mehrzeilig: true },
      okLabel: tt("Korrektur speichern"),
    });
    if (!a.ok) return false;
    const grund = a.text.trim();
    // La règle §5.2 est la MÊME que pour la décision de contrôle : profil
    // autorisé, motif, et un nom au Verlauf. Ici elle se consulte à la main
    // parce que ces deux faits n'ont pas de repository — la trace non plus
    // n'existait pas.
    const k = await korrekturKontext({ schichtDatum: gruppenDatum(g), rolle: drole, notiz: grund });
    if (k && !k.erlaubt) { toast && toast(k.fehler.join(" · "), "err"); return false; } { const f = typeof was.pruefen === "function" ? was.pruefen(grund) : null; if (f) { toast && toast(tt(f), "warn"); return false; } }   // FAUTE-A2-partiels-23 (13.11) : un refus après la phrase ne laisse pas de trace
    // ============================================================
    //  05.09.2026 · KONF2, 2ᵉ passe · S05 — LE JOURNAL DISAIT « abwesend »
    //  TOUT NU, À LA MINUTE OÙ L'ÉCRAN DISAIT « abwesend · Krank (AU) ».
    //
    //  Défaut NÉ de la correction de 20 h 34 : elle a rouvert le chemin du
    //  mois clos — la phrase du §5.2 DEVIENT le motif du dossier — mais
    //  l'appelant compose `vorher`/`nachher` AVANT d'appeler cette porte,
    //  donc avant que la phrase n'existe. Sur un mois clos, `grund` vaut
    //  encore "" à cet instant : `praesenzWortlaut("abwesend", "")` rend
    //  « abwesend », et c'est cela qui partait dans la colonne « nachher »
    //  du Verlauf, pendant que `state:anwesen` et la ligne de l'écran, eux,
    //  portaient bien le motif. Le champ `grund` de l'entrée le portait
    //  aussi — mais un auditeur lit l'AVANT → APRÈS, et l'après mentait par
    //  omission : très exactement ce que S05 interdit (« le Verlauf doit
    //  garder les DEUX états : avant `unentschuldigt`, après `krank` »).
    //  Deux lecteurs du même fait, un seul servi — la formule de la maison.
    //
    //  Réparé À LA PORTE, sans toucher `praesenzWortlaut` ni la règle : le
    //  libellé d'APRÈS peut être une FONCTION de la phrase que cette porte
    //  vient d'exiger. Le contrat des appelants ne bouge pas — une chaîne
    //  reste une chaîne (les Ist-Zeiten, l'autre appelant, sont intactes).
    // ============================================================
    const nachher = typeof was.nachher === "function" ? was.nachher(grund) : was.nachher;
    try {
      await logEreignis({ domaene: "durchfuehrung",
        aktion: k ? "korrektur_" + k.art : "praesenz_" + was.feld,
        akteur: akteur || null, vorher: was.vorher, nachher,
        grund,
        ref: { tag: week.tag, bi: g.bi, d: g.tag, schichtDatum: gruppenDatum(g),
          baustelle: g.baustelle || null, name: was.person || null },
        details: k ? { was: was.feld, art: k.art, wort: k.wort,
          wirktAuf: k.wirktAuf, hinweis: k.hinweis } : { was: was.feld },
      });
    } catch (e) { console.warn("[praesenz] Verlauf", e); }
    // 05.09.2026, S05 — la porte rend AUSSI le motif qu'elle vient d'exiger.
    // Les deux appelants la lisent en booléen (`!await korrekturFreigabe(…)`)
    // et une chaîne non vide est vraie : le contrat d'avant tient au mot près.
    // Ce qui change : une absence saisie dans un mois clos n'a plus à
    // redemander SON motif — la même phrase sert au Verlauf et au dossier.
    return grund || true;
  };

  // La clé anwesen/ist = l'id EXACT de l'Einsatz (`tag_bi_d_pi`), porté par
  // praesenzVergleich — jamais par position (une ligne vide décalerait tout).
  const personKey = (p) => p.id;

  return (<div className="pkx">
    {nichtGelesen ? <LeseFehlerHinweis fehler className="hint" onErneut={() => setNachladen((x) => x + 1)}
      text={tt("Präsenz-Kontrolle nicht vollständig gelesen (Klärungen, Kontrollen oder Monatsabschluss) — die Anzeige ist also nicht unbedingt vollständig.")} /> : null}
    <div className="hint">{tt("Der Plan ist NICHT automatisch die Realität — hier steht, wer wirklich da war, wer ersetzt hat, und die echten Zeiten. Der SAKRA meldet, die Einsatzleitung korrigiert, bestätigt und schließt ab.")}</div>
    {/* §5.2 (n°239) — LE MOIS EST-IL ENCORE OUVERT ? La règle se lit AVANT
        de buter dessus, comme dans la Durchführung : sur un mois clos, une
        décision de contrôle n'est plus une décision, c'est une correction. */}
    {geschlosseneMonate.length > 0 &&
      <div className="hint">🔒 {tt("Abgeschlossener Monat")}: {geschlosseneMonate.map(monthLabel).join(" · ")}.
        {" "}{tt("Eine Änderung der Präsenz-Kontrolle ist dann eine Korrektur: Grund ist Pflicht, sie wird im Verlauf als späte Korrektur bzw. Nachtrag geführt.")}</div>}
    {/* S04 (05.09.2026) — LE FILTRE MUET DIT ENFIN SON MOTIF. « Keine
        zählenden Schichten » ne se dit plus que lorsque c'est VRAI : une
        Schicht dont aucun poste n'est nommé est nommée, avec son chantier,
        son jour, son horaire et le nombre de postes qui attendent — c'est
        elle qui explique la carte absente, et elle seule dit quoi faire. */}
    {!gruppen.length && !unbesetzt.length
      && <div className="hint">{tt("Keine zählenden Schichten in dieser Woche.")}</div>}
    {unbesetzt.length > 0 && (
      // Le constat reste visible, mais une semaine chargée ne devient plus une
      // phrase de plusieurs écrans. Chaque Schicht garde sa propre ligne.
      <details className="hint pkx-unbesetzt" open={unbesetztOffen}
        onToggle={(e) => setUnbesetztOffen(e.currentTarget.open)}>
        <summary>⚠ {tt("Schicht")} {tt("ohne Namen")} — {tt("Wochenplan")} › {tt("Gemeldet als")} ({unbesetzt.length})</summary>
        <div className="pkx-unbesetzt-liste">
          {unbesetzt.map((u, i) => (
            <div className="pkx-unbesetzt-z" key={`${u.bi}|${u.tag}|${i}`}>
              <b>{u.baustelle}</b> · {tt(DAYS_S[u.tag])}{u.uhrzeit ? " " + u.uhrzeit : ""}
              {" · "}{u.posten}{tt("×")} {tt("Name …")}
            </div>
          ))}
        </div>
      </details>)}
    {gruppen.map((g) => {
      const kl = klaerungenVon(g.bi, g.tag);
      const e = (elk || {})[kontrollKey(week.tag, g.bi, g.tag)] || null;
      const st = abgleich   // C06 (vague 2) : « MA vor Ort / Sakra abwesend » compte comme Abweichung
        ? kontrollStatusMitCheckin(g, { klaerungen: kl, elk: e }, { widersprueche: g.personen.filter((p) => checkinWiderspruch(p, ckZeile(g, p))).length })
        : kontrollStatus(g, { klaerungen: kl, elk: e });
      // ============================================================
      //  12.08 · DÉFAUT n°95 — LE CADENAS N'EN ÉTAIT PAS UN.
      //
      //  « 🔒 Kontrolle abschließen » fermait le contrôle et retirait ses deux
      //  boutons. Mais les champs « Ist von / Ist bis » et les boutons
      //  🟢 anwesend / 🔴 abwesend ne regardaient QUE `darf` — le droit du
      //  profil — et jamais le statut du groupe.
      //
      //  Mesuré en production : carte « FINALTEST-BAU-001 · Di 11.08.26 ·
      //  abgeschlossen », champs Ist présents et `disabled === false`.
      //
      //  Cette Präsenz est, de l'aveu même de l'écran, « die Grundlage der
      //  LN-Prüfung » : les heures réellement faites, celles qui justifient le
      //  Nachweis puis la facture. Un contrôle qu'on déclare clos et qui reste
      //  ouvert à la saisie ne protège rien — et la trace « X a clôturé le
      //  12.08 à 09:35 » couvre alors des chiffres modifiés après elle.
      //
      //  Rouvrir reste possible, et visible : « ↩ wieder öffnen » existe. Ce
      //  qui disparaît, c'est la modification SILENCIEUSE sous un cadenas.
      // ============================================================
      const zu = st === "abgeschlossen";
      // S63 — les absents que personne n'a constatés, calculés UNE fois par
      // carte : la ligne d'avertissement et la porte du cadenas lisent la même.
      const fehltBefund = luecken(g);
      const zuMonat = imAbschluss(g);   // n°239 — le mois, pas le contrôle
      const dd = dayDate(week.monday, g.tag);
      // 06.09.2026 — LA COLONNE DU GESTE N'EXISTE QUE SI LE GESTE EXISTE.
      // En lecture (LN-Management, contrôle clos, profil sans droit) la
      // dernière colonne disparaît au lieu de laisser une case vide sous un
      // en-tête qui promet une action.
      const zukunft = !!dd && isoDay(dd) > heuteIso(); const gesteSpalte = darf && !zu && !!setAnwesen;   // P052-2 : « bestätigen » et « abschließen » ne s’offrent pas sur une Schicht à venir (zukunft, plus bas)
      return (<div key={`${g.bi}|${g.tag}`} data-such-key={`pk:${g.bi}|${g.tag}`} data-praesenz={`${g.bi}|${g.tag}`} className="pkx-card">
        <div className="pkx-h">
          <b>{g.baustelle || "—"}</b>
          <span className="pkx-tag">{tt(DAYS_S[g.tag])} {dd ? dateLabel(dd) : ""}</span>
          <span className={"wchip " + (zukunft && st === "noch nicht gemeldet" ? "slate" : STATUS_FARBE[st] || "")}>{tt(zukunft && st === "noch nicht gemeldet" ? "kommt noch" : st)}</span>
          {e && e.ts && <span className="fns">{e.wer || "—"} · {berlinZeit(e.ts)}{e.bemerkung ? ` · „${e.bemerkung}“` : ""}</span>}
        </div>
        <div className="pkx-bilanz fns">
          {tt("geplant")}: <b>{g.bilanz.geplant}</b> · {tt("Ersatz")}: <b>{g.bilanz.ersatz}</b> ·
          {" "}{tt("abwesend")}: <b>{g.bilanz.abwesend}</b> · {tt("mit Ist-Zeit")}: <b>{g.bilanz.mitIst}</b>
        </div>
        {/* ============================================================
            06.09.2026 · ORDRE DE PROPRIETAIRE — « l onglet Praesenz doit egalement
            etre mieux formate ».

            CE QUI ETAIT MESURE : la ligne portait QUATRE colonnes de grille
            pour SIX contenus, dont deux CONDITIONNELS — la différence ne
            paraît qu'avec quatre heures saisies, le motif qu'avec une absence
            qualifiée. D'une ligne à l'autre, les mêmes faits ne tombaient
            donc jamais sous la même colonne, et le motif finissait en QUEUE
            de ligne, derrière les boutons : la seule phrase qui distingue
            « Krank (AU) » de « unentschuldigt » était la plus mal placée.

            Six colonnes NOMMÉES, comme le journal du material : chaque
            cellule existe toujours (un tiret quand le fait manque), et sous
            640 px elle reprend son étiquette par `data-l`.
            ============================================================ */}
        <div className="pk-kopf">
          <span>{tt("Mitarbeiter")}</span>
          <span>{tt("Soll")}</span>
          <span>{tt("Ist")}</span>
          <span>{tt("Differenz")}</span>
          <span>{tt("Status")}</span>
          {gesteSpalte && <span>{tt("Aktion")}</span>}
        </div>
        {g.personen.map((p, i) => {
          const pk = personKey(p);
          // Les setters d'App persistent la VALEUR (pas d'updater-fonction).
          // n°239 : sur un mois clos, l'écriture passe d'abord par le motif.
          // `el` sert à RENDRE la valeur saisie quand la correction est
          // refusée — le champ est non contrôlé, sans quoi il afficherait une
          // heure que personne n'a enregistrée.
          const istSetzen = async (feld, eingabe, el) => {
            if (el && el.dataset && String(eingabe == null ? "" : eingabe).trim() === (el.dataset.srv || "")) return; const basis = istRef.current || ist || {};   // PR-tl-c-01 : rien tapé depuis le dernier état serveur → rien à écrire
            const alt = (basis[pk] && basis[pk][feld]) || (p.real && p.real[feld]) || "";
            // 16.10.2026 · BUGS-947 S119-4 — UNE HEURE, OU RIEN. Le champ est
            // libre : « abc », « 7 », ou une case videe partaient tels quels
            // dans `state:ist` avec `st: "ok"`, c'est-a-dire DANS LA PAIE
            // (« une Ist-Zeit confirmee est exactement ce que le Lohn
            // paiera »). On n'accepte que « H:MM » / « HH:MM » / « HH.MM »,
            // normalise sur deux points comme `splitUhrzeit` le fait du plan ;
            // tout le reste rend au champ la valeur d'avant et le dit.
            const roh = String(eingabe == null ? "" : eingabe).trim();
            const wert = normierteIstZeit(roh);
            if (roh !== "" && wert === null) {
              if (el) el.value = alt;
              toast && toast(tt("Zeiten im Format HH:MM"), "warn");
              return;
            }
            // Une case videe ne se confirme pas : elle rend la valeur d'avant.
            if (roh === "") { if (el) el.value = alt; return; } if (wert === normierteIstZeit(alt)) { if (el) el.value = wert; return; } /* REV-DF-1111 F04 ② : « 7:00 » sur « 07:00 » se réaffiche normalisé · MOD-DF-1111 ⑤ : sortir du champ SANS changer l'heure n'est pas une saisie — rien ne s'écrit, et une Ist-Zeit « offen » n'est pas libérée pour la paie par un simple passage du curseur */ let frei = true;
            // La carte relue, et non la capture du rendu (S119-4) ; REV-DF-1111 P012-2 / P092-2 : Beginn = Ende refusé, > 14 h demandé (mêmes gardes que la Zeiterfassung, `istDauerPruefung`). · FAUTE-A2-partiels-23 (13.11) : AVANT la porte du mois clos — une durée refusée ne laisse plus de « korrektur_* » fantôme au Verlauf
            { const b0 = istRef.current || ist || {}; const pr = istDauerPruefung(feld === "von" ? wert : (b0[pk] && b0[pk].von) || (p.real && p.real.von) || "", feld === "bis" ? wert : (b0[pk] && b0[pk].bis) || (p.real && p.real.bis) || "");
              if (pr.fehler) { if (el) el.value = alt; toast && toast(tt(pr.fehler), "warn"); return; } if (pr.rueckfrage && !await frage({ titel: tt("Ist-Zeit prüfen"), text: tt(pr.rueckfrage), okLabel: tt("So speichern"), gefahr: false })) { if (el) el.value = alt; return; } }
            if (wert !== String(alt || "")
              && !(frei = await korrekturFreigabe(g, { feld: "ist_" + feld, person: p.name,
                text: tt(feld === "von" ? "Ist von" : "Ist bis"),
                vorher: alt || "—", nachher: wert || "—" }))) {
              if (el) el.value = alt;
              return;
            }
            const jetzt = istRef.current || ist || {};
            const nv = feld === "von" ? wert : (jetzt[pk] && jetzt[pk].von) || (p.real && p.real.von) || "";
            const nb = feld === "bis" ? wert : (jetzt[pk] && jetzt[pk].bis) || (p.real && p.real.bis) || "";
            // R3.3 · F5 : « ok » (= payé sur l'Ist) seulement par un profil qui libère (sonder.ist_freigabe).
            const st = istMarkeNachKorrektur({ rolle: drole, vorher: jetzt[pk] || null, von: nv, bis: nb, plan: p.geplant || null });   // ZF-04 : le plan dit s'il y a quelque chose à trancher
            const ohneSt = { ...(jetzt[pk] || {}) }; delete ohneSt.st;
            const neu = { ...jetzt, [pk]: { ...ohneSt, ...(st ? { st } : {}), von: nv, bis: nb } };
            istRef.current = neu;
            if (el) el.value = wert;
            const istZusage = setIst && setIst(neu, typeof frei === "string" ? { grund: frei } : undefined); istEntscheidGlockeNach(setIst ? istZusage : false, notificationsRepository, pk, neu[pk]);   // 27.10.2026 : la phrase du mois clos part avec l'heure
          };
          // ============================================================
          //  05.09.2026 · S05 — L'APPEL DU MATIN : 🔴 SANS UN MOT.
          //
          //  Ce qui partait d'ici, mois ouvert, était une accusation en un
          //  clic : `{st:"abwesend"}`, sans motif et sans une ligne de
          //  Verlauf. Trois faits du scénario s'y jouent :
          //   · 06:02 — le motif est PFLICHT (« unentschuldigt · nicht
          //     erschienen ») ;
          //   · 09:34 — il se CORRIGE (« Krank (AU) ») sans que le premier
          //     état disparaisse : deux lignes, jamais un écrasement ;
          //   · F5 entre les deux — Kevin revoit `unentschuldigt`, pas un
          //     écran vide : le motif vit dans `state:anwesen`, avec l'état.
          //  Sur un mois CLOS, `korrekturFreigabe` demande déjà SA phrase et
          //  écrit déjà SA ligne (§5.2, n°239) : on la réutilise telle quelle
          //  au lieu de poser deux fois la même question.
          // ============================================================
          const anwesenSetzen = async (s) => {
            const alt = (anwesen && typeof anwesen[pk] === "object" && anwesen[pk]) || null;
            const vorherStatus = p.anwesend || "";
            const vorherGrund = (alt && alt.grund) || "";
            const zuMon = imAbschluss(g);
            let grund = vorherStatus === s ? vorherGrund : "";
            if (s === "abwesend" && !zuMon) {
              const neuerFall = vorherStatus !== "abwesend";
              const a = await frage({
                titel: tt(neuerFall ? "Abwesenheit festhalten — Grund ist Pflicht"
                  : "Grund der Abwesenheit korrigieren"),
                gefahr: false,
                text: `${p.name || "—"} · ${g.baustelle || "—"}${dd ? " · " + dateLabel(dd) : ""}`,
                details: tt(neuerFall
                  ? "Ohne Grund ist eine Abwesenheit kein Befund: der Grund steht im Verlauf, im Lohn und in der Personalakte."
                  : "Der bisherige Grund bleibt im Verlauf stehen — er wird nicht überschrieben, sondern ergänzt."),
                eingabe: { label: "Warum fehlt die Person?", pflicht: true, mehrzeilig: true,
                  platzhalter: vorherGrund || "unentschuldigt · nicht erschienen" },
                okLabel: tt(neuerFall ? "Abwesenheit speichern" : "Grund korrigieren"),
              });
              if (!a.ok) return; { const jetzt = (anwesenRef.current || {})[pk]; const jetztSt = (jetzt && typeof jetzt === "object" ? jetzt.st : jetzt) || ""; if (jetztSt !== ((alt && alt.st) || (typeof (anwesen || {})[pk] === "string" ? anwesen[pk] : ""))) { toast && toast(`${tt("Inzwischen geändert")}: ${p.name || "—"} → ${tt(jetztSt || "—")} — ${tt("bitte erneut entscheiden")}`, "warn"); return; } }   // PR-tl-c-02 : changé pendant la boîte → on le dit, on n’écrase pas
              grund = a.text.trim();
            }
            // ============================================================
            //  05.09.2026 · KONF2, S05 — L'ORDRE DES DEUX PORTES.
            //
            //  La garde du motif tombait AVANT que la question du mois clos
            //  ne soit posée. Sur un mois en Abschluss, `frage()` est sauté
            //  ici EXPRÈS — c'est `korrekturFreigabe` qui interroge, §5.2 —
            //  si bien que `grund` restait vide, que `praesenzGrundFehler`
            //  refusait le geste, et que PLUS PERSONNE ne pouvait écrire
            //  « abwesend » sur un mois clos. Le n°239 et la décision 16 de
            //  Proprietaire disent l'inverse : un mois clos SE corrige, avec un
            //  motif et un nom. Pire encore, le `return grund || true` posé
            //  le matin même n'était jamais atteint depuis cette porte — du
            //  code mort derrière un refus, et c'est très exactement le
            //  « kein Bildschirm » que la confirmation a rendu sur elle.
            //
            //  La règle ne bouge PAS d'un mot et reste appelée avant toute
            //  écriture du magasin ; elle se relit APRÈS la porte, quand le
            //  motif que la porte vient d'exiger est enfin là. Une porte ne
            //  refuse pas une réponse qu'elle n'a pas encore demandée.
            // ============================================================
            if (!zuMon) {
              const fehler = praesenzGrundFehler(s, grund);
              if (fehler) { toast && toast(tt(fehler), "warn"); return; }
            }
            const aktion = praesenzAktion({ vorherStatus, vorherGrund, status: s, grund });
            if (!aktion) return;   // rien ne bouge : pas de clic à archiver
            const frei = await korrekturFreigabe(g, { feld: "anwesenheit", person: p.name,
              text: tt("Anwesenheit"),
              vorher: praesenzWortlaut(vorherStatus, vorherGrund),
              // Mois OUVERT : `grund` est déjà là — la boîte du dessus vient de
              // l'exiger — et la porte rend `true` sans jamais appeler ceci.
              // Mois CLOS : `grund` est encore vide à cette ligne, et la seule
              // phrase qui existe est celle que la porte est en train de
              // demander. L'APRÈS du journal se compose donc AVEC elle.
              nachher: (phrase) => praesenzWortlaut(s, grund || phrase), pruefen: (phrase) => praesenzGrundFehler(s, grund || phrase) });   // FAUTE-A2-partiels-23 : la règle juge le motif AVANT la trace
            if (!frei) return;
            // Le mois clos exige SA phrase : elle devient le motif du dossier.
            if (zuMon && typeof frei === "string") grund = frei;
            // …et la MÊME règle la juge. Un motif blanc arraché au §5.2 ne
            // vaut pas mieux qu'un motif blanc arraché ici : la maison ne
            // demande pas deux poids selon la porte par laquelle le fait
            // entre. C'est le second appel de la garde, celui que l'ordre
            // d'avant rendait impossible.
            if (zuMon) {
              const fehler = praesenzGrundFehler(s, grund);
              if (fehler) { toast && toast(tt(fehler), "warn"); return; }
            }
            // S119-5 : le verdict d'abord. Ni trace ni message avant de
            // savoir que `state:anwesen` a bien recu le constat.
            try {
              await anwesenSchreiben(pk, { st: s, ts: new Date().toISOString(),
                name: akteur || drole, grund: grund || null });
            } catch (e) {
              toast && toast(tt(schreibFehlerText(e)), "err");
              return;
            }
            // Mois clos : `korrekturFreigabe` a déjà écrit sa ligne
            // `korrektur_*` — en ajouter une seconde ferait deux traces pour
            // un seul fait.
            if (!zuMon) {
              logEreignis({ domaene: "durchfuehrung", aktion,
                akteur: akteur || null,
                vorher: praesenzWortlaut(vorherStatus, vorherGrund),
                nachher: praesenzWortlaut(s, grund),
                grund: grund || null,
                ref: { tag: week.tag, bi: g.bi, d: g.tag, schichtDatum: gruppenDatum(g),
                  baustelle: g.baustelle || null, name: p.name || null },
                details: { was: "anwesenheit", status: s },
              }).catch((err) => console.warn("[praesenz] Verlauf", err));
            }
          };
          // S04 — la DIFFÉRENCE en clair, affichée seulement quand les quatre
          // heures existent ; le jour va avec (SOLL-X18-DST, changement d'heure).
          const abw = p.real ? istAbweichung({ plan: p.geplant, ist: p.real,
            datum: gruppenDatum(g) }) : null;
          // S05 — le motif enregistré avec la présence. `state:anwesen` porte
          // encore d'anciennes entrées en CHAÎNE nue (App.jsx l.12110) : on ne
          // lit un champ que sur un objet.
          const anwGrund = (anwesen && typeof anwesen[pk] === "object"
            && anwesen[pk] && anwesen[pk].grund) || "";
          // 06.09.2026 — LA LIGNE DE L'ABSENT PORTE SA MARQUE : une bande et
          // un retrait. « nicht durchgeführt » compte comme absence — c'est
          // déjà la règle du bilan de la carte (`praesenzVergleich`).
          const fehlt = p.anwesend === "abwesend" || p.nichtDurchgefuehrt;
          // n°193 — « pas encore regardé » n'est PAS « n'était pas là » :
          // sans constat, la colonne le dit en toutes lettres et reste grise.
          const anwLabel = p.anwesend || "noch nicht geprüft";   // A2 1223 : avant le jour de la Schicht, personne n'est « présent » et aucune heure n'est faite (P022-1, la règle de la Zeiterfassung) ; une absence connue se note
          return (<div key={pk || i} className={"pkx-row pk-zeile" + (fehlt ? " pk-fehlt" : "")}>
            <span className="pkx-name pk-z" data-l={tt("Mitarbeiter")}><b>{p.name}</b> <em className="tagfn">{p.funktion}</em>
              {p.ersatz && <span className="wchip amber" title={tt("gemeldet ≠ abgerechnet — Ersatz")}>{tt("Ersatz")}: {p.gemeldet} → {p.abgerechnet}</span>}
              {p.nichtDurchgefuehrt && <span className="wchip red">{tt("nicht durchgeführt")}</span>}</span>
            <span className="pkx-zeit pk-z pk-soll fns" data-l={tt("Soll")}>{p.geplant.von || "—"}–{p.geplant.bis || "—"}</span>
            {/* 06.09 : `setIst` complète la garde. En LN-Management le module
                se monte SANS setter — les champs s'ouvraient quand même et la
                frappe partait au néant : un champ qui avale une heure sans la
                garder ment plus qu'un champ absent. */}
            <span className="pk-z pk-real" data-l={tt("Ist")}>
            {darf && !zu && !zukunft && setIst ? (<span className="pkx-ist">
              {/* Audit des champs 04.09.2026 — deux champs voisins que seul un
                  texte fantôme distinguait : le placeholder disparaît à la
                  frappe, et l'étiquette avec lui. */}
              <input className="inp mini" placeholder={tt("Ist von")} aria-label={tt("Ist von")}
                defaultValue={(p.real && p.real.von) || (ist && ist[pk] && ist[pk].von) || "" /* MOD-DF-1111 ⑨ : une Ist-Zeit à moitié saisie se relit */}
                onBlur={(ev) => istSetzen("von", ev.target.value, ev.target)} ref={(el) => { const v = (p.real && p.real.von) || (ist && ist[pk] && ist[pk].von) || ""; if (el && document.activeElement !== el && el.dataset.srv !== v) { el.value = v; el.dataset.srv = v; } }}   /* PR-tl-c-01 : hors focus, le champ suit le serveur *//>
              <input className="inp mini" placeholder={tt("Ist bis")} aria-label={tt("Ist bis")}
                defaultValue={(p.real && p.real.bis) || (ist && ist[pk] && ist[pk].bis) || ""}
                onBlur={(ev) => istSetzen("bis", ev.target.value, ev.target)} ref={(el) => { const v = (p.real && p.real.bis) || (ist && ist[pk] && ist[pk].bis) || ""; if (el && document.activeElement !== el && el.dataset.srv !== v) { el.value = v; el.dataset.srv = v; } }}   /* PR-tl-c-01 : hors focus, le champ suit le serveur *//>
            </span>) : (p.real ? <span className="pkx-ist fns">{p.real.von}–{p.real.bis}</span>
              : <span className="fns pk-leer">—</span>)}</span>
            {/* Le mot « Differenz » existe déjà dans les six langues : la
                différence se lit en turc et en polonais comme en allemand,
                sans qu'aucune clé neuve n'attende une traduction. Le mot est
                passé dans l'en-tête de colonne : le jeton ne porte plus que
                le chiffre, en chiffres tabulaires. */}
            <span className="pk-z pk-diff" data-l={tt("Differenz")}>
              {abw ? <span className={"wchip " + (abw.art === "gleich" ? "green" : "amber")}
                title={`${tt("Differenz")}: ${tt("Ist")} / ${tt("geplant")}`}>{abw.text}</span>
                : <span className="fns pk-leer">—</span>}</span>
            {/* S05 — LE MOTIF SE LIT SUR LA LIGNE, pas seulement au Verlauf.
                Après un F5, c'est lui qui distingue « unentschuldigt » de
                « Krank (AU) » : sans lui, l'écran remontre une absence nue et
                le fait du matin est perdu de vue. 06.09 : il vit SOUS le jeton
                d'état, dans sa colonne — plus en queue de ligne derrière les
                boutons — et il tient sur deux lignes au plus. */}
            <span className="pk-z pk-status" data-l={tt("Status")}>
              <span className="pk-status-in">
                <span className={"wchip " + (fehlt ? "red" : p.anwesend === "anwesend" ? "green" : "slate")}>{tt(zukunft && !p.anwesend ? "kommt noch" : anwLabel)}</span>
                {anwGrund && <span className="pk-grund fns" title={tt("Grund der Abwesenheit")}>{anwGrund}</span>}{abgleich && (() => { const z = ckZeile(g, p); const cs = CHECKIN_STATUS.find((x) => x.key === checkinStand(z)); return <>
                  {cs && <span className="wchip slate" data-checkin={cs.key} title={tt("Unterwegs · Vor Ort · Feierabend — vom Mitarbeiter gemeldet, vom Server mit Uhrzeit versehen.")}>📱 {tt(cs.label)}</span>}
                  {checkinWiderspruch(p, z) && <span className="wchip red" data-checkin-widerspruch="1">⚠ {tt("Abweichung gemeldet")}</span>}</>; })()}
              </span></span>
            {gesteSpalte && (<span className="pk-z pk-geste no-print" data-l={tt("Aktion")}>
              <span className="anw-btns">
              {[["anwesend", "🟢"], ["abwesend", "🔴"]].filter(([s]) => !zukunft || s !== "anwesend" || p.anwesend === s).map(([s, ic]) => (
                <button key={s} className={"anw" + (p.anwesend === s ? " on" : "")}
                  title={zuMonat ? tt("Abgeschlossener Monat — Grund angeben") : ""}
                  onClick={() => einmal("anw|" + pk, () => anwesenSetzen(s))}>
                  {ic} {tt(s)}{zuMonat ? " 🔒" : ""}</button>))}
              </span></span>)}
          </div>);
        })}{!zu && !zuMonat && String(gruppenDatum(g) || "") >= heuteIso() && g.personen.filter((p) => p.anwesend === "abwesend" && p.name && !p.ersatz /* déjà remplacée : la place garde « abwesend », la personne n'est plus la même */).map((p) => <FolgenTor key={`t2-${personKey(p)}`} still geste="praesenz_fehlt" daten={{ datum: gruppenDatum(g), name: p.name, maId: p.maId || "" }} toast={toast} />)}{/* T2 (24.12.2026), clé zwilling:folgen_vor_geste_1224 (AUS : rien) : qui est noté absent d'une Schicht pas encore finie, ce que cela ouvre et qui peut venir */}
        {/* S63 (06.09.2026) — LA CONTRADICTION SE LIT SANS CLIQUER. Le refus
            de la clôture serait un mur si l'écran ne disait qu'au moment du
            clic ce qu'il attend : la ligne nomme les hommes marqués absents
            que la paie va payer, et le bouton qui tranche. Elle disparaît
            d'elle-même dès qu'un constat existe, dans un sens ou dans
            l'autre. */}
        {!zu && darf && fehltBefund.length > 0 &&
          <div className="fns">⚠ {tt("Abwesend, aber nichts festgestellt — die Schicht würde bezahlt")}
            {": "}{fehltBefund.map((l) => l.name).join(" · ")}
            {" · "}{tt("Die Anwesenheit allein geht nicht in den Lohn — nur die Feststellung der Durchführung. Zuerst unter „BEENDETE SCHICHTEN“ feststellen (✓ Durchgeführt oder ✗ Nicht durchgeführt), dann abschließen.")}</div>}
        {zu && darf && <div className="fns">🔒 {tt("Kontrolle abgeschlossen — zum Ändern zuerst wieder öffnen.")}</div>}
        {kl.length > 0 && <div className="fns">💬 {tt("Klärungen")}: {kl.map((k) => `${k.status === "abgeschlossen" ? "✓" : "…"} ${k.frage}`).join(" · ")}</div>}
        {darf && (<div className="pkx-actions no-print">
          {st !== "abgeschlossen" && !zukunft && <button data-anker="teamleiter-praesenz-kontrolle" className="btn-ghost sm" title={zuMonat ? tt("Abgeschlossener Monat — Grund angeben") : ""}
            onClick={() => einmal(`ent|${g.bi}|${g.tag}`, () => entscheiden(g, "bestaetigt"))}>{tt("✓ Situation bestätigen")}{zuMonat ? " 🔒" : ""}</button>}
          {st !== "abgeschlossen" && !zukunft && <button className="btn-ghost sm" title={zuMonat ? tt("Abgeschlossener Monat — Grund angeben") : ""}
            onClick={() => einmal(`ent|${g.bi}|${g.tag}`, () => entscheiden(g, "abgeschlossen"))}>{tt("🔒 Kontrolle abschließen")}</button>}
          {e && <button className="linkbtn" title={zuMonat ? tt("Abgeschlossener Monat — Grund angeben") : ""}
            onClick={() => einmal(`ent|${g.bi}|${g.tag}`, () => entscheiden(g, "offen"))}>{tt("↩ wieder öffnen")}{zuMonat ? " 🔒" : ""}</button>}
        </div>)}
      </div>);
    })}
  </div>);
}

// 13.11.2026 · FAUTE-A2-partiels-11 — « 🔒 Kontrolle abschließen » passait à
// côté de `bestaetigenPruefung` (AUD-D07-G2-007) : à 03:13, une Schicht de
// 07:00 se fermait et s'attestait. Interrupteur
// read_from["durchfuehrung.abschluss_pruefung"] = "an"
// (docs/schalter/durchfuehrung-abschluss-pruefung.md). Absent = AUS : le
// cadenas d'avant, mot pour mot. Écrit en fin de fichier : ses numéros de
// ligne sont cités ailleurs.
export const ABSCHLUSS_PRUEFUNG_SCHALTER = "durchfuehrung.abschluss_pruefung";
export function abschlussPruefungAn() { try { return schalterAn(ABSCHLUSS_PRUEFUNG_SCHALTER); } catch { return false; } }
/** La garde AUD-D07-G2-007 joue-t-elle pour ce geste ? « bestätigt » toujours ;
 *  « abgeschlossen » sous EIN seulement ; « offen » jamais. */
export function pruefungGilt(status) { return status === "bestaetigt" || (status === "abgeschlossen" && abschlussPruefungAn()); }
