// ============================================================
//  Z1 · F5b M11 (13.12.2026) — LE GROUPE « APP » à l'écran : plan, antr, finanzen, bilanz, cockpit (hôtes dans
//  src/legacy/App.jsx, couche F5B). Clé zwilling:modul_verhalten_1213 ; AUS : chaque panneau rend null AVANT toute
//  lecture (le composant intérieur, qui lit ou calcule, n'est jamais monté).
//  Règles : appZwilling.js (plan, antr, bilanz), geldZwilling.js (finanzen), leitungZwilling.js (cockpit).
//  Lectures : SEULEMENT les hooks existants des modules (même clé de cache que leurs écrans) ; aucune écriture.
// ============================================================
import { useMemo, useSyncExternalStore } from "react";
import { faul } from "../../../components/FaulerBildschirm.jsx";
import { useQuery } from "@tanstack/react-query";
import { dayDate, isoDay, heuteIso } from "../../../lib/dates.js";
import { weekIndexForDate } from "../../../lib/woche.js";
import { bedarfsprognose } from "../../../lib/bedarfsprognose.js";
import { useNachDemZeichnen, NOCH_IN_RECHNUNG } from "../../../lib/nachDemZeichnen.js";
import { entscheidungen as entscheidungenAlle } from "../../../lib/entscheidungen.js";
import { bilanzZeitraeume, bilanzDerWoche, wocheVon } from "../../../lib/smart/bilanzWoche.js";
import { bilanzBezuege, verlaufFuerBilanz } from "../../../lib/verlaufMarke.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { rechtOderStandard } from "../../../lib/rechteSpeicher.js";
import { BILANZ_PROFILE } from "../../smart/bilanzRepository.js";
import { useBilanzWochen } from "../../smart/hooks.js";
import { useSonstigeAntraege } from "../../antraege/hooks.js";
import { antraegeFuer } from "../../antraege/logic.js";
import { maPlanbar, funktionenWirksam } from "../../verwaltung/logic.js";
import { abdeckung4Wochen, kwVon } from "../etape6/vorausblick.js"; import { hfAbdeckungAn } from "../../../lib/hotfixAbdeckung1214.js"; import { medizinAbonnieren, medizinStand } from "../../verwaltung/medizinUrteil.js"; const keinAbo = () => () => {}; const nullTakt = () => 0;
import { wochenMessen } from "../stundenKette.js"; import { uhrzeitLesenAn } from "../../../lib/hotfixUhrzeitLesen1215.js"; import UhrzeitOffen from "./UhrzeitOffen1215.jsx";
import { modulVerhaltenAn } from "./schalter.js";
import { mitMangel } from "./mangelSicht1226.js"; import { werDaAbo, werDaNr } from "../../../lib/verfuegbarkeit/wirksam1226.js";
import { abdeckungBefund, antrBefund, verhindertBefund, ausfallZellen, ausfallBefund } from "./appZwilling.js";
import { abwesenheitAm } from "../../einsatzsteuerung/logic.js";
import ErsatzNachWirkung from "./ErsatzNachWirkung.jsx";
import { KettenZwillingPanel } from "./LeitungZwilling.jsx";
import ZwillingBefund from "./ZwillingBefund.jsx";
import { sGet } from "../../../lib/storage.js";
import { bestaetigungRepository } from "../../bestaetigung/repository.js";
import { wochenStatus } from "../../bestaetigung/logic.js";
import { useMinutenTakt } from "../../bestaetigung/hooks.js";
import { fristenStand } from "../leitstand/fristenWirken.js";
import { naechsteWoche } from "./planZwilling.js"; import { planAblaufBefund, planAuffaelligBefund } from "./planZwillingStd.js"; import { wochenplanKartenAn } from "../../../lib/hotfixWochenplanKarten1215.js"; import KartenGruppe from "./WochenplanKarten1215.jsx"; import { einsatzRuhigAn, abdeckungRuhig, ablaufRuhig } from "../../../lib/hotfixEinsatzRuhig1215.js"; import { chiffresEinsatzAn, abdeckungChiffres, ablaufChiffres } from "../../../lib/hotfixChiffresEinsatz1215.js"; const abdeckungKurz = (d) => abdeckungChiffres(abdeckungRuhig(abdeckungBefund(d), d), d); const ablaufKurz = (d) => ablaufChiffres(ablaufRuhig(planAblaufBefund(d))); const abdeckungVoll = (d) => abdeckungChiffres(abdeckungBefund(d), d); const ablaufVoll = (d) => ablaufChiffres(planAblaufBefund(d)); import { gewohnheitRuhigAn, gewohnheitRuhig } from "../../../lib/hotfixGewohnheitRuhig1215.js"; import { gewohnheitChiffres } from "./gewohnheitChiffres1215.js"; const gewohnheitKurz = (d) => gewohnheitChiffres(gewohnheitRuhig(planAuffaelligBefund(d)), d, { ruhig: true }); const gewohnheitVoll = (d) => gewohnheitChiffres(planAuffaelligBefund(d), d);   // hotfix:einsatz_ruhig_1215 : les deux cartes au-dessus du Wochenplan en une ligne (AUS : les règles d'aujourd'hui)   // hotfix:chiffres_einsatz_1215 : les chiffres des deux cartes accordés (AUS : les fonctions d'aujourd'hui)

