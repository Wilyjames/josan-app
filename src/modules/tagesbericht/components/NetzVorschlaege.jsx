// ============================================================
//  TAGESBERICHT · NETZ — « VORSCHLÄGE DES NETZES » (GO de M3, bus n24s, 29.11 ; clé tagesbericht:netz).
//  La liste des propositions ouvertes du réseau (tagesbericht_netz_vorschlaege_lesen : Leitung et Büro).
//   · Leitung (`darfEntscheiden`) : « Annehmen » (un départ : le départ EXISTANT de l'Ablauf, puis la décision ;
//     « melden » / « beenden » : la décision seule, le dossier n'est pas touché) et « Verwerfen ».
//   · Büro (`darfEntscheiden` faux) : la même liste, en lecture ; aucun bouton.
//  RIEN NE DÉMARRE SEUL : aucun départ sans le clic de la GF ; aucun geste en lot. Textes en allemand, texte brut,
//  aucun lien (P5), aucune liste native, aucun nom de personne. Sans proposition : la Leitung lit « Keine offenen
//  Vorschläge. » ; le Büro ne voit rien. Les classes : celles des cartes Abläufe (la feuille du module est gelée). Lecture refusée (42501 : clé éteinte, compte sans droit) : rien n'est rendu.
//  Péremption, temps 1 (M3 tnpa, 29.11) : AUCUN verworfen automatique. Les propositions ouvertes depuis 14 jours ou plus
//  vont dans un groupe REPLIÉ « Älter als 14 Tage (n) » (un bouton tb-knopf, aria-expanded), sous la liste, triées par
//  date (la plus ancienne d'abord) ; ouvert, chaque proposition s'y décide comme les autres. `jetzt` (ms) : l'horloge
//  (bancs, prioritaire) ; sans lui, l'horloge VIVANTE (M9 : relue à chaque lecture + une minuterie au minuit de Berlin où une proposition vieillit). « seit » : jour de Berlin. `startAltOffen` (bancs) : déplié.
// ============================================================
import { useCallback, useEffect, useId, useRef, useState } from "react"; import { useTabellenRunde } from "../../../lib/useTabellenRunde.js";
import { tt } from "../../../i18n.js";
import { istFehler } from "../repository.js";
import { netzRepository as REPO, vorschlagText, annehmen, verwerfen, standText, NETZ_GELESEN_NICHT,
  nachAlter, erstelltTag, naechsterAltWechsel, NETZ_ECHT_TEXT_LEITUNG, NETZ_ECHT_TEXT_BUERO, NETZ_ECHT_ALLES_TEXT_LEITUNG, NETZ_ECHT_ALLES_TEXT_BUERO, gestartetOhneEntscheidung, NACHTRAGEN_TEXT, NACHTRAGEN_KNOPF } from "../netzVorschlaege.js";
import { imCockpitOben, cockpitFuenfSichtbar } from "../../zwillingRegler/cockpitFuenf/schalter.js"; /* HF-TEXTE cockpit5 (14.12) */ import { eineSeiteRueckbauAn, ERWEITERT_TEXT } from "../../zwillingRegler/eineSeiteRueckbau/schalter.js"; /* Z1 E8 (13.12) */ import NetzVerbindungen from "./NetzVerbindungen.jsx"; import NetzSteuerung from "./NetzSteuerung.jsx"; import { netzSteuerungAn } from "../schalter.js"; import NetzLeitung from "./NetzLeitung.jsx"; import { netzLeitungAn } from "../schalter.js"; import { netzEchtAnzeigeAn } from "../schalter.js"; import { netzEchtAllesAnzeigeAn } from "../schalter.js"; import { fehlerKlartext } from "../../../lib/fehlerKlartext.js"; /* N1 (13.12) ; hors du commentaire depuis le 14.12 (ReferenceError au chemin d'erreur) */ import { duSatz } from "../../../lib/kohaerenz1216.js"; /* C4 (hotfix:du_std_1216) : le « du » ; AUS : tel quel */   // M9 (02.12) netz-echt-anwenden : le texte suit l'état effectif du réseau (clé netz:echt_anwenden_1202) (hier : sans)   // M9 (01.12) netz-leitung-entscheid : « Entscheidungen des Motors » (clé client netz:leitung_bildschirm_1201) (hier : sans) ; M9 (30.11) : « Verbindungen (Stufe) », la GF décide des liens ici (Leitung seule ; 42501 au serveur)

