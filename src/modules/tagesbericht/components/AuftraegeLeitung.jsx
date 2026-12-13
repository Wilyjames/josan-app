// ============================================================
//  TAGESBERICHT · G1 — L'ONGLET « AUFTRÄGE » DE LA LEITUNG (GF, Administrator ; clé tagesbericht:auftrag).
//  Monté par TagesberichteTeam SEULEMENT quand tagesberichtAuftragAn() est vrai (clé AUS : l'onglet n'existe pas).
//   · « Auftrag an Funktion » : Funktion, Abteilung de la fonction (posée une fois, gardée), Titel, Frist
//     OBLIGATOIRE (date + heure), Beschreibung ; « Heute bei » dit qui porte la fonction aujourd'hui (STUB D :
//     traegerAm, titulaire / Vertretung / nicht besetzt — jamais une raison d'absence). L'id est frappé à
//     l'ouverture du formulaire : un double tap = un seul Auftrag.
//   · la tuile : par FONCTION, offen / ohne Quittung / überfällig / übernommen (jamais par personne) ;
//   · la liste : chaque Auftrag, son état, et sa réception (rôle et date).
//  Prüfen, Unzureichend, Zurückziehen : dans Meine Aufgaben / Koordination (le cycle existant du todo).
// ============================================================
import DatumFeld from "../../../components/DatumFeld.jsx";   // la date de la maison (agenten-datumfeld ③), jamais un input nu
import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { DiktatFuer, diktatOnlineSichtbar } from "./DiktatKnopf.jsx";   // F4b : le micro en ligne (clé tagesbericht:diktat_online ; éteinte : rien)
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";   // Wortlaut 459 : aucune liste native
import { berlinTagPlus, heuteIso } from "../../../lib/dates.js";
import { useStamm } from "../hooks.js";
import { abteilungSetzen, auftraegeLaden, auftragSenden } from "../auftragDienst.js";
import {
  ZUSTAND_TEXT, abteilungLabel, abteilungOptionen, auftragFehler, auftragUebersicht, fristAus, fristText, neueAuftragId,
} from "../auftrag.js";
import { traegerAm } from "../traegerAm.js";

