// ============================================================
//  ABWESENHEITEN — L'ÜBERSICHT (n°103), habillée n°93.
//  « on doit avoir tout ces übersicht » : qui a Urlaub et quand, qui est
//  malade et sur quelle période, qui s'est déclaré indisponible. Trois
//  familles, périodes von–bis, statut (aktiv / kommend / vorbei), bandeau
//  « heute abwesend ». LECTURE SEULE — l'action sur la planification et la
//  paie passe par les mécanismes existants (Vorschlag, Zuweisung, Cockpit,
//  bascule « pendeln », règles n°64/n°104).
// ============================================================
import { oderLuecke, zahlOderStrich, QUELLE } from "../../../lib/planUngelesen.js"; import { useEffect, useMemo, useRef, useState } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx"; import { AbwesenheitenLage } from "../../verwaltung/components/PersonalLage.jsx"; import SucheKopf from "../../suche/SucheKopf.jsx"; import { zuSchirm } from "../../suche/ziel.js"; import { abwesenheitSuchQuellen, abwSchluessel } from "../sucheQuellen.js";   /* SUCHE-MODULE L5 */ import { darfResturlaubLesen, resturlaubWort, resturlaubJeName } from "../resturlaub.js"; import { sGet } from "../../../lib/storage.js"; import { luAn, LU_SCHALTER } from "../luSchalter.js";   // P1 P40 · QCM ABW.1
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { dateLabel } from "../../../lib/dates.js"; import { feiertageZeitraum } from "../wirkung.js";
import { abwesenheitsListe, heuteAbwesend, krankOhneAU, abwesenheitenFiltern, abwesenheitsNamen, monatsRaster, abwesenheitenCsv,
  auNachreichenFehler, mitAuNachgereicht, AU_ABSCHLUSS_GRUND,
  FREIGABE_WORT, FREIGABE_ZEICHEN, NICHT_VOM_KONTO, monatNormalisiert, tageWort } from "../logic.js"; import { useBerlinTag } from "../useBerlinTag.js"; import { abwesenheitWunsch } from "../../lohn/monatWunsch1223.js"; import StundenTrotzAbwesenheit from "./StundenTrotzAbwesenheit.jsx";
import { verwaltungRepository, darfEinsatzFreigabe } from "../../verwaltung/repository.js"; import { FolgenFreigabeTor } from "../../zwillingFolgen/FolgenTor.jsx"; import { satzFreigabeZurueck } from "../../zwillingFolgen/bleibtImPlan1225.js";
import { frage } from "../../../lib/frage.js";
import { queryClient } from "../../../data/queryClient.js";
import { prepFile, saveFile, downloadText } from "../../../lib/files.js"; import { csvMitBom } from "../../../lib/export/brand.js";
import { uid } from "../../../lib/format.js"; import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import MonatFeld from "../../../components/MonatFeld.jsx";
import { logEreignis } from "../../../lib/verlauf.js"; import WennZahl from "../../smart/components/WennZahl.jsx";
// S05 (05.09.2026) — l'accusé de réception de l'AU. La relance partait déjà
// d'ici (AbwesenheitWaechter) ; l'arrivée, elle, ne se disait à personne.
import { notificationsRepository } from "../../notifications/repository.js"; import UrlaubArbeitHinweis from "./UrlaubArbeitHinweis.jsx"; import UrlaubAenderungen from "./UrlaubAenderungen.jsx"; import { useIstFuerUrlaub } from "../useIstFuerUrlaub.js"; import { useLeseFehler } from "../../../lib/leseFehlerHook.js"; import { allEinsaetze } from "../../../lib/woche.js";   // audit 10.11 Urlaub B1 (décision A) ; T06 (12.11) : les Änderungen d'Urlaub à trancher

// dateLabel attend un OBJET Date — nos périodes sont des chaînes ISO.
// (Bug vu en direct le 06.08 : colonnes von/bis vides dans l'Übersicht.)
const tagLabel = (iso) => {
  if (!iso) return "—";
  const d = new Date(String(iso).slice(0, 10) + "T12:00:00");
  return isNaN(d) ? "—" : dateLabel(d);
};

const ART_IC = { Urlaub: "🏖", Krank: "🤒", Abwesend: "📅", "Nicht verfügbar": "⛔" };

function StatusPille({ status }) {
  return <span className={"abw-pille " + status}>{tt(status)}</span>;
}

function Familie({ icon, titel, zeilen, mitQuelle, nurAktuelle, fam, rest = null }) {   // P1 P40 · QCM ABW.1 : `rest` (Map nom → solde) seulement pour qui lit les comptes, interrupteur allumé
  const sichtbar = nurAktuelle ? zeilen.filter((z) => z.status !== "vorbei") : zeilen;
  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{icon}</span>
        <span className="sec-t">{titel} ({zahlOderStrich(sichtbar.length, QUELLE.abwesend)})</span></div>
      <div className="sec-b">
        {!sichtbar.length && <div className="hint">{tt(oderLuecke("Niemand — zurzeit keine Einträge.", QUELLE.abwesend))}</div>}
        {/* 04.09.2026, ronde RESPONSIVE — CINQ COLONNES NE TIENNENT PAS DANS
            390 px. Le cadre garde `.table-scroll` (loi L3, et les sondes lisent
            `.table-scroll table`) et prend en plus la forme carte : sous 620 px
            chaque `<tr>` devient une carte, le nom en titre, chaque cellule
            rendant son en-tête par `data-lbl`. Rien ne défile plus de côté. */}
        {!!sichtbar.length && <div className="table-scroll ts-karten">
          <table className="tbl tbl-karten">
            <thead><tr><th>{tt("Mitarbeiter")}</th><th>{tt("von")}</th><th>{tt("bis")}</th>
              {mitQuelle ? <th className="abw-md">{tt("Quelle")}</th> : <th className="r">{tt("Tage")}</th>}
              {rest && <th className="r" data-anker="abw-resturlaub-kopf">{tt("Resturlaub")}</th>}<th className="c">{tt("Status")}</th></tr></thead>
            <tbody>{sichtbar.map((z, i) => (
              <tr key={z.antragId || z.name + z.von + i} data-such-key={fam ? abwSchluessel(fam, z) : undefined}>
                <td className="b" data-lbl={tt("Mitarbeiter")}>{z.name}</td>
                <td className="tnum" data-lbl={tt("von")}>{tagLabel(z.von)}</td>
                <td className="tnum" data-lbl={tt("bis")}>{tagLabel(z.bis)}{mitQuelle && z.tage != null && <span className="abw-quelle"> · {z.tage} {tt(tageWort(z.tage))}{z.nichtVomKonto ? ` · ${tt(NICHT_VOM_KONTO)}` : ""}</span>}{mitQuelle && z.tageArt === "kalender" && <span className="abw-quelle"> · {tt("Kalendertage")}</span>}</td>{/* Audit 18-K2 : « Quelle » prend la colonne « Tage » — les jours vont ici. */}
                {mitQuelle ? <td className="abw-quelle abw-md" data-lbl={tt("Quelle")}>{tt(z.quelle)}</td>
                  : <td className="r tnum" data-lbl={tt("Tage")}>{z.tage}{z.nichtVomKonto ? ` · ${tt(NICHT_VOM_KONTO)}` : ""}</td>}
                {rest && <td className="r tnum" data-lbl={tt("Resturlaub")}>{resturlaubWort(rest.get(z.name), z)}</td>}<td className="c" data-lbl={tt("Status")}><StatusPille status={z.status} /></td>
              </tr>))}</tbody>
          </table>
        </div>}
      </div>
    </section>
  );
}

