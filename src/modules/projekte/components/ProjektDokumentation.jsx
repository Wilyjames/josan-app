// ============================================================
//  DOK · PROJEKT-DOKUMENTATION (14.12.2026) — l'onglet « Dokumentation » d'un projet (module Projekte).
//  Monté SEULEMENT sous read_from["projekte:dokumentation_1214"] = "an" (ProjekteBereich.jsx) ; AUS : rien, rien lu.
//  Un onglet par Baustelle (les Lose du projet), une KW (par défaut la semaine écoulée). « Dokumentation erzeugen »
//  calcule le document sur l'état ACTUEL du plan ; on complète Anmerkungen / Anweisungen et les zones de signature,
//  puis « Speichern ». Chaque coordinateur signe au doigt ou à la souris (nom en clair, fonction) ; dès la 1re
//  signature le document est figé ; une correction passe par « Neu erstellen » (l'ancienne fassung reste, « ersetzt »).
//  PDF : le moteur de la maison (lib/dokument/pdf.js), gabarit bleu nuit / doré / crème, logo, pagination.
// ============================================================
import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { sGet } from "../../../lib/storage.js";
import { heuteIso } from "../../../lib/dates.js";
import { rechteDienst } from "../../../lib/dienste.js";
import { rechtOderStandard } from "../../../lib/rechteSpeicher.js";
import SignaturPad from "../../../components/SignaturPad.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import { LOGO_GOLD } from "../../../lib/export/brand.js";
import {
  baustellenDesProjekts, dokuInhalt, dokuAnsicht, dokuStand, dokuGabarit, dokuDokument, zonenNorm, zustandWort,
  kwVon, kwVorwoche, kwAusSchluessel, deDatum, deZeit, dokuRechte, LEER_TEXT, MAX_ZONEN, ZONEN_STANDARD,
} from "../projektDoku1214.js";
import { projektDokuRepository, PROJEKT_DOKU_QK, fehlerFuerSchirm } from "../projektDokuRepository.js";
import "./projektDoku.css";

const sicher = async (f, ersatz) => { try { return await f(); } catch { return ersatz; } };
const stundenDe = (h) => `${String(Math.round((+h || 0) * 100) / 100).replace(".", ",")} h`;

function Rubrik({ titel, anzahl, children, id }) {
  return (
    <section className="pd-rubrik" data-pd-rubrik={id} aria-label={tt(titel)}>
      <h4 className="pd-rubrik-t"><span>{tt(titel)}</span>{anzahl != null && <span className="pd-zahl">{anzahl}</span>}</h4>
      {children}
    </section>
  );
}
const Leer = () => <p className="pd-leer">{tt(LEER_TEXT)}</p>;

/** Une table de lecture : en colonnes dès qu'il y a la place, en fiches au téléphone (aucun débordement). */
function Liste({ spalten, zeilen, id }) {
  if (!zeilen.length) return <Leer />;
  return (
    <div className="pd-liste" role="table" data-pd-liste={id} style={{ "--pd-spalten": spalten.map((s) => `minmax(0,${s.gewicht || 1}fr)`).join(" ") }}>
      <div className="pd-kopf" role="row">{spalten.map((s) => <span key={s.feld} role="columnheader">{tt(s.label)}</span>)}</div>
      {zeilen.map((z, i) => (
        <div className="pd-zeile" role="row" key={i}>
          {spalten.map((s) => <span key={s.feld} role="cell" data-label={tt(s.label)} className={s.rechts ? "pd-r" : ""}>{z[s.feld] == null || z[s.feld] === "" ? "—" : z[s.feld]}</span>)}
        </div>
      ))}
    </div>
  );
}

