// ============================================================
//  DiagnoseView — Cockpit « System-Health / Diagnose » (CORRECTION 3).
//  NUR Administrator (master). Cinq blocs, cartes d'état vert/orange/rouge :
//    (a) Fehler/Bugs remontés — window.onerror + Promise-Ablehnungen,
//    (b) Warnungen aller Bereiche — Belege/Dok/LN/Bestätigung/Anträge,
//    (c) Speicher/Quota — Größe, app_state-Einträge, „nahe Limit“,
//    (d) Synchro/Echtzeit — Modus (kv/tables/Demo), letzte Messung,
//    (e) Zusammenfassung des Fehler-Journals (event_log).
//  Réutilise les compteurs d'anomalies DÉJÀ calculés ailleurs (mêmes
//  sources que le coin todo / cockpit Teamleiter) — on n'en recalcule aucun.
//
//  03.09.2026 — WILFRID TRANCHE (Q3) : les DEUX boutons rouges de la carte
//  « Zurücksetzen » demandent la même chose. « Nur Protokolle leeren »
//  n'ouvrait qu'une boîte à un mot et appelait `adminProtokolleLoeschen()`
//  sans un seul argument ; il exige désormais un MOTIF (le champ du voisin,
//  même composant, chaîne déjà traduite) et transmet le nom RÉEL de la
//  personne — `adminName()`, une seule source pour les trois boutons.
//
//  03.09.2026 — Q3 BIS : les TROIS derniers gestes signés en dur passent
//  eux aussi par `adminName()`. `globalDemoAktivieren`,
//  `globalDemoDeaktivieren` et `werksReset` recevaient la chaîne
//  « Administrator » — un RÔLE, pas quelqu'un (n°159) — alors que ce sont
//  les actes les moins réversibles de l'app. `rolle` reste "master" : c'est
//  le DROIT que `nurMaster` contrôle, et il ne se confond pas avec un nom.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
// 03.09.2026, agents — l'horodatage de la trace vient désormais du formateur
// de la maison (dates.js l.141-144 : « jamais un jour/mois sans année, jamais
// l'heure du navigateur d'un Mitarbeiter en déplacement »).
import { tsLabel } from "../../../lib/format.js";
import { frage } from "../../../lib/frage.js";
import { C } from "../../../styles.js";
import { MEM, DEMO, modus, dualSchreiben, sGet } from "../../../lib/storage.js";
// 03.09.2026, agents (R26 · A7/A13) : la ligne du toast du Werksreset — logique
// pure, hors de l'écran (Wortlaut 44), bancée dans src/lib/__tests__.
import { werksresetToastZeile } from "../../../lib/resetMeldung.js";
import { useLeitstand } from "../../kraftstoff/hooks.js";
// Bloc 6 (Wortlaut 41/42) : les deux interrupteurs du master.
import { istGlobalDemo } from "../../../lib/storage.js";
import { globalDemoAktivieren, globalDemoDeaktivieren, werksReset, WERKSRESET_BACKUP_KEY } from "../../demo/global.js";
import { useVerwaltung } from "../../verwaltung/hooks.js";
import { useUnbestaetigt } from "../../bestaetigung/hooks.js";
import { belegFehlt } from "../../kraftstoff/logic.js";
import { laeuftAbListe } from "../../verwaltung/logic.js";
import { lnManagementListe, arbeitsliste } from "../../ln/management.js";
import { getFehler, clearFehler, DIAG_MAX } from "../errorLog.js";
import { backupHerunterladen, backupWiederherstellen, backupPruefen, dashboardsZuruecksetzen, dashboardResetAudit,
  letztesResetBackup, letztesResetBackupWiederherstellen, adminProtokolleLoeschen,
  // 04.09.2026 — une restauration s'annule : la photo d'avant, et le retour.
  vorWiederherstellungBackup, letzteWiederherstellungRueckgaengig } from "../../../lib/backup.js";
import { verwaisteBaustellendatenBereinigen, verwaisteBaustellenFinden } from "../../../lib/baustelleCascade.js";
import {
  STUFE, schlimmsteStufe, speicherStatistik, fmtBytes,
  anomalienKarten, anomalienGesamt, anomalienNachStufe, fehlerZusammenfassung, hatSpeicherWarnung, synchroStatus,
} from "../logic.js";
// Konzept Optimierung 08.08 §13.2 — les onze contrôles + le partage
// technique / métier.
import { diagnose, reparaturPlan } from "../../../lib/diagnose.js";
import { diagnoseDaten } from "../sammler.js";
// 04.09.2026, ronde ABC — les trois lectures qui n'avaient pas d'écran :
// Sentinelle (les constats, dont le centime de la paie), Datei-Integrität
// (l'invariant du R21) et la Warteschlange (ce qui n'est pas parti).
import SystemLupe from "./SystemLupe.jsx";

const AMPEL = {
  ok: { farbe: C.green, soft: C.greenSoft, ic: "🟢", label: "OK" },
  warn: { farbe: C.amber, soft: C.amberSoft, ic: "🟠", label: "Achtung" },
  kritisch: { farbe: C.red, soft: C.redSoft, ic: "🔴", label: "Kritisch" },
};
const ampel = (s) => AMPEL[s] || AMPEL.ok;

// 03.09.2026, agents — « DEUX AUTORITÉS POUR UN SEUL FAIT », la faute du n°319
// à l'identique. Ce fichier déclarait ici une `tsLabel` PRIVÉE qui masquait
// celle de la maison dans tout le fichier : même nom, contrat divergent, et
// surtout {day,month,hour,minute} sans `year` ni `timeZone` — les deux choses
// que la loi de dates.js l.141-144 interdit à un horodatage de trace. Mesuré
// sur les quatre surfaces qu'elle servait (Fehler-Journal, letzte Messung,
// letztes Ereignis, Protokoll der Zurücksetzungen) : un reset du 15.01.2025 et
// un du 15.01.2027 s'écrivaient tous deux « 15.01. 08:30 », et l'heure était
// celle du téléphone, où qu'il fût. La maison rend "" quand il n'y a rien ;
// l'écran, lui, veut son tiret : c'est tout ce que garde ce helper, qui ne
// porte plus le nom d'un formateur.
const tsOderStrich = (iso) => tsLabel(iso) || "—";

// Snapshot { clé: valeurSérialisée } du stockage effectif (démo → MEM, sinon localStorage).
function speicherSnapshot() {
  if (DEMO) {
    const snap = {};
    for (const k of Object.keys(MEM)) {
      try { snap[k] = JSON.stringify(MEM[k]); } catch { snap[k] = ""; }
    }
    return snap;
  }
  const snap = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      snap[k] = localStorage.getItem(k) || "";
    }
  } catch { /* localStorage indisponible */ }
  return snap;
}

// Carte d'état générique (feu tricolore).
function StatusKarte({ stufe, ic, titel, wert, hint, children }) {
  const a = ampel(stufe);
  return (
    <div className="dg-card" style={{ borderColor: a.farbe }}>
      <div className="dg-card-top" style={{ background: a.soft }}>
        <span className="dg-card-ic">{ic}</span>
        <span className="dg-card-t">{tt(titel)}</span>
        <span className="dg-ampel" style={{ color: a.farbe }}>{a.ic} {tt(a.label)}</span>
      </div>
      <div className="dg-card-b">
        {wert != null && <div className="dg-card-v" style={{ color: a.farbe }}>{wert}</div>}
        {hint && <div className="dg-card-h">{tt(hint)}</div>}
        {children}
      </div>
    </div>
  );
}

