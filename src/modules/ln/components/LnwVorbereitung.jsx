// ============================================================
//  LnwVorbereitung — 29.09.2026 · update 5, écran n°6 de la section 5 du
//  concept : « par Kunde et période, blocage des codes sans correspondance,
//  envoi au Sakra ».
//
//  ============================================================
//  CE QUE CET ÉCRAN NE FAIT PAS — et c'est ce qui le définit.
//
//  · IL N'ENVOIE RIEN À L'EXTÉRIEUR. La préparation part au Sakra ou au
//    responsable DÉSIGNÉ, par la communication et les rôles existants. Aucun
//    contact du donneur d'ordre n'est joignable d'ici, et aucun envoi ne part
//    sans un geste humain.
//  · IL NE DIT JAMAIS « SIGNÉ » À L'ENVOI. L'état passe à `gesendet`, et rien
//    d'autre. `unterschrieben` exige une pièce de retour déposée — la porte de
//    C1 (`uebergangPruefen`) le refuse autrement, et ce refus est montré.
//  · IL NE CHOISIT PAS UN DESTINATAIRE À LA PLACE DE QUELQU'UN. Sans Sakra et
//    sans responsable désigné, `lnwEmpfaenger` rend un refus nommé : « absence
//    du Sakra = aucune transmission silencieuse ». La doctrine du
//    LN-Management, qui relance TOUTE l'équipe quand la Schicht n'a pas de
//    Sakra (§114), est bonne pour une relance et fausse pour un justificatif à
//    faire signer.
//  · IL NE CACHE PAS UN BLOCAGE. Un code de fonction sans correspondance
//    laisse sa case blanche, entre en PFLICHT dans la liste « zu ergänzen » et
//    empêche l'envoi. L'écran montre lequel, pour qui, et pourquoi — le geste
//    qui le lève est dans les Kunden-Stammdaten, et le lien y mène.
//
//  ============================================================
//  UN BOUTON QUI NE PEUT PAS ABOUTIR N'EST PAS AFFICHÉ GRISÉ : il dit d'abord
//  pourquoi il refuserait (« un bouton qui ouvre une question », 24.09). Le
//  jugement passe par les portes pures — `lnwVorbereiten`, `lnwEmpfaenger`,
//  `offenePflicht` — avant le clic, pas après.
//
//  CHARTE 4B : classes déclarées dans `src/styles.js` (préfixe `.lnwv-`),
//  aucune couleur en dur, aucun `!important`, une colonne sous 430 px, cibles
//  de 44 px, mode sombre complet. Chaque texte passe par `tt()`.
// ============================================================
import { lnAuditFixAn } from "../auditFix1208.js"; import { MEHRERE_BUERO_CODE } from "../projektBuero.js"; /* OF-1 (03.12, AUS) */ import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js"; import { lnOrdreUnterschriftAn, ZUR_UNTERSCHRIFT_SENDEN } from "../lnOrdre.js";   // W5 (b) 12.11 : le verbe unique sous ln:ordre_unterschrift (même ligne : fichier zeilenneutral)
import { clean } from "../../../lib/format.js";
import { frage } from "../../../lib/frage.js";
import { kundeEntscheidung, LNW_TYP_LABEL, PERIODIZITAET_LABEL } from "../../../lib/kunden.js"; import { kundeFuerPlan, kundeMitBueroProjekt } from "../../../lib/lnwPlanEingaben.js"; // AUDIT 12-1 : en fin de ligne, ce fichier ne bouge pas
// 08.10.2026 · Wortlaut 514 — `planzeitenHinweis` compose l'avertissement
// avec le compte ; l'ancien `GEPLANT_HINWEIS` (un refus) n'existe plus.
import { lnwVorbereiten, lnwEmpfaenger, planzeitenHinweis, datumDeutsch, UNTERSCHREITUNG_HINWEIS } from "../../../lib/lnw.js"; import IstNachAblageHinweis from "./IstNachAblageHinweis.jsx"; // etape (6) « LN garder » — pose EN FIN DE LIGNE : ce fichier est cite 2731 fois par numero de ligne dans docs, rien ne doit se decaler
// 01.10.2026 · décision 39 — le nombre tel que le formulaire l'écrit.
import { zahlSchreiben } from "../../../lib/lnwMaterial.js";
// Wortlaut 255 : les concernés d'un document ont UNE règle, celle du LN.
import { dokumentEmpfaenger, EMPFANG_GRUND } from "../../../lib/dokument/teilen.js"; import PflichtOffen from "./PflichtOffen.jsx"; import { PFLICHT_TEXT, pflichtVereinigt, lnwPlanErgaenztAlle } from "../pflichtHilfe.js"; import { istQuittiert } from "../../../lib/dokument/quittung.js"; // W2 (26.10.2026) — en fin de ligne : ce fichier ne bouge pas d'une ligne
import { neuesDokument, offenePflicht, offeneErgaenzungen, Z_GESENDET } from "../../../lib/dokument/objekt.js";
// 07.10.2026 · Wortlaut 410 ① à ③ — le dernier état modifié, tranché hors de l'écran.
import { abgelegteVorbereitung, lnwOriginal, STAND_QUELLE, STAND_TEXT } from "../../../lib/lnwStand.js"; import { fassungInhaltlichVeraltet } from "../../../lib/dokument/fassungInhalt.js"; // R35 : le MÊME comparatif que la signature
import { berlinZeit } from "../../../lib/dates.js";

