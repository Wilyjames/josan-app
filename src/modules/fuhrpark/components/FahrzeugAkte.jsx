// ============================================================
//  HF-FUHRPARK-ÜBERGABE (18.11.2026) — L'AKTE DU VÉHICULE, LE PROTOCOLE EN
//  LECTURE ET LE FAHRTENBUCH DE LA FLOTTE. Sous `fuhrpark:fahrzeug_akte`
//  (AUS : chaque composant rend `null`, l'écran est celui d'avant).
//
//  LECTURE SEULE. Aucun bouton de ce fichier n'écrit : ce sont des
//  `role="button"` (comme `LeseKnopf`), donc ils traversent le garde
//  `<fieldset disabled>` du profil en lecture seule (Kraftstoff-Manager) — le
//  Wortlaut (23) : « il VOIT TOUT et ne peut RIEN modifier ». Les champs de
//  filtre viennent de l'appelant (`Eingabe` = LeseFeld), pour la même raison.
//  Aucune lecture nouvelle : tout vient de `fp` (state:fuhrpark), des fichiers
//  déjà référencés par la pièce (getFile), du Wochenplan (`data`) et des
//  Kraftstoff-Anfragen que « Fahrten je Fahrzeug » lit déjà.
// ============================================================
import { useMemo, useState } from "react"; import { leerSatz, QUELLE } from "../../../lib/planUngelesen.js"; import { fzI, fzS, fzSec } from "../fzIkon.jsx";   // M12 lot 3 · F4 (clé fuhrpark:glocke_lot3_1205 ; AUS : les emoji d'hier)
import { karten } from "../../gemeinsam/gleitTabelle1226.js"; import { useQuery, useQueryClient } from "@tanstack/react-query";
import { keinFalschesGruenAn } from "../../../lib/keinFalschesGruen1219.js"; import { tt } from "../../../i18n.js"; import { dossierAuditAn } from "../../../lib/dossierAudit1219.js";
import { berlinTag, heuteIso } from "../../../lib/dates.js";
import { verlaufListe } from "../../../lib/verlauf.js"; import { VerlaufFrisch, dazu, istGefallen } from "../../verlauf/frisch.js"; import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx";
import { aktionLabel } from "../../verlauf/aktionen.js";
import { unterkunftRepository, UNTERKUNFT_QK } from "../../unterkunft/repository.js";
import { datumDe } from "../../unterkunft/logic.js";
import { useLeitstand } from "../../kraftstoff/hooks.js";
import { fahrtenJeFahrzeug, fahrzeugNutzungssperre, fahrzeugWarnung, befristetZugeordnet } from "../logic.js";
import {
  fahrzeugAkteAn, letzteBewegung, haltePerioden, fahrtenbuch, halterAbweichung, dauerText, zeitText,
  akteChronik, CHRONIK_TYPEN, planGegenIst, papierProtokolle, artWort, artIkon,
} from "../fahrzeugAkte.js";
import { Knopf, Modal, ProtokollAnsicht, PapierAnsicht } from "../protokollAnsicht.jsx";
import { fahrzeugAkteStil } from "./fahrzeugAkteStil.js";
import {
  planEinsaetze, akteJournalSichtbar, akteUnterkunftSichtbar, journalFuerFahrzeug, journalWert, ohneBetrag,
  aktuellerHalter, halterUnterkunft, akteMitarbeiter,
} from "../akteLot2.js";   // n°1065f (lot 2) : Journal, Unterkunft — chacun sous sa clé, AUS = rien de neuf