// ============================================================
//  n°33 — LE CONGÉ NE TOUCHE PAS AU PLAN SANS L'ACCORD DE L'EINSATZLEITUNG.
//
//  « Quand un congé recouvre une Schicht DÉJÀ PLANIFIÉE, son influence sur
//    l'Einsatz doit être FREIGEGEBEN AU PRÉALABLE par l'EINSATZLEITER. […]
//    Tant qu'elle n'a pas tranché, le congé est approuvé mais la Schicht reste
//    en l'état, signalée comme conflit à arbitrer. »
//
//  Défaut trouvé le 06.08 (JOSAN-P1-006) : la demande de libération PARTAIT
//  bien (App.jsx, à l'approbation du congé) et l'Einsatzleitung recevait même
//  sa notification — mais AUCUN écran ne montrait la demande et aucun ne
//  permettait de trancher. `einsatzFreigabeEntscheiden` n'était appelée que
//  par les tests. La notification menait au Wochenplan, où rien n'apparaissait.
//  Le conflit restait « offen » indéfiniment : une décision réclamée à
//  quelqu'un qui n'avait nulle part où la prendre.
//
//  L'arbitrage vit ici, là où l'Einsatzleitung regarde déjà qui manque.
// ============================================================
function EinsatzFreigaben({ darfEntscheiden, akteur, drole, toast, schreibRechte = null, weeks = null }) {
  const q = useQuery({
    queryKey: ["verwaltung", "einsatzfreigaben"],
    queryFn: () => verwaltungRepository.einsatzFreigaben(),
  });
  const [busy, setBusy] = useState(null);
  const [grund, setGrund] = useState({}); const [loest, setLoest] = useState({});   // je Antrag : la ligne « Wenn freigegeben » a une solution ; son bouton est alors le premier
  const offen = (q.data || []).filter((f) => f.status === "offen");
  const entschieden = (q.data || []).filter((f) => f.status !== "offen");

  // ------------------------------------------------------------
  //  04.09.2026, ronde des audits · A1-11 / A1-12 — LA DÉCISION ÉTAIT PLUS
  //  LÉGÈRE QUE SA REPRISE. `zuruecknehmen` (juste dessous) pose une `frage()`
  //  complète avec motif obligatoire ; le geste qui TRANCHE — celui qui sort un
  //  homme de ses Schichten, ou qui le laisse dedans malgré un congé accordé —
  //  partait sur un simple clic. La décision de la session du 04.09 (audit §F)
  //  range ce couple parmi les décisions importantes prises d'un clic direct :
  //  « Bist du sicher ? » OUI, mot d'irréversible NON — la reprise existe et
  //  elle est à trois centimètres. Le motif n'est pas redemandé : il est déjà
  //  saisi dans le champ à côté (Pflicht au refus, le bouton reste verrouillé
  //  tant qu'il est vide) — on le RELIT dans la boîte, ce qui est justement
  //  l'occasion de voir ce qui partira au Mitarbeiter.
  // ------------------------------------------------------------
  const entscheiden = async (f, status, direkt = false) => {
    const frei = status === "freigegeben";
    const motiv = (grund[f.antragId] || "").trim();
    const stellen = (f.schichten || []).map((s) => s.baustelle).filter(Boolean);
    const ja = direkt || await frage({
      titel: frei ? tt("Einsatz wirklich freigeben?") : tt("Freigabe wirklich ablehnen?"),
      gefahr: false,
      text: `${f.maName || "—"} · ${tagLabel(f.von)} – ${tagLabel(f.bis || f.von)} · `
        + `${(f.schichten || []).length} ${tt("geplante Schicht(en) betroffen")}`
        + (stellen.length ? ` · ${stellen.join(", ")}` : ""),
      details: (frei
        ? tt("Der Mitarbeiter geht aus diesen Schichten heraus — die Einsatzleitung muss sie neu besetzen. Der Mitarbeiter und die Verwaltung werden benachrichtigt, und der Vorgang steht mit deinem Namen im Verlauf.")
        : tt("Die geplanten Schichten bleiben stehen: der Mitarbeiter arbeitet trotz genehmigtem Urlaub. Der Mitarbeiter und die Verwaltung werden benachrichtigt, und der Vorgang steht mit deinem Namen im Verlauf."))
        + (motiv ? `\n\n${tt("Grund")}: ${motiv}` : ""),
      okLabel: frei ? tt("Ja, freigeben") : tt("Ja, ablehnen"),
    });
    if (!ja) return;
    setBusy(f.antragId);
    try {
      // 04.09.2026, ronde ABC — LE RÔLE VOYAGE AUSSI SUR LA DÉCISION. Le
      // retour (`zuruecknehmen`, juste dessous) portait `drole` et
      // `schreibRechte` depuis la ronde 7 ; le geste qui TRANCHE, non — la
      // porte ne pouvait donc pas lire la matrice pour le seul geste qui sort
      // un homme de ses Schichten. Même couple, même autorité.
      await verwaltungRepository.einsatzFreigabeEntscheiden({
        antragId: f.antragId, status, grund: grund[f.antragId] || null, akteur,
        drole, schreibRechte,
      });
      queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); queryClient.invalidateQueries({ queryKey: ["vertretung"] }); setBusy(null); return true;   // « Freigeben und … einsetzen » (zwillingFolgen) continue seulement après une vraie décision
    } catch (e) {
      // Le message de la porte, mot pour mot — « Monat 2026-08 ist
      // abgeschlossen … » nomme LE mois, et un refus muet ferait croire au clic.
      console.warn("[freigabe]", e);
      toast && toast(tt((e && e.message) || "Entscheidung fehlgeschlagen"), "err");
    }
    setBusy(null);
  };

  // 04.09.2026 — LA REPRISE. Le motif est demandé AVANT le geste, par la
  // `frage()` de la maison (modèle `PraesenzKontrolle.jsx:81-91`) : la
  // personne voit la règle avant de buter dessus. La porte le réclame de
  // toute façon, et refuse sur un mois clos.
  const zuruecknehmen = async (f, fest = "") => {
    const a = fest ? { ok: true, text: fest } : await frage({
      titel: tt("Entscheidung zurücknehmen — Grund ist Pflicht"), gefahr: false,
      text: `${f.maName || "—"} · ${tagLabel(f.von)} – ${tagLabel(f.bis || f.von)}`,
      details: [satzFreigabeZurueck(f, weeks)].filter(Boolean).map((x) => `${x}\n\n`).join("") + tt("Die Freigabe wird wieder „offen“: der Konflikt zwischen dem genehmigten Urlaub und den geplanten Schichten muss erneut entschieden werden. Der Mitarbeiter und die Verwaltung werden benachrichtigt, und der Vorgang steht mit deinem Namen und diesem Grund im Verlauf."),
      eingabe: { label: "Warum wird die Entscheidung zurückgenommen?", pflicht: true, mehrzeilig: true },
      okLabel: tt("Zurücknehmen"),
    });
    if (!a.ok) return;
    setBusy(f.antragId);
    try {
      await verwaltungRepository.einsatzFreigabeZurueckziehen({
        antragId: f.antragId, grund: (a.text || "").trim(), akteur, drole, schreibRechte,
      });
      queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); queryClient.invalidateQueries({ queryKey: ["vertretung"] });
      if (fest) { setBusy(null); return true; } toast && toast(tt("Entscheidung zurückgenommen — die Freigabe ist wieder offen"));
    } catch (e) {
      toast && toast(tt((e && e.message) || "Zurücknehmen fehlgeschlagen"), "err");
    }
    setBusy(null);
  };

  if (q.isError) return <div className="hint orange" role="status" data-testid="einsatzfreigaben-nicht-geladen">⚠ {tt("Einsatz-Freigaben nicht geladen — offene Konflikte werden hier nicht angezeigt.")} <button type="button" className="btn-ghost sm" onClick={() => q.refetch()}>{tt("Erneut laden")}</button></div>;   /* rev 1111 D3 : une lecture ratée ne se lit pas comme « rien à trancher » */ if (!offen.length && !entschieden.length) return null;   // M9 (30.11) : hint orange, l'avertissement de la maison, comme la couche HINTORANGE (hier : hint warn, sans règle)
  return (
    <section className="sec" data-anker="einsatzfreigaben">
      <div className="sec-h"><span className="sec-n">{secIkone("⚖")}</span>
        <span className="sec-t">{tt("EINSATZ FREIGEBEN — GENEHMIGTER URLAUB TRIFFT GEPLANTE SCHICHT")} ({zahlOderStrich(offen.length, QUELLE.abwesend)})</span>
      </div>
      <div className="sec-b">
        <div className="hint">{/* AUD-D06-G2-003 (04.11.2026) : le texte nommait la Verwaltung même quand le Teamleiter avait approuvé */}{tt("Der Urlaub ist genehmigt (Tage abgezogen). Ob der Mitarbeiter WIRKLICH aus seinen geplanten Schichten geht, entscheidet die Einsatzleitung — sie weiß, ob die Baustelle ohne ihn hält. Bis dahin bleibt die Schicht unverändert stehen.")}</div>
        {!offen.length && <div className="hint">{tt("Nichts offen — alle Konflikte sind entschieden.")}</div>}
        {offen.map((f) => (
          <div key={f.antragId} className="kf-item orange" style={{ marginTop: 8 }}>
            <div><b>🏖 {f.maName || "—"}</b> · {tagLabel(f.von)} – {tagLabel(f.bis || f.von)}
              {" · "}<b>{(f.schichten || []).length}</b> {tt("geplante Schicht(en) betroffen")}</div>
            {!!(f.schichten || []).length && (
              <div className="hint" style={{ marginTop: 2 }}>
                {/* n°110 : cette ligne disait `Baustelle · date`, et rien
                    d'autre. L'Einsatzleitung devait décider « ob die
                    Baustelle ohne ihn hält » sans savoir si le Mitarbeiter
                    s'était ENGAGÉ sur cette Schicht. Une confirmée et une
                    simplement prévue s'affichaient à l'identique.
                    `bestaetigt === null` = la question ne se pose pas : on
                    n'écrit alors rien plutôt qu'une demi-vérité. */}
                {f.schichten.map((s, i) => (
                  <span key={i} className="abw-chip">{s.baustelle || "—"} · {tagLabel(s.datum)}
                    {s.bestaetigt === true && <b> · ✓ {tt("bestätigt")}</b>}
                    {s.bestaetigt === false && <> · ⏳ {tt("nicht bestätigt")}</>}
                  </span>))}
              </div>)}
            {darfEntscheiden ? (
              /* 14.10.2026, ANC3 — `einsatzleiter-freigabe-decider` (14 cit.)
                 nomme « LES DEUX boutons de décision (Freigeben / Ablehnen) ET
                 leur champ de motif » : trois éléments, un seul nom, et une
                 ancre nomme UN élément (banc n°467 ④). C'est donc la feuille
                 `.fgrid` qui les tient tous les trois qui porte le nom ;
                 `data-id={f.antragId}` dit DE QUELLE demande, et chaque bouton
                 se vise en descendant. Ce fichier ne portait aucune ancre. */
              <div className="fgrid no-print" style={{ marginTop: 6 }} data-anker="einsatzleiter-freigabe-decider" data-id={f.antragId}>
                {/* 04.09.2026, audit des champs — SEUL enfant du `.fgrid` sans
                    `<label>` (styles.js:3517 en attend un) : le placeholder
                    faisait l'étiquette et disparaissait à la première frappe.
                    Un motif de refus se raconte : textarea, trois lignes. */}
                {/* 04.09.2026, ronde RESPONSIVE — `.fgrid` est une grille
                    `auto-fit minmax(155px,1fr)` : à 390 px elle offrait DEUX
                    colonnes, le motif se serrait dans 155 px et les deux
                    décisions OPPOSÉES se touchaient à côté de lui. Les boutons
                    entrent dans `.fakt`, la rangée d'actions de la maison, qui
                    les étale à 44 px chacun sous 640 px. Le motif, lui, prend
                    sa ligne par la feuille (`.fgrid>.lbl:has(textarea.inp.ta)`)
                    et NON par une classe de plus : le banc
                    agenten-bauD-einsatzfreigabe-fragt-vorher lit `class="lbl"`
                    mot pour mot, et une étiquette visible est une loi. */}
                <label className="lbl">{tt("Grund (bei Ablehnung Pflicht)")}
                  <textarea className="inp ta" rows={3} placeholder={tt("Warum bleibt die Schicht stehen? …")}
                    value={grund[f.antragId] || ""}
                    onChange={(e) => setGrund((g) => ({ ...g, [f.antragId]: e.target.value }))} /></label>
                <FolgenFreigabeTor f={f} toast={toast} freigeben={(direkt) => entscheiden(f, "freigegeben", direkt)} onLoesung={(da) => setLoest((m) => (!!m[f.antragId] === da ? m : { ...m, [f.antragId]: da }))} /><div className="fakt">
                  <button className={loest[f.antragId] ? "btn-ghost" : "bst-ok"} disabled={busy === f.antragId}
                    onClick={() => entscheiden(f, "freigegeben")}>
                    {loest[f.antragId] ? tt((f.schichten || []).length > 1 ? "Nur freigeben, Schichten bleiben offen" : "Nur freigeben, Schicht bleibt offen") : tt("✓ Freigeben — er geht aus der Schicht")}</button>
                  <button className="bst-nein" disabled={busy === f.antragId || !(grund[f.antragId] || "").trim()}
                    title={!(grund[f.antragId] || "").trim() ? tt("Grund angeben") : undefined}
                    onClick={() => entscheiden(f, "abgelehnt")}>
                    {tt("✕ Ablehnen — Schicht bleibt")}</button>
                </div>
              </div>
            ) : (
              <div className="hint" style={{ marginTop: 4 }}>
                ⏳ {tt("Entscheidung: Einsatzleitung")}</div>
            )}
          </div>))}
        {/* 03.09.2026 — PROPRIETAIRE TRANCHE (renvoi n°14) : « HINFÄLLIG » N'EST
            PAS « ABGELEHNT ». Cette ligne posait un ternaire à deux issues :
            tout ce qui n'était pas `freigegeben` sortait sous le mot
            `abgelehnt`, avec la croix du refus. Or la file porte un TROISIÈME
            état depuis le 02.09 : `urlaubStornieren` (verwaltung/repository.js
            l.827-833) fait passer à `hinfaellig` la demande dont le congé a
            été annulé — personne n'a refusé quoi que ce soit, la question a
            cessé de se poser. MESURÉ : un congé approuvé puis storné laissait
            à l'écran « ✕ Anna Meier · 12.08. — abgelehnt · Urlaub storniert —
            keine Freigabe mehr nötig », c'est-à-dire un refus de
            l'Einsatzleitung qui n'a jamais eu lieu, attribué à qui a annulé le
            congé. Chaque état porte donc son mot et son signe : ✓ freigegeben,
            ✕ abgelehnt, ⊘ hinfällig. Lecture prudente pour un état futur
            inconnu — on retombe sur le mot brut du statut plutôt que sur
            « abgelehnt » : ne rien savoir dire vaut mieux que dire un refus. */}
        {!!entschieden.length && (
          <div className="hint" style={{ marginTop: 10 }}>
            {entschieden.map((f) => (
              <div key={f.antragId} className="abw-fg-entschieden" data-fg={f.antragId}>
                {FREIGABE_ZEICHEN[f.status] || "·"} <b>{f.maName}</b> · {tagLabel(f.von)}{f.bis && f.bis !== f.von ? ` – ${tagLabel(f.bis)}` : ""} —{/* audit 10.11 Urlaub m6 : la période entière, pas son premier jour */}
                {" "}{tt(FREIGABE_WORT[f.status] || f.status || "")}
                {f.entschiedenVon ? ` · ${f.entschiedenVon}` : ""}
                {f.grund ? ` · „${f.grund}“` : ""}
                {/* 04.09.2026 — PROPRIETAIRE, 02 h 40 : « ce n'est pas possible de
                    wieder bearbeiten quelque chose de déjà tranché ». Ici,
                    c'était vrai à la lettre : cette ligne était un TEXTE, la
                    porte du repository refusait (« Bereits entschieden ») et
                    aucun rôle, pas même la Geschäftsführung, ne pouvait
                    revenir sur un refus qui garde un homme dans ses Schichten
                    pendant un congé approuvé. Le bouton n'apparaît que pour
                    une décision HUMAINE (freigegeben / abgelehnt) : « ⊘
                    hinfällig » et « ⊘ entfallen » ne sont la décision de
                    personne — les rouvrir fabriquerait une question sans
                    objet (voir la porte, verwaltung/repository.js). */}
                {/* 14.10.2026, ANC3 — DEUX FICHES, UN SEUL BOUTON. Le Drehbuch
                    nomme ce geste `einsatzleiter-freigabe-zuruecknehmen` (8 cit.,
                    KONTROLLE + V3) et `chefin-einsatzfreigabe-zurueck` (2 cit.,
                    V3) — l'extraction le dit : « MÊME POSE ». Un élément ne porte
                    qu'un `data-anker` : le plus cité le prend, et le second va en
                    `data-testid`, que `code-anker.mjs` relève aussi comme ancre
                    du code (« les seuls que Chrome trouvera »). Rien n'est en
                    double, et les deux lecteurs trouvent leur nom. */}
                {darfEntscheiden && (f.status === "freigegeben" || f.status === "abgelehnt") && (
                  <button className="btn-ghost sm no-print" style={{ marginLeft: 6 }}
                    data-anker="einsatzleiter-freigabe-zuruecknehmen" data-testid="chefin-einsatzfreigabe-zurueck" data-id={f.antragId}
                    disabled={busy === f.antragId}
                    onClick={() => zuruecknehmen(f)}>
                    {tt("↩ Entscheidung zurücknehmen")}</button>)}
                {f.zurueckgenommenGrund && <span className="wchip" style={{ marginLeft: 6 }}>
                  ↩ {tt("zurückgenommen")} · {f.zurueckgenommenVon || "—"}</span>}{darfEntscheiden && <FolgenFreigabeTor f={f} toast={toast} entscheidungZurueck={() => zuruecknehmen(f, tt("Rückgängig: Freigabe und Ersatz zusammen zurückgenommen"))} />}
              </div>))}
          </div>)}
      </div>
    </section>
  );
}

