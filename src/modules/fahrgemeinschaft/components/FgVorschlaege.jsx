// ============================================================
//  VUE ① — VORSCHLÄGE (Konzept 07.08 §19.1).
//  Baustelle · Datum · Fahrer · Mitfahrer · Fahrzeug · Umweg · Ersparnis
//  · Status. L'analyse calcule (§6), la machine EXPLIQUE (règle 24),
//  l'HOMME valide ou refuse — motif obligatoire (§11/§13).
//  À l'ouverture, les FG confirmées du jour sont confrontées au plan
//  actuel (§14) : un conducteur tombé passe en Problem, cloches ciblées.
// ============================================================
import { folgeFuer, folgeTun } from "../../zwillingFolgen/folge.js";   // JUMEAU-2 25.12 : was die Geste auslöst, und die Lösung
import { useEffect, useMemo, useRef, useState } from "react"; import { leerSatz, zahlOderStrich, QUELLE } from "../../../lib/planUngelesen.js"; import { useAutomatikDarf } from "../../../lib/automatikTor.js"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { tt } from "../../../i18n.js"; import { Erklaerung, Kurz } from "../../gemeinsam/Platz1223.jsx";   /* ressourcen:platz_1223 */
import { fahrgemeinschaftBestaetigen, fahrgemeinschaftAblehnen } from "../../../lib/befehle.metier.js";
import { euro, gleicherName } from "../../../lib/format.js";
import { hav, geoCacheVorladen } from "../../../lib/geo.js"; import { adressenOrten, KARTE_STUMM } from "../adressenOrten1224.js";
import { fgVorschlagRepository, fahrgemeinschaftenRepository, fgProblemRepository } from "../repository.js";
import { fgAnalyse, baustellenMitBedarf, fgNichtDabei, fgPlanGeaendert, fgDurchfuehrungFehler, berlinUhr, ersparnisAnzeige } from "../logic.js"; import { berlinTag } from "../../../lib/dates.js";   // 04.11.2026 · AUD-D13-001
import { notificationsRepository } from "../../notifications/repository.js"; import RessourcenAutopilot from "../../autopilotRessourcen/RessourcenAutopilot.jsx"; import { fgAnalyseHand, fgLage, fgAdressenGeladen } from "../../autopilotRessourcen/haende.js";   /* AUTO-RES 14.12 : l'analyse du lendemain lancée seule, autopilot:res_1214 + zwilling:autopilot_1214, niveau ≥ 4 (AUS : rien de monté) */
import { fahrzeugNutzungssperre } from "../../fuhrpark/logic.js"; import { analyseMarke, analyseGiltFuer, tagDe } from "../fgTueren1111.js";   // audit 11.11.2026
// n°64 : un Treffpunkt peut être un lien de carte très long — texte d'un côté,
// lien court de l'autre, partout où il s'affiche.
import { treffpunktTeile, treffpunktLinkLabel } from "../../../lib/treffpunkt.js";
// n°124 : la boîte de la maison remplace la fenêtre système —
// invisible en WebView native, et validée d'un geste distrait.
import { frage } from "../../../lib/frage.js";
import { baustellenAdresse } from "../../../lib/baustellen-adresse.js"; import { ohneAbwesende } from "../fahrerAbwesend1223.js"; import { useQuellenGelesen } from "../../../lib/quellenGelesen1223.js";
// 04.09.2026, constructeur R6 — les retours d'une décision sont des
// ÉCRITURES : la matrice du domaine décide qui les tient, une seule fois.
import { darfSchreiben } from "../../../lib/roles.js"; import { FG_NUR_LESEN, FG_PLAN_NICHT_GELADEN, tagImPlanGeladen } from "../fgSchreibweg.js";   // 30.10.2026 · audit 07-B-03, B-11
// 04.09.2026, ronde « formatage » — LA VIRGULE ALLEMANDE DES DÉCIMALES.
// `euro()` la pose depuis toujours sur les montants ; les kilomètres et les
// litres sortaient bruts de JavaScript (« −12.35 km · 4.7 L · 7,89 € » : deux
// graphies du même nombre dans un seul jeton). L'autorité du module vit dans
// `FgStatistik.jsx` — une seule, jamais une copie par écran (format.js, n°286).
import { zahl } from "./FgStatistik.jsx";
import FgSzenarien from "./FgSzenarien.jsx"; import { FgAndereTage, FgStandZeile } from "./FgEchtPlatz1223.jsx"; import { LeerOderFehlerSchalter } from "../../gemeinsam/FehlerZustand.jsx"; import { FAHRG_VORSCHLAG_KEY } from "../repository.js"; import { useLeseFehler } from "../../../lib/leseFehlerHook.js";   // T28 (12.11) : la panne n'est pas « rien »

const STATUS_FARBE = { Vorschlag: "blue", "Bestätigt": "green", Abgelehnt: "red",
  "Änderung erforderlich": "amber", Problem: "red", Beendet: "slate" };