// ------------------------------------------------------------
//  ① La CARTE Übergabe/Rückgabe : dernier mouvement, écart, accès au Verlauf.
// ------------------------------------------------------------
export function UebergabeKarteAkte({ f, fp, maName, onAkte }) {
  if (!fahrzeugAkteAn()) return null;
  const letzte = letzteBewegung(fp.protokolle, f.id);
  const abw = halterAbweichung(f, fp.protokolle, maName);
  const anzahl = (fp.protokolle || []).filter((p) => p && p.fahrzeugId === f.id).length + papierProtokolle(fp.dokumente, f.id).length;
  return (
    <div className="fz-akte-karte" data-anker="fp.akte-karte" data-id={f.id}>
      <div className="fz-akte-letzte">
        {letzte ? <><b>{artIkon(letzte)} {tt(artWort(letzte))}</b> · {letzte.maName || "—"} · {zeitText(letzte.wann)}{Number.isFinite(+letzte.km) ? ` · ${letzte.km} km` : ""}{letzte.tank ? ` · ${tt("Tank")} ${letzte.tank}` : ""}</>
          : <span className="fz-akte-leer">{tt(leerSatz("Noch kein Übergabe-Protokoll", QUELLE.fuhrpark))}</span>}
      </div>
      {abw && <div className="kf-abl kf-hinweis" data-anker="fp.akte-abweichung" data-art={abw.art}>{fzI("⚠")}{tt(abw.text)}</div>}
      <Knopf className="btn-ghost sm" data-anker="fp.akte-verlauf" data-id={f.id} onClick={() => onAkte(f)}>{fzI("🗂")}{tt("Verlauf")} ({anzahl})</Knopf>
    </div>
  );
}

