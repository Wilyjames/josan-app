// ============================================================
//  PLANSPIEL-FASSUNG · REGELN — L'OREILLE DE L'APP pour les réglages (clé planspiel:fassung_einstellen_1223). La page envoie la clé, la
//  valeur et la raison ; ici l'app relit, montre avant → après et l'effet, et n'écrit qu'au « Übernehmen » d'une personne.
//  Les lignes, la barre, « Rückgängig » : les pièces d'« Einstellen » (einfach1222), donc les fonctions et les droits d'aujourd'hui.
// ============================================================
import { harmlos } from "../host/harmlos.js";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Blatt, Teil, Knopf, Gesten, Laden, Fehler } from "../../planspiel1215/host/plan1222/design/Bauteile.jsx";
import { PLAN_DESIGN_CSS } from "../../planspiel1215/host/plan1222/design/stil.js";
import { ALTBAU_CSS } from "../../planspiel1215/host/plan1222/design/altbau.css.js";
import { E22_CSS } from "../../planspiel1215/host/einstellen/einfach1222/stil.js";
import { ReglerZeile, Leiste } from "../../planspiel1215/host/einstellen/einfach1222/Regler.jsx";
import { useLage } from "../../planspiel1215/host/einstellen/einfach1222/useLage.js";
import { KANAL, vonDerSeite, antwort } from "../geste/vertrag.js";
import { werteLesen, ablageNehmen, AN_MARKE } from "./vertrag.js";
import { vorbereiten } from "./vorbereiten.js";
import { EINGESTELLT } from "../host/horchen.js";
import { darfPlanspiel, markeFolgen, NUR_ANSEHEN } from "../rechte/planspielRechte.js";
import { useRecht } from "../rechte/useRecht.js";

const CSS = `${PLAN_DESIGN_CSS.slice(0, PLAN_DESIGN_CSS.length - ALTBAU_CSS.length)}${E22_CSS}
.pfe-dialog{border:0;padding:0;margin:auto;background:transparent;color:inherit;width:min(42rem,calc(100vw - 1.5rem));max-width:none;max-height:calc(100dvh - 1.5rem);overflow:visible}
.pfe-dialog[open]{display:flex}
.pfe-dialog::backdrop{background:rgb(4 12 20 / .72)}
.pfe-dialog>.psd-wurzel{display:flex;flex:1 1 auto;min-width:0;max-height:inherit;background:transparent}
.pfe-dialog .psd-blatt{flex:1 1 auto}
.pfe-dialog .psd-blatt-fuss .e22-leiste{position:static;width:100%;margin:0;padding:0;border:0;background:none}
.pfe-dialog .psd-blatt-fuss button{overflow-wrap:normal;word-break:normal;white-space:nowrap;min-width:max-content}
.pfe-nicht{list-style:none;margin:0;padding:0;display:grid;gap:var(--psd-a3)}
`;
const zahl = (n) => (n === 1 ? "1 Einstellung" : `${n} Einstellungen`);