export default function ProjektDokumentation({ projekt, weeks = [], nachtraege = [], drole, toast = null }) {
  const qc = useQueryClient();
  const melde = (t, art) => { if (toast) toast(t, art); };
  const rechte = useMemo(() => dokuRechte({ darf: rechteDienst.darf, recht: rechtOderStandard, drole }), [drole]);
  const baustellen = useMemo(() => baustellenDesProjekts(projekt, weeks), [projekt, weeks]);
  const heute = heuteIso();
  const vorwoche = kwVorwoche(heute);
  const kwWahl = useMemo(() => { const out = [kwVon(heute)].filter(Boolean); while (out.length && out.length < 13) out.push(kwVon(deVor(out[out.length - 1].montag))); return out.filter(Boolean); }, [heute]);   // la KW en cours et les 12 d'avant
  const [bstId, setBstId] = useState(null);
  const [kw, setKw] = useState(vorwoche ? vorwoche.kw : null);
  const [erzeugt, setErzeugt] = useState({});           // `${bst}|${kw}` → instant du « Dokumentation erzeugen »
  const [entwurf, setEntwurf] = useState({});           // `${bst}|${kw}` → { anmerkungen, anweisungen, zonen }
  const [neu, setNeu] = useState({});                   // `${bst}|${kw}` → { grund } : « Neu erstellen » en cours
  const [signiert, setSigniert] = useState(null);       // { zone, name, funktion, bild } : la zone en cours de signature
  const [laeuft, setLaeuft] = useState(false);
  const bst = baustellen.find((b) => b.id === bstId) || baustellen[0] || null;
  const K = kwAusSchluessel(kw);
  const schluessel = bst && K ? `${bst.id}|${K.kw}` : "";

  const pid = (projekt && projekt.id) || "";   // sans projet (montage nu) : rien lu, rien ne tombe
  const dq = useQuery({ queryKey: [...PROJEKT_DOKU_QK, pid], queryFn: () => projektDokuRepository.lesen(pid), enabled: !!pid, retry: false });
  const hq = useQuery({ queryKey: ["projekte", "doku-1214-hinweise"], queryFn: () => sicher(() => sGet("state:hinweise", {}), {}), staleTime: 30000 });
  const lq = useQuery({ queryKey: ["projekte", "doku-1214-ln"], queryFn: () => sicher(() => sGet("state:ln", {}), null), staleTime: 30000 });
  const bq = useQuery({ queryKey: ["projekte", "doku-1214-btb", K && K.kw], enabled: !!K,
    queryFn: () => sicher(async () => (await import("../../bautagebuch/repository.js")).eintraegeFuerDoku({ von: K.montag, bis: K.sonntag }), []) });

  const stand = useMemo(() => (bst && K ? dokuStand(dq.data, { baustelle: bst.id, kw: K.kw }) : { lebend: null, historie: [] }), [dq.data, bst, K]);
  const imNeu = !!neu[schluessel];
  const lebend = imNeu ? null : stand.lebend;
  const erzeugtAm = erzeugt[schluessel] || (lebend ? lebend.inhalt && lebend.inhalt.stand : null);
  const berechnet = useMemo(() => (bst && K && erzeugtAm ? dokuInhalt({ projekt, baustelle: bst, kw: K.kw, weeks, nachtraege,
    hinweise: hq.data || {}, ln: lq.data === undefined ? {} : lq.data, bautagebuch: bq.data || [], jetzt: erzeugt[schluessel] || erzeugtAm }) : null),
  [projekt, bst, K, weeks, nachtraege, hq.data, lq.data, bq.data, erzeugtAm, erzeugt, schluessel]);
  const e = entwurf[schluessel] || null;
  const ansicht = dokuAnsicht({ lebend, berechnet, ergaenzung: e ? { anmerkungen: e.anmerkungen, anweisungen: e.anweisungen } : null });
  const I = ansicht.inhalt;
  const zonen = lebend && ansicht.eingefroren ? lebend.zonen : zonenNorm((e && e.zonen) || (lebend && lebend.zonen) || ZONEN_STANDARD);
  const bearbeitbar = rechte.erzeugen && !ansicht.eingefroren && !!I;
  const setE = (patch) => setEntwurf((alt) => ({ ...alt, [schluessel]: { anmerkungen: (I && I.ergaenzung.anmerkungen) || "", anweisungen: (I && I.ergaenzung.anweisungen) || "", zonen, ...(alt[schluessel] || {}), ...patch } }));

  const neuLaden = () => qc.invalidateQueries({ queryKey: [...PROJEKT_DOKU_QK, pid] });
  async function speichern() {
    if (!I || laeuft) return;
    setLaeuft(true);
    try {
      await projektDokuRepository.speichern({ projektId: pid, baustelle: bst.id, kw: K.kw, inhalt: { ...I, stand: new Date().toISOString() }, zonen: zonenNorm(zonen),
        id: imNeu ? null : (stand.lebend && stand.lebend.id) || null, ersetzt: imNeu ? stand.lebend && stand.lebend.id : null, grund: imNeu ? neu[schluessel].grund : null });
      setEntwurf((alt) => { const n = { ...alt }; delete n[schluessel]; return n; });
      setNeu((alt) => { const n = { ...alt }; delete n[schluessel]; return n; });
      await neuLaden();
      melde(tt("Dokumentation gespeichert."));
    } catch (err) { melde(tt(fehlerFuerSchirm(err, "Nicht gespeichert — bitte erneut versuchen.")), "err"); await neuLaden(); } finally { setLaeuft(false); }
  }
  async function unterschreiben() {
    const s = signiert; if (!s || !lebend || laeuft) return;
    setLaeuft(true);
    try {
      await projektDokuRepository.unterschreiben({ id: lebend.id, zone: s.zone, name: s.name.trim(), funktion: s.funktion.trim(), bild: s.bild });
      setSigniert(null); await neuLaden(); melde(tt("Unterschrift gespeichert."));
    } catch (err) { melde(tt(fehlerFuerSchirm(err, "Nicht gespeichert — bitte erneut versuchen.")), "err"); await neuLaden(); } finally { setLaeuft(false); }
  }
  async function pdf(fassung, drucken = false) {
    const inhalt = fassung ? fassung.inhalt : I; if (!inhalt) return;
    try {
      const m = await import("../../../lib/dokument/pdf.js");
      const G = dokuGabarit(inhalt, fassung ? fassung.zonen : zonen);
      const D = dokuDokument(inhalt, { id: fassung ? fassung.id : null, unterschriften: fassung ? fassung.unterschriften : (lebend && ansicht.eingefroren ? lebend.unterschriften : []) });
      if (drucken) { const ok = await m.dokumentPdfDrucken(G, D); if (!ok) melde(tt("Drucken wurde blockiert — bitte „PDF“ verwenden."), "err"); }
      else await m.dokumentPdfHerunterladen(G, D);
    } catch { melde(tt("Das PDF konnte nicht erstellt werden."), "err"); }
  }

  if (!baustellen.length) {
    return (
      <section className="sec pd" data-testid="projekt-dokumentation" data-anker="projekte.dokumentation">
        <div className="sec-h"><span className="sec-t">{tt("Dokumentation")}</span></div>
        <div className="sec-b"><p className="hint">{tt("Für dieses Projekt ist noch keine Baustelle im Plan zugeordnet.")}</p></div>
      </section>
    );
  }
  const signiertZonen = new Map(((lebend && lebend.unterschriften) || []).map((s) => [s.zone, s]));
  const kwListe = kwWahl.some((x) => x.kw === (K && K.kw)) || !K ? kwWahl : [K, ...kwWahl];

  return (
    <section className="sec pd" data-testid="projekt-dokumentation" data-anker="projekte.dokumentation">
      <div className="sec-h"><span className="sec-t">{tt("Dokumentation")}</span><span className="fns">{tt("Wöchentlich je Baustelle · aus dem aktuellen Plan")}</span></div>
      <div className="sec-b pd-b">
        <div className="pd-reiter" role="tablist" aria-label={tt("Baustellen")} data-testid="pd-baustellen">
          {baustellen.map((b) => (
            <button key={b.id} type="button" role="tab" aria-selected={bst && bst.id === b.id} className={bst && bst.id === b.id ? "on" : ""}
              data-testid={`pd-bst-${b.id}`} onClick={() => { setBstId(b.id); setSigniert(null); }}>{b.titel}</button>
          ))}
        </div>
        <div className="pd-werkzeug">
          <label className="pd-feld pd-kw"><span>{tt("Kalenderwoche")}</span>
            <JosanWahl className="inp" aria-label={tt("Kalenderwoche")} value={K ? K.kw : ""} lesen onChange={(ev) => { setKw(ev.target.value); setSigniert(null); }} data-testid="pd-kw">
              {kwListe.map((x) => <option key={x.kw} value={x.kw}>{`${x.label} · ${x.zeitraum}${vorwoche && x.kw === vorwoche.kw ? ` · ${tt("letzte Woche")}` : ""}`}</option>)}
            </JosanWahl>
          </label>
          {rechte.erzeugen && !lebend && !erzeugt[schluessel] && (
            <button type="button" className="btn-dark" data-testid="pd-erzeugen" onClick={() => setErzeugt((a) => ({ ...a, [schluessel]: new Date().toISOString() }))}>
              <LinienIcon name="doc" size={16} />{tt("Dokumentation erzeugen")}
            </button>
          )}
        </div>

        {dq.isError && <p className="hint pd-warn" role="alert">{tt(fehlerFuerSchirm(dq.error))}</p>}
        {!I && !dq.isLoading && (
          <p className="hint" data-testid="pd-noch-nichts">{rechte.erzeugen
            ? tt("Noch keine Dokumentation für diese Woche. „Dokumentation erzeugen“ erstellt sie aus dem aktuellen Stand der Planung — z. B. montags nach dem Versand des Leistungsnachweises.")
            : tt("Noch keine Dokumentation für diese Woche.")}</p>
        )}

        {I && (
          <article className="pd-blatt" data-testid="pd-blatt" data-zustand={lebend ? lebend.zustand : "vorschau"}>
            <header className="pd-band">
              <img className="pd-logo" src={LOGO_GOLD} alt="Josan GmbH" />
              <div className="pd-band-t">
                <span className="pd-ueber">{tt("Projekt-Dokumentation")} · {I.kw.label}</span>
                <span className="pd-titel">{I.baustelle.titel}</span>
                <span className="pd-unter">{I.projekt.titel}{I.projekt.kunde ? ` · ${I.projekt.kunde}` : ""} · {I.kw.zeitraum}</span>
              </div>
              <span className={`pd-status pd-status-${lebend ? lebend.zustand : "vorschau"}`} data-testid="pd-status">{tt(zustandWort(lebend))}</span>
            </header>
            <div className="pd-meta">
              <span><b>{tt("Projekt-Nr.")}</b> {I.baustelle.projektNr || I.projekt.pnr || "—"}</span>
              <span><b>{tt("Ort")}</b> {I.baustelle.ort || "—"}</span>
              <span><b>{tt("Stand der Planung")}</b> {I.stand ? deZeit(I.stand) : "—"}</span>
              {lebend && lebend.fassung > 1 && <span><b>{tt("Fassung")}</b> {lebend.fassung}</span>}
            </div>
            {ansicht.veraltet && <p className="pd-hinweis pd-warn" role="status" data-testid="pd-veraltet">{tt("Der Plan hat sich seit dem Speichern geändert. Die Vorschau zeigt den aktuellen Stand — bitte erneut speichern, bevor unterschrieben wird.")}</p>}
            {ansicht.eingefroren && <p className="pd-hinweis" role="status" data-testid="pd-eingefroren">{tt("Unterschrieben — der Inhalt ist eingefroren und folgt dem Plan nicht mehr.")}</p>}

            <div className="pd-kacheln" data-testid="pd-summe">
              <div><span>{tt("Personen")}</span><b>{I.summe.personen}</b></div>
              <div><span>{tt("Schichten")}</span><b>{I.summe.schichten}</b></div>
              <div><span>{tt("Stunden (Plan, netto)")}</span><b>{stundenDe(I.summe.stunden)}</b></div>
            </div>
            {I.summe.jeFunktion.length > 0 && <p className="pd-funktionen">{I.summe.jeFunktion.map((f) => `${f.funktion}: ${stundenDe(f.stunden)}`).join(" · ")}</p>}

            <Rubrik titel="Personal" anzahl={I.personal.length} id="personal">
              <Liste id="personal" spalten={[{ feld: "datum", label: "Datum", gewicht: 1.3 }, { feld: "name", label: "Name", gewicht: 2.2 }, { feld: "funktion", label: "Funktion", gewicht: 1.6 },
                { feld: "zeit", label: "Zeit", gewicht: 1.4 }, { feld: "std", label: "Std.", gewicht: 0.8, rechts: true }, { feld: "stand", label: "Stand", gewicht: 1.2 }]}
              zeilen={I.personal.map((p) => ({ datum: `${p.tag} ${deDatum(p.datum)}`, name: p.name, funktion: p.funktion, zeit: p.von && p.bis ? `${p.von}–${p.bis}` : "", std: stundenDe(p.stunden), stand: tt(p.stand) }))} />
            </Rubrik>
            <Rubrik titel="Anmerkungen" anzahl={I.anmerkungen.length} id="anmerkungen">
              <Liste id="anmerkungen" spalten={[{ feld: "datum", label: "Datum", gewicht: 1 }, { feld: "text", label: "Anmerkung", gewicht: 4 }, { feld: "von", label: "Von", gewicht: 1.4 }]}
                zeilen={I.anmerkungen.map((x) => ({ datum: deDatum(x.datum), text: x.text, von: x.von }))} />
              {bearbeitbar ? <label className="pd-feld"><span>{tt("Ergänzung (Anmerkungen)")}</span>
                <textarea className="inp" rows={3} maxLength={4000} value={(e && e.anmerkungen) ?? I.ergaenzung.anmerkungen} data-testid="pd-erg-anmerkungen" onChange={(ev) => setE({ anmerkungen: ev.target.value })} /></label>
                : I.ergaenzung.anmerkungen && <p className="pd-ergaenzung"><b>{tt("Ergänzung")}:</b> {I.ergaenzung.anmerkungen}</p>}
            </Rubrik>
            <Rubrik titel="Anweisungen" anzahl={I.anweisungen.length} id="anweisungen">
              <Liste id="anweisungen" spalten={[{ feld: "datum", label: "Datum", gewicht: 1 }, { feld: "art", label: "Art", gewicht: 1.5 }, { feld: "text", label: "Anweisung", gewicht: 4 }]}
                zeilen={I.anweisungen.map((x) => ({ datum: deDatum(x.datum), art: tt(x.art), text: x.text }))} />
              {bearbeitbar ? <label className="pd-feld"><span>{tt("Ergänzung (Anweisungen)")}</span>
                <textarea className="inp" rows={3} maxLength={4000} value={(e && e.anweisungen) ?? I.ergaenzung.anweisungen} data-testid="pd-erg-anweisungen" onChange={(ev) => setE({ anweisungen: ev.target.value })} /></label>
                : I.ergaenzung.anweisungen && <p className="pd-ergaenzung"><b>{tt("Ergänzung")}:</b> {I.ergaenzung.anweisungen}</p>}
            </Rubrik>
            <Rubrik titel="Material" anzahl={I.material.length} id="material">
              <Liste id="material" spalten={[{ feld: "name", label: "Material", gewicht: 2 }, { feld: "menge", label: "Menge", gewicht: 0.8, rechts: true }, { feld: "einheit", label: "Einheit", gewicht: 0.8 }, { feld: "tage", label: "Tage", gewicht: 2 }]}
                zeilen={I.material.map((m) => ({ ...m, menge: String(m.menge).replace(".", ",") }))} />
            </Rubrik>
            <Rubrik titel="Bautagebuch" anzahl={I.bautagebuch.length} id="bautagebuch">
              <Liste id="bautagebuch" spalten={[{ feld: "datum", label: "Datum", gewicht: 1 }, { feld: "text", label: "Eintrag", gewicht: 5 }]} zeilen={I.bautagebuch.map((x) => ({ datum: deDatum(x.datum), text: x.text }))} />
            </Rubrik>
            <Rubrik titel="Leistungsnachweise" anzahl={I.leistungsnachweise.length} id="ln">
              <Liste id="ln" spalten={[{ feld: "datum", label: "Datum", gewicht: 1 }, { feld: "schicht", label: "Schicht", gewicht: 3 }, { feld: "stand", label: "Stand", gewicht: 1.4 }]}
                zeilen={I.leistungsnachweise.map((x) => ({ datum: `${x.tag} ${deDatum(x.datum)}`, schicht: x.schicht, stand: tt(x.stand) }))} />
            </Rubrik>
            <Rubrik titel="Nachträge" anzahl={I.nachtraege.length} id="nachtraege">
              <Liste id="nachtraege" spalten={[{ feld: "nr", label: "Nr.", gewicht: 0.8 }, { feld: "betreff", label: "Betreff", gewicht: 4 }, { feld: "status", label: "Status", gewicht: 1.2 }]} zeilen={I.nachtraege} />
            </Rubrik>
            <Rubrik titel="Abweichungen (Storno, Ausfall)" anzahl={I.abweichungen.length} id="abweichungen">
              <Liste id="abweichungen" spalten={[{ feld: "datum", label: "Datum", gewicht: 1 }, { feld: "name", label: "Name", gewicht: 2 }, { feld: "grund", label: "Grund", gewicht: 2 }]}
                zeilen={I.abweichungen.map((x) => ({ datum: `${x.tag} ${deDatum(x.datum)}`, name: x.name, grund: tt(x.grund) }))} />
            </Rubrik>

            <section className="pd-unterschriften" aria-label={tt("Unterschriften")} data-testid="pd-unterschriften">
              <h4 className="pd-rubrik-t"><span>{tt("Unterschriften der Baustellenkoordination")}</span></h4>
              {bearbeitbar && (
                <div className="pd-zonen-edit" data-testid="pd-zonen">
                  {zonen.map((z, i) => (
                    <div className="pd-zone-edit" key={z.zone}>
                      <label className="pd-feld"><span>{tt("Funktion")} {i + 1}</span>
                        <input className="inp" type="text" maxLength={120} value={z.funktion} data-testid={`pd-zone-${i}`}
                          onChange={(ev) => setE({ zonen: zonen.map((y, j) => (j === i ? { ...y, funktion: ev.target.value } : y)) })} /></label>
                      {zonen.length > 1 && <button type="button" className="btn-ghost sm" aria-label={tt("Zone entfernen")} onClick={() => setE({ zonen: zonen.filter((_, j) => j !== i) })}><LinienIcon name="kreuz" size={14} /></button>}
                    </div>
                  ))}
                  {zonen.length < MAX_ZONEN && <button type="button" className="btn-ghost sm" data-testid="pd-zone-plus" onClick={() => setE({ zonen: [...zonen, { zone: `k${zonen.length + 1}`, funktion: tt("Baustellenkoordination") }] })}><LinienIcon name="plus" size={14} />{tt("Weitere Unterschrift")}</button>}
                </div>
              )}
              <div className="pd-zonen">
                {zonen.map((z) => {
                  const s = signiertZonen.get(z.zone);
                  const offen = !s && lebend && ansicht.unterschreibbar && rechte.unterschreiben;
                  return (
                    <div className="pd-zone" key={z.zone} data-testid={`pd-zone-${z.zone}`} data-signiert={s ? "ja" : "nein"}>
                      <div className="pd-zone-bild">{s ? <img src={s.bild} alt={`${tt("Unterschrift")} ${s.name}`} /> : null}</div>
                      <div className="pd-zone-linie" />
                      <div className="pd-zone-text">
                        <b>{s ? `${s.name} · ${s.funktion}` : z.funktion}</b>
                        <span>{s ? deZeit(s.zeit) : tt("Name, Datum, Unterschrift")}</span>
                      </div>
                      {offen && (!signiert || signiert.zone !== z.zone) && <button type="button" className="btn-ghost sm" data-testid={`pd-signieren-${z.zone}`}
                        onClick={() => setSigniert({ zone: z.zone, name: "", funktion: z.funktion, bild: null })}><LinienIcon name="stift" size={14} />{tt("Unterschreiben")}</button>}
                    </div>
                  );
                })}
              </div>
              {signiert && lebend && (
                <div className="pd-pad" data-testid="pd-pad">
                  <label className="pd-feld"><span>{tt("Name (in Klarschrift)")}</span>
                    <input className="inp" type="text" maxLength={120} autoComplete="name" value={signiert.name} data-testid="pd-pad-name" onChange={(ev) => setSigniert({ ...signiert, name: ev.target.value })} /></label>
                  <label className="pd-feld"><span>{tt("Funktion")}</span>
                    <input className="inp" type="text" maxLength={120} value={signiert.funktion} data-testid="pd-pad-funktion" onChange={(ev) => setSigniert({ ...signiert, funktion: ev.target.value })} /></label>
                  <SignaturPad onChange={(bild) => setSigniert((alt) => (alt ? { ...alt, bild } : alt))} />
                  <p className="pd-klein">{tt("Mit der Unterschrift wird diese Fassung eingefroren. Datum und Uhrzeit setzt der Server.")}</p>
                  <div className="pd-aktionen">
                    <button type="button" className="btn-dark" data-testid="pd-pad-speichern" disabled={laeuft || !signiert.bild || signiert.name.trim().length < 2 || signiert.funktion.trim().length < 2}
                      title={!signiert.bild ? tt("Bitte zuerst unterschreiben") : signiert.name.trim().length < 2 ? tt("Bitte den Namen eintragen") : undefined} onClick={unterschreiben}>{tt("Unterschrift speichern")}</button>
                    <button type="button" className="btn-ghost sm" onClick={() => setSigniert(null)}>{tt("Abbrechen")}</button>
                  </div>
                </div>
              )}
            </section>

            <footer className="pd-aktionen pd-fuss">
              {bearbeitbar && <button type="button" className="btn-dark" data-testid="pd-speichern" disabled={laeuft} onClick={speichern}>
                {imNeu ? tt("Neue Fassung speichern") : lebend ? tt("Erneut speichern") : tt("Speichern")}</button>}
              {bearbeitbar && !lebend && !imNeu && <button type="button" className="btn-ghost sm" onClick={() => setErzeugt((a) => ({ ...a, [schluessel]: new Date().toISOString() }))}>{tt("Neu berechnen")}</button>}
              {imNeu && <button type="button" className="btn-ghost sm" onClick={() => setNeu((a) => { const n = { ...a }; delete n[schluessel]; return n; })}>{tt("Abbrechen")}</button>}
              <button type="button" className="btn-ghost sm" data-testid="pd-pdf" onClick={() => pdf(null)}><LinienIcon name="doc" size={16} />{tt("PDF")}</button>
              <button type="button" className="btn-ghost sm" onClick={() => pdf(null, true)}>{tt("Drucken")}</button>
              {ansicht.eingefroren && rechte.erzeugen && (
                <button type="button" className="btn-ghost sm" data-testid="pd-neu-erstellen" onClick={() => {
                  setNeu((a) => ({ ...a, [schluessel]: { grund: "" } })); setErzeugt((a) => ({ ...a, [schluessel]: new Date().toISOString() })); setSigniert(null);
                }}>{tt("Neu erstellen")}</button>
              )}
            </footer>
            {imNeu && <label className="pd-feld pd-grund"><span>{tt("Grund der Korrektur")}</span>
              <input className="inp" type="text" maxLength={500} value={neu[schluessel].grund} data-testid="pd-neu-grund" onChange={(ev) => setNeu((a) => ({ ...a, [schluessel]: { grund: ev.target.value } }))} /></label>}
          </article>
        )}

        {stand.historie.length > 0 && (
          <details className="pd-historie" data-testid="pd-historie">
            <summary>{tt("Frühere Fassungen")} ({stand.historie.length})</summary>
            <ul>
              {stand.historie.map((f) => (
                <li key={f.id}><span>{tt("Fassung")} {f.fassung} · {tt(zustandWort(f))}{f.ersetztGrund ? ` · ${f.ersetztGrund}` : ""}</span>
                  <button type="button" className="btn-ghost sm" onClick={() => pdf(f)}><LinienIcon name="doc" size={14} />{tt("PDF")}</button></li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </section>
  );
}

/** Le lundi d'avant (jour ISO). */
function deVor(montag) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(montag || ""); if (!m) return ""; const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3] - 7)); return d.toISOString().slice(0, 10); }
