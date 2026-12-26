// ============================================================
//  TAGESBERICHT · G2 — « ABLÄUFE » (onglet de « Tagesberichte · Team », leitung, clé tagesbericht:ablauf).
//  Deux blocs :
//   ① Vorlagen : les modèles de chaîne (serveur tagesbericht_ablaeufe) — créer, modifier (version), archiver ;
//      une liste de 1 à 8 étapes { Funktion (JosanWahl), Titel, Frist in Werktagen }, sans retour ni lien ;
//      « Starten » avec un Anlass (même modèle + même Anlass = même dossier : rejouer ne double rien).
//   ② Laufende Abläufe : chaque dossier `funktion_folge` (state:ketten) et l'état VIVANT de ses étapes, lu sur
//      les tâches : erledigt · offen · wartet auf Weitergabe · später. Gestes : « An ‹Funktion› weitergeben »
//      (une étape qui attend ; le moteur garde l'ordre, refus « vorgaenger_offen »), « Weitergaben eintragen »
//      (les relais faits par geste, inscrits au dossier avec le oui de qui a relayé), « Abbrechen » (Grund).
//  Les fonctions sont des TEXTES (P5 : jamais un lien vers un écran ou une donnée, la paie comprise) ; aucun
//  nom de porteur n'est affiché. JosanWahl, jamais <select>. Texte brut, jamais HTML.
// ============================================================
import { useCallback, useEffect, useMemo, useState } from "react"; import { useTabellenRuf } from "../../../lib/useTabellenRunde.js";
import { keinFalschesGruenAn } from "../../../lib/keinFalschesGruen1219.js"; import { tt } from "../../../i18n.js"; import { ohneAlteAblaeufe } from "../../../lib/altWeg1217.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";   // Wortlaut 459 : aucune liste native (<select>)
import { tagesberichtRepository, istFehler } from "../repository.js";
import { ablaufRepository as REPO, ablaufGesten as GESTEN, GELESEN_NICHT, DEMO_TEXT } from "../ablaufRepository.js";
import { ablaufPruefen, kennungAus, schritteAusFormular, schrittFeldSetzen, ankerLoesen, ankerFehlerText, ABLAUF_MAX_SCHRITTE, FRIST_WERKTAGE_MAX } from "../ablauf.js";
import { tagesberichtNetzAn, zwillingLeitstandAn, qeSaisieAn } from "../schalter.js";   // M9 (01.12) : + zwillingLeitstandAn (hier : tagesberichtNetzAn seul)   // M9 (02.12) : + qeSaisieAn (hier : sans)
import { profilTeileAn, TEILE_MAX } from "../profilEmpfang.js";   // M3-P2 (07.12) lot 2 : clé netz:profil_teile_1206 (AUS : rien de monté)
import { profilEmpfangAn, ABLAUF_PROFILE } from "../profilEmpfang.js"; import { DROLE_LABEL } from "../../../lib/roles.js";   // PROFIL lot 1 (06.12) : clé netz:profil_empfang_1206 (AUS : rien de monté ; roles.js lu, jamais modifié)
import NetzVorschlaege from "./NetzVorschlaege.jsx";   // NETZ (clé tagesbericht:netz) : les propositions du réseau
import { netzSchutzListeAn } from "../netzVorschlaege.js";   // M9 (02.12) netz-cockpit-1202 r3 : la clé de l'Einstufung (« n neue Abläufe » du Cockpit)
import QeAnlegen from "./QeAnlegen.jsx";   // M9 (02.12) netz-qe-saisie : le bouton « Q-E anlegen » (clé netz:qe_saisie_1202 ; hier : rien)
import NetzLeitstand from "./NetzLeitstand.jsx";   // M9 (01.12) : le poste de pilotage (clé client zwilling:leitstand_1201), import statique
import NetzCockpit from "./NetzCockpit.jsx";   // M9 (02.12) netz-cockpit-1202 : le Cockpit (clé client netz:cockpit_1202), import statique : aucun chunk neuf (hier : sans)
import { netzCockpitAn, netzLeitungAn, netzSteuerungAn, netzEchtAnzeigeAn, netzEchtFortsetzenAn, netzVorschlaegeFolgenAn, wasWaereAn, wasWaereDarf, messungAn } from "../schalter.js";   // M9 (02.12) netz-cockpit-1202 : les clés des blocs dont le Cockpit reprend les lectures (hier : sans)

