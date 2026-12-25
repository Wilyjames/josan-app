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
//  03.09.2026 — PROPRIETAIRE TRANCHE (Q3) : les DEUX boutons rouges de la carte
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
import { useEffect, useMemo, useState } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx"; import { DIAG_BACKFILL_TABLES_AN } from "../../../lib/diagBackfillSchalter.js"; import { backfillInPhasenGeschuetzt } from "../backfill.js";   // audit2 perf P2 : 0,2 kB + sa logique pure, statiques dans le chunk de l'écran
import { tt } from "../../../i18n.js"; import { fixGros2An } from "../../../lib/fixGros2.js";   // M3 fix-gros2 (08.12)
// 03.09.2026, agents — l'horodatage de la trace vient désormais du formateur
// de la maison (dates.js l.141-144 : « jamais un jour/mois sans année, jamais
// l'heure du navigateur d'un Mitarbeiter en déplacement »).
import { tsLabel } from "../../../lib/format.js";
import { frage } from "../../../lib/frage.js"; import { wiederherstellenMitRueckfrage, OHNE_RUECKWEG_NICHTS } from "../wiederherstellungRueckfrage.js"; import { speicherMitWarnung, abbruchQuittieren, dateiFehlerMelden, fotoZeit, geraetZusatz } from "../sicherungHilfen.js";   // H3 : la seconde confirmation « Kein Rückweg möglich »
import { C } from "../../../styles.js";
import { MEM, DEMO, modus, dualSchreiben, sGet } from "../../../lib/storage.js";
import { supabase } from "../../../supabase.js";
import { kanalZustand } from "../../../lib/kanalstatus.js";
// 03.09.2026, agents (R26 · A7/A13) : la ligne du toast du Werksreset — logique
// pure, hors de l'écran (Wortlaut 44), bancée dans src/lib/__tests__.
import { werksresetToastZeile } from "../../../lib/resetMeldung.js";
import { useLeitstand } from "../../kraftstoff/hooks.js";
// Bloc 6 (Wortlaut 41/42) : les deux interrupteurs du master.
import { istGlobalDemo } from "../../../lib/storage.js"; import DivergenzAufheben from "./DivergenzAufheben.jsx"; import { wirksameLesequelle, kvKopieAus, lesequelleHinweis } from "../lesequelle.js"; import { schalterGesperrt, GESPERRT_TEXT } from "../../../lib/gesperrteSchalter.js";   // M1.ba-08 11.11 : Audit K4 30 #6, G29 (30 #1, #2, #11) — posés sur une ligne existante (fichier cité par numéro)
import { globalDemoAktivieren, globalDemoDeaktivieren, werksReset, WERKSRESET_BACKUP_KEY } from "../../demo/global.js"; import { nichtGelesenHinweis } from "../nichtGelesenMagazine.js"; import { werksResetNichtGelesenText } from "../../demo/werksResetSicher.js";   // H3 · tour 6
import { useVerwaltung } from "../../verwaltung/hooks.js"; import DiagnoseZwillingPanel from "../../zwillingRegler/verhalten/DiagnoseZwilling.jsx";   /* Z1 F5b (13.12) : Frische der Messungen, Fehler, Vorhersage gegen Ist — clé zwilling:modul_verhalten_1213 (AUS : rien) */
import { useUnbestaetigt } from "../../bestaetigung/hooks.js";
import { belegFehlt } from "../../kraftstoff/logic.js"; import { wartendeAntraegeVon } from "../../../lib/antraegeWarten1225.js";
import { laeuftAbListe } from "../../verwaltung/logic.js";
import { lnManagementListe, arbeitsliste } from "../../ln/management.js"; import { useLnDokumente } from "../../ln/useLnDokumente1225.js";
import { getFehler, clearFehler, aufFehler, DIAG_MAX } from "../errorLog.js"
import { backupHerunterladen, backupWiederherstellen, backupPruefen, dashboardsZuruecksetzen, dashboardResetAudit,
  letztesResetBackup, letztesResetBackupWiederherstellen, adminProtokolleLoeschen,
  // 04.09.2026 — une restauration s'annule : la photo d'avant, et le retour.
  vorWiederherstellungBackup, letzteWiederherstellungRueckgaengig,
  // 05.09.2026, S94 — la coupure d'une restauration se DIT encore après le toast.
  abgebrocheneWiederherstellung, wiederherstellungAbbruchQuittieren,
  // 25.09.2026 — et le chemin de retour PERDU se dit, lui aussi : un filet
  // absent ne se voit par aucun symptôme, le bouton manquant étant justement
  // ce qui manque.
  verlorenerRueckweg,
  // 05.09.2026, S13 — le point de restauration posé avant la réouverture d'un
  // mois de paie clos : le geste avait un filet neuf, il lui fallait un lecteur.
  vorMonatOeffnenBackup,
  // 05.09.2026, S93 — un refus de restauration laisse sa ligne, comme les gestes
  // qui aboutissent : « aucune trace des refus dans le Verlauf » est une des
  // signatures d'échec nommées par le scénario.
  backupAbgelehnt,
  // 05.09.2026, S100 — la DATE de la dernière photo volontaire, lue au Verlauf.
  letzteBackupSpur } from "../../../lib/backup.js";
import { verwaisteBaustellendatenBereinigen, verwaisteBaustellenFinden } from "../../../lib/baustelleCascade.js"; import { vorMonatOeffnenBackupKopf, vorMonatOeffnenBackupVoll, letztesResetBackupKopf, sicherungNurKopfAn } from "../../../lib/perf/sicherungKopf.js";   // SAUVEGARDE-PERF (19.11.2026) : perf:sicherung_nur_kopf_1119 (AUS)
import {
  STUFE, schlimmsteStufe, supabaseSpeicherStatistik, fmtBytes,
  anomalienKarten, anomalienGesamt, anomalienNachStufe, fehlerZusammenfassung, synchroStatus,
} from "../logic.js";
// Konzept Optimierung 08.08 §13.2 — les douze contrôles (onze au concept,
// plus la marque de divergence décidée le 24.09) + le partage
// technique / métier.
import { diagnose, reparaturPlan } from "../../../lib/diagnose.js";
import { fehlerKlartext } from "../../../lib/fehlerKlartext.js";   // Q9 (13.12) : l'original reste en console (letzteRohfehler)
import { diagnoseDaten, syncFehlerAusJournal, kostenFuerDiagnose, rollenFuerDiagnose,
  referenzenFuerDiagnose, meldungenFuerDiagnose, gueltigeZieleFuerDiagnose, kontenLeseHinweis,
  aktionenFuerDiagnose, aktionenQuelleFuerDiagnose, divergenzFuerDiagnose } from "../sammler.js";
// 17.09.2026 — les trois contrôles qui n'avaient jamais reçu leurs données
// lisent les MÊMES sources que les écrans qui en répondent : le modèle de coûts
// de la statistique, le parc du Fuhrpark, la liste des accès de l'Administrator.
import { useStatistik } from "../../statistik/hooks.js";
import { useFuhrpark } from "../../fuhrpark/hooks.js";
// 04.09.2026, ronde ABC — les trois lectures qui n'avaient pas d'écran :
// Sentinelle (les constats, dont le centime de la paie), Datei-Integrität
// (l'invariant du R21) et la Warteschlange (ce qui n'est pas parti).
import SystemLupe from "./SystemLupe.jsx"; import SystemLage from "./SystemLage.jsx";
// 11.09.2026 — ORDRE DE PROPRIETAIRE : les deux registres du cahier V10 (§16,
// blocs BF et BE) doivent EXISTER et se LIRE À L'ÉCRAN, par le Master. Ils
// sont produits au banc et déposés dans src/diagnose/*.json ; ces deux
// sections les affichent, sans rien recalculer.
import GateSweepTafel from "./GateSweepTafel.jsx"; import WarteschlangeTafel from "./WarteschlangeTafel.jsx"; import ClientFehlerTafel from "./ClientFehlerTafel.jsx"; import { darfUebersicht } from "../clientFehler.js";   // H2-bis · 6
// 24.09.2026 — le MÊME registre que le tableau ci-dessous : le contrôle ⑥ et
//  la surface qui le montre lisent un seul fichier, jamais deux vérités.
import { useRegister } from "../registerLaden.js";   // PERF 03.11.2026 : le registre du Gate Sweep (2,7 Mo) se lit à la demande, plus dans le JavaScript de l'écran
// clause 520 : la porte qui retire une cloche, la MEME que les sentinelles.
import { notificationsRepository } from "../../notifications/repository.js";
import { useDispoPraesenz } from "../../dispoteam/hooks.js"; import { praesenzDiagnose, PRAESENZ_KANAL } from "../../dispoteam/logic.js";

// 05.09.2026, ronde PREMIUM — LA TEINTE DU FEU EST UNE CLASSE, PLUS UNE
// COULEUR EN LIGNE. `farbe` reste (bordure, fond doux : deux propriétés que
// le feu compose avec `soft`), mais tout ce qui n'était QUE `color:` passe par
// `klasse` : la feuille de style décide, le thème sombre suit, et le JSX ne
// transporte plus de valeur peinte.
const AMPEL = {
  ok: { farbe: C.green, soft: C.greenSoft, ic: "🟢", label: "OK", klasse: "ampel-gruen" },
  warn: { farbe: C.amber, soft: C.amberSoft, ic: "🟠", label: "Achtung", klasse: "ampel-amber" },
  kritisch: { farbe: C.red, soft: C.redSoft, ic: "🔴", label: "Kritisch", klasse: "ampel-rot" },
};
// M3 fix-gros2 n°29 (08.12, sous read_from doku:fix_gros2_1208) : bordure et fond doux en jetons de thème — en sombre, plus de plaque claire.
const AMPEL_JETON = {
  ok: { ...AMPEL.ok, farbe: "var(--st-ok)", soft: "var(--st-ok-fl)" },
  warn: { ...AMPEL.warn, farbe: "var(--st-warn)", soft: "var(--st-warn-fl)" },
  kritisch: { ...AMPEL.kritisch, farbe: "var(--st-gefahr)", soft: "var(--st-gefahr-fl)" },
};
const ampel = (s) => (fixGros2An() ? (AMPEL_JETON[s] || AMPEL_JETON.ok) : (AMPEL[s] || AMPEL.ok));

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
      <div className="dg-card-top" style={{ "--dg-soft": a.soft }}>
        <span className="dg-card-ic">{ic}</span>
        <span className="dg-card-t">{tt(titel)}</span>
        <span className={"dg-ampel " + a.klasse}>{a.ic} {tt(a.label)}</span>
      </div>
      <div className="dg-card-b">
        {wert != null && <div className={"dg-card-v " + a.klasse}>{wert}</div>}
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

/** LES RÉPARATIONS QUI ONT VRAIMENT UNE PORTE (clause 520, 08.10.2026).
 *
 *  Une entrée par contrôle, et seulement quand le geste existe DÉJÀ
 *  ailleurs : on ne fabrique pas une seconde mécanique de suppression pour
 *  l'écran de diagnose. `meldungen_ohne_empfaenger` passe par
 *  `zurueckziehenAlle`, la même porte que les sentinelles emploient pour
 *  retirer une cloche périmée.
 *
 *  POURQUOI UNE LISTE ET PAS UN « SI TECHNIQUE ALORS BOUTON » : la classe
 *  « technique » dit la NATURE du constat, pas qu'une porte existe. Les
 *  autres constats techniques (synchro à rejouer, clés à renommer, format
 *  ancien à migrer) n'ont pas de geste sûr en un clic ; leur promettre un
 *  bouton serait refaire la faute qu'on corrige ici. */
const REPARATUREN = {
  meldungen_ohne_empfaenger: {
    titel: "Diese Benachrichtigungen zurückziehen — sie erreichen niemanden",
    frage: "Diese Benachrichtigungen erreichen niemanden. Zurückziehen?",
    lauf: (ids) => notificationsRepository.zurueckziehenAlle(ids),
  },
};