// ============================================================
//  §13.2 — LES ONZE AUTO-CONTRÔLES.
//  Deux colonnes, et c'est tout le propos : ce qui se répare seul
//  (réindexer, rejouer, migrer) et ce qui attend un responsable. Un outil
//  qui « répare » une heure de travail ou un euro tout seul n'a rien
//  réparé : il a effacé la trace d'un problème que quelqu'un devait voir.
// ============================================================
const SCHWERE_ICON = { fehler: "🔴", warnung: "🟠", hinweis: "🟢" };

function AutoPruefung({ befunde }) {
  const [detail, setDetail] = useState(null);
  if (!befunde) return null;
  const plan = reparaturPlan(befunde);
  const gA = ampel(befunde.probleme.some((b) => b.schwere === "fehler") ? "kritisch"
    : befunde.probleme.length ? "warn" : "ok");
  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">🔎</span>
        <span className="sec-t">{tt("AUTOMATISCHE PRÜFUNGEN")}</span>
        <span className="sec-act"><span className="kf-chip" style={{ background: gA.soft, color: gA.farbe }}>
          {gA.ic} {tt(befunde.text)}</span></span>
      </div>
      <div className="sec-b">
        <div className="hint">{tt("Technische Befunde lassen sich gefahrlos reparieren. Fachliche NIE automatisch — dahinter steht immer eine Entscheidung, die jemand verantworten muss.")}</div>
        <div className="kf-liste" style={{ marginTop: 10 }}>
          {befunde.befunde.map((b) => (
            <div key={b.pruefung}
              className={"kf-item " + (b.schwere === "fehler" ? "rot"
                : b.schwere === "warnung" ? "orange" : "gruen")}>
              <div className="kf-item-h">
                <b className="kf-item-t">{SCHWERE_ICON[b.schwere]} {tt(b.text)}</b>
                <span className="grow" />
                {b.reparatur !== "keine" && (
                  <span className={"kf-chip " + (b.reparatur === "technisch" ? "blau" : "orange")}>
                    {b.reparatur === "technisch" ? tt("technisch reparierbar") : tt("braucht eine Freigabe")}
                  </span>
                )}
                {b.betroffen.length > 0 && (
                  <button className="linkbtn no-print"
                    onClick={() => setDetail(detail === b.pruefung ? null : b.pruefung)}>
                    {detail === b.pruefung ? tt("weniger") : tt("Details")} ({b.betroffen.length})
                  </button>
                )}
              </div>
              {b.aktion && <div className="kf-item-z"><span>→ {tt(b.aktion)}</span></div>}
              {detail === b.pruefung && (
                <div className="kf-item-g" style={{ maxHeight: 180, overflow: "auto" }}>
                  {b.betroffen.slice(0, 50).map((x, i) => <div key={i} className="fns">{x}</div>)}
                  {b.betroffen.length > 50 && (
                    <div className="fns">… {b.betroffen.length - 50} {tt("weitere")}</div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
        {befunde.nichtGeprueft.length > 0 && (
          <div className="hint" style={{ marginTop: 8 }}>
            ⓘ {tt("Nicht geprüft (keine Daten geladen)")}: {befunde.nichtGeprueft.join(", ")}
          </div>
        )}
        <div className="kf-item-z" style={{ marginTop: 8 }}><span className="fns">{tt(plan.text)}</span></div>
      </div>
    </section>
  );
}

export default function DiagnoseView(props) {
  const [resetAudit,setResetAudit]=useState([]);
  const [resetBackup,setResetBackup]=useState(null);
  // L'etat d'AVANT la derniere restauration — tant qu'il existe, le retour est
  // offert. Sans lui, `Aus Datei wiederherstellen` etait une porte a sens unique.
  const [vorWh,setVorWh]=useState(null);
  useEffect(()=>{dashboardResetAudit().then(setResetAudit);letztesResetBackup().then(setResetBackup);
    vorWiederherstellungBackup().then(setVorWh);},[]);
  const { week, lnState, mitarbeiter, antraege, toast } = props;
  const [bump, setBump] = useState(0);

  // ---- Sources d'anomalies : mêmes hooks/logic que le coin todo (source unique) ----
  const lt = useLeitstand({ enabled: true });
  const vw = useVerwaltung();
  const ub = useUnbestaetigt(week, { waState: props.waState });

  const anomalien = useMemo(() => {
    const anfragen = lt.anfragen || [];
    const belegeFehlen = anfragen.filter((a) => a.status !== "eingereicht" && belegFehlt(a)).length;
    const dokListe = laeuftAbListe(vw.maDokumente, vw.dokumentTypen, mitarbeiter || []);
    const dokAblauf = dokListe.filter((d) => d.status !== "abgelaufen").length;
    const dokAbgelaufen = dokListe.filter((d) => d.status === "abgelaufen").length;
    const lnListe = week ? lnManagementListe(week, lnState || {}) : [];
    const lnOffen = arbeitsliste(lnListe).filter((e) => e.needsLn).length;
    const antraegeOffen = (antraege || []).filter((a) => a.status === "eingereicht").length;
    return anomalienKarten({
      belegeFehlen, dokAblauf, dokAbgelaufen, lnOffen,
      schichtUnbestaetigt: ub.badge || 0, antraegeOffen,
    });
  }, [lt.anfragen, vw.maDokumente, vw.dokumentTypen, week, lnState, mitarbeiter, ub.badge, antraege]);

  // ---- Fehler-Journal (a + e) ----
  // `bump` force la relecture du journal en mémoire lors de « neu prüfen ».
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fehler = useMemo(() => getFehler(), [bump]);
  const zus = useMemo(() => fehlerZusammenfassung(fehler), [fehler]);
  const nurFehler = fehler.filter((e) => e.typ === "fehler");

  // ---- Speicher/Quota (c) ----
  const speicher = useMemo(() => {
    const st = speicherStatistik(speicherSnapshot());
    // Une alerte mémoire seedée (Wächter/Demo) élève au minimum le niveau à warn.
    if (hatSpeicherWarnung(fehler) && st.stufe === STUFE.OK) st.stufe = STUFE.WARN;
    return st;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bump, fehler]);

  // ---- Synchro (d) ----
  const backend = (() => {
    if (DEMO) return "kv";
    try { return dualSchreiben() ? "dual" : "kv"; } // le drapeau de recette est purgé au démarrage
    catch { return "kv"; }
  })();
  const sync = synchroStatus({ mode: modus(), demo: DEMO, backend, letzteMessung: new Date().toISOString() });

  const anzahlAnomalien = anomalienGesamt(anomalien);
  // n°172 : le compte doit distinguer ce qui est CRITIQUE de ce qui est un
  // avertissement — c'est le critique qui allume le rouge de l'encadré.
  const stufen = anomalienNachStufe(anomalien);
  const warnStufe = schlimmsteStufe(anomalien.map((k) => k.stufe));

  // ---- §13.2 : les onze auto-contrôles, sur ce qui est réellement chargé.
  //      Ce qui n'est pas lisible n'est PAS transmis : la diagnose répond
  //      alors « nicht geprüft » au lieu de « en ordre ».
  const autoPruefung = useMemo(() => {
    const snap = speicherSnapshot();
    const daten = diagnoseDaten({
      schluessel: Object.keys(snap),
      istProd: !DEMO && !istGlobalDemo(),
      weeks: props.data && props.data.weeks,
      meldungen: null,      // la cloche est par profil : pas de vue globale ici
      kosten: null,
      syncFehler: fehler.filter((e) => /sync|409|conflict/i.test(e.text || "")).length
        ? fehler.filter((e) => /sync|409|conflict/i.test(e.text || ""))
          .map((e) => ({ schluessel: e.quelle || "—", grund: e.text })) : null,
    });
    return diagnose(daten);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bump, fehler, props.data]);

  // ---- Gesamt-Gesundheit (agrégat worst-wins) ----
  const gesamt = schlimmsteStufe([zus.stufe, warnStufe, speicher.stufe, sync.stufe]);
  const gA = ampel(gesamt);

  const journalLeeren = async () => {
    // 04.09.2026, audit A2-39 — CE JOURNAL EST LA SEULE MÉMOIRE DES PANNES.
    // La boîte demandait « wirklich? » sans dire combien d'entrées partaient
    // ni qu'aucune sauvegarde ne les rattrape : `clearFehler()` écrase la
    // liste locale, et rien ne la reconstitue. Elle nomme donc le compte et
    // le dit, et son bouton nomme son acte (n°145).
    if (!await frage({
      titel: tt("Fehler-Journal wirklich leeren?"),
      text: `${fehler.length} ${tt("Einträge")}`,
      details: tt("Das Journal ist die einzige Spur der letzten Fehler — es wird nicht gesichert. Dieser Schritt kann nicht rückgängig gemacht werden."),
      gefahr: true, okLabel: tt("Journal leeren"),
    })) return;
    clearFehler();
    setBump((b) => b + 1);
    toast && toast(tt("Fehler-Journal geleert"));
  };

  // ---- Bascule tables (23.07) : backfill KV → tables via l'Edge Function
  //      « backfill » (service_role côté serveur, appelant master/chefin).
  //      Idempotent (upserts par source_key) — relançable sans doublons.
  const [bfBusy, setBfBusy] = useState(false);
  const [bfErgebnis, setBfErgebnis] = useState(null);
  const backfillStarten = async () => {
    if (DEMO) { toast && toast(tt("Im Demo-Modus nicht verfügbar"), "warn"); return; }
    if (!await frage({ titel: tt("Tables aus dem KV befüllen?"), gefahr: false,
      details: tt("Idempotent — kann mehrfach laufen."), okLabel: tt("Befüllen") })) return;
    setBfBusy(true); setBfErgebnis(null);
    try {
      const { supabase } = await import("../../../supabase.js");
      const { data, error } = await supabase.functions.invoke("backfill", { body: { phase: "alle" } });
      if (error || (data && data.error)) {
        const { edgeFehler } = await import("../../../data/backendFlag.js");
        const msg = await edgeFehler(error, data);
        // Le corps porte AUSSI les compteurs atteints avant l'échec — les
        // afficher dit à quelle phase ça a cassé.
        if (data && data.stats) setBfErgebnis(data.stats);
        throw new Error(msg);
      }
      setBfErgebnis(data && data.stats ? data.stats : { ok: 1 });
      toast && toast("✓ " + tt("Backfill abgeschlossen"));
    } catch (e) { toast && toast(tt(e.message || "Backfill fehlgeschlagen"), "err"); }
    setBfBusy(false);
  };

  // ---- Levier d'équipe (24.07) : lecture kv|tables par domaine (app_config
  //      read_from). Écriture protégée par la RLS (config.write = Admin/GF).
  const [rfBusy, setRfBusy] = useState(false);
  const [rfMap, setRfMap] = useState(null);
  const rfLaden = async () => {
    if (DEMO) { toast && toast(tt("Im Demo-Modus nicht verfügbar"), "warn"); return; }
    setRfBusy(true);
    try {
      const { leseReadFrom } = await import("../../../data/backendFlag.js");
      setRfMap(await leseReadFrom());
    } catch (e) { toast && toast(tt(e.message || "Laden fehlgeschlagen"), "err"); }
    setRfBusy(false);
  };
  const [rfPruef, setRfPruef] = useState(null);
  const rfPruefen = async () => {
    setRfBusy(true);
    try {
      const { pruefeBereitschaft, pruefeJwtRolle } = await import("../../../data/backendFlag.js");
      const [p, j] = await Promise.all([pruefeBereitschaft(), pruefeJwtRolle()]);
      setRfPruef({ ...p, jwt: j });
    } catch (e) { toast && toast(tt(e.message || "Prüfung fehlgeschlagen"), "err"); }
    setRfBusy(false);
  };
  // Attribution des rôles v2 : simulation puis application (2 clics).
  const [rvPlan, setRvPlan] = useState(null);
  const rollenV2 = async (anwenden) => {
    setRfBusy(true);
    try {
      const { setzeRollenV2 } = await import("../../../data/backendFlag.js");
      if (!anwenden) {
        const r = await setzeRollenV2({ trocken: true });
        setRvPlan(r);
        if (!r.geaendert) toast && toast("✓ " + tt("Alle Konten haben bereits eine v2-Rolle"));
      } else {
        if (!await frage({ titel: tt("v2-Rollen für alle aktiven Konten setzen?"), gefahr: false,
          details: tt("Ändert NICHTS an der App, nur Server-Rechte."), okLabel: tt("Setzen") })) { setRfBusy(false); return; }
        const r = await setzeRollenV2({ trocken: false });
        setRvPlan(r);
        toast && toast("✓ " + r.geaendert + " " + tt("Konten aktualisiert — neu anmelden oder ~1 h bis Token-Refresh"));
        await rfPruefen();
      }
    } catch (e) { toast && toast(tt(e.message || "Fehlgeschlagen"), "err"); }
    setRfBusy(false);
  };

  const rfSetzen = async (domain, wert) => {
    // Garde-fou : basculer un domaine « non prêt » viderait les écrans de
    // ceux dont le compte n'est pas encore relié (RLS) — on prévient.
    const brauchtRolle = domain !== "notifications" && domain !== "chat";
    const nichtBereit = rfPruef && (rfPruef.bereit?.[domain] === false
      || (brauchtRolle && rfPruef.jwt && !rfPruef.jwt.hookAktiv));
    if (wert === "tables" && nichtBereit
      && !await frage({ titel: tt("ACHTUNG — dieser Bereich ist laut Prüfung NICHT bereit"),
        text: tt("Einige Konten würden leere Listen sehen."), okLabel: tt("Trotzdem umstellen") })) return;
    if (!await frage({ titel: tt("Lesequelle für das GANZE Team umstellen?"),
      text: `${domain} → ${wert}`, wort: tt("UMSTELLEN"), okLabel: tt("Umstellen") })) return;
    setRfBusy(true);
    try {
      const { setzeReadFrom } = await import("../../../data/backendFlag.js");
      setRfMap(await setzeReadFrom(domain, wert));
      toast && toast("✓ " + tt("Gespeichert — gilt beim nächsten Laden"));
    } catch (e) { toast && toast(tt(e.message || "Speichern fehlgeschlagen"), "err"); }
    setRfBusy(false);
  };

  // ---- Datensicherung (Backup / Wiederherstellung) — Wortlaut « restauration » ----
  // 03.09.2026 — WILFRID TRANCHE (Q3) : LE NOM RÉEL, EN UN SEUL ENDROIT.
  // La même chaîne `meta.full_name || meta.name || email` était recopiée à
  // chaque bouton d'administration ; le troisième bouton, lui, ne la copiait
  // pas du tout et n'envoyait RIEN. Elle vit maintenant ici. Elle rend "" —
  // jamais « Administrator » : ce mot est un RÔLE, pas quelqu'un (n°159), et
  // c'est à l'appelant de dire ce qu'il fait d'un nom manquant.
  const adminName = () => {
    const meta = props.account?.user_metadata || {};
    return String(meta.full_name || meta.name || props.account?.email || "").trim();
  };
  const [bkBusy, setBkBusy] = useState(false);
  const backupSpeichern = async () => {
    setBkBusy(true);
    // 04.09.2026, ronde ABC — le geste NOMME celui qui l'a fait : une copie
    // complète de l'entreprise sort de l'app, sa ligne de Verlauf et la cloche
    // de la chefin ont besoin d'un être humain (lib/backup.js `backupSpur`).
    try { const bk = await backupHerunterladen({ wer: adminName() }); toast && toast("✓ " + tt("Backup erstellt") + " (" + bk.schluessel + " " + tt("Einträge") + ")"); }
    catch (e) { toast && toast(tt("Backup fehlgeschlagen") + ": " + e.message, "err"); }
    finally { setBkBusy(false); }
  };
  const backupLaden = (ev) => {
    const f = ev.target.files && ev.target.files[0];
    ev.target.value = ""; // permet de recharger le même fichier
    if (!f) return;
    const reader = new FileReader();
    reader.onload = async () => {
      let obj;
      try { obj = JSON.parse(reader.result); } catch { toast && toast(tt("Datei ist kein gültiges JSON."), "err"); return; }
      // 04.09.2026, ronde ABC — LA PORTE MANUELLE PÈSE CE QU'ON LUI DONNE.
      // C'est ICI, et ici seulement, qu'un fichier INCONNU entre dans l'app :
      // une photo bien formée et parfaitement vide passait toutes les
      // vérifications, et la restauration remettait à vide tous les magasins
      // du périmètre — sous un « ✓ Wiederhergestellt ». Les chemins de retour
      // internes (filet du reset, annulation d'une restauration) ne pèsent
      // pas : leur devoir est de rendre l'instant d'avant, fût-il maigre.
      const fehler = backupPruefen(obj, { leerVerbieten: true });
      if (fehler) { toast && toast(tt(fehler), "err"); return; }
      if (!await frage({ titel: tt("Backup wiederherstellen?"),
        text: tt("Backup vom") + " " + (obj.erstelltAm ? new Date(obj.erstelltAm).toLocaleString() : "?"),
        details: tt("Bestehende Daten werden überschrieben."),
        wort: tt("WIEDERHERSTELLEN"), okLabel: tt("Wiederherstellen") })) return;
      setBkBusy(true);
      try {
        const r = await backupWiederherstellen(obj);
        toast && toast("✓ " + tt("Wiederhergestellt") + " (" + r.geschrieben + " " + tt("Einträge") + ", " + r.wochen + " " + tt("Wochen") + ") — " + tt("App wird neu geladen …"));
        setTimeout(() => { try { window.location.reload(); } catch { /* noop */ } }, 1200);
      } catch (e) { toast && toast(tt("Wiederherstellung fehlgeschlagen") + ": " + e.message, "err"); }
      finally { setBkBusy(false); }
    };
    reader.readAsText(f);
  };

  const alleDashboardsLeeren = async () => {
    // TROIS fenêtres système s'enchaînaient : le motif, le code, puis une
    // confirmation. Une seule boîte les remplace — elle porte le motif
    // OBLIGATOIRE et le mot, et dit ce qui reste debout après le passage.
    const a = await frage({
      titel: tt("Alle operativen Tabellen, Protokolle und Verläufe wirklich leeren?"),
      details: tt("Einsatzplanung, Stammdaten, Einstellungen, Fahrzeuge und Material-Inventar bleiben erhalten.")
        + "\n" + tt("Vorher wird automatisch ein Backup erstellt."),
      eingabe: { label: "Grund für die globale Zurücksetzung (Pflicht)", pflicht: true, mehrzeilig: true },
      wort: tt("ZURÜCKSETZEN"), okLabel: tt("Zurücksetzen"),
    });
    if (!a.ok) return;
    const grund = a.text;
    setBkBusy(true);
    try {
      // Q3 (03.09) : même source de nom que les deux autres boutons — la
      // repli « Administrator » de CE bouton-ci n'est pas tranchée, elle reste.
      const wer = adminName() || "Administrator";
      await dashboardsZuruecksetzen({ wer, grund });
      setResetAudit([]);
      setResetBackup(await letztesResetBackup());
      toast && toast(tt("Alle operativen Inhalte wurden zurückgesetzt. Das automatische Backup ist zur Wiederherstellung gespeichert."));
      setTimeout(()=>window.location.reload(),1200);
    } catch(e) { toast && toast(tt(e.message),"err"); }
    finally { setBkBusy(false); }
  };

  /** ↩ — remonter a l'instant d'AVANT la derniere restauration. Motif
   *  obligatoire (la maison l'exige de tout geste global) et mot a saisir :
   *  ce bouton ecrase de nouveau toute l'application. */
  const wiederherstellungRueckgaengig = async () => {
    const a = await frage({
      titel: tt("Letzte Wiederherstellung rückgängig machen?"), gefahr: true,
      text: tt("Stand vor der Wiederherstellung vom") + " "
        + (vorWh && vorWh.erstelltAm ? new Date(vorWh.erstelltAm).toLocaleString() : "?"),
      details: tt("Der aktuell wiederhergestellte Stand wird überschrieben — er wird vorher fotografiert, der Weg zurück bleibt also offen."),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true },
      wort: tt("ZURÜCK"), okLabel: tt("Rückgängig machen"),
    });
    if (!a || !a.ok) return;
    setBkBusy(true);
    try {
      const r = await letzteWiederherstellungRueckgaengig({ wer: adminName(), grund: a.text });
      setVorWh(await vorWiederherstellungBackup());
      toast && toast("✓ " + tt("Wiederherstellung rückgängig gemacht") + " (" + r.geschrieben + " " + tt("Einträge") + ") — " + tt("App wird neu geladen …"));
      setTimeout(() => { try { window.location.reload(); } catch { /* noop */ } }, 1200);
    } catch (e) { toast && toast(tt("Rückgängig fehlgeschlagen") + ": " + e.message, "err"); }
    finally { setBkBusy(false); }
  };

  const resetBackupLaden = async () => {
    if (!resetBackup) return;
    /* 04.09.2026, audit A2-40 — UN « RESTAURER » EFFACE AUTANT QU'UN
       EFFACEMENT. La boîte disait « überschrieben » sans dire QUOI par QUOI :
       ni la date de la photo qu'on remet, ni d'où elle vient, ni ce qu'il
       advient de l'état d'aujourd'hui. Il est photographié avant (voir
       `backupWiederherstellen`, `schnappschuss` vrai par défaut) et le
       bouton ↩ juste au-dessus sait le rendre : on le DIT, plutôt que de
       promettre un irréversible qui n'en est pas un — la maison ne
       surpromet pas la gravité (modèle `fuhrpark/widerrufen`). */
    if (!await frage({ titel: tt("Stand vor der letzten Zurücksetzung wiederherstellen?"),
      gefahr: true,
      text: tt("Stand vom") + " "
        + (resetBackup && resetBackup.erstelltAm ? new Date(resetBackup.erstelltAm).toLocaleString() : "?"),
      details: tt("Der gesamte aktuelle Stand wird überschrieben — er wird vorher fotografiert, der Weg zurück bleibt also offen.")
        + "\n" + tt("Die App wird danach neu geladen."),
      wort: tt("WIEDERHERSTELLEN"), okLabel: tt("Wiederherstellen") })) return;
    setBkBusy(true);
    try {
      await letztesResetBackupWiederherstellen();
      toast && toast("✓ " + tt("Stand vor der Zurücksetzung wiederhergestellt — App wird neu geladen …"));
      setTimeout(()=>window.location.reload(),1200);
    } catch(e) { toast && toast(tt(e.message),"err"); }
    finally { setBkBusy(false); }
  };

  const protokolleLeeren = async () => {
    // 03.09.2026 — WILFRID TRANCHE (Q3) : CE BOUTON DEMANDE CE QUE SON VOISIN
    // DEMANDE. Ce qui est remplacé : une boîte à un seul mot (« LÖSCHEN »),
    // sans champ motif, suivie de `adminProtokolleLoeschen()` — appelée SANS
    // aucun argument. Mesuré : l'audit portait alors `grund: null` et
    // `wer: "Administrator"`, c'est-à-dire ni pourquoi ni qui, pour le geste
    // qui efface justement la mémoire de l'app. Le champ est celui du voisin
    // (`frage` avec `eingabe`, même composant `Bestaetigen.jsx`) et sa chaîne,
    // « Grund (Pflicht) », est déjà traduite dans les cinq langues.
    const a = await frage({
      titel: tt("Alle System- und Materialprotokolle endgültig leeren?"),
      details: tt("Vorher wird automatisch ein Backup erstellt."),
      eingabe: { label: "Grund (Pflicht)", pflicht: true, mehrzeilig: true },
      // n145 : la boite nomme l acte qu elle confirme — ce bouton VIDE, il ne supprime pas un enregistrement.
      okLabel: tt("Endgültig leeren"),
      wort: tt("LÖSCHEN"),
    });
    if (!a.ok) return;
    try {
      // …et le nom RÉEL de la personne fait le voyage, comme pour la remise à
      // zéro globale (l.395-396) : sans lui, `backup.js` écrirait « System ».
      await adminProtokolleLoeschen({ wer: adminName(), grund: a.text });
    } catch (e) { toast && toast(tt(e.message), "err"); return; }
    // CHOIX SECONDAIRE, le plus prudent (Q3, non tranché) : l'écran ne VIDE
    // plus la liste des remises à zéro, il la RELIT. `setResetAudit([])`
    // effaçait de l'affichage l'audit que Q48 fait justement survivre — et
    // avec lui la ligne « qui a effacé les protocoles, et pourquoi » qu'on
    // vient d'écrire. Cet écran-ci ne recharge pas la page (à la différence
    // du bouton voisin) : la liste serait restée vide sous les yeux de
    // l'administrateur. Ce qu'on efface vraiment, on le dit ; on ne le cache
    // pas à l'affichage.
    clearFehler(); setResetAudit(await dashboardResetAudit()); setBump((b)=>b+1);
    toast && toast(tt("Alle Protokolle wurden geleert"));
  };

  const baustellenWaisenLeeren = async () => {
    // n°122 : ON MONTRE AVANT DE DEMANDER. Ce dialogue exigeait le mot
    // LÖSCHEN sans dire ni combien ni lesquels — alors que supprimer UN
    // chantier, cent fois moins grave, nomme le sien. Mesuré en production :
    // il aurait effacé les données de 215 chantiers réels, dont un seul de
    // test. On ne fait pas taper un mot magique pour un acte dont on cache
    // l'ampleur.
    const namen = await verwaisteBaustellenFinden(props.data?.weeks || []);
    if (!namen.length) { toast && toast(tt("Keine verwaisten Baustellendaten gefunden")); return; }
    const liste = namen.slice(0, 12).join(" · ")
      + (namen.length > 12 ? ` … (+${namen.length - 12})` : "");
    // 04.09.2026, audit A2-26 (règle 1 de Wilfrid) — LE NETTOYAGE DE MASSE NE
    // DISAIT PAS QU'IL EST SANS RETOUR. Il nomme déjà les chantiers (n°122) et
    // annonce le backup ; il manquait la phrase — le backup est un filet, pas
    // une annulation : hors de lui, rien ne revient. Et le bouton nomme son
    // acte au lieu d'hériter d'« OK, löschen » (n°145).
    if (!await frage({ titel: `${namen.length} ${tt("Baustellen werden vollständig bereinigt")}`,
      gefahr: true,
      details: liste
        + "\n\n" + tt("Fuhrpark, Material/QR, Kosten, Kraftstoff, Dateien und Benachrichtigungen werden bereinigt.")
        + "\n" + tt("Betroffen ist ALLES, was nicht in den geladenen Planwochen steht — auch alte, echte Baustellen.")
        + "\n" + tt("Vorher wird automatisch ein Backup erstellt.")
        + "\n" + tt("Ohne dieses Backup ist der Schritt unwiderruflich."),
      wort: tt("LÖSCHEN"), okLabel: tt("Baustellendaten bereinigen") })) return;
    setBkBusy(true);
    try {
      // Q3 (03.09) : même source de nom (voir `adminName`) ; la repli de CE
      // bouton-ci n'est pas tranchée, elle reste telle quelle.
      const wer = adminName() || "Administrator";
      const r = await verwaisteBaustellendatenBereinigen(props.data?.weeks || [], { wer });
      if (!r.namen.length) { toast && toast(tt("Keine verwaisten Baustellendaten gefunden")); return; }
      toast && toast(`✓ ${r.namen.length} ${tt("verwaiste Baustellen vollständig bereinigt")} · ${r.kaesten} ${tt("Planungskästen")}`);
      setResetBackup(await letztesResetBackup());
      setTimeout(()=>window.location.reload(),1200);
    } catch(e) { toast && toast(tt(e.message),"err"); }
    finally { setBkBusy(false); }
  };

  const [busy6, setBusy6] = useState(false);
  const demoAn = istGlobalDemo();
  const demoSchalten = async () => {
    // 03.09.2026 — Q3 bis : LES TROIS GESTES LES PLUS LOURDS SIGNAIENT
    // « Administrator », c'est-à-dire un RÔLE (n°159) — le mot qui pèse déjà
    // 100 des 310 entrées du journal. Basculer TOUTE la maison en démo, l'en
    // sortir, ou vider le monde réel : trois actes que quelqu'un décide, et
    // le journal ne pouvait nommer personne. Ils passent maintenant par la
    // même source que les deux boutons voisins — `adminName()`, une seule
    // fabrique du nom pour tout l'écran. `rolle` reste "master" : c'est le
    // DROIT que `nurMaster` contrôle, il n'a pas à devenir un nom.
    // Le repli garde le mot d'avant quand la session n'a pas de nom : ces
    // trois portes exigent un `akteur` non vide côté demo/global.js.
    const wer = adminName() || "Administrator";
    setBusy6(true);
    try {
      if (demoAn) { await globalDemoDeaktivieren(wer, "master"); toast && toast(tt("Globale Demo AUS — alle sind zurück im echten Betrieb.")); }
      else {
        if (!await frage({ titel: tt("Globale Demo EINSCHALTEN?"), gefahr: false,
          details: tt("Alle Benutzer arbeiten dann in einer Kopie — nichts zählt im echten Betrieb."),
          okLabel: tt("Einschalten") })) { setBusy6(false); return; }
        const r = await globalDemoAktivieren(wer, "master");
        toast && toast(tt("Globale Demo AN — Momentaufnahme erstellt") + ` (${r.kopiert})`);
      }
      setBump((b) => b + 1);
    } catch (e) { toast && toast(e.message, "err"); }
    setBusy6(false);
  };
  const resetStarten = async () => {
    // Deux confirmations d'affilée — « Fortfahren? » puis « Wirklich sicher? » —
    // c'est l'aveu que la première ne protège rien. Une seule boîte, et un mot
    // à taper : demander deux fois n'a jamais empêché un pouce distrait.
    // 04.09.2026, ronde ABC (S96, S100) — LE MOT NE SUFFIT PLUS, IL FAUT LA
    // PHRASE. Les deux boutons rouges voisins demandent un motif obligatoire
    // depuis le 03.09 (Q3) ; celui-ci, qui efface plus qu'eux deux réunis, ne
    // demandait qu'un mot à recopier. Le champ s'ajoute AU mot — la porte
    // (`werksReset`) le redemande de toute façon, et refuse avant de bouger
    // quoi que ce soit. La réponse devient `{ ok, text }` (lib/frage.js).
    const a = await frage({
      titel: tt("Werksreset ausführen?"),
      text: tt("Alle Test-Eingaben werden gelöscht (Plan, Bestätigungen, LN, Belege, Chats, Protokolle)."),
      // 04.09.2026, audit A2-25 — LE TEXTE DISAIT L'INVERSE DE LA RÈGLE.
      // « umkehrbar » est vrai, mais SEULEMENT par le backup : si la photo
      // manque, échoue ou est écrasée, plus rien ne revient. La phrase que
      // Wilfrid exige (13 h 30) se pose donc là où elle est exacte, juste
      // après celle qui promet le filet.
      gefahr: true,
      details: tt("Stammdaten, Fuhrpark, Lager, Unterkünfte und Konten BLEIBEN.")
        + "\n" + tt("Vorher wird ein vollständiges Backup angelegt — der Reset ist darüber umkehrbar.")
        + "\n" + tt("Ohne dieses Backup ist der Schritt unwiderruflich.")
        + "\n" + tt("Die App startet danach leer."),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true },
      wort: tt("WERKSRESET"), okLabel: tt("Werksreset ausführen"),
    });
    if (!a || !a.ok || !String(a.text || "").trim()) return;
    setBusy6(true);
    try {
      // 03.09.2026 — Q3 bis : même source de nom que les quatre autres
      // boutons d'administration (voir `adminName`, l.361). Un Werksreset
      // est l'acte le moins réversible de l'app : sa ligne de journal doit
      // pouvoir dire QUI, pas seulement « Administrator ».
      // 03.09.2026, agents (R26 · A7/A13) — LE TOAST NOMME LA PHOTO, PAS LA
      // CLÉ. `r.backup` est le NOM D'UNE CLÉ, constant : il disait « Backup »
      // même quand la photo d'aujourd'hui n'avait pas été prise (la règle
      // R26 ⒜ garde la plus pleine) ou quand rien n'avait pu être écrit. On
      // relit ce que la clé porte VRAIMENT, et la ligne nomme sa date.
      const seit = new Date().toISOString();
      const r = await werksReset(adminName() || "Administrator", "master", a.text);
      const photo = await sGet(r.backup || WERKSRESET_BACKUP_KEY, null);
      const zeile = werksresetToastZeile(photo, seit);
      toast && toast(zeile.text, zeile.art);
      setBump((b) => b + 1);
    } catch (e) { toast && toast(e.message, "err"); }
    setBusy6(false);
  };

  return (
    <div className="diagnose">
      {/* Konzept Optimierung 08.08 §13.2 — les onze auto-contrôles. */}
      <AutoPruefung befunde={autoPruefung} bump={bump} />
      {/* Bloc 6 (Wortlaut 41/42) : les interrupteurs du master. */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">🎛</span>
          <span className="sec-t">{tt("MASTER-SCHALTER")}</span></div>
        <div className="sec-b">
          <div className="drow">
            <span className="b w150">🧪 {tt("Globale Demo")}</span>
            <span className="grow fns">{tt("Eingeschaltet arbeiten ALLE Benutzer in einer Online-Kopie (Momentaufnahme des echten Bestands) — nichts davon zählt. Ausgeschaltet ist der echte Betrieb unberührt zurück.")}</span>
            <button className={"btn-mini" + (demoAn ? " red" : "")} disabled={busy6} onClick={demoSchalten}>
              {demoAn ? tt("Demo AUSSCHALTEN") : tt("Demo einschalten")}</button>
          </div>
          <div className="drow">
            <span className="b w150">🏭 {tt("Sortie d'usine")}</span>
            <span className="grow fns">{tt("Werksreset: Test-Eingaben weg, Referenz-Daten (Mitarbeiter, Funktionen, Fuhrpark, Lager, Unterkünfte, Konten, Einstellungen) bleiben. Vollbackup vorher:")} {WERKSRESET_BACKUP_KEY}</span>
            <button className="btn-mini red" disabled={busy6 || demoAn} title={demoAn ? tt("Erst die Demo ausschalten") : ""}
              onClick={resetStarten}>{tt("Werksreset ausführen")}</button>
          </div>
        </div>
      </section>
      {/* En-tête : santé globale */}
      <section className="sec">
        <div className="sec-h">
          <span className="sec-n">🩺</span>
          <span className="sec-t">{tt("System-Health / Diagnose")}</span>
          <span className="sec-act">
            <button className="linkbtn" onClick={() => setBump((b) => b + 1)}>↻ {tt("neu prüfen")}</button>
          </span>
        </div>
        <div className="sec-sub">{tt("Gesamtzustand der App — Fehler, Warnungen, Speicher und Synchronisation. Nur für den Administrator.")}</div>
        <div className="sec-b">
          <div className="dg-gesamt" style={{ background: gA.soft, borderColor: gA.farbe }}>
            <span className="dg-gesamt-ic">{gA.ic}</span>
            <div>
              <div className="dg-gesamt-t" style={{ color: gA.farbe }}>{tt(gesamt === STUFE.OK ? "Alles im grünen Bereich" : gesamt === STUFE.WARN ? "Einige Punkte beachten" : "Kritische Punkte vorhanden")}</div>
              {/* n°172 : le compte dit désormais CE QUI fait le rouge. Sans
                  la part critique, « 0 Fehler · 7 Warnungen » contredisait
                  l'encadré rouge juste au-dessus. */}
              <div className="dg-gesamt-s">{nurFehler.length} {tt("Fehler")}
                {stufen.kritisch > 0 && <> · <b>{stufen.kritisch} {tt("kritisch")}</b></>}
                {" · "}{stufen.warn} {tt("Warnungen")} · {tt("Speicher")} {speicher.prozent}%</div>
            </div>
          </div>
        </div>
      </section>

      {/* (a) Fehler / Bugs */}
      <Sec n="🐛" t="FEHLER & BUGS" sub="window.onerror + unbehandelte Promise-Ablehnungen. Live erfasst, gekappt auf die letzten Einträge."
        actions={fehler.length > 0 && <button className="linkbtn" onClick={journalLeeren}>{tt("Journal leeren")}</button>}>
        {nurFehler.length === 0
          ? <Empty>{tt("Keine Fehler erfasst — sauber. 🎉")}</Empty>
          : nurFehler.map((e) => (
            <div key={e.id} className="dg-err">
              <span className="dg-err-ic">{e.kategorie === "promise" ? "⛓️" : "🐛"}</span>
              <div className="dg-err-b">
                <div className="dg-err-m">{e.message}</div>
                <div className="dg-err-meta fns">{e.quelle || e.kategorie} · {tsOderStrich(e.ts)}</div>
              </div>
            </div>
          ))}
      </Sec>

      {/* (b) Warnungen aller Bereiche */}
      <Sec n="⚠️" t="WARNUNGEN ALLER BEREICHE" sub="Aggregiert aus den bereits berechneten Anomalie-Zählern (Belege, Dokumente, LN, Bestätigungen, Anträge).">
        <div className="dg-grid">
          {anomalien.map((k) => {
            const a = ampel(k.stufe);
            return (
              <div key={k.key} className="dg-mini" style={{ borderLeftColor: a.farbe }}>
                <div className="dg-mini-v" style={{ color: a.farbe }}>{k.anzahl}</div>
                <div className="dg-mini-l">{tt(k.label)}</div>
              </div>
            );
          })}
        </div>
        {anzahlAnomalien === 0 && <div className="hint">{tt("Keine offenen Anomalien in den Bereichen.")}</div>}
      </Sec>

      {/* (c) + (d) Speicher & Synchro côte à côte */}
      <div className="dg-cards">
        <StatusKarte stufe={speicher.stufe} ic="💾" titel="Speicher / Quota"
          wert={`${fmtBytes(speicher.bytes)} · ${speicher.prozent}%`}
          hint={speicher.stufe === STUFE.OK ? "Ausreichend Platz." : "Nahe an der Grenze — Upload-Dateien im „Speicher“ freigeben."}>
          <div className="dg-kv"><span>{tt("Einträge gesamt")}</span><b>{speicher.eintraege}</b></div>
          <div className="dg-kv"><span>{tt("app_state-Einträge")}</span><b>{speicher.appStateEintraege}</b></div>
          <div className="dg-kv"><span>{tt("Limit (Richtwert)")}</span><b>{fmtBytes(speicher.limit)}</b></div>
        </StatusKarte>

        <StatusKarte stufe={sync.stufe} ic="🔄" titel="Synchronisation / Echtzeit"
          wert={sync.modeLabel}
          hint={sync.demo ? "Demo-Modus: Änderungen bleiben im Speicher (Bench), keine echte Synchro." : "Aktive Datenquelle der App."}>
          <div className="dg-kv"><span>{tt("Modus")}</span><b>{modus() === "team" ? tt("Team") : tt("Lokal")}</b></div>
          <div className="dg-kv"><span>{tt("Datenquelle")}</span><b>{sync.backendLabel}</b></div>
          <div className="dg-kv"><span>{tt("Demo aktiv")}</span><b>{sync.demo ? tt("ja") : tt("nein")}</b></div>
          <div className="dg-kv"><span>{tt("Letzte Messung")}</span><b>{tsOderStrich(sync.letzteMessung)}</b></div>
          {/* Bascule tables (23.07) : backfill KV → tables (Phase 1 — Mitarbeiter,
              Baustellen, Schichten, Zuweisungen + Bestätigungs-Status). */}
          <div className="kf-lt-akt no-print" style={{ marginTop: 8, flexWrap: "wrap", gap: 6 }}>
            <button className="btn-ghost sm" disabled={bfBusy} onClick={backfillStarten}>
              🔁 {bfBusy ? tt("Befülle Tables …") : tt("Tables aus KV befüllen (Phase 1+2)")}</button>
          </div>
          {bfErgebnis && <div className="fns" style={{ marginTop: 6, overflowWrap: "anywhere" }}>
            ✓ {Object.entries(bfErgebnis).map(([k, v]) => `${k}: ${v != null && typeof v === "object" ? JSON.stringify(v) : v}`).join(" · ")}</div>}
          {/* Levier d'ÉQUIPE (24.07) : lecture kv|tables PAR DOMAINE — app_config
              read_from, appliqué à tous les navigateurs au prochain chargement
              (cache client 5 min). Retour sur KV = rollback immédiat. */}
          <div className="kf-lt-akt no-print" style={{ marginTop: 8, flexWrap: "wrap", gap: 6 }}>
            <button className="btn-ghost sm" disabled={rfBusy} onClick={rfLaden}>
              🎚 {tt("Lese-Umschalter (Team) anzeigen")}</button>
            <button className="btn-ghost sm" disabled={rfBusy} onClick={rfPruefen}>
              🩺 {tt("Bereitschaft prüfen")}</button>
            <button className="btn-ghost sm" disabled={rfBusy} onClick={() => rollenV2(false)}>
              🔎 {tt("v2-Rollen simulieren")}</button>
            {rvPlan && rvPlan.simulation && rvPlan.geaendert > 0 &&
              <button className="btn-ghost sm" disabled={rfBusy} onClick={() => rollenV2(true)}>
                ✅ {tt("v2-Rollen jetzt setzen")} ({rvPlan.geaendert})</button>}
          </div>
          {rvPlan && <div className="fns" style={{ marginTop: 6, overflowWrap: "anywhere" }}>
            {rvPlan.simulation ? "🔎 " + tt("Simulation") : "✅ " + tt("Angewendet")} — {rvPlan.geaendert} {tt("Konten")}
            {(rvPlan.plan || []).slice(0, 12).map((z) => (
              <div key={z.id} style={{ opacity: .85 }}>{z.email || z.id} : {z.von || "—"} → <b>{z.nach}</b></div>
            ))}
          </div>}
          {rfPruef && <div className="fns" style={{ marginTop: 6, overflowWrap: "anywhere" }}>
            <div>{tt("Konten")}: <b>{rfPruef.konten}</b> · {tt("ohne v2-Rolle")}: <b>{rfPruef.ohneRolleV2}</b> · {tt("MA ohne Verknüpfung")}: <b>{rfPruef.maOhneMitarbeiterLink}</b>
              {rfPruef.multiProfil > 0 && <> · {tt("Multi-Profil")}: <b>{rfPruef.multiProfil}</b></>}</div>
            {/* Décisif : sans le hook « Custom Access Token », profiles.rolle
                n'atteint jamais le jeton → authorize() faux → écrans vides. */}
            {rfPruef.jwt && <div style={{ marginTop: 4 }}>
              {rfPruef.jwt.hookAktiv
                ? `✅ ${tt("Token-Rolle")}: ${rfPruef.jwt.userRole}`
                  + ((rfPruef.jwt.userRoles || []).length > 1
                    ? ` · ${tt("alle Profile")}: ${rfPruef.jwt.userRoles.join(", ")}` : "")
                : `⛔ ${tt("Token OHNE Rolle — Hook „Custom Access Token“ im Supabase-Dashboard aktivieren (Authentication → Hooks)")}`}
            </div>}
            {/* Verdict EFFECTIF : le contrôle serveur ne voit pas le jeton.
                planung/kraftstoff dépendent d'un rôle → sans claim user_role
                (hook désactivé) ils renverraient des listes VIDES malgré des
                données correctes. notifications/chat : identité seule. */}
            <div style={{ marginTop: 4 }}>{Object.entries(rfPruef.bereit || {}).map(([d, ok]) => {
              const braucht = d !== "notifications" && d !== "chat";
              const effektiv = ok && (!braucht || (rfPruef.jwt && rfPruef.jwt.hookAktiv));
              return `${effektiv ? "✅" : "⛔"} ${d}`;
            }).join(" · ")}</div>
            {rfPruef.ohneRolleV2 > 0 && <div style={{ marginTop: 4, opacity: .8 }}>
              {tt("Ohne v2-Rolle")}: {(rfPruef.ohneRolleV2Beispiele || []).join(", ")}</div>}
            {rfPruef.maOhneMitarbeiterLink > 0 && <div style={{ marginTop: 4, opacity: .8 }}>
              {tt("MA ohne Verknüpfung")}: {(rfPruef.maOhneLinkBeispiele || []).join(", ")}</div>}
          </div>}
          {rfMap && ["planung", "notifications", "chat", "kraftstoff"].map((d) => (
            <div key={d} className="fns" style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6 }}>
              <span style={{ minWidth: 104 }}>{d}</span>
              <button className="btn-ghost sm" disabled={rfBusy}
                style={(rfMap[d] || "kv") !== "tables" ? { fontWeight: 700 } : undefined}
                onClick={() => rfSetzen(d, "kv")}>{(rfMap[d] || "kv") !== "tables" ? "✓ " : ""}{tt("KV")}</button>
              <button className="btn-ghost sm" disabled={rfBusy}
                style={rfMap[d] === "tables" ? { fontWeight: 700 } : undefined}
                onClick={() => rfSetzen(d, "tables")}>{rfMap[d] === "tables" ? "✓ " : ""}{tt("Tables")}</button>
            </div>
          ))}
          {rfMap && <div className="fns" style={{ marginTop: 6, opacity: .75 }}>
            {tt("Gilt für das GANZE Team beim nächsten Laden (max. 5 Min). Zurück auf KV = sofortiger Rollback.")}</div>}
        </StatusKarte>
      </div>

      {/* (e) Zusammenfassung Fehler-Journal (event_log) */}
      <Sec n="📋" t="ZUSAMMENFASSUNG FEHLER-JOURNAL" sub={`Kompakte Übersicht des Ereignis-Journals (max. ${DIAG_MAX} Einträge).`}>
        <div className="kpis">
          <Kpi l="Einträge gesamt" v={zus.gesamt} c={C.ink} />
          <Kpi l="Fehler" v={zus.fehler} c={zus.fehler > 0 ? C.red : C.green} />
          <Kpi l="Warnungen" v={zus.warnungen} c={zus.warnungen > 0 ? C.amber : C.green} />
          <Kpi l="Letztes Ereignis" v={tsOderStrich(zus.letzterTs)} c={C.slate} />
        </div>
        {Object.keys(zus.nachKategorie).length > 0 && (
          <div className="dg-kats">
            {Object.entries(zus.nachKategorie).map(([kat, n]) => (
              <span key={kat} className="dg-kat">{tt(kat)} · <b>{n}</b></span>
            ))}
          </div>
        )}
      </Sec>

      {/* 04.09.2026, ronde ABC — LES TROIS LECTURES SANS APPELANT (liste A, 6).
          Elles se rendent ICI, sous le menu Diagnose que seul le master ouvre :
          elles n'écrivent rien, elles ne demandent donc aucun droit de plus que
          celui d'être sur cet écran. Le snapshot du Speicher, déjà pris plus
          haut pour la carte Quota, sert à la seconde (l'autre sens de
          l'invariant R21 : un binaire que plus aucun magasin ne nomme). */}
      <SystemLupe schnappschuss={speicherSnapshot()} />

      {/* (f) Datensicherung — Backup herunterladen / Wiederherstellen (nur Admin) */}
      <Sec n="💾" t="DATENSICHERUNG & WIEDERHERSTELLUNG"
        sub="Vollständige Momentaufnahme des gesamten Anwendungsstands (Planung, Stammdaten, alle Bereiche) als JSON-Datei — lokal gespeichert, wird nirgendwohin gesendet. Zum Wiederherstellen die Datei einlesen.">
        <div className="kf-lt-akt" style={{ flexWrap: "wrap", gap: 8 }}>
          <button className="btn-prim" disabled={bkBusy} onClick={backupSpeichern}>⬇ {tt("Backup herunterladen")}</button>
          <label className={"btn-ghost" + (bkBusy ? " disabled" : "")} style={{ cursor: bkBusy ? "default" : "pointer" }}>
            ♻ {tt("Aus Datei wiederherstellen")}
            <input type="file" accept="application/json,.json" style={{ display: "none" }} disabled={bkBusy} onChange={backupLaden} />
          </label>
          {resetBackup && <button className="btn-ghost" disabled={bkBusy} onClick={resetBackupLaden}>↶ {tt("Stand vor letztem Reset wiederherstellen")}</button>}
          {/* 04.09.2026 — LE RETOUR D'UNE RESTAURATION. Elle ecrasait toute
              l'application et rechargeait la page : la mauvaise photo, le
              mauvais jour, et il n'existait plus aucun chemin en arriere. */}
          {vorWh && <button className="btn-ghost" disabled={bkBusy} onClick={wiederherstellungRueckgaengig}>
            ↩ {tt("Letzte Wiederherstellung rückgängig")}</button>}
        </div>
        <div className="hint" style={{ marginTop: 8 }}>
          ⚠ {tt("Die Wiederherstellung überschreibt den aktuellen Stand. Vorher am besten ein frisches Backup herunterladen.")}
        </div>
      </Sec>

      <Sec n="🔐" t="ADMINISTRATOR — DASHBOARDS ZURÜCKSETZEN"
        sub="Leert alle operativen Tabellen, Protokolle, Verläufe und Benachrichtigungen. Einsatzplanung, Stammdaten, Einstellungen, Dispo-Profile, Fahrzeuge, Material-Inventar und QR-Einstellungen bleiben erhalten. Vorher wird automatisch ein Wiederherstellungs-Backup erstellt.">
        <div className="mat-admin-danger">
          <div className="kf-lt-akt" style={{flexWrap:"wrap",gap:8}}>
            <button className="btn-mini red" disabled={bkBusy} onClick={alleDashboardsLeeren}>{tt("Alle Dashboards zurücksetzen")}</button>
            <button className="btn-mini red" disabled={bkBusy} onClick={baustellenWaisenLeeren}>{tt("Verwaiste Baustellendaten löschen")}</button>
            <button className="btn-mini red" disabled={bkBusy} onClick={protokolleLeeren}>{tt("Nur Protokolle leeren")}</button>
            <span className="fns">{tt("Der Administrator kann alle operativen Inhalte löschen und den vorherigen Stand aus dem automatischen Backup wiederherstellen.")}</span>
          </div>
          {resetAudit.length>0&&<details className="hint" style={{marginTop:9}}><summary>{tt("Protokoll der Zurücksetzungen")} ({resetAudit.length})</summary>
            {resetAudit.slice().reverse().map((a)=><div className="fns" key={a.id}>{tsOderStrich(a.ts)} · <b>{a.wer}</b> · {a.grund} · {a.bereiche} {tt("Bereiche")}</div>)}</details>}
        </div>
      </Sec>
    </div>
  );
}

// Petites primitives locales (mêmes classes que le reste de l'app).
function Sec({ n, t, sub, children, actions }) {
  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{n}</span><span className="sec-t">{tt(t)}</span>
        {actions && <span className="sec-act">{actions}</span>}</div>
      {sub && <div className="sec-sub">{tt(sub)}</div>}
      <div className="sec-b">{children}</div>
    </section>
  );
}
function Kpi({ l, v, c }) {
  return (
    <div className="kpi"><div className="ka" style={{ background: c || C.ink }} />
      <div className="kpi-row"><div className={"kv" + (String(v ?? "").length > 10 ? " long" : "")} style={{ color: c || C.ink }}>{v}</div></div>
      <div className="kl">{tt(l)}</div></div>
  );
}
function Empty({ children }) {
  return <div className="empty">{typeof children === "string" ? tt(children) : children}</div>;
}