// ------------------------------------------------------------
//  ③ L'AKTE du véhicule : tête (détenteur, km, carburant, alertes),
//     détenteurs successifs, plan contre réalité, chronologie filtrable.
// ------------------------------------------------------------
export function FahrzeugAkteSheet({ fahrzeug: f, fp, data, maName = (id) => id, onClose, toast, start = null, drole = "" }) {
  const [typ, setTyp] = useState("alle");
  const [offen, setOffen] = useState(start);
  const [reiter, setReiter] = useState("akte");   // n°1065f ① : « akte » tant que l'onglet Journal n'existe pas (AUS / sans la vue Verlauf)
  const journalDa = akteJournalSichtbar(drole), ukDa = akteUnterkunftSichtbar(drole);
  const lt = useLeitstand({ enabled: true });
  const personal = akteMitarbeiter(data);   // n°1065f ④ : `[]` sous AUS fuhrpark:akte_wochenplan_1124 (l'Akte d'aujourd'hui)
  const fahrten = useMemo(() => {
    const zeile = fahrtenJeFahrzeug({ fahrzeuge: [f], mitarbeiter: personal, einsaetze: planEinsaetze(data), anfragen: lt.anfragen, zuordnungen: fp.zuordnungen, periode: "monat", ankerIso: null })[0];
    return zeile ? zeile.fahrten : [];
  }, [f, data, lt.anfragen, fp.zuordnungen, personal]);
  const letzte = letzteBewegung(fp.protokolle, f.id);
  const halter = haltePerioden(fp.protokolle, f.id);
  const chronik = akteChronik({ fahrzeugId: f.id, protokolle: fp.protokolle, dokumente: fp.dokumente, ereignisse: fp.ereignisse, zuordnungen: fp.zuordnungen, fahrten });
  const liste = typ === "alle" ? chronik : chronik.filter((x) => x.typ === typ);
  const abw = halterAbweichung(f, fp.protokolle, maName);
  const plan = planGegenIst({ fahrzeugId: f.id, fahrten, protokolle: fp.protokolle }).slice(0, 12);
  const pannen = (fp.ereignisse || []).filter((e) => e && e.fahrzeugId === f.id && !e.deletedAt && e.typ === "panne" && e.status !== "erledigt");
  const alarme = [fahrzeugNutzungssperre(f), fahrzeugWarnung(f), abw && abw.text, pannen.length ? `${pannen.length} offene Panne(n)` : null].filter(Boolean);
  const oeffne = (x) => setOffen(x); const befristet = befristetZugeordnet(fp.zuordnungen, f, heuteIso());   // A4 23.12
  return (
    <Modal titel={`${fzS("🗂")}${[f.kennzeichen || tt("ohne Kennzeichen"), f.name].filter(Boolean).join(" · ")}`} onClose={onClose} breit>
      <div className="fz-akte-kopf" data-anker="fp.akte" data-id={f.id}>
        <div className="fz-akte-kachel"><span>{tt("Fahrer laut Fuhrpark")}</span><b>{f.mitarbeiterId ? maName(f.mitarbeiterId) || "—" : befristet ? tt("kein fester Fahrer") : tt("frei")}</b>{befristet && <small>{tt("bis")} {datumDe(befristet.bis)}: {befristet.name || maName(befristet.maId) || tt("eine Person")}</small>}</div>
        <div className="fz-akte-kachel"><span>{tt("Letztes Protokoll")}</span><b>{letzte ? `${tt(artWort(letzte))} · ${letzte.maName || "—"}` : "—"}</b><small>{letzte ? zeitText(letzte.wann) : ""}</small></div>
        <div className="fz-akte-kachel"><span>{tt("Kilometerstand")}</span><b>{letzte && Number.isFinite(+letzte.km) ? `${letzte.km} km` : "—"}</b></div>
        <div className="fz-akte-kachel"><span>{tt("Tankstand")}</span><b>{(letzte && letzte.tank) || "—"}</b></div>
        {ukDa && <AkteUnterkunftKachel f={f} fp={fp} maName={maName} />}
      </div>
      {alarme.length > 0 && <div className="fz-akte-alarme" data-anker="fp.akte-alarme">{alarme.map((a) => <div key={a} className="kf-abl kf-hinweis">{fzI("⚠")}{tt(a)}</div>)}</div>}
      {journalDa && <div className="fz-akte-filter" role="tablist" aria-label={tt("Akte")} data-anker="fp.akte-reiter">
        {[["akte", "Akte"], ["journal", "Journal"]].map(([k, l]) => <Knopf key={k} role="tab" data-anker={"fp.akte-reiter-" + k} className={"kf-chip klickbar" + (reiter === k ? " blau" : " grau")} aria-selected={reiter === k} onClick={() => setReiter(k)}>{tt(l)}</Knopf>)}
      </div>}
      {journalDa && reiter === "journal" ? <AkteJournal f={f} maName={maName} /> : <>

      <h4 className="fz-akte-h">{tt("Fahrer im Verlauf")} ({halter.length})</h4>
      {halter.length ? <div className={"table-scroll" + karten(halter.length)}><table className="tbl fz-akte-tbl" data-anker="fp.akte-halter"><thead><tr><th>{tt("Mitarbeiter")}</th><th>{tt("Von")}</th><th>{tt("Bis")}</th><th>{tt("Dauer")}</th><th className="r">km</th></tr></thead>
        <tbody>{halter.map((h) => <tr key={(h.vonId || "") + (h.bisId || "")}><td className="b" data-l={tt("Mitarbeiter")}>{h.maName || "—"}{h.hinweis === "ohne_uebernahme" && <span className="kf-chip orange"> {tt("ohne Übernahme")}</span>}</td>
          <td data-l={tt("Von")}>{h.von ? zeitText(h.von) : "—"}</td><td data-l={tt("Bis")}>{h.bis ? zeitText(h.bis) : <span className="kf-chip blau">{tt("hat das Fahrzeug")}</span>}</td>
          <td data-l={tt("Dauer")}>{dauerText(h.dauerMs)}</td><td className="r mono" data-l="km">{h.kmVon ?? "—"} → {h.kmBis ?? "…"}</td></tr>)}</tbody></table></div>
        : <p className="hint">{tt(leerSatz("Noch keine Übergabe per Protokoll.", QUELLE.fuhrpark))}</p>}

      {plan.length > 0 && <><h4 className="fz-akte-h">{tt("Wochenplan und Tank gegen Protokoll")}</h4>
        <ul className="fz-akte-plan" data-anker="fp.akte-plan">{plan.map((x, i) => <li key={x.tag + x.geplant + x.quelle + i} data-quelle={x.quelle}><b>{x.tag.split("-").reverse().join(".")}</b> · {tt(x.quelle === "anfrage" ? "Tank-Anfrage von" : "geplant")} {x.geplant || "—"} · {x.art === "anderer" ? <span className="kf-chip orange">{tt("Fahrzeug bei")} {x.gehalten.join(", ")}</span> : <span className="kf-chip rot">{tt("ohne Übergabe-Protokoll")}</span>}{x.baustelle ? ` · ${x.baustelle}` : ""}</li>)}</ul></>}

      <h4 className="fz-akte-h">{tt("Chronik")} ({liste.length})</h4>
      <div className="fz-akte-filter" role="group" aria-label={tt("Chronik filtern")}>
        {[["alle", "Alle"], ...CHRONIK_TYPEN].map(([k, l]) => <Knopf key={k} className={"kf-chip klickbar" + (typ === k ? " blau" : " grau")} aria-pressed={typ === k} onClick={() => setTyp(k)}>{tt(l)}</Knopf>)}
      </div>
      <ol className="fz-akte-chronik" data-anker="fp.akte-chronik">
        {liste.slice(0, 200).map((x) => (
          <li key={x.id} data-typ={x.typ}>
            <span className="fz-akte-zeit">{zeitText(x.wann)}</span>
            <span className="fz-akte-titel">{tt(x.titel)}</span>
            <span className="fz-akte-text">{x.text}</span>
            {(x.typ === "protokoll" || x.typ === "papier") && <Knopf className="linkbtn fz-akte-k" data-anker="fp.akte-oeffnen" onClick={() => oeffne(x)}>{tt("Öffnen")}</Knopf>}
          </li>))}
        {!liste.length && <li className="hint">{tt(leerSatz("Keine Einträge", QUELLE.fuhrpark))}</li>}
      </ol>
      </>}
      {offen && offen.typ === "protokoll" && <ProtokollAnsicht p={offen.ref} fahrzeug={f} toast={toast} onClose={() => setOffen(null)} />}
      {offen && offen.typ === "papier" && <PapierAnsicht d={offen.ref} fahrzeug={f} toast={toast} onClose={() => setOffen(null)} />}
    </Modal>
  );
}