function AutoPruefung({ befunde, toast, kontenGrund = null, nurLesen = false }) {   // M3 fix-gros2 n°11 : `nurLesen` grise la réparation seule
  const [detail, setDetail] = useState(null);
  const [repariert, setRepariert] = useState("");
  if (!befunde) return null;
  const plan = reparaturPlan(befunde);

  /** LA RÉPARATION DEMANDE SON OUI. Retirer des cloches est une écriture
   *  qu'on ne défait pas : la question se pose AVANT, et elle dit combien. */
  const reparieren = async (b) => {
    const r = REPARATUREN[b.pruefung];
    if (!r || repariert) return;
    const ids = (b.betroffen || []).filter(Boolean);
    if (!ids.length) return;
    // Chaîne 15 : la boîte de la maison, pas la fenêtre système (n°124) ;
    // invisible en WebView native, elle ne dirait pas ce qu'on perd.
    if (!await frage({ titel: tt(r.frage), text: `${ids.length} ${tt("Einträge")}`,
      details: tt(r.titel), gefahr: true, okLabel: tt("Zurückziehen") })) return;
    setRepariert(b.pruefung);
    try {
      const res = await r.lauf(ids);
      const n = (res && res.entfernt) || 0;
      toast && toast(n
        ? `✓ ${n} ${tt("zurückgezogen")}`
        : `⛔ ${tt("Nichts zurückgezogen — nichts wurde geschrieben.")}`, n ? undefined : "err");
    } catch (e) {
      toast && toast("⛔ " + tt((e && e.message) || "Nicht möglich"), "err");
    } finally {
      setRepariert("");
    }
  };
  const gA = ampel(befunde.probleme.some((b) => b.schwere === "fehler") ? "kritisch"
    : befunde.probleme.length ? "warn" : "ok");
  return (
    <section className="sec" data-anker="dg.pruefungen">
      <div className="sec-h"><span className="sec-n">{secIkone("🔎")}</span>
        <span className="sec-t">{tt("AUTOMATISCHE PRÜFUNGEN")}</span>
        <span className="sec-act"><span className="kf-chip" style={{ background: gA.soft, color: gA.farbe }}>
          {gA.ic} {tt(befunde.text)}</span></span>
      </div>
      <div className="sec-b">
        <div className="hint">{tt("Technische Befunde lassen sich gefahrlos reparieren. Fachliche NIE automatisch — dahinter steht immer eine Entscheidung, die jemand verantworten muss.")}</div>
        <div className="kf-liste dg-liste">
          {befunde.befunde.map((b) => (
            <div key={b.pruefung} data-pruefung={b.pruefung}
              className={"kf-item " + (b.schwere === "fehler" ? "rot"
                : b.schwere === "warnung" ? "orange" : "gruen")}>
              <div className="kf-item-h">
                <b className="kf-item-t" title={b.herkunft || undefined}>{SCHWERE_ICON[b.schwere]} {tt(b.text)}{geraetZusatz(b.pruefung, DEMO) && <span className="fns"> · {tt(geraetZusatz(b.pruefung, DEMO))}</span>}</b>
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
              {/* 08.10.2026 · WORTLAUT 519 — UN ÉCRAN QUI NOMME UNE RÉPARATION
                  DOIT POUVOIR LA FAIRE. Proprietaire, capture à l'appui : « 2
                  Benachrichtigung(en) erreichen niemanden — TECHNISCH
                  REPARIERBAR — → entfernen ». Le mot « entfernen » était un
                  simple `span` : l'écran classait le constat comme réparable,
                  nommait le geste, et n'offrait aucun moyen de le faire. Pire,
                  `reparaturPlan` calcule depuis toujours la liste `sofort` de
                  ce qui se répare tout de suite, et SEUL son texte était
                  affiché. Un plan qu'on montre et qu'on n'exécute pas est une
                  promesse.
                  LE BOUTON N'APPARAÎT QUE LÀ OÙ UNE PORTE EXISTE (voir
                  REPARATUREN) : ailleurs la phrase reste un conseil, et c'en
                  est un honnête. Mieux vaut un conseil sans bouton qu'un
                  bouton sans porte. */}
              {b.aktion && (
                <div className="kf-item-z dg-aktion">
                  <span>→ {tt(b.aktion)}</span>
                  {REPARATUREN[b.pruefung] && b.betroffen.length > 0 && (
                    <button type="button" className="btn-ghost sm no-print"
                      data-anker="dg.reparieren"
                      data-testid={"dg-reparieren-" + b.pruefung}
                      disabled={repariert === b.pruefung || nurLesen}
                      title={tt(REPARATUREN[b.pruefung].titel)}
                      onClick={() => reparieren(b)}>
                      {repariert === b.pruefung ? tt("läuft …") : tt("Jetzt reparieren")}
                    </button>
                  )}
                </div>
              )}
              {detail === b.pruefung && (
                <div className="kf-item-g dg-log">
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
          <div className="hint dg-teil">
            ⓘ {tt("Nicht geprüft (keine Daten geladen)")}: {befunde.nichtGeprueft.join(", ")}
          </div>
        )}
        {kontenGrund && (
          <div className="hint orange dg-teil" role="status" data-testid="dg-konten-grund">🔒 {tt(kontenGrund)}</div>
        )}
        {/* 06.09.2026, S100 (KONF2) — L'HOMONYME. Cette ligne partage sa
            classe avec la carte Datensicherung du bas de page et la précède
            dans le DOM : c'est elle que tout sélecteur de classe attrapait.
            Elle porte son nom à son tour, pour que la collision ne puisse
            plus se rejouer en silence. */}
        <div className="kf-item-z dg-teil" data-testid="dg-plan-text"><span className="fns">{tt(plan.text)}</span></div>
      </div>
    </section>
  );
}

export default function DiagnoseView(props) {
  const { gate: GATE_SWEEP } = useRegister();   // null tant qu'il n'est pas lu : ⑥ reste « nicht geprüft »
  const fix = fixGros2An();   // M3 fix-gros2 (08.12) : read_from["doku:fix_gros2_1208"] — AUS = l'écran d'avant
  const nl = fix && !!props.nurLesen; const nlGrund = nl ? tt("Nur Ansicht — ändern kann hier nur der Administrator") : undefined;   // n°11 : sous l'interrupteur, le fieldset ne grise plus TOUT — chaque geste d'écriture porte `nl`
  const [resetAudit,setResetAudit]=useState([]);
  const [resetBackup,setResetBackup]=useState(null);
  // L'etat d'AVANT la derniere restauration — tant qu'il existe, le retour est
  // offert. Sans lui, `Aus Datei wiederherstellen` etait une porte a sens unique.
  const [vorWh,setVorWh]=useState(null);
  // 05.09.2026, S94 — LA COUPURE QUI SURVIT AU TOAST. Une restauration coupee
  // (disque plein, collision) laisse la maison a moitie restauree : le toast
  // d'erreur s'efface en quelques secondes et un F5 ne trouvait plus rien qui
  // le dise. Le bandeau ci-dessous la rend tant qu'aucune restauration n'a
  // abouti (lib/backup.js, WIEDERHERSTELLUNG_ABBRUCH_KEY).
  const [whAbbruch,setWhAbbruch]=useState(null);
  const [vrWeg,setVrWeg]=useState(null);
  // 05.09.2026, S100 — LA PHOTO VOLONTAIRE ET SA DATE. Le tableau d'impact du
  // scenario lit ici « la DATE de la photo A, pas la clé » : la trace du geste
  // existait au Verlauf depuis la ronde ABC, elle n'avait pas de lecteur
  // (lib/backup.js `letzteBackupSpur`). Rien n'est écrit — on relit.
  const [letztesBk,setLetztesBk]=useState(null);
  // 05.09.2026, S13 — LE FILET DE LA RÉOUVERTURE D'UN MOIS CLOS. Le dépôt
  // photographie désormais la maison avant de rouvrir un mois de paie
  // (abschluss/repository.js → `monatOeffnenSicherung`) ; sans cette ligne, le
  // point de restauration existerait sans que personne puisse le dater ni y
  // revenir — exactement le défaut que le scénario nomme.
  const [vorMonat,setVorMonat]=useState(null); const vorMonatVoll = () => vorMonatOeffnenBackupVoll(vorMonat);   // SAUVEGARDE-PERF : sous perf:sicherung_nur_kopf_1119, la photo entière ne se lit qu'au clic
  // S108-3 (BUGS-947) : quatre de ces lectures n avaient pas de `.catch`, la ou
  //  leurs voisines en ont un. Une panne de magasin devenait une promesse
  //  rejetee sans preneur (bruit dans la console, et rien d autre), et la carte
  //  gardait son etat par defaut sans le dire. Le filet est le meme que celui
  //  des voisines : la carte reste a son etat, et elle n emporte pas l ecran.
  useEffect(()=>{dashboardResetAudit().then(setResetAudit).catch(()=>{});
    if (sicherungNurKopfAn()) letztesResetBackupKopf().then(setResetBackup).catch(()=>{}); else letztesResetBackup().then(setResetBackup).catch(()=>{});   // SAUVEGARDE-PERF (19.11.2026) : EIN = la tête seule
    vorWiederherstellungBackup().then(setVorWh).catch(()=>{});
    abgebrocheneWiederherstellung().then(setWhAbbruch).catch(()=>{});
    verlorenerRueckweg().then(setVrWeg).catch(()=>{});
    if (sicherungNurKopfAn()) vorMonatOeffnenBackupKopf().then(setVorMonat).catch(()=>{}); else vorMonatOeffnenBackup().then(setVorMonat).catch(()=>{});   // SAUVEGARDE-PERF (19.11.2026) : EIN = la tête seule
    letzteBackupSpur().then(setLetztesBk).catch(()=>{});},[]);
  const { week, lnState, mitarbeiter, antraege, toast } = props;
  const [bump, setBump] = useState(0);
  const [serverSpeicher, setServerSpeicher] = useState({ status: "laedt", daten: null, fehler: "" });

  useEffect(() => {
    let lebt = true;
    supabase.rpc("app_speicher_statistik").then(({ data, error }) => {
      if (!lebt) return;
      if (error) {
        setServerSpeicher({ status: "fehler", daten: null, fehler: error.message ? fehlerKlartext(error.message) : "Server nicht erreichbar" });
        return;
      }
      setServerSpeicher({ status: "ok", daten: supabaseSpeicherStatistik(data), fehler: "" });
    }).catch((error) => {
      if (lebt) setServerSpeicher({ status: "fehler", daten: null,
        fehler: fehlerKlartext(error?.message || "Server nicht erreichbar") });
    });
    return () => { lebt = false; };
  }, [bump]);

  // ---- Sources d'anomalies : mêmes hooks/logic que le coin todo (source unique) ----
  const lt = useLeitstand({ enabled: true });
  const vw = useVerwaltung();
  const ub = useUnbestaetigt(week, { waState: props.waState }), lnKoepfe = useLnDokumente();
  // 17.09.2026 — LES DONNÉES DES CONTRÔLES ①, ④ ET ⑪.
  //  · le modèle de coûts réglé (statistique) : sans lui, un coût pauschal
  //    passerait pour « sans chantier » ;
  //  · le parc : véhicules, affectations ouvertes ;
  //  · les accès : la liste que l'écran des accès demande à la fonction de
  //    bord `admin-accounts` — la même, pas une seconde vérité. Cet écran
  //    n'est routé que pour l'Administrator (App.jsx), qui a ce droit. Un
  //    échec de lecture laisse `konten` à null : le contrôle se dit alors
  //    « nicht geprüft » au lieu de passer pour vert.
  const st = useStatistik();
  const fp = useFuhrpark();
  const [konten, setKonten] = useState(null);
  const [kontenGrund, setKontenGrund] = useState(null);   // r33 E3 : warum die Konten-Liste fehlt (kontenLeseHinweis)
  useEffect(() => {
    let lebt = true;
    // Sans client, `konten` reste ce qu'il est (null au départ) : le contrôle
    // se dira non exécuté. Aucun setState synchrone dans l'effet.
    if (!supabase || !supabase.functions) return undefined;
    supabase.functions.invoke("admin-accounts", { body: { action: "list" } })
      .then(({ data, error }) => {
        if (!lebt) return;
        setKonten(!error && data && Array.isArray(data.profiles) ? data.profiles : null);
        setKontenGrund(kontenLeseHinweis(error, data));
      })
      .catch((e) => { if (lebt) { setKonten(null); setKontenGrund(kontenLeseHinweis(e || { status: 0 })); } });
    return () => { lebt = false; };
  }, [bump]);

  // 24.09.2026 — LES DONNÉES DU CONTRÔLE ⑤ (« Meldungen ohne Empfänger »).
  //  Il se disait « nicht geprüft » depuis toujours, au motif que la cloche est
  //  par profil. C'était vrai de `list(who)`, qui ne rend que ce qui revient à
  //  UNE personne ; c'était faux du magasin, où toutes les cloches vivent dans
  //  un seul tableau qui porte leurs adresses. On le lit par la porte de la
  //  maison, pas dans la photo du localStorage : cette photo est un CACHE, et
  //  un contrôle qui conclurait « tout va bien » sur un cache serait un faux
  //  vert de plus.
  //  L'import est DYNAMIQUE et c'est voulu : `notifications/repository.js` est
  //  déjà chargé par presque tous les autres modules, on ne lui ajoute pas une
  //  arête statique depuis un écran réservé au seul Administrator.
  // 24.09.2026 — ⑫ LA MARQUE DE DIVERGENCE, décidée par Proprietaire.
  //  On lit la TABLE et non `divergenz_offen()`, qui ne rend qu'un booléen :
  //  un écran qui dirait « divergence ouverte » sans le motif ni la date
  //  n'aiderait personne à décider, et inviterait même à lever la marque sans
  //  savoir ce qu'on signe. `select` sur cette table est ouvert au compte
  //  connecté depuis la migration du 12.09.
  //  Pas de `.catch` sur le constructeur : il porte `then` et rien d'autre
  //  (n°447). Une lecture qui échoue laisse `null` : contrôle non exécuté.
  const [divergenzRoh, setDivergenzRoh] = useState(null);
  useEffect(() => {
    let lebt = true;
    (async () => {
      try {
        if (!supabase || !supabase.from) return;
        const { data, error } = await supabase.from("divergenz_marken")
          .select("id, gesetzt_am, geste, wer, grund, aufgehoben_am").is("aufgehoben_am", null)
          .order("gesetzt_am", { ascending: true }).limit(200);   // S-INDEX-18 : seules les ouvertes, la plus ancienne d'abord (« seit » juste au-delà de 200)
        if (lebt) setDivergenzRoh(!error && Array.isArray(data) ? data : null);
      } catch { if (lebt) setDivergenzRoh(null); }
    })();
    return () => { lebt = false; };
  }, [bump]);

  const [meldungenRoh, setMeldungenRoh] = useState(null);
  useEffect(() => {
    let lebt = true;
    (async () => {
      try {
        const [{ KV_NOTIF_V2_KEY, notificationsRepository }, { kvAus }] = await Promise.all([import("../../notifications/repository.js"), import("../../../data/backendFlag.js")]);
        const roh = kvAus("notifications") ? await notificationsRepository.meldungenVomTyp() : await sGet(KV_NOTIF_V2_KEY, null);   // E 29.10 : unter kvAus die Tabelle
        if (lebt) setMeldungenRoh(Array.isArray(roh) ? roh : null);
      } catch { if (lebt) setMeldungenRoh(null); }
    })();
    return () => { lebt = false; };
  }, [bump]);

  const anomalien = useMemo(() => {
    const anfragen = lt.anfragen || [];
    const belegeFehlen = anfragen.filter((a) => a.status !== "eingereicht" && belegFehlt(a)).length;
    const dokListe = laeuftAbListe(vw.maDokumente, vw.dokumentTypen, mitarbeiter || []);
    const dokAblauf = dokListe.filter((d) => d.status !== "abgelaufen").length;
    const dokAbgelaufen = dokListe.filter((d) => d.status === "abgelaufen").length;
    const lnListe = week ? lnManagementListe(week, lnState || {}, null, lnKoepfe) : [];
    const lnOffen = arbeitsliste(lnListe).filter((e) => e.lnStand === "fehlt").length;
    const antraegeOffen = wartendeAntraegeVon(antraege).length;
    return anomalienKarten({
      belegeFehlen, dokAblauf, dokAbgelaufen, lnOffen,
      schichtUnbestaetigt: ub.badge || 0, antraegeOffen,
    });
  }, [lt.anfragen, vw.maDokumente, vw.dokumentTypen, week, lnState, lnKoepfe, mitarbeiter, ub.badge, antraege]);

  // ---- Fehler-Journal (a + e) ----
  //  S108-4 : le journal previent ses lecteurs (`aufFehler`), et ce compteur
  //  porte l arrivee jusqu au `useMemo` d en dessous. L abonnement se pose une
  //  fois et se retire avec l ecran.
  const [fehlerTakt, setFehlerTakt] = useState(0);
  useEffect(() => aufFehler(() => setFehlerTakt((t) => t + 1)), []);
  // `bump` force la relecture du journal en mémoire lors de « neu prüfen ».
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const schnappschuss = useMemo(() => speicherSnapshot(), [bump]);
  // S108-4 (BUGS-947) : le journal ne se relisait qu a « neu pruefen » (ou a un
  //  autre `bump`). Une erreur capturee PENDANT que l ecran est ouvert restait
  //  donc invisible — et c est l ecran qu on ouvre exactement pour la voir, en
  //  reproduisant la panne. Le journal previent desormais ses lecteurs
  //  (`aufFehler`, errorLog.js) et la carte se relit a l arrivee.
  //  Les deux dependances sont VOULUES et ne sont pas lues dans le corps : ce
  //  sont les deux signaux « relis le journal » — le bouton, et l arrivee.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fehler = useMemo(() => getFehler(), [bump, fehlerTakt]);
  const zus = useMemo(() => fehlerZusammenfassung(fehler), [fehler]);
  const nurFehler = fehler.filter((e) => e.typ === "fehler");

  // ---- Speicher/Quota (c) ----
  const speicher = useMemo(() => {
    const st = speicherMitWarnung(schnappschuss, fehler);   // revue 11.11 (F05) : la photo de « neu prüfen », plus une relecture du localStorage à chaque erreur arrivée
    // Une alerte mémoire seedée (Wächter/Demo) élève au minimum le niveau à warn (dans speicherMitWarnung, sicherungHilfen.js).
    return st;
    // `schnappschuss` porte déjà le signal `bump`.
    // (les deux dépendances sont lues dans le corps)
  }, [schnappschuss, fehler]);

  // ---- Synchro (d) ----
  const dispoPraesenz = useDispoPraesenz();
  const backend = (() => {
    if (DEMO) return "kv";
    try { return dualSchreiben() ? "dual" : "kv"; } // le drapeau de recette est purgé au démarrage
    catch { return "kv"; }
  })();
  // Wortlaut 531 : la carte lit enfin le canal temps réel (lib/kanalstatus.js).
  const sync = synchroStatus({ mode: modus(), demo: DEMO, backend, letzteMessung: new Date().toISOString(),
    kanal: kanalZustand("app_state_rt") });
  const praesenzZeile = praesenzDiagnose(kanalZustand(PRAESENZ_KANAL), dispoPraesenz);   // 03.11 : la présence Dispo-Team se lit ici

  const anzahlAnomalien = anomalienGesamt(anomalien);
  // n°172 : le compte doit distinguer ce qui est CRITIQUE de ce qui est un
  // avertissement — c'est le critique qui allume le rouge de l'encadré.
  const stufen = anomalienNachStufe(anomalien);
  const warnStufe = schlimmsteStufe(anomalien.map((k) => k.stufe));

  // ---- §13.2 : les douze auto-contrôles, sur ce qui est réellement chargé.
  //      Ce qui n'est pas lisible n'est PAS transmis : la diagnose répond
  //      alors « nicht geprüft » au lieu de « en ordre ».
  const autoPruefung = useMemo(() => {
    const snap = speicherSnapshot();
    // 17.09.2026 — ① références du parc, ④ coûts par leur règle EFFECTIVE,
    // ⑪ rôles des accès. Chaque helper rend null tant que sa source n'est
    // pas lue : le contrôle reste alors « nicht geprüft », jamais vert.
    const verweise = referenzenFuerDiagnose({
      fahrzeuge: fp && !fp.laedt ? fp.fahrzeuge : null,
      zuordnungen: fp ? fp.zuordnungen : null,
      mitarbeiter: props.data && props.data.stammdaten ? props.data.stammdaten.mitarbeiter : null,
    });
    const daten = diagnoseDaten({
      schluessel: Object.keys(snap),
      istProd: !DEMO && !istGlobalDemo(),
      weeks: props.data && props.data.weeks,
      // 24.09.2026 — ⑤ enfin alimenté. Les adresses valides exigent LES DEUX
      //  sources (salariés et comptes) : sans les comptes, toute adresse
      //  `konto:<id>` passerait pour morte et le contrôle accuserait l'app
      //  d'un défaut né d'une lecture manquée.
      meldungen: meldungenFuerDiagnose(meldungenRoh),
      gueltigeZiele: gueltigeZieleFuerDiagnose({
        mitarbeiter: props.data && props.data.stammdaten ? props.data.stammdaten.mitarbeiter : null,
        konten,
      }),
      // 24.09.2026 — ⑥ alimenté par le registre du Gate Sweep, qui est DÉJÀ
      //  importé par cet écran (le tableau plus bas le montre) : aucune
      //  lecture de plus, et une seule vérité pour les deux surfaces.
      aktionen: aktionenFuerDiagnose(GATE_SWEEP),
      aktionenQuelle: aktionenQuelleFuerDiagnose(GATE_SWEEP),
      divergenz: divergenzFuerDiagnose(divergenzRoh),
      kosten: vw && !vw.laedt ? kostenFuerDiagnose(vw.kostenPositionen, st && st.einstellungen) : null,
      referenzen: verweise ? verweise.referenzen : null,
      vorhandeneIds: verweise ? verweise.vorhandeneIds : null,
      rollen: rollenFuerDiagnose(konten),
      // 13.09.2026 — ce champ ne partait QUE s'il portait au moins une erreur,
      // et le contrôle ⑧ se disait « nicht geprüft » sur un journal pourtant
      // lu, qui répondait zéro. Zéro est une mesure : la règle (et la nuance
      // du journal illisible, qui rend `null`) vit dans le sammler.
      syncFehler: syncFehlerAusJournal(fehler),
    });
    return diagnose(daten);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bump, fehler, props.data, vw.kostenPositionen, vw.laedt, st.einstellungen, fp.fahrzeuge, fp.zuordnungen, fp.laedt, konten, meldungenRoh, divergenzRoh, GATE_SWEEP]);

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
      details: tt("Idempotent — kann mehrfach laufen. Phase 1 läuft nur, wenn die Lesequelle der Planung „kv“ ist; sonst startet nichts."), okLabel: tt("Befüllen") })) return;
    setBfBusy(true); setBfErgebnis(null);
    try {
      const { supabase } = await import("../../../supabase.js");
      // 01.10.2026 · PLAN-42, fiche 25 : UNE phase par appel. « alle » en un seul
      // appel dépassait le délai du serveur (150 s) puis sa limite de ressources.
      // 30.10 · K3-DIAG-BACKFILL : phase 1 seulement sous read_from.planung = "kv" LUE ICI (PRÜFER-24 #43 6510523788, Hinweis 1 + 4).
      // (backfillInPhasenGeschuetzt : import statique en tête — audit2 perf P2)
      const { edgeFehler, leseReadFrom } = await import("../../../data/backendFlag.js");
      // (DIAG_BACKFILL_TABLES_AN : import statique en tête — audit2 perf P2)
      const r = await backfillInPhasenGeschuetzt(
        (phase) => supabase.functions.invoke("backfill", { body: { phase } }),
        { fehlerText: edgeFehler, tablesWeiter: DIAG_BACKFILL_TABLES_AN,
          lesePlanung: async () => (await leseReadFrom()).planung });
      // Les compteurs atteints AVANT un échec s'affichent, avec le statut :
      // l'écran ne dit « ✓ » que pour « fertig ».
      setBfErgebnis({ status: r.status, meldung: r.meldung, stats: r.stats });
      if (!r.ok) throw new Error(r.meldung);
      toast && toast("✓ " + tt("Backfill abgeschlossen"));
    } catch (e) { toast && toast(tt(e.message || "Backfill fehlgeschlagen"), "err"); }
    setBfBusy(false);
  };

  // ---- Levier d'équipe (24.07) : lecture kv|tables par domaine (app_config
  //      read_from). Écriture protégée par la RLS (config.write = Admin/GF).
  const [rfBusy, setRfBusy] = useState(false);
  const [rfMap, setRfMap] = useState(null);
  const [rfVeraltetFn, setRfVeraltetFn] = useState(null);   // K1-BAU-ZEILE-B : tablesWeicheVeraltet, chargé avec la carte
  const rfVeraltet = (d) => (rfVeraltetFn ? rfVeraltetFn(d) : ["chat", "kraftstoff", "ln"].includes(d));
  const rfLaden = async () => {
    if (DEMO) { toast && toast(tt("Im Demo-Modus nicht verfügbar"), "warn"); return; }
    setRfBusy(true);
    try {
      const { leseReadFrom, tablesWeicheVeraltet } = await import("../../../data/backendFlag.js");
      setRfVeraltetFn(() => tablesWeicheVeraltet);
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
      const pr = { ...p, jwt: j }; setRfPruef(pr); setRfBusy(false); return pr;   // M1.ba-08 (30 #11) : le résultat sert aussi au geste qui l'a demandé
    } catch (e) { toast && toast(tt(e.message || "Prüfung fehlgeschlagen"), "err"); }
    setRfBusy(false); return null;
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
    // K1-BAU-ZEILE-B (01.11.2026) : « tables » pour chat/kraftstoff/ln lit les ANCIENNES tables, vides en Prod — veraltet, gesperrt (backendFlag.tablesWeicheVeraltet) ; le retour sur KV reste libre.
    if (schalterGesperrt(domain, wert)) { toast && toast(tt(GESPERRT_TEXT), "warn"); return; } if (wert === "tables" && rfVeraltet(domain)) { toast && toast(tt("Veraltet — würde leer lesen. Lesen aus den Zeilen: lies_zeile.<Domäne>"), "warn"); return; }
    // Garde-fou : basculer un domaine « non prêt » viderait les écrans de
    // ceux dont le compte n'est pas encore relié (RLS) — on prévient.
    const brauchtRolle = domain !== "notifications" && domain !== "chat";
    const pruef = wert === "tables" && !rfPruef ? await rfPruefen() : rfPruef; const nichtBereit = pruef && (pruef.bereit?.[domain] === false   // M1.ba-08 (30 #11) : sans « Bereitschaft prüfen » préalable, la prüfung part d elle-même avant « tables »
      || (brauchtRolle && pruef.jwt && !pruef.jwt.hookAktiv)); if (wert === "kv" && kvKopieAus(rfMap, domain) && !await frage({ titel: tt("ACHTUNG — die KV-Kopie dieses Bereichs ist abgeschaltet"), text: tt("Seit dem Abschalten wird der KV nicht mehr geschrieben. Zurück auf KV zeigt dem ganzen Team den alten Stand — kein sofortiger Rollback."), okLabel: tt("Trotzdem auf KV") })) return;   // M1.ba-08 (30 #1) : la copie KV éteinte rend le retour sur KV périmé — il se dit et se confirme
    if (fix && wert === "tables" && !pruef   // M3 fix-gros2 n°13 : une prüfung qui n'a pas abouti n'est pas « bereit »
      && !await frage({ titel: tt("ACHTUNG — die Bereitschaft konnte nicht geprüft werden"),
        text: tt("Ob alle Konten diesen Bereich lesen können, ist unbekannt."), okLabel: tt("Trotzdem umstellen") })) return;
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

  // 28.10.2026 · EXT-33 · S02 — LE RAPPROCHEMENT EST UN GESTE. La lecture des
  // Stammdaten et des Stundenlöhne n'écrit plus (quellenRegister.js) ; l'écart
  // bloc ↔ lignes se rapproche ICI, sur demande, et le bilan (des cas, aucun
  // nom) s'affiche. Sans effet en lecture KV : rien à rapprocher.
  const [sdAbgleich, setSdAbgleich] = useState(null);
  const sdAbgleichen = async () => {
    if (!await frage({ titel: tt("Stammdaten und Löhne abgleichen?"),
      text: tt("Der Bestand (KV) wird in die Tabellen übernommen, wo sie abweichen."), okLabel: tt("Abgleichen") })) return;
    setRfBusy(true);
    try {
      const { stammdatenAbgleichen } = await import("../../../lib/lohnsaetze.js");
      setSdAbgleich(await stammdatenAbgleichen());
      toast && toast("✓ " + tt("Abgleich ausgeführt"));
    } catch (e) { toast && toast(tt(e.message || "Abgleich fehlgeschlagen"), "err"); }
    setRfBusy(false);
  };

  // ---- Datensicherung (Backup / Wiederherstellung) — Wortlaut « restauration » ----
  // 03.09.2026 — PROPRIETAIRE TRANCHE (Q3) : LE NOM RÉEL, EN UN SEUL ENDROIT.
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
    try { const bk = await backupHerunterladen({ wer: adminName() }); toast && toast("✓ " + tt("Backup erstellt") + " (" + bk.schluessel + " " + tt("Einträge") + ")");
      // 05.09.2026, S100 — LE TOAST N'EST PAS UNE PREUVE : il s'éteint. La
      // ligne durable de la carte se relit tout de suite après le geste, pour
      // que l'écran garde ce que le toast emporte (mesure : toast relu vide
      // 1,8 s après le clic, verdict « inconcluant »).
      letzteBackupSpur().then(setLetztesBk).catch(() => {}); }
    catch (e) { toast && toast(tt("Backup fehlgeschlagen") + ": " + e.message, "err"); }
    finally { setBkBusy(false); }
  };
  // M3 fix-gros2 n°30 : la trace du refus qui cède ne doit pas taire le refus lui-même (rejet sans preneur).
  const spurSicher = async (args) => {
    if (!fix) return backupAbgelehnt(args);
    try { await backupAbgelehnt(args); } catch (e) { console.warn("[diagnose] backupAbgelehnt", e); }
  };
  const backupLaden = (ev) => {
    const f = ev.target.files && ev.target.files[0];
    ev.target.value = ""; // permet de recharger le même fichier
    if (!f) return;
    const reader = new FileReader(); dateiFehlerMelden(reader, (m) => toast && toast(tt(m), "err"));   // revue 11.11 (E3) : un fichier illisible le dit
    reader.onload = async () => {
      let obj;
      try { obj = JSON.parse(reader.result); }
      catch {
        // 05.09.2026, S93 — même un fichier ILLISIBLE laisse sa ligne : c'est
        // toujours quelqu'un qui a présenté quelque chose à la porte d'entrée.
        await spurSicher({ grund: "Datei ist kein gültiges JSON.", datei: f.name, wer: adminName() });
        toast && toast(tt("Datei ist kein gültiges JSON."), "err"); return;
      }
      // 04.09.2026, ronde ABC — LA PORTE MANUELLE PÈSE CE QU'ON LUI DONNE.
      // C'est ICI, et ici seulement, qu'un fichier INCONNU entre dans l'app :
      // une photo bien formée et parfaitement vide passait toutes les
      // vérifications, et la restauration remettait à vide tous les magasins
      // du périmètre — sous un « ✓ Wiederhergestellt ». Les chemins de retour
      // internes (filet du reset, annulation d'une restauration) ne pèsent
      // pas : leur devoir est de rendre l'instant d'avant, fût-il maigre.
      const fehler = backupPruefen(obj, { leerVerbieten: true });
      // 05.09.2026, S93 — LE REFUS LAISSE SA LIGNE. Le toast s'éteint ; la
      // tentative, elle, doit se relire dans le Verlauf (« 3 refus » du tableau
      // d'impact). La trace n'écrit AUCUNE donnée de la maison : la cellule
      // « Speicher : 0 écriture pendant les 3 refus » reste vraie.
      if (fehler) {
        await spurSicher({ grund: fehler, datei: f.name, wer: adminName(), obj });
        toast && toast(tt(fehler), "err"); return;
      }
      if (!await frage({ titel: tt("Backup wiederherstellen?"),
        text: tt("Backup vom") + " " + (obj.erstelltAm ? fotoZeit(obj.erstelltAm) : "?"),
        details: tt("Bestehende Daten werden überschrieben."),
        wort: tt("WIEDERHERSTELLEN"), okLabel: tt("Wiederherstellen") })) return;
      setBkBusy(true);
      try {
        // S94 : le geste NOMME celui qui l'a fait — meme source que le bouton
        // voisin (`adminName`), pour la ligne de Verlauf et pour la cloche.
        const r = await wiederherstellenMitRueckfrage(() => backupWiederherstellen(obj, { wer: adminName(), rolle: props.drole }), { tt, ohne: () => backupWiederherstellen(obj, { wer: adminName(), rolle: props.drole, ohneRueckweg: true }) }); if (!r) { toast && toast(tt(OHNE_RUECKWEG_NICHTS), "warn"); return; }   // H3 : sans filet, la seconde confirmation (wiederherstellungRueckfrage.js)
        setWhAbbruch(null);
        try { setVrWeg(await verlorenerRueckweg()); } catch { /* noop */ }
        toast && toast("✓ " + tt("Wiederhergestellt") + " (" + r.geschrieben + " " + tt("Einträge") + ", " + r.wochen + " " + tt("Wochen") + ") — " + tt("App wird neu geladen …"));
        // 25.09.2026 — LE GESTE A RÉUSSI SANS FILET : on le dit tout de suite,
        // en plus de la ligne que la carte portera après le rechargement. Un
        // second toast plutôt qu'un seul mêlé : le succès et la perte du
        // chemin de retour sont deux faits, et le second n'annule pas le
        // premier.
        if (r.rueckwegVerloren) {
          toast && toast("⚠ " + tt("Kein Rückweg zur letzten Wiederherstellung") + ": " + r.rueckwegVerloren, "err");
        }
        // r35 : une clé sauvegardée en part n'a pas été écrite — on dit laquelle et pourquoi.
        if (r.uebersprungen && r.uebersprungen.length) {
          toast && toast("⚠ " + tt("Übersprungen") + ": " + r.uebersprungen.map((u) => u.key + " (" + tt(u.grund) + ")").join(", "), "err");
        }
        setTimeout(() => { try { window.location.reload(); } catch { /* noop */ } }, 1200);
      } catch (e) {
        toast && toast(tt("Wiederherstellung fehlgeschlagen") + ": " + e.message, "err");
        // S94 — …et le bandeau prend le relais du toast : il nomme l'etape.
        try { setWhAbbruch(await abgebrocheneWiederherstellung()); } catch { /* noop */ }
      }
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
      eingabe: { label: tt("Grund für die globale Zurücksetzung (Pflicht)"), pflicht: true, mehrzeilig: true },
      wort: tt("ZURÜCKSETZEN"), okLabel: tt("Zurücksetzen"),
    });
    if (!a.ok) return;
    const grund = a.text;
    setBkBusy(true);
    try {
      // Q3 (03.09) : même source de nom que les deux autres boutons — la
      // repli « Administrator » de CE bouton-ci n'est pas tranchée, elle reste.
      const wer = adminName() || "Administrator";
      await dashboardsZuruecksetzen({ wer, grund, rolle: props.drole });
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
        + (vorWh && vorWh.erstelltAm ? fotoZeit(vorWh.erstelltAm) : "?"),
      details: tt("Der aktuell wiederhergestellte Stand wird überschrieben — er wird vorher fotografiert, der Weg zurück bleibt also offen."),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true },
      wort: tt("ZURÜCK"), okLabel: tt("Rückgängig machen"),
    });
    if (!a || !a.ok) return;
    setBkBusy(true);
    try {
      const r = await letzteWiederherstellungRueckgaengig({ wer: adminName(), grund: a.text, rolle: props.drole });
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
        + (resetBackup && resetBackup.erstelltAm ? fotoZeit(resetBackup.erstelltAm) : "?"),
      details: tt("Der gesamte aktuelle Stand wird überschrieben — er wird vorher fotografiert, der Weg zurück bleibt also offen.")
        + "\n" + tt("Die App wird danach neu geladen."),
      wort: tt("WIEDERHERSTELLEN"), okLabel: tt("Wiederherstellen") })) return;
    setBkBusy(true);
    try {
      await letztesResetBackupWiederherstellen({ rolle: props.drole });
      toast && toast("✓ " + tt("Stand vor der Zurücksetzung wiederhergestellt — App wird neu geladen …"));
      setTimeout(()=>window.location.reload(),1200);
    } catch(e) { toast && toast(tt(e.message),"err"); }
    finally { setBkBusy(false); }
  };

  /* ============================================================
     05.09.2026, S13 — LE RETOUR AVANT LA RÉOUVERTURE D'UN MOIS DE PAIE.

     Le dépôt pose désormais un point de restauration avant de rouvrir un mois
     clos (abschluss/repository.js). Une photo sans chemin de retour serait la
     porte à sens unique que le 04.09 a déjà refusée pour la restauration : le
     bouton est ici, dans la carte où vivent ses deux sœurs, avec la MÊME
     question (le mot à frapper, la date de la photo, le rechargement dit). */
  const monatBackupLaden = async () => {
    if (!vorMonat) return;
    if (nl) return;   // M3 fix-gros2 n°11 : en lecture seule, la photo du mois n'est de toute façon pas lisible (backup:* au seul Administrator)
    if (!await frage({ titel: tt("Stand vor der Wiedereröffnung des Monats wiederherstellen?"),
      gefahr: true,
      text: tt("Stand vom") + " "
        + (vorMonat.erstelltAm ? fotoZeit(vorMonat.erstelltAm) : "?")
        + (vorMonat.monat ? " · " + vorMonat.monat : "")
        + (vorMonat.grund ? " · „" + vorMonat.grund + "“" : ""),
      details: tt("Der gesamte aktuelle Stand wird überschrieben — er wird vorher fotografiert, der Weg zurück bleibt also offen.")
        + "\n" + tt("Die App wird danach neu geladen."),
      wort: tt("WIEDERHERSTELLEN"), okLabel: tt("Wiederherstellen") })) return;
    setBkBusy(true);
    try {
      const vorMonat = await vorMonatVoll(); if (!vorMonat) { if (fix) toast && toast(tt("Backup nicht lesbar"), "err"); return; }   /* M3 fix-gros2 n°12 */   /* SAUVEGARDE-PERF : sous EIN, la photo entière se lit ici ; AUS, c'est la même */ const r = await wiederherstellenMitRueckfrage(() => backupWiederherstellen(vorMonat, { wer: adminName(), rolle: props.drole }), { tt, ohne: () => backupWiederherstellen(vorMonat, { wer: adminName(), rolle: props.drole, ohneRueckweg: true }) }); if (!r) { toast && toast(tt(OHNE_RUECKWEG_NICHTS), "warn"); return; } if (r.rueckwegVerloren) toast && toast("⚠ " + tt("Kein Rückweg zur letzten Wiederherstellung") + ": " + r.rueckwegVerloren, "err");   // H3 : idem, et la perte se dit
      toast && toast("✓ " + tt("Stand vor der Wiedereröffnung wiederhergestellt — App wird neu geladen …")
        + " (" + r.geschrieben + " " + tt("Einträge") + ")");
      if (r.uebersprungen && r.uebersprungen.length) {   // r35 : la part n'écrase pas la valeur entière
        toast && toast("⚠ " + tt("Übersprungen") + ": " + r.uebersprungen.map((u) => u.key + " (" + tt(u.grund) + ")").join(", "), "err");
      }
      setTimeout(()=>window.location.reload(),1200);
    } catch(e) { toast && toast(tt(e.message),"err"); }
    finally { setBkBusy(false); }
  };

  const protokolleLeeren = async () => {
    // 03.09.2026 — PROPRIETAIRE TRANCHE (Q3) : CE BOUTON DEMANDE CE QUE SON VOISIN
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
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, mehrzeilig: true },
      // n145 : la boite nomme l acte qu elle confirme — ce bouton VIDE, il ne supprime pas un enregistrement.
      okLabel: tt("Endgültig leeren"),
      wort: tt("LÖSCHEN"),
    });
    if (!a.ok) return;
    // S108-5 (BUGS-947) : ce geste-ci ne posait PAS `bkBusy`, alors que son
    //  bouton (et les deux voisins) sont desactives par lui. Pendant la
    //  sauvegarde automatique et le vidage, le bouton restait cliquable : un
    //  second depart etait possible — il repasse par la boite et le mot, donc
    //  c est peu probable, mais les deux boutons voisins se gardent, et un
    //  ecran ne doit pas montrer comme libre un geste qui tourne.
    setBkBusy(true);
    try {
      // …et le nom RÉEL de la personne fait le voyage, comme pour la remise à
      // zéro globale (l.395-396) : sans lui, `backup.js` écrirait « System ».
      await adminProtokolleLoeschen({ wer: adminName(), grund: a.text, rolle: props.drole });
    } catch (e) { toast && toast(tt(e.message), "err"); return; }
    finally { setBkBusy(false); }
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
    // 04.09.2026, audit A2-26 (règle 1 de Proprietaire) — LE NETTOYAGE DE MASSE NE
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

  const [busy6, setBusy6] = useState(false); const [h3Hinweis, setH3Hinweis] = useState(null);   // T44 K2 : les magasins non relus du dernier Werksreset (diagnose:nicht_gelesen_magazine, AUS : toujours null)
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
      if (demoAn) {
        // S108-6 (BUGS-947) : ALLUMER la demo globale demandait confirmation,
        //  l ETEINDRE ne demandait rien. Or le geste fait basculer TOUS les
        //  utilisateurs connectes du monde de copie au monde REEL, en un clic,
        //  sans un mot : celui qui saisissait de la recette dans la demo se met
        //  a ecrire dans l entreprise sans l avoir decide. Les deux sens d un
        //  meme interrupteur demandent la meme chose. Les deux libelles
        //  existent deja dans les cinq langues (meme boite, meme composant).
        if (!await frage({ titel: tt("Globale Demo AUSSCHALTEN?"), gefahr: false,
          details: tt("Alle Benutzer arbeiten dann wieder im echten Betrieb — jede Eingabe zählt."),
          okLabel: tt("Ausschalten") })) { setBusy6(false); return; }
        await globalDemoDeaktivieren(wer, "master");
        toast && toast(tt("Globale Demo AUS — alle sind zurück im echten Betrieb."));
      }
      else {
        if (!await frage({ titel: tt("Globale Demo EINSCHALTEN?"), gefahr: false,
          details: tt("Alle Benutzer arbeiten dann in einer Kopie — nichts zählt im echten Betrieb."),
          okLabel: tt("Einschalten") })) { setBusy6(false); return; }
        const r = await globalDemoAktivieren(wer, "master");
        toast && toast(tt("Globale Demo AN — Momentaufnahme erstellt") + ` (${r.kopiert})`);
      }
      setBump((b) => b + 1);
    } catch (e) { toast && toast(fix ? tt((e && e.message) || "Fehlgeschlagen") : e.message, "err"); }   // M3 fix-gros2 n°31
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
      text: tt("Alle Bewegungsdaten werden gelöscht — echte Eingaben genauso wie Tests (Plan, Bestätigungen, LN, Belege, Chats, Protokolle)."),   // M1.ba-08 (Audit K4 30 #7) : « Test-Eingaben » taisait que les données RÉELLES partent aussi
      // 04.09.2026, audit A2-25 — LE TEXTE DISAIT L'INVERSE DE LA RÈGLE.
      // « umkehrbar » est vrai, mais SEULEMENT par le backup : si la photo
      // manque, échoue ou est écrasée, plus rien ne revient. La phrase que
      // Proprietaire exige (13 h 30) se pose donc là où elle est exacte, juste
      // après celle qui promet le filet.
      gefahr: true,
      details: tt("Stammdaten, Fuhrpark, Lager, Unterkünfte und Konten BLEIBEN.")
        // 05.09.2026, S96 — CE QUE LA BOÎTE NE DISAIT PAS DU VERROU DE PAIE.
        // La liste énumérait ce qui RESTE ; le sort des mois CLOS n'était écrit
        // nulle part, alors que `KOMPLETT_LEEREN` porte `state:monatsabschluss`
        // depuis le 03.09 (demo/global.js, « les deux doctrines ») : un mois
        // fermé, verrouillé, signé, se rouvre par ce bouton. Celui qui tape
        // WERKSRESET doit le savoir AVANT, pas le découvrir au Lohn-Monat le
        // lendemain. Même télégramme qu'en pied du panneau `MonatsAbschluss` :
        // deux écrans, une seule règle, et AUCUN mot neuf — « Monat
        // geschlossen » et « Monat wieder öffnen » sont traduits dans les cinq
        // langues depuis ce panneau (n°232, garde `i18n.coverage`). Et pas
        // « Monat wieder öffnen » : ce libellé est une PORTE, dont trois bancs
        // du module `abschluss` mesurent l'absence pour dire qu'un profil n'a
        // pas le droit — une ligne d'explication ne le recopie pas.
        + "\n" + "🔒 " + tt("Monat geschlossen") + " → " + tt("offen")
        + "\n" + tt("Vorher wird eine vollständige Sicherung angelegt; damit lässt sich das Zurücksetzen rückgängig machen.")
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
      const h3Ng = werksResetNichtGelesenText(r); toast && toast(h3Ng ? zeile.text + " ⚠ " + h3Ng : zeile.text, h3Ng ? "err" : zeile.art); setH3Hinweis(nichtGelesenHinweis(r));   // H3 · tour 6 : un magasin non réécrit se dit à l'écran (werksResetSicher.js)
      setBump((b) => b + 1);
    } catch (e) { toast && toast(fix ? tt((e && e.message) || "Fehlgeschlagen") : e.message, "err"); }   // M3 fix-gros2 n°31
    setBusy6(false);
  };

  return (
    <fieldset className="diagnose" disabled={fix ? false : !!props.nurLesen} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>   {/* W4 · 27.10.2026 : QM lit System-Health (Inhaber « alle Menüs »), chaque geste grisé */}
      {/* Konzept Optimierung 08.08 §13.2 — les douze auto-contrôles. */}
      <SystemLage befunde={autoPruefung} /><DiagnoseZwillingPanel pruefung={autoPruefung} fehler={fehler} sync={sync} serverSpeicher={serverSpeicher} /><AutoPruefung befunde={autoPruefung} bump={bump} toast={toast} kontenGrund={kontenGrund} nurLesen={nl} /><DivergenzAufheben marken={divergenzRoh} supabase={supabase} frage={frage} toast={toast} wer={adminName()} nurLesen={!!props.nurLesen} nachher={() => setBump((b) => b + 1)} />{/* M1.ba-08 (Audit K4 30 #6) : le geste que « Ein Mensch hebt sie mit einem Grund auf » promettait */}
      {/* Bloc 6 (Wortlaut 41/42) : les interrupteurs du master. */}
      <section className="sec" data-anker="dg.master-schalter">
        <div className="sec-h"><span className="sec-n">{secIkone("🎛")}</span>
          <span className="sec-t">{tt("MASTER-SCHALTER")}</span></div>
        <div className="sec-b">
          <div className="drow">
            <span className="b w150">🧪 {tt("Globale Demo")}</span>
            <span className="grow fns">{tt("Eingeschaltet arbeiten ALLE Benutzer in einer Online-Kopie (Momentaufnahme des echten Bestands) — nichts davon zählt. Ausgeschaltet ist der echte Betrieb unberührt zurück.")}</span>
            <button data-anker={demoAn ? "master-demo-globale-off" : "master-demo-globale-on"} className={"btn-mini" + (demoAn ? " red" : "")} disabled={busy6 || nl} title={nlGrund} onClick={demoSchalten}>
              {demoAn ? tt("Demo AUSSCHALTEN") : tt("Demo einschalten")}</button>
          </div>
          <div className="drow">
            {/* 11.09.2026 (audit de l'app, banc audit-sprache-schluessel) — LE
                SEUL MOT FRANÇAIS DE L'APPLICATION ALLEMANDE.
                Mesuré : la clef passée à `tt()` était « Sortie d'usine ». Une
                clef EST le texte allemand — `tt` rend la clef telle quelle en
                allemand, la langue par défaut. Le Master lisait donc, dans une
                carte dont les deux autres lignes disent « Werksreset » :
                  🏭 Sortie d'usine
                  Werksreset: Test-Eingaben weg, …
                  [Werksreset ausführen]
                Et la traduction turque de cette clef-là, fabriquée à partir du
                français, ne veut rien dire (« Bir çeşit çeşit » = « une sorte
                de sorte »). Le mot de la maison est écrit trois fois dans le
                même bloc ; le titre le reprend. */}
            <span className="b w150">🏭 {tt("Werksreset")}</span>
            {/* 05.09.2026, S96 — LA CARTE MONTRAIT ENCORE LE NOM DE LA CLÉ.
                Le toast, lui, ne le fait plus depuis le 03.09 : « le toast
                nomme la DATE de la photo qui fait foi, jamais la clé
                technique » (lib/resetMeldung.js, R26 ⒜⒢). La même phrase
                affichée ICI se terminait toujours par `backup:werksreset:latest`
                — une chaîne qui ne dit rien à personne et qui ne prouve rien :
                la clé existe même quand aucune photo n'y est. On nomme donc la
                photo qui S'Y TROUVE (celle d'un reset précédent, celle que la
                règle « la plus pleine reste » gardera peut-être encore), et
                « — » quand il n'y en a aucune. `resetBackup` est déjà lu au
                montage (l.209) et rafraîchi après chaque geste : aucune lecture
                de plus. La chaîne de LECTURE de la clé reste tenue par
                `resetStarten` (`sGet(r.backup || WERKSRESET_BACKUP_KEY, …)`).
                On appelle `tsLabel` DIRECTEMENT, pas le helper `tsOderStrich` :
                un banc voisin (`lib/__tests__/agenten-zeit-anzeige-der-zeit`)
                compte ses appels un par un pour surveiller les surfaces qu'il
                sert. Le tiret est écrit ici, la mesure du voisin reste juste. */}
            <span className="grow fns">{tt("Werksreset: alle Bewegungsdaten weg (auch echte), Referenz-Daten (Mitarbeiter, Funktionen, Fuhrpark, Lager, Unterkünfte, Konten, Einstellungen) bleiben. Vollbackup vorher:")} {(resetBackup && tsLabel(resetBackup.erstelltAm)) || (props.nurLesen ? tt("Inhalt nur für den Administrator") : "—")}</span>
            <button className="btn-mini red" disabled={busy6 || demoAn || nl} title={demoAn ? tt("Erst die Demo ausschalten") : ""}
              onClick={resetStarten}>{tt("Werksreset ausführen")}</button>{h3Hinweis && <div className="hint rot" role="alert" data-anker="diagnose.werksreset.nicht-gelesen">⚠ {h3Hinweis.text}</div>}
          </div>
        </div>
      </section>
      {/* En-tête : santé globale */}
      <section className="sec" data-anker="dg.system-health">
        <div className="sec-h">
          <span className="sec-n">{secIkone("🩺")}</span>
          <span className="sec-t">{tt("System-Health / Diagnose")}</span>
          <span className="sec-act">
            <button className="linkbtn" onClick={() => setBump((b) => b + 1)}>↻ {tt("neu prüfen")}</button>
          </span>
        </div>
        <div className="sec-sub">{tt("Gesamtzustand der App — Fehler, Warnungen, Speicher und Synchronisation. Nur für den Administrator.")}</div>
        <div className="sec-b">
          <div className="dg-gesamt" style={{ "--dg-soft": gA.soft, borderColor: gA.farbe }}>
            <span className="dg-gesamt-ic">{gA.ic}</span>
            <div>
              <div className={"dg-gesamt-t " + gA.klasse}>{tt(gesamt === STUFE.OK ? "Alles im grünen Bereich" : gesamt === STUFE.WARN ? "Einige Punkte beachten" : "Kritische Punkte vorhanden")}</div>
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
        actions={fehler.length > 0 && <button className="linkbtn" disabled={nl || undefined} title={nlGrund} onClick={journalLeeren}>{tt("Journal leeren")}</button>}>
        {nurFehler.length === 0
          ? <Empty>{tt("Keine Fehler erfasst — sauber. 🎉")}</Empty>
          : <>
          {/* 08.10.2026 · Wortlaut 462 : « on doit scrollen partt pour que ca ne soit pas trop long ».
              Le compte au-dessus, le journal défile dans sa borne (styles.js, WORTLAUT 442 et 443). */}
          <div className="dg-err-zahl fns" data-anker="diagnose.fehler.zahl">{nurFehler.length} {tt("Einträge")}</div>
          <div className="dg-err-liste" data-anker="diagnose.fehler.liste">
          {nurFehler.map((e) => (
            <div key={e.id} className="dg-err">
              <span className="dg-err-ic">{e.kategorie === "promise" ? "⛓️" : "🐛"}</span>
              <div className="dg-err-b">
                <div className="dg-err-m">{e.message}</div>
                <div className="dg-err-meta fns">{e.quelle || e.kategorie} · {tsOderStrich(e.ts)}</div>
              </div>
            </div>
          ))}
          </div>
          </>}
      </Sec>

      {/* (b) Warnungen aller Bereiche */}
      <Sec anker="master-warnungen-bereiche" n="⚠️" t="WARNUNGEN ALLER BEREICHE" sub="Aggregiert aus den bereits berechneten Anomalie-Zählern (Belege, Dokumente, LN, Bestätigungen, Anträge).">
        <div className="dg-grid">
          {anomalien.map((k) => {
            const a = ampel(k.stufe);
            return (
              <div key={k.key} className="dg-mini" style={{ borderLeftColor: a.farbe }}>
                <div className={"dg-mini-v " + a.klasse}>{k.anzahl}</div>
                <div className="dg-mini-l">{tt(k.label)}</div>
              </div>
            );
          })}
        </div>
        {anzahlAnomalien === 0 && <div className="hint">{tt("Keine offenen Anomalien in den Bereichen.")}</div>}
      </Sec>

      {/* (c) + (d) Speicher & Synchro côte à côte */}
      <div className="dg-cards">
        <StatusKarte stufe={fix ? schlimmsteStufe([serverSpeicher.status === "fehler" ? STUFE.WARN : STUFE.OK, speicher.stufe]) : (serverSpeicher.status === "fehler" ? STUFE.WARN : STUFE.OK)}
          ic="💾" titel="Supabase-Speicher"
          wert={serverSpeicher.status === "laedt" ? tt("Wird geladen …")
            : serverSpeicher.status === "fehler" ? tt("Nicht verfügbar")
              : `${fmtBytes(serverSpeicher.daten.dokumentBytes)} ${tt("Dokumente")}`}
          hint={serverSpeicher.status === "fehler" ? serverSpeicher.fehler
            : "Live vom Server — der lokale Browser-Cache wird getrennt ausgewiesen."}>
          {serverSpeicher.daten && <>
            <div className="dg-kv"><span>{tt("Dokumente in der App")}</span><b>{serverSpeicher.daten.dateien}</b></div>
            <div className="dg-kv"><span>{tt("Dokumentdaten")}</span><b>{fmtBytes(serverSpeicher.daten.dateiBytes)}</b></div>
            <div className="dg-kv"><span>{tt("Dateiindex-Einträge")}</span><b>{serverSpeicher.daten.dateiindexEintraege}</b></div>
            <div className="dg-kv"><span>{tt("Storage-Bucket")}</span><b>{serverSpeicher.daten.storageObjekte} · {fmtBytes(serverSpeicher.daten.storageBytes)}</b></div>
            <div className="dg-kv"><span>{tt("app_state auf Supabase")}</span><b>{serverSpeicher.daten.appStateEintraege} · {fmtBytes(serverSpeicher.daten.appStateBytes)}</b></div>
            <div className="dg-kv"><span>{tt("Supabase-Datenbank gesamt")}</span><b>{fmtBytes(serverSpeicher.daten.datenbankBytes)}</b></div>
          </>}
          <div className="dg-kv"><span>{tt("Lokaler Offline-Cache")}</span><b>{fmtBytes(speicher.bytes)} · {speicher.prozent}%</b></div>
          <div className="dg-kv"><span>{tt("Lokale Einträge")}</span><b>{speicher.eintraege}</b></div>
          <div className="dg-kv"><span>{tt("Lokaler Richtwert")}</span><b>{fmtBytes(speicher.limit)}</b></div>
        </StatusKarte>

        <StatusKarte stufe={sync.stufe} ic="🔄" titel="Synchronisation / Echtzeit"
          wert={sync.modeLabel}
          hint={sync.demo ? "Demo-Modus: Änderungen bleiben im Speicher (Bench), keine echte Synchro." : "Aktive Datenquelle der App."}>
          <div className="dg-kv"><span>{tt("Modus")}</span><b>{modus() === "team" ? tt("Team") : tt("Lokal")}</b></div>
          <div className="dg-kv"><span>{tt("Datenquelle")}</span><b>{sync.backendLabel}</b></div>
          <div className="dg-kv"><span>{tt("Demo aktiv")}</span><b>{sync.demo ? tt("ja") : tt("nein")}</b></div>
          <div className="dg-kv"><span>{tt("Letzte Messung")}</span><b>{tsOderStrich(sync.letzteMessung)}</b></div>
          {sync.kanalLabel && <>
            <div className="dg-kv" data-anker="diagnose.echtzeit.kanal"><span>{tt("Echtzeit-Kanal")}</span>
              <b>{tt(sync.kanalLabel)}{sync.kanalStatus && sync.kanalStatus !== "SUBSCRIBED" ? ` (${sync.kanalStatus})` : ""}</b></div>
            <div className="dg-kv"><span>{tt("Zustand seit")}</span><b>{tsOderStrich(sync.kanalSeit)}</b></div>
            {sync.kanalVersuche > 0 && <div className="dg-kv"><span>{tt("Wiederholungen")}</span><b>{sync.kanalVersuche}</b></div>}
            <div className="dg-kv"><span>{tt("Ersatz-Abgleich")}</span><b>{tt(sync.abgleichLabel)}</b></div>
          </>}
          <div className="dg-kv" data-anker="diagnose.dispo-praesenz"><span>{tt("Dispo-Präsenz")}</span><b>{praesenzZeile.text}</b></div>
          {/* Bascule tables (23.07) : backfill KV → tables (Phase 1 — Mitarbeiter,
              Baustellen, Schichten, Zuweisungen + Bestätigungs-Status). */}
          <div className="kf-lt-akt no-print dg-tools">
            <button className="btn-ghost sm" disabled={bfBusy || nl} title={nlGrund} onClick={backfillStarten}>
              🔁 {bfBusy ? tt("Befülle Tables …") : tt("Tables aus KV befüllen (Phasen 1–6)")}</button>
          </div>
          {bfErgebnis && <div className="fns dg-mono">
            {bfErgebnis.status === "fertig" ? "✓" : "⚠ " + bfErgebnis.status} {tt(bfErgebnis.meldung || "")}{bfErgebnis.stats ? " · " + Object.entries(bfErgebnis.stats).map(([k, v]) => `${k}: ${v != null && typeof v === "object" ? JSON.stringify(v) : v}`).join(" · ") : ""}</div>}
          {/* Levier d'ÉQUIPE (24.07) : lecture kv|tables PAR DOMAINE — app_config
              read_from, appliqué à tous les navigateurs au prochain chargement
              (cache client 5 min). Retour sur KV = rollback immédiat. */}
          <div className="kf-lt-akt no-print dg-tools">
            <button className="btn-ghost sm" data-anker="master-lese-umschalter" disabled={rfBusy} onClick={rfLaden}>
              🎚 {tt("Lese-Umschalter (Team) anzeigen")}</button>
            <button className="btn-ghost sm" disabled={rfBusy} onClick={rfPruefen}>
              🩺 {tt("Bereitschaft prüfen")}</button>
            <button className="btn-ghost sm" disabled={rfBusy || nl} title={nlGrund} onClick={() => rollenV2(false)}>
              🔎 {tt("v2-Rollen simulieren")}</button>
            {rvPlan && rvPlan.simulation && rvPlan.geaendert > 0 &&
              <button data-anker="master-v2-rollen" className="btn-ghost sm" disabled={rfBusy || nl} title={nlGrund} onClick={() => rollenV2(true)}>
                ✅ {tt("v2-Rollen jetzt setzen")} ({rvPlan.geaendert})</button>}
          </div>
          {rvPlan && <div className="fns dg-mono">
            {rvPlan.simulation ? "🔎 " + tt("Simulation") : "✅ " + tt("Angewendet")} — {rvPlan.geaendert} {tt("Konten")}
            {(rvPlan.plan || []).slice(0, 12).map((z) => (
              <div key={z.id} className="dg-mono-z leise">{z.email || z.id} : {z.von || "—"} → <b>{z.nach}</b></div>
            ))}
          </div>}
          {rfPruef && <div className="fns dg-mono">
            <div>{tt("Konten")}: <b>{rfPruef.konten}</b> · {tt("ohne v2-Rolle")}: <b>{rfPruef.ohneRolleV2}</b> · {tt("MA ohne Verknüpfung")}: <b>{rfPruef.maOhneMitarbeiterLink}</b>
              {rfPruef.multiProfil > 0 && <> · {tt("Multi-Profil")}: <b>{rfPruef.multiProfil}</b></>}</div>
            {/* Décisif : sans le hook « Custom Access Token », profiles.rolle
                n'atteint jamais le jeton → authorize() faux → écrans vides. */}
            {rfPruef.jwt && <div className="dg-mono-z">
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
            <div className="dg-mono-z">{Object.entries(rfPruef.bereit || {}).map(([d, ok]) => {
              const braucht = d !== "notifications" && d !== "chat";
              const effektiv = ok && (!braucht || (rfPruef.jwt && rfPruef.jwt.hookAktiv));
              return `${effektiv ? "✅" : "⛔"} ${d}`;
            }).join(" · ")}</div>
            {rfPruef.ohneRolleV2 > 0 && <div className="dg-mono-z leise">
              {tt("Ohne v2-Rolle")}: {(rfPruef.ohneRolleV2Beispiele || []).join(", ")}</div>}
            {rfPruef.maOhneMitarbeiterLink > 0 && <div className="dg-mono-z leise">
              {tt("MA ohne Verknüpfung")}: {(rfPruef.maOhneLinkBeispiele || []).join(", ")}</div>}
          </div>}
          {rfMap && ["planung", "notifications", "chat", "kraftstoff"].map((d) => (
            <div key={d} className="fns dg-bereit">
              <span className="dg-mono-k">{d}</span>
              <button className={"btn-ghost sm" + (wirksameLesequelle(rfMap, d) === "kv" ? " dg-an" : "")}
                disabled={rfBusy || nl || schalterGesperrt(d, "kv")} title={schalterGesperrt(d, "kv") ? tt(GESPERRT_TEXT) : nlGrund} data-testid={"dg-kv-" + d}
                onClick={() => rfSetzen(d, "kv")}>{wirksameLesequelle(rfMap, d) === "kv" ? "✓ " : ""}{tt("KV")}</button>
              <button className={"btn-ghost sm" + (wirksameLesequelle(rfMap, d) === "tables" ? " dg-an" : "")}
                disabled={rfBusy || rfVeraltet(d) || nl} title={rfVeraltet(d) ? tt("Veraltet — würde leer lesen") : undefined}
                onClick={() => rfSetzen(d, "tables")}>{wirksameLesequelle(rfMap, d) === "tables" ? "✓ " : ""}{tt("Tables")}</button><span className="dg-mono-z leise" data-testid={"dg-lesequelle-" + d}>{wirksameLesequelle(rfMap, d) === "dual" ? "✓ dual · " : ""}{tt(lesequelleHinweis(rfMap, d))}</span>{/* M1.ba-08 (30 #2) : ce qui VAUT, même sans valeur posée */}
              {rfVeraltet(d) && <span className="dg-mono-z leise">{tt("veraltet — würde leer lesen")}</span>}
            </div>
          ))}
          {rfMap && <div className="fns dg-mono leise">
            {tt("Gilt für das GANZE Team beim nächsten Laden (max. 5 Min). Zurück auf KV ist ein sofortiger Rollback — außer die KV-Kopie des Bereichs ist abgeschaltet (<Bereich>:kv = aus): dann wäre der KV veraltet.")}</div>}
          <div className="fns dg-bereit">
            <button className="btn-ghost sm" disabled={rfBusy || nl} title={nlGrund} onClick={sdAbgleichen}>{tt("Stammdaten und Löhne abgleichen")}</button>
          </div>
          {sdAbgleich && <div className="fns dg-mono leise">
            {["verwaltung", "lohn"].map((d) => `${d}: ${Object.entries(sdAbgleich[d] || {}).map(([k, n]) => `${k} ${n}`).join(", ") || "—"}`).join(" · ")}</div>}
        </StatusKarte>
      </div>

      {/* (e) Zusammenfassung Fehler-Journal (event_log) */}
      <Sec n="📋" t="ZUSAMMENFASSUNG FEHLER-JOURNAL" sub={`Kompakte Übersicht des Ereignis-Journals (max. ${DIAG_MAX} Einträge).`}>
        <div className="kpis">
          <Kpi l="Einträge gesamt" v={zus.gesamt} c="var(--tinte)" />
          <Kpi l="Fehler" v={zus.fehler} c={zus.fehler > 0 ? (fix ? "var(--st-gefahr)" : C.red) : (fix ? "var(--st-ok)" : C.green)} />
          <Kpi l="Warnungen" v={zus.warnungen} c={zus.warnungen > 0 ? (fix ? "var(--st-warn)" : C.amber) : (fix ? "var(--st-ok)" : C.green)} />
          <Kpi l="Letztes Ereignis" v={tsOderStrich(zus.letzterTs)} c={fix ? "var(--st-neutral)" : C.slate} />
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
      {/* S108-2 (BUGS-947) : `speicherSnapshot()` rendait un objet NEUF a
          chaque rendu de l ecran. L effet de `DateiIntegritaet`, qui depend de
          cette propriete, relisait donc le `fileindex` et refaisait le balayage
          des orphelins a chaque frappe de clavier ailleurs dans la page. Le
          resultat restait juste ; c est du travail pour rien, sur un ecran de
          diagnostic qu on ouvre justement quand la maison est lente. Le
          schnappschuss se refait quand `bump` le dit — c est lui qui porte
          « relis tout » dans cet ecran. */}
      <SystemLupe schnappschuss={schnappschuss} />

      {/* 11.09.2026 — LES DEUX REGISTRES DU CAHIER V10 (§16, blocs BF et BE).
          Le Gate Sweep des portes de repository et la couverture des 191 pages
          du PDF d'Abbildung ne vivaient que dans une phrase du cahier : aucun
          banc ne les produisait, aucun écran ne les montrait, et la sonde du
          master rendait BLOCKED en le disant. Ils sont désormais mesurés au
          banc, déposés dans src/diagnose/*.json, et LUS ici — jamais
          recalculés dans le navigateur. Leur place est celle de SystemLupe :
          sous la Diagnose que seul le master ouvre, et sans une seule
          écriture. */}
      <GateSweepTafel /><WarteschlangeTafel nurLesen={nl} /><ClientFehlerTafel darf={darfUebersicht(props.drole)} />{/* 30.11 Client-Fehler-Zähler : lecture à la demande (rpc client_fehler_uebersicht) */}

      {/* (f) Datensicherung — Backup herunterladen / Wiederherstellen (nur Admin) */}
      <Sec n="💾" t="DATENSICHERUNG & WIEDERHERSTELLUNG"
        sub="Vollständige Momentaufnahme des gesamten Anwendungsstands (Planung, Stammdaten, alle Bereiche) als JSON-Datei — lokal gespeichert, wird nirgendwohin gesendet. Zum Wiederherstellen die Datei einlesen.">
        {/* ============================================================
            05.09.2026 — DÉCISION n°24 DE PROPRIETAIRE (S39, « Backup et droit à
            l'effacement »). La doctrine est écrite en tête de `lib/backup.js` :
            une restauration est un RETOUR DANS LE TEMPS, entier et sans
            filtre ; une purge n'est donc pas annulée, elle SE REJOUE APRÈS.
            Celui qui restaure doit le savoir AVANT de cliquer — sinon un
            homme effacé revient et personne ne s'en aperçoit. Une phrase,
            à l'endroit du geste, dans la langue du lecteur (`tt()`).
           ============================================================ */}
        <div className="hint">{tt("Eine Wiederherstellung ist eine Rückkehr in der Zeit: der Stand der Momentaufnahme kommt vollständig zurück, ohne Ausnahme. Eine Löschung auf Verlangen wird dadurch nicht rückgängig gemacht — sie wird danach erneut ausgeführt.")}</div>
        <div className="kf-lt-akt dg-tools">
          {/* 05.09.2026, S100 — LE BOUTON GRISÉ NE DISAIT RIEN. La photo
              parcourt tout le KV : mesuré, l'écran restait muet pendant la
              collecte (bouton simplement `disabled`, libellé inchangé) et le
              relevé pris 1,8 s après le clic ne pouvait rien conclure. Le
              libellé DIT que ça travaille — le silence prenait la forme d'un
              bouton mort. */}
          <button data-anker="master-backup-herunterladen" className="btn-prim" disabled={bkBusy || nl} title={nlGrund} onClick={backupSpeichern}>
            {bkBusy ? `⏳ ${tt("Backup wird erstellt …")}` : `⬇ ${tt("Backup herunterladen")}`}</button>
          <label data-anker="master-backup-restaurer" className={"btn-ghost dg-datei-btn" + (bkBusy ? " disabled" : "")}>
            ♻ {tt("Aus Datei wiederherstellen")}
            <input type="file" accept="application/json,.json" className="dg-datei-in" disabled={bkBusy || nl} onChange={backupLaden} />
          </label>
          {resetBackup && <button className="btn-ghost" data-anker="master-backup-rueckgaengig" disabled={bkBusy || nl} title={nlGrund} onClick={resetBackupLaden}>↶ {tt("Stand vor letztem Reset wiederherstellen")}</button>}
          {/* 04.09.2026 — LE RETOUR D'UNE RESTAURATION. Elle ecrasait toute
              l'application et rechargeait la page : la mauvaise photo, le
              mauvais jour, et il n'existait plus aucun chemin en arriere. */}
          {vorWh && <button className="btn-ghost" disabled={bkBusy || nl} title={nlGrund} onClick={wiederherstellungRueckgaengig}>
            ↩ {tt("Letzte Wiederherstellung rückgängig")}</button>}
          {/* 05.09.2026, S13 — le mois de paie rouvert a désormais son retour. */}
          {vorMonat && <button data-anker="master-backup-mois-reouvert" className="btn-ghost" disabled={bkBusy} onClick={monatBackupLaden}>
            ↶ {tt("Stand vor Monats-Wiedereröffnung wiederherstellen")}</button>}
        </div>
        {/* ============================================================
            05.09.2026, S100 — LA PREUVE QUI RESTE APRÈS LE TOAST.

            Tableau d'impact du scénario, ligne « Backup » : « photo A prise
            18:05 · où on le lit : DiagnoseView · valeur attendue : la DATE de
            A affichée, PAS la clé ». L'écran ne portait AUCUNE de ces trois
            dates : ni celle de la photo qu'un humain a emportée, ni celles
            des deux photos de secours que les boutons ci-dessus proposent de
            rendre — on cliquait « restaurer » sans savoir QUEL SOIR on
            revient. Les dates viennent des photos elles-mêmes et du Verlauf ;
            aucune clé technique n'est nommée (signature d'échec du scénario :
            « le toast qui nomme backup:werksreset:latest »).
            06.09.2026, S100 (KONF2) — ET LA CARTE N'AVAIT PAS DE NOM.
            « kf-item-z dg-teil » n'est pas une identité : dg-teil est une
            marge partagée (styles.js:5293) que cet écran porte six fois,
            dont le résumé du plan d'auto-réparation rendu bien plus HAUT
            sur la même page. Un querySelector de classe rendait donc
            toujours ce résumé, jamais cette carte-ci — la confirmation
            lisait « 2 technisch reparierbar … » en croyant lire la
            Datensicherung, et son contrôle « aucune clé technique dans la
            carte » ne pouvait plus jamais rougir. La carte a son nom.
            ============================================================ */}
        <div className="kf-item-z dg-teil" data-testid="dg-sicherung">
          <span>💾 {tt("Letztes Vollbackup heruntergeladen")}: {letztesBk
            ? `${tsOderStrich(letztesBk.ts)}${letztesBk.wer ? ` · ${letztesBk.wer}` : ""} · ${letztesBk.schluessel} ${tt("Einträge")} · ${letztesBk.wochen} ${tt("Wochen")}`
            : tt("Noch keines — die Kopie verlässt die App nur, wenn jemand sie herunterlädt.")}</span>
          {resetBackup && <span>↶ {tt("Stand vor letztem Reset")}: {tsOderStrich(resetBackup.erstelltAm)}</span>}
          {/* 27.10.2026 A11 (Rollen-Prüfung) : en lecture seule (QM), le serveur cache backup:* (config.write) — dire pourquoi, pas « aucune sauvegarde ». */}
          {!resetBackup && props.nurLesen && <span data-testid="dg-sicherung-nur-admin">↶ {tt("Stand vor letztem Reset")}: {tt("Inhalt nur für den Administrator")}</span>}
          {vorWh && <span>↩ {tt("Stand vor letzter Wiederherstellung")}: {tsOderStrich(vorWh.erstelltAm)}</span>}
          {/* 25.09.2026 — À LA PLACE QU'AURAIT PRISE LA LIGNE ↩. Là où
              quelqu'un cherche son chemin de retour, il lit pourquoi il n'y en
              a pas. Le motif est celui de l'écriture qui a échoué, mot pour
              mot ; aucune clé technique n'est nommée (même règle que S100). */}
          {!vorWh && vrWeg && <span>⚠ {tt("Kein Rückweg zur letzten Wiederherstellung")}: {tsOderStrich(vrWeg.zeit)} — {vrWeg.grund}</span>}
          {/* S13 : la DATE du point de restauration, le mois qu'il protège et
              le motif de la réouverture — jamais la clé technique. */}
          {vorMonat && <span>↶ {tt("Stand vor Monats-Wiedereröffnung")}: {tsOderStrich(vorMonat.erstelltAm)}
            {vorMonat.monat ? ` · ${vorMonat.monat}` : ""}
            {vorMonat.wer ? ` · ${vorMonat.wer}` : ""}
            {vorMonat.grund ? ` · „${vorMonat.grund}“` : ""}</span>}
        </div>
        {/* ============================================================
            05.09.2026, S94 — LE BANDEAU DE LA COUPURE.

            MESURÉ (tableau d'impact S94, cellule « Backup (coupure) » : « la
            restauration dit où elle s'est arrêtée », lue « bandeau
            DiagnoseView »). La porte SAVAIT déjà le dire — `backupWiederher-
            stellen` jette une erreur qui nomme la clé cassée, ce qui est
            écrit et ce qui reste — mais l'écran n'en faisait qu'un TOAST.
            Un toast s'efface au bout de quelques secondes ; la maison, elle,
            reste à moitié restaurée. Un F5 (le geste même du scénario, 10:30)
            ne trouvait plus rien qui le dise : c'est la signature d'échec
            « la restauration coupée qui laisse l'écran muet ».

            Le bandeau vit tant que la coupure vit (clé `backup:wiederher-
            stellung_abbruch`, hors de la photo) : il NOMME l'étape atteinte,
            dit combien de clés sont écrites et combien restent, et rappelle
            le geste de reprise — libérer la place, relire LA MÊME photo, la
            restauration étant idempotente (elle réécrit tout le plan). Une
            restauration qui aboutit l'efface ; le bouton ne fait qu'accuser
            LECTURE — il ne répare rien et ne prétend pas le contraire.
            ============================================================ */}
        {whAbbruch && (
          <div className="kf-item rot dg-liste">
            <div className="kf-item-h">
              <b className="kf-item-t">⛔ {tt("Wiederherstellung abgebrochen")} — „{whAbbruch.schluessel}"</b>
              <span className="grow" />
              <span className="kf-item-d">{tsOderStrich(whAbbruch.ts)}</span>
            </div>
            <div className="kf-item-z">
              <span>{whAbbruch.geschrieben} {tt("von")} {whAbbruch.gesamt} {tt("Schlüsseln geschrieben")}</span>
              <span>{whAbbruch.verbleibend} {tt("ausstehend")}</span>
              {whAbbruch.erstelltAm && <span>{tt("Stand vom")} {tsOderStrich(whAbbruch.erstelltAm)}</span>}
              {whAbbruch.wer && <span>{whAbbruch.wer}</span>}
            </div>
            {whAbbruch.meldung && <div className="kf-item-g">{whAbbruch.meldung}</div>}
            <div className="kf-item-z">
              <span>→ {tt("Speicherplatz freigeben und dieselbe Datei erneut einlesen — die Wiederherstellung wird vollständig wiederholt.")}</span>
            </div>
            <div className="kf-lt-akt">
              <button className="linkbtn no-print" disabled={nl || undefined} title={nlGrund}
                onClick={() => abbruchQuittieren(wiederherstellungAbbruchQuittieren, { fertig: () => setWhAbbruch(null), melden: (m) => toast && toast(tt(m), "err") })}>
                {tt("Zur Kenntnis genommen")}
              </button>
            </div>
          </div>
        )}
        <div className="hint dg-teil">
          ⚠ {tt("Die Wiederherstellung überschreibt den aktuellen Stand. Vorher am besten ein frisches Backup herunterladen.")}
        </div>
        {/* 05.09.2026 · décision n°24 de Proprietaire (S39, « Backup et droit à
            l'effacement ») : la doctrine est écrite en tête de `lib/backup.js`
            — une restauration est un retour dans le temps, une purge se rejoue
            après. Celui qui appuie ici doit le LIRE, sinon la doctrine ne vit
            que dans un commentaire. Une phrase, par `tt()` : elle s'adresse à
            quelqu'un. */}
        <div className="hint dg-teil">
          ⏳ {tt("Eine Wiederherstellung ist eine Rückkehr in die Zeit: gelöschte Daten aus der Momentaufnahme sind wieder da. Eine Löschung auf Wunsch muss danach erneut ausgeführt werden.")}
        </div>
      </Sec>

      <Sec n="🔐" t="ADMINISTRATOR — DASHBOARDS ZURÜCKSETZEN"
        sub="Leert alle operativen Tabellen, Protokolle, Verläufe und Benachrichtigungen. Einsatzplanung, Stammdaten, Einstellungen, Dispo-Profile, Fahrzeuge, Material-Inventar und QR-Einstellungen bleiben erhalten. Vorher wird automatisch ein Wiederherstellungs-Backup erstellt.">
        <div className="mat-admin-danger">
          <div className="kf-lt-akt dg-tools">
            <button data-anker="master-dashboards-zuruecksetzen" className="btn-mini red" disabled={bkBusy || nl} title={nlGrund} onClick={alleDashboardsLeeren}>{tt("Alle Dashboards zurücksetzen")}</button>
            <button data-anker="master-baustellen-waisen" className="btn-mini red" disabled={bkBusy || nl} title={nlGrund} onClick={baustellenWaisenLeeren}>{tt("Verwaiste Baustellendaten löschen")}</button>
            <button data-anker="master-protokolle-leeren" className="btn-mini red" disabled={bkBusy || nl} title={nlGrund} onClick={protokolleLeeren}>{tt("Nur Protokolle leeren")}</button>
            <span className="fns">{tt("Der Administrator kann alle operativen Inhalte löschen und den vorherigen Stand aus dem automatischen Backup wiederherstellen.")}</span>
          </div>
          {resetAudit.length>0&&<details className="hint dg-teil"><summary>{tt("Protokoll der Zurücksetzungen")} ({resetAudit.length})</summary>
            {resetAudit.slice().reverse().map((a)=><div className="fns" key={a.id}>{tsOderStrich(a.ts)} · <b>{a.wer}</b> · {a.grund} · {a.bereiche} {tt("Bereiche")}</div>)}</details>}
        </div>
      </Sec>
    </fieldset>
  );
}