function Zeilen({ da }) {
  const Z = useLage(da.lage), offen = da.zeilen.filter((z) => Object.prototype.hasOwnProperty.call(Z.entwurf, z.id) && da.lage.nach(z.id));
  return offen.length ? <Teil titel={`${zahl(offen.length)} ändern`}><ul className="e22-reglerliste">{offen.map((z) => (
    <ReglerZeile key={z.id} lage={da.lage} regler={da.lage.nach(z.id)} />))}</ul>
    {offen.filter((z) => z.hinweis).map((z) => <p key={z.id} className="e22-neben" data-pfe-hinweis="">{da.lage.nach(z.id).name}: {z.hinweis}</p>)}</Teil> : null;
}
function Fuss({ da, onZu }) {
  const Z = useLage(da.lage);
  return <><div className="e22"><Leiste lage={da.lage} /></div><Gesten><Knopf art="still" gesperrt={Z.laeuft ? "Wird gespeichert" : ""} onClick={onZu}>Schließen</Knopf></Gesten></>;
}
/** Ce que la page doit apprendre, seulement quand l'état du geste change. */
function useMelden(da, onStand) {
  const Z = useLage(da ? da.lage : LEER), davor = useRef({ letzte: null, meldung: null });
  useEffect(() => {
    if (!da) return; const v = davor.current; davor.current = Z;
    if (Z.letzte && Z.letzte !== v.letzte && !Z.meldung) { const rest = Object.keys(Z.entwurf).length + da.nicht.length; onStand(rest ? "teilweise" : "ganz", `${zahl(Z.letzte.length)} in der App übernommen.${rest ? ` ${zahl(rest)} nicht.` : ""}`); }
    else if (Z.meldung && Z.meldung !== v.meldung && v.laeuft) onStand(Z.meldung.ok ? "zurueck" : "teilweise", Z.meldung.text);
    else if (v.laeuft && !Z.laeuft && !Z.letzte && Object.keys(Z.fehler).length) onStand("nichts", "Nichts wurde gespeichert.");
  }, [Z, da, onStand]);
}
const STILL = {}, LEER = { abonnieren: () => () => {}, stand: () => STILL };

export function EinstellenBlatt({ wahl, onStand, onZu, onWeg = null, laden = vorbereiten }) {
  const [da, setDa] = useState(null), [nr, setNr] = useState(0), ref = useRef(null);
  useEffect(() => { const d = ref.current; if (d && !d.open) { if (d.showModal) d.showModal(); else d.setAttribute("open", ""); } return () => { if (d && d.open && d.close) d.close(); }; }, []);
  useEffect(() => { let lebt = true; laden(wahl).then((r) => { if (lebt) setDa(r); }, (e) => { console.warn("[einstellen]", e); if (lebt) setDa({ nichtGelesen: "Die Einstellungen der App konnten nicht gelesen werden." }); }); return () => { lebt = false; }; }, [wahl, laden, nr]);
  useMelden(da && da.lage ? da : null, onStand);
  useRecht("einstellen", onWeg, () => !!(da && da.lage && (da.lage.stand().laeuft || da.lage.stand().letzte)));   // retiré entre-temps : la feuille se ferme ; le Ja relit le droit au serveur (vorbereiten.js)
  const zu = () => { if (!(da && da.lage && da.lage.stand().laeuft)) onZu(); };   // pendant l'enregistrement : le résultat et son « Rückgängig » seraient perdus
  return createPortal(
    <dialog ref={ref} className="pfe-dialog" aria-label="Einstellungen übernehmen" data-pfe="" onCancel={(e) => { e.preventDefault(); zu(); }}>
      <style>{CSS}</style>
      <div className="psd-wurzel" data-nacht="">
        <Blatt titel="Einstellungen übernehmen" unter="Aus dem Digitalen Zwilling" onZu={zu} fuss={da && da.lage && da.zeilen.length ? <Fuss da={da} onZu={zu} /> : da ? <Gesten><Knopf onClick={zu}>Schließen</Knopf></Gesten> : null}>
          {!da ? <Laden>Die Einstellungen der App werden gelesen …</Laden>
            : da.nichtGelesen ? <Fehler titel={da.nichtGelesen}><Gesten><Knopf onClick={() => { setDa(null); setNr((n) => n + 1); }}>Neu lesen</Knopf></Gesten></Fehler>
              : <div className="e22">
                {da.zeilen.length ? <Zeilen da={da} /> : <p role="status">Hier gibt es nichts zu übernehmen.</p>}
                {da.nicht.length ? <Teil titel={`${zahl(da.nicht.length)} ${da.nicht.length === 1 ? "bleibt" : "bleiben"}, wie ${da.nicht.length === 1 ? "sie ist" : "sie sind"}`}><ul className="pfe-nicht" data-pfe-nicht="">{da.nicht.map((x) => <li key={x.id}><b>{x.text}</b><p className="e22-neben">{x.grund}</p></li>)}</ul></Teil> : null}
              </div>}
        </Blatt>
      </div>
    </dialog>, document.body);
}

