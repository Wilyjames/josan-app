// ============================================================
//  PLANSPIEL-FASSUNG · STOPP — L'OREILLE DE L'APP pour le vrai Stopp par Bereich (clé planspiel:fassung_stopp_1223). La page demande l'état,
//  ou nomme un Bereich ; l'app relit l'état et le droit, montre la question du Steuerpult, et n'écrit qu'au « Ja » de la Geschäftsführung.
//  Mêmes fonctions et mêmes droits qu'aujourd'hui (pultPorten : zwilling_bereich_stopp_*), même trace au Verlauf.
// ============================================================
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Blatt, Knopf, Gesten, Laden, Fehler } from "../../planspiel1215/host/plan1222/design/Bauteile.jsx";
import { PLAN_DESIGN_CSS } from "../../planspiel1215/host/plan1222/design/stil.js";
import { ALTBAU_CSS } from "../../planspiel1215/host/plan1222/design/altbau.css.js";
import { stoppAus, seitText, stoppWas, NETZ_MOTOR_SCHALTER } from "../../planspiel1215/host/pupitre/stopp.js";
import { schalterAn } from "../../../lib/schalterKarte.js";
import { zwillingNeuAn } from "../../zwillingNeu/kern/schalter.js";
import { pultPorten } from "../../zwillingRegler/vernetzung/pultPorten.js";
import { KANAL, vonDerSeite, antwort } from "../geste/vertrag.js";
import { AN_MARKE, LESEN_WARUM, bereichName, stoppWahl, standNachricht } from "./vertrag.js";
import { lesen, stoppTun } from "./tun.js";
import { weiterLesen, weiterPorten, weiterTun, weiterWahl } from "./weiter.js";
import { verlaufAkteur } from "../../../lib/akteurKarte.js";

const CSS = `${PLAN_DESIGN_CSS.slice(0, PLAN_DESIGN_CSS.length - ALTBAU_CSS.length)}
.pfs-dialog{border:0;padding:0;margin:auto;background:transparent;color:inherit;width:min(34rem,calc(100vw - 1.5rem));max-width:none;max-height:calc(100dvh - 1.5rem);overflow:visible}
.pfs-dialog[open]{display:flex}
.pfs-dialog::backdrop{background:rgb(4 12 20 / .72)}
.pfs-dialog>.psd-wurzel{display:flex;flex:1 1 auto;min-width:0;max-height:inherit;background:transparent}
.pfs-dialog .psd-blatt{flex:1 1 auto}
.pfs-grund{display:grid;gap:.375rem;margin-top:1rem}
.pfs-grund input{min-height:2.75rem;font:inherit;color:inherit;background:transparent;border:1px solid currentColor;border-radius:.625rem;padding:.5rem .75rem;width:100%;box-sizing:border-box}
`;
const wasVon = (bereich) => stoppWas({ bereich, motor: schalterAn(NETZ_MOTOR_SCHALTER), netzHaelt: zwillingNeuAn(), haelt: zwillingNeuAn() });
const FRAGE = {
  stopp: { titel: "Bereich stoppen", frage: "stoppen?", ja: "Ja, stoppen", schon: "ist schon gestoppt", was: (bereich) => wasVon(bereich) },
  start: { titel: "Bereich wieder starten", frage: "wieder starten?", ja: "Ja, wieder starten", schon: "läuft schon", was: () => "Der Bereich läuft wieder genau so, wie er vor dem Stopp eingestellt war." },
};