// Petites primitives locales (mêmes classes que le reste de l'app).
function Sec({ n, t, sub, children, actions, anker }) {
  return (
    <section className="sec" data-anker={anker || undefined}>
      <div className="sec-h"><span className="sec-n">{n}</span><span className="sec-t">{tt(t)}</span>
        {actions && <span className="sec-act">{actions}</span>}</div>
      {sub && <div className="sec-sub">{tt(sub)}</div>}
      <div className="sec-b">{children}</div>
    </section>
  );
}
// 08.11.2026 B.css-mobile : en sombre, le chiffre gardait l encre du feu (C.red/C.amber/C.slate) sur la carte
// sombre (1,9:1 a 2,8:1). Meme cure que le Kpi de la maison (legacy/App.jsx, kvFarbe) : light-dark eclaircit la
// teinte en sombre et la laisse intacte en clair ; repli tel quel sans light-dark.
const kvFarbe = (f) => (typeof CSS !== "undefined" && CSS && CSS.supports && !CSS.supports("color", "light-dark(#000,#fff)") ? f : `light-dark(${f},color-mix(in srgb,${f} 45%,white))`);
function Kpi({ l, v, c }) {
  return (
    <div className="kpi"><div className="ka" style={{ background: c || C.ink }} />
      <div className="kpi-row"><div className={"kv" + (String(v ?? "").length > 10 ? " long" : "")} style={{ color: kvFarbe(c || "var(--tinte)") }}>{v}</div></div>
      <div className="kl">{tt(l)}</div></div>
  );
}
function Empty({ children }) {
  return <div className="empty">{typeof children === "string" ? tt(children) : children}</div>;
}