const STAND_TEXT = Object.freeze({
  erledigt: "Erledigt", offen: "Offen", wartet: "Wartet auf Weitergabe", spaeter: "Später", storniert: "Storniert",
});
// 10.12 (design.klassen-existieren) : .tb-ablauf-teile était posée sans règle — les parties parallèles collaient au formulaire de l'étape.
// Feuille propre, rendue avec le bloc (clé netz:profil_teile_1206 AN seulement ; AUS : rien de rendu, la feuille du module intacte).
// Jetons de la maison (--sp-*, --linie-stark, --tap), donc clair ET sombre.
const TEILE_CSS = ".tb-ablauf-teile{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;padding-inline-start:var(--sp-3);border-inline-start:2px dashed var(--linie-stark)}"
  + ".tb-ablauf-teile>.tb-knopf{align-self:flex-start;min-height:var(--tap);min-width:var(--tap)}";
const leerSchritt = () => ({ funktion_id: "", titel: "", frist_werktage: 2 });
const leerModell = () => ({ id: "", name: "", version: null, archiviert: false, schritte: [leerSchritt()], neu: true });

function ichVon(ich) {
  if (ich && (ich.name || ich.drole)) return ich;
  let a;
  try { a = verlaufAkteur(); } catch { a = null; }
  return { name: (a && a.name) || "", drole: (a && a.drole) || "" };
}
const refusText = (r) => (r && r.refus ? r.refus.text || r.refus.code : r && r.fehler ? (r.fehler.text || r.fehler.code || r.fehler) : "");

/** @param {{ repo?: object, gesten?: object, stamm?: object, ich?: object,
 *           start?: { modelle?, funktionen?, laufend? } }} props — `start` : l'état d'ouverture (bancs, rendu serveur). */