export function StoppBlatt({ wahl, porten, onEnde, onZu }) {
  const F = FRAGE[wahl.tun], name = bereichName(wahl.bereich), ref = useRef(null), [roh, setRoh] = useState(null), [grund, setGrund] = useState(""), [laeuft, setLaeuft] = useState(false), [aus, setAus] = useState(null), [nr, setNr] = useState(0);
  useEffect(() => { const d = ref.current; if (d && !d.open) { if (d.showModal) d.showModal(); else d.setAttribute("open", ""); } return () => { if (d && d.open && d.close) d.close(); }; }, []);
  useEffect(() => { let lebt = true; lesen(porten).then((r) => { if (lebt) setRoh(r); }); return () => { lebt = false; }; }, [porten, nr]);
  const s = roh && stoppAus(roh), ist = !!s && s.gestoppt.has(wahl.bereich), offen = !!s && s.gelesen && s.darf && !aus && ist !== (wahl.tun === "stopp");
  const zu = () => { if (!laeuft) onZu(); };   // pendant l'écriture : le résultat serait perdu
  const ja = async () => { if (laeuft) return; setLaeuft(true); const r = await stoppTun(porten, wahl, grund); setLaeuft(false); setAus(r); onEnde(r); };
  return createPortal(
    <dialog ref={ref} className="pfs-dialog" aria-label={F.titel} data-pfs={wahl.tun} onCancel={(e) => { e.preventDefault(); zu(); }}>
      <style>{CSS}</style>
      <div className="psd-wurzel" data-nacht="">
        <Blatt titel={F.titel} unter="Aus dem Digitalen Zwilling" onZu={zu} fuss={<Gesten>{offen ? <><Knopf art="haupt" data-pfs-ja="" gesperrt={laeuft ? "Wird umgestellt" : ""} onClick={ja}>{F.ja}</Knopf><Knopf gesperrt={laeuft ? "Wird umgestellt" : ""} onClick={zu}>Abbrechen</Knopf></> : <Knopf onClick={zu}>Schließen</Knopf>}</Gesten>}>
          {!roh ? <Laden>Der Stand wird gelesen …</Laden>
            : aus ? (aus.stand === "ganz" ? <p role="status">{aus.satz}</p> : <Fehler titel={aus.satz} />)
              : !s.gelesen ? <Fehler titel={`Der Stand ist nicht gelesen. ${LESEN_WARUM[roh.code] || ""}`.trim()}><Gesten><Knopf onClick={() => { setRoh(null); setNr((n) => n + 1); }}>Neu lesen</Knopf></Gesten></Fehler>
                : !s.darf ? <p role="status">Stoppen und wieder starten darf nur die Geschäftsführung.</p>
                  : !offen ? <p role="status">{`${name} ${F.schon}${ist && seitText(s.seit[wahl.bereich]) ? `, ${seitText(s.seit[wahl.bereich])}` : ""}.`}</p>
                    : <><p><strong>{`${name}: ${F.frage}`}</strong></p><p>{F.was(wahl.bereich)}</p>
                      <label className="pfs-grund">Grund (freiwillig)<input type="text" maxLength={260} value={grund} disabled={laeuft} autoComplete="off" onChange={(e) => setGrund(e.target.value)} /></label>
                      {laeuft ? <p role="status">Wird umgestellt …</p> : null}</>}
        </Blatt>
      </div>
    </dialog>, document.body);
}

/** « Wieder selbst machen lassen » : une seule action, suspendue par le serveur (weiter.js). */
export function WeiterBlatt({ wahl, porten, onEnde, onZu }) {
  const ref = useRef(null), [s, setS] = useState(null), [laeuft, setLaeuft] = useState(false), [aus, setAus] = useState(null), [nr, setNr] = useState(0), T = "Wieder selbst machen lassen";
  useEffect(() => { const d = ref.current; if (d && !d.open) { if (d.showModal) d.showModal(); else d.setAttribute("open", ""); } return () => { if (d && d.open && d.close) d.close(); }; }, []);
  useEffect(() => { let lebt = true; weiterLesen(porten, wahl.aktion).then((r) => { if (lebt) setS(r); }); return () => { lebt = false; }; }, [porten, wahl, nr]);
  const x = s && s.x, offen = !!x && s.darf && !aus, zu = () => { if (!laeuft) onZu(); };   // pendant l'écriture : le résultat serait perdu
  const ja = async () => { if (laeuft) return; setLaeuft(true); const r = await weiterTun(porten, x); setLaeuft(false); setAus(r); onEnde(r); };
  return createPortal(
    <dialog ref={ref} className="pfs-dialog" aria-label={T} data-pfs="weiter" onCancel={(e) => { e.preventDefault(); zu(); }}>
      <style>{CSS}</style>
      <div className="psd-wurzel" data-nacht="">
        <Blatt titel={T} unter="Aus dem Digitalen Zwilling" onZu={zu} fuss={<Gesten>{offen ? <><Knopf art="haupt" data-pfs-ja="" gesperrt={laeuft ? "Wird umgestellt" : ""} onClick={ja}>Ja, wieder selbst</Knopf><Knopf gesperrt={laeuft ? "Wird umgestellt" : ""} onClick={zu}>Abbrechen</Knopf></> : <Knopf onClick={zu}>Schließen</Knopf>}</Gesten>}>
          {!s ? <Laden>Der Stand wird gelesen …</Laden>
            : aus ? (aus.stand === "ganz" ? <p role="status">{aus.satz}</p> : <Fehler titel={aus.satz} />)
              : !s.gelesen ? <Fehler titel="Der Stand ist nicht gelesen."><Gesten><Knopf onClick={() => { setS(null); setNr((n) => n + 1); }}>Neu lesen</Knopf></Gesten></Fehler>
                : !x ? <p role="status">{`${s.titel}: ist nicht mehr ausgesetzt.`}</p>
                  : !s.darf ? <p role="status">Das kann nur die Geschäftsführung.</p>
                    : <><p><strong>{x.titel}</strong></p><p>Zweimal hintereinander nicht gelungen. Darum schlägt der Zwilling es nur noch vor. Ist der Fehler geklärt?</p>
                      <p>{x.nach == null ? `Danach gilt wieder dieselbe Stufe wie im Bereich${x.vorher == null ? "" : `. Vorher war das Stufe ${x.vorher}`}.` : `Danach gilt wieder Stufe ${x.nach}.`} Zwei neue Fehler hintereinander setzen es wieder aus.</p>
                      {laeuft ? <p role="status">Wird umgestellt …</p> : null}</>}
        </Blatt>
      </div>
    </dialog>, document.body);
}