const ART_TEXT = Object.freeze({ starten: "Start", melden: "Schritt", beenden: "Ende" });
const datumDe = (iso) => { const s = /^\d{4}-\d{2}-\d{2}/.test(String(iso || "")) ? erstelltTag(iso) : ""; return s ? `${s.slice(8, 10)}.${s.slice(5, 7)}.${s.slice(0, 4)}` : ""; };   // le jour de BERLIN (00:30 à Berlin = 23:30Z la veille)
const refusText = (r) => (r && r.refus ? r.refus.text || r.refus.code : r && r.fehler ? String(r.fehler) : "");

/** @param {{ darfEntscheiden?: boolean, modelle?: object[], funktionen?: object[], ich?: object, repo?: object,
 *           gesten?: object, start?: object[] | null, startStand?: object | null, onGestartet?: Function,
 *           jetzt?: number | null, startAltOffen?: boolean }} props
 *  `start` : les propositions d'ouverture (bancs, rendu serveur) ; sans elles, la liste est lue au montage.
 *  `startStand` : le « Netz-Stand » d'ouverture (bancs) ; sans lui, la Leitung le lit au montage (le Büro jamais). */
export default function NetzVorschlaege({ darfEntscheiden = false, modelle = [], funktionen = [], ich = {}, repo = REPO, gesten = null,
  start = null, startStand = null, onGestartet = null, jetzt = null, startAltOffen = false, verbindungenRepo = undefined, steuerungRepo = undefined, leitungRepo = undefined, startEcht = null, steuerungOffen = false, einstufungOffen = false, oeffnenN = 0, steuerungHinweis = "" } = {}) {   // r3 (P2) : + steuerungHinweis (le message « Probelauf » du Cockpit, redit au-dessus de la Steuerung) (hier : sans)   // M9 (02.12) netz-cockpit-1202 r2 (L5) : + oeffnenN (le Cockpit rouvre la Steuerung SANS remonter cet écran : un brouillon reste) (hier : sans)   // M9 (02.12) netz-cockpit-1202 : + steuerungOffen, einstufungOffen (le Cockpit ouvre la Steuerung pour « Automatik fortsetzen » ; hier : sans)   // M9 (02.12) netz-echt-anwenden : + startEcht (bancs : l'état { echt, automatisch } d'ouverture) (hier : sans)   // M9 (01.12) netz-leitung-entscheid : + leitungRepo (bancs) (hier : sans) ;   // M9 (30.11) : `verbindungenRepo` (bancs) pour le bloc Verbindungen (hier : sans)
  const altId = useId();
  const [uhr, setUhr] = useState(() => Date.now());   // l'horloge vivante (voir plus bas) ; `jetzt` (bancs) prime
  const [altOffen, setAltOffen] = useState(() => startAltOffen === true);
  const [liste, setListe] = useState(() => (Array.isArray(start) ? start : null));
  // Netz-Stand (20261129900700) : Leitung seule ; une lecture refusée ou en erreur ne montre RIEN (le bloc est un plus)
  const [stand, setStand] = useState(() => (darfEntscheiden ? standText(startStand) : null));
  const [still, setStill] = useState(false);       // 42501 : rien à montrer à ce compte (ou clé éteinte)
  const [lesefehler, setLesefehler] = useState(false);
  const [meldung, setMeldung] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  // M9 (02.12) netz-echt-anwenden : réel ET automatique (netz_echt_status) — seulement sous la clé ; AUS : aucun appel, le texte d'hier (hier : sans)
  const [echt, setEcht] = useState(() => (startEcht && startEcht.echt === true && startEcht.automatisch === true));
  const [alles, setAlles] = useState(() => !!(startEcht && startEcht.alles === true));   // M9 (02.12) netz-echt-alles : la décision « tous les Abläufe » en vigueur (netz_echt_status.alles) (hier : sans)
  const echtRunde = useTabellenRunde(/^netz_echt/); useEffect(() => {
    if (startEcht || !netzEchtAnzeigeAn() || !repo || typeof repo.echtStatus !== "function") return undefined;
    let lebt = true;
    Promise.resolve().then(() => repo.echtStatus()).then((r) => { if (lebt) { setEcht(!istFehler(r) && !!r && r.echt === true && r.automatisch === true); setAlles(!istFehler(r) && !!r && r.alles === true); } }).catch(() => {});
    return () => { lebt = false; };
  }, [repo, startEcht, echtRunde]);

  const laden = useCallback(async () => {
    let r;
    try { r = await repo.lesen(); } catch { r = { fehler: NETZ_GELESEN_NICHT, code: null }; }
    if (istFehler(r)) {
      if (r.code === "42501") { setStill(true); return false; }
      setLesefehler(true); return false;
    }
    setStill(false); setLesefehler(false);
    setListe(Array.isArray(r) ? r : []); setUhr(Date.now());   // une lecture relit l'horloge
    return true;
  }, [repo]);
  const tabRunde = useTabellenRunde(/^tagesbericht_netz|^netz_motor_vorgaenge$/); useEffect(() => {
    if (Array.isArray(start)) return undefined;
    let lebt = true;
    Promise.resolve().then(() => (lebt ? laden() : null));
    return () => { lebt = false; };
  }, [laden, start, tabRunde]);   const jetztWert = useNetzUhr(jetzt, liste, uhr, setUhr);   // l'horloge vivante (M9) : le hook en fin de fichier
  const standLaden = useCallback(async () => {
    if (!darfEntscheiden || !repo || typeof repo.stand !== "function") return;
    const r = await Promise.resolve().then(() => repo.stand()).catch(() => null);
    setStand(istFehler(r) ? null : standText(r));
  }, [darfEntscheiden, repo]);
  const standRunde = useTabellenRunde(/^netz_|^tagesbericht_netz/); useEffect(() => {
    if (startStand || !darfEntscheiden) return undefined;
    let lebt = true;
    Promise.resolve().then(() => (lebt ? standLaden() : null));
    return () => { lebt = false; };
  }, [standLaden, startStand, darfEntscheiden, standRunde]);

  // M9 (02.12) netz-cockpit-1202 r2 (B2, M3) : un geste à la fois — verrou synchrone (deux clics avant le rendu suivant) et
  // « läuft » levé seulement APRÈS les relectures : un second « Annehmen » pendant la relecture ne relance pas gesten.starten
  // (hier : setLaeuft(false) dans le finally, avant onGestartet et laden)
  const gesteLaeuft = useRef(false);
  const geste = async (fn, ok) => {
    if (gesteLaeuft.current) return null;
    gesteLaeuft.current = true;
    setLaeuft(true); setMeldung(null);
    let r;
    try {
      try { r = await fn(); } catch (e) { r = { fehler: (e && e.message && fehlerKlartext(e)) || "Nicht gespeichert — bitte erneut versuchen." }; }   // N1 : jamais le texte technique brut
      const t = refusText(r);
      setMeldung(t ? { fehler: true, text: tt(t) } : { fehler: false, text: tt(ok) });
      if (r && r.gestartet && typeof onGestartet === "function") { try { await onGestartet(); } catch { /* la liste des Abläufe se relit à part */ } }
      await laden();
    } finally { gesteLaeuft.current = false; setLaeuft(false); }
    return r;
  };

  // Remarque 1 (M3 t26p) : « Neu geladen. » seulement si la relecture a réussi ; sinon le refus de lecture reste affiché
  const neuLaden = async () => {
    setLaeuft(true); setMeldung(null);
    const ok = await Promise.all([laden(), standLaden()]).then(([a]) => a).finally(() => setLaeuft(false));
    if (ok) setMeldung({ fehler: false, text: tt("Neu geladen.") });
  };

  const eintrag = (v) => {
    const t = vorschlagText(v, { modelle, funktionen });
    const nach = gestartetOhneEntscheidung(v.id);   // M9 (02.12) r3 : démarré, décision pas écrite — jamais relancé (hier : sans)
    return (
      <li key={v.id} className="tb-ablauf-schritt tb-ablauf-schritt--offen" data-netz-art={t.art} data-ablauf={v.ablauf_id || undefined}>
        <div className="tb-ablauf-titel"><span className="tb-ablauf-stand">{tt(ART_TEXT[t.art] || t.art)}</span>{" · "}{t.titel}</div>
        <div className="tb-ablauf-name" title={t.anlassRoh || undefined} data-anlass={t.anlassRoh || undefined}>{tt("Anlass")}: {tt(t.anlass)}{" · "}{tt("Quelle")}: {tt(t.quelle)}{datumDe(v.erstellt_am) ? ` · ${tt("seit")} ${datumDe(v.erstellt_am)}` : ""}</div>{/* G2 (vague 4) : l'Anlass en mots ; l'Anlass brut en attribut seulement (title, data-anlass) */}
        {t.wenn ? <div className="tb-ablauf-name">{tt("Bedingung")}: {t.wenn}</div> : null}
        {t.art !== "starten" ? <div className="tb-hinweis">{tt("„Annehmen“ vermerkt nur die Entscheidung; den Schritt erledigt der laufende Ablauf.")}</div> : null}
        {t.vorlageFehlt ? <div className="tb-fehler">{tt("Die Vorlage dieses Ablaufs fehlt oder ist archiviert.")}</div> : null}
        {nach ? <div className="tb-hinweis" data-netz-nachtragen="">{tt(NACHTRAGEN_TEXT)}</div> : null}
        {darfEntscheiden ? (
          <div className="tb-ablauf-aktion">
            <button type="button" className="tb-knopf" data-geste="annehmen" disabled={laeuft || t.vorlageFehlt} title={t.vorlageFehlt ? tt("Die Vorlage dieses Ablaufs fehlt oder ist archiviert.") : undefined}
              onClick={() => geste(() => annehmen({ vorschlag: v, modelle, funktionen, ich, gesten, repo }),
                t.art === "starten" ? "Ablauf gestartet, Vorschlag angenommen." : "Vorschlag angenommen.")}>{tt(nach ? NACHTRAGEN_KNOPF : "Annehmen")}</button>{" "}
            <button type="button" className="tb-knopf" data-geste="verwerfen" disabled={laeuft || nach} title={nach ? tt("Schon gestartet — hier nur die Entscheidung nachtragen") : undefined}
              onClick={() => geste(() => verwerfen({ vorschlag: v, repo }), "Vorschlag verworfen.")}>{tt("Verwerfen")}</button>
          </div>
        ) : null}
      </li>
    );
  };

  if (still) return null;
  if (!darfEntscheiden && (!Array.isArray(liste) || !liste.length) && !lesefehler) return null;
  const { frisch, alt } = nachAlter(liste, jetztWert);   // NETZ_ALT_TAGE = 14 (le texte du bouton le dit)

  return (
    <section className="tb-ablauf" aria-label={tt("Vorschläge des Netzes")} data-anker="tagesbericht.netz">
      <div className="tb-ablauf-kopf"><h3>{tt("Vorschläge des Netzes")}</h3></div>
      <p className="tb-hinweis">{tt(echt && netzEchtAnzeigeAn() ? (alles && netzEchtAllesAnzeigeAn() ? (darfEntscheiden ? NETZ_ECHT_ALLES_TEXT_LEITUNG : NETZ_ECHT_ALLES_TEXT_BUERO) : darfEntscheiden ? NETZ_ECHT_TEXT_LEITUNG : NETZ_ECHT_TEXT_BUERO) : darfEntscheiden
        ? duSatz("Das Netz schlägt nur vor. Nichts startet von allein: ein Ablauf beginnt erst mit Ihrem „Annehmen“.")
        : "Das Netz schlägt nur vor. Über die Vorschläge entscheidet die Geschäftsführung.")}</p>{/* M9 (02.12) netz-echt-anwenden : réel et automatique → le texte du réel, même <p>, même classe (hier : « schlägt nur vor » toujours) ; M9 (02.12) netz-echt-alles : sous la décision « tous les Abläufe » (clé netz:echt_alles_1202 et alles), « tout automatique, la paie proposée » (hier : le texte « frei »)*/}
      {darfEntscheiden && stand ? (
        <p className="tb-hinweis" data-anker="tagesbericht.netz.stand">{tt("Netz-Stand")}: {tt("letzter Lauf")} {tt(stand.lauf)}
          {stand.grund ? ` · ${tt(stand.grund)}` : ""}{stand.zahlen ? ` · ${stand.zahlen}` : ""}</p>
      ) : null}
      {imCockpitOben(ich && ich.drole, "verbindungen") ? null : <>{darfEntscheiden && !eineSeiteRueckbauAn(ich && ich.drole) ? <NetzVerbindungen modelle={modelle} repo={verbindungenRepo} /> : null}</>}{/* M9 (30.11) : le bloc replié « Verbindungen (Stufe) », sous le Netz-Stand ; lu à l'ouverture seulement */}
      {imCockpitOben(ich && ich.drole, "steuerung") ? null : <>{darfEntscheiden && !eineSeiteRueckbauAn(ich && ich.drole) && netzSteuerungAn() ? <NetzSteuerung modelle={modelle} funktionen={funktionen} repo={steuerungRepo} startOffen={steuerungOffen === true} einstufungOffen={einstufungOffen === true} oeffnen={steuerungOffen === true ? oeffnenN : 0} hinweis={steuerungHinweis} einstufungOeffnen={einstufungOffen === true ? oeffnenN : 0} /> : null}</>}{/* M9 (01.12) : « Steuerung des Netzes » (clé client zwilling:steuerung_1201 ; hier : rien) */}{darfEntscheiden && netzLeitungAn() ? <NetzLeitung modelle={modelle} funktionen={funktionen} repo={leitungRepo} /> : null}{/* M9 (01.12) netz-leitung-entscheid : « Entscheidungen des Motors » (clé client netz:leitung_bildschirm_1201 ; hier : rien) */}{cockpitFuenfSichtbar(ich && ich.drole) ? null : <>{darfEntscheiden && eineSeiteRueckbauAn(ich && ich.drole) ? <p className="tb-hinweis" data-netz-erweitert="">{tt(ERWEITERT_TEXT.hinweis)}</p> : null}</>}{/* Z1 E8 (13.12) : Verbindungen et Steuerung au Regler (AUS : rien) */}
      {meldung ? <p className={meldung.fehler ? "tb-fehler" : "tb-hinweis"} role={meldung.fehler ? "alert" : "status"}>{meldung.text}</p> : null}
      {lesefehler ? (
        <p className="tb-fehler" role="alert">{tt(NETZ_GELESEN_NICHT)}{" "}
          <button type="button" className="tb-knopf" disabled={laeuft} onClick={neuLaden}>{tt("Erneut laden")}</button>
        </p>
      ) : null}
      {Array.isArray(liste) && !liste.length && !lesefehler ? <p className="tb-hinweis">{tt("Keine offenen Vorschläge.")}</p> : null}
      {liste === null && !lesefehler ? <p className="tb-hinweis">{tt("Vorschläge werden geladen …")}</p> : null}
      {frisch.length ? <ul className="tb-ablauf-schritte">{frisch.map(eintrag)}</ul> : null}
      {alt.length ? (
        <div className="tb-ablauf-aktion" data-anker="tagesbericht.netz.alt">
          <button type="button" className="tb-knopf" aria-expanded={altOffen} aria-controls={altId}
            onClick={() => setAltOffen((o) => !o)}>{tt("Älter als 14 Tage")} ({alt.length})</button>
        </div>
      ) : null}
      {alt.length && altOffen ? <ul className="tb-ablauf-schritte" id={altId}>{alt.map(eintrag)}</ul> : null}
    </section>
  );
}

// Horloge vivante (M9, modèle DialogFaden) : écran ouvert, une SEULE minuterie, posée au prochain minuit de Berlin où
// une proposition « frisch » passe dans « Älter als 14 Tage » ; elle repeint et la suivante se pose. Plafond d'un jour
// (setTimeout ne tient pas au-delà de 24,8 jours ; `uhr` relance la pose). `jetzt` (bancs) prime : aucune minuterie.
// En fin de fichier (convention de la maison : les numéros de ligne cités ne bougent pas). → l'heure du rendu (ms).
function useNetzUhr(jetzt, liste, uhr, setUhr) {
  const fest = jetzt !== null && Number.isFinite(Number(jetzt)) ? Number(jetzt) : null;
  const jetztWert = fest === null ? uhr : fest;   // rendu pur (react-hooks/purity) : l'heure n'entre que par setUhr
  const wechsel = fest === null ? naechsterAltWechsel(liste, jetztWert) : null;
  useEffect(() => {
    if (wechsel == null) return undefined;
    const t = setTimeout(() => setUhr(Date.now()), Math.min(Math.max(0, wechsel - Date.now()) + 1000, 86_400_000));
    return () => clearTimeout(t);
  }, [wechsel, uhr, setUhr]);
  return jetztWert;
}