export default function AblaufVerwaltung({ repo = REPO, gesten = GESTEN, stamm = tagesberichtRepository, ich: ichProp = null, start = null, netz = null, leitstand = null, qe = null, leitung = true, cockpit = null, cockpitRepos = null, jetzt = null, onLage = null, onGeste = null } = {}) {   // JUMEAU-2 24.12 : onGeste (un geste réussi : l'écran qui porte ce formulaire relit sa liste)   // HF4 (13.12) : onLage   // M9 (02.12) netz-cockpit-1202 : `cockpit` (bancs : true / false), `cockpitRepos` ({ netz, leitung, steuerung } : bancs), `jetzt` (bancs) (hier : sans)   // M9 (01.12) : `leitstand` (bancs : true / false ; hier : sans)   // M9 (02.12) : `qe` (bancs) et `leitung` (la vue Team n'est montée que pour la Leitung, comme `darfEntscheiden` ; hier : sans)
  const [ich] = useState(() => ichVon(ichProp));
  const [netzAn] = useState(() => (netz === null ? tagesberichtNetzAn() : netz === true));   // clé AUS : rien de monté
  const [leitstandAn] = useState(() => (leitstand === null ? zwillingLeitstandAn() : leitstand === true));   // M9 (01.12) : clé AUS → rien de monté, aucune requête
  const [qeAn] = useState(() => (qe === null ? qeSaisieAn() : qe === true));
  const [profilAn] = useState(() => profilEmpfangAn());
  const [teileAn] = useState(() => profilTeileAn());   // M3-P2 lot 2 : AUS → le formulaire d'avant   // PROFIL lot 1 : AUS → le formulaire d'hier   // M9 (02.12) : clé AUS → rien de monté, aucune requête (hier : rien)
  // M9 (02.12) netz-cockpit-1202 : clé AN + Leitung → le Cockpit en tête, l'écran d'aujourd'hui replié sous « Expertenansicht » ;
  // clé AUS : aucun état de plus n'atteint le rendu, l'onglet d'hier à l'octet (hier : sans)
  const [cockpitAn] = useState(() => leitung === true && (cockpit === null ? netzCockpitAn() : cockpit === true));
  const [experten, setExperten] = useState(() => ({ offen: false, steuerung: false, einstufung: false, kette: null, n: 0, hinweis: "" }));   // r3 : + hinweis (le message du Cockpit, redit au-dessus de la Steuerung)   // M9 (02.12) netz-cockpit-1202 : l'Expertenansicht, repliée (hier : sans)
  const [modelle, setModelle] = useState(() => (start && Array.isArray(start.modelle) ? start.modelle : null));
  const [funktionen, setFunktionen] = useState(() => (start && Array.isArray(start.funktionen) ? start.funktionen : []));
  const [zuordnungen, setZuordnungen] = useState(() => (start && Array.isArray(start.zuordnungen) ? start.zuordnungen : null));   // M9 (03.12) zwilling-was-waere : les affectations DÉJÀ lues avec le Stamm (on compte les Vertretungen, jamais un nom)
  const [laufend, setLaufend] = useState(() => (start && Array.isArray(start.laufend) ? start.laufend : []));
  const [form, setForm] = useState(() => (start && start.form && typeof start.form === "object" ? start.form : null));   // G4 : bancs, rendu serveur
  const [anlass, setAnlass] = useState({});
  const [grund, setGrund] = useState({});
  const [meldung, setMeldung] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const [lesefehler, setLesefehler] = useState(false);   // lecture des modèles en erreur (son texte) : sortir de « werden geladen »
  const [netzZahlen, setNetzZahlen] = useState(null);   // HF4 : les chiffres du Netz-Cockpit pour la Lage premium (onLage seulement)
  const [listeFehler, setListeFehler] = useState(false); // lecture des dossiers en erreur : jamais « Kein Ablauf läuft. »
  const [listeDa, setListeDa] = useState(() => !!(start && Array.isArray(start.laufend)) || !keinFalschesGruenAn());   // 24.12.2026 : la première réponse est-elle arrivée ? Avant elle, rien n’est affirmé

  const holen = useCallback(() => Promise.all([repo.lesen(), stamm.stammLesen(), gesten.liste()]), [repo, stamm, gesten]);
  const uebernehmen = ([m, s, l]) => {
    setLesefehler(istFehler(m) ? (m.fehler || GELESEN_NICHT) : false);
    if (istFehler(m)) setMeldung({ fehler: true, text: m.fehler }); else setModelle(Array.isArray(m) ? m : []);
    if (!istFehler(s) && s && Array.isArray(s.funktionen)) setFunktionen(s.funktionen);
    setZuordnungen(!istFehler(s) && s && Array.isArray(s.zuordnungen) ? s.zuordnungen : null);
    const lOk = !!l && !istFehler(l) && Array.isArray(l.ketten);
    setListeFehler(!lOk); setListeDa(true);
    if (lOk) setLaufend(l.ketten);
  };
  // un dépôt qui LÈVE (Promise.all rejetée) : rien n'est su — ni modèles ni dossiers ; on le dit, jamais avalé
  const verworfen = () => {
    setLesefehler(GELESEN_NICHT); setListeFehler(true); setListeDa(true);
    setMeldung({ fehler: true, text: tt(GELESEN_NICHT) });
  };
  useEffect(() => {
    let lebt = true;
    Promise.resolve().then(holen).then((r) => { if (lebt) uebernehmen(r); }, () => { if (lebt) verworfen(); });
    return () => { lebt = false; };
  }, [holen]);
  const laden = async () => {
    let r;
    try { r = await holen(); } catch { verworfen(); return; }
    uebernehmen(r);
  }; useTabellenRuf(/^tagesbericht_(ablaeufe|funktionen|zuordnungen)$/, laden, listeDa && !start);
  const erneut = async () => {
    setLaeuft(true); setMeldung(null);
    try { await laden(); } finally { setLaeuft(false); }
  };

  // r5 (NIT 2, verdict k97p G2 r4) : en démo, rien ne se relit — pas de « Erneut laden » sous « nicht verfügbar » ;
  // le texte « Abläufe konnten nicht geladen werden. » déjà dit en tête (rejet, modèles en erreur) ne se répète
  // pas sous « Laufende Abläufe » : une seule alerte, le bouton reste.
  const lesefehlerDemo = lesefehler === DEMO_TEXT || lesefehler === tt(DEMO_TEXT);
  const listeSchonGesagt = !!(meldung && meldung.fehler && (meldung.text === GELESEN_NICHT || meldung.text === tt(GELESEN_NICHT)));
  useEffect(() => { if (typeof onLage === "function") onLage({ modelle, laufend: listeFehler || !listeDa ? null : laufend, netz: netzZahlen, demo: lesefehlerDemo, fehler: lesefehler && !lesefehlerDemo ? String(lesefehler) : null }); }, [onLage, modelle, laufend, listeDa, listeFehler, lesefehler, lesefehlerDemo, netzZahlen]);   // HF4 (13.12) : la Lage premium (absent : rien)

  const aktiveFunktionen = useMemo(() => funktionen.filter((f) => f && !f.archiviert && !f.archiviert_am), [funktionen]);
  const wahl = useMemo(() => ohneAlteAblaeufe(modelle, (m) => m && m.id), [modelle]);   // JUMEAU-2 24.12 : les anciens Abläufe supprimés ne se proposent plus ; `modelle` reste entier (freieKennung)
  const fname = (id) => (funktionen.find((f) => f && f.id === id) || {}).name || id;

  const nach = async (fn, ok) => {
    setLaeuft(true); setMeldung(null);
    let r;
    try { r = await fn(); } finally { setLaeuft(false); }
    const t = refusText(r);
    setMeldung(t ? { fehler: true, text: String(t) } : { fehler: false, text: ok });
    await laden();
    if (!t && typeof onGeste === "function") onGeste(r);
    return r;
  };

  // ---- ① Vorlagen ----
  const setzeSchritt = (i, k, v) => setForm((f) => ({ ...f, schritte: f.schritte.map((s, j) => (j === i ? schrittFeldSetzen(s, k, v) : s)) }));   // R1 : changer la fonction retire l'ancre
  // M3-P2 lot 2 : les parties parallèles d'une étape — ajouter, renommer, retirer (clé AUS : jamais appelé)
  const setzeTeile = (i, fn) => setForm((f) => ({ ...f, schritte: f.schritte.map((s, j) => (j === i ? teileSetzen(s, fn(Array.isArray(s.teile) ? s.teile : [])) : s)) }));
  const teilDazu = (i) => setzeTeile(i, (tt) => (tt.length ? [...tt, leerTeil(form.schritte[i])]
    : [{ profil: form.schritte[i].profil || "", titel: form.schritte[i].titel || "", frist_werktage: form.schritte[i].frist_werktage ?? 1 }, leerTeil(form.schritte[i])]));
  const teilFeld = (i, k, feld, wert) => setzeTeile(i, (tt) => tt.map((t, j) => (j === k ? { ...t, [feld]: wert } : t)));
  const teilWeg = (i, k) => setzeTeile(i, (tt) => tt.filter((_, j) => j !== k));
  // E1 (28.11) : la kennung d'un NOUVEAU modèle tirée de son nom peut être celle d'un modèle existant (« Vorschuss » →
  // « vorschuss ») : le serveur répondait « Ein anderes Gerät war schneller — bitte neu laden » (PT409), sans issue.
  // Une kennung libre : le nom, puis « _2 », « _3 » … (40 signes au plus).
  const freieKennung = (basis) => {
    const belegt = new Set((modelle || []).map((m) => m && m.id));
    if (!basis || !belegt.has(basis)) return basis;
    for (let n = 2; n < 1000; n += 1) {
      const k = `${basis.slice(0, 40 - String(n).length - 1).replace(/_+$/, "")}_${n}`;
      if (!belegt.has(k)) return k;
    }
    return basis;
  };
  const speichern = async () => {
    const modell = { ...form, id: form.neu ? freieKennung(form.id || kennungAus(form.name)) : form.id,
      schritte: schritteAusFormular(form.schritte) };   // R1 (M3 t24p) : l'ancre aufgabe_id fait le round-trip
    const p = ablaufPruefen(modell, { funktionen });
    if (p.refus) { setMeldung({ fehler: true, text: p.refus.text + (p.refus.nr ? ` (${tt("Schritt")} ${p.refus.nr})` : "") }); return; }
    const r = await nach(() => repo.schreiben(modell), tt("Ablauf gespeichert."));
    if (!istFehler(r)) setForm(null);
    else if (ankerFehlerText(r.fehler) !== String(r.fehler || "").trim()) setMeldung({ fehler: true, text: tt(ankerFehlerText(r.fehler)) });   // G4 : dire quoi faire
  };
  const archivieren = (m, an) => nach(() => repo.schreiben({ ...m, archiviert: an }), an ? tt("Ablauf archiviert.") : tt("Ablauf wieder aktiv."));
  const starten = (m) => nach(() => gesten.starten({ modell: m, funktionen, anlass: anlass[m.id] || "", ich }), tt("Ablauf gestartet."));

  // M9 (02.12) netz-cockpit-1202 : le Cockpit ouvre l'écran d'aujourd'hui (« Expertenansicht »), au besoin sur la Steuerung, l'Einstufung
  // ou un dossier (« Details ») ; la Steuerung s'ouvre par un compteur (oeffnenN), SANS remontage de « Vorschläge des Netzes » : un brouillon reste (r2, L5 ; r1 : clé React)
  const expertenZeigen = (f = {}) => setExperten((e) => (f.umschalten ? { ...e, offen: !e.offen, steuerung: false, einstufung: false, kette: null, hinweis: "" }
    : { offen: true, steuerung: !!f.steuerung, einstufung: !!f.einstufung, kette: f.kette || null, n: e.n + 1, hinweis: typeof f.hinweis === "string" ? f.hinweis : "" }));
  const hinweisWeg = () => setExperten((e) => (e.hinweis ? { ...e, hinweis: "" } : e));   // r3c : ⏸ / ▶ réussi — le rouge redit dans la Steuerung tombe, rien d'autre ne bouge
  useEffect(() => {
    if (!experten.offen || typeof document === "undefined") return;
    const sel = experten.kette ? `[data-kette="${String(experten.kette).replace(/["\\]/g, "")}"]` : experten.steuerung ? "[data-anker='tagesbericht.netz.steuerung']" : "[data-anker='tagesbericht.netz.cockpit.experten']";
    const t = setTimeout(() => { const el = document.querySelector(sel); if (el && typeof el.scrollIntoView === "function") el.scrollIntoView({ behavior: "smooth", block: "start" }); }, 50);
    return () => clearTimeout(t);
  }, [experten.offen, experten.n, experten.steuerung, experten.kette]);   // r3d (P2, M3) : pas « experten » entier — hinweisWeg (⏸/▶ réussi) ne doit pas relancer le défilement (r3c : [experten])
  const meldungP = meldung ? <p className={meldung.fehler ? "tb-fehler" : "tb-hinweis"} role={meldung.fehler ? "alert" : "status"}>{meldung.text}</p> : null;   // M9 (02.12) : sortie de la liste pour Q-E (hier : en ligne)
  // M9 (02.12) netz-cockpit-1202 : les enfants d'hier, tels quels (un fragment de tête est déplié par React : même DOM, mêmes useId) (hier : dans le return)
  const inhalt = (<>
      {/* M9 (02.12) netz-qe-saisie : clé AN + Leitung, le bouton « Q-E anlegen » partage la PREMIÈRE case des enfants (avec la
          Meldung) : clé AUS, la liste des enfants est celle d'hier, les useId (aria-controls) des voisins aussi (hier : la Meldung seule) */}
      {qeAn && leitung === true ? <>{meldungP}<QeAnlegen repo={repo} onFertig={laden} /></> : meldungP}
      {netzAn ? <NetzVorschlaege {...(cockpitAn ? { steuerungOffen: experten.steuerung, einstufungOffen: experten.einstufung, oeffnenN: experten.n, steuerungHinweis: experten.steuerung ? experten.hinweis : "" } : {})} darfEntscheiden modelle={modelle || []} funktionen={funktionen} ich={ich} gesten={gesten}
        onGestartet={laden} start={start && Array.isArray(start.vorschlaege) ? start.vorschlaege : null} /> : null}
      {leitstandAn ? <NetzLeitstand modelle={modelle || []} funktionen={funktionen} start={start && start.leitstand ? start.leitstand : null} /> : null}{/* M9 (01.12) : le Leitstand, sous les propositions (hier : rien) */}

      <section className="tb-ablauf" aria-label={tt("Ablaufvorlagen")}>
        <div className="tb-ablauf-kopf">
          <h3>{tt("Ablaufvorlagen")}</h3>
          <button type="button" className="tb-knopf" disabled={laeuft} onClick={() => setForm(leerModell())}>{tt("Neuer Ablauf")}</button>
        </div>
        {modelle === null && !lesefehler ? <p className="tb-hinweis" role="status">{tt("Abläufe werden geladen …")}</p> : null}
        {lesefehler && !lesefehlerDemo ? (
          <div className="tb-ablauf-aktion">
            <button type="button" className="tb-knopf" disabled={laeuft} data-geste="erneut-laden" onClick={erneut}>{tt("Erneut laden")}</button>
          </div>
        ) : null}
        {wahl && !wahl.length ? <p className="tb-hinweis">{tt("Noch kein Ablauf.")}</p> : null}
        <ul className="tb-ablauf-schritte">
          {(wahl || []).map((m) => (
            <li key={m.id} className={m.archiviert ? "tb-ablauf-schritt tb-ablauf-schritt--storniert" : "tb-ablauf-schritt"} data-ablauf={m.id}>
              <strong className="tb-ablauf-titel">{m.name}{m.archiviert ? ` · ${tt("archiviert")}` : ""}</strong>
              <span className="tb-ablauf-name">{(m.schritte || []).map((s) => `${s.nr}. ${fname(s.funktion_id)}${profilAn && s.profil ? ` (${DROLE_LABEL[s.profil] || s.profil})` : ""}${teileAn && Array.isArray(s.teile) && s.teile.length ? ` (${s.teile.map((t) => DROLE_LABEL[t.profil] || t.profil).join(" + ")})` : ""}`).join(" → ")}</span>
              <div className="tb-ablauf-aktion">
                {!m.archiviert ? (
                  <label className="tb-feld">
                    <span className="tb-feld-label">{tt("Anlass")}</span>
                    <input className="tb-feld-text" type="text" maxLength={40} value={anlass[m.id] || ""} data-anlass={m.id}
                      onChange={(e) => setAnlass((a) => ({ ...a, [m.id]: e.target.value }))} />
                  </label>
                ) : null}
                {!m.archiviert ? <button type="button" className="tb-knopf tb-knopf-prim" disabled={laeuft || !String(anlass[m.id] || "").trim()} data-geste="starten" onClick={() => starten(m)}>{tt("Starten")}</button> : null}
                <button type="button" className="tb-knopf" disabled={laeuft} onClick={() => setForm({ ...m, schritte: (m.schritte || []).map((s) => ({ ...s })), neu: false })}>{tt("Bearbeiten")}</button>
                <button type="button" className="tb-knopf" disabled={laeuft} onClick={() => archivieren(m, !m.archiviert)}>{m.archiviert ? tt("Wieder aktiv") : tt("Archivieren")}</button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {form ? (
        <section className="tb-stamm-form" aria-label={tt("Ablauf bearbeiten")} data-anker="tagesbericht.ablauf.form">
          <label className="tb-feld">
            <span className="tb-feld-label">{tt("Name")}</span>
            <input className="tb-feld-text" type="text" maxLength={80} name="name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          </label>
          {form.schritte.map((s, i) => (
            <fieldset key={i} className="tb-ablauf-schritt" data-schritt={i + 1}>
              <legend className="tb-ablauf-name">{tt("Schritt")} {i + 1}</legend>
              <label className="tb-feld">
                <span className="tb-feld-label">{tt("Funktion")}</span>
                <JosanWahl className="tb-feld-text" name={`funktion-${i + 1}`} aria-label={tt("Funktion")} value={s.funktion_id} onChange={(e) => setzeSchritt(i, "funktion_id", e.target.value)}>
                  {[{ id: "", name: tt("— wählen —") }, ...aktiveFunktionen].map((f) => <option key={f.id || "leer"} value={f.id}>{f.name}</option>)}
                </JosanWahl>
              </label>
              {profilAn && !(teileAn && Array.isArray(s.teile) && s.teile.length) ? (   // PROFIL lot 1 : à qui va l'étape — un profil Cockpit (tous ses membres), sinon la fonction comme hier   // M3-P2 lot 2 : caché quand l'étape a des parties
                <label className="tb-feld">
                  <span className="tb-feld-label">{tt("Profil (Cockpit)")}</span>
                  <JosanWahl className="tb-feld-text" name={`profil-${i + 1}`} aria-label={tt("Profil (Cockpit)")} value={s.profil || ""} onChange={(e) => setzeSchritt(i, "profil", e.target.value || undefined)}>
                    {[{ id: "", name: tt("— wie bisher: wer die Funktion trägt —") }, ...ABLAUF_PROFILE.map((p) => ({ id: p, name: DROLE_LABEL[p] || p }))].map((p) => <option key={p.id || "leer"} value={p.id}>{p.name}</option>)}
                  </JosanWahl>
                </label>
              ) : null}
              <label className="tb-feld">
                <span className="tb-feld-label">{tt("Titel")}</span>
                <input className="tb-feld-text" type="text" maxLength={120} name={`titel-${i + 1}`} value={s.titel} onChange={(e) => setzeSchritt(i, "titel", e.target.value)} />
              </label>
              <label className="tb-feld">
                <span className="tb-feld-label">{tt("Frist (Werktage)")}</span>
                <input className="tb-feld-text" type="number" min={0} max={FRIST_WERKTAGE_MAX} name={`frist-${i + 1}`} value={s.frist_werktage} onChange={(e) => setzeSchritt(i, "frist_werktage", e.target.value)} />
              </label>
              {teileAn ? (   // M3-P2 lot 2 : parties parallèles — chacune à un profil, l'étape suivante attend TOUTES les parties
                <div className="tb-ablauf-teile" data-anker="tagesbericht.ablauf.teile"><style>{TEILE_CSS}</style>
                  {(Array.isArray(s.teile) ? s.teile : []).map((t, k) => (
                    <fieldset key={k} className="tb-ablauf-schritt" data-teil={k + 1}>
                      <legend className="tb-ablauf-name">{tt("Paralleler Teil")} {k + 1}</legend>
                      <label className="tb-feld">
                        <span className="tb-feld-label">{tt("Profil (Cockpit)")}</span>
                        <JosanWahl className="tb-feld-text" name={`teil-profil-${i + 1}-${k + 1}`} aria-label={tt("Profil (Cockpit)")} value={t.profil || ""} onChange={(e) => teilFeld(i, k, "profil", e.target.value)}>
                          {[{ id: "", name: tt("— wählen —") }, ...ABLAUF_PROFILE.map((p) => ({ id: p, name: DROLE_LABEL[p] || p }))].map((p) => <option key={p.id || "leer"} value={p.id}>{p.name}</option>)}
                        </JosanWahl>
                      </label>
                      <label className="tb-feld">
                        <span className="tb-feld-label">{tt("Titel des Teils")}</span>
                        <input className="tb-feld-text" type="text" maxLength={120} name={`teil-titel-${i + 1}-${k + 1}`} value={t.titel || ""} onChange={(e) => teilFeld(i, k, "titel", e.target.value)} />
                      </label>
                      <label className="tb-feld">
                        <span className="tb-feld-label">{tt("Frist (Werktage)")}</span>
                        <input className="tb-feld-text" type="number" min={0} max={FRIST_WERKTAGE_MAX} name={`teil-frist-${i + 1}-${k + 1}`} value={t.frist_werktage ?? ""} onChange={(e) => teilFeld(i, k, "frist_werktage", e.target.value)} />
                      </label>
                      <button type="button" className="tb-knopf" data-geste="teil-weg" onClick={() => teilWeg(i, k)}>{tt("Teil entfernen")}</button>
                    </fieldset>
                  ))}
                  <button type="button" className="tb-knopf" data-geste="teil-dazu" disabled={Array.isArray(s.teile) && s.teile.length >= TEILE_MAX}
                    title={Array.isArray(s.teile) && s.teile.length >= TEILE_MAX ? `${tt("Maximal")} ${TEILE_MAX} ${tt("Teile")}` : ""}
                    onClick={() => teilDazu(i)}>{Array.isArray(s.teile) && s.teile.length ? tt("Teil hinzufügen") : tt("In parallele Teile aufteilen")}</button>
                </div>
              ) : null}
              {s.aufgabe_id ? (   // G4 (M3 t25p) : une ancre se retire ici (Aufgabe archivée : sinon le modèle ne s'enregistre plus)
                <p className="tb-hinweis">{tt("Mit einer Aufgabe verknüpft.")}{" "}
                  <button type="button" className="tb-knopf" data-geste="anker-loesen"
                    onClick={() => setForm((f) => ({ ...f, schritte: f.schritte.map((x, j) => (j === i ? ankerLoesen(x) : x)) }))}>{tt("Verknüpfung lösen")}</button>
                </p>
              ) : null}
              {form.schritte.length > 1 ? (
                <button type="button" className="tb-knopf" onClick={() => setForm((f) => ({ ...f, schritte: f.schritte.filter((_, j) => j !== i) }))}>{tt("Schritt entfernen")}</button>
              ) : null}
            </fieldset>
          ))}
          <div className="tb-ablauf-aktion">
            <button type="button" className="tb-knopf" disabled={form.schritte.length >= ABLAUF_MAX_SCHRITTE}
              title={form.schritte.length >= ABLAUF_MAX_SCHRITTE ? tt("Höchstens 8 Schritte") : undefined} data-geste="schritt-dazu"
              onClick={() => setForm((f) => ({ ...f, schritte: [...f.schritte, leerSchritt()] }))}>{tt("Schritt hinzufügen")}</button>
            <button type="button" className="tb-knopf tb-knopf-prim" disabled={laeuft} data-geste="speichern" onClick={speichern}>{tt("Speichern")}</button>
            <button type="button" className="tb-knopf" onClick={() => setForm(null)}>{tt("Abbrechen")}</button>
          </div>
        </section>
      ) : null}

      <section className="tb-ablauf" aria-label={tt("Laufende Abläufe")}>
        <div className="tb-ablauf-kopf"><h3>{tt("Laufende Abläufe")}</h3></div>
        {listeFehler ? (
          <div className="tb-ablauf-aktion" data-anker="tagesbericht.ablauf.liste-fehler">
            {listeSchonGesagt ? null : <p className="tb-fehler" role="alert">{tt(GELESEN_NICHT)}</p>}
            <button type="button" className="tb-knopf" disabled={laeuft} data-geste="erneut-laden-liste" onClick={erneut}>{tt("Erneut laden")}</button>
          </div>
        ) : !laufend.length ? <p className="tb-hinweis" role={listeDa ? undefined : "status"}>{tt(listeDa ? "Kein Ablauf läuft." : "Wird geladen …")}</p> : null}
        <ul className="tb-ablauf-schritte">
          {laufend.map(({ kette, lage }) => {
            const modell = (kette.kontext && kette.kontext.folge && kette.kontext.folge.modell) || {};
            const nachziehen = lage.some((z) => z.nachziehen);
            // E1 (28.11) : toutes les tâches faites = la chaîne est CLOSE — dite « abgeschlossen », plus rien à interrompre
            const fertig = !kette.abgebrochen && lage.length > 0 && lage.every((z) => z.stand === "erledigt");
            return (
              <li key={kette.id} className="tb-ablauf-schritt" data-kette={kette.id}>
                <strong className="tb-ablauf-titel">{modell.name} · {(kette.kontext && kette.kontext.anlass) || ""}{kette.abgebrochen ? ` · ${tt("abgebrochen")}` : ""}{fertig ? ` · ${tt("abgeschlossen")}` : ""}</strong>
                <ol className="tb-ablauf-schritte">
                  {lage.map((z) => (
                    <li key={z.nr} className={`tb-ablauf-schritt tb-ablauf-schritt--${z.stand}`} data-nr={z.nr} data-stand={z.stand}>
                      <span className="tb-ablauf-name">{z.nr}. {z.funktion_name}</span>
                      <span className="tb-ablauf-titel">{z.titel}</span>
                      <span className="tb-ablauf-stand">{tt(STAND_TEXT[z.stand] || z.stand)}</span>
                      {z.stand === "wartet" && !kette.abgebrochen ? (
                        <button type="button" className="tb-knopf" disabled={laeuft} data-geste="leitung-weitergeben"
                          onClick={() => nach(() => gesten.leitungWeitergeben({ ketteId: kette.id, nr: z.nr, ich }), tt("Weitergegeben."))}>
                          {tt("An")} {z.funktion_name} {tt("weitergeben")}
                        </button>
                      ) : null}
                    </li>
                  ))}
                </ol>
                {!kette.abgebrochen && (nachziehen || !fertig) ? (
                  <div className="tb-ablauf-aktion">
                    {nachziehen ? (
                      <button type="button" className="tb-knopf" disabled={laeuft} data-geste="nachziehen"
                        onClick={() => nach(() => gesten.nachziehen({ ketteId: kette.id }), tt("Weitergaben eingetragen."))}>{tt("Weitergaben eintragen")}</button>
                    ) : null}
                    {fertig ? null : <>
                    <label className="tb-feld">
                      <span className="tb-feld-label">{tt("Grund")}</span>
                      <input className="tb-feld-text" type="text" value={grund[kette.id] || ""} onChange={(e) => setGrund((g) => ({ ...g, [kette.id]: e.target.value }))} />
                    </label>
                    <button type="button" className="tb-knopf" disabled={laeuft || !String(grund[kette.id] || "").trim()} data-geste="abbrechen"
                      onClick={() => nach(() => gesten.abbrechen({ ketteId: kette.id, grund: grund[kette.id], ich }), tt("Ablauf abgebrochen."))}>{tt("Ablauf abbrechen")}</button>
                    </>}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      </section>
  </>);
  const wasWaereHier = netzAn && leitung === true && wasWaereAn() && wasWaereDarf(ich && ich.drole);   // W-2 R1 : clé ET rôle Leitung (le même juge que la vue Team)
  if (!cockpitAn) return <div className="tb-stamm" data-anker="tagesbericht.ablauf">{inhalt}</div>;
  // M9 (02.12) netz-cockpit-1202 : le Cockpit, puis l'écran d'aujourd'hui (intact) sous « Expertenansicht », replié par défaut
  return (
    <div className="tb-stamm" data-anker="tagesbericht.ablauf">
      <NetzCockpit modelle={modelle || []} funktionen={funktionen} laufend={laufend} laufendLaedt={!listeDa} laufendFehler={listeFehler || (!!lesefehler && !lesefehlerDemo)}
        ich={ich} gesten={gesten} onNeuLaden={laden} onZahlen={onLage ? setNetzZahlen : undefined} expertenFalte={!!onLage} onExperten={expertenZeigen} onHinweisWeg={hinweisWeg} expertenOffen={experten.offen}
        an={{ netz: netzAn, leitung: netzAn && netzLeitungAn(), steuerung: netzAn && netzSteuerungAn(), echt: netzAn && netzEchtAnzeigeAn(), fortsetzen: netzAn && netzEchtFortsetzenAn(), einstufung: netzAn && netzSchutzListeAn(), ...(netzAn && netzVorschlaegeFolgenAn() ? { automatik: true } : {}), ...(wasWaereHier ? { wasWaere: true } : {}), ...(netzAn && messungAn() ? { messung: true } : {}) }}
        {...(wasWaereHier ? { zuordnungen } : {})}
        start={start && start.cockpit ? start.cockpit : null} jetzt={jetzt} {...(cockpitRepos ? { netzRepo: cockpitRepos.netz, leitungRepo: cockpitRepos.leitung, steuerungRepo: cockpitRepos.steuerung } : {})} />
      {experten.offen ? (
        <section className="tb-stamm" aria-label={tt("Expertenansicht")} data-anker="tagesbericht.netz.cockpit.experten">
          <div className="tb-ablauf-kopf"><h3>{tt("Expertenansicht")}</h3></div>{/* M9 (02.12) netz-cockpit-1202 r2 (P3) : UN seul « Expertenansicht schließen », celui du Cockpit (hier : un second ici) */}
          {inhalt}
        </section>
      ) : null}
    </div>
  );
}

/** M3-P2 lot 2 : une partie vide (la frist de l'étape). */
function leerTeil(s) {
  return { profil: "", titel: "", frist_werktage: (s && s.frist_werktage) ?? 1 };
}

/** M3-P2 lot 2 : l'étape avec ses nouvelles parties. Moins de deux parties : l'étape redevient simple (la partie qui reste
 *  rend son profil à l'étape) ; avec des parties : plus de profil à l'étape (le serveur refuse les deux). */
function teileSetzen(s, teile) {
  const neu = { ...s };
  if (teile.length >= 2) { neu.teile = teile; delete neu.profil; return neu; }
  delete neu.teile;
  if (teile.length === 1 && teile[0].profil) neu.profil = teile[0].profil;
  return neu;
}