const ein = (an) => (an === undefined ? modulVerhaltenAn() : !!an);
const montagIso = (w) => { const d = w ? dayDate(w.monday, 0) : null; return d ? isoDay(d) : ""; };
/** L'année ISO d'un lundi : celle de son jeudi. */
const isoJahrVon = (montag) => { const m = Date.parse(`${montag}T12:00:00Z`); return Number.isFinite(m) ? new Date(m + 3 * 86400000).getUTCFullYear() : null; };
const FinanzenWirtschaft = faul(() => import("./FinanzenWirtschaft.jsx"), { still: true });   // la Statistik reste paresseuse (faul : filet du chunk, sans gabarit)

// ------------------------------------------------------------------------------------------------
//  plan — « Abdeckung der nächsten Wochen »
// ------------------------------------------------------------------------------------------------
const mitM = (f) => (d) => mitMangel(f(d), d), KURZ_M = mitM((d) => abdeckungKurz(d)), VOLL_M = mitM((d) => abdeckungVoll(d)), BEFUND_M = mitM(abdeckungBefund);   // plan:verfuegbarkeit_woche_1226 : le manque vrai par-dessus
function PlanInnen({ weeks, sd, verf, antraege, qualis, vw, waehlen, abdeckung }) { const hfAb = hfAbdeckungAn(); const medTakt = useSyncExternalStore(hfAb ? medizinAbonnieren : keinAbo, hfAb ? medizinStand : nullTakt, hfAb ? medizinStand : nullTakt); const vwOk = !hfAb || !(vw && (vw.laedt || vw.lesefehler));   // hotfix:abdeckung_1214 : la réponse du serveur médical refait la prévision ; un dossier non lu n'est pas « lu et vide »
  const daTakt = useSyncExternalStore(werDaAbo, werDaNr, werDaNr);   // « Wer ist da? » : une ligne change, la carte recompte
  const quelle = useMemo(() => (void medTakt, void daTakt, abdeckung !== undefined ? null : () => abdeckung4Wochen(bedarfsprognose({
    weeks: Array.isArray(weeks) ? weeks : null, sd: sd || null, verf: verf || null, antraege: Array.isArray(antraege) ? antraege : null,
    schulungen: vwOk && vw && Array.isArray(vw.schulungen) ? vw.schulungen : null, maDokumente: vwOk && vw && Array.isArray(vw.maDokumente) ? vw.maDokumente : null,
    dokumentTypen: vwOk && vw && Array.isArray(vw.dokumentTypen) ? vw.dokumentTypen : null, qualis: Array.isArray(qualis) ? qualis : null, projekte: null, jetzt: new Date(), maFunktionen: (vw && vw.maFunktionen) || null,
  }))), [abdeckung, weeks, sd, verf, antraege, qualis, vw, medTakt, daTakt, vwOk]);
  const spaeter = useNachDemZeichnen(quelle);   // après le premier dessin du Wochenplan (R3.4 : la prévision ne retarde pas la grille)
  const wert = abdeckung !== undefined ? abdeckung : spaeter;
  const daten = useMemo(() => ({
    abdeckung: wert === NOCH_IN_RECHNUNG ? null : wert,
    oeffnen: typeof waehlen === "function" ? (w) => { const i = (weeks || []).findIndex((x) => { const m = montagIso(x); return kwVon(m) === w.kw && (!w.isoJahr || isoJahrVon(m) === Number(w.isoJahr)); }); if (i >= 0) waehlen(i); } : null,
  }), [wert, waehlen, weeks]);
  return <ZwillingBefund an rechne={einsatzRuhigAn() ? KURZ_M : chiffresEinsatzAn() ? VOLL_M : BEFUND_M} daten={daten} bereit={wert !== NOCH_IN_RECHNUNG} ueber="Zwilling · Abdeckung der nächsten Wochen" anker="zwilling.plan-abdeckung" />;
}
// ------------------------------------------------------------------------------------------------
//  plan et cockpit — « Ersatz nach Wirkung gereiht » : le panneau du serveur (HF3, ErsatzNachWirkung.jsx, identique)
//  pour chaque Ausfall à venir de la semaine (au plus trois) ; rien n'est recalculé ici.
// ------------------------------------------------------------------------------------------------
function AusfallErsatz({ week, antraege, heute, start }) {
  const zellen = useMemo(() => ausfallZellen(week, (ma, iso) => abwesenheitAm({ antraege: Array.isArray(antraege) ? antraege : [] }, ma, iso), { ab: heute || heuteIso() }), [week, antraege, heute]);
  const daten = useMemo(() => ({ zellen }), [zellen]);
  if (!zellen.length) return null;
  return (
    <>
      <ZwillingBefund an rechne={ausfallBefund} daten={daten} ueber="Zwilling · Ausfälle" anker="zwilling.ausfall-ersatz" />
      {zellen.map((z) => <ErsatzNachWirkung key={`${z.zelle.block}:${z.zelle.tagnr}:${z.zelle.pi}`} an zelle={z.zelle} {...(start ? { start: start(z) } : {})} />)}
    </>
  );
}
/** `start(z)` : bancs et scènes (la réponse du serveur déjà lue). */
export function ErsatzImPlan({ an = undefined, ...p }) {
  if (!ein(an)) return null;
  return <AusfallErsatz {...p} />;
}