export { ProtokollAnsicht };

// ------------------------------------------------------------
//  n°1065f ② — L'UNTERKUNFT DU DÉTENTEUR, aujourd'hui (Berlin). Montée
//  seulement sous `fuhrpark:akte_unterkunft_1124` ET pour un profil qui a la
//  vue `unterkunft` (FahrzeugAkteSheet). Lecture par le chemin client
//  existant (UNTERKUNFT_QK) ; maison et dates seulement, aucun montant.
// ------------------------------------------------------------
export function AkteUnterkunftKachel({ f, fp, maName = (id) => id, heute = null }) {
  const q = useQuery({ queryKey: UNTERKUNFT_QK, queryFn: () => unterkunftRepository.liste() });
  const halter = aktuellerHalter(f, fp && fp.protokolle, maName);
  const tag = heute || berlinTag(new Date());
  const gelesen = q.isSuccess && Array.isArray(q.data);
  const uk = gelesen ? halterUnterkunft(q.data, halter, tag) : null;
  return (
    <div className="fz-akte-kachel" data-anker="fp.akte-unterkunft" data-id={f.id}>
      <span>{tt("Unterkunft des Fahrers")}</span>
      <b>{!halter ? tt("kein Fahrer") : !gelesen ? tt("nicht gemessen") : uk ? uk.haus : tt(leerSatz("keine Unterkunft", QUELLE.fuhrpark))}</b>
      {halter && uk && <small>{halter.name || "—"} · {datumDe(uk.von)} → {uk.bis ? datumDe(uk.bis) : tt("offen")}</small>}
    </div>
  );
}

