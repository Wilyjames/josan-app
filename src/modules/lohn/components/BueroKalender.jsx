// ============================================================
//  BÜRO-KALENDER — LA SECONDE OPTION DE SAISIE (Wortlaut 227, update 17 bis).
//
//  « un panel visuel a sa disposition ou il choisie plutot les jour ou le
//    mitarbeiter qui travaille au buro n etait pas la..comme ca c est plus
//    rapide » (29.09.2026, Proprietaire, CEO).
//
//  CE QUE CET ÉCRAN EST. Le mois d'UN salarié de bureau, une case par jour,
//  prérempli par la règle de son contrat et par les jours fériés de la
//  maison. Un clic pose une ABSENCE ; tout ce qui reste vaut « nach
//  Vertrag », et chaque case DIT d'où elle tient sa valeur. « Monat
//  übernehmen » pose les écritures par la porte d'hier — `bueroRepository.
//  eintragen`, ses droits, son verrou de mois clos, sa `freigabeSperre`, son
//  Verlauf. Rien ne compte avant la validation explicite du mois, qui est la
//  même qu'avant : ces écritures naissent sans `geprueft`.
//
//  CE QUE CET ÉCRAN NE FAIT PAS.
//   · Il ne calcule aucun euro. La paie du bureau a une autorité,
//     `bueroLohnMonat`, et elle vit à côté.
//   · Il n'écrit RIEN sur un jour d'absence (bueroKalender.js, règle ①) :
//     le bulletin fabrique déjà ces journées depuis les Anträge approuvés et
//     la liste 🎌, et une ligne Büro posée dessus les paierait deux fois.
//   · Il n'écrase jamais une écriture saisie à la main : elle s'affiche,
//     elle compte, et le clic dessus est refusé en NOMMANT son refus.
//   · Il ne lit pas un statut dans un bouton (charte 4B.6) : la case est un
//     bouton de surface neutre, et l'état se lit dans la pastille qu'elle
//     contient. Ce qui colore la case, c'est le FOCUS et la sélection — des
//     états d'interaction, pas des faits.
//
//  LE PIÈGE QUE CET ÉCRAN REFUSE DE TOMBER : `null` n'est pas `[]`. Il se
//  présente DEUX fois, et les deux coûtent de l'argent.
//   · Tant que les Anträge n'ont pas été LUS, on ne sait pas si un jour est
//     un Urlaub approuvé. Proposer « nach Vertrag » sur ce doute-là écrirait
//     une journée de travail sur un congé, et le jour serait payé deux fois.
//   · Tant que les écritures `state:buero` du mois n'ont pas été LUES, on ne
//     sait pas quels jours sont déjà saisis. Une liste vide lue comme « rien
//     n'est saisi » ferait reposer une journée par-dessus celle qui existe,
//     et le mois porterait deux fois les mêmes heures.
//  Dans les deux cas l'écran attend, il DIT ce qu'il attend, et sa porte
//  reste fermée avec son motif. `liste` vaut donc `null` par défaut : une
//  valeur absente ne doit jamais réveiller un `[]` qui ment.
//
//  Mobile : une colonne sous 430 px (chaque case porte alors sa date en
//  clair), en-tête collant, actions au pouce, cibles 44 px, aucun
//  défilement horizontal. Bureau : sept colonnes, survols courts, focus
//  visible. Jetons de `styles.js` seulement — bloc ANKER-Z5-BUEROKALENDER.
//
//  LES ANCRES (clause 232, 29.09.2026). Chaque zone et chaque geste porte un
//  `data-anker` STABLE, préfixé `bk-`. Une classe habille et se refait au
//  premier coup de peinture ; un texte se traduit en cinq langues ; ni l'une
//  ni l'autre ne tient une recette. L'ancre, elle, ne change que si le geste
//  change — c'est elle que le registre des 191 pages vise, et c'est par elle
//  qu'une sonde d'écran mesure un EFFET plutôt qu'un clic. Les ancres des
//  cases portent leur date (`bk-tag-2026-10-06`) : une recette nomme le jour
//  qu'elle vise, jamais un rang dans une grille qui bouge avec le mois.
//  Le banc de cet écran les compte, zone par zone et geste par geste — sans
//  lui, une ancre retirée par distraction ne se verrait nulle part.
// ============================================================
import { useMemo, useRef, useState } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { sGet } from "../../../lib/storage.js"; import { useLeseFehler } from "../../../lib/leseFehlerHook.js";
// 30.09.2026 : le jour montré à la personne s'écrit « 28.09.2026 » (berlinDatum,
// comme le reste du Lohn) ; la clé ISO reste dans les attributs et le magasin.
import { DAYS_S, monthLabel, berlinDatum } from "../../../lib/dates.js";
import { bueroRepository, BUERO_SAMMEL_SCHALTER } from "../buero.js"; import { schalterAn } from "../../../data/backendFlag.js"; const sammelAn = () => { try { return schalterAn(BUERO_SAMMEL_SCHALTER); } catch { return false; } };   /* P30 (buero:monat_uebernehmen_sammel) */ import { halbtageVerbuchen } from "../bueroUrlaubHalbtag.js";   // fix congés ② (11.11)
import {
  kalenderVorschlag, ausnahmeSetzen, eintraegeAus, kalenderBilanz, tastaturZiel,
  klicksNachUebernahme, AUSNAHME_ARTEN, GRUND_PFLICHT, ART_LABEL, QUELLE_LABEL, LEGENDE,
} from "../bueroKalender.js";