/** Écoute la page ; une seule feuille à la fois. */
export default function EinstellenEmpfang({ laden = vorbereiten }) {
  const [auf, setAuf] = useState(null), offen = useRef(null), stand = useRef("");
  const melden = useCallback((an, ruf, st, satz) => { stand.current = st; try { if (an) an.postMessage(harmlos(antwort(ruf, st, satz)), window.location.origin); } catch { /* la page est partie : l'app garde son propre résultat */ } }, []);
  const oeffnen = useCallback((r, an) => { const x = r.ok ? { wahl: r.wahl, an, ruf: r.wahl.ruf } : { nein: r.grund, an: null, ruf: "" }; offen.current = x; setAuf(x); if (r.ok) melden(an, x.ruf, "offen", "Die Einstellungen sind in der App offen. Noch ist nichts geändert."); }, [melden]);
  useEffect(() => {
    const hoeren = (e) => {
      if (!e.data || e.data.kanal !== KANAL || e.data.art !== "einstellen" || !vonDerSeite(e)) return;
      const r = werteLesen(e.data), ab = (satz) => e.source.postMessage(harmlos(antwort(typeof e.data.ruf === "string" ? e.data.ruf : "", "abgelehnt", satz)), window.location.origin);
      if (!darfPlanspiel("einstellen")) return void ab(NUR_ANSEHEN);
      if (offen.current) ab("In der App sind schon Einstellungen offen. Bitte zuerst dort abschließen."); else if (!r.ok) ab(r.grund); else oeffnen(r, e.source);
    };
    window.addEventListener("message", hoeren);
    let sp; try { sp = window.sessionStorage; } catch { sp = null; }
    const marke = markeFolgen(AN_MARKE, "einstellen");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- une boîte du navigateur, lue une fois au montage
    const r = sp && ablageNehmen(sp); if (r) oeffnen(darfPlanspiel("einstellen") ? r : { ok: false, grund: NUR_ANSEHEN }, null);
    return () => { marke(); window.removeEventListener("message", hoeren); };
  }, [oeffnen]);
  const onStand = useCallback((st, satz) => { if (st === "ganz" || st === "teilweise" || st === "zurueck") window.dispatchEvent(new CustomEvent(EINGESTELLT)); const x = offen.current; if (x) melden(x.an, x.ruf, st, satz); }, [melden]);
  const zu = () => { const x = offen.current; offen.current = null; setAuf(null); if (x && x.wahl && stand.current === "offen") melden(x.an, x.ruf, "zu", "Die Einstellungen sind geschlossen. Nichts wurde geändert."); };
  const weg = (satz) => { const x = offen.current; if (!x || x.nein) return; melden(x.an, x.ruf, "abgelehnt", satz); offen.current = { nein: satz }; setAuf({ nein: satz }); };
  if (!auf) return null;
  return auf.nein ? <NurSatz satz={auf.nein} onZu={zu} /> : <EinstellenBlatt wahl={auf.wahl} laden={laden} onZu={zu} onWeg={weg} onStand={onStand} />;
}
function NurSatz({ satz, onZu }) {
  const ref = useRef(null);
  useEffect(() => { const d = ref.current; if (d && !d.open) { if (d.showModal) d.showModal(); else d.setAttribute("open", ""); } }, []);
  return createPortal(<dialog ref={ref} className="pfe-dialog" aria-label="Einstellungen übernehmen" onCancel={(e) => { e.preventDefault(); onZu(); }}><style>{CSS}</style><div className="psd-wurzel" data-nacht=""><Blatt titel="Einstellungen übernehmen" fuss={<Gesten><Knopf onClick={onZu}>Schließen</Knopf></Gesten>}><p>{satz}</p></Blatt></div></dialog>, document.body);
}
