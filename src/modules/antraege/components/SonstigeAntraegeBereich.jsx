// ============================================================
//  SonstigeAntraegeBereich — traitement Dispo des Tausch/Vorschuss (P5).
//    Routage : Tausch → Einsatzleiter ; Vorschuss → Lohn/GF (master/
//    teamleiter voient tout). genehmigen/ablehnen + Dokumentation.
//    + Protocole des Check-ins (Pünktlichkeit → Note objective).
// ============================================================
import { FolgenLohnTor } from "../../zwillingFolgen/FolgenTor.jsx"; import { bezug } from "../../gemeinsam/barrierefrei.js"; import { useEffect, useMemo, useState } from "react"; import { useTabellenRunde } from "../../../lib/useTabellenRunde.js"; import { secIkone, zeichen } from "../../gemeinsam/SecIkone.jsx"; import SecFalte from "../../gemeinsam/SecFalte.jsx"; import SucheKopf from "../../suche/SucheKopf.jsx"; import { zuSchirm } from "../../suche/ziel.js"; import { antragSuchQuellen, antragSchluessel } from "../sucheQuellen.js";   /* SUCHE-MODULE L5 */
import { tt } from "../../../i18n.js"; import { namenUngelesen } from "../../verwaltung/nameUngelesen1223.js"; import DatumZeitFeld from "../../../components/DatumZeitFeld.jsx";   // N4 (13.12, app-A MOYEN) : plus de datetime-local natif
import { dateLabel, berlinZeit } from "../../../lib/dates.js"; import { useTauschAutoUmsetzen } from "../../autopilotPlanung/tauschAuto.js";   // AUTO-PLAN lot 2 (14.12) : autopilot:plan_1214 + zwilling:autopilot_1214 (AUS : rien)
import { euro, clean } from "../../../lib/format.js"; import { ohneGrundOk, KEIN_GRUND } from "../ohneGrund.js";
import { getFile } from "../../../lib/files.js";
import DateiVorschau from "../../../components/DateiVorschau.jsx"; import { TauschGetanTor } from "../../zwillingFolgen/FolgenTor.jsx";   // 25.12 : ce que « … einsetzen » a fait, et son Rückgängig (zwilling:loest_alles_1224 ; AUS : rien)
import { DROLE_LABEL, darfSchreiben } from "../../../lib/roles.js";
// 04.09.2026 — décision de la session (audit § F) : Genehmigen / Ablehnen d'un
// Antrag est une décision prise pour quelqu'un d'autre. Elle se demande.
import { frage } from "../../../lib/frage.js"; import { vorschussSelbstGesperrt } from "../vorschussNichtSelbst.js";   // zéro S2 client (audit komm 1111) : sous EIN, pas de geste de décision sur son propre Vorschuss
import { dossierAuditGefallen } from "../../../lib/dossierAudit1219.js"; import { useSonstigeAntraege } from "../hooks.js"; import { altTauschVorschussLesen } from "../repository.js";   // P095-Q1
import WartetAufNetz from "../../../components/WartetAufNetz.jsx"; import { statusLesenFuer, aktuellerStatus, checkinStatusStufe, CHECKIN_STATUS } from "../checkinStatus.js";   // 07.11. ma-checkin-ns (c)
import { abzugFaelligkeit,
  ANTRAG_TYP, typInfo, statusInfo, zustaendigFuer, antraegeFuer, kannBearbeiten, sichtbarTyp, puenktlichkeitInfo, dauerWort,
  antragOffen,
  // 06.09.2026 · S30 — ⑬ l'ordre d'une liste de demandes vit dans le module,
  // pas dans l'écran : la plus RÉCEMMENT déposée en tête, ici comme chez le
  // Mitarbeiter (`antraegeVon`), la corbeille et les check-ins.
  nachEingangAbsteigend,
  // 16.10.2026 · BUGS-947 (S091-2) — l'heure murale de Berlin → l'instant.
  // Voir `CheckinKorrektur#los` plus bas : la valeur d'un `datetime-local`
  // est une heure MURALE, sans fuseau.
  berlinWandMs, vorschussBetragSichtbar, antragWartetAufEntscheidung,   // audit 10.11 Écrans M2 (G40) · Urlaub m3
} from "../logic.js";
// §7 — la timeline et le chemin autorisé : une seule source pour l'écran
// et pour le repository.
import { antragTimeline, ANTRAG_UEBERGANG, liegengebliebene, tauschUmsetzbarFehler, tauschKollegeFehler } from "../timeline.js"; import { tauschPruefungAn, tauschPruefen, genehmigenFehler } from "../tauschPruefung1213.js"; import { TauschPruefungKarte } from "./TauschPruefung1213.jsx"; import { useTauschPruefungDaten } from "../useTauschPruefung1213.js"; import ImpaktVorschau from "../../zwillingRegler/etape5/ImpaktVorschau.jsx"; import EinreichenImpakt from "./EinreichenImpakt1213.jsx";   // Z1 5b (13.12) : aperçu d'impact, clé zwilling:modul_band_1213   // N3 Q2 6.T2 (13.12) : EinreichenImpakt, l'impact calculé au bureau, clé n3:q2_reste_1213 (AUS : jamais monté, rien lu)

const tagLbl = (iso) => (iso ? dateLabel(new Date(iso)) : "—"); const zeitLbl = (iso) => (iso ? berlinZeit(iso) : "—");   // A3 23.12 : un check-in est une HEURE (de Berlin), pas un jour
const maName = (mitarbeiter, id, fb) => (mitarbeiter.find((m) => m.id === id) || {}).name || fb || (id && namenUngelesen(mitarbeiter) ? tt("Name nicht gelesen") : id) || "—";
const rolleLabel = (r) => tt(DROLE_LABEL[r] || r);