// ------------------------------------------------------------
//  n°1065f ① — LE JOURNAL D'AUDIT DU VÉHICULE (onglet « Journal »). Monté
//  seulement sous `fuhrpark:akte_journal_1124` ET pour un profil qui lit
//  déjà le Verlauf (vue `verlauf`) ; lu au clic de l'onglet, par
//  `verlaufListe("fuhrpark")` (le serveur reste seul juge : verlauf_seite).
//  Lecture seule ; aucun montant (« ••• »).
// ------------------------------------------------------------
export function AkteJournal({ f, maName = (id) => id }) {
  const q = useQuery({ queryKey: ["eventlog", "fuhrpark"], queryFn: () => verlaufListe("fuhrpark") });
  const alle = q.data, qc = useQueryClient(), gefallen = q.isError || istGefallen(alle);
  const liste = journalFuerFahrzeug(alle, f.id);
  return (<>
    <h4 className="fz-akte-h">{tt("Journal")} ({q.isError && keinFalschesGruenAn() ? "—" : alle && alle.unvollstaendig && dossierAuditAn() ? (liste.length ? `${tt("mind.")} ${liste.length}` : "—") : liste.length})</h4>
    {alle && alle.unvollstaendig && !gefallen && <p className="hint">{tt("Journal unvollständig — Quelle nur teilweise gelesen.")}</p>}
    {q.isError && <p className="hint">{tt("nicht gemessen")}</p>}
    {gefallen && <LeseFehlerHinweis fehler className="hint" text={tt("Journal unvollständig — es konnte nicht gelesen werden.")} onErneut={q.refetch} />}
    <VerlaufFrisch domaene="fuhrpark" liste={alle} gefallen={gefallen} bereit={!q.isFetching} neuLesen={q.refetch} mehr={(z) => qc.setQueryData(["eventlog", "fuhrpark"], (l) => dazu(l || [], z))} />
    <ol className="fz-akte-chronik" data-anker="fp.akte-journal" data-id={f.id}>
      {liste.slice(0, 200).map((e, i) => {
        const vor = journalWert(e.vorher, maName), nach = journalWert(e.nachher, maName);
        return (
          <li key={(e.id || "") + ":" + i} data-aktion={e.aktion || ""}>
            <span className="fz-akte-zeit">{zeitText(e.ts)}</span>
            <span className="fz-akte-titel">{aktionLabel(e.aktion, tt)}</span>
            <span className="fz-akte-text">{[s2(e.akteur), vor || nach ? `${vor || "—"} → ${nach || "—"}` : null, e.grund ? `${tt("Grund")}: ${ohneBetrag(e.grund)}` : null].filter(Boolean).join(" · ")}</span>
          </li>);
      })}
      {q.isSuccess && !liste.length && !(alle && alle.unvollstaendig && dossierAuditAn()) && <li className="hint">{tt(leerSatz("Keine Einträge", QUELLE.fuhrpark))}</li>}
      {q.isPending && <li className="hint">{tt("Lädt …")}</li>}
    </ol>
  </>);
}
const s2 = (x) => (x == null || typeof x === "object" ? "" : String(x).trim());