// ------------------------------------------------------------------------------------------------
//  plan — « Ablauf prüfen » (③) : la semaine prochaine contre son modèle (planAblaufBefund, planZwilling.js).
//  Lectures : les Bestätigungen de la semaine prochaine sous la MÊME clé que l'écran (["bestaetigung", tag],
//  bestaetigungRepository.list) et l'heure d'envoi du plan (state:wa, lue telle quelle comme planTor.js). Rien écrit.
// ------------------------------------------------------------------------------------------------
function PlanAblaufInnen({ weeks, waehlen, heute, jetzt, waState, statusMap, fristen }) {
  const tagHeute = heute || heuteIso();
  const naechste = useMemo(() => naechsteWoche(weeks, tagHeute), [weeks, tagHeute]);
  const minute = useMinutenTakt();
  const bq = useQuery({ queryKey: ["bestaetigung", (naechste && naechste.tag) || "?"], queryFn: () => bestaetigungRepository.list(naechste.tag), enabled: statusMap === undefined && !!naechste });
  const wq = useQuery({ queryKey: ["bestaetigung", "zwilling-verhalten", "wa"], queryFn: () => sGet("state:wa", {}), enabled: waState === undefined && !!naechste, staleTime: 60000 });
  const sm = useMemo(() => {
    if (statusMap !== undefined) return statusMap;
    if (!naechste || !bq.isSuccess) return null;
    try { const d = bq.data || {}; return wochenStatus(naechste, d.conf || {}, d.conf2 || {}); } catch { return null; }
  }, [statusMap, naechste, bq.isSuccess, bq.data]);
  const wa = useMemo(() => (waState !== undefined ? waState : wq.isSuccess ? (wq.data || {}) : null), [waState, wq.isSuccess, wq.data]);
  const daten = useMemo(() => ({
    weeks: Array.isArray(weeks) ? weeks : null, heute: tagHeute, jetzt: jetzt !== undefined ? jetzt : null, takt: minute, statusMap: sm, waState: wa,
    fristen: fristen !== undefined ? fristen : fristenStand(),
    oeffnen: typeof waehlen === "function" ? (w) => { const i = (weeks || []).indexOf(w); if (i >= 0) waehlen(i); } : null,
  }), [weeks, tagHeute, jetzt, sm, wa, fristen, waehlen, minute]);   // `takt` (minute) : « verspätet » suit l'heure (jetzt null → l'instant du calcul)
  const bereit = !naechste || ((statusMap !== undefined || !bq.isLoading) && (waState !== undefined || !wq.isLoading));
  return <ZwillingBefund an rechne={einsatzRuhigAn() ? ablaufKurz : chiffresEinsatzAn() ? ablaufVoll : planAblaufBefund} daten={daten} bereit={bereit} ueber="Zwilling · Ablauf der nächsten Woche" anker="zwilling.plan-ablauf" />;
}
// ------------------------------------------------------------------------------------------------
//  plan — « Auffälliges erkennen » (⑤) : la semaine affichée contre l'habitude des 8 semaines déjà chargées
//  (planAuffaelligBefund, planZwilling.js). Aucune lecture : le plan que l'écran a déjà.
// ------------------------------------------------------------------------------------------------
function PlanAuffaelligInnen({ weeks, week }) {
  const daten = useMemo(() => ({ weeks: Array.isArray(weeks) ? weeks : null, week }), [weeks, week]);
  if (!week) return null;
  return <ZwillingBefund an rechne={gewohnheitRuhigAn() ? gewohnheitKurz : chiffresEinsatzAn() ? gewohnheitVoll : planAuffaelligBefund} daten={daten} ueber="Zwilling · Gewohnheit der Woche" anker="zwilling.plan-auffaellig" />;
}