/** 07.10.2026 · Wortlaut 410 ① — LA PHRASE DU DERNIER ÉTAT : quelle source,
 *  quand, et par qui. Chaque morceau passe par `tt()` ; la date et le nom se
 *  posent à côté (une phrase qui porte un nombre n'est pas une clé). Une date
 *  absente se dit absente, jamais « 01.01.1970 ». */
function standSatz(st) {
  if (!st || !st.quelle) return tt(STAND_TEXT.keineQuelle);
  const wer = st.quelle === STAND_QUELLE.PLAN ? STAND_TEXT.plan
    : st.quelle === STAND_QUELLE.KORREKTUR ? STAND_TEXT.korrektur : STAND_TEXT.vorbereitung;
  const wann = st.am ? `${tt(STAND_TEXT.geaendertAm)} ${berlinZeit(st.am)}` : tt(STAND_TEXT.unbekannt);
  return `${tt(STAND_TEXT.titel)}: ${tt(wer)} · ${wann}${st.von ? ` · ${tt(STAND_TEXT.von)} ${st.von}` : ""}`;
}

/** DÉCISION 39 — les écarts que CE document porte : ceux du brouillon rangé
 *  quand il les a (c'est lui qui part), sinon ceux de la préparation en cours.
 *  `null` = personne n'a passé de quantités confirmées : non mesuré. */
function unterschreitungenVon(dok, v) {
  const T = dok && dok.tabellen;
  if (T && Array.isArray(T.material_unterschreitung)) return T.material_unterschreitung;
  return v && Array.isArray(v.unterschreitungen) ? v.unterschreitungen : null;
}

/** Les DEUX nombres d'un écart, en morceaux que `tt()` traduit un à un — une
 *  phrase qui porte un nombre n'est pas une clé de traduction. */
function unterschreitungZeile(u) {
  const e = u.einheit === "m" || u.einheit === "h" ? " " + u.einheit : "";
  return `${u.kuerzel || u.artikel} · ${datumDeutsch(u.tag)} · ${zahlSchreiben(u.bestellt)}${e} ${tt("bestellt")}, `
    + `${zahlSchreiben(u.gemeldet)}${e} ${tt("bestätigt")} — ${tt("im Nachweis")}: ${zahlSchreiben(u.bestellt)}${e}`;
}