export default function FgVorschlaege({ datum, weeks = [], mitarbeiter = [], unterkuenfte = [],
  fuehrerscheine = {}, zuordnungen = [], fahrzeuge = [], fahrten = [],
  vorschlaege = [], fahrgemeinschaften = [], regeln = {}, baustellenAdr = {},
  tagEintraege = [], probleme = [], toast, akteur = "Einsatzleitung", drole = "einsatzleiter",
  schreibRechte = null, echt = null, onTag = null }) {
  const [zielBs, setZielBs] = useState("");
  const [bestForm, setBestForm] = useState(null); // { vorschlagId, treffpunkt, abfahrtZeit }
  const [laeuft, setLaeuft] = useState(false); const durchVerrou = useRef(new Set()); // 27.10.2026 · audit FG n°14 : un clic à la fois par FG
  // Adresse → {lat,lon}|null : rempli en tâche de fond, jamais bloquant.
  const [koords, setKoords] = useState({}); const [karteStumm, setKarteStumm] = useState(false);

  const bedarf = useMemo(() => baustellenMitBedarf({ weeks, datumIso: datum }), [weeks, datum]); const planGeladen = useMemo(() => tagImPlanGeladen(weeks, datum), [weeks, datum]);   // 07-B-11
  const gewaehlt = zielBs || (bedarf[0] && bedarf[0].baustelle) || "";

  // §14 — à l'ouverture (et au changement de jour) : les FG confirmées du
  // jour sont confrontées au plan. Best-effort, jamais bloquant.
  // [P0 revue 07.08] Les listes encore VIDES (chargement) fabriquaient de
  // faux « Fahrzeug existiert nicht mehr » : on ne contrôle qu'avec un plan
  // ET un Fuhrpark chargés. La signature du plan relance quand il change.
  const planSignatur = useMemo(() => JSON.stringify(tagEintraege), [tagEintraege]); const automatik = useAutomatikDarf(); const { plan: planGelesen } = useQuellenGelesen({ weeks, tag: datum });   // A4 23.12 : jour non lu = aucun trajet jugé · 23.12 · C4-ABNAHME-3 : réglages pas lus = rien ne s'écrit seul (lib/automatikTor.js)
  useEffect(() => {
    if (!automatik || !datum || !planGelesen || !weeks.length || !fahrzeuge.length) return;
    // R3.4 (28.10.2026) — benannte Ausnahme `fg_aktualitaet` (Koordinator) : nur mit Schreibrecht ;
    // die Porte schreibt nur bei erkannter Änderung (`geaendert`) und ist idempotent.
    if (!darfSchreiben("fahrgemeinschaft", drole, schreibRechte)) return;
    ohneAbwesende(tagEintraege, datum).then((eintraege) => fahrgemeinschaftenRepository.aktualitaetPruefen({ datum,
      eintraege, fahrzeuge, sperreFn: fahrzeugNutzungssperre,
      fuehrerscheine }, "System"))   // Z5 23.12 : un absent n'est plus « eingeplant » (AUS : la liste d'hier)
      .catch((e) => console.warn("[fahrgemeinschaft] Aktualität", e));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- relancé par jour et par changement de plan/Fuhrpark
  }, [datum, planSignatur, fahrzeuge.length, planGelesen, automatik]);

  // Géocodage de fond des adresses en jeu — le cache KV (lib/geo) absorbe.
  const eintraegeBs = useMemo(() => tagEintraege.filter((e) =>
    String(e.baustelle || "").trim().toLowerCase() === gewaehlt.trim().toLowerCase()),
  [tagEintraege, gewaehlt]);
  useEffect(() => {
    let aktiv = true;
    (async () => {
      // n°175 — ne JAMAIS géocoder le nom du chantier. Le repli `|| gewaehlt`
      // rangeait un faux point dans `koords`, et `dist` cessait alors de rendre
      // `null` : c'est la promesse même sur laquelle repose le correctif du
      // 09.08 (logic.js « UN NOM DE CHANTIER N'EST PAS UNE ADRESSE »).
      const zielAdr = baustellenAdresse(baustellenAdr, gewaehlt);
      const adressen = new Set(zielAdr ? [zielAdr] : []);
      for (const e of eintraegeBs) {
        // n°319 — balayage de famille. `e.name` sort du plan, donc d'une
        // saisie ; à l'octet près, un espace en trop faisait perdre l'adresse
        // de départ de l'homme, et le covoiturage le proposait sans point de
        // ramassage. Même question, même autorité.
        const m = mitarbeiter.find((x) => gleicherName(x.name, e.name));
        if (m && m.start) adressen.add(m.start);
      }
      for (const u of unterkuenfte) if (u.adresse) adressen.add(u.adresse);
      // 04.11.2026 · AUD-D12-007 : le cache de TOUTES les adresses en un aller-retour.
      await geoCacheVorladen([...adressen].filter((a) => a && koords[a] === undefined)).catch(() => 0);
      if (!aktiv) return;
      // 24.12.2026 — un refus de la carte (429, « CORS », délai) n'accuse aucune adresse : adressenOrten1224.js
      const stumm = await adressenOrten(adressen, {
        bekannt: (a) => koords[a] !== undefined, lebt: () => aktiv,
        fund: (a, g) => setKoords((k) => ({ ...k, [a]: g })),
      });
      if (aktiv && stumm !== null) setKarteStumm(stumm > 0);
    })();
    return () => { aktiv = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- relancé quand la sélection change ; koords s'accumule
  }, [gewaehlt, eintraegeBs, mitarbeiter, unterkuenfte]);

  // §6 — la distance : coordonnées connues → route approchée (haversine
  // ×1,3, le repli officiel de lib/geo) ; sinon null, jamais inventée.
  const dist = useMemo(() => (a, b) => {
    if (!a || !b) return null;
    if (a === b) return 0;
    const A = koords[a], B = koords[b];
    if (!A || !B) return null;
    return Math.round(hav(A, B) * 1.3 * 10) / 10;
  }, [koords]);

  // Lot G du 455 : les MEMES entrees que l'analyse, pour que les scenarios A a D
  // rejouent `fgAnalyse` sur le meme sol, sans seconde lecture du plan.
  const szenarienEingabe = () => ({ datum, baustelle: gewaehlt,
    baustellenAdr: baustellenAdresse(baustellenAdr, gewaehlt),
    eintraege: eintraegeBs, mitarbeiter, unterkuenfte, fuehrerscheine,
    zuordnungen, fahrzeuge, fahrten, dist,
    sperreFn: fahrzeugNutzungssperre, fruehereFahrgemeinschaften: fahrgemeinschaften });

  const analysieren = async () => {
    if (!gewaehlt) return;
    setLaeuft(true); let gespeichert = false;   /* AUTO-RES 14.12 : la main du pilote sait si l'analyse est enregistrée (le bouton ignore la valeur rendue) */
    try {
      const r = fgAnalyse({ datum, baustelle: gewaehlt,
        baustellenAdr: baustellenAdresse(baustellenAdr, gewaehlt),
        eintraege: eintraegeBs, mitarbeiter, unterkuenfte, fuehrerscheine,
        zuordnungen, fahrzeuge, fahrten, regeln, dist,
        sperreFn: fahrzeugNutzungssperre, fruehereFahrgemeinschaften: fahrgemeinschaften });
      // §5/§19.3 : une adresse ENREGISTRÉE mais non géocodable est aussi un
      // « Adresse prüfen » — nominatif, persistant, notifié à la Verwaltung.
      const ungeo = [];
      for (const p of [...r.vorschlaege.flatMap((v) => [v.fahrer, ...v.mitfahrer]), ...r.alleine])
        if (p && p.start && koords[p.start] === null && !ungeo.some((x) => gleicherName(x.name, p.name)))
          ungeo.push({ ...p, grund: "Adresse nicht auffindbar — Adresse prüfen" });
      r.adressePruefen = [...r.adressePruefen, ...ungeo];
      // ============================================================
      //  BUGS-947 S132-2 — UN ECHEC INVISIBLE N EST PAS UN BEST-EFFORT.
      //
      //  Les deux envois etaient lances sans attendre et leurs rejets avales
      //  (`.catch(() => {})`), puis le ✓ s affichait de toute facon. Une
      //  « Adresse prüfen » qui n atteint pas la Verwaltung n atteint
      //  personne : l homme reste sans adresse utilisable et l ecran a dit que
      //  tout allait bien. Ils restent best-effort — ils ne font pas echouer
      //  l analyse — mais on les ATTEND, et le toast dit quand ils ont manque.
      // ============================================================
      const nebenwege = await Promise.allSettled([
        ...r.adressePruefen.map((p) => fgProblemRepository.melden({ typ: "adresse_pruefen",
          text: `${p.name}: ${p.grund}` }, akteur, { still: true })),
        // Un LOT pour toutes les adresses douteuses — une seule lecture.
        ...(r.adressePruefen.length ? [notificationsRepository.sendeAlle(
          r.adressePruefen.map((p) => ({ id: `fg-adr:${p.maId || p.name}`,
            an: "dispo:verwaltung", typ: "fahrgemeinschaft_adresse_pruefen",
            prioritaet: "info", titel: tt("Adresse prüfen") + `: ${p.name}`,
            text: p.grund, ziel: { view: "stamm" } })))] : []),
      ]);
      const stumm = nebenwege.filter((x) => x.status === "rejected").length;
      await fgVorschlagRepository.speichern({ datum, baustelle: gewaehlt,
        vorschlaege: r.vorschlaege }, akteur); gespeichert = true;
      setLetzteAnalyse({ ...r, fuer: analyseMarke(datum, gewaehlt) });   // audit 11.11.2026 : le panneau « warum » appartient à CE jour et CETTE Baustelle
      toast && toast(tt("Analyse aktualisiert ✓") + ` — ${r.vorschlaege.length} ${tt("Vorschlag/Vorschläge")}`
        + (stumm ? ` · ⚠ ${stumm}× ${tt("Benachrichtigung nicht zugestellt")}` : ""),
        stumm ? "warn" : undefined);
    } catch (e) { toast && toast(e.message, "err"); }
    setLaeuft(false); return gespeichert;
  };
  const [letzteAnalyse, setLetzteAnalyse] = useState(null);

  const bestaetigen = async (v) => {
    try {
      await fahrgemeinschaftBestaetigen({ akteur, drole, vorschlag: { ...v,
        treffpunkt: bestForm.treffpunkt, abfahrtZeit: bestForm.abfahrtZeit,
        fahrzeuge,
        pruefung: { eintraege: tagEintraege, fahrzeuge,
          sperreFn: fahrzeugNutzungssperre, fuehrerscheine } } });
      setBestForm(null);
      toast && toast(tt("Fahrgemeinschaft bestätigt ✓ — alle Beteiligten sind informiert"));
    } catch (e) { toast && toast(e.message, "err"); }
  };
  const ablehnen = async (v) => {
    const folge = folgeFuer("fg_nein", { v }, tt("Ablehnen")), a = await frage({ gefahr: false, titel: tt("Grund der Ablehnung? (Pflicht — bleibt dokumentiert)"), folgen: folge,
      eingabe: { label: tt("Grund"), pflicht: true }, okLabel: tt("Ablehnen") });
    if (!a || !a.ok) return;
    const grund = a.text;
    try {
      await fahrgemeinschaftAblehnen({ vorschlag: v, grund, akteur, drole });
      toast && toast(tt("Abgelehnt — dokumentiert, neue Analyse möglich")); folgeTun(folge);
    } catch (e) { toast && toast(e.message, "err"); }
  };

  // La surcharge des Stammdaten (VT10F-G1-003) arrivait jusqu'au Bereich et
  // s'arrêtait là : sans elle, un droit ouvert ou retiré par la
  // Geschäftsführung restait sans effet sur cet onglet.
  const darfIchSchreiben = darfSchreiben("fahrgemeinschaft", drole, schreibRechte);

  // ============================================================
  //  04.09.2026, constructeur R6 — LES RETOURS D'UNE DÉCISION.
  //
  //  Audit ENTSCHEIDUNGEN-OHNE-RUECKWEG §6.1 : quatre décisions du module
  //  n'avaient AUCUN chemin de retour à l'écran, dont trois dont la porte
  //  existait déjà. Chaque bouton demande son MOTIF (frage), le repository
  //  pose la ligne de Verlauf avant → après et prévient les intéressés.
  // ============================================================
  //  04.09.2026, audit A1-36 — le patron accepte désormais de NOMMER son
  //  objet (`text`) et de dire son EFFET (`details`), sans rien changer pour
  //  ses quatre appelants d'origine : la règle du 04.09 veut l'objet nommé
  //  dans la boîte, et un titre seul ne le porte pas.
  const mitGrund = async (titel, okLabel, fn, { text = "", details = "", folgen = null } = {}) => {
    const a = await frage({ folgen, titel: tt(titel), text, details,
      eingabe: { label: tt("Grund"), pflicht: true }, okLabel: tt(okLabel) });
    if (!a || !a.ok || !String(a.text).trim()) return;
    try { await fn(a.text); folgeTun(folgen); }
    catch (e) { toast && toast(e.message, "err"); }
  };

  const tagesVorschlaege = vorschlaege.filter((v) => v.datum === datum);
  // ============================================================
  //  UI MORTE, ET UNE LIGNE QUI N'EXISTAIT PLUS.
  //
  //  `STATUS_FARBE` (l.26) réserve depuis toujours une puce ROUGE au statut
  //  « Abgelehnt » — et le filtre d'ici retirait précisément ces lignes de
  //  l'écran. Un refus posé par erreur disparaissait donc SANS retour :
  //  l'audit le classe « RÉVISABLE SANS ÉCRAN ». La ligne revient, avec sa
  //  puce, son motif de refus lisible, et le bouton qui lève le refus.
  // ============================================================
  const tagesFgs = fahrgemeinschaften.filter((f) => f.datum === datum); const vorschlagFehler = useLeseFehler(FAHRG_VORSCHLAG_KEY);   // A4 23.12 : « (0) » au-dessus de « konnte nicht geladen werden »

  return (
    <><RessourcenAutopilot bereit={!!gewaehlt && planGeladen && !laeuft && darfSchreiben("fahrgemeinschaft", drole, schreibRechte) && fgAdressenGeladen({ eintraege: eintraegeBs, mitarbeiter, koords, gleich: gleicherName })} lage={fgLage({ datum, baustelle: gewaehlt, eintraege: eintraegeBs, vorschlaege })} haende={{ fg_analyse: fgAnalyseHand({ analysieren, baustelle: gewaehlt, datum }) }} />
      <section className="sec" data-anker="fg.vorschlaege">
        <div className="sec-h"><span className="sec-n">{secIkone("🎯")}</span>
          <span className="sec-t">{tt("VORSCHLÄGE")} ({vorschlagFehler && !tagesVorschlaege.length ? tt("nicht gelesen") : zahlOderStrich(tagesVorschlaege.length, QUELLE.fahrgemeinschaft)})</span>
          <span className="grow" />
          {/* 04.09.2026, ronde RESPONSIVE (loi 5) : sous 760 px l'en-tete de
              section replie et ce champ prend sa propre ligne — sans
              etiquette, rien ne disait ce qu'il choisit. */}
          <label className="lbl">{tt("Baustelle")}
          <JosanWahl className="inp no-print" data-anker="fg.baustelle-wahl" value={gewaehlt} onChange={(e) => setZielBs(e.target.value)}>
            {!bedarf.length && <option value="">{planGeladen ? tt("— an diesem Tag niemand zu zweit —") : "— " + tt(FG_PLAN_NICHT_GELADEN) + " —"}</option>}
            {bedarf.map((b) => (
              <option key={b.baustelle} value={b.baustelle}>{b.baustelle} ({b.anzahl} 👷)</option>))}
          </JosanWahl></label>
          {/* S38 (11.09.2026) — sans Baustelle choisie il n'y a rien à
              analyser ; le sélecteur le dit à sa façon (« niemand zu
              zweit »), le bouton le dit à la sienne. */}
          {darfIchSchreiben && <button className="btn-ghost sm no-print" data-anker="fg.analyse" disabled={!gewaehlt || laeuft}
            title={!gewaehlt ? tt("Zuerst eine Baustelle wählen") : ""} onClick={analysieren}>
            {laeuft ? "…" : "🔄 " + tt("Analyse aktualisieren")}</button>}
        </div>
        <div className="sec-b">
          {!planGeladen && <div className="hint" data-testid="fg.plan-nicht-geladen">⚠ {tt(FG_PLAN_NICHT_GELADEN)}</div>}{karteStumm && <div className="hint" role="status" data-testid="fg.karte-stumm">⚠ {tt(KARTE_STUMM)}</div>}<Erklaerung><div className="hint">{tt("Die Analyse gruppiert nach Startpunkt (aktive Unterkunft vor Wohnadresse), Abfahrtszeit und RICHTUNG (Umweg-Rechnung). Sie schlägt vor und erklärt warum — bestätigt oder abgelehnt wird von Hand, mit Grund.")}</div></Erklaerung>

          {/* BUGS-947 S132-1 : FgSzenarien garde son resultat dans un
              useState et etait monte SANS clef. Les scenarios du chantier A
              restaient donc a l ecran apres un changement de chantier ou de
              jour — lus comme ceux du chantier B. La clef remonte le
              composant, donc remet son etat a zero. */}
          <Kurz was={tt("Szenarien vergleichen")} art="bereich" unten><FgSzenarien key={(gewaehlt || "") + "|" + (datum || "")}
            eingabeBauen={szenarienEingabe} regeln={regeln} gewaehlt={gewaehlt} /></Kurz>

          {tagesVorschlaege.map((v) => (
            <Kurz key={v.id} {...fgZeile(v, v.uhrzeit, v.simulation ? tt("Simulation") : "", v.simulation || v.hinweis ? "orange" : "")}><div className="uk-karte" data-anker="fg.vorschlag">
              <div className="uk-kopf">
                <b className="uk-name">🚗 {v.baustelle}</b>
                <span className={"wchip " + (v.score && v.score.summe >= 60 ? "green" : v.score && v.score.summe >= 35 ? "blue" : "amber")}
                  title={(v.score && v.score.punkte || []).map((p) => `${p.p > 0 ? "+" : ""}${p.p} ${p.grund}`).join(" · ")}>
                  {(v.score && v.score.stufe) || tt("Vorschlag")}</span>
                <span className="wchip slate">🕓 {v.uhrzeit || "—"}</span>
                {/* 02.09.2026, agents : le départ qui tombe la veille était
                    écrasé sur « 00:00 ». L'heure est maintenant vraie — elle
                    doit donc dire de quel JOUR elle est, sinon elle ment
                    autrement. Texte allemand sans tt : aucune clef existante
                    ne le porte. */}
                {v.abfahrtEmpfohlen && <span className="wchip slate" title={tt("empfohlene Abfahrt (Fahrzeit + 15 min Puffer)")}>🚪 {v.abfahrtEmpfohlen}
                  {v.abfahrtVortag ? (v.abfahrtTageVorher > 1 ? ` (−${v.abfahrtTageVorher} Tage)` : tt("(Vortag)")) : ""}</span>}
                {v.simulation && <span className="wchip amber" title={tt("enthält unbestätigte Schichten — Simulation, nicht bestätigbar (§4)")}>{tt("Simulation")}</span>}
                <span className="wchip slate">{1 + (v.mitfahrer || []).length} 👥</span>
              </div>
              {/* ============================================================
                  04.09.2026, ronde « formatage » — L'ÉCONOMIE ÉTAIT UN JETON
                  DE 34 CARACTÈRES. « −128.4 KM · 9.63 L · 24,15 € » tenait
                  dans UN `.wchip` : majuscules, gras 900, 10 px — la graphie
                  d'un statut appliquée au seul chiffre que l'Einsatzleitung
                  vient lire. Trois faits de rangs différents y étaient collés,
                  et deux d'entre eux en notation anglaise.

                  L'argent redescend sur SA ligne, à droite, en chiffres
                  tabulaires : les cartes empilées s'alignent en colonne, et
                  l'on compare une proposition à l'autre d'un coup d'œil.
                  ============================================================ */}
              <div className="uk-fakten">
                <span>👤 {tt("Fahrer")}: <b>{(v.fahrer && v.fahrer.name) || tt("ohne Fahrer")}</b>
                  {v.fahrzeugArt === "privat" ? " 🚙 " + tt("Privatauto") : v.kennzeichen ? ` 🚐 ${v.kennzeichen}` : ""}</span>
                <span>🪑 {v.plaetze} {tt("Plätze")}</span>
                {v.unterkunftName && <span>🏠 {tt("Start")}: {v.unterkunftName}</span>}
                {(v.mitfahrer || []).map((m) => (
                  <span key={m.name}>👷 {m.name}{m.umweg != null ? ` (+${zahl(m.umweg)} km)` : ""}
                    {m.startQuelle === "unterkunft" ? " 🏠" : ""}</span>))}
              </div>
              {/* ============================================================
                  05.09.2026 — DÉCISION n°12 DE PROPRIETAIRE (S47) : « Depuis le
                  départ réel du conducteur (95,6 km), détour compté ET
                  AFFICHÉ. »

                  L'écran ne montrait QUE l'économie. Le TRAJET lui-même —
                  celui qu'on annonce aux hommes et qui remonte à la
                  FgStatistik — n'était nulle part, et le détour n'existait
                  qu'en miettes, à côté de chaque nom (« +9,8 km » trois
                  fois pour UNE seule porte du Lindenweg). Un lecteur qui
                  additionne ces miettes retrouve le triple comptage que le
                  module vient précisément d'abandonner.

                  Les deux chiffres se lisent donc ENSEMBLE, sur la ligne du
                  trajet : le trajet aller-retour, puis ce que le conducteur
                  fait en plus pour ramasser les autres — une porte, un
                  détour. L'économie garde sa ligne, en dessous : elle se
                  DÉDUIT de ces deux-là, elle ne les remplace pas.
                 ============================================================ */}
              {v.kmFahrgemeinschaft != null &&
                <div className="drow">
                  <span className="w150 dchip">
                    <span className="wchip blue">{tt("Fahrstrecke")}</span></span>
                  <span className="grow">{tt("ab Fahrer-Startpunkt")}
                    {v.umwegGesamt != null
                      ? ` · ${tt("Umweg")} +${zahl(v.umwegGesamt)} km`
                      : ""}</span>
                  <span className="mono dwert">{zahl(v.kmFahrgemeinschaft)} km</span>
                </div>}
              <div className="drow">
                <span className="w150 dchip">
                  <span className={"wchip " + (v.kmErsparnis != null ? "green" : "amber")}>{tt("Ersparnis geschätzt")}</span></span>
                <span className="grow">{v.kmErsparnis != null
                  ? `${v.kmErsparnis > 0 ? "−" : ""}${zahl(v.kmErsparnis)} km · ${zahl(ersparnisAnzeige(v, regeln).liter)} L`
                  : tt("Ersparnis unbekannt — Adressen prüfen")}</span>
                {v.kmErsparnis != null && <span className="mono dwert">{euro(ersparnisAnzeige(v, regeln).betrag)}</span>}
              </div>
              {/* règle 24 : les motifs du score, lisibles. */}
              {v.score && v.score.punkte && v.score.punkte.length > 0 &&
                <div className="uk-fakten">
                  {v.score.punkte.map((p, i) => (
                    <span key={i} className="fns">{p.p > 0 ? "＋" : "−"} {tt(p.grund)}</span>))}
                </div>}
              {v.hinweis && <div className="warnrow">⚠️ {tt(v.hinweis)}</div>}<FgStandZeile echt={echt} v={v} />
              <div className="uk-akt kf-lt-akt no-print">
                {!darfIchSchreiben ? <span className="hint" data-testid="fg.nur-lesen">{tt(FG_NUR_LESEN)}</span> : bestForm && bestForm.vorschlagId === v.id
                  ? <>
                    {/* 04.09.2026, règle (3) de Proprietaire · audit des champs,
                        territoire 3 : deux largeurs en px réinventées et un
                        placeholder qui servait d'étiquette — il disparaît dès
                        qu'on tape, et le champ ne dit plus ce qu'il est. Les
                        largeurs nommées de la maison (`w-kurz` = 20 ch,
                        `w-zeit` = 8 ch) tiennent aussi sous 390 px. */}
                    <label className="lbl">{tt("Treffpunkt (statt Privatadressen)")}
                      <input className="inp w-kurz" placeholder={tt("Treffpunkt (statt Privatadressen)")}
                        value={bestForm.treffpunkt} onChange={(e) => setBestForm({ ...bestForm, treffpunkt: e.target.value })} /></label>
                    <label className="lbl">{tt("Abfahrt")}
                      <input className="inp w-zeit num" placeholder={tt("Abfahrt")}
                        value={bestForm.abfahrtZeit} onChange={(e) => setBestForm({ ...bestForm, abfahrtZeit: e.target.value })} /></label>
                    {!String(bestForm.abfahrtZeit || "").trim() && <span className="fns" data-anker="fg.abfahrt-offen">{tt("Fahrzeit nicht bekannt. Bitte die Abfahrt eintragen.")}{v.uhrzeit ? ` ${tt("Schichtbeginn")}: ${v.uhrzeit}` : ""}</span>}
                    <button className="btn-prim fp-einst-btn" data-anker="fg.bestaetigen" onClick={() => bestaetigen(v)}>✓ {tt("Bestätigen")}</button>
                    <button className="btn-ghost sm" onClick={() => setBestForm(null)}>{tt("Abbrechen")}</button>
                  </>
                  : <>
                    <button className="btn-dark" data-anker="fg.vorschlag-bestaetigen" disabled={!!v.simulation}
                      title={v.simulation ? tt("enthält unbestätigte Schichten — Simulation, nicht bestätigbar (§4)") : ""}
                      onClick={() => setBestForm({ vorschlagId: v.id,
                      treffpunkt: v.treffpunkt || v.unterkunftName || "", abfahrtZeit: v.abfahrtEmpfohlen || "" })}>
                      ✓ {tt("Bestätigen")} ({1 + (v.mitfahrer || []).length} 👥)</button>
                    <button className="btn-ghost sm" data-anker="fg.vorschlag-ablehnen" onClick={() => ablehnen(v)}>✗ {tt("Ablehnen (mit Grund)")}</button>
                  </>}
              </div>
            </div></Kurz>))}
          {/* 05.09.2026, langue de design §7 : l'etat vide a une forme. */}
          {!tagesVorschlaege.length &&
            <LeerOderFehlerSchalter quelle={FAHRG_VORSCHLAG_KEY}><div className="empty fg-empty">
              <span className="empty-ic" aria-hidden="true">🎯</span>
              {tt(leerSatz("Keine offenen Vorschläge — Analyse aktualisieren, oder alles ist schon entschieden.", QUELLE.fahrgemeinschaft))}</div></LeerOderFehlerSchalter>}<FgAndereTage echt={echt} datum={datum} onTag={onTag} />

          {/* §5 : personne n'est escamoté — la dernière analyse dit pourquoi. */}
          {analyseGiltFuer(letzteAnalyse, datum, gewaehlt) && (letzteAnalyse.adressePruefen.length > 0 || letzteAnalyse.alleine.length > 0
            || letzteAnalyse.bereitsUnterwegs.length > 0 || letzteAnalyse.ohneFahrer.length > 0) &&
            <div className="ln-panel">
              <div className="ln-panel-t">{tt("Nicht vorgeschlagen — und warum")}</div>
              {/* Quatre listes, une seule forme : motif à gauche en colonne
                  fixe, l'homme et son explication au milieu, le détour à
                  droite en chiffres tabulaires. Le nom de l'homme servait de
                  JETON D'ÉTAT sur deux d'entre elles — un nom composé étirait
                  la colonne et repoussait le motif hors du regard. */}
              {letzteAnalyse.adressePruefen.map((p, i) => (
                <div key={"a" + i} className="drow">
                  <span className="w150 dchip"><span className="wchip amber">{tt("Adresse prüfen")}</span></span>
                  <span className="grow">{p.name}<span className="fns drow-sub">{tt(p.grund)}</span></span></div>))}
              {letzteAnalyse.bereitsUnterwegs.map((p, i) => (
                <div key={"u" + i} className="drow">
                  <span className="w150 dchip"><span className="wchip slate">🚗 {tt("unterwegs")}</span></span>
                  <span className="grow">{p.name}<span className="fns drow-sub">{tt(p.grund)}</span></span></div>))}
              {letzteAnalyse.alleine.map((p, i) => (
                <div key={"s" + i} className="drow">
                  <span className="w150 dchip"><span className="wchip slate">{tt("allein")}</span></span>
                  <span className="grow">{p.name}<span className="fns drow-sub">{tt(p.grund)}</span></span>
                  {p.umweg != null && <span className="mono dwert">+{zahl(p.umweg)} km</span>}</div>))}
              {letzteAnalyse.ohneFahrer.map((g, i) => (
                <div key={"f" + i} className="drow">
                  <span className="w150 dchip"><span className="wchip red">{tt("ohne Fahrer")}</span></span>
                  <span className="grow">{g.mitglieder.map((m) => m.name).join(", ")}
                    <span className="fns drow-sub">{tt(g.grund)}</span></span></div>))}
            </div>}
        </div>
      </section>

      {/* ---------- Les FG TRAITÉES du jour : le cycle §11 visible ---------- */}
      {tagesFgs.length > 0 &&
        <section className="sec" data-anker="fg.entschieden">
          <div className="sec-h"><span className="sec-n">{secIkone("✓")}</span>
            <span className="sec-t">{tt("ENTSCHIEDEN AN DIESEM TAG")} ({tagesFgs.length})</span></div>
          <div className="sec-b">
            {tagesFgs.map((f) => {
              // n°477 (constat VT2609 n°80) : la carte écrivait « 2 👥 » sans
              // dire que le plan en attend trois. Elle nomme donc les hommes
              // planifiés sur ce chantier que personne n'emmène — une LECTURE,
              // qui ne décide rien (voir `fgNichtDabei`, et pourquoi ce fait
              // n'est pas un motif de `fgAktualitaet`).
              const nichtDabei = ["Bestätigt", "Problem"].includes(f.status)
                ? fgNichtDabei(f, { eintraege: tagEintraege, fahrgemeinschaften }) : [];
              const anBord = 1 + (f.mitfahrer || []).length; const planNeu = weeks.length && planGelesen ? fgPlanGeaendert(f, { eintraege: tagEintraege }) : []; // EXT-02 (PR #11) : lecture seule, plan chargé seulement
              return (
              <Kurz key={f.id} {...fgZeile(f, f.abfahrtZeit || f.uhrzeit, f.status === "Problem" || f.status === "Änderung erforderlich" ? tt(f.status) : nichtDabei.length ? `${nichtDabei.length} ${tt("nicht dabei")}` : planNeu.length ? tt("Plan geändert") : f.durchgefuehrt ? tt("durchgeführt") : tt(f.status), f.status === "Problem" ? "rot" : nichtDabei.length || planNeu.length || f.status === "Änderung erforderlich" ? "orange" : "")}><div className="uk-karte">
                <div className="uk-kopf">
                  <b className="uk-name">🚗 {f.baustelle}</b>
                  <span className={"wchip " + (STATUS_FARBE[f.status] || "slate")}>{tt(f.status)}</span>
                  <span className="wchip slate">🕓 {f.abfahrtZeit || f.abfahrtEmpfohlen || tt("Abfahrt offen")}</span>
                  <span className="wchip slate" data-anker="fg.entschieden.besetzung">
                    {nichtDabei.length ? `${anBord}/${anBord + nichtDabei.length}` : anBord} 👥</span>
                  {!!nichtDabei.length &&
                    <span className="wchip amber" data-anker="fg.entschieden.nicht-dabei"
                      title={tt("Eingeplant, aber in keiner Fahrgemeinschaft")}>
                      ⚠ {tt("nicht dabei")}: {nichtDabei.join(", ")}</span>}
                  {f.durchgefuehrt && <span className="wchip green">✓ {tt("durchgeführt — Ersparnis real")}</span>}
                </div>
                {!!planNeu.length && <div className="warnrow">⚠ {tt("Plan geändert, Fahrt wird geprüft")}: {planNeu.map((p) => p.text).join(" · ")}</div>}{/* R6 : le refus a un MOTIF — il se lit avant de se lever. */}
                {f.status === "Problem" && probleme.filter((p) => p && p.status === "offen" && p.fgId === f.id && p.text).map((p) => <div key={p.id} className="warnrow" data-anker="fg.entschieden.problem">⚠ {tt("Problem")}: {tt(p.text)}</div>)}
                {f.status === "Abgelehnt" && f.ablehnGrund &&
                  <div className="warnrow">✗ {tt("Grund der Ablehnung")}: {f.ablehnGrund}</div>}
                {f.status === "Änderung erforderlich" && f.bestaetigungAufgehobenGrund &&
                  <div className="warnrow">↩ {tt("Bestätigung zurückgenommen")}: {f.bestaetigungAufgehobenGrund}</div>}
                <div className="uk-fakten">
                  <span>👤 {tt("Fahrer")}: <b>{(f.fahrer && f.fahrer.name) || tt("ohne Fahrer")}</b>{f.kennzeichen ? ` · 🚐 ${f.kennzeichen}` : ""}</span>
                  {f.treffpunkt && (() => { const t = treffpunktTeile(f.treffpunkt); return (
                    <span className="tp-zeile">📍 {tt("Treffpunkt")}: {t.text}
                      {t.url && <a className="tp-link" href={t.url} target="_blank" rel="noreferrer">🗺 {tt(treffpunktLinkLabel(t.host))}</a>}
                    </span>); })()}
                  {(f.mitfahrer || []).map((m) => (
                    <span key={m.maId || m.name}>👷 {m.name}</span>))}
                </div>
                {/* L'économie d'une FG décidée se lit à la MÊME place que celle
                    d'une proposition, une section plus haut — même colonne,
                    même graphie, mêmes chiffres tabulaires. */}
                {f.kmErsparnis != null &&
                  <div className="drow">
                    <span className="w150 dchip">
                      <span className={"wchip " + (f.durchgefuehrt ? "green" : "slate")}>
                        {f.durchgefuehrt ? tt("Ersparnis real") : tt("Ersparnis geschätzt")}</span></span>
                    <span className="grow">{f.kmErsparnis > 0 ? "−" : ""}{zahl(f.kmErsparnis)} km{` · ${zahl(ersparnisAnzeige(f, regeln).liter)} L`}</span>
                    <span className="mono dwert">{euro(ersparnisAnzeige(f, regeln).betrag)}</span>
                  </div>}
                <div className="uk-akt kf-lt-akt no-print">
                  {/* ---- R6 · les quatre retours ----
                      17.09.2026, bloc BE — `data-geste` : jusqu'à neuf boutons
                      de cette rangée ne se distinguaient que par un
                      pictogramme et un mot TRADUIT, et deux d'entre eux
                      commencent par « ↩ » sur une carte durchgeführt. Une
                      mesure d'écran qui vise le libellé tombe sur le mauvais
                      retour dès que le compte rend le turc ou le polonais.
                      Le nom du geste ne se traduit pas, lui. */}
                  {darfIchSchreiben && f.status === "Bestätigt" && f.durchgefuehrt &&
                    <button className="btn-ghost sm" data-geste="durchfuehrung-zuruecknehmen"
                      title={tt("Die Fahrt hat doch nicht stattgefunden — die Ersparnis zählt nicht mehr real")}
                      onClick={() => mitGrund("Durchführung zurücknehmen — warum? (Pflicht)",
                        "Zurücknehmen",
                        async (grund) => {
                          await fahrgemeinschaftenRepository.durchgefuehrtSetzen(f.id, false, akteur);
                          await fgProblemRepository.melden({ fgId: f.id, typ: "sonstiges",
                            text: tt("Durchführung zurückgenommen") + `: ${grund}` }, akteur, { still: true });
                          toast && toast(tt("Durchführung zurückgenommen — die Ersparnis zählt nicht mehr real"));
                        })}>↩ {tt("Durchführung zurücknehmen")}</button>}
                  {darfIchSchreiben && f.status === "Bestätigt" &&
                    <button className="btn-ghost sm" data-geste="bestaetigung-zuruecknehmen"
                      title={tt("Die Bestätigung war ein Irrtum — Fahrer und Mitfahrer werden wieder frei")}
                      onClick={() => mitGrund("Bestätigung zurücknehmen — warum? (Pflicht)",
                        "Bestätigung zurücknehmen",
                        async (grund) => {
                          await fahrgemeinschaftenRepository.bestaetigungAufheben(f.id, grund, akteur);
                          toast && toast(tt("Bestätigung zurückgenommen — alle Beteiligten sind informiert"));
                        }, { folgen: folgeFuer("fg_aufloesen", { f }, "Zurücknehmen") })}>↩ {tt("Bestätigung zurücknehmen")}</button>}
                  {darfIchSchreiben && f.status === "Abgelehnt" &&
                    <button className="btn-ghost sm" data-geste="ablehnung-aufheben" disabled={!!f.simulation /* rev 11.11 · F4 : la porte refuse une Simulation, le bouton ne la propose pas */}
                      title={f.simulation ? tt("Simulation (unbestätigte Schichten) — Analyse aktualisieren und den neuen Vorschlag bestätigen") : tt("Die Ablehnung war ein Irrtum — die Fahrgemeinschaft gilt wieder")}
                      onClick={() => mitGrund("Ablehnung aufheben — warum? (Pflicht)", "Ablehnung aufheben",
                        async (grund) => {
                          await fahrgemeinschaftenRepository.ablehnungAufheben(f.id, grund, akteur);
                          toast && toast(tt("Ablehnung aufgehoben — die Fahrgemeinschaft gilt wieder"));
                        })}>↩ {tt("Ablehnung aufheben (mit Grund)")}</button>}
                  {darfIchSchreiben && (f.status === "Beendet" || f.status === "Änderung erforderlich" || f.status === "Problem" /* 27.10.2026 · audit FG n°12 : la cloche « Fahrer fehlt » demande ce geste */) &&
                    <button className="btn-ghost sm" data-geste="wieder-aktivieren"
                      title={tt("Wieder aktivieren — die Regeln 9/10 werden neu geprüft")}
                      onClick={() => mitGrund("Wieder aktivieren — warum? (Pflicht)", "Wieder aktivieren",
                        async (grund) => {
                          await fahrgemeinschaftenRepository.statusSetzen(f.id, "Bestätigt", akteur, grund);
                          toast && toast(tt("Wieder aktiv — bestätigt"));
                        })}>↺ {tt("wieder aktivieren")}</button>}
                  {/* Le CONDUCTEUR d'un équipage confirmé — sans dissoudre. */}
                  {darfIchSchreiben && (f.status === "Bestätigt" || f.status === "Änderung erforderlich" || f.status === "Problem" /* 27.10.2026 · audit FG n°12 */) &&
                    <button className="btn-ghost sm" data-geste="fahrer-wechseln"
                      title={tt("Fahrer wechseln — der Führerschein wird geprüft, alle werden informiert")}
                      onClick={async () => {
                        const n = await frage({ gefahr: false, titel: tt("Neuer Fahrer? (Name aus der Stammliste)"),
                          eingabe: { label: tt("Fahrer"), vorgabe: (f.fahrer && f.fahrer.name) || "", pflicht: true },
                          okLabel: tt("Weiter") });
                        if (!n || !n.ok || !String(n.text).trim()) return;
                        const ma = mitarbeiter.find((x) => gleicherName(x.name, n.text));
                        // BUGS-947 S132-3 : sans correspondance, `fahrerId` partait
                        // a null — et `fuehrerscheinPruefen` rend null sans
                        // `fahrerId`. Le controle du permis etait donc SAUTE et un
                        // nom inconnu enregistre comme conducteur. La regle 7 du
                        // module ne connait pas d exception : on refuse ici.
                        if (!ma) { toast && toast(tt("Kein Mitarbeiter gefunden"), "err"); return; }
                        await mitGrund("Warum wechselt der Fahrer? (Pflicht)", "Fahrer wechseln",
                          async (grund) => {
                            await fahrgemeinschaftenRepository.fahrerWechseln(f.id,
                              { fahrerId: (ma && ma.id) || null, fahrerName: n.text, fuehrerscheine },
                              grund, akteur);
                            toast && toast(tt("Fahrer gewechselt — alle Beteiligten sind informiert"));
                          }, { folgen: folgeFuer("fg_fahrer", { f, neu: { maId: ma.id, name: ma.name } }, tt("Fahrer wechseln")) });
                      }}>🔁 {tt("Fahrer wechseln")}</button>}
                  {/* ============================================================
                      17.09.2026, bloc BE — QUATRE BOUTONS D'ÉCRITURE SANS
                      GARDE, DANS UNE RANGÉE OÙ LES CINQ AUTRES EN ONT UNE.

                      L'écran `fahrgemeinschaft` est ouvert à des profils qui
                      ne sont PAS dans les écrivains du domaine (roles.js :
                      `unterkunft`, `teamleiter` voient le menu ; les écrivains
                      standard sont master, chefin, einsatzleiter, fuhrpark,
                      fahrgemeinschaft). Sans garde, un profil en lecture seule
                      déclarait une économie RÉELLE, changeait un Treffpunkt,
                      posait un Problem ou dissolvait un équipage.

                      Le document le demande mot pour mot pour deux d'entre eux
                      — fiches `fg-treffpunkt-aendern` et
                      `fg-problem-melden-vorschlaege`, « Avant : Domaine
                      fahrgemeinschaft ». `fg-durchgefuehrt` est muet sur le
                      domaine et « beenden » n'a pas de fiche : ils suivent
                      leurs sept voisins de la même rangée, faute de quoi la
                      même carte obéirait à deux règles de droit.
                     ============================================================ */}
                  {darfIchSchreiben && f.status === "Bestätigt" && !f.durchgefuehrt &&
                    <button className="btn-ghost sm" data-geste="durchgefuehrt" disabled={!!fgDurchfuehrungFehler(f, berlinTag(new Date()), berlinUhr())} title={fgDurchfuehrungFehler(f, berlinTag(new Date()), berlinUhr()) ? tt(fgDurchfuehrungFehler(f, berlinTag(new Date()), berlinUhr())) : undefined} onClick={async () => { if (durchVerrou.current.has(f.id)) return; durchVerrou.current.add(f.id);
                      try {
                        // §15 : le statut de la Schicht borne la réalité de l'économie.
                        // BUGS-947 S132-4 : le `find` prenait la PREMIERE ligne du
                        // chantier avec un statut, qui que ce soit — et
                        // `durchgefuehrtSetzen` accepte ou refuse l economie sur ce
                        // statut-la. L economie d un covoiturage se juge sur la
                        // Schicht de SON conducteur.
                        const bsGleich = (x) => String(x.baustelle || "").trim().toLowerCase()
                          === String(f.baustelle || "").trim().toLowerCase();
                        const fahrerName = (f.fahrer && f.fahrer.name) || "";
                        const e = tagEintraege.find((x) => bsGleich(x) && x.status
                            && fahrerName && gleicherName(x.name, fahrerName))
                          || tagEintraege.find((x) => bsGleich(x) && x.status && !fahrerName);
                        await fahrgemeinschaftenRepository.durchgefuehrtSetzen(f.id, true, akteur,
                          { schichtStatus: e ? e.status : null });
                        toast && toast(tt("Als durchgeführt markiert — Ersparnis zählt real"));
                      } catch (e) { toast && toast(e.message, "err"); } finally { durchVerrou.current.delete(f.id); }
                    }}>✓ {tt("durchgeführt")}</button>}
                  {darfIchSchreiben && f.status === "Bestätigt" &&
                    <button className="btn-ghost sm" data-geste="treffpunkt-aendern" data-anker="fg.treffpunkt-aendern" title={tt("Treffpunkt / Abfahrt ändern — Beteiligte werden informiert")}
                      onClick={async () => {
                        const t1 = await frage({ gefahr: false, titel: tt("Neuer Treffpunkt?"),
                          eingabe: { label: tt("Treffpunkt"), vorgabe: f.treffpunkt || "" },
                          okLabel: tt("Weiter") });
                        if (!t1 || !t1.ok) return;
                        const treff = t1.text;
                        const t2 = await frage({ gefahr: false, titel: tt("Neue Abfahrtszeit?"),
                          eingabe: { label: tt("Abfahrtszeit"), vorgabe: f.abfahrtZeit || f.abfahrtEmpfohlen || "" },
                          okLabel: tt("Ändern") });
                        if (!t2 || !t2.ok) return;
                        const zeit = t2.text;
                        try { await fahrgemeinschaftenRepository.aendern(f.id, { treffpunkt: treff, abfahrtZeit: zeit }, akteur);
                          toast && toast(tt("Geändert — Beteiligte informiert")); }
                        catch (e) { toast && toast(e.message, "err"); }
                      }}>✏ {tt("ändern")}</button>}
                  {darfIchSchreiben && f.status === "Bestätigt" &&
                    <button className="btn-ghost sm" data-geste="problem-melden" onClick={async () => {
                      const a = await frage({ gefahr: false, titel: tt("Was ist das Problem? (Pflicht)"),
                        eingabe: { label: tt("Problem"), pflicht: true }, okLabel: tt("Melden") });
                      if (!a || !a.ok || !String(a.text).trim()) return;
                      const text = a.text;
                      // BUGS-947 S132-5 : `melden` courait EN PREMIER, et il
                      // pose un cas plus des cloches aux deux profils qui en
                      // repondent. Si `statusSetzen` echouait ensuite — mois
                      // arrete, droit retire — le signalement et ses cloches
                      // existaient deja, pour une Fahrgemeinschaft restee
                      // « Bestätigt », et le toast d erreur n en disait rien.
                      // On change l etat d abord : rien n est annonce qui ne
                      // soit acquis.
                      try {
                        await fahrgemeinschaftenRepository.statusSetzen(f.id, "Problem", akteur, text);
                        await fgProblemRepository.melden({ fgId: f.id, typ: "sonstiges", text }, akteur);
                        toast && toast(tt("Problem gemeldet"));
                      } catch (e) { toast && toast(e.message, "err"); }
                    }}>⚠ {tt("Problem melden")}</button>}
                  {/* ============================================================
                      04.09.2026, règle (1) de Proprietaire · audit A1-36 — LE SEUL
                      BOUTON MUET D'UNE RANGÉE OÙ TOUS LES AUTRES DEMANDENT.

                      Ses quatre voisins de ce même fichier (l.170, `mitGrund`)
                      exigent tous un motif ; celui-ci appelait `statusSetzen`
                      EN DIRECT, avec `grund = null` écrit en toutes lettres.
                      Il dissout un équipage : le conducteur et les passagers
                      redeviennent libres, l'économie de km cesse de courir, et
                      la ligne « Beendet — bleibt dokumentiert » ne dit à
                      personne POURQUOI.

                      Pas de mot d'irréversibilité : le ↺ « wieder aktivieren »
                      (même rangée, l.344) ramène la Fahrgemeinschaft. Ce qui
                      est dû, c'est la question, le nom de l'équipage et le
                      motif — comme partout ailleurs dans ce fichier.
                     ============================================================ */}
                  {/* Le droit passe APRÈS le statut ici, à l'inverse de ses huit
                      voisins : le banc A1-36 ancre sa lecture sur la condition
                      de statut mot pour mot. */}
                  {(f.status === "Bestätigt" || f.status === "Problem") && darfIchSchreiben &&
                    <button className="btn-ghost sm" data-geste="beenden"
                      title={tt("Die Fahrgemeinschaft löst sich auf — Fahrer und Mitfahrer werden wieder frei")}
                      onClick={() => mitGrund("Fahrgemeinschaft beenden — warum? (Pflicht)", "Beenden",
                        async (grund) => {
                          await fahrgemeinschaftenRepository.statusSetzen(f.id, "Beendet", akteur, grund);
                          toast && toast(tt("Beendet — bleibt dokumentiert"));
                        },
                        { folgen: folgeFuer("fg_aufloesen", { f }, "Beenden"), text: `🚗 ${f.baustelle} · ${tagDe(f.datum)} · ${(f.fahrer && f.fahrer.name) || "—"}`
                            + ` + ${(f.mitfahrer || []).length} 👷`,
                        details: tt("Fahrer und Mitfahrer werden wieder frei, die Ersparnis dieser Fahrt läuft nicht weiter.") + "\n"
                            + tt("Rückgängig: ↺ wieder aktivieren — die Regeln 9/10 werden dann neu geprüft.") })}>
                      ⏹ {tt("beenden")}</button>}
                </div>
              </div></Kurz>);})}
          </div>
        </section>}
    </>
  );
} /* ressourcen:platz_1223 : la ligne fermée d'une Fahrgemeinschaft. */ function fgZeile(f, zeit, stand, ton) { return { was: `${zeit ? `${zeit} · ` : ""}${f.baustelle} · ${(f.fahrer && f.fahrer.name) || tt("ohne Fahrer")}`, wert: stand || `${1 + (f.mitfahrer || []).length} ${tt("Personen")}`, ton }; }
