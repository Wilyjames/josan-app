// ============================================================
//  PLANSPIEL-FASSUNG · ANTWORT — L'OREILLE DE L'APP pour les réponses aux propositions du Zwilling (clé planspiel:fassung_antwort_1223).
//  La ville demande les questions ouvertes, ou nomme une question et une réponse ; l'app relit les ordres, montre chaque ligne avec son nom,
//  dit ce qui va se passer, et ne fait rien sans le « Ja » d'une personne. Mêmes fonctions, mêmes droits, même trace que « Aufträge des Zwillings ».
// ============================================================
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Blatt, Knopf, Gesten, Laden, Fehler } from "../../planspiel1215/host/plan1222/design/Bauteile.jsx";
import { PLAN_DESIGN_CSS } from "../../planspiel1215/host/plan1222/design/stil.js";
import { ALTBAU_CSS } from "../../planspiel1215/host/plan1222/design/altbau.css.js";
import { AUFTRAG_PORTEN, jaSagen, neinSagen, rueckgaengigMachen } from "../../../lib/vernetzung/ausfuehren.js";
import { ausfuehrerAn } from "../../../lib/vernetzung/leser.js";
import { gesteVon } from "../../../lib/vernetzung/gesten.js";
import { wirkungLaden } from "../../../lib/vernetzung/lauf.js";
import { sGet } from "../../../lib/storage.js";
import { innenStammdatenLesen } from "../../planspiel1215/host/innen.js";
import { uhrzeitBerlin } from "../../zwillingRegler/vernetzung/auftragText.js";
import { KANAL, vonDerSeite, antwort } from "../geste/vertrag.js";
import { AN_MARKE, WARUM, antwortWahl, entscheidetSatz, meine, moeglich, standNachricht } from "./vertrag.js";
import { lesen, antwortTun, zurueck } from "./tun.js";
import { worteNeu } from "./worte.js";

const PORTEN = {
  an: ausfuehrerAn, auftraege: AUFTRAG_PORTEN, gestenLaden: wirkungLaden, gesteVon, jaSagen, neinSagen, rueckgaengigMachen,
  zustaendig: () => import("../../zwillingNeu/mein/zustaendig.gen.json").then((m) => m.default),
  worte: async () => { const [st, verwaltung] = await Promise.all([innenStammdatenLesen().catch(() => ({})), sGet("state:verwaltung", null).catch(() => null)]); return worteNeu({ mitarbeiter: st.mitarbeiter, verwaltung }); },
};
const CSS = `${PLAN_DESIGN_CSS.slice(0, PLAN_DESIGN_CSS.length - ALTBAU_CSS.length)}
.pfa-dialog{border:0;padding:0;margin:auto;background:transparent;color:inherit;width:min(38rem,calc(100vw - 1.5rem));max-width:none;max-height:calc(100dvh - 1.5rem);overflow:visible}
.pfa-dialog[open]{display:flex}
.pfa-dialog::backdrop{background:rgb(4 12 20 / .72)}
.pfa-dialog>.psd-wurzel{display:flex;flex:1 1 auto;min-width:0;max-height:inherit;background:transparent}
.pfa-dialog .psd-blatt{flex:1 1 auto;min-width:0}
.pfa-liste{list-style:none;margin:.75rem 0 0;padding:0;display:grid;gap:.375rem}
.pfa-liste label{display:grid;grid-template-columns:1.5rem minmax(0,1fr);gap:.625rem;align-items:center;min-height:2.75rem;padding:.375rem .75rem;border:1px solid rgb(143 169 189 / .35);border-radius:.625rem;cursor:pointer}
.pfa-liste label:has(input:checked){border-color:#61ebc5}
.pfa-liste label:focus-within{outline:.125rem solid #83baff;outline-offset:.125rem}
.pfa-liste input{width:1.25rem;height:1.25rem;margin:0;accent-color:#61ebc5}
.pfa-liste span{overflow-wrap:anywhere}
.pfa-liste small{display:block;opacity:.75}
.pfa-grund{display:grid;gap:.375rem;margin-top:1rem}
.pfa-grund input{min-height:2.75rem;font:inherit;color:inherit;background:transparent;border:1px solid currentColor;border-radius:.625rem;padding:.5rem .75rem;width:100%;box-sizing:border-box}
`;
const TITEL = { ja: "Ja sagen", nein: "Nein sagen", einspruch: "Einspruch einlegen" };
const WAS = {
  ja: (g) => `Die App führt das nach deinem Ja für jede ausgewählte Zeile aus. ${g && g.rueckgaengig ? "Du kannst es danach zurücknehmen." : "Hier lässt es sich nicht zurücknehmen."}`,
  nein: () => "Es wird nichts ausgeführt. Der Zwilling schlägt es für diese Zeilen nicht noch einmal vor.",
  einspruch: () => "Ohne Einspruch erledigt es der Zwilling nach der Frist von allein. Mit deinem Einspruch führt er es nicht aus.",
};
const knopfText = (tun, n) => (tun === "ja" ? `Ja, ${n} ausführen` : tun === "nein" ? `Nein, ${n} ablehnen` : `Einspruch für ${n}`);

