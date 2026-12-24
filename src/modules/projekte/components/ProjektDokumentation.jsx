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
import { sGet } from "../../../lib/storage.js"; import { leseFehlerFuer } from "../../../lib/leseFehler.js"; import { projekteKeinFalschesGruenAn } from "../../../lib/projekteKeinFalschesGruen1219.js";
import { heuteIso } from "../../../lib/dates.js";
import { rechteDienst } from "../../../lib/dienste.js";
import { rechtOderStandard } from "../../../lib/rechteSpeicher.js";
import SignaturPad from "../../../components/SignaturPad.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import SchrittZumPlan from "./SchrittZumPlan.jsx"; import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import { LOGO, LOGO_GOLD } from "../../../lib/export/brand.js";
import {
  baustellenDesProjekts, dokuInhalt, dokuAnsicht, dokuStand, dokuGabarit, dokuDokument, zonenNorm, zoneDazu, zustandWort,
  kwVon, kwVorwoche, kwAusSchluessel, deDatum, deZeit, dokuRechte, LEER_TEXT, MAX_ZONEN, ZONEN_STANDARD,
} from "../projektDoku1214.js"; import { betreffAnzeige } from "../kandidatenGruppen.js";
import { stundenText } from "../../tagesbericht/logic.js";
import { projektDokuRepository, PROJEKT_DOKU_QK, fehlerFuerSchirm } from "../projektDokuRepository.js";
import "./projektDoku.css";

/** « 07.12.–13.12. » : la KW tient dans la ligne des onglets (la feuille dit le Zeitraum en entier). */
const kurzZeitraum = (k) => (k && k.montag && k.sonntag ? `${k.montag.slice(8, 10)}.${k.montag.slice(5, 7)}.–${k.sonntag.slice(8, 10)}.${k.sonntag.slice(5, 7)}.` : (k && k.zeitraum) || "");
const sicher = async (f, ersatz) => { try { return await f(); } catch (e) { if (projekteKeinFalschesGruenAn()) throw e; return ersatz; } };   // fix:projekte_kein_falsches_gruen_1219 : une lecture tombée reste une erreur
const stundenDe = (h) => stundenText(+h || 0);   // DOKFIX (14.12) : « 7,5 Std. », formateur de la maison

function Rubrik({ nr, titel, anzahl, children, id }) {
  return (
    <section className="pd-rubrik" data-pd-rubrik={id} aria-label={tt(titel)}>
      <h4 className="pd-rubrik-t">{nr && <span className="pd-nr">{nr}</span>}<span>{tt(titel)}</span>{anzahl != null && <span className="pd-zahl">{anzahl}</span>}</h4>
      {children}
    </section>
  );
}
const Leer = () => <p className="pd-leer">{tt(LEER_TEXT)}</p>;

/** Une table de lecture : en colonnes dès qu'il y a la place ; au téléphone, une fiche compacte (le texte principal
 *  en tête, le reste en une ligne) — aucun débordement horizontal. */
function Liste({ spalten, zeilen, id }) {
  if (!zeilen.length) return <Leer />;
  return (
    <div className="pd-liste" role="table" data-pd-liste={id} style={{ "--pd-spalten": spalten.map((s) => `minmax(0,${s.gewicht || 1}fr)`).join(" ") }}>
      <div className="pd-kopf" role="row">{spalten.map((s) => <span key={s.feld} role="columnheader" className={s.rechts ? "pd-r" : ""}>{tt(s.label)}</span>)}</div>
      {zeilen.map((z, i) => (
        <div className={`pd-zeile${z.kritisch ? " pd-kritisch" : ""}`} role="row" key={i}>
          {spalten.map((s) => {
            const v = z[s.feld] == null || z[s.feld] === "" ? "—" : z[s.feld];
            const kl = [s.haupt ? "pd-h" : "", s.rechts ? "pd-r" : "", s.marke ? `pd-marke${z.gut ? " pd-marke-gut" : ""}` : ""].filter(Boolean).join(" ");
            return <span key={s.feld} role="cell" className={kl || undefined}>{s.marke ? <i>{v}</i> : v}</span>;
          })}
        </div>
      ))}
    </div>
  );
}