/** Écoute la page ; une seule feuille à la fois. */
export default function StoppEmpfang({ porten = null, weiter = null }) {
  const [P] = useState(() => porten || pultPorten()), [W] = useState(() => weiter || weiterPorten(() => (verlaufAkteur() || {}).drole)), [auf, setAuf] = useState(null), offen = useRef(null);
  const sag = useCallback((an, m) => { try { if (an) an.postMessage(m, window.location.origin); } catch { /* la page est partie : l'app garde son propre résultat */ } }, []);
  useEffect(() => {
    const hoeren = (e) => {
      const d = e.data; if (!d || d.kanal !== KANAL || !["stopp", "stopp-lesen", "weiter"].includes(d.art) || !vonDerSeite(e)) return;
      const ruf = typeof d.ruf === "string" ? d.ruf : "", an = e.source;
      if (d.art === "stopp-lesen") { lesen(P).then((r) => sag(an, standNachricht(r, ruf, Date.now(), wasVon))); return; }
      const r = d.art === "weiter" ? weiterWahl(d) : stoppWahl(d);
      if (offen.current) return sag(an, antwort(ruf, "abgelehnt", "In der App ist schon eine solche Frage offen. Bitte zuerst dort abschließen."));
      if (!r.ok) return sag(an, antwort(ruf, "abgelehnt", r.grund));
      const x = { wahl: r.wahl, an, fertig: false, weiter: d.art === "weiter" }; offen.current = x; setAuf(x); sag(an, antwort(r.wahl.ruf, "offen", "Die Frage ist in der App offen. Noch ist nichts geändert."));
    };
    window.addEventListener("message", hoeren);
    try { window.sessionStorage.setItem(AN_MARKE, "1"); } catch { /* sans mémoire : la page garde son bouton caché */ }
    return () => { window.removeEventListener("message", hoeren); try { window.sessionStorage.removeItem(AN_MARKE); } catch { /* rien */ } };
  }, [P, sag]);
  const onEnde = (r) => { const x = offen.current; if (!x) return; x.fertig = true; sag(x.an, antwort(x.wahl.ruf, r.stand, r.satz)); if (!x.weiter) sag(x.an, standNachricht(r.roh, x.wahl.ruf, Date.now(), wasVon)); };
  const zu = () => { const x = offen.current; offen.current = null; setAuf(null); if (x && !x.fertig) sag(x.an, antwort(x.wahl.ruf, "zu", "Geschlossen. Nichts wurde geändert.")); };
  return auf && auf.weiter ? <WeiterBlatt wahl={auf.wahl} porten={W} onEnde={onEnde} onZu={zu} /> : auf ? <StoppBlatt wahl={auf.wahl} porten={P} onEnde={onEnde} onZu={zu} /> : null;
}