// ============================================================
//  n°112 — LES KRANKMELDUNGEN SANS AU.
//
//  L'app promet au Mitarbeiter « Die AU kannst du auch später nachreichen. »
//  Personne ne la réclamait, et — pire — l'écran filtre sur « nur aktuelle &
//  kommende » : un Krank passé SORTAIT DE LA VUE avec son justificatif jamais
//  fourni. Mesuré : Krank du 03.08 sans AU, invisible le 12.
//
//  Cette liste-ci ignore donc le filtre à dessein. Un dossier sans pièce ne
//  cesse pas d'exister parce que la date est passée — c'est même là qu'il
//  devient un problème.
// ============================================================
function AuFehlt({ antraege, setAntraege, toast, akteur, heuteTag = "" }) {
  const offen = useMemo(() => krankOhneAU(antraege, heuteTag || new Date()), [antraege, heuteTag]);   // rev 1111 D4 : le compte de jours suit le jour de Berlin
  const [busy, setBusy] = useState("");
  // 02.09.2026, agents — « un second dépôt écrase l'AU déjà déposée » (A6, la
  // répétition). `mitAuNachgereicht` relit désormais sa porte, mais elle ne
  // peut relire que la liste qu'on lui donne : ici, DEUX clics rapides
  // partaient de la MÊME liste `antraege`, celle capturée au rendu, où
  // `fileId` est encore vide. `busy` est un state — au second clic du même
  // tick il vaut encore "". Un ref, lui, est à jour tout de suite : c'est lui
  // qui tient la porte, le `finally` garantit qu'elle se rouvre.
  const laeuft = useRef(false);
  // 16.10.2026 · BUGS-947 S089-6 — LA LISTE RELUE APRES L'ENVOI. Le depot
  // d'une AU traverse deux attentes (`prepFile`, `saveFile`) ; la liste
  // `antraege` capturee au rendu peut avoir vieilli d'une seconde main
  // pendant ce temps, et `mitAuNachgereicht` ne peut relire que la liste
  // qu'on lui donne — l'ecriture repartait donc d'un etat perime et
  // ecrasait ce que l'autre venait de poser. Ce ref porte TOUJOURS la
  // derniere liste rendue : c'est elle, et non la capture, qui sert apres
  // les attentes.
  const aktuelleAntraege = useRef(antraege);
  useEffect(() => { aktuelleAntraege.current = antraege; }, [antraege]);
  if (!offen.length) return null;

  // n°213 : LA PORTE. L'app relançait à 3, 7 et 14 jours pour une pièce que
  // personne ne pouvait déposer. Elle se pose ICI, là où le manque se
  // constate — et côté bureau, parce qu'une AU arrive souvent en papier au
  // guichet ; le Mitarbeiter garde la sienne dans son formulaire.
  // Convention reprise telle quelle de la déclaration initiale (`App.jsx`
  // `submit`) : prepFile → saveFile(uid()) → {fileId, fname}.
  const nachreichen = async (f, datei) => {
    if (!datei || !setAntraege || laeuft.current) return;
    laeuft.current = true;
    setBusy(f.id);
    try {
      // Audit 18-K3 : LA PORTE D'ABORD. Un refus (AU déjà là, Antrag disparu)
      // ne doit pas laisser derrière lui un fichier que plus rien ne référence.
      const fileId = uid();
      const vorher = (aktuelleAntraege.current || antraege || []).find((a) => a && a.id === f.id);
      const vorFehler = auNachreichenFehler(vorher, { fileId });
      if (vorFehler) { toast && toast(tt(vorFehler), "warn"); setBusy(""); return; }
      const vorbereitet = await prepFile(datei);
      await saveFile(fileId, vorbereitet);
      // S089-6 : la liste la plus fraiche, PAS celle du rendu d'il y a deux
      // attentes. La porte du n°119 juge donc l'Antrag tel qu'il est
      // maintenant, et l'ecriture repart de la liste telle qu'elle est.
      const jetztAntraege = aktuelleAntraege.current || antraege || [];
      const antrag = jetztAntraege.find((a) => a && a.id === f.id);
      const fehler = auNachreichenFehler(antrag, { fileId });
      if (fehler) { toast && toast(tt(fehler), "warn"); setBusy(""); return; }
      // n°119 : l'écriture rend son verdict. Rien qui a des conséquences —
      // trace, message de succès — ne part avant de savoir qu'elle a tenu.
      const ok = await setAntraege(mitAuNachgereicht(jetztAntraege, f.id, {
        fileId, fname: vorbereitet.name, akteur,
      }));
      if (!ok) { setBusy(""); return; }
      logEreignis({
        domaene: "antraege", aktion: "au_nachgereicht", akteur,
        vorher: "ohne AU", nachher: "AU vorhanden",
        ref: { antragId: f.id, name: f.name, von: f.von, bis: f.bis, tageOhneAu: f.tage },
        dateien: [fileId],
      }).catch((e) => console.warn("[au] Verlauf", e));
      // ============================================================
      //  05.09.2026 · S05 — LA MAISON RÉCLAMAIT, ELLE N'ACCUSAIT PAS
      //  RÉCEPTION.
      //
      //  `AbwesenheitWaechter` sonne à 3, 7 et 14 jours (« AU-Bescheinigung
      //  seit zwei Wochen offen »), et `raeumeAuf` retire la relance dès que
      //  la pièce est là. Mais l'ARRIVÉE elle-même ne se disait à personne :
      //  la cloche du bureau passait d'un rappel à rien du tout, et qui
      //  n'avait pas ce dossier en main ne savait pas que le papier était
      //  entré. S05 le nomme (« cloche verwaltung à la réception de l'AU »)
      //  et sa signature d'échec l'écrit : « aucune cloche chez la
      //  Verwaltung ».
      //  L'id est déterministe (`au-eingegangen:<antragId>`) : la deuxième
      //  main qui dépose la même pièce remplace, elle n'empile pas — et la
      //  porte du n°119 (`mitAuNachgereicht`) a de toute façon déjà refusé
      //  le second dépôt.
      // ============================================================
      notificationsRepository.sende({ an: "dispo:verwaltung", typ: "au_eingegangen",
        prioritaet: "info", id: "au-eingegangen:" + f.id,
        titel: "AU eingegangen",
        text: `${f.name || "—"} · ${tagLabel(f.von)}${f.bis && f.bis !== f.von ? " – " + tagLabel(f.bis) : ""}`,
        ziel: { view: "abwesenheiten" },
      }).catch((e) => console.warn("[au] Glocke", e));
      toast && toast(`📎 ${tt("AU-Bescheinigung nachgereicht")} — ${f.name || ""}`);
    } catch (e) {
      toast && toast((e && e.message) || tt("Datei konnte nicht gespeichert werden"), "err");
    } finally {
      laeuft.current = false;
    }
    setBusy("");
  };

  return (
    <section data-anker="einsatzleiter-antr-au-fehlt" className="sec">
      <div className="sec-h"><span className="sec-n">{secIkone("📎")}</span>
        <span className="sec-t">{tt("KRANKMELDUNG OHNE AU-BESCHEINIGUNG")} ({zahlOderStrich(offen.length, QUELLE.abwesend)})</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Die Krankmeldung gilt — die AU darf nachgereicht werden. Nichts wird blockiert und nichts einbehalten; erinnert wird nach 3, 7 und 14 Tagen. Diese Liste zeigt AUCH vergangene Zeiträume: ein Vorgang ohne Beleg verschwindet nicht, weil das Datum vorbei ist.")}</div>
        {offen.map((f) => (
          <div key={f.id} className="kf-item" style={{ marginTop: 6 }}>
            <span><b>🤒 {f.name || "—"}</b> · {tagLabel(f.von)} – {tagLabel(f.bis)}
            {" · "}<b>{f.tage}</b> {tt(tageWort(f.tage))} {tt("ohne AU")}</span>
            {f.stufe && !f.abgeschlossen && <span className="wchip" style={{ marginLeft: 6 }}>
              {tt("erinnert")} · {f.stufe.tage} {tt("Tage")}</span>}
            {/* Q12 (02.09.2026, agents) — RÈGLE DE PROPRIETAIRE : passé un mois
                après la fin de l'arrêt, la relance est close et le dossier
                porte son mot. La ligne RESTE (n°112 : un Vorgang ohne Beleg ne
                disparaît pas), la porte du n°213 reste ouverte — on cesse
                seulement de réclamer. 03.09 : le libellé passe par tt() — la garde
                i18n.coverage ne laisse plus d allemand nu dans le JSX. */}
            {/* 03.09.2026, R04 · A8 — MESURÉ : le mot que porte un dossier clos
                (« AU nie erhalten ») sortait NU, seul allemand de cet écran à
                ne pas passer par tt(). Le garde i18n.coverage ne le voyait pas
                — ce n'est pas un littéral du JSX, c'est une CONSTANTE importée,
                et le parcours d'arbre ne suit pas les imports. Un Roumain lisait
                donc « 🗄 AU nie erhalten · Somație încheiată » : la moitié de la
                puce dans sa langue, l'autre en allemand. */}
            {f.abgeschlossen && <span className="wchip" style={{ marginLeft: 6 }}>
              🗄 {tt(AU_ABSCHLUSS_GRUND)} · {tt("Mahnung beendet")}</span>}
            {setAntraege && <div className="kf-item-z no-print" style={{ marginTop: 6 }}>
              <label className={"btn-ghost sm filebtn" + (busy === f.id ? " disabled" : "")}>
                📎 <span>{busy === f.id ? tt("Wird hochgeladen …") : tt("AU nachreichen")}</span>
                <input type="file" accept="image/*,application/pdf" style={{ display: "none" }}
                  disabled={busy === f.id}
                  onChange={(ev) => { const d = ev.target.files && ev.target.files[0];
                    ev.target.value = ""; nachreichen(f, d); }} />
              </label>
            </div>}
          </div>))}
      </div>
    </section>
  );
}