export default function LnwVorbereitung({
  stammdaten, kundeName = "", einsaetze = [], ist = null, befund = null, personalnummern = null, // 22.10, volet 1 : la carte des Befunds — le décompte du Lohn-Manager atteint la feuille
  material = null, kopf = {}, akte = null, baustelleKey = null,
  // 30.09.2026 · P5 — CE QUE LE MOTEUR SAIT LIRE, ET QUE L'ÉCRAN NE LUI
  // PASSAIT PAS. `lnwVorbereiten` accepte depuis L1 la Sakra du jour, les
  // quantités DÉCLARÉES et la remarque du jour — les trois étages du modèle
  // de S1 (`day.z.lnw`). Sans eux, la ligne de la Sakra sortait avec ses
  // colonnes vides : juste, mais muet sur un document qui se facture. Ils
  // valent `null` par défaut, donc un appelant qui ne les passe pas ne change
  // pas de comportement.
  sakraProTag = null, gemeldetProTag = null, bemerkungProTag = null,
  // 07.10.2026 · Wortlaut 410 ① — la date de chaque case du plan de la
  // grappe (`[{ sid, datum, stand, inhalt }]`). `null` : l'hôte ne la passe
  // pas, et l'écran dit que la date du plan est inconnue.
  planStaende = null,
  sakra = "", verantwortlich = "", dokumente = [],
  darfSchreiben = false, akteur = "",
  lnZeitraum = null, bueroProjekte = null, onEntwurfAnlegen, onSenden, onOeffnen, onZuStammdaten, onSchliessen, toast, baustellen = null, ergaenzen = null, onQuittieren = null, // W2 : les clés de la grappe, et les Pflichtangaben de la routine commune (lnwPlanEingaben.js)
}) {
  const [laeuft, setLaeuft] = useState(false);
  const [bueroWahl, setBueroWahl] = useState(null); /* OF-1 : le projet Büro choisi par le LN-Manager quand plusieurs répondent */ const [refusText, setRefusText] = useState(""); const [refusBei, setRefusBei] = useState(null); // W2 : la période dont la porte a refusé — le refus se dit DANS sa carte, pas seulement en tête

  const entscheidung = useMemo(
    () => kundeEntscheidung(stammdaten, kundeName || (kopf && kopf.auftraggeber) || ""),
    [stammdaten, kundeName, kopf],
  );
  const vorlaeufig = useMemo(() => (entscheidung.geregelt ? null : kundeMitBueroProjekt(kundeFuerPlan(stammdaten, kundeName || (kopf && kopf.auftraggeber) || ""), { kopf, einsaetze, projekte: bueroProjekte, projektId: bueroWahl })), [entscheidung, stammdaten, kundeName, kopf, einsaetze, bueroProjekte, bueroWahl]); const kunde = vorlaeufig ? vorlaeufig.kunde : entscheidung.kunde, ausProjekt = !!vorlaeufig && vorlaeufig.vorgabe === "projekt"; // AUDIT 12-1 (30.10.2026) : la MÊME décision que le planFolger (Wortlaut 516) — non réglé = gabarit standard, la pièce déjà née se retrouve

  const lage = useMemo(() => {
    if (!kunde) return null; // AUDIT 12-1 : plus de `null` pour un Kunde non réglé — sinon ni « Öffnen » ni « veraltet »
    const r = lnwVorbereiten({
      kunde, einsaetze, ist, befund, personalnummern, material,
      sakraProTag, gemeldetProTag, bemerkungProTag,
      akte, baustelleKey, kopf, sd: stammdaten || null, lnZeitraum, ...(Array.isArray(bueroProjekte) ? { projekte: bueroProjekte, bueroProjektId: bueroWahl } : {}), // OF-1 (AUS : rien de passé) · LN-ZUSCHLAG 30.10 : SVS/NZ/FZ/ÜZ suivent les règles de l'App · HOTFIX LN-ZEITRAUM 11.11 : la découpe du réglage de la Baustelle, la même que le planFolger
    }); return lnwPlanErgaenztAlle(r, ergaenzen); // W2 : la MÊME fassung que le planFolger
  }, [kunde, einsaetze, ist, befund, personalnummern, material,
    sakraProTag, gemeldetProTag, bemerkungProTag, akte, baustelleKey, kopf, ergaenzen, stammdaten, lnZeitraum, bueroProjekte, bueroWahl]);

  // ============================================================
  //  07.10.2026 · Wortlaut 410 ① à ③ — LE DERNIER ÉTAT MODIFIÉ PRIME.
  //  Pour chaque période : la Vorbereitung déposée (sa DERNIÈRE version), la
  //  source qui porte le dernier état et sa date (`letzterStand`), et, quand
  //  le plan a bougé après elle, le contenu à déposer : le plan, sur lequel
  //  les corrections plus récentes que lui restent posées
  //  (`letzterStandInhalt`). Tout se tranche dans `lib/lnwStand.js`.
  // ============================================================
  const staende = useMemo(() => {
    const m = {};
    if (!lage || lage.refus) return m;
    for (const v of lage.vorbereitungen) {
      // 26.10.2026 — WORTLAUT 449 LEVÉ PAR PROPRIETAIRE : « on doit tjrs pouvoir
      // alles vorbereiten dans tout les cas ». L'original qui manque est une
      // INFORMATION, et non plus une barrière : la pièce est déjà composée sur
      // un Muster connu, seul le papier manque. Il se dit dans la carte.
      const ohneOriginal = !lnwOriginal(v.gabarit || (v.entwurf && v.entwurf.vorlage));
      const schon = Array.isArray(dokumente) ? abgelegteVorbereitung(dokumente, v.periode, Array.isArray(baustellen) && baustellen.length ? baustellen : baustelleKey) : null;
      // Wortlaut 452 : LA fonction unique des trois documents.
      const r = fassungInhaltlichVeraltet({ // R35 Inhaber : « veraltet » seulement si le CONTENU change (comme la signature)
        entwurf: v.entwurf, zeilen: v.zeilen, dokument: schon,
        planStaende: planStaende || [], periode: v.periode,
      });
      m[v.periode.von] = {
        schon, stand: r.stand, inhalt: r.inhalt,
        neueVersion: r.neueVersion, planBekannt: Array.isArray(planStaende), ohneOriginal,
      };
    }
    return m;
  }, [lage, dokumente, baustelleKey, baustellen, planStaende]);

  // ============================================================
  //  30.09.2026 · Wortlaut 255 — LE NACHWEIS PART À LA SAKRA DE LA SCHICHT.
  //
  //  LE TROU MESURÉ (P5, tip f76324ae) : `LnwTab` monte cet écran SANS `sakra`
  //  ni `verantwortlich`. `lnwEmpfaenger({sakra:"",verantwortlich:""})` rend
  //  donc toujours le refus « kein_empfaenger », et « An den Sakra senden »
  //  n'est jamais parti — sur un écran qui affiche pourtant l'équipe entière.
  //  Un hôte qui oublie une prop ne doit pas éteindre un geste en silence.
  //
  //  LA RÈGLE, ET UNE SEULE : celle du LN, `dokumentEmpfaenger` (teilen.js),
  //  qui lit `sakrasDesTeams` Schicht par Schicht — les Sakras répondent (SA,
  //  HSA, BÜP, HBÜP, n°94), et une Schicht sans Sakra fait répondre son
  //  équipe. Elle n'est pas réécrite ici ; elle est appelée.
  //
  //  L'ORDRE DE CONSULTATION. Une responsabilité NOMMÉE par l'hôte prime
  //  (c'est un geste humain) ; sinon les Einsätze du document décident. Un
  //  document sans une seule personne garde le refus nommé : « jamais
  //  kein_empfaenger quand la Schicht a des personnes » — et toujours quand
  //  elle n'en a aucune.
  // ============================================================
  const empfaenger = useMemo(() => {
    const benannt = lnwEmpfaenger({ sakra, verantwortlich });
    if (!benannt.refus) return benannt;
    const leute = dokumentEmpfaenger(einsaetze, stammdaten);
    if (!leute.length) return benannt;
    // ON NE FILTRE PAS UNE SECONDE FOIS. `dokumentEmpfaenger` a DÉJÀ appliqué
    // la règle Schicht par Schicht : ne garder ici que les `grund: "sakra"`
    // ferait tomber l'équipe entière d'une Schicht qui n'a pas de Sakra —
    // exactement la moitié de la règle que Proprietaire a nommée. Mesuré au banc
    // (« deux Schichten, une seule avec Sakra ») avant d'être écrit ainsi.
    const sakras = leute.filter((p) => p.grund === EMPFANG_GRUND.SAKRA).length;
    return {
      ziele: leute.map((p) => p.name),
      // Trois provenances, et chacune dit la vérité du document : que des
      // Sakras, que des équipes, ou les deux. Un mot unique aurait menti sur
      // la moitié des destinataires.
      quelle: sakras === leute.length ? "sakra" : sakras === 0 ? "team" : "gemischt",
      refus: null,
    };
  }, [sakra, verantwortlich, einsaetze, stammdaten]);

  const melde = (r) => {
    // W2 · 26.10.2026 : un refus se dit aussi en toast, et dans la carte de SA période (`refusBei`).
    if (r && r.refus) {
      const text = (r.refus.grund ? `${r.refus.text} — ${r.refus.grund}` : r.refus.text) || PFLICHT_TEXT.fehlgeschlagen;
      setRefusText(text); toast && toast(tt(text), "err"); return true; // W2 : jamais un refus muet
    }
    setRefusText(""); return false;
  };

  const mitLauf = async (fn) => {
    setLaeuft(true);
    try { return await fn(); }
    catch (e) { toast && toast(tt((e && e.message) || "Aktion fehlgeschlagen"), "err"); return null; }
    finally { setLaeuft(false); }
  };

  /** Le brouillon d'UNE période entre au Postfach par la porte de C1. */
  const anlegen = (v) => mitLauf(async () => {
    const r = onEntwurfAnlegen ? await onEntwurfAnlegen(v.entwurf, v.gabarit, v.periode) : { refus: { text: PFLICHT_TEXT.fehlgeschlagen } };
    setRefusBei(v.periode.von); if (melde(r == null ? { refus: { text: PFLICHT_TEXT.laeuftSchon } } : r)) return; // W2 : un `null` (geste déjà en cours) se dit aussi
    toast && toast(tt(r.art === "unveraendert" ? PFLICHT_TEXT.schonGleich : PFLICHT_TEXT.angelegt));
  });

  /** Wortlaut 410 ③ — le dernier état entre au Postfach par la MÊME porte
   *  que le dépôt (`nachfuehren`, côté hôte) : une version neuve se relie à la
   *  chaîne, la précédente reste telle qu'elle était. */
  const nachziehen = (v, inhalt, gesagt = null) => mitLauf(async () => {
    const entwurf = { ...v.entwurf, felder: inhalt.felder, tabellen: inhalt.tabellen, zuErgaenzen: inhalt.zuErgaenzen };
    const r = onEntwurfAnlegen && await onEntwurfAnlegen(entwurf, v.gabarit, v.periode);
    setRefusBei(v.periode.von); if (melde(r == null ? { refus: { text: PFLICHT_TEXT.laeuftSchon } } : r)) return;
    toast && toast(r.art === "unveraendert" ? tt(PFLICHT_TEXT.schonGleich) : gesagt ? tt(gesagt) : tt("Vorbereitung auf den letzten Stand gebracht"));
  });

  /** L'envoi au Sakra. Il ne rend rien « signé », et il le dit dans la boîte. */
  const senden = (dok, v = null) => mitLauf(async () => {
    if (lnAuditFixAn() && v) setRefusBei(v.periode.von); if (empfaenger.refus) { setRefusText(empfaenger.refus.text); return; }   // M3 AUDIT C18 (clé ln:audit_fix_1208) : AN, le refus « kein Empfänger » se dit dans la carte de CETTE période — il restait sur celle d'un refus précédent, ou nulle part
    const offen = offenePflicht(dok); if (v) setRefusBei(v.periode.von);
    if (offen.length) {
      setRefusText(`${tt("Pflichtangaben fehlen")}: ${offen.map((o) => o.label).join(" · ")}`);
      return;
    }
    // 30.09.2026 · P5 — POSÉE SANS `eingabe`, CETTE QUESTION REND UN BOOLÉEN.
    // Sa réponse était lue comme un objet (`a.ok`), qui vaut `undefined` sur
    // `true` : « An den Sakra senden » sortait TOUJOURS par le `return`, en
    // silence, même après un oui. Le motif n'a pas de raison d'être demandé
    // ici — c'est la porte qui nomme les destinataires dans le Verlauf.
    // DÉCISION 39 — CELUI QUI ENVOIE SAIT CE QU'IL ENVOIE. Quand une
    // quantité confirmée est sous la commande, la boîte de l'envoi le DIT,
    // nommément et avec les deux nombres, au moment même du geste : le
    // document porte la commande (les manuels font foi), et personne ne
    // l'apprend après coup.
    const unter = unterschreitungenVon(dok, v);
    // 08.10.2026 · Wortlaut 514 — LES HEURES DU PLAN NE FERMENT PAS LA PORTE,
    // ELLES SE DISENT AU MOMENT DU GESTE : « 9 Zeilen tragen noch Planzeiten.
    // Trotzdem senden? », en une phrase, et c'est celui qui envoie qui décide.
    const plan = v && v.zumKunden && v.zumKunden.warnung ? planzeitenHinweis(v.zumKunden.betroffen, tt) : null;
    const standard = tt("Der Empfänger erhält eine Vorbereitung zum Unterschreiben. Nichts gilt damit als unterschrieben, und nichts geht an den Auftraggeber.");
    const ja = await frage({
      titel: tt("Vorbereitung an den Sakra senden"),
      text: plan ? `${plan.frage} ${standard}` : standard,
      details: unter && unter.length
        ? `${tt(UNTERSCHREITUNG_HINWEIS)}: ${unter.map(unterschreitungZeile).join(" · ")}`
        : null,
      okLabel: tt("Senden"),
    });
    if (!ja) return;
    const r = onSenden ? await onSenden(dok.id, { ziele: empfaenger.ziele, von: akteur }) : { refus: { text: tt("Diese Rolle darf hier nichts senden") } }; // MOD-LN 1111 · 3 : sans porte d'envoi (droit « dokument-senden » absent), rien n'est parti — l'écran ne dit plus « versendet »
    if (melde(r == null ? { refus: { text: "Aktion fehlgeschlagen" } } : r)) return;
    toast && toast(`✓ ${empfaenger.ziele.join(", ")} · ${tt("Vorbereitung versendet")}`);
  });

  return (
    <div className="lnwv" data-testid="lnw-vorbereitung">
      <div className="lnwv-kopf">
        <h3 className="lnwv-titel">{tt("LNW-Vorbereitung")}</h3>
        <div className="lnwv-meta">
          <span>{clean(kundeName) || tt("zu ergänzen")}</span>
          {/* 30.09.2026 · Wortlaut 257 — LE GABARIT, ET D'OÙ IL VIENT.
              Un gabarit DÉDUIT du nom du Kunde ne se montre pas comme un
              réglage : la pastille le dit (« aus dem Kundennamen »), et le
              titre nomme la règle. Sans cela, personne ne saurait qu'il n'y
              a pas de fiche derrière — et le jour où la déduction se trompe,
              on chercherait le réglage qui n'existe pas.
              LE NOM DU CHAMP EST CELUI DE LA PORTE : `kundeEntscheidung` de
              v2-socle (51a8b0ed) dit `quelle` ("name" | "stammdaten" | null),
              pas `typQuelle`. Deux fenêtres avaient écrit la même clause avec
              deux noms ; c'est la porte qui tranche, l'écran la cite. */}
          {kunde && kunde.lnwTyp &&
            <span className={"wchip " + (entscheidung.quelle === "name" || (vorlaeufig && !ausProjekt) ? "amber" : "blue") + " rf-lnwv-vorlage"}
              data-anker="lnwv.vorlage" data-quelle={entscheidung.quelle || (vorlaeufig ? vorlaeufig.vorgabe : "")}
              title={ausProjekt ? tt("Vorlage aus dem Projekt: Infrago Büro") : vorlaeufig ? tt("Standard-Vorlage, vorläufig — LNW-Typ in den Kundenstammdaten bestätigen") : entscheidung.quelle === "name"
                ? tt("Vorlage aus dem Namen des Kunden abgeleitet — in den Kundenstammdaten bestätigen")
                : tt("Vorlage in den Kundenstammdaten gewählt")}>
              {tt(LNW_TYP_LABEL[kunde.lnwTyp])}
              {entscheidung.quelle === "name" && <> · {tt("aus dem Kundennamen")}</>}{vorlaeufig && <> · {tt(ausProjekt ? "aus dem Projekt" : "vorläufig")}</>}
            </span>}
          {clean(kopf && kopf.baustelle) && <span>{clean(kopf.baustelle)}</span>}
        </div>
        {onSchliessen &&
          <button className="lnwv-x" onClick={() => onSchliessen()} aria-label={tt("Schließen")}>{tt("×")}</button>}
      </div>

      <p className="lnwv-hinweis">
        {tt("Dieses Dokument ist eine Vorbereitung zur Unterschrift — kein angenommener Leistungsnachweis und kein Stundennachweis.")}
      </p>

      {refusText &&
        <div className="lnwv-refus" role="alert" data-testid="lnwv-refus">{tt(refusText)}</div>}

      {/* ---- le Kunde non réglé : une DÉCISION, pas un message d'erreur ---- */}
      {entscheidung.refus &&
        <div className="lnwv-warn" data-testid="lnwv-kunde-offen">
          <b>{tt(entscheidung.refus.text)}</b>
          {/* 30.09.2026 · Wortlaut 257 — la phrase d'avant disait l'inverse de
              la règle d'aujourd'hui (« Der Name eines Kunden entscheidet
              nichts »). Le nom décide, pour InfraGO, FWD et FSG ; quand il ne
              dit rien, on choisit parmi CES TROIS gabarits et eux seuls. */}
          <span>{tt("Dieser Kundenname nennt keine der drei Vorlagen. Der Nachweis wurde auf dem Standard-Vordruck angelegt; bitte den LNW-Typ beim Kunden bestätigen.")}</span>
          <div className="lnwv-tags">
            {entscheidung.wahl.map((t) => <span key={t} className="lnwv-tag">{tt(LNW_TYP_LABEL[t])}</span>)}
          </div>
          {onZuStammdaten &&
            <button className="btn-ghost" onClick={() => onZuStammdaten(clean(kundeName))}
              data-testid="lnwv-zu-stammdaten">{tt("In den Kundenstammdaten wählen")}</button>}
        </div>}

      {/* ---- le destinataire ---- */}
      <div className={"lnwv-empf" + (empfaenger.refus ? " lnwv-empf-offen" : "")} data-testid="lnwv-empfaenger">
        <span className="lnwv-label">{tt("Empfänger")}</span>
        {empfaenger.refus
          ? <span className="lnwv-fehlt">{tt(empfaenger.refus.text)}</span>
          : <span>
            {empfaenger.ziele.join(", ")}{" · "}{/* AUD-D08-414 (04.11.2026) : « Oliver GrantSakra der Schicht » collait */}
            <span className="lnwv-quelle">
              {/* Wortlaut 255 : trois provenances, et chacune se dit. Une
                  équipe entière prévenue parce que la Schicht n'a pas de
                  Sakra n'est pas la même chose qu'une Sakra désignée. */}
              {empfaenger.quelle === "sakra" ? tt("Sakra der Schicht")
                : empfaenger.quelle === "team" ? tt("Team der Schicht — keine Sakra eingeplant")
                  : empfaenger.quelle === "gemischt" ? tt("Sakra der Schicht; wo keine eingeplant ist, das ganze Team")
                    : tt("benannte Verantwortung")}
            </span>
          </span>}
      </div>

      {/* ---- les périodes ---- */}
      {lage && lage.refus &&
        <div className="lnwv-warn" data-testid="lnwv-lage-refus">{tt(lage.refus.text)}{lage.refus.code === MEHRERE_BUERO_CODE && Array.isArray(lage.refus.projekte) && <div data-testid="lnwv-buero-wahl">{lage.refus.projekte.map((p) => (   /* OF-1 : jamais de choix automatique — le LN-Manager rattache */ <button key={p.id} type="button" className="btn-ghost" data-testid={`lnwv-buero-wahl-${p.id}`} onClick={() => setBueroWahl(p.id)}>{p.name}</button>))}</div>}</div>}

      {lage && !lage.refus &&
        <>
          {/* CLAUSE 237 (29.09) : « c est 1 par baustelle...si le baustelle
              est sur plusieurs jours..c est 1 leistungsnachweis ». La
              périodicité réglée chez le Kunde ne découpe plus rien. Elle
              reste MONTRÉE, parce qu'un réglage qu'on ignore en silence est
              pire qu'un réglage qu'on refuse : celui qui l'a inscrit doit
              apprendre ici qu'il n'agit plus, au lieu de croire qu'il agit. */}
          <p className="lnwv-quelle" data-testid="lnwv-periodizitaet">
            {tt("Ein Nachweis je Baustelle, für den gesamten Leistungszeitraum")}
            {lage.periodizitaet.herkunft === "kunde" && <>
              {" · "}
              <span className="lnwv-fehlt rf-lnwv-periodizitaet" data-testid="lnwv-periodizitaet-ohne-wirkung"
                title={tt(lage.periodizitaet.hinweis)}>
                {tt("Hinterlegte Periodizität")}
                {": "}
                {tt(PERIODIZITAET_LABEL[lage.periodizitaet.wert])}
                {" — "}
                {tt("teilt den Nachweis nicht mehr auf")}
              </span>
            </>}
          </p>

          <div className="lnwv-perioden">
            {lage.vorbereitungen.map((v) => {
              const dok = neuesDokument({ id: "vorschau", ...v.entwurf });
              const pflicht = offenePflicht(dok).filter((o) => !istQuittiert((staende[v.periode.von] || {}).schon, o)); // W2 : un point quittancé dans la pièce déposée n'est plus ouvert
              const offen = offeneErgaenzungen(dok);
              // 01.10.2026 · clause 310, constats des sondes U : (1) la liste
              // peut arriver `null` pendant qu'elle se lit, et le défaut `= []`
              // ne couvre pas `null` : `.find` tombait. (2) L'appariement ne
              // regardait que le Zeitraum : la préparation d'un AUTRE chantier
              // de même période passait pour celle-ci. La Baustelle compte.
              // 07.10.2026 · Wortlaut 410 : la DERNIÈRE version de la chaîne,
              // pas la première trouvée (`abgelegteVorbereitung`).
              const st = staende[v.periode.von] || { schon: null, stand: null, inhalt: null, planBekannt: false };
              const schon = st.schon; const sperre = schon ? pflichtVereinigt(offenePflicht(schon), pflicht) : pflicht; // W2 : ce qui ferme l'ENVOI est ce que la pièce DÉPOSÉE porte encore (`senden` le rejuge)
              // 26.10.2026 — WORTLAUT 449 LEVÉ, SUR L'ORDRE DE PROPRIETAIRE.
              // Ici se tenait une carte « blockiert » qui n'offrait AUCUN geste :
              // sans formulaire original, le Leistungsnachweis préparé par le
              // système était une impasse définitive, et c'est elle que Proprietaire
              // a nommée. Ce qu'elle disait de vrai — l'original manque — se dit
              // désormais dans la carte normale, en ambre, et le dépôt reste
              // offert. Ces dix lignes tiennent la place des treize qu'occupait
              // l'impasse, moins les trois que la phrase reprend plus bas : cet
              // écran est cité 2731 fois PAR NUMÉRO DE LIGNE dans docs, et il ne
              // bouge pas d'une ligne — l'invariant du banc ⑥ le garde.
              return (
                <div className="lnwv-periode" key={v.periode.von + "_" + v.periode.bis}
                  data-testid={"lnwv-periode-" + v.periode.von}>
                  <div className="lnwv-p-kopf">
                    <b>{v.periode.label}</b>
                    {/* 514 : la pastille « geplant » est ambre, une information,
                        jamais un rouge : seules les Pflichtangaben bloquent. */}
                    <span className={"wchip " + (sperre.length ? "red" : (st.ohneOriginal || v.zumKunden.warnung) ? "amber" : "green")}>
                      {sperre.length ? `${tt(PFLICHT_TEXT.titel)} (${sperre.length})` : st.ohneOriginal ? tt("ohne Original") : v.zumKunden.warnung ? tt("geplant") : tt("bereit")}
                    </span>
                  </div>
                  {st.ohneOriginal &&
                    <p className="lnwv-warn-zeile" data-anker="lnw.vorlage-fehlt"
                      data-testid={"lnwv-vorlage-fehlt-" + v.periode.von}>{tt(STAND_TEXT.vorlageFehlt)}</p>}
                  <div className="lnwv-p-zahlen">
                    <span>{v.blaetter} {tt("Blatt")}</span>
                    <span>{v.zeilen.length} {tt("Zeilen")}</span>
                    {schon && <span className="wchip slate">{tt(schon.zustand)}</span>}
                  </div>

                  {/* 07.10.2026 · Wortlaut 410 ① — QUELLE SOURCE PORTE LE
                      DERNIER ÉTAT, ET QUAND. Une phrase, toujours là : même
                      sans date, elle dit que la date manque. */}
                  <div className="lnwv-quelle" data-anker="lnw.quelle-stand"
                    data-testid={"lnwv-stand-" + v.periode.von}
                    data-quelle={(st.stand && st.stand.quelle) || ""}
                    data-am={(st.stand && st.stand.am) || ""}>
                    <span>{standSatz(st.stand)}</span>
                    {/* 08.10.2026 · Wortlaut 514 ③ — une date qu'on ne connaît
                        pas est une INFORMATION discrète, à l'encre atténuée du
                        conteneur ; le rouge reste à `lnw.quelle-veraltet`, où
                        le plan a vraiment changé après la préparation. */}
                    {st.stand && st.stand.plan && !st.stand.plan.bekannt && schon &&
                      <span data-anker="lnw.plan-ohne-datum"> · {tt(STAND_TEXT.planOhneDatum)}</span>}
                    {st.stand && st.stand.korrektur && st.stand.korrektur.undatiert > 0 &&
                      <span> · {tt(STAND_TEXT.korrekturenOhneDatum)} ({st.stand.korrektur.undatiert})</span>}
                  </div>
                  {st.stand && st.stand.veraltet && st.inhalt &&
                    <div className="lnwv-warn-zeile" data-anker="lnw.quelle-veraltet"
                      data-testid={"lnwv-veraltet-" + v.periode.von}>
                      <span>{tt(STAND_TEXT.veraltet)}</span>
                      {st.inhalt.ohneZeile.length > 0 &&
                        <span> · {tt(STAND_TEXT.korrekturenOhneZeile)} ({st.inhalt.ohneZeile.length})</span>}
                      {darfSchreiben && onEntwurfAnlegen &&
                        <button className="btn-ghost" disabled={laeuft} onClick={() => nachziehen(v, st.inhalt)}
                          data-testid={"lnwv-nachziehen-" + v.periode.von}>
                          {tt(STAND_TEXT.nachziehen)}</button>}
                    </div>}

                  {/* 08.10.2026 · Wortlaut 514 ② — LE MESSAGE DIT QUOI FAIRE.
                      « 9 Zeilen tragen noch Planzeiten. Sobald die Sakra die
                      Ist-Zeiten bestätigt hat, stehen sie im Nachweis. Du
                      kannst ihn trotzdem senden. » Un avertissement ambre,
                      jamais un refus ; le nombre se pose à côté des mots. */}
                  {v.zumKunden.warnung &&
                    <p className="lnwv-warn-zeile" data-anker="lnw.planzeiten" data-testid="lnwv-geplant"
                      data-betroffen={v.zumKunden.betroffen}>
                      {planzeitenHinweis(v.zumKunden.betroffen, tt).lang}
                    </p>}<IstNachAblageHinweis zeilen={v.zeilen} ist={ist} dokument={schon} />{/* etape (6) « LN garder » — a cote de la promesse du 514, et pour la meme raison EN FIN DE LIGNE */}

                  {/* DÉCISION 39 — L'ÉCART SE DIT AVANT L'ENVOI. Chaque ligne
                      porte les deux nombres et ce que le Nachweis imprime. Un
                      écart n'est pas un blocage : l'envoi reste possible, et
                      c'est celui qui envoie qui le sait. */}
                  {(() => {
                    const unter = unterschreitungenVon(schon, v);
                    if (unter === null) return Array.isArray(material) && material.length > 0
                      ? <p className="lnwv-quelle" data-testid={"lnwv-unterschreitung-ungemessen-" + v.periode.von}>
                        {tt("Bestätigte Mengen nicht übergeben — eine Abweichung zur Bestellung ist nicht geprüft")}</p>
                      : null;
                    if (!unter.length) return null;
                    return (
                      <div data-anker="lnwv.unterschreitung" data-testid={"lnwv-unterschreitung-" + v.periode.von}>
                        <p className="lnwv-warn-zeile">{tt(UNTERSCHREITUNG_HINWEIS)} ({unter.length})</p>
                        <ul className="lnwv-offen">
                          {unter.map((u) => (
                            <li key={u.tag + "|" + u.artikel + "|" + u.feld}
                              data-bestellt={u.bestellt} data-bestaetigt={u.gemeldet}>
                              <b>{u.kuerzel || u.artikel} · {datumDeutsch(u.tag)}</b>
                              <span>{unterschreitungZeile(u)}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })()}

                  {/* W2 · 26.10.2026 — « il doit plus avoir de blocage » (Proprietaire). La liste
                      ne ferme plus rien : chaque point dit où il se lève (« So beheben Sie
                      das: … »), et ce que la source a déjà levé se reprend d'un geste.
                      Seul l'envoi au Sakra attend qu'elle soit vide. */}
                  <PflichtOffen v={v} schon={schon} pflicht={sperre} vorschauPflicht={pflicht}
                    planStaende={planStaende} darfSchreiben={darfSchreiben && !!onEntwurfAnlegen}
                    laeuft={laeuft} onQuittieren={darfSchreiben && onQuittieren && schon ? (auftrag, zurueck) => mitLauf(async () => { setRefusBei(v.periode.von); const r = await onQuittieren(schon, auftrag, { zurueck }); if (melde(r == null ? { refus: { text: PFLICHT_TEXT.laeuftSchon } } : r)) return; toast && toast(tt(zurueck ? PFLICHT_TEXT.quittungZurueck : PFLICHT_TEXT.quittiert)); }) : null}
                    onUebernehmen={(inhalt) => nachziehen(v, inhalt, PFLICHT_TEXT.uebernommen)}
                  />

                  {offen.some((o) => !o.pflicht) &&
                    <details className="lnwv-details">
                      <summary>{tt("Noch zu ergänzen")} ({offen.filter((o) => !o.pflicht).length})</summary>
                      <ul className="lnwv-offen">
                        {offen.filter((o) => !o.pflicht).map((o, i) => (
                          <li key={o.feld + "|" + i}>
                            <b>{tt(o.label)}</b>
                            {o.grund && <span>{tt(o.grund)}</span>}
                          </li>
                        ))}
                      </ul>
                    </details>}

                  <div className="lnwv-akt">{refusText && refusBei === v.periode.von && <p className="lnwv-refus" role="alert" data-testid={"lnwv-refus-" + v.periode.von}>{tt(refusText)}</p>}
                    {darfSchreiben && !schon &&
                      <button className="btn-prim" disabled={laeuft} onClick={() => anlegen(v)}
                        data-testid={"lnwv-anlegen-" + v.periode.von}>
                        {tt("Vorbereitung anlegen")}</button>}
                    {schon && onOeffnen &&
                      <button className="btn-ghost" disabled={laeuft}
                        onClick={() => onOeffnen(schon, v.gabarit)}
                        data-testid={"lnwv-oeffnen-" + v.periode.von}>
                        {tt("Öffnen")}</button>}
                    {darfSchreiben && schon && schon.zustand !== Z_GESENDET && !pflicht.length &&
                      <button className="btn-prim" disabled={laeuft} onClick={() => senden(schon, v)}
                        data-testid={"lnwv-senden-" + v.periode.von}
                        data-planzeiten={v.zumKunden.betroffen || 0}>
                        {lnOrdreUnterschriftAn() ? `✉ ${tt(ZUR_UNTERSCHRIFT_SENDEN)}` : tt("An den Sakra senden")}
                        {/* 514 ① : le bouton reste actif et porte le compte. */}
                        {v.zumKunden.warnung && <> · {planzeitenHinweis(v.zumKunden.betroffen, tt).knopf}</>}
                      </button>}
                  </div>
                </div>
              );
            })}
            {!lage.vorbereitungen.length &&
              <p className="lnwv-leer">{tt("Für diesen Zeitraum gibt es keine Einsätze.")}</p>}
          </div>
        </>}
    </div>
  );
}