export default function ProjektDokumentation({ projekt, weeks = [], nachtraege = [], drole, toast = null, projektWahl = null }) {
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
  const [pdfLaeuft, setPdfLaeuft] = useState(false);    // le PDF se fabrique (quelques secondes au téléphone)
  const bst = baustellen.find((b) => b.id === bstId) || baustellen[0] || null;
  const K = kwAusSchluessel(kw);
  const schluessel = bst && K ? `${bst.id}|${K.kw}` : "";

  const pid = (projekt && projekt.id) || "";   // sans projet (montage nu) : rien lu, rien ne tombe
  const dq = useQuery({ queryKey: [...PROJEKT_DOKU_QK, pid], queryFn: () => projektDokuRepository.lesen(pid), enabled: !!pid, retry: false });
  const hq = useQuery({ queryKey: ["projekte", "doku-1214-hinweise"], queryFn: () => sicher(() => sGet("state:hinweise", {}), {}), staleTime: 30000 });
  const lq = useQuery({ queryKey: ["projekte", "doku-1214-ln"], queryFn: () => sicher(() => sGet("state:ln", {}), null), staleTime: 30000 });
  const bq = useQuery({ queryKey: ["projekte", "doku-1214-btb", K && K.kw], enabled: !!K,
    queryFn: () => sicher(async () => (await import("../../bautagebuch/repository.js")).eintraegeFuerDoku({ von: K.montag, bis: K.sonntag }), []) });

  const quellenUngelesen = projekteKeinFalschesGruenAn() && (!hq.isSuccess || !lq.isSuccess || (!!K && !bq.isSuccess) || !!leseFehlerFuer(["state:hinweise", "state:ln"])) ? (hq.isError || lq.isError || bq.isError || (hq.isSuccess && lq.isSuccess && (!K || bq.isSuccess)) ? "fehlt" : "laedt") : null;   const stand = useMemo(() => (bst && K ? dokuStand(dq.data, { baustelle: bst.id, kw: K.kw }) : { lebend: null, historie: [] }), [dq.data, bst, K]);   // fix:projekte_kein_falsches_gruen_1219
  const imNeu = !!neu[schluessel];
  const lebend = imNeu ? null : stand.lebend;
  const erzeugtAm = erzeugt[schluessel] || (lebend ? lebend.inhalt && lebend.inhalt.stand : null);
  const berechnet = useMemo(() => (bst && K && erzeugtAm && !quellenUngelesen ? dokuInhalt({ projekt, baustelle: bst, kw: K.kw, weeks, nachtraege,
    hinweise: hq.data || {}, ln: lq.data === undefined ? {} : lq.data, bautagebuch: bq.data || [], jetzt: erzeugt[schluessel] || erzeugtAm }) : null),
  [projekt, bst, K, weeks, nachtraege, hq.data, lq.data, bq.data, erzeugtAm, erzeugt, schluessel, quellenUngelesen]);
  const e = entwurf[schluessel] || null;
  const ansicht = dokuAnsicht({ lebend, berechnet, ergaenzung: e ? { anmerkungen: e.anmerkungen, anweisungen: e.anweisungen } : null });
  const I = ansicht.inhalt;
  const zonen = lebend && ansicht.eingefroren ? lebend.zonen : (e && e.zonen) || zonenNorm((lebend && lebend.zonen) || ZONEN_STANDARD); const zoneOhneFunktion = !(lebend && ansicht.eingefroren) && zonen.some((z) => !String(z.funktion || "").trim());   // P1 23.12 : la saisie telle quelle — normalisée ici, vider « Funktion » supprimait la zone pendant la frappe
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
    const inhalt = fassung ? fassung.inhalt : I; if (!inhalt || pdfLaeuft) return;
    setPdfLaeuft(true);
    try {
      const m = await import("../../../lib/dokument/pdf.js");
      const G = dokuGabarit(inhalt, fassung ? fassung.zonen : zonen);
      const D = dokuDokument(inhalt, { id: fassung ? fassung.id : null, unterschriften: fassung ? fassung.unterschriften : (lebend && ansicht.eingefroren ? lebend.unterschriften : []),
        fassung: fassung ? fassung.fassung : (lebend && !imNeu ? lebend.fassung : 1) });
      if (drucken) { const ok = await m.dokumentPdfDrucken(G, D); if (!ok) melde(tt("Drucken wurde blockiert — bitte „PDF“ verwenden."), "err"); }
      else await m.dokumentPdfHerunterladen(G, D);
    } catch { melde(tt("Das PDF konnte nicht erstellt werden."), "err"); } finally { setPdfLaeuft(false); }
  }

  const kwListe = kwWahl.some((x) => x.kw === (K && K.kw)) || !K ? kwWahl : [K, ...kwWahl];
  // PAS D'EN-TÊTE (ordre de la propriétaire, 14.12) : l'en-tête du module est la ligne d'onglets de la bande du shell ;
  // ici, UNE ligne : les Baustellen en onglets de la maison (`pa2-reiter` / `pa2-reit`), le Projekt (onglet du module) et
  // la KW à droite. Ni bandeau, ni titre de carte.
  const kopf = (
    <div className="pd-zeile no-print" data-testid="pd-kopf">
      {baustellen.length > 0 && (
        <nav className="pa2-reiter pd-reiter" role="tablist" aria-label={tt("Baustellen")} data-testid="pd-baustellen">
          {baustellen.map((b) => {
            const st = dokuStand(dq.data, { baustelle: b.id, kw: K && K.kw }).lebend;
            const wort = st ? tt(st.zustand === "unterschrieben" ? "unterschrieben" : (st.unterschriften || []).length ? "teilweise unterschrieben" : "gespeichert") : tt("offen");
            const an = !!(bst && bst.id === b.id);
            return (
              <button key={b.id} type="button" role="tab" aria-selected={an} className={"pa2-reit" + (an ? " pa2-reit-an" : "")}
                title={`${b.titel} · ${wort}`} aria-label={`${b.titel} (${wort})`} data-testid={`pd-bst-${b.id}`} onClick={() => { setBstId(b.id); setSigniert(null); }}>
                {b.kurz || b.titel}<span className={`pd-punkt pd-punkt-${st ? st.zustand : "offen"}`} aria-hidden="true" />
              </button>
            );
          })}
        </nav>
      )}
      <div className="pd-wahlen">
        {projektWahl && projektWahl.liste.length > 0 && (
          /* onglet « Dokumentation » du module (ordre Z1, Q1) : le projet se choisit ici — plusieurs Baustellen d'abord */
          <JosanWahl className="inp pd-wahl-projekt" aria-label={tt("Projekt")} value={projekt ? projekt.id : ""} lesen onChange={(ev) => projektWahl.onWahl(ev.target.value)} data-testid="pd-projekt">
            {projektWahl.liste.map((x) => <option key={x.projekt.id} value={x.projekt.id}>{`${x.projekt.titel || x.projekt.id}${x.anzahl > 1 ? ` · ${x.anzahl} ${tt("Baustellen")}` : ""}`}</option>)}
          </JosanWahl>
        )}
        {baustellen.length > 0 && (
          <JosanWahl className="inp pd-wahl-kw" aria-label={tt("Kalenderwoche")} value={K ? K.kw : ""} lesen onChange={(ev) => { setKw(ev.target.value); setSigniert(null); }} data-testid="pd-kw">
            {kwListe.map((x) => <option key={x.kw} value={x.kw}>{`${x.label} · ${kurzZeitraum(x)}${vorwoche && x.kw === vorwoche.kw ? ` · ${tt("letzte Woche")}` : ""}`}</option>)}
          </JosanWahl>
        )}
      </div>
    </div>
  );

  if (!baustellen.length) {
    return (
      <section className="sec pd" data-testid="projekt-dokumentation" data-anker="projekte.dokumentation">
        {kopf}
        <div className="sec-b pd-b"><div className="pd-leerkarte"><LinienIcon name="baustelle" size={28} /><p>{tt("Für dieses Projekt ist noch keine Baustelle im Plan zugeordnet.")}</p>{projektWahl && <SchrittZumPlan projekt={projekt} />}</div></div>
      </section>
    );
  }
  const signiertZonen = new Map(((lebend && lebend.unterschriften) || []).map((s) => [s.zone, s]));
  const zustand = lebend ? lebend.zustand : "vorschau";
  const tageGruppen = [];
  for (const p of I ? I.personal : []) {
    let g = tageGruppen[tageGruppen.length - 1];
    if (!g || g.datum !== p.datum) { g = { datum: p.datum, tag: p.tag, zeilen: [], stunden: 0, namen: new Set() }; tageGruppen.push(g); }
    g.zeilen.push(p); g.stunden += p.stunden; g.namen.add(p.name);
  }
  let nr = 0; const n = () => String(++nr).padStart(2, "0");

  return (
    <section className="sec pd" data-testid="projekt-dokumentation" data-anker="projekte.dokumentation">
      {kopf}
      <div className="sec-b pd-b">
        {dq.isError && <p className="pd-hinweis pd-warn" role="alert" data-testid="pd-lesefehler">{tt(fehlerFuerSchirm(dq.error))} <button type="button" className="btn-ghost sm" onClick={() => dq.refetch()}>{tt("Erneut versuchen")}</button></p>}{quellenUngelesen && <p className="pd-hinweis pd-warn" role="status" data-testid="pd-quellen-ungelesen">{tt(quellenUngelesen === "laedt" ? "Hinweise, Leistungsnachweis und Bautagebuch werden gelesen …" : "Hinweise, Leistungsnachweis oder Bautagebuch nicht gelesen — die Dokumentation wird nicht erzeugt.")}</p>}
        {!I && !dq.isLoading && !dq.isError && (
          <div className="pd-leerkarte" data-testid="pd-noch-nichts">
            <LinienIcon name="doc" size={28} />
            <p className="pd-leer-titel">{bst ? bst.titel : ""} · {K ? `${K.label} · ${K.zeitraum}` : ""}</p>
            <p>{rechte.erzeugen
              ? tt("Noch keine Dokumentation für diese Woche. „Dokumentation erzeugen“ erstellt sie aus dem aktuellen Stand der Planung — z. B. montags nach dem Versand des Leistungsnachweises.")
              : tt("Noch keine Dokumentation für diese Woche.")}</p>
            {rechte.erzeugen && (
              <button type="button" className="btn-dark pd-gold-knopf" data-testid="pd-erzeugen" {...(quellenUngelesen ? { disabled: true } : {})} onClick={() => setErzeugt((a) => ({ ...a, [schluessel]: new Date().toISOString() }))}>
                <LinienIcon name="doc" size={16} />{tt("Dokumentation erzeugen")}
              </button>
            )}
          </div>
        )}

        {I && (
          <article className="pd-blatt" data-testid="pd-blatt" data-zustand={zustand}>
            <header className="pd-brief">
              <img className="pd-logo pd-logo-hell" src={LOGO} alt="Josan GmbH" />
              <img className="pd-logo pd-logo-dunkel" src={LOGO_GOLD} alt="" aria-hidden="true" />
              <div className="pd-brief-t">
                <span className="pd-eyebrow">{tt("Wochenbericht")} · {I.kw.label}</span>
                <h4 className="pd-brief-titel">{I.baustelle.titel}</h4>
                <span className="pd-brief-unter">{I.projekt.titel}{I.projekt.kunde ? ` · ${I.projekt.kunde}` : ""}</span>
              </div>
              <span className={`pd-status pd-status-${zustand}`} data-testid="pd-status"><span className="pd-punkt" aria-hidden="true" />{tt(zustandWort(lebend))}</span>
            </header>
            <dl className="pd-meta">
              <div><dt>{tt("Zeitraum")}</dt><dd>{I.kw.zeitraum}</dd></div>
              <div><dt>{tt("Projekt-Nr.")}</dt><dd>{I.baustelle.projektNr || I.projekt.pnr || "—"}</dd></div>
              <div><dt>{tt("Ort")}</dt><dd>{I.baustelle.ort || "—"}</dd></div>
              <div><dt>{tt("Stand der Planung")}</dt><dd>{I.stand ? deZeit(I.stand) : "—"}{lebend && lebend.fassung > 1 ? ` · ${tt("Fassung")} ${lebend.fassung}` : ""}</dd></div>
            </dl>
            {ansicht.veraltet && <p className="pd-hinweis pd-warn" role="status" data-testid="pd-veraltet">{tt("Der Plan hat sich seit dem Speichern geändert. Die Vorschau zeigt den aktuellen Stand — bitte erneut speichern, bevor unterschrieben wird.")}</p>}
            {ansicht.eingefroren && <p className="pd-hinweis" role="status" data-testid="pd-eingefroren"><LinienIcon name="info" size={14} />{tt("Unterschrieben — der Inhalt ist eingefroren und folgt dem Plan nicht mehr.")}</p>}

            <div className="pd-kacheln" data-testid="pd-summe">
              <div><span>{tt("Personen")}</span><b>{I.summe.personen}</b></div>
              <div><span>{tt("Schichten")}</span><b>{I.summe.schichten}</b></div>
              <div><span>{tt("Stunden · Plan, netto")}</span><b>{stundenDe(I.summe.stunden)}</b></div>
              <div><span>{tt("Abweichungen")}</span><b>{I.abweichungen.length}</b></div>
            </div>
            {I.summe.jeFunktion.length > 0 && <div className="pd-chips" aria-label={tt("Stunden je Funktion")}>{I.summe.jeFunktion.map((f) => <span key={f.funktion} className="pd-chip"><b>{f.funktion}</b>{stundenDe(f.stunden)}</span>)}</div>}

            {/* écran de travail 21:9 (2560 × 1080) : au-delà de 87,5rem de conteneur, Personal à gauche, le reste à droite */}
            <div className="pd-rubriken">
            <Rubrik nr={n()} titel="Personal" anzahl={I.personal.length} id="personal">
              {!tageGruppen.length ? <Leer /> : (
                <div className="pd-tage" data-pd-liste="personal">
                  {tageGruppen.map((g) => (
                    <div className="pd-tag" key={g.datum}>
                      <div className="pd-tag-kopf"><b>{TAG_LANG[g.tag] || g.tag}</b><span>{deDatum(g.datum)}</span><span className="pd-tag-summe">{g.namen.size} {tt(g.namen.size === 1 ? "Person" : "Personen")} · {stundenDe(g.stunden)}</span></div>
                      {g.zeilen.map((p, i) => (
                        <div className="pd-person" key={i}>
                          <span className="pd-person-name">{p.name}</span>
                          <span className="pd-chip pd-chip-klein">{p.funktion || "—"}</span>
                          <span className="pd-person-zeit">{p.von && p.bis ? `${p.von}–${p.bis}` : "—"}</span>
                          <span className="pd-person-std">{stundenDe(p.stunden)}</span>
                          <span className={`pd-person-stand pd-stand-${p.stand.replace(/[^a-zäöü]/g, "")}`}>{tt(p.stand)}</span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </Rubrik>
            <div className="pd-rubriken-rest">
            <Rubrik nr={n()} titel="Anmerkungen" anzahl={I.anmerkungen.length} id="anmerkungen">
              <Liste id="anmerkungen" spalten={[{ feld: "datum", label: "Datum", gewicht: 1 }, { feld: "text", label: "Anmerkung", gewicht: 4, haupt: true }, { feld: "von", label: "Von", gewicht: 1.4 }]}
                zeilen={I.anmerkungen.map((x) => ({ datum: deDatum(x.datum), text: x.text, von: x.von }))} />
              {bearbeitbar ? <label className="pd-feld pd-ergaenzen"><span>{tt("Ergänzung (Anmerkungen)")}</span>
                <textarea className="inp" rows={3} maxLength={4000} placeholder={tt("Was der Plan nicht weiß — z. B. Abnahmen, Besuche, Besonderheiten")} value={(e && e.anmerkungen) ?? I.ergaenzung.anmerkungen} data-testid="pd-erg-anmerkungen" onChange={(ev) => setE({ anmerkungen: ev.target.value })} /></label>
                : I.ergaenzung.anmerkungen && <p className="pd-ergaenzung"><b>{tt("Ergänzung")}</b>{I.ergaenzung.anmerkungen}</p>}
            </Rubrik>
            <Rubrik nr={n()} titel="Anweisungen" anzahl={I.anweisungen.length} id="anweisungen">
              <Liste id="anweisungen" spalten={[{ feld: "datum", label: "Datum", gewicht: 1 }, { feld: "art", label: "Art", gewicht: 1.5, marke: true }, { feld: "text", label: "Anweisung", gewicht: 4, haupt: true }]}
                zeilen={I.anweisungen.map((x) => ({ datum: deDatum(x.datum), art: tt(x.art), text: x.text, kritisch: /kritisch/.test(x.art) }))} />
              {bearbeitbar ? <label className="pd-feld pd-ergaenzen"><span>{tt("Ergänzung (Anweisungen)")}</span>
                <textarea className="inp" rows={3} maxLength={4000} placeholder={tt("Anweisungen für die Baustelle, die nicht im Plan stehen")} value={(e && e.anweisungen) ?? I.ergaenzung.anweisungen} data-testid="pd-erg-anweisungen" onChange={(ev) => setE({ anweisungen: ev.target.value })} /></label>
                : I.ergaenzung.anweisungen && <p className="pd-ergaenzung"><b>{tt("Ergänzung")}</b>{I.ergaenzung.anweisungen}</p>}
            </Rubrik>
            <Rubrik nr={n()} titel="Material" anzahl={I.material.length} id="material">
              <Liste id="material" spalten={[{ feld: "name", label: "Material", gewicht: 2, haupt: true }, { feld: "menge", label: "Menge", gewicht: 1, rechts: true }, { feld: "tage", label: "Tage", gewicht: 2 }]}
                zeilen={I.material.map((m) => ({ name: m.name, menge: `${String(m.menge).replace(".", ",")} ${m.einheit || ""}`.trim(), tage: m.tage }))} />
            </Rubrik>
            <Rubrik nr={n()} titel="Bautagebuch" anzahl={I.bautagebuch.length} id="bautagebuch">
              <Liste id="bautagebuch" spalten={[{ feld: "datum", label: "Datum", gewicht: 1 }, { feld: "text", label: "Eintrag", gewicht: 5, haupt: true }]} zeilen={I.bautagebuch.map((x) => ({ datum: deDatum(x.datum), text: x.text }))} />
            </Rubrik>
            <Rubrik nr={n()} titel="Leistungsnachweise" anzahl={I.leistungsnachweise.length} id="ln">
              <Liste id="ln" spalten={[{ feld: "datum", label: "Datum", gewicht: 1.2, haupt: true }, { feld: "schicht", label: "Schicht", gewicht: 3 }, { feld: "stand", label: "Stand", gewicht: 1.4, marke: true }]}
                zeilen={I.leistungsnachweise.map((x) => ({ datum: `${x.tag} ${deDatum(x.datum)}`, schicht: x.schicht, stand: tt(x.stand), gut: x.stand === "hochgeladen" || x.stand === "geprüft" || x.stand === "bestätigt" }))} />
            </Rubrik>
            <Rubrik nr={n()} titel="Nachträge" anzahl={I.nachtraege.length} id="nachtraege">
              <Liste id="nachtraege" spalten={[{ feld: "nr", label: "Nr.", gewicht: 0.8 }, { feld: "betreff", label: "Betreff", gewicht: 4, haupt: true }, { feld: "status", label: "Status", gewicht: 1.2, marke: true }]} zeilen={I.nachtraege.map((x) => ({ ...x, betreff: betreffAnzeige(x.betreff) }))} />
            </Rubrik>
            <Rubrik nr={n()} titel="Abweichungen (Storno, Ausfall)" anzahl={I.abweichungen.length} id="abweichungen">
              <Liste id="abweichungen" spalten={[{ feld: "datum", label: "Datum", gewicht: 1 }, { feld: "name", label: "Name", gewicht: 2, haupt: true }, { feld: "grund", label: "Grund", gewicht: 2, marke: true }]}
                zeilen={I.abweichungen.map((x) => ({ datum: `${x.tag} ${deDatum(x.datum)}`, name: x.name, grund: tt(x.grund) }))} />
            </Rubrik>
            </div>
            </div>

            <section className="pd-rubrik pd-unterschriften" aria-label={tt("Unterschriften")} data-testid="pd-unterschriften">
              <h4 className="pd-rubrik-t"><span className="pd-nr">{n()}</span><span>{tt("Unterschriften der Baustellenkoordination")}</span></h4>
              {bearbeitbar && (
                <div className="pd-zonen-edit" data-testid="pd-zonen">
                  {zonen.map((z, i) => (
                    <div className="pd-zone-edit" key={z.zone}>
                      <label className="pd-feld"><span>{tt("Unterschrift")} {i + 1} · {tt("Funktion")}</span>
                        <input className="inp" type="text" maxLength={120} value={z.funktion} data-testid={`pd-zone-${i}`}
                          onChange={(ev) => setE({ zonen: zonen.map((y, j) => (j === i ? { ...y, funktion: ev.target.value } : y)) })} /></label>
                      <label className="pd-feld"><span>{tt("Name des Koordinators")}</span>
                        <input className="inp" type="text" maxLength={120} autoComplete="name" value={z.name || ""} placeholder={tt("Vor- und Nachname (optional)")} data-testid={`pd-zone-name-${i}`}
                          onChange={(ev) => setE({ zonen: zonen.map((y, j) => (j === i ? { ...y, name: ev.target.value } : y)) })} /></label>
                      {zonen.length > 1 && <button type="button" className="btn-ghost sm pd-rund" aria-label={tt("Unterschrift entfernen")} onClick={() => setE({ zonen: zonen.filter((_, j) => j !== i) })}><LinienIcon name="kreuz" size={14} /></button>}
                    </div>
                  ))}
                  {zonen.length < MAX_ZONEN && <button type="button" className="btn-ghost sm pd-plus" data-testid="pd-zone-plus" onClick={() => setE({ zonen: zoneDazu(zonen, tt("Baustellenkoordination")) })}><LinienIcon name="plus" size={14} />{tt("Weitere Unterschrift")}</button>}
                </div>
              )}
              <div className="pd-zonen">
                {zonen.map((z, i) => {
                  const s = signiertZonen.get(z.zone);
                  const offen = !s && lebend && ansicht.unterschreibbar && rechte.unterschreiben;
                  return (
                    <div className={`pd-zone${s ? " pd-zone-ok" : ""}`} key={z.zone} data-testid={`pd-zone-${z.zone}`} data-signiert={s ? "ja" : "nein"}>
                      <div className="pd-zone-kopf"><span>{tt("Unterschrift")} {i + 1}</span><b>{z.funktion}</b></div>
                      <div className="pd-zone-bild">{s ? <img src={s.bild} alt={`${tt("Unterschrift")} ${s.name}`} /> : <span>{tt(lebend ? "ausstehend" : "nach dem Speichern")}</span>}</div>
                      <div className="pd-zone-text">
                        <b className={!s && z.name ? "pd-zone-erwartet" : undefined}>{s ? s.name : z.name || tt("Name in Klarschrift")}</b>
                        <span>{s ? `${s.funktion} · ${deZeit(s.zeit)}` : tt("Funktion · Datum, Uhrzeit")}</span>
                      </div>
                      {offen && (!signiert || signiert.zone !== z.zone) && <button type="button" className="btn-dark pd-gold-knopf" data-testid={`pd-signieren-${z.zone}`}
                        onClick={() => setSigniert({ zone: z.zone, name: z.name || "", funktion: z.funktion, bild: null })}><LinienIcon name="stift" size={14} />{tt("Unterschreiben")}</button>}
                    </div>
                  );
                })}
              </div>
              {signiert && lebend && (
                <div className="pd-pad" data-testid="pd-pad">
                  <div className="pd-pad-kopf"><span className="pd-eyebrow">{tt("Unterschrift")}</span><b>{(zonen.find((z) => z.zone === signiert.zone) || {}).funktion}</b></div>
                  <div className="pd-pad-felder">
                    <label className="pd-feld"><span>{tt("Name (in Klarschrift)")}</span>
                      <input className="inp" type="text" maxLength={120} autoComplete="name" value={signiert.name} data-testid="pd-pad-name" onChange={(ev) => setSigniert({ ...signiert, name: ev.target.value })} /></label>
                    <label className="pd-feld"><span>{tt("Funktion")}</span>
                      <input className="inp" type="text" maxLength={120} value={signiert.funktion} data-testid="pd-pad-funktion" onChange={(ev) => setSigniert({ ...signiert, funktion: ev.target.value })} /></label>
                  </div>
                  <div className="pd-pad-flaeche"><SignaturPad onChange={(bild) => setSigniert((alt) => (alt ? { ...alt, bild } : alt))} /></div>
                  <p className="pd-klein">{tt("Mit der Unterschrift wird diese Fassung eingefroren. Datum und Uhrzeit setzt der Server.")}</p>
                  <div className="pd-aktionen">
                    <button type="button" className="btn-dark pd-gold-knopf" data-testid="pd-pad-speichern" disabled={laeuft || !signiert.bild || signiert.name.trim().length < 2 || signiert.funktion.trim().length < 2}
                      title={!signiert.bild ? tt("Bitte zuerst unterschreiben") : signiert.name.trim().length < 2 ? tt("Bitte den Namen eintragen") : undefined} onClick={unterschreiben}>{tt("Unterschrift speichern")}</button>
                    <button type="button" className="btn-ghost sm" onClick={() => setSigniert(null)}>{tt("Abbrechen")}</button>
                  </div>
                </div>
              )}
            </section>

            {imNeu && <label className="pd-feld pd-grund"><span>{tt("Grund der Korrektur")}</span>
              <input className="inp" type="text" maxLength={500} value={neu[schluessel].grund} data-testid="pd-neu-grund" onChange={(ev) => setNeu((a) => ({ ...a, [schluessel]: { grund: ev.target.value } }))} /></label>}
            <footer className="pd-fuss">
              <span className="pd-fuss-info">{ansicht.eingefroren ? tt("Eingefroren · Korrektur nur als neue Fassung") : lebend ? tt("Gespeichert · noch änderbar bis zur ersten Unterschrift") : tt("Vorschau · folgt dem aktuellen Plan")}</span>
              <div className="pd-aktionen">
                {bearbeitbar && !lebend && !imNeu && <button type="button" className="btn-ghost sm" onClick={() => setErzeugt((a) => ({ ...a, [schluessel]: new Date().toISOString() }))}>{tt("Neu berechnen")}</button>}
                {imNeu && <button type="button" className="btn-ghost sm" onClick={() => setNeu((a) => { const x = { ...a }; delete x[schluessel]; return x; })}>{tt("Abbrechen")}</button>}
                {/* signé : le PDF est LE geste — bouton doré ; avant : secondaire */}
                <button type="button" className={ansicht.eingefroren && !imNeu ? "btn-dark pd-gold-knopf" : "btn-ghost sm"} data-testid="pd-pdf" disabled={pdfLaeuft} aria-busy={pdfLaeuft || undefined} onClick={() => pdf(null)}>
                  <LinienIcon name="doc" size={16} />{pdfLaeuft ? tt("PDF wird erstellt …") : tt("PDF herunterladen")}</button>
                <button type="button" className="btn-ghost sm" data-testid="pd-drucken" disabled={pdfLaeuft} onClick={() => pdf(null, true)}>{tt("Drucken")}</button>
                {ansicht.eingefroren && rechte.erzeugen && (
                  <button type="button" className="btn-ghost sm" data-testid="pd-neu-erstellen" onClick={() => {
                    setNeu((a) => ({ ...a, [schluessel]: { grund: "" } })); setErzeugt((a) => ({ ...a, [schluessel]: new Date().toISOString() })); setSigniert(null);
                  }}>{tt("Neu erstellen")}</button>
                )}
                {bearbeitbar && <button type="button" className="btn-dark pd-gold-knopf" data-testid="pd-speichern" disabled={laeuft || zoneOhneFunktion} title={zoneOhneFunktion ? tt("Bitte die Funktion jeder Unterschrift eintragen") : undefined} onClick={speichern}>
                  {imNeu ? tt("Neue Fassung speichern") : lebend ? tt("Erneut speichern") : tt("Speichern")}</button>}
              </div>
            </footer>
          </article>
        )}

        {stand.historie.length > 0 && (
          <details className="pd-historie" data-testid="pd-historie">
            <summary>{tt("Frühere Fassungen")} ({stand.historie.length})</summary>
            <ul>
              {stand.historie.map((f) => (
                <li key={f.id}><span><b>{tt("Fassung")} {f.fassung}</b> · {tt(zustandWort(f))}{f.ersetztGrund ? ` · ${f.ersetztGrund}` : ""}</span>
                  <button type="button" className="btn-ghost sm" disabled={pdfLaeuft} onClick={() => pdf(f)}><LinienIcon name="doc" size={14} />{tt("PDF herunterladen")}</button></li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </section>
  );
}

const TAG_LANG = { Mo: "Montag", Di: "Dienstag", Mi: "Mittwoch", Do: "Donnerstag", Fr: "Freitag", Sa: "Samstag", So: "Sonntag" };
/** Le lundi d'avant (jour ISO). */
function deVor(montag) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(montag || ""); if (!m) return ""; const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3] - 7)); return d.toISOString().slice(0, 10); }