export function AntwortBlatt({ wahl, porten, onEnde, onZu }) {
  const ref = useRef(null), [r, setR] = useState(null), [worte, setWorte] = useState(null), [an, setAn] = useState(null), [grund, setGrund] = useState(""), [laeuft, setLaeuft] = useState(null), [aus, setAus] = useState(null), [nr, setNr] = useState(0);
  useEffect(() => { const d = ref.current; if (d && !d.open) { if (d.showModal) d.showModal(); else d.setAttribute("open", ""); } return () => { if (d && d.open && d.close) d.close(); }; }, []);
  useEffect(() => { let lebt = true; Promise.all([lesen(porten), porten.worte().catch(() => worteNeu())]).then(([x, w]) => { if (!lebt) return; setWorte(() => w); setR(x); }); return () => { lebt = false; }; }, [porten, nr]);
  const roh = r && r.gelesen ? r.gruppen.find((x) => x.id === wahl.gruppe) || null : null, g = useMemo(() => (roh ? { ...roh, auftraege: meine(roh) } : null), [roh]), fremd = entscheidetSatz(roh), darf = !!g && g.auftraege.length > 0 && moeglich(g.status, g.g || {}).includes(wahl.tun), einzeln = !!(g && wahl.tun === "ja" && g.g && g.g.vorJa);
  // tout coché d'avance seulement si cela se défait ou n'écrit rien ; sinon la personne coche elle-même
  const vor = useMemo(() => (!g ? new Set() : new Set(g.auftraege.length === 1 || (!einzeln && (wahl.tun !== "ja" || (g.g && g.g.rueckgaengig))) ? g.auftraege.map((a) => a.id) : [])), [g, einzeln, wahl.tun]);
  const gew = an || vor, l = g ? g.auftraege.filter((a) => gew.has(a.id)) : [], offen = darf && !aus;
  const zu = () => { if (laeuft === null) onZu(); };   // pendant l'écriture : le résultat serait perdu
  const um = (id) => setAn(einzeln ? new Set([id]) : new Set(gew.has(id) ? [...gew].filter((x) => x !== id) : [...gew, id]));
  const los = async () => { if (laeuft !== null || !l.length) return; setLaeuft(0); const x = await antwortTun(porten, l, wahl.tun, { grund, weiter: setLaeuft }); setLaeuft(null); setAus({ ...x, rueck: wahl.tun === "ja" && !!(g.g && g.g.rueckgaengig) && x.fertig.length > 0 }); onEnde(x); };
  const rueck = async () => { if (laeuft !== null) return; setLaeuft(0); const x = await zurueck(porten, aus.fertig); setLaeuft(null); setAus({ ...x, fertig: [], rueck: false }); onEnde(x); };
  const sperre = laeuft !== null ? "Wird gespeichert" : l.length ? "" : "Wähle zuerst eine Zeile aus";
  return createPortal(
    <dialog ref={ref} className="pfa-dialog" aria-label={TITEL[wahl.tun]} data-pfa={wahl.tun} onCancel={(e) => { e.preventDefault(); zu(); }}>
      <style>{CSS}</style>
      <div className="psd-wurzel" data-nacht="">
        <Blatt titel={TITEL[wahl.tun]} unter="Aus dem Planspiel" onZu={zu} fuss={<Gesten>{offen ? <><Knopf art="haupt" data-pfa-ja="" gesperrt={sperre} onClick={los}>{knopfText(wahl.tun, l.length)}</Knopf><Knopf gesperrt={laeuft !== null ? "Wird gespeichert" : ""} onClick={zu}>Abbrechen</Knopf></> : <>{aus && aus.rueck ? <Knopf data-pfa-rueck="" gesperrt={laeuft !== null ? "Wird zurückgenommen" : ""} onClick={rueck}>Rückgängig</Knopf> : null}<Knopf onClick={zu}>Schließen</Knopf></>}</Gesten>}>
          {!r ? <Laden>Die Vorschläge werden gelesen …</Laden>
            : aus ? (aus.stand === "ganz" || aus.stand === "zurueck" ? <p role="status">{aus.satz}</p> : <Fehler titel={aus.satz} />)
              : !r.gelesen ? <Fehler titel={`Die Vorschläge sind nicht gelesen. ${WARUM[r.code] || ""}`.trim()}><Gesten><Knopf onClick={() => { setR(null); setNr((x) => x + 1); }}>Neu lesen</Knopf></Gesten></Fehler>
                : !g ? <p role="status">Diese Frage ist nicht mehr offen. Jemand hat sie schon beantwortet.</p>
                  : !darf ? <p role="status">{fremd || "Die App kann diesen Schritt nicht selbst ausführen."}</p>
                    : <><p><strong>{g.thema}</strong></p><p>{WAS[wahl.tun](g.g)}</p>
                      {g.mindestens ? <p>Der Server liefert höchstens 200 auf einmal. Danach siehst du die nächsten.</p> : null}
                      {einzeln ? <p>Diese Freigabe geht nur einzeln.</p> : g.auftraege.length > 1 ? <Gesten><Knopf gesperrt={laeuft !== null ? "Wird gespeichert" : ""} onClick={() => setAn(l.length === g.auftraege.length ? new Set() : new Set(g.auftraege.map((a) => a.id)))}>{l.length === g.auftraege.length ? "Keine auswählen" : `Alle ${g.auftraege.length} auswählen`}</Knopf></Gesten> : null}
                      {wahl.tun === "ja" ? null : <label className="pfa-grund">Grund (freiwillig)<input type="text" maxLength={260} value={grund} disabled={laeuft !== null} autoComplete="off" onChange={(e) => setGrund(e.target.value)} /></label>}
                      <ul className="pfa-liste" aria-label="Betroffen">{g.auftraege.map((a) => <li key={a.id}><label><input type={einzeln ? "radio" : "checkbox"} name="pfa" checked={gew.has(a.id)} disabled={laeuft !== null} onChange={() => um(a.id)} /><span>{worte(a)}<small>{a.einspruch_bis && g.status === "einspruch_frist" ? `läuft von allein am ${uhrzeitBerlin(a.einspruch_bis)} Uhr` : `vorgeschlagen am ${uhrzeitBerlin(a.erstellt_am)} Uhr`}</small></span></label></li>)}</ul>
                      {laeuft !== null ? <p role="status">{`${laeuft} von ${l.length} gespeichert …`}</p> : null}</>}
        </Blatt>
      </div>
    </dialog>, document.body);
}