const fh = (h) => (Math.round((+h || 0) * 100) / 100).toLocaleString("de-DE");

/** Le ton de la pastille d'une case. Un ton par état, et JAMAIS sur le
 *  bouton lui-même : la pastille porte le fait, la case porte le geste. */
const TON = {
  nach_vertrag: "slate", erfasst: "green", feiertag: "blue",
  urlaub: "amber", krank: "red", unbezahlt: "red", sonstiges: "slate",
};


export default function BueroKalender({ monat, sd, bkonfig = {}, liste = null,
  geschlossen = false, darfBuchen = true, wer = "Lohnbüro", toast }) {
  const [maWahl, setMaWahl] = useState("");
  // 14.10.2026 (LAUF 4, D-IDEM — forme (a)) — LA CLEF DU LOT « Monat
  // uebernehmen ». Elle est frappée au premier appui et gardée tant que la
  // reprise n'a pas abouti ; chaque journée écrite en dérive la sienne (voir
  // `uebernehmen`). Un second appui, un F5 pendant l'écriture ou un rejeu de la
  // file hors-ligne repart avec la MÊME clef de lot : la porte rend alors
  // chaque journée déjà écrite, au lieu de doubler le mois.
  const uebernahmeRufRef = useRef(null);
  // Les clics de la session : `{ [datum]: { art, halb, grund } }`. Une case
  // absente de cet objet vaut sa PROPOSITION — retirer une exception, c'est
  // retirer sa clé, et c'est l'annulation dans la session.
  const [klicks, setKlicks] = useState({});
  const [wahl, setWahl] = useState("urlaub");
  const [halb, setHalb] = useState(false);
  const [fokus, setFokus] = useState("");

  // `null` ≠ `[]` : tant que la lecture n'a pas rendu un tableau, on ne sait
  // pas s'il existe un Urlaub approuvé sur ce mois (voir l'en-tête).
  const antraegeQ = useQuery({ queryKey: ["antraege", "lohn"], queryFn: () => sGet("state:antraege", []) }); const antraegeGefallen = !!useLeseFehler("state:antraege");   // P7-LOHN : eine gefallene Lesung liefert `[]` — das hieße « kein Urlaub »
  const antraege = !antraegeGefallen && Array.isArray(antraegeQ.data) ? antraegeQ.data : null;
  // Le même refus pour les écritures du mois : un tableau, ou rien. Un
  // `[]` fabriqué pendant la lecture dirait « aucun jour n'est saisi »
  // alors qu'on ne sait pas encore — et la reprise doublerait ces jours.
  const eintraege = Array.isArray(liste) ? liste : null;

  const mitarbeiter = useMemo(() => (sd && sd.mitarbeiter) || [], [sd]);
  // Quand UNE SEULE personne porte des Büro-Konditionen, il n'y a pas de
  // choix à faire : l'écran s'ouvre sur elle. À deux, il ne devine plus —
  // deviner reviendrait à montrer le mois de quelqu'un qu'on n'a pas nommé.
  // Valeur DÉRIVÉE et non un état initial : `bkonfig` qui change se voit.
  const maId = useMemo(() => {
    if (maWahl) return maWahl;
    const mit = mitarbeiter.filter((m) => bkonfig[m.id] && !bkonfig[m.id].entfernt);
    return mit.length === 1 ? mit[0].id : "";
  }, [maWahl, mitarbeiter, bkonfig]);
  const ma = useMemo(() => mitarbeiter.find((m) => m.id === maId) || null, [mitarbeiter, maId]);
  const feiertage = useMemo(() => (sd && sd.zuschlaege && sd.zuschlaege.feiertage) || [], [sd]);

  // ------------------------------------------------------------
  //  LE CALENDRIER : la proposition, puis les clics repliés dessus.
  //  Un clic qui ne tient plus (la case a reçu une écriture manuelle depuis)
  //  n'est pas avalé : il est NOMMÉ et rendu à l'écran.
  // ------------------------------------------------------------
  const { kalender, verworfen, fehler } = useMemo(() => {
    if (!ma || antraege == null || eintraege == null) return { kalender: null, verworfen: [], fehler: null };
    let k;
    try {
      k = kalenderVorschlag({ ma, konfigMa: bkonfig[ma.id] || null, monat,
        feiertage, antraege, vorhandene: eintraege, sd });   // L-3 (porte c-lohn1) : les fériés calculés de la maison
    } catch (e) { return { kalender: null, verworfen: [], fehler: e.message }; }
    const weg = [];
    for (const [datum, a] of Object.entries(klicks)) {
      try { k = ausnahmeSetzen(k, datum, a.art, { halb: a.halb, grund: a.grund }); }
      catch (e) { weg.push(`${berlinDatum(datum)} — ${e.message}`); }   // 11.11.2026 · revue lohn2 (B-1) : la règle du 30.09 (« 28.09.2026 », jamais la clef ISO) valait partout sauf ici
    }
    return { kalender: k, verworfen: weg, fehler: null };
  }, [ma, antraege, eintraege, bkonfig, monat, feiertage, klicks, sd]);

  const bilanz = useMemo(() => (kalender ? kalenderBilanz(kalender) : null), [kalender]);
  const neue = useMemo(() => {
    if (!kalender) return null;
    try { return eintraegeAus(kalender).filter((e) => e.bestehend == null); }
    catch { return null; }        // le motif est déjà porté par `kalender.fehlt`
  }, [kalender]);

  // ------------------------------------------------------------
  //  POURQUOI LA PORTE REFUSE — une seule phrase, lue par le bouton ET par
  //  chaque case. Un contrôle désactivé dit toujours pourquoi (S38).
  // ------------------------------------------------------------
  const sperrgrund = !darfBuchen
    ? tt("Nur die Lohnbuchhaltung erfasst Büro-Stunden")
    : geschlossen
      ? tt("Dieser Büro-Monat ist geschlossen — es wird nichts mehr erfasst.")
      : "";
  const uebernahmeGrund = sperrgrund
    || (!ma ? tt("Mitarbeiter wählen")
      : antraege == null ? tt("Anträge noch nicht gelesen — ohne sie könnte ein Urlaubstag doppelt gezählt werden.")
        : eintraege == null ? tt("Erfasste Büro-Tage noch nicht gelesen — ohne sie könnte ein bereits erfasster Tag doppelt geschrieben werden.")
          : fehler ? fehler
          : (kalender && kalender.fehlt.length) ? kalender.fehlt[0].text
            : !neue ? tt("Soll-Stunden je Tag oder je Woche sind für diesen Mitarbeiter nicht hinterlegt — der Kalender erfindet keine Stunden.")
              : !neue.length ? tt("Keine neuen Tage zu übernehmen — jeder Werktag ist entweder erfasst oder eine Abwesenheit.")
                : "");

  const zurueck = () => { setKlicks({}); setFokus(""); };

  const klick = async (t) => {
    if (sperrgrund) return;
    if (klicks[t.datum]) {                       // deuxième clic : on retire
      const reste = { ...klicks }; delete reste[t.datum];
      setKlicks(reste); return;
    }
    // UN REFUS QUI TIENT À LA CASE SE DIT AVANT DE RÉCLAMER QUOI QUE CE SOIT.
    // Le clavier atteint des cases que la souris ne peut pas atteindre (un
    // bouton désactivé ne reçoit pas le clic, la grille reçoit la touche) :
    // sans cet essai, une journée déjà saisie ou un samedi feraient d'abord
    // écrire un motif, puis refuseraient — du travail demandé pour rien.
    // L'essai porte un motif de convenance, jamais stocké : seul un refus
    // qui ne tient PAS au motif peut donc en sortir, et la règle reste à un
    // seul endroit, dans le module pur.
    try { ausnahmeSetzen(kalender, t.datum, wahl, { halb, grund: "?" }); }
    catch (e) { toast && toast(e.message, "err"); return; }
    let grund = "";
    if (GRUND_PFLICHT.includes(wahl)) {
      const a = await frage({
        titel: tt("Ausnahme begründen"),
        text: `${berlinDatum(t.datum)} · ${tt(ART_LABEL[wahl])}`,
        details: tt("Ohne Grund wird diese Ausnahme nicht gesetzt — eine Abwesenheit ohne Motiv lässt sich später nicht mehr erklären."),
        okLabel: tt("Ausnahme setzen"),
        eingabe: { label: tt("Grund (Pflicht)"), pflicht: true },
      });
      if (!a || !a.ok) return;
      grund = a.text;
    }
    // Le refus se mesure AVANT d'enregistrer le clic : un clic refusé ne
    // doit pas rester dans la session pour rougir à chaque rendu.
    try { ausnahmeSetzen(kalender, t.datum, wahl, { halb, grund }); }
    catch (e) { toast && toast(e.message, "err"); return; }
    setKlicks({ ...klicks, [t.datum]: { art: wahl, halb, grund } });
  };

  const taste = (e) => {
    if (!kalender) return;
    const hier = fokus || (kalender.tage[0] || {}).datum;
    const ziel = tastaturZiel(kalender, hier, e.key);
    if (ziel) { e.preventDefault(); setFokus(ziel); return; }
    const t = kalender.tage.find((x) => x.datum === hier);
    if (!t) return;
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); klick(t); return; }
    if (e.key === "Escape" && klicks[t.datum]) {
      e.preventDefault();
      const reste = { ...klicks }; delete reste[t.datum];
      setKlicks(reste);
    }
  };

  const uebernehmen = async () => {
    if (uebernahmeGrund || !neue || !neue.length) return;
    const summe = neue.reduce((s, e) => s + (+e.stunden || 0), 0);
    // 30.09.2026 · P5 — SANS `eingabe`, LA RÉPONSE EST UN BOOLÉEN. Elle était
    // lue comme un objet : `true.ok` vaut `undefined`, donc le geste sortait
    // par le `return` même après un oui, sans un mot. « Monat übernehmen »
    // n'écrivait rien, jamais.
    const ja = await frage({
      titel: tt("Monat übernehmen?"),
      text: `${kalender.name} · ${monthLabel(monat)}`,
      details: `${neue.length} ${tt("Tage")} · ${fh(summe)} h — ${tt("Abwesenheiten schreiben nichts, bereits erfasste Tage bleiben unverändert. Die Stunden zählen erst nach der Prüfung.")}`,
      okLabel: tt("Monat übernehmen"),
    });
    if (!ja) return;
    // 14.10.2026 (LAUF 4, D-IDEM — forme (a)) — LA CLEF DE CET ENVOI, ET POURQUOI
    // ELLE PORTE LE JOUR. « Monat uebernehmen » est UN envoi qui ecrit N
    // journees. Une seule clef pour tout le lot ferait passer les journees 2..N
    // pour des doublons de la premiere : le mois entier tomberait a UNE ligne.
    // Chaque journee recoit donc la clef du LOT plus son jour — stable au
    // rejeu (meme lot, memes jours), distincte dans le lot. L'identite reste la
    // part aleatoire ; le jour ne fait que distinguer les lignes d'UN envoi.
    const lotRuf = uebernahmeRufRef.current
      || (uebernahmeRufRef.current = "r-" + Math.random().toString(36).slice(2, 12)
        + "-" + Date.now().toString(36));
    let ok = 0; const schlecht = []; const geschrieben = new Set();
    if (sammelAn()) { try { const r = await bueroRepository.eintragen({ akteur: wer, sammel: neue.map((e) => ({ maId: e.maId, datum: e.datum, von: e.von, bis: e.bis, stunden: e.stunden, notiz: e.notiz, quelle: e.quelle, clientRequestId: `${lotRuf}-${e.maId}-${e.datum}` })) }); for (const g of (r && r.geschrieben) || []) { ok++; geschrieben.add(g.datum); } for (const f of (r && r.fehler) || []) schlecht.push(`${berlinDatum(f.datum)}: ${f.message}`); } catch (err) { for (const e of neue) schlecht.push(`${berlinDatum(e.datum)}: ${err.message}`); } } else for (const e of neue) {   // P30 (16-M6) : sous buero:monat_uebernehmen_sammel, UN envoi pour le mois (buero.js eintragen({ sammel }), couloir LM) ; AUS = la boucle d'avant, jour après jour
      try {
        await bueroRepository.eintragen({ maId: e.maId, datum: e.datum, von: e.von, bis: e.bis,
          stunden: e.stunden, notiz: e.notiz, akteur: wer, quelle: e.quelle,
          clientRequestId: `${lotRuf}-${e.maId}-${e.datum}` });
        ok++; geschrieben.add(e.datum);
      } catch (err) { schlecht.push(`${berlinDatum(e.datum)}: ${err.message}`); }
    }
    // CE QUI RESTE APRÈS LA REPRISE. La règle vit dans le module pur, avec
    // son motif et son banc — `klicksNachUebernahme` ; l'écran s'y range.
    // La clef du lot retombe : la PROCHAINE reprise est un envoi neuf.
    uebernahmeRufRef.current = null; await halbtageVerbuchen({ kalender, geschrieben, akteur: wer }).catch((err) => { schlecht.push(String((err && err.message) || err)); });   // fix congés ② (verwaltung:urlaub_saisie_fest, EIN) : « Urlaub ½ » compte 0,5 au compte ; AUS = rien
    setKlicks(klicksNachUebernahme(klicks, geschrieben));
    // Un échec partiel ne se tait jamais : il nomme le premier jour tombé et
    // combien d'autres ont suivi. Un « ✓ » sur une moitié de mois serait le
    // faux vert exact que la maison a déjà payé.
    if (schlecht.length) {
      toast && toast(`${ok} ${tt("Tage erfasst")} · ${schlecht.length} ${tt("abgelehnt")} — ${schlecht[0]}`, "err");
    } else {
      toast && toast(`${tt("Monat übernommen")} · ${ok} ${tt("Tage erfasst")}`);
    }
  };

  // ------------------------------------------------------------ rendu
  const erster = kalender && kalender.tage.length ? kalender.tage[0] : null;
  const luecken = erster ? (erster.wochentag + 6) % 7 : 0;
  const fokusTag = fokus || (erster ? erster.datum : "");

  return (
    <div className="bk" data-anker="bk">
      <div className="bk-kopf" data-anker="bk-kopf">
        <div className="bk-kopf-t">
          <b>{tt("Monatskalender")} · {monthLabel(monat)}</b>
          {/* 01.10.2026 · Wortlaut 311 : la règle du clic est une explication :
              elle passe derrière une ⓘ (survol, focus, appui), son texte reste
              dans l'élément pour le lecteur d'écran et les sondes. */}
          <span className="bk-kopf-s bk-info" tabIndex={0} role="note"
            data-info={tt("Anwesend nach Vertrag — geklickt wird nur, wer NICHT da war.")}>
            {tt("Anwesend nach Vertrag — geklickt wird nur, wer NICHT da war.")}</span>
        </div>
        <div className="bk-kopf-a">
          <JosanWahl className="inp bk-ma" data-anker="bk-mitarbeiter" value={maId}
            onChange={(e) => { setMaWahl(e.target.value); zurueck(); }}
            aria-label={tt("Mitarbeiter")}>
            <option value="">{tt("— Mitarbeiter —")}</option>
            {mitarbeiter.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </JosanWahl>
        </div>
      </div>

      {/* --------- l'outil : quelle exception un clic pose --------- */}
      <div className="bk-werkzeug" data-anker="bk-werkzeug">
        <span className="bk-wz-t">{tt("Klick setzt")}</span>
        {AUSNAHME_ARTEN.map((a) => (
          <button key={a} type="button" className={"chip-pick" + (wahl === a ? " on" : "")}
            data-anker={"bk-art-" + a}
            aria-pressed={wahl === a}
            title={GRUND_PFLICHT.includes(a) ? tt("Diese Ausnahme verlangt einen Grund") : ""}
            onClick={() => setWahl(a)}>{tt(ART_LABEL[a])}</button>
        ))}
        <button type="button" className={"chip-pick" + (halb ? " on" : "")} aria-pressed={halb}
          data-anker="bk-halb"
          title={kalender && kalender.soll.proTag == null
            ? tt("Halber Tag ohne hinterlegte Soll-Stunden nicht möglich") : ""}
          disabled={!!kalender && kalender.soll.proTag == null}
          onClick={() => setHalb(!halb)}>½ {tt("halber Tag")}</button>
        <span className="grow" />
        <button type="button" className="btn-ghost sm" data-anker="bk-zuruecknehmen"
          disabled={!Object.keys(klicks).length}
          title={Object.keys(klicks).length ? "" : tt("Es ist nichts zurückzunehmen")}
          onClick={zurueck}>↺ {tt("Klicks zurücknehmen")}</button>
      </div>

      {/* --------- ce que l'écran ne sait pas encore, dit franchement --------- */}
      {!ma && <div className="empty" data-anker="bk-leer-mitarbeiter">{tt("Wählen Sie einen Büro-Mitarbeiter.")}
        <span className="empty-grund">{tt("Der Kalender zeigt den Monat einer Person — Vertrag, Feiertage und genehmigte Anträge zusammen.")}</span></div>}
      {!!ma && antraege == null &&
        <div className="empty" data-anker="bk-leer-antraege">{antraegeGefallen ? tt("Anträge sind gerade nicht lesbar.") : tt("Anträge werden gelesen …")}
          <span className="empty-grund">{tt("Anträge noch nicht gelesen — ohne sie könnte ein Urlaubstag doppelt gezählt werden.")}</span></div>}
      {!!ma && antraege != null && eintraege == null &&
        <div className="empty" data-anker="bk-leer-eintraege">{tt("Erfasste Büro-Tage werden gelesen …")}
          <span className="empty-grund">{tt("Erfasste Büro-Tage noch nicht gelesen — ohne sie könnte ein bereits erfasster Tag doppelt geschrieben werden.")}</span></div>}
      {!!fehler && <div className="bk-warn" data-anker="bk-fehler">{fehler}</div>}
      {!!kalender && kalender.fehlt.map((f) => (
        <div key={f.was} className="bk-warn" data-anker={"bk-fehlt-" + f.was}>{f.text}</div>))}
      {!!verworfen.length &&
        <div className="bk-warn" data-anker="bk-verworfen">{tt("Einige Klicks gelten nicht mehr")}: {verworfen.join(" · ")}</div>}

      {/* --------- la grille du mois --------- */}
      {!!kalender &&
        <>
          <div className="bk-wtage" data-anker="bk-wochentage" aria-hidden="true">
            {DAYS_S.map((d) => <span key={d} className="bk-wtag">{d}</span>)}
          </div>
          {/* La grille PORTE le clavier, et non chacune de ses cases : un
              bouton désactivé ne reçoit pas le focus, et une case de
              week-end l'est toujours. Un repère qui vit sur les cases
              serait donc perdu dès le premier mois qui commence un samedi.
              Le repère visible suit `fokus` par sa classe. */}
          <div className="bk-gitter" data-anker="bk-gitter" role="grid" onKeyDown={taste} tabIndex={0}
            aria-label={`${tt("Monatskalender")} ${monthLabel(monat)}`}>
            {Array.from({ length: luecken }, (_, i) => <span key={"l" + i} className="bk-luecke" aria-hidden="true" />)}
            {kalender.tage.map((t) => {
              const ton = TON[t.art] || "slate";
              const eigen = klicks[t.datum];
              const gesperrt = !!sperrgrund || !!(t.bestehend && t.bestehend.length) || !t.werktag;
              // Le title porte d'abord le REFUS quand il y en a un (S38), et à
              // défaut l'explication d'une case qui n'écrit rien : « 0 h » sur
              // un jour férié pourrait laisser croire qu'il n'est pas payé,
              // alors qu'il l'est — par le bulletin, jamais par une heure de
              // bureau (n°143, n°272). Une case qui ne dit pas cela ment par
              // omission au moment où l'on décide.
              const warum = sperrgrund
                || (t.bestehend && t.bestehend.length
                  ? tt("Dieser Tag ist von Hand erfasst — der Kalender überschreibt ihn nicht.")
                  : !t.werktag ? tt("Ein freier Tag trägt keine Ausnahme")
                    : (t.art !== "nach_vertrag" && !t.halb)
                      ? tt("Dieser Tag schreibt keine Bürostunden — der Nachweis führt ihn als Abwesenheit.")
                      : "");
              const quelleText = QUELLE_LABEL[t.quelle] ? tt(QUELLE_LABEL[t.quelle]) : "";
              return (
                <button key={t.datum} type="button" role="gridcell" tabIndex={-1}
                  className={"bk-tag" + (t.art === "frei" ? " bk-frei" : "")
                    + (eigen ? " bk-geklickt" : "") + (t.sollFehlt ? " bk-ohne-soll" : "")
                    + (t.datum === fokusTag ? " bk-fokus" : "")}
                  data-anker={"bk-tag-" + t.datum}
                  data-art={t.art} data-quelle={t.quelle} data-datum={t.datum}
                  disabled={gesperrt}
                  title={warum}
                  onFocus={() => setFokus(t.datum)}
                  onClick={() => klick(t)}>
                  <span className="bk-tag-kopf">
                    <span className="bk-tag-wt">{DAYS_S[(t.wochentag + 6) % 7]}</span>
                    <span className="bk-tag-n">{Number(t.datum.slice(8, 10))}</span>
                  </span>
                  {t.art === "frei"
                    ? <span className="bk-tag-frei">{tt("frei")}</span>
                    : <span className={"wchip " + ton}>{tt(ART_LABEL[t.art])}{t.halb ? " ½" : ""}</span>}
                  <span className="bk-tag-std">
                    {t.art === "frei" ? "" : t.stunden == null ? tt("Soll fehlt") : `${fh(t.stunden)} h`}
                  </span>
                  {!!quelleText && <span className="bk-tag-q">{quelleText}</span>}
                </button>
              );
            })}
          </div>

          {/* --------- la légende : un ton, un mot --------- */}
          <div className="bk-legende" data-anker="bk-legende">
            {LEGENDE.map((a) => (
              <span key={a} className="bk-lg" data-anker={"bk-lg-" + a}>
                <span className={"wchip " + (TON[a] || "slate")}>{tt(ART_LABEL[a])}</span></span>
            ))}
          </div>

          {/* --------- la balance du mois, et la porte --------- */}
          {!!bilanz &&
            <div className="bk-summe" data-anker="bk-summe">
              <span className="bk-sz" data-anker="bk-summe-vertrag"><b>{bilanz.nachVertrag}</b> {tt("Tage nach Vertrag")}</span>
              <span className="bk-sz" data-anker="bk-summe-erfasst"><b>{bilanz.erfasst}</b> {tt("bereits erfasst")}</span>
              <span className="bk-sz" data-anker="bk-summe-abwesend"><b>{bilanz.feiertage + bilanz.antraege + bilanz.ausnahmen}</b> {tt("Abwesenheiten")}</span>
              <span className="bk-sz" data-anker="bk-summe-stunden"><b>{bilanz.stundenNeu == null ? tt("zu ergänzen") : fh(bilanz.stundenNeu)}</b> {tt("neue Stunden")}</span>
            </div>}
          {/* CE QU'UN CLIC D'ABSENCE EST, ET CE QU'IL N'EST PAS. Il empêche
              une heure de bureau sur ce jour ; il ne CRÉE aucune absence.
              Sur le Nachweis, la journée ne devient Urlaub, Krank ou
              Feiertag que par un Antrag approuvé ou par la liste 🎌 de la
              maison (n°143, n°111). Sans cette phrase, un Lohn-Manager
              croirait avoir enregistré une maladie en cliquant, et le
              bulletin le démentirait un mois plus tard.
              01.10.2026 · Wortlaut 311 : elle sort du pied d'actions : collé au
              bas du téléphone, le pied ne porte plus que le geste et sa ⓘ, et
              cette phrase se lit juste au-dessus de lui. */}
          <span className="bk-hinweis" data-anker="bk-hinweis-abwesenheit">
            {tt("Ein Klick auf eine Abwesenheit wird nicht gespeichert — er verhindert nur eine Bürostunde. Als Urlaub, Krank oder Feiertag erscheint der Tag nur über einen genehmigten Antrag oder die Feiertagsliste.")}</span>
          <div className="aktionen-unten" data-anker="bk-aktionen">
            <span className="bk-hinweis bk-info" data-anker="bk-hinweis" tabIndex={0} role="note"
              data-info={tt("Nichts zählt vor der Prüfung — übernommene Tage werden wie jede Erfassung geprüft.")}>
              {tt("Nichts zählt vor der Prüfung — übernommene Tage werden wie jede Erfassung geprüft.")}</span>
            <button type="button" className="btn-prim" data-anker="bk-uebernehmen"
              disabled={!!uebernahmeGrund}
              title={uebernahmeGrund} onClick={uebernehmen}>
              ✓ {tt("Monat übernehmen")}{neue && neue.length ? ` · ${neue.length}` : ""}
            </button>
          </div>
        </>}
    </div>
  );
}