export function AntragKarte({ a, sa, drole, toast, mitarbeiter, tauschAnwenden }) {
  const [notiz, setNotiz] = useState("");
  const [datei, setDatei] = useState(null);
  const [dateiGeprueft, setDateiGeprueft] = useState(!a.dateiId);
  const ti = typInfo(a.typ), st = statusInfo(a.status); const q2 = a.typ === "tausch" && ["kollege", "beantragt", "pruefung", "rueckfrage"].includes(a.status) && tauschPruefungAn(); const [q2Einweisung, setQ2Einweisung] = useState(false); const q2Daten = useTauschPruefungDaten(a, q2); const q2Urteil = useMemo(() => (q2 && q2Daten ? tauschPruefen({ antrag: a, ...q2Daten, bestaetigt: a.einweisungBestaetigt || (q2Einweisung ? { von: rolleLabel(drole) } : null) }) : null), [q2, q2Daten, a, q2Einweisung, drole]); const q2Sperre = q2 && a.status !== "kollege" ? (q2Urteil ? genehmigenFehler(q2Urteil) : tt("Qualifikation und Einweisung werden geprüft …")) : null;   // N3 Q2 (13.12) · clé n3:q2_reste_1213 : le collègue jugé avant l'accord (fonction de la case, Nachweis du jour, Einweisung confirmée). AUS : `q2` faux, rien lu, rien rendu, Genehmigen comme hier. Une seule ligne : ce fichier est cité par numéro de ligne.
  // ============================================================
  //  04.09.2026 — DÉCISION DE LA SESSION (audit § F) : « BIST DU SICHER ? »
  //  AUSSI SUR LES DÉCISIONS QUI SE PRENNENT D'UN CLIC DIRECT.
  //
  //  Genehmigen / Ablehnen d'un Antrag Tausch, Vorschuss ou Urlaub ne détruit
  //  rien — mais c'est une DÉCISION, prise pour quelqu'un d'autre, d'un seul
  //  clic, au milieu d'une liste où toutes les cartes se ressemblent. La
  //  session a tranché : elles reçoivent la question, SANS le mot
  //  d'irréversibilité (elles restent révisables — la porte de retour est
  //  soixante lignes plus bas, `zuruecknehmen`).
  //
  //  Les deux étapes du MILIEU — « In Prüfung nehmen », « Rückfrage stellen »
  //  — n'en reçoivent pas : elles ne tranchent rien, elles disent où en est le
  //  dossier. Demander « es-tu sûr ? » pour un geste sans conséquence est ce
  //  qui apprend à répondre oui sans lire.
  //
  //  Le motif (`notiz`) est déjà exigé par le bouton pour un refus : la boîte
  //  le NOMME au lieu de le redemander. Sans `eingabe`, `frage()` rend un
  //  BOOLÉEN — d'où `if (!ja) return;`.
  // ============================================================
  const wrap = async (status) => {
    if (a.dateiId && !dateiGeprueft) return toast && toast(tt("Bitte zuerst das hochgeladene Dokument öffnen"), "warn");
    if (status === "genehmigt" || status === "abgelehnt") {
      const wer = maName(mitarbeiter, a.mitarbeiterId, a.name);
      const betrag = a.typ === "vorschuss" && a.betrag != null && vorschussBetragSichtbar(drole) ? " · " + euro(a.betrag) : "";
      const ja = await frage({
        titel: status === "genehmigt"
          ? tt("Diesen Antrag genehmigen?") : tt("Diesen Antrag ablehnen?"),
        text: `${tt(ti.label)} — ${wer}${betrag}`,
        details: vorschussFolge([
          status === "genehmigt"
            ? tt("Der Mitarbeiter wird benachrichtigt. Die Entscheidung steht mit deinem Namen im Verlauf.")
            : !clean(notiz) ? tt("Der Mitarbeiter wird benachrichtigt. Die Entscheidung steht mit deinem Namen im Verlauf.") : tt("Der Mitarbeiter wird mit deinem Grund benachrichtigt. Die Entscheidung steht mit deinem Namen im Verlauf."),
          clean(notiz) ? `${tt("Notiz")}: „${clean(notiz)}“` : "",
          tt("Die Entscheidung kann später mit einem Grund zurückgenommen werden."),
        ].filter(Boolean).join("\n"), { status, a, wer, drole }),
        gefahr: status === "abgelehnt",   // P065-G3 (11.11.2026) : accorder n'efface rien — ni corbeille ni bouton rouge
        okLabel: status === "genehmigt" ? tt("Genehmigen") : tt("Ablehnen"),
      });
      if (!ja) return;
    }
    try { await sa.antragBearbeiten({ id: a.id, status, notiz: status === "abgelehnt" && ohneGrundOk(a.typ) && !clean(notiz) ? KEIN_GRUND : notiz, bearbeitetVon: drole, ...(q2 && status === "genehmigt" && q2Einweisung ? { einweisungBestaetigt: true } : {}) }); toast && toast("✓ " + tt("Antrag bearbeitet")); }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };
  // 11.08 — l'inscription au plan. `tauschUmsetzen` exécute l'écriture AVANT
  // de marquer l'Antrag : si le plan refuse, l'Antrag reste « genehmigt » et
  // le travail reste à faire. On ne marque jamais fait ce qui ne l'est pas.
  const umsetzFehler = a.typ === "tausch" && a.status === "genehmigt"
    ? tauschUmsetzbarFehler(a) : null;
  const umsetzen = async () => {
    try {
      await sa.tauschUmsetzen({ id: a.id, umgesetztVon: drole,
        anwenden: tauschAnwenden ? async (x) => tauschAnwenden(x) : null });
      toast && toast("✓ " + tt("Tausch im Plan eingetragen"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
  }; useTauschAutoUmsetzen({ a, sa, drole, tauschAnwenden, toast, darf: kannBearbeiten(drole, a.typ), fehler: umsetzFehler });   // AUTO-PLAN lot 2 (14.12) : genehmigt → im Plan, sans second clic, sous l'autopilote (AUS : rien)
  // ============================================================
  //  04.09.2026 — LES DEUX PORTES DE RETOUR, SUR LA CARTE TRANCHÉE.
  //
  //  ① `abgelehnt → pruefung` : LA PORTE EXISTAIT DÉJÀ (timeline.js —
  //     « une décision se rouvre, elle ne s'efface pas »), et l'écran
  //     l'ignorait : la ligne `["beantragt","pruefung","rueckfrage"]`
  //     enfermait TOUT le bloc d'actions. Zéro code de porte, un bouton
  //     (audit : « RÉVISABLE SANS ÉCRAN »).
  //  ② `genehmigt → pruefung` : la porte est neuve (`genehmigungZuruecknehmen`).
  //  Le motif est Pflicht dans les deux cas — même verrou que la Rückfrage et
  //  l'Ablehnung juste au-dessus : le bouton reste inactif tant que la notiz
  //  est vide, et il dit pourquoi.
  // ============================================================
  const zurueckziehbar = (a.status === "abgelehnt" || a.status === "genehmigt")
    && (kannBearbeiten(drole, a.typ) && !vorschussSelbstGesperrt(a))
    && !(Array.isArray(a.abzuege) && a.abzuege.length)  // l'argent est parti : autre porte
    && !(a.typ === "tausch" && a.status === "genehmigt" && a.umgesetztVon);
  const zuruecknehmen = async () => {
    if (!clean(notiz)) return toast && toast(tt("Grund ist Pflicht"), "warn");
    try {
      if (a.status === "abgelehnt")
        await sa.antragBearbeiten({ id: a.id, status: "pruefung", notiz, bearbeitetVon: drole });
      else
        await sa.genehmigungZuruecknehmen({ id: a.id, grund: notiz, akteur: drole, rolle: drole });
      toast && toast("↩ " + tt("Entscheidung zurücknehmen") + " — " + tt("Erledigt"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };

  // ============================================================
  //  24.09.2026 — ORDRE DE PROPRIETAIRE (100 % Seitenabdeckung) : LA DISPOSITION
  //  N'AVAIT AUCUN BOUTON SUR UN TAUSCH « KOLLEGE ».
  //
  //  Mesuré à l'écran : ["beantragt","pruefung","rueckfrage"] (plus bas)
  //  boutonne seul le bloc d'actions — un Tausch qui « wartet auf die
  //  Zusage des Kollegen » n'a longtemps eu droit qu'à cette ligne muette.
  //  Deux Tausch de sonde sont restés ouverts depuis le 17.09, la case du
  //  demandeur bloquée sans que la Disposition puisse y toucher. La porte
  //  exige un motif — même verrou que `zuruecknehmen`/`kollegeAntwortZurueck`
  //  juste au-dessus : le champ `notiz` est partagé, la porte se garde par
  //  `kannBearbeiten`, comme les autres actes de ce Tausch sur cette carte.
  // ============================================================
  const tauschDispoZurueckziehen = async () => {
    if (!clean(notiz)) return toast && toast(tt("Grund ist Pflicht"), "warn");
    try {
      await sa.tauschZurueckziehen({ id: a.id, grund: notiz, akteur: drole, rolle: drole });
      toast && toast("✕ " + tt("Antrag zurückgezogen"));
      setNotiz("");
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };
  // 04.09.2026 (ronde 7) — reprendre la réponse du collègue. Le magasin
  // refuse sans droit, sans motif, sur un tausch déjà inscrit au plan ou déjà
  // tranché ; l'écran dit le refus au lieu de l'avaler.
  const kollegeAntwortZurueck = async () => {
    if (!clean(notiz)) return toast && toast(tt("Grund ist Pflicht"), "warn");
    try {
      await sa.tauschKollegeAntwortZuruecknehmen({ id: a.id, grund: notiz,
        akteur: drole, rolle: drole });
      toast && toast("↩ " + tt("Antwort des Kollegen zurückgenommen"));
      setNotiz("");
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };

  const dateiOeffnen = async () => {
    let f; try { f = await getFile(a.dateiId); } catch (e) { return toast && toast(tt((e && e.message) || "Datei konnte nicht geladen werden"), "err"); }
    if (!f) { setDateiGeprueft(true); return toast && toast(tt("Datei nicht gefunden — Entscheidung ohne Dokument möglich"), "warn"); }   // A3-PERSONAL 23.12 : comme l'AU (App.jsx openAU), une pièce perdue ne bloque plus la décision pour toujours
    setDateiGeprueft(true);
    setDatei(f);
  };
  return (
    <div className={"kf-item " + st.farbe} data-anker={"antrag." + a.id} data-such-key={antragSchluessel(a)}>
      <div className="kf-item-h">
        <b className="kf-item-t">{zeichen(ti.ic)} {tt(ti.label)} — {maName(mitarbeiter, a.mitarbeiterId, a.name)}</b>
        <span className="grow" />
        {a.typ === "vorschuss" && a.betrag != null && vorschussBetragSichtbar(drole) && <span className="kf-chip grau">{euro(a.betrag)}</span>}
        <span className={"kf-chip " + st.farbe}>{tt(st.label)}</span><WartetAufNetz schluessel="state:sonstige_antraege" liste="antraege" id={a.id} klasse="kf-chip orange" wort="noch nicht beim Server" />
      </div>
      <div className="kf-item-z">
        <span>➜ {tt("zuständig")}: {zustaendigFuer(a.typ).map(rolleLabel).join(" / ")}</span>
        {a.zielMitarbeiterId && <span>{zeichen("🔄")} {tt("mit")}: {maName(mitarbeiter, a.zielMitarbeiterId)}</span>}
        <span>{zeichen("📅")} {tagLbl(a.createdAt)}</span>
      </div>
      {a.grund && <div className="kf-item-g">{a.grund}</div>}
      {/* 03.09.2026 — le décideur voit POURQUOI une ligne est tombée sans lui :
          Schicht annulée, case déjà échangée, ou Mitarbeiter retiré. Sans ce
          mot, il chercherait une décision qu'il n'a jamais prise. */}
      {a.entfallenGrund && <div className="kf-item-g">⚠️ {tt(a.entfallenGrund)}</div>}
      {a.dateiId && <div className="antrag-upload-pruefung">
        <button className="linkbtn" onClick={dateiOeffnen}>📎 {a.fname || tt("Hochgeladenes Dokument ansehen")}</button>
        {!dateiGeprueft && <span className="fns">{tt("Vor der Entscheidung öffnen")}</span>}
        {datei && <DateiVorschau file={datei} onClose={() => setDatei(null)} />}
      </div>}
      {a.bearbeitungNotiz && <div className="kf-item-g">📝 {a.bearbeitungNotiz}{a.bearbeitetVon ? " — " + rolleLabel(a.bearbeitetVon) : ""}</div>}
      {/* §7 — LA TIMELINE. Le demandeur doit voir OÙ en est sa demande
          sans appeler quelqu'un ; le décideur, ce qu'il en a fait. */}
      <div className="antrag-timeline">
        {antragTimeline(a).map((s) => (
          <span key={s.schritt} className={"antrag-tl-schritt tl-" + s.zustand}>{tt(s.wort)}</span>
        ))}
      </div>
      {q2 && <TauschPruefungKarte urteil={q2Urteil} bestaetigt={q2Einweisung} onBestaetigt={setQ2Einweisung} darfBestaetigen={a.status !== "kollege" && kannBearbeiten(drole, a.typ)} schonBestaetigt={a.einweisungBestaetigt || null} />}{["beantragt", "pruefung", "rueckfrage"].includes(a.status) && ((kannBearbeiten(drole, a.typ) && !vorschussSelbstGesperrt(a))
        ? <div data-anker="chefin-vorschuss" className="kf-lt-akt no-print" style={{ flexWrap: "wrap" }}>
            {/* 04.09 — RÈGLE (3), audit-felder B (l.216) : étiquette VISIBLE
                (un placeholder disparaît à la frappe et n'est plus une
                étiquette) et trois lignes — c'est un motif, pas un mot. */}
            <label className="lbl grow" style={{ minWidth: 0 }}>{tt("Notiz (Dokumentation)")}
              <textarea className="inp ta" rows={3}
                value={notiz} onChange={(e) => setNotiz(e.target.value)} /></label>
            {/* §7 : les deux étapes du milieu. « In Prüfung » dit que
                quelqu'un s'en occupe ; « Rückfrage » rend la balle au
                demandeur au lieu de le laisser attendre un refus. */}
            {ANTRAG_UEBERGANG[a.status].includes("pruefung") &&
              <button className="btn-ghost sm" onClick={() => wrap("pruefung")}>{zeichen("👁")} {tt("In Prüfung nehmen")}</button>}
            {ANTRAG_UEBERGANG[a.status].includes("rueckfrage") &&
              <button className="btn-ghost sm" disabled={!clean(notiz)}
                title={clean(notiz) ? "" : tt("Eine Rückfrage braucht eine Frage — bitte die Notiz ausfüllen")}
                onClick={() => wrap("rueckfrage")}>❔ {tt("Rückfrage stellen")}</button>}
            {/* S38 (11.09.2026) — accorder est une DÉCISION : le bouton reprend
                la phrase de la garde du clic (l.60), la même que le toast. */}
            {/* R3.3 : depuis « Rückfrage », accorder n'est pas un passage permis
                (ANTRAG_UEBERGANG) — le bouton n'apporte qu'un toast d'erreur. */}
            {ANTRAG_UEBERGANG[a.status].includes("genehmigt") &&
            <button className="btn-ghost sm" disabled={!dateiGeprueft || !!tauschKollegeFehler(a, "genehmigt") || !!q2Sperre}
              title={tauschKollegeFehler(a, "genehmigt") ? tt(tauschKollegeFehler(a, "genehmigt")) : q2Sperre ? tt(q2Sperre) : dateiGeprueft ? "" : tt("Bitte zuerst das hochgeladene Dokument öffnen")}
              onClick={() => wrap("genehmigt")} data-geste="antrag-genehmigen">✓ {tt("Genehmigen")}</button>}{/* audit 10.11 Urlaub m3 : le refus de la porte (tauschKollegeFehler) se dit AVANT le clic */}
            {/* n°221 : même verrou que la Rückfrage une ligne plus haut —
                un refus exige son motif (décision 09.08 ; frères n214/n220). */}
            {/* S38 (11.09.2026) — le motif ne couvrait QU'UN des deux verrous :
                pièce lue ET motif écrit. Un refus dont la pièce n'était pas
                ouverte se taisait alors même que la notice était remplie. */}
            <button className="btn-ghost sm" disabled={!dateiGeprueft || !(clean(notiz) || ohneGrundOk(a.typ))}
              title={!dateiGeprueft ? tt("Bitte zuerst das hochgeladene Dokument öffnen")
                : (!(clean(notiz) || ohneGrundOk(a.typ)) ? tt("Eine Ablehnung braucht einen Grund — bitte die Notiz ausfüllen") : "")}
              onClick={() => wrap("abgelehnt")} data-geste="antrag-ablehnen">✕ {tt("Ablehnen")}</button>
          </div>
        // n°96 : visible pour Verwaltung/Einsatzplanung/Lohn — la décision
        // attend la GF ou le Teamleiter.
        : <div className="fns">⏳ {tt("Entscheidung")}: {zustaendigFuer(a.typ).map(rolleLabel).join(" / ")}</div>)}{a.typ === "tausch" && ["beantragt", "pruefung", "rueckfrage"].includes(a.status) && kannBearbeiten(drole, a.typ) && <ImpaktVorschau geste="tausch" antrag={a} />}{/* Z1 5b (13.12) : aperçu d'impact du Schichttausch — clé zwilling:modul_band_1213 (AUS : rien). Vorschuss : jamais (paie). */}{["kollege", "beantragt", "pruefung", "rueckfrage"].includes(a.status) && kannBearbeiten(drole, a.typ) && tauschPruefungAn() && <EinreichenImpakt a={a} />}{/* N3 Q2 6.T2 : Schichten, Stunden, Besetzung, Ersatz — clé n3:q2_reste_1213 ; AUS : rien */}
      {/* 11.08 — ON N'ÉCHANGE PAS SANS L'ACCORD DU COLLÈGUE. Tant qu'il n'a
          pas répondu, l'écran dit chez QUI l'affaire attend, au lieu d'offrir
          un bouton que le magasin refuserait. */}
      {/* 04.09.2026 — la carte TRANCHÉE reprend une voix : le décideur (ou plus
          haut) peut rouvrir, avec un motif. Ce qui est déjà EXÉCUTÉ — coupe
          écrite, plan changé — n'est pas ici : ce sont des faits, ils ont leur
          propre porte. */}
      {zurueckziehbar &&
        <div className="kf-lt-akt no-print" style={{ flexWrap: "wrap" }}>
          {/* 04.09 — RÈGLE (3) : label + trois lignes (audit-felder l.217). */}
          <label className="lbl grow" style={{ minWidth: 0 }}>{tt("Grund (Pflicht)")}
            <textarea className="inp ta" rows={3}
              value={notiz} onChange={(e) => setNotiz(e.target.value)} /></label>
          <button className="btn-ghost sm" disabled={!clean(notiz)}
            title={clean(notiz) ? "" : tt("Grund ist Pflicht")}
            onClick={zuruecknehmen}>↩ {tt("Entscheidung zurücknehmen")}</button>
        </div>}
      {a.status === "genehmigt" && Array.isArray(a.abzuege) && a.abzuege.length > 0 &&
        <div className="fns">{zeichen("💶")} {tt("Vom Lohn abgezogen")} — {tt("Stornieren")}: {tt("Lohn")}</div>}
      {a.status === "kollege" && (
        <div className="antrag-kollege-antwort">
          <div className="fns">⏳ {tt("Wartet auf die Zusage von")} {maName(mitarbeiter, a.zielMitarbeiterId)}</div>
          {/* 24.09.2026 — le seul geste qui manquait à cette carte : la
              Disposition retire un Tausch qui attend encore le collègue, au
              lieu de le laisser dormir sur sa case. */}
          {(kannBearbeiten(drole, a.typ) && !vorschussSelbstGesperrt(a)) &&
            <div className="kf-lt-akt no-print" style={{ flexWrap: "wrap" }}>
              <label className="lbl grow" style={{ minWidth: 0 }}>{tt("Grund (Pflicht)")}
                <textarea className="inp ta" rows={3}
                  value={notiz} onChange={(e) => setNotiz(e.target.value)} /></label>
              <button className="btn-ghost sm" disabled={!clean(notiz)}
                title={clean(notiz) ? "" : tt("Grund ist Pflicht")}
                onClick={tauschDispoZurueckziehen}>✕ {tt("Zurückziehen (Dispo)")}</button>
            </div>}
        </div>)}
      {/* 04.09.2026 (ronde 7) — LA PAROLE DU COLLÈGUE SE REPREND. Son refus
          ferme l'Antrag et la Dispo pouvait déjà le rouvrir — mais la réponse
          elle-même restait gravée sur la ligne : l'échange redémarrait avec
          une vieille absence à l'écran (audit §2). La demande retourne
          exactement où elle attendait : chez le collègue. */}
      {a.typ === "tausch" && a.kollegeAntwort && !a.umgesetztVon
        && a.status !== "umgesetzt" && a.status !== "genehmigt" && (
        <div className="antrag-kollege-antwort">
          <div className="fns">
            {a.kollegeAntwort === "ja" ? "✓ " + tt("Dein Kollege sagt zu") : "✕ " + tt("Dein Kollege sagt ab")}
            {a.kollegeGrund ? " — " + a.kollegeGrund : ""}
          </div>
          {(kannBearbeiten(drole, a.typ) && !vorschussSelbstGesperrt(a)) &&
            <div className="kf-lt-akt no-print" style={{ flexWrap: "wrap" }}>
              {/* 04.09 — RÈGLE (3) : label + trois lignes. */}
              <label className="lbl grow" style={{ minWidth: 0 }}>{tt("Grund (Pflicht)")}
                <textarea className="inp ta" rows={3} data-anker="antrag.kollege-antwort-grund" data-id={a.id}
                  value={notiz} onChange={(e) => setNotiz(e.target.value)} /></label>
              <button className="btn-ghost sm" data-anker="antrag.kollege-antwort-zuruecknehmen" data-id={a.id} disabled={!clean(notiz)}
                title={clean(notiz) ? "" : tt("Grund ist Pflicht")}
                onClick={kollegeAntwortZurueck}>
                ↩ {tt("Antwort des Kollegen zurücknehmen")}</button>
            </div>}
        </div>)}
      {(a.kollegeRuecknahmen || []).map((r, i) => (
        <div key={i} className="fns">
          ↩ {tt("Antwort des Kollegen zurückgenommen")}
          {r.antwort ? ` (${r.antwort === "ja" ? tt("Zusage") : tt("Absage")})` : ""}
          {" — "}{r.grund}{r.zurueckVon ? " · " + r.zurueckVon : ""}
        </div>))}
      {/* …et l'accord PRODUIT un Vorschlag : c'est ce clic-ci qui écrit le
          plan. Avant le 11.08, l'accord ne menait nulle part et le plan
          devait être corrigé de mémoire. */}
      {a.typ === "tausch" && a.status === "genehmigt" && kannBearbeiten(drole, a.typ) && (
        umsetzFehler
          ? <div className="fns">⚠ {tt(umsetzFehler)}</div>
          : <div className="kf-lt-akt no-print">
              <button className="btn-prim" disabled={!tauschAnwenden}
                title={tauschAnwenden ? "" : tt("Der Plan ist von hier aus nicht erreichbar")}
                data-geste="antrag-tausch-eintragen" data-id={a.id} onClick={umsetzen}>
                {zeichen("🔄")} {tt("Tausch jetzt im Plan eintragen")}</button>
              <span className="fns">{tt("Erst dieser Klick ändert den Plan.")}</span>
            </div>)}
      {a.status === "umgesetzt" &&
        <div className="fns">✓ {tt("Im Plan getauscht")}{a.umgesetztVon ? " — " + rolleLabel(a.umgesetztVon) : ""}</div>}
    </div>
  );
}

/** 04.09.2026 (ronde 7) — une ligne du Papierkorb : ce qu'elle portait, et la
 *  main qui la ramène. Le motif est Pflicht ; le magasin refuse sans lui et
 *  sans le droit de décider de ce type d'Antrag. */
export function PapierkorbKarte({ a, sa, drole, toast, mitarbeiter = [] }) {
  const [grund, setGrund] = useState("");
  const ti = typInfo(a.typ);
  const zurueck = async () => {
    if (!clean(grund)) return toast && toast(tt("Grund ist Pflicht"), "warn");
    try {
      await sa.antragWiederherstellen({ id: a.id, grund, akteur: drole, rolle: drole });
      toast && toast("↩ " + tt("Antrag wiederhergestellt"));
      setGrund("");
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };
  return (
    <div className="kf-item grau" data-anker="antrag.papierkorb" data-id={a.id}>
      <div className="kf-item-h">
        <b className="kf-item-t">{zeichen("🗑")} {tt(ti.label)} — {maName(mitarbeiter, a.mitarbeiterId, a.name)}</b>
        <span className="grow" />
        {a.typ === "vorschuss" && a.betrag != null && vorschussBetragSichtbar(drole) && <span className="kf-chip grau">{euro(a.betrag)}</span>}
        <span className="kf-chip grau">{zeichen("📅")} {tagLbl(a.deletedAt)}</span>
      </div>
      {a.grund && <div className="kf-item-g">{a.grund}</div>}
      {(kannBearbeiten(drole, a.typ) && !vorschussSelbstGesperrt(a)) &&
        <div className="kf-lt-akt no-print" style={{ flexWrap: "wrap" }}>
          {/* 04.09 — RÈGLE (3) : label + trois lignes. */}
          <label className="lbl grow" style={{ minWidth: 0 }}>{tt("Grund (Pflicht)")}
            <textarea className="inp ta" rows={3}
              value={grund} onChange={(e) => setGrund(e.target.value)} /></label>
          <button className="btn-ghost sm" disabled={!clean(grund)}
            title={clean(grund) ? "" : tt("Grund ist Pflicht")}
            onClick={zurueck}>↩ {tt("Wiederherstellen")}</button>
        </div>}
    </div>
  );
}

// ============================================================
//  04.09.2026 — CORRIGER UN CHECK-IN (dignité).
//
//  Le pointage horodate le CLIC. Sans réseau sur le chantier, après un
//  décalage de Schicht, ou pointé de la voiture garée devant, l'heure est
//  fausse — et son écart au début planifié est descendu dans la NOTE du
//  Mitarbeiter. Rien ne la relevait.
//
//  Le formulaire demande les DEUX choses que le magasin exige : l'heure
//  réelle et le MOTIF. Le bouton reste inactif tant qu'il manque l'un des
//  deux, et il dit lequel. Le magasin refuse de toute façon sans droit, sans
//  motif et sur mois clos (leçon S050 — « le bouton peut se cacher, le
//  magasin doit refuser ») : l'écran n'est pas la serrure.
// ============================================================
function CheckinKorrektur({ c, sa, drole, toast }) {
  const [offen, setOffen] = useState(false);
  const [am, setAm] = useState("");
  const [grund, setGrund] = useState("");
  const [busy, setBusy] = useState(false);
  if (!darfSchreiben("durchfuehrung", drole)) return null;

  // ============================================================
  //  16.10.2026 · BUGS-947 (S091-2) — « 06:00 » EST SIX HEURES À BERLIN,
  //  PAS DANS LE FUSEAU DU NAVIGATEUR.
  //
  //  `new Date("2026-09-01T06:00")` — la valeur brute d'un `datetime-local`,
  //  sans suffixe de fuseau — est lue par la norme comme une heure LOCALE :
  //  celle de la machine qui affiche l'écran. Sur un navigateur de la
  //  Disposition qui n'est pas réglé sur Berlin, l'instant écrit était
  //  décalé d'une à plusieurs heures.
  //
  //  Ce n'est pas un affichage : cette correction RETIRE l'ancien point de
  //  Puenktlichkeit et pose le nouveau (§2.6). Le décalage entrait donc dans
  //  la note du salarié — une correction qui PUNIT au lieu de réparer. Et il
  //  décidait aussi du mois de paie vérifié par le verrou de la porte
  //  (S092-1) : un mois arrêté pouvait être visé sans que la clôture le sache.
  //
  //  Le placeholder du motif juste en dessous dit l'intention sans ambiguïté :
  //  « Ankunft war 06:00 » — l'heure du chantier, donc l'heure allemande.
  //  `berlinWandMs` (logic.js) la convertit en instant en NOMMANT
  //  Europe/Berlin, hiver et été.
  // ============================================================
  const los = async () => {
    const g = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})/.exec(String(am || "").trim());
    const ms = g ? berlinWandMs(g[1], +g[2], +g[3]) : null;
    if (ms == null) { toast && toast(tt("Neue Uhrzeit fehlt oder ist unlesbar"), "err"); return; }
    setBusy(true);
    try {
      await sa.checkinKorrigieren({ checkinId: c.id, amNeu: new Date(ms).toISOString(),
        grund, akteur: drole, rolle: drole });
      toast && toast("↩ " + tt("Check-in korrigiert"));
      setOffen(false); setAm(""); setGrund("");
    } catch (e) { toast && toast(tt(e.message), "err"); }
    setBusy(false);
  };

  if (!offen)
    return (
      <div className="kf-lt-akt no-print">
        <button className="btn-ghost sm" onClick={() => setOffen(true)}
          title={tt("Die Uhrzeit des Klicks ist nicht immer die Uhrzeit der Ankunft — die Note folgt der Korrektur.")}>
          ↩ {tt("Check-in korrigieren")}
        </button>
      </div>
    );

  return (
    <div className="kf-lt-form kf-revision">
      <label className="lbl" {...bezug("son-1").lbl}>{tt("Tatsächliche Ankunft")}</label>
      <DatumZeitFeld {...bezug("son-1").feld} value={am}
        onChange={(e) => setAm(e.target.value)} />
      <label className="lbl" {...bezug("son-2").lbl}>{tt("Grund (Pflicht)")}</label>
      <textarea {...bezug("son-2").feld} className="inp ta" rows={2} value={grund}
        placeholder={tt("z. B. kein Netz auf der Baustelle — Ankunft war 06:00")}
        onChange={(e) => setGrund(e.target.value)} />
      <div className="kf-lt-akt">
        <button className="bst-ok" disabled={busy || !am || !clean(grund)}
          title={!am ? tt("Tatsächliche Ankunft angeben")
            : clean(grund) ? "" : tt("Grund ist Pflicht")}
          onClick={los}>↩ {tt("Korrigieren")}</button>
        <button className="btn-ghost sm" disabled={busy}
          onClick={() => { setOffen(false); setAm(""); setGrund(""); }}>{tt("Abbrechen")}</button>
      </div>
      <div className="hint">{tt("Der alte Punkt der Pünktlichkeitsnote wird zurückgenommen, der neue gesetzt. Der Mitarbeiter wird benachrichtigt.")}</div>
    </div>
  );
}

// 07.11.2026 · ma-checkin-ns (c) — LE STATUT DU JOUR, lu par l'Einsatzleitung
// (ma_status_lesen : schreiben.plan). Rien sans droit, en démo ou en panne.
export const STATUS_HEUTE_TAKT_MS = 60000; function StatusHeute({ mitarbeiter, drole }) {   // P015-F5 : rien n'est demandé au serveur sans le droit du plan
  const [liste, setListe] = useState(null);
  const tabRunde = useTabellenRunde(/^ma_checkin_status$/); useEffect(() => {
    let lebt = true;
    const lies = () => { if (typeof document !== "undefined" && document.hidden) return; statusLesenFuer(drole).then((l) => { if (lebt && l) setListe(l); }, () => {}); }; lies();   // HF11 (17.11.2026) : le statut du téléphone arrive sans recharger l'écran — relu toutes les 60 s et au retour sur l'onglet
    const takt = setInterval(lies, STATUS_HEUTE_TAKT_MS); if (typeof document !== "undefined") document.addEventListener("visibilitychange", lies); return () => { lebt = false; clearInterval(takt); if (typeof document !== "undefined") document.removeEventListener("visibilitychange", lies); };
  }, [drole, tabRunde]);
  if (!liste) return null;
  return (
    <section className="sec" data-anker="einsatzleitung-checkin-status">
      <div className="sec-h"><span className="sec-n">{secIkone("🚗")}</span>
        <span className="sec-t">{tt("STATUS DER MITARBEITER")} ({liste.length})</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Unterwegs · Vor Ort · Feierabend — vom Mitarbeiter gemeldet, vom Server mit Uhrzeit versehen.")}</div>
        {!liste.length && <div className="hint" style={{ marginTop: "var(--sp-2)" }}>{tt("Heute noch keine Meldung.")}</div>}
        <div className="kf-liste" style={{ marginTop: "var(--sp-2)" }}>
          {liste.map((z) => {
            const akt = aktuellerStatus(z);
            const st = CHECKIN_STATUS.find((x) => x.key === akt);
            const zeit = akt === "feierabend" ? z.feierabendAm : akt === "vorort" ? z.vorOrtAm : z.unterwegsAm;
            return (
              <div key={z.ref} className="kf-item">
                <div className="kf-item-h"><b className="kf-item-t">{st ? tt(st.label) : "—"} · {maName(mitarbeiter, z.mitarbeiterId)}</b>
                  <span className="grow" /><span className="kf-chip grau">{z.baustelle || "—"}</span>
                  {z.vorOrtAm && z.minuten != null && <span className="kf-chip grau">{tt(checkinStatusStufe(z.minuten).label)}</span>}</div>
                <div className="kf-item-z"><span>🕒 {zeitLbl(zeit)}</span></div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default function SonstigeAntraegeBereich({ drole = "einsatzleiter", toast, mitarbeiter = [], tauschAnwenden = null }) {
  const sa = useSonstigeAntraege();
  const meine = useMemo(() => antraegeFuer(sa.antraege, drole), [sa.antraege, drole]);
  // n°96 : voir ≠ décider — la corbeille ne montre que les types que ce rôle
  // a le droit de voir, exactement comme les listes vivantes.
  const papierkorb = useMemo(
    () => (sa.papierkorb || []).filter((a) => sichtbarTyp(drole, a.typ)),
    [sa.papierkorb, drole]);
  const typen = ANTRAG_TYP.filter((typ) => sichtbarTyp(drole, typ)); // n°96 : voir ≠ décider
  const saGefallen = dossierAuditGefallen(["state:sonstige_antraege"]); const checkins = useMemo(() => [...(sa.checkins || [])].sort((a, b) => String(b.am).localeCompare(String(a.am))), [sa.checkins]);   /* SUCHE-MODULE L5 */ const suchQuellen = useMemo(() => antragSuchQuellen({ mitBetrag: vorschussBetragSichtbar(drole), antraege: meine, typen: ANTRAG_TYP.filter((typ) => sichtbarTyp(drole, typ)), label: { typ: (x) => tt(typInfo(x).label), status: (x) => tt(statusInfo(x).label), name: (a) => maName(mitarbeiter, a.mitarbeiterId, a.name), kollege: (a) => (a.zielMitarbeiterId ? maName(mitarbeiter, a.zielMitarbeiterId, "") : "") }, oeffnen: (k) => zuSchirm("antr", k, { aktuelleView: "antr" }) }), [meine, drole, mitarbeiter]);
  if (sa.laedt) return <div className="hint">{tt("Wird geladen …")}</div>;

  return (
    <div className="kf-lt antrag-dispo-split rf-komm rf-komm-antr"><SucheKopf modulId="antraege" quellen={suchQuellen} views={["antr"]} view="antr" label={tt("Tausch & Vorschuss durchsuchen")} platzhalter={tt("Mitarbeiter, Grund, Betrag oder Status suchen")} kurz={tt("Tausch & Vorschuss suchen")} />
      {typen.map((typ) => {
        const info = typInfo(typ);
        // §7 : « offen » ne veut plus dire « beantragt » seulement — une
        // demande en Prüfung ou en Rückfrage n'est pas réglée non plus.
        // n°69 : cette liste vivait ICI, en dur, et oubliait `kollege` puis
        // `genehmigt`. Or `genehmigt` n'est pas la fin — le Tausch attend son
        // inscription au plan, le Vorschuss son retrait au 15. La règle vit
        // maintenant dans le module, et nomme ce qui est CLOS plutôt que ce
        // qui court : un état ajouté demain reste visible au lieu de tomber.
        // 06.09.2026 · S30 — ⑬ …et dans l'ORDRE du module : la demande déposée
        // à l'instant, celle que la cloche vient d'annoncer, se lit EN TÊTE.
        // Le magasin ajoute à la fin ; sans ce tri, le neuf tombait sous les
        // demandes des semaines passées, dans le panneau même dont le n°69 dit
        // qu'il sert à voir « ce qu'il reste à faire ». Ce qui DORT a déjà son
        // signal (le chip « ⏳ N liegen zu lange »), le neuf n'en avait aucun.
        const nachTyp = (offenGesucht) => nachEingangAbsteigend(
          meine.filter((a) => a.typ === typ && antragOffen(a.status) === offenGesucht));
        const offen = nachTyp(true);
        const erledigt = nachTyp(false);
        // §7 : ce qui dort. « Eingereicht depuis dix jours » n'est pas un
        // statut, c'est un oubli — et il ne se cherche pas, il se voit.
        const schlaeft = liegengebliebene(offen);
        return <section className={"sec antrag-einzeln " + typ} key={typ}>
          <div className="sec-h"><span className="sec-n">{secIkone(info.ic)}</span>
            <span className="sec-t">{tt(typ === "tausch" ? "SCHICHT-TAUSCH" : "VORSCHÜSSE")} ({saGefallen && !offen.length ? "—" : offen.length} {tt("offen")}{offen.some((x) => !antragWartetAufEntscheidung(x.status)) ? ` · ${offen.filter((x) => antragWartetAufEntscheidung(x.status)).length} ${tt("zu entscheiden")}` : ""})</span>{/* audit 10.11 Urlaub m3 : un Vorschuss genehmigt reste « offen » (sa retenue est due, n°69) — le titre dit combien attendent encore la décision */}
            {schlaeft.length > 0 &&
              <span className="kf-chip orange" style={{ marginLeft: 8 }}>
                ⏳ {schlaeft.length} {tt("liegen zu lange")}</span>}
          </div>
          <div className="sec-b">
            <div className="hint antrag-einzeln-hint">{tt(typ === "tausch"
              ? "Eigener Tausch-Bereich — zuständig ist die Einsatzleitung."
              : "Eigener Vorschuss-Bereich — die Entscheidung treffen Geschäftsführung und Lohnbuchhaltung.")}</div>
            {typ === "tausch" && <TauschGetanTor />}{!offen.length && <div className="hint" style={{ marginTop: "var(--sp-2)" }}>{saGefallen ? tt("Anträge nicht gelesen.") : tt(typ === "tausch" ? "Keine offenen Tauschanträge." : "Keine offenen Vorschüsse.")}</div>}
            <div className="kf-liste" style={{ marginTop: "var(--sp-3)" }}>
              {offen.map((a) => <AntragKarte key={a.id} a={a} sa={sa} drole={drole} toast={toast} mitarbeiter={mitarbeiter} tauschAnwenden={tauschAnwenden} />)}
            </div>
            {erledigt.length > 0 && <details className="antrag-archiv"><summary>✓ {tt("Bearbeitet")} ({erledigt.length})</summary>
              <div className="kf-liste">{erledigt.map((a) => <AntragKarte key={a.id} a={a} sa={sa} drole={drole} toast={toast} mitarbeiter={mitarbeiter} tauschAnwenden={tauschAnwenden} />)}</div>
            </details>}
          </div>
        </section>;
      })}

      {/* 04.09.2026 (ronde 7) — LE PAPIERKORB. `antragLoeschen` détruisait la
          ligne : un Vorschuss porte un MONTANT et le motif d'un homme, un
          Tausch porte l'accord d'un collègue. La pièce est maintenant marquée,
          elle sort des listes, et elle revient — avec un motif, comme partout
          ailleurs dans la maison. */}
      {papierkorb.length > 0 && <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("🗑")}</span>
          <span className="sec-t">{tt("PAPIERKORB")} ({papierkorb.length})</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Gelöschte Anträge werden nicht vernichtet — Betrag, Grund und Dokument bleiben lesbar und lassen sich wiederherstellen.")}</div>
          <div className="kf-liste" style={{ marginTop: "var(--sp-2)" }}>
            {papierkorb.map((a) => (
              <PapierkorbKarte key={a.id} a={a} sa={sa} drole={drole} toast={toast}
                mitarbeiter={mitarbeiter} />
            ))}
          </div>
        </div>
      </section>}

      <StatusHeute mitarbeiter={mitarbeiter} drole={drole} /><AltTauschVorschuss drole={drole} />

      <SecFalte falte={false}
        kopf={<><span className="sec-n">{secIkone("🟢")}</span>
          <span className="sec-t">{tt("CHECK-IN-PROTOKOLL")} ({saGefallen && !checkins.length ? "—" : checkins.length})</span></>}>
        <div className="sec-b">
          <div className="hint">{tt("„Ich bin vor Ort“ der Mitarbeiter — die Pünktlichkeit fließt in die objektive Note ein.")}</div>
          {!checkins.length && <div className="hint" style={{ marginTop: "var(--sp-2)" }}>{saGefallen ? tt("Check-ins nicht gelesen.") : tt("Noch keine Check-ins.")}</div>}
          <div className="kf-liste" style={{ marginTop: "var(--sp-2)" }}>
            {checkins.map((c) => {
              const pi = puenktlichkeitInfo(c.stufe);
              return (
                <div key={c.id} className={"kf-item " + pi.farbe}>
                  <div className="kf-item-h"><b className="kf-item-t"><i className="zeichen-punkt" data-farbe={pi.farbe} aria-hidden="true" /> {maName(mitarbeiter, c.mitarbeiterId)}</b>
                    <span className="grow" /><span className="kf-chip grau">{c.baustelle || "—"}</span>
                    <span className={"kf-chip " + pi.farbe}>{tt(pi.label)}{c.minuten > 0 ? ` · ${dauerWort(c.minuten)}` : ""}</span></div>
                  <div className="kf-item-z"><span>🕒 {zeitLbl(c.am)}</span>
                    {/* Rien n'est effacé : l'heure d'origine reste lisible. */}
                    {(c.korrekturen || []).length > 0 &&
                      <span className="kf-chip grau" title={tt("Die ursprüngliche Uhrzeit bleibt im Verlauf lesbar.")}>
                        ↩ {tt("korrigiert")}</span>}
                  </div>
                  {(c.korrekturen || []).map((k, i) => (
                    <div key={i} className="hint">
                      ↩ {zeitLbl(k.amAlt)} → {zeitLbl(k.amNeu)} — {k.grund}
                      {k.akteur ? " · " + k.akteur : ""}
                    </div>))}
                  <CheckinKorrektur c={c} sa={sa} drole={drole} toast={toast} />
                </div>
              );
            })}
          </div>
        </div>
      </SecFalte>
    </div>
  );
}

// ============================================================
//  11.11.2026 · P095-Q1 — LES ANCIENS TAUSCH / VORSCHUSS DE state:antraege.
//  Écrits par le formulaire d'avant le module (12.–18.07.2026), exclus de la
//  liste héritée, absents de state:sonstige_antraege : ils n'apparaissaient
//  nulle part. On les MONTRE, en lecture seule — aucun bouton, aucune écriture.
// ============================================================
/** La liste rendue (pure) : qui, quoi, quand, quel état ; le montant seulement pour qui le lit. */
export function AltTauschVorschussListe({ liste = [], drole }) {
  if (!liste.length) return null;
  return (
    <section className="sec" data-anker="antraege-alt-tausch-vorschuss">
      <div className="sec-h"><span className="sec-n">{secIkone("🗂")}</span>
        <span className="sec-t">{tt("ÄLTERE TAUSCH- UND VORSCHUSS-ANTRÄGE")} ({liste.length})</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Nur zur Ansicht — vor der Umstellung gestellt, hier wird nichts entschieden.")}</div>
        <div className="kf-liste">
          {liste.map((a) => (
            <div key={a.id} className="kf-item" data-id={a.id}>
              <div className="kf-item-h"><b className="kf-item-t">{zeichen(typInfo(a.typ).ic)} {tt(typInfo(a.typ).label)} · {a.name || "—"}</b>
                <span className="grow" /><span className={"kf-chip " + statusInfo(a.status).farbe} data-status={statusInfo(a.status).key}>{tt(statusInfo(a.status).label)}</span></div>
              <div className="fns">{tagLbl(a.erstellt)}{a.typ === "vorschuss" && a.betrag !== "" && vorschussBetragSichtbar(drole) && a.betrag != null ? " · " + euro(a.betrag) : ""}{clean(a.detail || a.grund) ? " · " + clean(a.detail || a.grund) : ""}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
/** Le conteneur : une lecture à l'ouverture, rien si elle échoue ou si la liste est vide. */
function AltTauschVorschuss({ drole }) {
  const [liste, setListe] = useState([]);
  const tabRunde = useTabellenRunde(/^team_anforderung/); useEffect(() => {
    let lebt = true;
    altTauschVorschussLesen(drole).then((l) => { if (lebt) setListe(l || []); }, () => {});
    return () => { lebt = false; };
  }, [drole, tabRunde]);
  return <AltTauschVorschussListe liste={liste} drole={drole} />;
}
/** 25.12.2026 (A6) : unter der Rückfrage steht, was der Vorschuss mit der Auszahlung macht ; nur wer den Betrag sieht. */
function vorschussFolge(text, { status, a, wer, drole }) {
  if (status !== "genehmigt" || a.typ !== "vorschuss" || !(+a.betrag > 0) || !vorschussBetragSichtbar(drole)) return text;
  return <>{text}<FolgenLohnTor geste="auszahlung" drole={drole} daten={{ maId: a.mitarbeiterId || "", name: wer, betrag: +a.betrag, monat: abzugFaelligkeit(new Date().toISOString()) || "" }} /></>;
}