/** `abdeckung` : bancs et scènes (sinon calculée après le premier dessin). `waehlen(i)` : la semaine du plan (setWi).
 *  `heute`, `jetzt`, `waState`, `statusMap`, `fristen` : bancs et scènes du Ablauf (sinon lus). */
export function PlanZwilling({ an = undefined, week = null, ersatzStart = undefined, heute = undefined, jetzt = undefined, waState = undefined, statusMap = undefined, fristen = undefined, ...p }) {
  if (!ein(an)) return null;
  if (wochenplanKartenAn()) return <><KartenGruppe><PlanInnen {...p} />{uhrzeitLesenAn() && <UhrzeitOffen weeks={p.weeks} waehlen={p.waehlen} heute={heute} />}<PlanAblaufInnen weeks={p.weeks} waehlen={p.waehlen} heute={heute} jetzt={jetzt} waState={waState} statusMap={statusMap} fristen={fristen} /><PlanAuffaelligInnen weeks={p.weeks} week={week} /></KartenGruppe><AusfallErsatz week={week} antraege={p.antraege} start={ersatzStart} heute={heute} /></>; return <><PlanInnen {...p} /><AusfallErsatz week={week} antraege={p.antraege} start={ersatzStart} heute={heute} />{uhrzeitLesenAn() ? <UhrzeitOffen weeks={p.weeks} waehlen={p.waehlen} heute={heute} /> : null}<PlanAblaufInnen weeks={p.weeks} waehlen={p.waehlen} heute={heute} jetzt={jetzt} waState={waState} statusMap={statusMap} fristen={fristen} /><PlanAuffaelligInnen weeks={p.weeks} week={week} /></>;   // hotfix:wochenplan_karten_1215 : AN, UNE carte calme (les Ausfälle dessous) ; AUS, la suite d aujourd hui
}

// ------------------------------------------------------------------------------------------------
//  antr — Tausch : Qualifikation, Einweisung, Wirkung ; Vorschuss : der Weg zum richtigen Profil
// ------------------------------------------------------------------------------------------------
function AntrInnen({ drole, data, vw, welt, antraege }) {
  const sa = useSonstigeAntraege();   // la MÊME lecture (même clé) que la liste de l'écran
  const liste = antraege !== undefined ? antraege : sa.antraege;
  const daten = useMemo(() => {
    const sd = (data && data.stammdaten) || null;
    const docs = vw && Array.isArray(vw.maDokumente) && Array.isArray(vw.dokumentTypen) ? vw.maDokumente : null;
    return {
      antraege: antraegeFuer(liste || [], drole), weeks: (data && data.weeks) || [], mitarbeiter: (sd && sd.mitarbeiter) || [], drole, welt: welt || null,
      funktionenVon: (m) => funktionenWirksam(m, vw ? vw.maFunktionen : null),
      pruefe: docs ? (maId, fn, iso) => maPlanbar(docs.filter((d) => d && !d.deletedAt && String(d.mitarbeiterId || "") === String(maId)), vw.dokumentTypen, [fn], new Date(`${iso}T12:00:00`), sd, { maId }) : null,
    };
  }, [liste, drole, data, vw, welt]);
  return <ZwillingBefund an rechne={antrBefund} daten={daten} bereit={antraege !== undefined || !sa.laedt} ueber="Zwilling · Vor der Entscheidung" anker="zwilling.antr" />;
}
/** `antraege` : bancs et scènes (sinon la lecture du module). */
export function AntrZwilling({ an = undefined, ...p }) {
  if (!ein(an)) return null;
  return <AntrInnen {...p} />;
}

