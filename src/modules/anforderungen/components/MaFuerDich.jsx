// ============================================================
//  MaFuerDich — « Für dich » dans l'onglet Heute du Mitarbeiter (maquette
//  MA v22 : liste groupée Dringend / Heute & morgen / Später, puce d'échéance).
//  Source : team_fuer_dich_lesen (échéances du serveur). Sans session (démo,
//  hors ligne) la lecture échoue : le bloc ne s'affiche pas, rien n'est inventé.
//  Un tap ouvre le flux existant (Plan, Tank, Profil) ; la Checkliste se
//  coche sur place et part par team_anforderung_antworten.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js"; import { glockeFrischAn, useFrischeLesung } from "../../../lib/glockeFrisch.js";   // Lot 1061-b
import { MA_ANSICHT_SPERRWORT } from "../../../lib/roles.js";
import { anforderungenRepository } from "../index.js";
import { fuerDichAnsicht } from "../fuerDichAnsicht.js";
import { tauschFuerDich } from "../tauschRepository.js"; import { tauschAntragRepository } from "../tauschAntragRoute.js"; import { frage } from "../../../lib/frage.js"; import { wartetInSchlange, WARTET_TEXT } from "../../../lib/ehrlicheRueckmeldung.js"; import { SONSTIGE_KEY } from "../../antraege/repository.js";   // BA-04 (12.11) : « Tausch an mich » sur la route des Anträge qui marche (tauschAntragRoute.js) ; la voie team_tausch_* reste, non appelée
import { tauschKarten } from "../tauschAnsicht.js";

const STIL_ID = "ma-fuer-dich-stil";
const CSS = `
.maapp .fd{margin:0 0 var(--sp-4);border:1px solid var(--linie-weich);border-radius:var(--r-l);background:var(--flaeche);min-width:0}
.maapp .fd-kopf{display:flex;align-items:baseline;gap:var(--sp-2);padding:var(--sp-4) var(--sp-4) var(--sp-1)}
.maapp .fd-kopf h3{margin:0;font-size:var(--t-text);font-weight:var(--fw-stark);color:var(--tinte)}
.maapp .fd-kopf small{color:var(--tx-muted);font-size:var(--t-klein)}
.maapp .fd-gruppe{padding:var(--sp-3) var(--sp-4) var(--sp-1);font-size:var(--t-klein);font-weight:var(--fw-stark);letter-spacing:.06em;text-transform:uppercase;color:var(--tx-muted)}
.maapp .fd-gruppe.dringend{color:var(--st-gefahr)}
.maapp .fd-karte{display:flex;align-items:center;gap:var(--sp-3);width:100%;min-height:var(--tap);padding:var(--sp-2) var(--sp-4);border:0;border-top:1px solid var(--linie-weich);background:none;text-align:left;font:inherit;color:inherit;cursor:pointer;min-width:0}
.maapp .fd-karte:first-of-type{border-top:0}
.maapp .fd-karte:focus-visible{outline:none;box-shadow:var(--ring)}
.maapp .fd-text{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px}
.maapp .fd-text b{font-weight:var(--fw-stark);color:var(--tinte);overflow-wrap:anywhere}
.maapp .fd-text small{color:var(--tx-muted);font-size:var(--t-klein);overflow-wrap:anywhere}
.maapp .fd-frist{flex:0 0 auto;font-size:var(--t-klein);font-weight:var(--fw-stark);padding:2px var(--sp-2);border-radius:999px;background:var(--flaeche-tief);color:var(--tx-muted);white-space:nowrap}
.maapp .fd-frist.u{background:color-mix(in srgb,var(--st-gefahr) 12%,transparent);color:var(--st-gefahr)}
.maapp .fd-liste{margin:0;padding:var(--sp-2) var(--sp-4) var(--sp-4);display:flex;flex-direction:column;gap:var(--sp-2);list-style:none}
.maapp .fd-punkt{display:flex;align-items:center;gap:var(--sp-3);min-height:var(--tap);overflow-wrap:anywhere}
.maapp .fd-punkt input{width:20px;height:20px;flex:0 0 auto}
.maapp .fd-senden{align-self:flex-start;min-height:var(--tap)}
.maapp .fd-tausch{display:flex;flex-direction:column;gap:var(--sp-2);padding:var(--sp-3) var(--sp-4);border-top:1px solid var(--linie-weich);min-width:0}
.maapp .fd-tausch-a{display:flex;flex-wrap:wrap;gap:var(--sp-2)}
.maapp .fd-tausch-a .btn{min-height:var(--tap);flex:1 1 120px}
@media (max-width:380px){.maapp .fd-karte{flex-wrap:wrap}.maapp .fd-frist{margin-left:auto}}
`;