const ZEITEN = Object.freeze(Array.from({ length: 27 }, (_, i) => {
  const min = 7 * 60 + i * 30;
  return `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
}));
const ZUSTAND_KLASSE = Object.freeze({
  ueberfaellig: "tb-auftrag-zustand tb-auftrag-zustand--ueberfaellig",
  ohne_quittung: "tb-auftrag-zustand tb-auftrag-zustand--ohne-quittung",
  uebernommen: "tb-auftrag-zustand tb-auftrag-zustand--uebernommen",
});
// k97p R1 : la lecture des Aufträge est une RPC (repository.auftraegeLesen → { fehler } ; jamais de stockage local,
// donc pas de leseFehlerFuer ici). Sans données lues, aucun contrôle d'Abteilung côté client : Senden refuse et dit
// pourquoi, « Erneut laden » relit (motif d'AblaufVerwaltung, G2 r5). Texte : AUFTRAEGE_NICHT de repository.js.
const NICHT_GELADEN = "Aufträge konnten nicht geladen werden.";
const LEER = Object.freeze({ funktion: "", titel: "", beschreibung: "", datum: "", zeit: "12:00" });

function heuteBei(funktionId, heute, stamm) {
  if (!funktionId || !stamm) return "";
  const t = traegerAm(funktionId, heute, { zuordnungen: stamm.zuordnungen || [], funktionen: stamm.funktionen || [] }) || {};   // D2 : null = fonction inconnue
  if (t.art === "haupt") return t.geteilt ? tt("Heute: die Titulare") : tt("Heute: der Titular");
  if (t.art === "vertretung") return tt("Heute: die Vertretung");
  return tt("Heute nicht besetzt");
}

/** @param {{ heute?: string }} props */
export default function AuftraegeLeitung({ heute: heuteVorgabe, onLage = null } = {}) {   // HF4 (13.12) : onLage (clé zwilling:digzw_premium_1213 ; absent : rien)
  const heute = heuteVorgabe || heuteIso();
  const { stamm } = useStamm();
  const [daten, setDaten] = useState(null);
  const [ladeFehler, setLadeFehler] = useState(null);
  const [runde, setRunde] = useState(0);
  const [form, setForm] = useState({ ...LEER, datum: berlinTagPlus(heute, 1) });
  const beschreibungId = "tb-auftrag-" + String(useId()).replace(/[^a-zA-Z0-9_-]/g, "") + "-beschreibung";
  const diktatHier = diktatOnlineSichtbar();   // F4b : l'id du champ n'est posé que sous la clé (éteinte : mêmes octets)
  const [id, setId] = useState(() => neueAuftragId());
  const [rolleWahl, setRolleWahl] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const [speichert, setSpeichert] = useState(false);
  // k97p NIT 1 : « Abteilung speichern » réussi, relecture pas encore revenue → { funktion, rolle } ; vidé au retour de
  // TOUTE lecture (réussie : daten.abteilungen confirme ; échouée : c'est R1, erreur et « Erneut laden »).
  const [nachlesenPending, setNachlesenPending] = useState(null);
  const [meldung, setMeldung] = useState(null);

  useEffect(() => {
    let lebt = true;
    Promise.resolve().then(() => auftraegeLaden({ datum: heute })).then((r) => {
      if (!lebt) return;
      setNachlesenPending(null);
      if (r && typeof r.fehler === "string") { setLadeFehler(r.fehler); setDaten(null); } else { setLadeFehler(null); setDaten(r); }
    }, () => { if (lebt) { setNachlesenPending(null); setLadeFehler(tt(NICHT_GELADEN)); setDaten(null); } });
    return () => { lebt = false; };
  }, [heute, runde]);

  const funktionen = useMemo(() => ((stamm && stamm.funktionen) || []).filter((f) => f && !f.archiviert), [stamm]);
  const abteilungen = useMemo(() => new Map(((daten && daten.abteilungen) || []).map((x) => [x.funktion_id, x.rolle])), [daten]);
  const liste = (daten && daten.auftraege) || [];
  const uebersicht = useMemo(() => auftragUebersicht(liste), [liste]);
  useEffect(() => { if (typeof onLage === "function") onLage({ liste: (daten && daten.auftraege) || [], fehler: ladeFehler || null, laedt: !daten && !ladeFehler }); }, [onLage, ladeFehler, daten]);   // HF4
  const rolle = rolleWahl || abteilungen.get(form.funktion) || "";
  const gespeicherteRolle = abteilungen.get(form.funktion) || "";
  const gelesen = daten != null;   // sans lecture, les Abteilungen sont INCONNUES (jamais « vides »)
  // NIT 1 : entre l'enregistrement réussi et le retour de la relecture, le choix COMPTE comme enregistré :
  // ni « Bitte zuerst … », ni bouton actif — « Abteilung speichern » reste éteint, « Wird gespeichert … ».
  const nachlesen = Boolean(nachlesenPending && nachlesenPending.funktion === form.funktion && nachlesenPending.rolle === rolle);
  const speichertAnzeige = speichert || nachlesen;
  // Concept v7 : l'envoi ne modifie JAMAIS l'Abteilung ; seul « Abteilung speichern » le fait.
  const abteilungOffen = Boolean(gelesen && !nachlesen && form.funktion && rolleWahl && rolleWahl !== gespeicherteRolle);
  const funktionName = (funktionen.find((f) => f.id === form.funktion) || {}).name || "";
  const setze = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const abteilungSpeichern = useCallback(async () => {
    if (speichert || laeuft || nachlesen) return;
    setSpeichert(true);
    setMeldung(null);
    const r = await abteilungSetzen({ funktion: form.funktion, rolle });
    setSpeichert(false);
    // Refus : le choix reste tel quel, pas de relecture. Réussite : relecture tout de suite ; le choix reste
    // affiché jusqu'à ce que daten.abteilungen le confirme (jamais « Funktion ohne Abteilung » entre les deux).
    if (r && typeof r.fehler === "string") setMeldung({ text: r.fehler, fehler: true });
    else { setNachlesenPending({ funktion: form.funktion, rolle }); setRunde((n) => n + 1); setMeldung({ text: tt("Abteilung gespeichert."), fehler: false }); }
  }, [form.funktion, rolle, speichert, laeuft, nachlesen]);

  const senden = useCallback(async () => {
    if (!gelesen) return;   // k97p R1 : aucun contrôle d'Abteilung sans données ; le bouton dit déjà pourquoi
    if (abteilungOffen) { setMeldung({ text: tt("Bitte zuerst die Abteilung speichern."), fehler: true }); return; }
    const frist = fristAus(form.datum, form.zeit);
    const f = auftragFehler({ titel: form.titel, funktionId: form.funktion, rolle, frist });
    if (f) { setMeldung({ text: tt(f), fehler: true }); return; }
    setLaeuft(true);
    setMeldung(null);
    const r = await auftragSenden({ id, titel: form.titel, beschreibung: form.beschreibung, funktion: form.funktion, funktionName, frist });
    setLaeuft(false);
    if (r && typeof r.fehler === "string") {
      setMeldung({ text: r.fehler, fehler: true, nochmal: r.schritt === "aufgabe" });
      if (r.schritt === "aufgabe") setRunde((n) => n + 1);
      return;
    }
    setMeldung({ text: tt("Auftrag gesendet."), fehler: false });
    setForm((x) => ({ ...LEER, funktion: x.funktion, datum: x.datum, zeit: x.zeit }));
    setId(neueAuftragId());
    setRunde((n) => n + 1);
  }, [form, rolle, gelesen, abteilungOffen, funktionName, id]);
  const erneutLaden = () => { setLadeFehler(null); setMeldung(null); setRunde((n) => n + 1); };
  const ladeHinweis = gelesen ? "" : ladeFehler ? tt(NICHT_GELADEN) : tt("Wird geladen …");
  const ladeFehlerGesagt = Boolean(ladeFehler && ladeFehler === tt(NICHT_GELADEN));   // une seule alerte, jamais deux fois le même texte

  const funktionOptionen = [{ value: "", label: tt("— Funktion wählen —") }, ...funktionen.map((f) => ({ value: f.id, label: f.name }))];
  const rollenOptionen = [{ value: "", label: tt("— Abteilung wählen —") }, ...abteilungOptionen()];
  const zeitOptionen = ZEITEN.map((z) => ({ value: z, label: z }));

  return (
    <section className="tb-auftrag" aria-label={tt("Aufträge")} data-anker="tagesbericht.team.auftraege">
      <header className="tb-auftrag-kopf">
        <h3>{tt("Auftrag an Funktion")}</h3>
        <span>{tt("Die Person des Tages erhält ihn: Titular, sonst Vertretung.")}</span>
      </header>
      {daten && daten.aufgabenGelesen === false ? <p className="tb-fehler" role="alert" data-anker="tagesbericht.auftraege.aufgaben-nicht-gelesen">{tt("Die Aufgaben konnten nicht gelesen werden — der Stand der Aufträge ist nicht sicher.")}</p> : null}
      <div className="tb-auftrag-form">
        <label className="tb-feld">
          <span className="tb-feld-label">{tt("Funktion")}</span>
          <JosanWahl className="tb-feld-text" name="funktion" aria-label={tt("Funktion")} value={form.funktion}
            onChange={(e) => { setze("funktion", e.target.value); setRolleWahl(""); }}>
            {funktionOptionen.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </JosanWahl>
        </label>
        {form.funktion ? <p className="tb-auftrag-meta"><span>{heuteBei(form.funktion, heute, stamm)}</span></p> : null}
        {form.funktion && gelesen ? (
          <label className="tb-feld">
            <span className="tb-feld-label">{tt("Abteilung der Funktion")}</span>
            <JosanWahl className="tb-feld-text" name="abteilung" aria-label={tt("Abteilung der Funktion")} value={rolle}
              onChange={(e) => setRolleWahl(e.target.value)}>
              {rollenOptionen.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </JosanWahl>
          </label>
        ) : null}
        {gelesen && form.funktion && rolle && rolle !== gespeicherteRolle ? (
          <div className="tb-auftrag-aktion">
            <button type="button" className="tb-knopf" disabled={speichertAnzeige || laeuft} onClick={abteilungSpeichern}
              title={speichertAnzeige ? tt("Wird gespeichert …") : laeuft ? tt("Wird gesendet …") : undefined}>{tt("Abteilung speichern")}</button>
          </div>
        ) : null}
        {gelesen && form.funktion && rolle && rolle !== gespeicherteRolle && (speichertAnzeige || laeuft) ? (
          <p className="tb-hinweis">{speichertAnzeige ? tt("Wird gespeichert …") : tt("Wird gesendet …")}</p>
        ) : null}
        <label className="tb-feld">
          <span className="tb-feld-label">{tt("Titel")}</span>
          <input className="tb-feld-text" type="text" name="titel" maxLength={200} value={form.titel} onChange={(e) => setze("titel", e.target.value)} />
        </label>
        <label className="tb-feld">
          <span className="tb-feld-label">{tt("Beschreibung (optional)")}</span>
          <textarea className="tb-feld-text" name="beschreibung" rows={3} maxLength={2000} value={form.beschreibung}
            {...(diktatHier ? { id: beschreibungId } : {})}
            onChange={(e) => setze("beschreibung", e.target.value)} />
        </label>
        {diktatHier ? <DiktatFuer feldId={beschreibungId} feldLabel={tt("Beschreibung")} /> : null}
        <div className="tb-auftrag-frist">
          <label className="tb-feld">
            <span className="tb-feld-label">{tt("Frist · Tag")}</span>
            <DatumFeld className="tb-feld-text" name="frist-tag" min={heute} value={form.datum} onChange={(e) => setze("datum", e.target.value)} />
          </label>
          <label className="tb-feld">
            <span className="tb-feld-label">{tt("Frist · Uhrzeit")}</span>
            <JosanWahl className="tb-feld-text" name="frist-zeit" aria-label={tt("Frist · Uhrzeit")} value={form.zeit} onChange={(e) => setze("zeit", e.target.value)}>
              {zeitOptionen.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </JosanWahl>
          </label>
        </div>
        <div className="tb-auftrag-aktion">
          <button type="button" className="tb-knopf tb-knopf-prim" disabled={laeuft || speichertAnzeige || !gelesen || abteilungOffen} onClick={senden}
            title={laeuft ? undefined : !gelesen ? ladeHinweis : speichertAnzeige ? tt("Wird gespeichert …") : abteilungOffen ? tt("Bitte zuerst die Abteilung speichern.") : undefined}>
            {laeuft ? tt("Wird gesendet …") : tt("Auftrag senden")}
          </button>
          {meldung && meldung.nochmal ? <button type="button" className="tb-knopf" onClick={senden}>{tt("Erneut versuchen")}</button> : null}
          {ladeFehler && !gelesen ? <button type="button" className="tb-knopf" data-geste="erneut-laden" onClick={erneutLaden}>{tt("Erneut laden")}</button> : null}
        </div>
        {ladeHinweis ? <p className="tb-hinweis" role={ladeFehlerGesagt ? "alert" : "status"}>{ladeHinweis}</p> : null}
        {abteilungOffen && !(meldung && meldung.text === tt("Bitte zuerst die Abteilung speichern.")) ? <p className="tb-hinweis">{tt("Bitte zuerst die Abteilung speichern.")}</p> : null}
        {meldung ? <p className={meldung.fehler ? "tb-fehler" : "tb-gespeichert"} role={meldung.fehler ? "alert" : "status"}>{meldung.text}</p> : null}
      </div>

      <header className="tb-auftrag-kopf">
        <h3>{tt("Aufträge der letzten 60 Tage")}</h3>
        <span>{tt("Je Funktion, nie je Person.")}</span>
      </header>
      {ladeFehler && !ladeFehlerGesagt ? <p className="tb-fehler" role="alert">{ladeFehler}</p> : null}
      {uebersicht.length ? (
        <ul className="tb-auftrag-uebersicht">
          {uebersicht.map((u) => (
            <li key={u.funktion_id}>
              <strong>{u.funktion}</strong>
              <span>{tt("offen")} {u.offen}</span>
              <span>{tt("ohne Quittung")} {u.ohne_quittung}</span>
              <span>{tt("überfällig")} {u.ueberfaellig}</span>
              <span>{tt("übernommen")} {u.uebernommen}</span>
            </li>
          ))}
        </ul>
      ) : (!ladeFehler && daten ? <p className="tb-hinweis">{tt("Noch keine Aufträge.")}</p> : null)}
      {liste.length ? (
        <ul className="tb-auftrag-liste">
          {[...liste].reverse().map((a) => (
            <li key={a.id} className="tb-auftrag-karte" data-auftrag={a.id}>
              <p className="tb-auftrag-titel">{a.titel || tt("Aufgabe fehlt — bitte erneut senden")}</p>
              <p className="tb-auftrag-meta">
                <span>{a.funktion} · {abteilungLabel(a.rolle)}</span>
                <span>{tt("Frist")}: {fristText(a.frist)}</span>
                {ZUSTAND_TEXT[a.zustand] ? <span className={ZUSTAND_KLASSE[a.zustand] || "tb-auftrag-zustand"}>{tt(ZUSTAND_TEXT[a.zustand])}</span> : null}
              </p>
              {a.empfang ? (
                <p className="tb-auftrag-meta">
                  {(a.empfang.art === "vertretung" ? tt("Übernommen von der Vertretung") : tt("Übernommen vom Titular"))} · {fristText(a.empfang.am)}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
