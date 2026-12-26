// ============================================================
//  MaterialAktionSheet — écran d'action d'UN article (ouvert depuis la liste
//  Bestand, un scan, ou le deep-link ?mat=<id>). Montre le QR, l'état courant
//  (im Lager / auf welcher Baustelle) et permet :
//    · Ausgeben  : Lager → Baustelle (chantier choisi dans l'Einsattabelle)
//    · Zurücknehmen : Baustelle → Lager (retour)
//  Chaque mouvement est tracé (qui/quand). Objectif : que tout revienne au Lager.
// ============================================================
import { zeichen } from "../../gemeinsam/SecIkone.jsx"; import { useEffect, useMemo, useRef, useState } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
import { prepFile, saveFile } from "../../../lib/files.js";
import { QrCode, druckeQrEtiketten } from "../../../components/QrCode.jsx";
import { matDeepLink } from "../../../lib/qr.js";
import DatumFeld from "../../../components/DatumFeld.jsx"; import { dialogA11y } from "../../../lib/dialogFokus.js";
/* AUD-D09-301 (04.11.2026) : « 7,5 » restait 75 dans un champ numérique — ZahlFeld lit la virgule. */ import { folgeFuer, folgeTun } from "../../zwillingFolgen/folge.js"; import ZahlFeld from "../../../components/ZahlFeld.jsx"; import { zahlAnzeige } from "../../../lib/zahlEingabe.js"; import { artikelStand, matEinheitCode, matKategorieLabel, matKategorieIcon, einheitFehler, rueckgabeFehler, rueckgabeStand, einheitHalter, matQrKennung, stueckGanzFehler, normName, planMengeNachAusgabe } from "../logic.js"; import { artikelEinheit, einheitZusatz } from "../materialName.js"; import FolgenTor from "../../zwillingFolgen/FolgenTor.jsx";   /* T2 24.12 : la ligne du Zwilling avant la sortie ; clé éteinte : rien */