// ------------------------------------------------------------
//  ④ Le FAHRTENBUCH de la flotte : une ligne par détention, filtrable.
// ------------------------------------------------------------
const tagIso = (v) => {
  const x = String(v || "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(x)) return x;
  const m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(x);
  return m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : null;
};

export function Fahrtenbuch({ fp, maName = (id) => id, onAkte, Eingabe }) {
  const [fz, setFz] = useState("");
  const [person, setPerson] = useState("");
  const [von, setVon] = useState("");
  const [bis, setBis] = useState("");
  if (!fahrzeugAkteAn()) return null;
  const fzQ = fz.trim().toUpperCase().replace(/\s+/g, "");
  const ids = fzQ ? (fp.fahrzeuge || []).filter((f) => String(f.kennzeichen || "").toUpperCase().replace(/\s+/g, "").includes(fzQ)).map((f) => f.id) : null;
  const zeilen = fahrtenbuch(fp.protokolle, { person, von: tagIso(von), bis: tagIso(bis) }).filter((h) => !ids || ids.includes(h.fahrzeugId));
  const abweichungen = (fp.fahrzeuge || []).map((f) => ({ f, a: halterAbweichung(f, fp.protokolle, maName) })).filter((x) => x.a);
  const fzVon = (id) => (fp.fahrzeuge || []).find((f) => f.id === id) || null;
  const F = Eingabe || "input";
  return (
    <section className="sec fz-fahrtenbuch" data-anker="fp.fahrtenbuch">
      <div className="sec-h"><span className="sec-n">{fzSec("🗂")}</span><span className="sec-t">{tt("FAHRTENBUCH — WER HATTE WELCHES FAHRZEUG")} ({zeilen.length})</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Aus den unterschriebenen Protokollen: jede Zeile ist eine Übernahme bis zur Rückgabe oder Weitergabe. Widerrufene Protokolle zählen nicht.")}</div>
        {abweichungen.length > 0 && <div className="fz-akte-alarme" data-anker="fp.fahrtenbuch-abweichungen">
          <b>{fzI("⚠")}{tt("Fahrer laut Fuhrpark ≠ letztes Protokoll")} ({abweichungen.length})</b>
          {abweichungen.slice(0, 8).map(({ f, a }) => <div key={f.id} className="kf-abl kf-hinweis"><Knopf className="linkbtn" onClick={() => onAkte(f)}>{f.kennzeichen}</Knopf> — {tt(a.text)}</div>)}
          {abweichungen.length > 8 && <div className="hint">+ {abweichungen.length - 8} {tt("weitere")}</div>}
        </div>}
        <div className="fz-fb-filter">
          <label>{tt("Fahrzeug")}<F className="inp" value={fz} placeholder={tt("Kennzeichen")} onChange={(e) => setFz(e.target.value)} /></label>
          <label>{tt("Person")}<F className="inp" value={person} placeholder={tt("Name")} onChange={(e) => setPerson(e.target.value)} /></label>
          <label>{tt("Von")}<F className="inp" value={von} placeholder="TT.MM.JJJJ" onChange={(e) => setVon(e.target.value)} /></label>
          <label>{tt("Bis")}<F className="inp" value={bis} placeholder="TT.MM.JJJJ" onChange={(e) => setBis(e.target.value)} /></label>
        </div>
        <div className={"table-scroll" + karten(zeilen.length)}><table className="tbl fz-akte-tbl">
          <thead><tr><th>{tt("Fahrzeug")}</th><th>{tt("Mitarbeiter")}</th><th>{tt("Übernahme")}</th><th>{tt("Rückgabe")}</th><th>{tt("Dauer")}</th><th className="r">km</th></tr></thead>
          <tbody>{zeilen.slice(0, 300).map((h) => { const f = fzVon(h.fahrzeugId); return (
            <tr key={h.fahrzeugId + (h.vonId || "") + (h.bisId || "")} data-anker="fp.fahrtenbuch-zeile">
              <td className="b" data-l={tt("Fahrzeug")}>{f ? <Knopf className="linkbtn" onClick={() => onAkte(f)}>{h.kennzeichen || f.kennzeichen}</Knopf> : h.kennzeichen}</td>
              <td data-l={tt("Mitarbeiter")}>{h.maName || "—"}</td>
              <td data-l={tt("Übernahme")}>{h.von ? zeitText(h.von) : <span className="kf-chip orange">{tt("ohne Übernahme")}</span>}</td>
              <td data-l={tt("Rückgabe")}>{h.bis ? <>{zeitText(h.bis)}{h.ende === "weitergabe" && <span className="kf-chip grau"> {tt("weitergegeben")}</span>}</> : <span className="kf-chip blau">{tt("hat das Fahrzeug")}</span>}</td>
              <td data-l={tt("Dauer")}>{dauerText(h.dauerMs)}</td>
              <td className="r mono" data-l="km">{h.kmVon ?? "—"} → {h.kmBis ?? "…"}</td>
            </tr>); })}
            {!zeilen.length && <tr><td colSpan={6} className="hint">{tt(leerSatz("Keine Einträge für diese Filter", QUELLE.fuhrpark))}</td></tr>}
          </tbody></table></div>
        {zeilen.length > 300 && <p className="hint">{tt("Nur die 300 neuesten Zeilen — Filter eingrenzen.")}</p>}
      </div>
    </section>
  );
}

/** L'ensemble pour l'onglet Übergabe : Fahrtenbuch + Akte ouverte au clic.
 *  `akte` = { f, start? } — `start` ouvre directement une pièce de la chronique. */
export function UebergabeAkteBereich({ fp, data, maName, akte, setAkte, toast, Eingabe, drole = "" }) {
  if (!fahrzeugAkteAn()) return null;
  fahrzeugAkteStil();
  return (<>
    <Fahrtenbuch fp={fp} maName={maName} onAkte={(f) => setAkte({ f })} Eingabe={Eingabe} />
    {akte && akte.f && <FahrzeugAkteSheet key={akte.f.id + (akte.start ? akte.start.id : "")} fahrzeug={akte.f} start={akte.start || null} fp={fp} data={data} maName={maName} toast={toast} drole={drole} onClose={() => setAkte(null)} />}
  </>);
}

/** Le défaut (banc « rendu hors ligne ») : l'ensemble de l'onglet, `null` sous AUS. */
export default function FahrzeugAkte(props) { return UebergabeAkteBereich({ fp: { fahrzeuge: [], protokolle: [], dokumente: [] }, setAkte: () => {}, ...(props || {}) }); }