// Audit 18-M3 — la grille du mois : un Mitarbeiter par ligne, un jour par colonne.
const KEINE_KONTEN = Object.freeze({});
const ART_KURZ = { Urlaub: "U", Krank: "K", Abwesend: "A", "Nicht verfügbar": "N" };
function MonatsRaster({ raster }) {
  if (!raster.zeilen.length) return <div className="hint">{tt("Niemand — in diesem Monat keine Einträge.")}</div>;
  return (
    <div className="table-scroll">
      <table className="tbl">
        <thead><tr><th>{tt("Mitarbeiter")}</th>
          {raster.tage.map((t) => <th key={t} className="c tnum">{t.slice(8)}</th>)}</tr></thead>
        <tbody>{raster.zeilen.map((z) => (
          <tr key={z.name}><td className="b">{z.name}</td>
            {raster.tage.map((t) => <td key={t} className="c" title={z.zellen[t] ? tt(z.zellen[t]) : ""}>
              {z.zellen[t] ? ART_KURZ[z.zellen[t]] || "•" : ""}</td>)}</tr>))}</tbody>
      </table>
      <div className="hint">{tt("U = Urlaub · K = Krank · A = Abwesend · N = Nicht verfügbar")}</div>
    </div>
  );
}

export default function AbwesenheitenView({ antraege, verf, data, drole, akteur, setAntraege, toast }) {
  const [wunsch] = useState(abwesenheitWunsch), [nurAktuelle, setNurAktuelle] = useState(true); const heuteTag = useBerlinTag();   // rev 1111 D4 : écran ouvert à minuit → « heute », statuts et AU suivent le nouveau jour
  const [filterName, setFilterName] = useState(wunsch ? wunsch.name : "");
  const [monatRoh, setFilterMonat] = useState(wunsch ? wunsch.monat : ""); const filterMonat = monatNormalisiert(monatRoh);   // 11.11.2026 (audit module, A2) : la SAISIE reste dans le champ (texte sur Firefox / Safari de bureau) ; seul un mois lisible filtre
  // Wortlaut n°33 : c'est l'EINSATZLEITUNG qui libère. Admin et GF gardent leur
  // droit de regard total ; les autres profils voient le conflit sans trancher.
  // 04.09.2026 — la liste vit maintenant A COTE DE LA PORTE qu elle garde
  // (verwaltung/repository.js) : l ecran la LIT au lieu de la recopier.
  // 04.09.2026, ronde 7 — ET LA SURCHARGE VOYAGE. `darfEinsatzFreigabe` est la
  // MÊME fonction que la porte appelle : l'écran ne peut plus diverger d'elle,
  // et le jour où `SCHREIB_BEREICHE.einsatz_freigabe` existe (src/lib/roles.js,
  // hors de ce chantier), le réglage de la Geschäftsführung est lu ICI ET
  // là-bas sans qu'une ligne bouge. `schreibrechte` est déjà sous la main :
  // c'est l'objet que le Teamleiter écrit dans les Stammdaten.
  const schreibRechte = (data && data.stammdaten && data.stammdaten.schreibrechte) || null;
  const darfEntscheiden = darfEinsatzFreigabe(drole, schreibRechte);
  // QCM ABW.1 : la colonne « Resturlaub » — seulement pour qui lit déjà les
  // comptes (vue « urlaubverw »). Sans ce droit, rien n'est lu.
  const darfRest = luAn(LU_SCHALTER.RESTURLAUB_SPALTE) && darfResturlaubLesen(drole);   // P1 P40 : sous abwesenheit:resturlaub_spalte ; AUS = rien lu, pas de colonne
  const vwQ = useQuery({ queryKey: ["verwaltung", "uebersicht"], queryFn: () => verwaltungRepository.uebersicht(), enabled: darfRest });
  const bueroQ = useQuery({ queryKey: ["lohn", "buero", "fuer-rest"], queryFn: () => sGet("state:buero", []), enabled: darfRest }); const istRest = useIstFuerUrlaub(); const abwUngelesen = useLeseFehler("state:antraege"), restUngelesen = useLeseFehler(["state:antraege", "state:buero", "state:verwaltung"]);   // A3-PERSONAL 23.12 : le même reste que Personal › Urlaub (plan et heures compris), et jamais un chiffre tiré d'une lecture tombée   // sous BUERO_QK (lohn/buero.js:70) : chaque écriture Büro l'invalide aussitôt (n°39)
  const kontoUngelesen = useLeseFehler("state:verwaltung"), urlaubKonto = darfRest && vwQ.data && !kontoUngelesen ? vwQ.data.urlaubKonto || KEINE_KONTEN : null;   // 24.12 : die Tage in der Einheit des Kontos
  const liste = useMemo(() => abwesenheitsListe({
    antraege: antraege || [], verf: verf || {},
    mitarbeiter: (data && data.stammdaten && data.stammdaten.mitarbeiter) || [],
    // 16.10.2026 · BUGS-947 JOSAN-V2-R19 — l'instant part tel quel ; c'est
    // `abwesenheitsListe` qui en nomme le jour de Berlin. Une chaîne ISO
    // coupée à dix caractères aurait été le jour UTC.
    heute: heuteTag || new Date(), feiertage: (von, bis) => feiertageZeitraum(data && data.stammdaten, von, bis),   // audit2 métier A1 : les jours que le compte débite (sans les jours fériés)
    urlaubKonto,
  }), [antraege, verf, data, heuteTag, urlaubKonto]);
  const heute = useMemo(() => heuteAbwesend(liste), [liste]);
  // Audit 18-M3 : le bandeau « heute » lit la liste entière ; les familles,
  // la grille et l'export lisent la liste filtrée. Un mois choisi montre tout
  // le mois — le bouton « nur aktuelle » ne s'applique alors plus.
  const namen = useMemo(() => abwesenheitsNamen(liste), [liste]);
  const gefiltert = useMemo(() => abwesenheitenFiltern(liste, { name: filterName, monat: filterMonat }),
    [liste, filterName, filterMonat]);
  const raster = useMemo(() => monatsRaster(gefiltert, filterMonat), [gefiltert, filterMonat]);   /* SUCHE-MODULE L5 : la recherche lit la liste ENTIÈRE ; arrivée, elle lève les filtres pour que la ligne existe. */ const suchQuellen = useMemo(() => abwesenheitSuchQuellen({ liste, oeffnen: (k) => zuSchirm("abwesenheiten", k, { aktuelleView: "abwesenheiten" }) }), [liste]); const suchKopf = <SucheKopf modulId="abwesenheiten" quellen={suchQuellen} views={["abwesenheiten"]} view="abwesenheiten" beimZiel={() => { setNurAktuelle(false); setFilterName(""); setFilterMonat(""); }} label={tt("Abwesenheiten durchsuchen")} platzhalter={tt("Mitarbeiter, Datum oder Quelle suchen")} kurz={tt("Abwesenheiten durchsuchen")} />;
  const nurAkt = nurAktuelle && !filterMonat;
  const rest = useMemo(() => (darfRest && vwQ.data && !restUngelesen ? resturlaubJeName({ einsaetze: data && Array.isArray(data.weeks) ? allEinsaetze(data) : null, ist: istRest,
    mitarbeiter: (data && data.stammdaten && data.stammdaten.mitarbeiter) || [],
    urlaubKonto: vwQ.data.urlaubKonto || {}, antraege: antraege || [],
    buero: Array.isArray(bueroQ.data) ? bueroQ.data : [], schulungen: vwQ.data.schulungen || [],
    sd: (data && data.stammdaten) || null }) : null), [darfRest, vwQ.data, bueroQ.data, antraege, data, istRest, restUngelesen]);
  const exportieren = () => {
    const name = `Abwesenheiten_${filterMonat || "alle"}.csv`;
    downloadText(name, csvMitBom(name, abwesenheitenCsv(gefiltert)), "text/csv;charset=utf-8");
  };

  /* 14.10.2026, ANC3 — la racine de l'écran porte le nom de la vue
     (`hoch474-abwesenheiten`, 1 cit., V3 ; décision ④, forme K16), comme
     `BilanzSchirm.jsx:39`. */
  return (
    <div className="kf-lt stk rf-komm rf-komm-abw" data-anker="abwesenheiten">{suchKopf}<AbwesenheitenLage liste={liste} heuteWeg={heute} antraege={antraege} weeks={(data && data.weeks) || null} mitarbeiter={(data && data.stammdaten && data.stammdaten.mitarbeiter) || undefined} heute={heuteTag} gelesen={!abwUngelesen} drole={drole} freigabeDarf={darfEntscheiden} auDarf={!!setAntraege} />{wunsch && wunsch.faelle.length && filterMonat === wunsch.monat && filterName === wunsch.name ? <StundenTrotzAbwesenheit faelle={wunsch.faelle} zeilen={raster.zeilen} /> : null}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("📅")}</span>
          <span className="sec-t">{tt("ABWESENHEITEN — WER FEHLT WANN")}</span>
          <span className="grow" />
          <label className="abw-tgl no-print">
            <input type="checkbox" checked={nurAktuelle} onChange={(e) => setNurAktuelle(e.target.checked)} />
            {tt("nur aktuelle & kommende")}
          </label>
        </div>
        <div className="sec-b">
          <div className="hint">{tt("Genehmigte Urlaube und Krankmeldungen sowie „kann nicht“-Tage der Mitarbeiter. Alles hier WIRKT bereits: Abwesende erscheinen nicht im Planungs-Vorschlag, werden bei der Zuweisung markiert, das Cockpit warnt — und der Lohn folgt den Regeln (Konditionen).")}</div>
          <div className="abw-heute">
            <b>{tt("Heute abwesend")} ({zahlOderStrich(heute.length, QUELLE.abwesend)}):</b>
            {!heute.length && abwUngelesen ? <span role="status">{tt("nicht gelesen — die Abwesenheiten konnten nicht geladen werden")}</span> : !heute.length && <span className="abw-alle-da">{tt("niemand — alle an Bord")} 💪</span>}
            {heute.map((h) => (
              <span key={h.name} className="abw-chip">{ART_IC[h.art] || "•"} {h.name}</span>))}<WennZahl view="abwesenheiten" zahl="Heute abwesend" woche="diese" />
          </div>
          <div className="abw-filter no-print" style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8, alignItems: "center" }}>
            <JosanWahl value={filterName} onChange={(e) => setFilterName(e.target.value)} aria-label={tt("Mitarbeiter")}>
              <option value="">{tt("Alle Mitarbeiter")}</option>
              {namen.map((n) => <option key={n} value={n}>{n}</option>)}
            </JosanWahl>
            <MonatFeld className="inp" value={monatRoh} onChange={(e) => setFilterMonat(e.target.value)} aria-label={tt("Monat")} />
            {(filterName || monatRoh) && <button type="button" className="btn-ghost sm"
              onClick={() => { setFilterName(""); setFilterMonat(""); }}>{tt("Filter zurücksetzen")}</button>}
            <span className="grow" />
            <button type="button" className="btn-ghost sm" onClick={exportieren}>⬇ {tt("CSV-Export")}</button>
            <button type="button" className="btn-ghost sm" onClick={() => window.print()}>🖨 {tt("Drucken")}</button>
          </div>
        </div>
      </section>
      {filterMonat && <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("🗓")}</span>
          <span className="sec-t">{tt("Monatsübersicht")} {filterMonat.slice(5)}.{filterMonat.slice(0, 4)}</span></div>
        <div className="sec-b">{raster.zeilen.length || !abwUngelesen ? <MonatsRaster raster={raster} /> : <div className="hint" role="status">{tt("nicht gelesen — die Abwesenheiten konnten nicht geladen werden")}</div>}</div>
      </section>}
      <UrlaubArbeitHinweis antraege={antraege} data={data} /><EinsatzFreigaben weeks={(data && data.weeks) || null} darfEntscheiden={darfEntscheiden} akteur={akteur} drole={drole}
        schreibRechte={schreibRechte} toast={toast} />
      <AuFehlt antraege={antraege || []} setAntraege={setAntraege} toast={toast} akteur={akteur} heuteTag={heuteTag} /> <UrlaubAenderungen drole={drole} antraege={antraege || []} data={data} akteur={akteur} toast={toast} nurLesen={!setAntraege} />
      <Familie icon="🏖" titel={tt("URLAUB (GENEHMIGT)")} zeilen={gefiltert.urlaub} fam="urlaub" mitQuelle nurAktuelle={nurAkt} rest={rest} />
      {(liste.krank.length > 0 || !liste.abwesend.length) && <Familie icon="🤒" titel={tt("KRANK (BESTÄTIGT)")} zeilen={gefiltert.krank} fam="krank" mitQuelle nurAktuelle={nurAkt} />}{/* A3 23.12 : Grund verdeckt → kein „Niemand krank“ */}
      {/* 27.10.2026 (W4) : l'absence d'un autre sans motif, pour qui ne lit pas la santé */}
      {liste.abwesend.length > 0 && (
        <Familie icon="📅" titel={tt("ABWESEND (GRUND FÜR DEIN PROFIL NICHT SICHTBAR)")} zeilen={gefiltert.abwesend} fam="abwesend" mitQuelle nurAktuelle={nurAkt} />)}
      <Familie icon="⛔" titel={tt("NICHT VERFÜGBAR (SELBST GEMELDET)")} zeilen={gefiltert.nichtVerfuegbar} fam="nichtVerfuegbar" nurAktuelle={nurAkt} />
    </div>
  );
}