// ------------------------------------------------------------------------------------------------
//  finanzen — « Wirtschaftlichkeit je Baustelle, gemessen und vorhergesagt » (wirtschaftBefund, geldZwilling.js)
// ------------------------------------------------------------------------------------------------
const ohneRecht = () => ({ titel: "Wirtschaftlichkeit je Baustelle steht in der Statistik", ruhig: true, ruhigText: "Wirtschaftlichkeit je Baustelle steht in der Statistik", ruhigSub: "Dieses Profil sieht keine Gewinne und Margen.", zahlen: [], zeilen: [] });
/** `recht` : le profil voit Gewinn et Marge (la même règle que l'écran, `kannStatistik`). */
export function FinanzenZwilling({ an = undefined, recht = false, ...p }) {
  if (!ein(an)) return null;
  if (!recht) return <ZwillingBefund an rechne={ohneRecht} daten={null} ueber="Zwilling · Wirtschaftlichkeit" anker="zwilling.finanzen" />;
  return <FinanzenWirtschaft {...p} />;
}

// ------------------------------------------------------------------------------------------------
//  bilanz — « Was diese Woche verhindert wurde, in Stunden. »
// ------------------------------------------------------------------------------------------------
const TAG_MS = 86400000;
function BilanzInnen({ weeks, welt, akten, jetzt }) {
  const bw = useBilanzWochen({ aktiv: true });
  const refs = bilanzBezuege(bw.wochen);
  const vq = useQuery({ queryKey: ["eventlog", "bilanz", refs.join("|")], enabled: bw.wochen != null, queryFn: () => verlaufFuerBilanz(bw.wochen, verlaufListe) });   // la clé de la Lage : même cache
  const daten = useMemo(() => {
    const t = jetzt ? new Date(jetzt) : new Date();
    const zr = bilanzZeitraeume(bw.wochen, { jetzt: t.toISOString() });
    const diese = wocheVon(t.toISOString());
    const z = Array.isArray(zr) && zr[0] && zr[0].nachher === "jetzt" && diese && zr[0].woche === diese.woche ? zr[0] : null;
    let fileJetzt = null;
    if (z && welt) { try { fileJetzt = entscheidungenAlle({ ...welt, ...(Array.isArray(akten) ? { akten } : {}) }); } catch { fileJetzt = null; } }
    const bilanz = z ? bilanzDerWoche(z, { fileJetzt, verlauf: vq.isSuccess ? (vq.data || []) : null, akten: Array.isArray(akten) ? akten : null }) : null;
    const von = z ? Date.parse(`${z.von}T12:00:00Z`) - 7 * TAG_MS : 0;
    const nah = (Array.isArray(weeks) ? weeks : []).filter((w) => { const m = Date.parse(`${montagIso(w)}T12:00:00Z`); return Number.isFinite(m) && m >= von && m <= t.getTime() + 35 * TAG_MS; });
    let einsaetze = [];
    try { einsaetze = z ? wochenMessen(nah, {}).einsaetze : []; } catch { einsaetze = []; }
    return { bilanz, einsaetze, recht: true, fotos: Array.isArray(bw.wochen) ? bw.wochen.length : null, verlaufLaedt: !!z && !vq.isSuccess && !vq.isError };
  }, [bw.wochen, vq.isSuccess, vq.data, weeks, welt, akten, jetzt]);
  return <ZwillingBefund an rechne={verhindertBefund} daten={daten} bereit={bw.wochen !== null || !!bw.fehler} ueber="Zwilling · Verhindert diese Woche" anker="zwilling.bilanz-verhindert" />;
}
/** `drole` : seuls les profils de la Bilanz (« sonder.josan_bilanz ») lisent les photos ; les autres : une ligne calme, rien lu. */
export function BilanzZwilling({ an = undefined, drole = "", ...p }) {
  if (!ein(an)) return null;
  if (!rechtOderStandard("sonder.josan_bilanz", drole, BILANZ_PROFILE)) return <ZwillingBefund an rechne={verhindertBefund} daten={{ recht: false }} ueber="Zwilling · Verhindert diese Woche" anker="zwilling.bilanz-verhindert" />;
  return <BilanzInnen {...p} />;
}

// ------------------------------------------------------------------------------------------------
//  cockpit — « Die Kette der Stunde und ihre Ausnahmen » (kettenBefund, leitungZwilling.js)
// ------------------------------------------------------------------------------------------------
function CockpitInnen({ weeks, antraege, ersatzStart, ...p }) {
  const week = useMemo(() => { const i = weekIndexForDate({ weeks: weeks || [] }, new Date()); return i >= 0 ? weeks[i] : null; }, [weeks]);
  return <><KettenZwillingPanel an week={week} {...p} /><AusfallErsatz week={week} antraege={antraege} start={ersatzStart} /></>;
}
/** La semaine d'aujourd'hui (comme le Cockpit), `lnState`, le monde de la file (`welt`) pour les conditions. */
export function CockpitKette({ an = undefined, ...p }) {
  if (!ein(an)) return null;
  return <CockpitInnen {...p} />;
}