function stilEinsetzen() {
  if (typeof document === "undefined" || !document.head || document.getElementById(STIL_ID)) return;
  const st = document.createElement("style");
  st.id = STIL_ID;
  st.textContent = CSS;
  document.head.appendChild(st);
}

export default function MaFuerDich({ onZiel, toast, nurLesen = false, repo = anforderungenRepository, tauschRepo = tauschAntragRepository }) {
  const [tauschS, setTausch] = useState([]);   // Lot 1061-b : `tausch` / `ansicht` se lisent plus bas (AUS : ces états, comme hier)
  const laufend = useRef(new Set());              // ids im Versand : ein zweiter Tipp wird ignoriert (synchron, vor dem Rendern)
  const [sendet, setSendet] = useState({});       // dieselben ids für die Anzeige : Annehmen UND Ablehnen sind gesperrt
  const [ansichtS, setAnsicht] = useState(null);
  const [offen, setOffen] = useState(null);      // id der Checkliste, die gerade aufgeklappt ist
  const [haken, setHaken] = useState({});

  const [nachlauf, setNachlauf] = useState(0);   // zählt hoch, wenn neu gelesen werden soll
  const [frisch] = useState(glockeFrischAn);   // Lot 1061-b : après les états d'hier (leur ordre ne bouge pas)
  const fqA = useFrischeLesung({ an: frisch, aktiv: !nurLesen, schluessel: ["anforderungen", "fuer-dich"], lesen: () => Promise.resolve().then(() => repo.fuerDich()).then(fuerDichAnsicht, () => null), nachlauf });   // Lot 1061-b : AN = useQuery (geste, focus, 30 s)
  const fqT = useFrischeLesung({ an: frisch, aktiv: !nurLesen, schluessel: ["anforderungen", "tausch-ma"], lesen: () => Promise.resolve().then(() => tauschRepo.lesen()).then((l) => tauschKarten(tauschFuerDich(l)), () => []), nachlauf });

  useEffect(() => {
    stilEinsetzen();
    let tot = false; if (frisch) return undefined;   // Lot 1061-b : AN = useQuery plus haut
    // Nur-Ansicht / viewAs : die RPC lesen auth.uid(), also das ANGEMELDETE Konto, nicht den angesehenen Mitarbeiter —
    // nichts davon lesen, nichts anzeigen (gleiche Regel wie k5).
    if (nurLesen) return undefined;
    repo.fuerDich()
      .then((l) => { if (!tot) setAnsicht(fuerDichAnsicht(l)); })
      .catch(() => { if (!tot) setAnsicht(null); });   // Demo / ohne Netz : kein Block, nichts erfunden
    Promise.resolve().then(() => tauschRepo.lesen())
      .then((l) => { if (!tot) setTausch(tauschKarten(tauschFuerDich(l))); })
      .catch(() => { if (!tot) setTausch([]); });
    return () => { tot = true; };
  }, [repo, tauschRepo, nachlauf, nurLesen, frisch]); const ansicht = frisch ? (fqA.data || null) : ansichtS; const tausch = frisch ? (fqT.data || []) : tauschS;

  const offenAnf = ansicht ? ansicht.offen : 0;
  if (nurLesen || (offenAnf === 0 && tausch.length === 0)) return null;

  const antwort = async (t, ja) => {
    if (laufend.current.has(t.id)) return; let grund = null; if (!ja) { const r = await frage({ titel: tt("Warum geht es nicht?"), text: tt("Dein Kollege muss wissen, was er suchen soll."), eingabe: { label: "Grund", pflicht: true, platzhalter: tt("z. B. Ich bin an dem Tag selbst eingeplant") }, gefahr: false, okLabel: tt("Absage senden") }); if (!r || !r.ok || !String(r.text || "").trim()) return; grund = String(r.text).trim(); if (laufend.current.has(t.id)) return; }   // BA-04 : une absage exige son motif (le magasin la refuse sans) — même boîte que MaSonstigeAntraege
    laufend.current.add(t.id); setSendet((x) => ({ ...x, [t.id]: true }));
    try {
      await (grund ? tauschRepo.antworten(t.id, ja, grund) : tauschRepo.antworten(t.id, ja));
      toast && toast(wartetInSchlange(SONSTIGE_KEY) ? tt(WARTET_TEXT) : ja ? tt("Tausch angenommen · wartet auf die Disposition") : tt("Tausch abgelehnt"), wartetInSchlange(SONSTIGE_KEY) ? "warn" : undefined);   // BA-04 : hors ligne, la réponse attend dans la file — l'écran le dit
      setNachlauf((n) => n + 1);
    } catch (e) { toast && toast(tt((e && e.message) || "Speichern fehlgeschlagen"), "err"); }
    finally { laufend.current.delete(t.id); setSendet((x) => { const n = { ...x }; delete n[t.id]; return n; }); }   // auch nach einem Fehler : erneut tippen geht
  };

  const tippen = (k) => {
    if (k.punkte.length) { setOffen(offen === k.id ? null : k.id); setHaken((h) => (h[k.id] ? h : { ...h, [k.id]: new Set(k.erledigtePunkte) })); return; }
    if (k.ziel && onZiel) onZiel(k.ziel, k);
  };
  const senden = async (k) => {
    if (laufend.current.has(k.id)) return; const gesetzt = [...(haken[k.id] || [])].sort((a, b) => a - b); laufend.current.add(k.id); setSendet((x) => ({ ...x, [k.id]: true }));   // ein Versand je Checkliste : der Doppeltipp schreibt nicht zweimal
    try {
      await repo.antworten(k.id, { punkte: gesetzt });
      toast && toast(gesetzt.length === k.punkte.length ? tt("Erledigt gemeldet") : tt("Gespeichert, noch nicht alle Punkte"));
      setOffen(null);
      setNachlauf((n) => n + 1);
    } catch (e) { toast && toast(tt((e && e.message) || "Speichern fehlgeschlagen"), "err"); } finally { laufend.current.delete(k.id); setSendet((x) => { const n = { ...x }; delete n[k.id]; return n; }); }
  }; const gesehen = async (k, antwort = {}, wort = "Gesehen gemeldet") => { if (laufend.current.has(k.id)) return; laufend.current.add(k.id); setSendet((x) => ({ ...x, [k.id]: true })); try { await repo.antworten(k.id, antwort); toast && toast(tt(wort)); setNachlauf((n) => n + 1); } catch (e) { toast && toast(tt((e && e.message) || "Speichern fehlgeschlagen"), "err"); } finally { laufend.current.delete(k.id); setSendet((x) => { const n = { ...x }; delete n[k.id]; return n; }); } };   // TRANCHÉ D1
  const umschalten = (id, i) => setHaken((h) => { const n = new Set(h[id] || []); n.has(i) ? n.delete(i) : n.add(i); return { ...h, [id]: n }; });

  return (
    <section className="fd" data-anker="heute.fuer-dich" aria-label={tt("Für dich")}>
      <div className="fd-kopf"><h3>{tt("Für dich")}</h3><small>{offenAnf + tausch.length} {tt("offen")}</small></div>
      {tausch.map((t) => (
        <div key={t.id} className="fd-tausch" data-anker="fuer-dich-tausch">
          <span className="fd-text"><b>{tt(t.titel)}</b><small>{t.von}{t.schicht ? " · " + t.schicht : ""}{t.grund ? " · " + t.grund : ""}</small></span>
          <div className="fd-tausch-a">
            <button type="button" className="btn" disabled={nurLesen || !!sendet[t.id]} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined} aria-busy={!!sendet[t.id]} onClick={() => antwort(t, true)}>{tt("Annehmen")}</button>
            <button type="button" className="btn line" disabled={nurLesen || !!sendet[t.id]} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined} aria-busy={!!sendet[t.id]} onClick={() => antwort(t, false)}>{tt("Ablehnen")}</button>
          </div>
        </div>
      ))}
      {(ansicht ? ansicht.gruppen : []).map((g) => (
        <div key={g.gruppe} data-gruppe={g.gruppe}>
          <div className={"fd-gruppe " + g.gruppe}>{tt(g.label)}</div>
          {g.karten.map((k) => (
            <div key={k.id}>
              <button type="button" className="fd-karte" data-anker="fuer-dich-karte" data-typ={k.typ}
                aria-expanded={k.punkte.length ? offen === k.id : undefined} onClick={() => tippen(k)}>
                <span className="fd-text"><b>{tt(k.titel)}</b><small>{tt(k.von)}{k.text ? " · " + k.text : ""}</small></span>
                {k.etikett && <span className={"fd-frist" + (k.ueberfaellig || k.dringend ? " u" : "")}>{tt(k.etikett)}</span>}
              </button>{k.gesehen && <div className="fd-liste"><button type="button" className="btn fd-senden" data-anker="fuer-dich-gesehen" disabled={nurLesen || !!sendet[k.id]} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : sendet[k.id] ? tt("Wird gesendet …") : ""} aria-busy={!!sendet[k.id]} onClick={() => gesehen(k)}>{tt("Gesehen")}</button></div>}{k.jaNein && <div className="fd-liste fd-tausch-a" data-anker="fuer-dich-ja-nein">{[[true, k.jaNeinWorte ? k.jaNeinWorte[0] : "Bestätigen"], [false, k.jaNeinWorte ? k.jaNeinWorte[1] : "Ablehnen"]].map(([ja, w]) => <button key={w} type="button" className={"btn" + (ja ? " fd-senden" : " line")} disabled={nurLesen || !!sendet[k.id]} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined} aria-busy={!!sendet[k.id]} onClick={() => gesehen(k, { ja }, "Antwort gesendet")}>{tt(w)}</button>)}</div>}{k.vorOrt && <div className="fd-liste"><button type="button" className="btn fd-senden" data-anker="fuer-dich-vor-ort" disabled={nurLesen || !!sendet[k.id]} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : sendet[k.id] ? tt("Wird gesendet …") : ""} aria-busy={!!sendet[k.id]} onClick={() => gesehen(k, k.vorOrt.antwort, "Bestätigt")}>{tt(k.vorOrt.label)}</button></div>}{/* FAUTE-A2-partiels-09 : sous EIN, l'Aushang se confirme sur place */}
              {k.punkte.length > 0 && offen === k.id && (
                <ul className="fd-liste">
                  {k.punkte.map((p, i) => (
                    <li key={i}><label className="fd-punkt"><input type="checkbox" disabled={nurLesen}
                      checked={(haken[k.id] || new Set()).has(i)} onChange={() => umschalten(k.id, i)} /><span>{p}</span></label></li>
                  ))}
                  <li><button type="button" className="btn fd-senden" disabled={nurLesen || !!sendet[k.id]} aria-busy={!!sendet[k.id]} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : sendet[k.id] ? tt("Wird gesendet …") : undefined} onClick={() => senden(k)}>{tt("Senden")}</button></li>
                </ul>
              )}
            </div>
          ))}
        </div>
      ))}
    </section>
  );
}