/** Écoute la page ; une seule feuille à la fois. */
export default function AntwortEmpfang({ porten = PORTEN }) {
  const [auf, setAuf] = useState(null), offen = useRef(null);
  const sag = useCallback((an, m) => { try { if (an) an.postMessage(m, window.location.origin); } catch { /* la page est partie : l'app garde son propre résultat */ } }, []);
  useEffect(() => {
    const hoeren = (e) => {
      const d = e.data; if (!d || d.kanal !== KANAL || !["antwort", "antwort-lesen"].includes(d.art) || !vonDerSeite(e)) return;
      const ruf = typeof d.ruf === "string" ? d.ruf : "", an = e.source;
      if (d.art === "antwort-lesen") { lesen(porten).then((r) => sag(an, standNachricht(r, ruf, Date.now()))); return; }
      const r = antwortWahl(d);
      if (offen.current) return sag(an, antwort(ruf, "abgelehnt", "In der App ist schon eine Frage offen. Bitte zuerst dort abschließen."));
      if (!r.ok) return sag(an, antwort(ruf, "abgelehnt", r.grund));
      const x = { wahl: r.wahl, an, fertig: false }; offen.current = x; setAuf(x); sag(an, antwort(r.wahl.ruf, "offen", "Die Frage ist in der App offen. Noch ist nichts geändert."));
    };
    window.addEventListener("message", hoeren);
    try { window.sessionStorage.setItem(AN_MARKE, "1"); } catch { /* sans mémoire : la page garde son bouton caché */ }
    return () => { window.removeEventListener("message", hoeren); try { window.sessionStorage.removeItem(AN_MARKE); window.sessionStorage.removeItem("josan-planspiel-antwort-stand"); } catch { /* rien */ } };
  }, [porten, sag]);
  const onEnde = (r) => { const x = offen.current; if (!x) return; x.fertig = true; sag(x.an, antwort(x.wahl.ruf, r.stand, r.satz)); lesen(porten).then((s) => sag(x.an, standNachricht(s, x.wahl.ruf, Date.now()))); };
  const zu = () => { const x = offen.current; offen.current = null; setAuf(null); if (x && !x.fertig) sag(x.an, antwort(x.wahl.ruf, "zu", "Geschlossen. Nichts wurde geändert.")); };
  return auf ? <AntwortBlatt key={auf.wahl.ruf} wahl={auf.wahl} porten={porten} onEnde={onEnde} onZu={zu} /> : null;
}