export default function MaterialAktionSheet({ artikel, bewegungen, baustellen = [], mitarbeiter = [], wer, mat, onClose, toast,
  vorgabe = null, einheitNr = null, startModus = null, onPlanMengeAendern, onGebucht, geplanteAuf = null, darfSchreiben = true }) {   // P074-F1 : en lecture seule la fiche se lit, sortie et retour sont inertes et le disent
  const [modus, setModus] = useState(darfSchreiben ? startModus : null); // null | 'ausgabe' | 'rueckgabe'
  const [baustelle, setBaustelle] = useState(vorgabe?.baustelle || "");
  const [menge, setMenge] = useState(einheitNr ? "1" : (vorgabe?.menge ? String(vorgabe.menge) : ""));
  const [empfaenger, setEmpfaenger] = useState("");
  const [abwGrund, setAbwGrund] = useState("");
  const [uebergabeArt, setUebergabeArt] = useState("direkt");
  const [foto, setFoto] = useState(null);
  const [zustand, setZustand] = useState("einsatzbereit");
  const [notiz, setNotiz] = useState("");
  // 04.09.2026, constructeur B — la date à laquelle cette Ausgabe est destinée.
  const [geplantFuer, setGeplantFuer] = useState("");
  const [busy, setBusy] = useState(false); const fondGeste = useRef(false); useEffect(() => { const k = (e) => { if (e.key === "Escape" && !e.defaultPrevented && !busy && onClose) onClose(); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [busy, onClose]);   // ABW-FUHRPARK-02, meme famille : les DEUX bouts du geste, l.199 ; P024-08 (11.11) : Échap ferme la fiche (pas pendant un envoi, pas si une boîte au-dessus l'a déjà prise)

  const stand = useMemo(() => artikelStand(artikel, bewegungen), [artikel, bewegungen]);
  const mengeNum = +String(menge).replace(",", ".");
  // 11.11.2026 · revue c-material §17.22 — P004-01 (« une pièce est entière »)
  // est une règle des QUATRE portes depuis aujourd'hui. L'écran doit donc la
  // dire AVANT le clic, sinon il rouvre le silence que S41, le n°288 et le
  // n°394 ont fermé : « l'écran ne découvre plus le refus au dernier clic ».
  // Même juge que la porte (`stueckGanzFehler`, logic.js) et même PLACE dans
  // l'ordre : juste après « une Menge > 0 », avant le plafond du Lager.
  const stueckFehler = stueckGanzFehler(artikel, mengeNum);
  const baustelleGueltig = baustellen.some((b) => clean(b).toLowerCase() === clean(baustelle).toLowerCase());
  // ------------------------------------------------------------------
  //  DÉFAUT n°288 — LA RÈGLE D'UNITÉ NE VIVAIT QU'À L'ÉCRITURE.
  //
  //  La décision du 08.08 est écrite au-dessus de `einheitFehler`
  //  (logic.js) : « l'écran la fait valoir AVANT le formulaire ». CET
  //  écran-ci ne la faisait valoir nulle part — il n'importait même pas
  //  la règle. Mesuré en production le 20.08, dans les DEUX sens : le
  //  formulaire entier s'ouvrait, le bouton s'activait, et le refus ne
  //  tombait qu'au clic final, remonté du repository.
  //
  //  Le juge est le MÊME que celui de l'écriture — une seule règle, un
  //  seul texte. Quand l'unité est numérotée, exactement UN des deux
  //  refus est non nul : dehors → la sortie est impossible ; au Lager →
  //  le retour l'est. Sans numéro d'unité les deux valent `null`, et
  //  rien ne change pour les articles non numérotés.
  // ------------------------------------------------------------------
  //  02.09.2026, agents — « le juge de l'écran ignore le plafond du comptoir
  //  sur le numéro d'unité QR » : l'unité dont le NUMÉRO dépasse le Bestand
  //  était refusée au dernier clic seulement. On passe donc l'ARTICLE au
  //  juge : il porte les deux règles, et l'écran les dit toutes les deux.
  const einheitAusgabeFehler = useMemo(
    () => (!darfSchreiben ? "Kein Schreibrecht „Material“" : einheitFehler({ artikel, artikelId: artikel.id, einheitNr, typ: "ausgabe" }, bewegungen)),
    [artikel, einheitNr, bewegungen, darfSchreiben]);
  const einheitRueckgabeFehler = useMemo(
    () => (!darfSchreiben ? "Kein Schreibrecht „Material“" : einheitFehler({ artikel, artikelId: artikel.id, einheitNr, typ: "rueckgabe" }, bewegungen)),
    [artikel, einheitNr, bewegungen, darfSchreiben]);
  const einheitSperre = einheitAusgabeFehler || einheitRueckgabeFehler;
  // Le refus d'UNITÉ passe devant celui d'ARTICLE : il est plus précis.
  // Tenir le cône n° 7 n'a jamais empêché de prendre le n° 8, et un
  // article à 0 im Lager ne dit rien du sort de l'unité n° 3.
  const ausgabeWarnung = einheitAusgabeFehler
    ? tt(einheitAusgabeFehler)
    : (!stand.imLager
      ? tt("Keine Ausgabe möglich: Dieser Artikel ist nicht im Lager.")
      : (mengeNum > stand.imLager
        ? `${tt("Nicht genügend Bestand")}: ${tt("benötigt")} ${mengeNum}, ${tt("im Lager")} ${stand.imLager}, ${tt("fehlt")} ${mengeNum-stand.imLager}.`
        : (clean(baustelle) && !baustelleGueltig ? tt("Diese Baustelle existiert nicht mehr in der Einsatzplanung.") : null)));
  // ------------------------------------------------------------------
  //  DÉFAUT n°394 — LE PLAFOND DU RETOUR NE PARLAIT QU'APRÈS LE CLIC.
  //
  //  Mesuré en production le 28.08, dans la MÊME session, les deux sens :
  //  une Ausgabe de 1005 pour 6 im Lager montrait son bandeau et grisait
  //  son bouton AVANT tout clic ; une Rückgabe de 999 pour 1 pièce dehors
  //  ne montrait rien, le bouton restait actif, et le refus tombait en
  //  toast éphémère APRÈS le geste. `rueckgabeWarnung` ne dérivait que du
  //  cas de l'unité numérotée — jamais de la Menge contre ce qui est
  //  réellement dehors sur cette Baustelle.
  //
  //  Le miroir est rétabli à l'identique de `ausgabeWarnung` ci-dessus,
  //  avec le juge de l'écriture (`rueckgabeFehler`, logic.js) : le plafond
  //  n'est pas redéfini ici, il est CONSULTÉ. Les Rückgaben en Prüfung
  //  viennent de `mat` — la même liste que le magasin lira au moment du
  //  clic, donc l'écran ne peut pas promettre ce que l'écriture refusera.
  // ------------------------------------------------------------------
  const rueckgabenOffen = useMemo(() => (mat && mat.rueckgaben) || [], [mat]);
  const rueckgabeFrei = useMemo(() => rueckgabeStand(artikel, baustelle, bewegungen, rueckgabenOffen),
    [artikel, baustelle, bewegungen, rueckgabenOffen]);
  const rueckgabeMoeglich = rueckgabeFrei.freiAnzeige;
  const rueckgabeSperre = useMemo(() => rueckgabeFehler({ artikel, baustelle, menge }, bewegungen, rueckgabenOffen),
    [artikel, baustelle, menge, bewegungen, rueckgabenOffen]);
  // Le refus d'UNITÉ passe devant celui de MENGE — même ordre qu'à la sortie.
  const einheitBsFehler = einheitRueckgabeFehler || (modus === "rueckgabe" ? einheitFehler({ artikel, artikelId: artikel.id, einheitNr, typ: "rueckgabe", baustelle }, bewegungen) : null); const rueckgabeWarnung = einheitBsFehler // 27.10.2026 · audit n°8 ① — le chantier CHOISI est jugé aussi
    ? tt(einheitBsFehler)
    // 11.11.2026 · revue c-material §17.27 — SANS CHANTIER, L'ÉCRAN NOMMAIT UNE
    // FAUSSE CAUSE. Mesuré : `startModus="rueckgabe"` ouvre ce formulaire sans
    // passer par le bouton (un Vorschlag, dont le radar écrit lui-même
    // `baustelle || "—"`). Avec `baustelle` vide le plafond du chantier vaut 0,
    // et la serrure disait « Rückgabemenge ist höher als die ausgegebene Menge:
    // gewählt 2, möglich 0, zu viel 2. » — rien n'était « plus haut que ce qui
    // est sorti » : on n'avait simplement RIEN choisi. Un motif faux coûte plus
    // que le silence (le magasinier va recompter son Lager). La cause se nomme
    // donc, avec le LIBELLÉ DU CHAMP lui-même, et à la place de la Baustelle
    // dans le formulaire — comme à la sortie (`!baustelleGueltig` en tête).
    // Ici on exige un CHOIX, pas une Baustelle « valide » : un chantier fermé
    // depuis peut encore détenir du matériel, et il doit pouvoir rentrer.
    : !clean(baustelle) ? `${tt("Fehlt")}: ${tt("Von welcher Baustelle zurück?")}`
    // §17.22 : la pièce entière se dit NUE — « gewählt 0,5, möglich 4, zu viel
    // -3,5 » serait un calcul de plafond sur un refus qui ne parle pas de plafond.
    // Verdict A …2zfy : le reste exact d'une ancienne demi-pièce rentre — le juge
    // de la porte (`rueckgabeFehler`) se tait alors, l'écran aussi.
    : stueckFehler && !rueckgabeSperre ? null
    : stueckFehler ? tt(stueckFehler)
    : (rueckgabeSperre
      ? `${tt(rueckgabeSperre)}: ${tt("gewählt")} ${mengeNum}, ${tt("möglich")} ${rueckgabeMoeglich}, ${tt("zu viel")} ${Math.round((mengeNum - rueckgabeFrei.frei) * 100) / 100}.`
      : null);
  // Cahier §8 : le destinataire normal est quelqu'un d'EMPLOYÉ sur cette
  // Baustelle. Le parent sait qui y est planifié ; sans lui, on ne prétend pas
  // savoir (`null`) et la règle du Grund ne se déclenche pas à tort.
  const geplant = useMemo(() => (geplanteAuf ? geplanteAuf(baustelle) : []), [geplanteAuf, baustelle]);
  const andere = useMemo(() => (mitarbeiter || []).map((m) => clean(m.name)).filter(Boolean)
    .filter((n) => !geplant.some((g) => clean(g).toLowerCase() === n.toLowerCase()))
    .sort((a, b) => a.localeCompare(b, "de")), [mitarbeiter, geplant]);
  const istGeplant = !geplanteAuf || !clean(baustelle) ? null
    : geplant.some((g) => clean(g).toLowerCase() === clean(empfaenger).toLowerCase());
  const grundFehlt = istGeplant === false && !!clean(empfaenger) && !clean(abwGrund);
  // ------------------------------------------------------------------
  //  05.09.2026 · S41 — LA SERRURE DE L'AUSGABE ÉTAIT MUETTE (famille n°310).
  //
  //  MESURÉ à l'écran le 04.09 sur `P-ART-ROTLICHT` : le formulaire rempli
  //  (Baustelle, Menge 4, Übergabeart, Empfänger, Zustand), « ✓ Ausgabe
  //  verbindlich buchen » relu `disabled: true`, `title` VIDE, et AUCUN mot
  //  à l'écran. Le mesureur a conclu — trois lectures indépendantes, deux
  //  écrans — que le Bestand ne bougeait pas : il ne POUVAIT pas bouger, le
  //  clic n'est jamais parti. La serrure avait raison ; c'est son SILENCE
  //  qui a coûté la mesure, et qui, sur un chantier, coûte la sortie.
  //
  //  SIX causes désarment ce bouton ; UNE SEULE (`ausgabeWarnung`) portait
  //  son bandeau. Les cinq autres — pas de Baustelle, pas de Menge, pas
  //  d'Empfänger, le Grund d'un non-planifié, la photo du dépôt — grisaient
  //  sans un mot. Le Wortlaut 162 (`roles.js` l. 380-381) le tranche pour
  //  tout contrôle inerte : « avec un mot qui dit pourquoi » ; le n°288 le
  //  redit dans CE fichier (« le bouton grisé ne suffit pas, l'écran NOMME
  //  l'état ») et le n°310 l'a déjà balayé sur douze contrôles voisins.
  //
  //  LE MÊME ORDRE, TERME POUR TERME. La serrure du bouton reste écrite telle
  //  que le n°288 l'exige (il la lit à la source, l. 160) — on ne la réécrit
  //  pas, on la DIT. Le motif reprend ses six causes dans l'ordre EXACT où
  //  elles s'appliquent, et le banc `agenten-szenario-s41-*` tient les deux
  //  côte à côte : `ausgabeSperrgrund` est nul si et seulement si la serrure
  //  (hors `busy`) est ouverte. `busy` reste à part — attendre n'est pas un
  //  refus et n'a pas de motif à nommer.
  //
  //  Les mots sont les LIBELLÉS DES CHAMPS eux-mêmes, déjà traduits dans les
  //  six langues : la phrase nomme la case à remplir, pas une paraphrase.
  // ------------------------------------------------------------------
  const ausgabeSperrgrund = !baustelleGueltig
    ? `${tt("Fehlt")}: ${tt("Baustelle (aus der Einsatzplanung)")}`
    : !(mengeNum > 0)
      ? `${tt("Fehlt")}: ${tt("Menge")}`
      : stueckFehler
        ? tt(stueckFehler)
      : ausgabeWarnung
        ? ausgabeWarnung
        : !clean(empfaenger)
          ? `${tt("Fehlt")}: ${tt("Wer nimmt es mit? (für die Rückverfolgung)")}`
          : grundFehlt
            ? `${tt("Fehlt")}: ${tt("Warum NICHT ein Eingeplanter? (Pflicht)")}`
            : (uebergabeArt === "depot" && !foto)
              ? `${tt("Fehlt")}: ${tt("Foto des Ablageorts")}`
              : null;
  // n°299 : le texte de l'étiquette a UNE autorité (`matEinheitCode`) — la
  // fiche rouverte après lecture ne réécrit plus la règle de son côté.
  const code = matEinheitCode(artikel, einheitNr);
  const link = matDeepLink(artikel.id, undefined, einheitNr, matQrKennung(artikel));   // K4-QR-NEU : le QR en vigueur
  const draussenListe = Object.entries(stand.jeBaustelle);

  // 06.11.2026 · AUDIT-KOSTEN K12 — une clef d'envoi par GESTE : le même geste renvoyé
  // (réseau lent, erreur après une écriture passée) garde la même clef, et la porte rend la
  // sortie déjà posée. Un geste CHANGÉ (autre quantité, autre chantier…) reçoit une clef neuve.
  const rufRef = useRef(null);
  const buchen = async (typ, fo = null) => {
    setBusy(true);
    const sig = JSON.stringify([artikel.id, typ, baustelle, menge, einheitNr, empfaenger, zustand, uebergabeArt, geplantFuer]);
    if (!rufRef.current || rufRef.current.sig !== sig)
      rufRef.current = { sig, id: (typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID() : "matbuchung-" + Date.now() + "-" + Math.random().toString(36).slice(2) };
    try {
      const empfaengerProfil = typ === "ausgabe"
        ? (mitarbeiter || []).find((m) => clean(m.name).toLowerCase() === clean(empfaenger).toLowerCase())
        : null;
      let fotoId = null, fotoName = null;
      if (typ === "ausgabe" && uebergabeArt === "depot") {
        if (!empfaengerProfil) throw new Error("Empfänger für die spätere Übergabe wählen");
        if (!foto) throw new Error("Foto des Ablageorts ist Pflicht");
        const pf = await prepFile(foto, 1600);
        fotoId = (typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID() : "matausgabe-" + Date.now();
        await saveFile(fotoId, pf); fotoName = pf.name;
      }
      await mat.bewegungBuchen({ artikelId: artikel.id, typ, baustelle, menge, wer, einheitNr, gueltigeBaustellen: baustellen,
        empfaenger: typ === "ausgabe" ? empfaenger : "", empfaengerId: empfaengerProfil?.id || null,
        empfaengerGeplant: typ === "ausgabe" ? istGeplant : null, abweichungGrund: abwGrund,
        uebergabeArt, fotoId, fotoName, zustand, notiz,
        // Seule une Ausgabe se planifie — la porte le redit et refuse le reste.
        geplantFuer: typ === "ausgabe" ? (geplantFuer || null) : null, clientRequestId: rufRef.current.id });
      folgeTun(fo); rufRef.current = null;   // K12 : posé — le geste suivant aura sa propre clef
      // wi/bi/mi n'existent que si la vorgabe vient du PLAN (geplanteAusgabe) —
      // celle d'un Vorschlag n'a pas de ligne de plan : ne rien réécrire (sinon
      // updateWeek(undefined) → JSON.parse(undefined) → écran blanc, audit 23.07).
      // BA-05 · E1 : les deux porteurs de ce rappel (App.jsx) posent `m.menge = menge` tel quel.
      // Ce qui part d'ici doit donc être le nouveau TOTAL de la ligne du plan, jamais la quantité
      // sortie : la vorgabe porte le RESTE (geplanteAusgabe), le total voyage à côté (`planMenge`).
      // Et on ne réécrit QUE la ligne de la Baustelle choisie — sortir ailleurs ne touche pas ce plan.
      const planNeu = planMengeNachAusgabe(vorgabe, einheitNr ? 1 : Number(menge));
      if (typ === "ausgabe" && vorgabe && vorgabe.wi != null && vorgabe.bi != null && vorgabe.mi != null
          && normName(baustelle) === normName(vorgabe.baustelle) && onPlanMengeAendern && planNeu != null)
        onPlanMengeAendern(vorgabe, planNeu);
      if (onGebucht) await onGebucht({ typ, baustelle, menge: einheitNr ? 1 : Number(menge) });
      toast && toast("✓ " + (typ === "ausgabe" ? tt("Ausgegeben an") + " " + baustelle : tt("Zurück ins Lager")) + " · " + zahlAnzeige(menge) + einheitZusatz(artikel));
      // Buchung fertig → le sheet SE FERME (Wortlaut 23.07 : un écran resté
      // ouvert après une Ausgabe/Rückgabe terminée provoque des double-saisies).
      if (onClose) { onClose(); return; }
      setModus(null); setMenge(""); setBaustelle(""); setEmpfaenger(""); setZustand("einsatzbereit"); setNotiz("");
    } catch (e) { toast && toast(tt(e.message), "err"); }
    setBusy(false);
  };

  return (
    <div className="modal-bg" onMouseDown={(e) => { fondGeste.current = e.target === e.currentTarget; }} onMouseUp={(e) => { fondGeste.current = fondGeste.current && e.target === e.currentTarget; }} onClick={(e) => { if (fondGeste.current && e.target === e.currentTarget) onClose(); }}>
      <div className="modal mat-aktion-sheet" {...dialogA11y(artikel.name)} onClick={(e) => e.stopPropagation()}>
        <div className="modal-h">
          <b>{zeichen("📦")} {artikel.name}{einheitNr ? ` · ${tt("Einheit")} ${einheitNr}` : ""}</b>
          <button className="m-x" aria-label="Schließen" onClick={onClose}>{tt("×")}</button>
        </div>
        <div className="modal-b">
          {/* mat-sheet-kopf : masqué sur téléphone (on vient de scanner CE QR) —
              la suite de l'opération doit être directement visible. */}
          <div className="mat-sheet-kopf">
            <QrCode value={link} size={130} label={code} badge={matKategorieIcon(artikel.kategorie)} />
            <div>
              <div className="fns">{matKategorieLabel(artikel.kategorie)} · {tt("Einheit")}: {artikelEinheit(artikel)}</div>
              <div style={{ marginTop: 6 }}>
                <div><b>{stand.imLager}</b> <span className="fns">{tt("im Lager")}</span></div>
                <div><b className={stand.draussen ? "neg" : ""}>{stand.draussen}</b> <span className="fns">{tt("draußen (auf Baustellen)")}</span></div>
                <div className="fns">{tt("Bestand gesamt")}: {stand.bestand}</div>
              </div>
              {/* n°289 : la porte d'impression rend son motif — l'écran le
                  montre. Ici la liste ne peut pas être vide (une étiquette,
                  écrite en dur), mais une fenêtre bloquée se taisait aussi. */}
              <button className="btn-ghost sm" style={{ marginTop: 6 }}
                onClick={() => { const f = druckeQrEtiketten([{ value: link, name: artikel.name, code, sub: matKategorieLabel(artikel.kategorie) }]);
                  if (f) toast && toast(tt(f), "warn"); }}>
                🖨 {tt("Etikett drucken")}
              </button>
            </div>
          </div>
          <div className="fns mat-sheet-kompakt">{matKategorieLabel(artikel.kategorie)} · <b>{stand.imLager}</b>{einheitZusatz(artikel)} {tt("im Lager")} · <b className={stand.draussen?"neg":""}>{stand.draussen}</b>{einheitZusatz(artikel)} {tt("draußen (auf Baustellen)")}</div>

          {draussenListe.length > 0 && (
            <div className="kf-item" style={{ marginTop: 10 }}>
              <div className="fns">{tt("Aktuell auf Baustellen")}:</div>
              {draussenListe.map(([b, m]) => (
                <div key={b} className="drow" data-anker="material.draussen" data-baustelle={b}>
                  {/* 04.09.2026, audit des cadres (B, point 4) : sous 720 px le
                      modal a `overflow-x:hidden` — un nom de chantier en un
                      seul mot y était coupé SANS un signe. `.drow > .grow`
                      porte désormais le repli (04.09, ronde responsive). */}
                  <span className="grow">{zeichen("🚧")} {b}</span><b className="tnum">{m}</b>{einheitZusatz(artikel) && <span className="fns">{einheitZusatz(artikel)}</span>}
                </div>
              ))}
            </div>
          )}

          {/* Actions */}
          {!modus && (<>
            <div className="hint" style={{ marginTop: 10 }}>{tt("Ausgeben = aus dem Lager RAUS auf eine Baustelle. Zurücknehmen = zurück INS Lager.")}</div>
            {/* n°288 : un refus exige son motif (décision du 09.08) — le
                bouton grisé ne suffit pas, l'écran NOMME l'état de l'unité. */}
            {einheitSperre && <div className="warnrow" style={{ marginTop: 8 }}>{zeichen("🚫")} <b>{tt(einheitSperre)}</b></div>}
            <div className="kf-lt-akt" style={{ marginTop: 8 }}>
              {/* S38 (11.09.2026) — SOURCE UNIQUE : `einheitSperre` est déjà la
                  phrase affichée au-dessus ; chaque bouton reprend CELLE qui
                  le concerne, et la liste vide a la sienne. */}
              {/* LOT 523 (08.10.2026, audit LAUF 3, classe C) : sans plan du
                  jour, la Baustelle n'est plus presélectionnée. Elle prenait la
                  PREMIERE de la liste, que personne n'avait choisie, et une
                  Ausgabe pouvait partir sur un chantier que personne n'avait
                  désigné. Le champ demande son choix (« Baustelle wählen ») et
                  la serrure dit « Fehlt: Baustelle » tant qu'il est vide. Avec
                  une vorgabe du plan, le préremplissage reste : il vient d'une
                  décision. */}
              <button className="btn-prim" data-anker="material.ausgabe-starten" disabled={!!einheitAusgabeFehler}
                title={einheitAusgabeFehler ? tt(einheitAusgabeFehler) : ""}
                onClick={() => { setModus("ausgabe"); setBaustelle(vorgabe?.baustelle || ""); setMenge(einheitNr ? "1" : (vorgabe?.menge ? String(vorgabe.menge) : "")); }}>➡ {tt("Materialausgabe starten")}</button>
              <button className="btn-ghost" disabled={!draussenListe.length || !!einheitRueckgabeFehler}
                title={einheitRueckgabeFehler ? tt(einheitRueckgabeFehler)
                  : (!draussenListe.length ? tt("Von diesem Artikel ist nichts draußen") : "")}
                onClick={() => { setModus("rueckgabe"); setBaustelle(einheitNr && einheitHalter(artikel.id, einheitNr, bewegungen) ? einheitHalter(artikel.id, einheitNr, bewegungen).baustelle : (draussenListe[0] ? draussenListe[0][0] : "")); /* 27.10.2026 · audit n°8 ① — une unité s'ouvre sur SON chantier */ setMenge(einheitNr ? "1" : ""); }}>↩ {tt("Zurücknehmen (zurück ins Lager)")}</button>
            </div>
          </>)}

          {modus === "ausgabe" && (
            <div className="fp-form" style={{ marginTop: 10 }}>
              {vorgabe && <div className="okrow" style={{gridColumn:"1 / -1"}}>{zeichen("📅")} <span>{tt("Aus Einsatzplan übernommen")}: <b>{vorgabe.baustelle}</b> · {vorgabe.menge} {artikelEinheit(artikel)}</span></div>}
              <label className="lbl">{tt("Baustelle (aus der Einsatzplanung)")} *
                <JosanWahl className="inp" data-anker="material.ausgabe.baustelle" value={baustelleGueltig ? baustelle : ""} onChange={(e) => setBaustelle(e.target.value)}>
                  <option value="">{tt("Baustelle wählen")}</option>
                  {baustellen.map((b) => <option key={b} value={b}>{b}</option>)}
                </JosanWahl>
              </label>
              <label className="lbl">{tt("Menge")} *
                <ZahlFeld className="inp" data-anker="material.ausgabe.menge" min="0" value={menge} readOnly={!!einheitNr}
                  placeholder={"max " + stand.imLager + einheitZusatz(artikel)} onChange={(e) => setMenge(e.target.value)} /></label>
              <label className="lbl">{tt("Übergabeart")}
                <JosanWahl className="inp" value={uebergabeArt} onChange={(e)=>setUebergabeArt(e.target.value)}>
                  <option value="direkt">{tt("Direkt an Mitarbeiter / Baustelle")}</option>
                  <option value="depot">{tt("Am Ausgabeort ablegen — spätere Bestätigung")}</option>
                </JosanWahl></label>
              <label className="lbl" style={{ gridColumn: "1 / -1" }}>{tt("Wer nimmt es mit? (für die Rückverfolgung)")} *
                {geplanteAuf ? (
                  /* LOT 524 (clause 459, reste du lot 523) : la derniere liste
                     native de ce fichier. JosanWahl ne lit pas d'optgroup ; les
                     deux groupes deviennent deux lignes d'en-tete gesperrt, que
                     ni le clic ni le clavier ne choisissent, et dont la valeur
                     ne peut etre celle d'aucun nom. Meme valeur, meme
                     gestionnaire, meme classe. */
                  <JosanWahl className="inp" data-anker="material.ausgabe.empfaenger" value={empfaenger} onChange={(e) => setEmpfaenger(e.target.value)}>
                    <option value="">{tt("Empfänger wählen")}…</option>
                    {geplant.length > 0 && <option value="__gruppe_geplant" disabled>{tt("Auf dieser Baustelle eingeplant")}</option>}
                    {geplant.map((n) => <option key={"g" + n} value={n}>{n}</option>)}
                    {andere.length > 0 && <option value="__gruppe_andere" disabled>{tt("Andere (Grund Pflicht)")}</option>}
                    {andere.map((n) => <option key={"a" + n} value={n}>{n}</option>)}
                  </JosanWahl>
                ) : (<>
                  <input className="inp" list="mat-empfaenger" value={empfaenger} placeholder={tt("Mitarbeiter")}
                    onChange={(e) => setEmpfaenger(e.target.value)} />
                  <datalist id="mat-empfaenger">{(mitarbeiter || []).map((m) => <option key={m.id} value={m.name} />)}</datalist>
                </>)}
              </label>
              {istGeplant === false && !!clean(empfaenger) && (
                <label className="lbl" style={{ gridColumn: "1 / -1" }}>{tt("Warum NICHT ein Eingeplanter? (Pflicht)")}
                  <input className="inp" value={abwGrund} onChange={(e) => setAbwGrund(e.target.value)}
                    placeholder={tt("z. B. kurzfristig eingesprungen, holt für das Team ab")} />
                </label>)}
              <label className="lbl">{tt("Zustand bei Ausgabe")} *
                <JosanWahl className="inp" value={zustand} onChange={(e)=>setZustand(e.target.value)}>
                  <option value="einsatzbereit">{tt("Einsatzbereit")}</option><option value="gebraucht">{tt("Gebraucht")}</option>
                  <option value="beschaedigt">{tt("Beschädigt")}</option><option value="unvollstaendig">{tt("Unvollständig")}</option>
                  <option value="defekt">{tt("Defekt")}</option>
                </JosanWahl></label>
              {/* 04.09.2026, constructeur B — L'AUSGABE PRÉPARÉE POUR PLUS
                  TARD. Le Lager sort le matériel d'un chantier qui commence
                  lundi : la pièce existe dès aujourd'hui (elle réserve le
                  stock, elle nomme son destinataire), et la date dit pour quel
                  jour elle est prévue. Facultative — une sortie sans date est
                  simplement une sortie d'aujourd'hui. */}
              <label className="lbl">{tt("Geplant für (optional)")}
                {/* BUGS-947 · S170-5 et S170-6 — LE JOUR MINIMUM EST CELUI DE
                    BERLIN. `toISOString().slice(0,10)` rend le jour UTC : entre
                    minuit et 01:00 (02:00 l'ete) a Berlin, c'est encore la
                    VEILLE, et le selecteur laissait donc choisir un jour deja
                    passe — que la porte refuse ensuite (`bewegungBuchen`). Le
                    fuseau est NOMME : « sv-SE » rend la forme AAAA-MM-JJ que
                    l'attribut `min` attend. */}
                <DatumFeld className="inp" value={geplantFuer}
                  min={new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" })}
                  onChange={(e)=>setGeplantFuer(e.target.value)} /></label>
              <label className="lbl">{tt("Dokumentation / Notiz")}
                <input className="inp" value={notiz} onChange={(e)=>setNotiz(e.target.value)} placeholder={tt("Zustand, Zubehör, Besonderheiten")}/></label>
              {uebergabeArt === "depot" && <label className="lbl" style={{gridColumn:"1 / -1"}}>{tt("Foto des Ablageorts")} *
                <input className="inp" type="file" accept="image/*" capture="environment" onChange={(e)=>setFoto(e.target.files && e.target.files[0])}/></label>}
              {uebergabeArt === "depot" && <div className="hint" style={{gridColumn:"1 / -1"}}>{tt("Das Material verlässt das Lager sofort. Der ausgewählte Mitarbeiter bestätigt den Empfang am Einsatzort.")}</div>}
              {/* S41 : le motif de la serrure — les six causes, plus seulement une. */}
              {ausgabeSperrgrund && <div className="warnrow" style={{gridColumn:"1 / -1"}}>{zeichen("⚠")} <b>{ausgabeSperrgrund}</b></div>}{baustelleGueltig && mengeNum > 0 && <FolgenTor geste="haus" folge={folgeFuer("mat_ausgabe", { artikelId: artikel.id, menge: mengeNum, baustelle, person: empfaenger }, "Ausgeben")} onTun={(fo) => (busy || !!stueckFehler || !!ausgabeWarnung || !clean(empfaenger) || grundFehlt || (uebergabeArt === "depot" && !foto) ? false : (buchen("ausgabe", fo), true))} />}
              <div className="kf-lt-akt" style={{ gridColumn: "1 / -1" }}>
                <button className="btn-prim" disabled={busy || !baustelleGueltig || !(mengeNum > 0) || !!stueckFehler || !!ausgabeWarnung || !clean(empfaenger) || grundFehlt || (uebergabeArt==="depot"&&!foto)} title={ausgabeSperrgrund || ""} data-anker="material.ausgabe-buchen" onClick={() => buchen("ausgabe")}>✓ {tt("Ausgabe verbindlich buchen")}</button>
                <button className="btn-ghost sm" disabled={busy} onClick={() => setModus(null)}>{tt("Abbrechen")}</button>
              </div>
            </div>
          )}

          {modus === "rueckgabe" && (
            <div className="fp-form" style={{ marginTop: 10 }}>
              <label className="lbl">{tt("Von welcher Baustelle zurück?")} *
                <JosanWahl className="inp" value={baustelle} onChange={(e) => setBaustelle(e.target.value)}>
                  {draussenListe.map(([b, m]) => <option key={b} value={b}>{b} ({m}{einheitZusatz(artikel)})</option>)}
                </JosanWahl></label>
              <label className="lbl">{tt("Menge")} *
                <ZahlFeld className="inp" min="0" value={menge} readOnly={!!einheitNr}
                  placeholder={"max " + rueckgabeMoeglich + einheitZusatz(artikel)} onChange={(e) => setMenge(e.target.value)} /></label>
              <label className="lbl">{tt("Zustand bei Rückgabe")} *
                <JosanWahl className="inp" value={zustand} onChange={(e)=>setZustand(e.target.value)}>
                  <option value="einsatzbereit">{tt("Einsatzbereit")}</option><option value="gebraucht">{tt("Gebraucht")}</option>
                  <option value="beschaedigt">{tt("Beschädigt")}</option><option value="unvollstaendig">{tt("Unvollständig")}</option>
                  <option value="defekt">{tt("Defekt")}</option>
                </JosanWahl></label>
              <label className="lbl">{tt("Dokumentation / Notiz")}
                <input className="inp" value={notiz} onChange={(e)=>setNotiz(e.target.value)} placeholder={tt("Zustand, Zubehör, Besonderheiten")}/></label>
              {/* n°288 : `startModus` peut ouvrir CE formulaire sans passer par
                  les boutons d'entrée (Vorschlag). Le refus doit donc vivre ici
                  aussi — sinon la porte contournée rouvre le défaut. */}
              {rueckgabeWarnung && <div className="warnrow" style={{gridColumn:"1 / -1"}}>{zeichen("⚠")} <b>{rueckgabeWarnung}</b></div>}
              {!rueckgabeWarnung && baustelle && mengeNum > 0 && <FolgenTor geste="haus" folge={folgeFuer("mat_rueckgabe", { artikelId: artikel.id, menge: mengeNum, baustelle, zustand }, "Zurücknehmen")} onTun={(fo) => { if (busy) return false; buchen("rueckgabe", fo); return true; }} />}
              <div className="kf-lt-akt" style={{ gridColumn: "1 / -1" }}>
                {/* S38 — SOURCE UNIQUE pour l'état de l'unité (`rueckgabeWarnung`,
                    déjà visible juste au-dessus) ; la quantité a la sienne. */}
                <button className="btn-prim" disabled={busy || !!rueckgabeWarnung || !(+String(menge).replace(",", ".") > 0)}
                  title={rueckgabeWarnung ? rueckgabeWarnung
                    : (!(+String(menge).replace(",", ".") > 0) ? tt("Zuerst eine Menge größer als 0 angeben") : "")}
                  onClick={() => buchen("rueckgabe")}>✓ {tt("Zurücknehmen")}</button>
                <button className="btn-ghost sm" disabled={busy} onClick={() => setModus(null)}>{tt("Abbrechen")}</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
