// ============================================================
//  PLANSPIEL-FASSUNG · ANTWORT — L'OREILLE DE L'APP pour les réponses aux propositions du Zwilling (clé planspiel:fassung_antwort_1223).
//  La ville demande les questions ouvertes, ou nomme une question et une réponse ; l'app relit les ordres, montre chaque ligne avec son nom,
//  dit ce qui va se passer, et ne fait rien sans le « Ja » d'une personne. Mêmes fonctions, mêmes droits, même trace que « Aufträge des Zwillings ».
// ============================================================
import { harmlos } from "../host/harmlos.js";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Blatt, Knopf, Gesten, Laden, Fehler } from "../../planspiel1215/host/plan1222/design/Bauteile.jsx";
import { PLAN_DESIGN_CSS } from "../../planspiel1215/host/plan1222/design/stil.js";
import { ALTBAU_CSS } from "../../planspiel1215/host/plan1222/design/altbau.css.js";
import { AUFTRAG_PORTEN, jaSagen, neinSagen, rueckgaengigMachen, vorschlagAnnehmen } from "../../../lib/vernetzung/ausfuehren.js";
import { zusatzGeste } from "../../../lib/vernetzung/pflege1223.js";
import { ausfuehrerAn } from "../../../lib/vernetzung/leser.js";
import { gesteVon } from "../../../lib/vernetzung/gesten.js";
import { wirkungLaden } from "../../../lib/vernetzung/lauf.js";
import { sGet } from "../../../lib/storage.js";
import { innenStammdatenLesen } from "../../planspiel1215/host/innen.js";
import { uhrzeitBerlin } from "../../zwillingRegler/vernetzung/auftragText.js";
import { KANAL, vonDerSeite, antwort } from "../geste/vertrag.js";
import { AN_MARKE, WARUM, antwortWahl, entscheidetSatz, meine, standNachricht } from "./vertrag.js";
import { lesen, antwortTun, zurueck } from "./tun.js";
import { worteNeu } from "./worte.js";
import { darfPlanspiel, markeFolgen, rechtJetzt, aufAenderung, NUR_ANSEHEN, ENTZOGEN } from "../rechte/planspielRechte.js";
import { useRecht } from "../rechte/useRecht.js";

const PORTEN = {
  recht: () => rechtJetzt("simulieren"),   // relu au serveur juste avant d'écrire
  an: ausfuehrerAn, auftraege: AUFTRAG_PORTEN, gestenLaden: wirkungLaden, gesteVon, zusatz: zusatzGeste, jaSagen, vorschlagAnnehmen, neinSagen, rueckgaengigMachen,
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

/** Le cadre des deux feuilles : la question, ou une seule phrase. */
function Rahmen({ titel, art, onZu, children }) {
  const ref = useRef(null);
  useEffect(() => { const d = ref.current; if (d && !d.open) { if (d.showModal) d.showModal(); else d.setAttribute("open", ""); } return () => { if (d && d.open && d.close) d.close(); }; }, []);
  return createPortal(
    <dialog ref={ref} className="pfa-dialog" aria-label={titel} data-pfa={art} onCancel={(e) => { e.preventDefault(); onZu(); }}>
      <style>{CSS}</style>
      <div className="psd-wurzel" data-nacht="">{children}</div>
    </dialog>, document.body);
}
const NurSatz = ({ satz, onZu }) => <Rahmen titel="Antwort aus dem Digitalen Zwilling" art="satz" onZu={onZu}><Blatt titel="Antwort aus dem Digitalen Zwilling" fuss={<Gesten><Knopf onClick={onZu}>Schließen</Knopf></Gesten>}><p role="status">{satz}</p></Blatt></Rahmen>;

export function AntwortBlatt({ wahl, porten, onEnde, onZu, onWeg = null }) {
  const [r, setR] = useState(null), [worte, setWorte] = useState(null), [an, setAn] = useState(null), [grund, setGrund] = useState(""), [laeuft, setLaeuft] = useState(null), [aus, setAus] = useState(null), [hinweis, setHinweis] = useState(""), [nr, setNr] = useState(0);
  useEffect(() => { let lebt = true; Promise.all([lesen(porten), porten.worte().catch(() => worteNeu())]).then(([x, w]) => { if (!lebt) return; setWorte(() => w); setR(x); }); return () => { lebt = false; }; }, [porten, nr]);
  const roh = r && r.gelesen ? r.gruppen.find((x) => x.id === wahl.gruppe) || null : null, g = useMemo(() => (roh ? { ...roh, auftraege: meine(roh) } : null), [roh]), fremd = entscheidetSatz(roh), darf = !!g && g.darf.includes(wahl.tun), einzeln = !!(g && wahl.tun === "ja" && g.g && g.g.vorJa);
  // tout coché d'avance seulement si cela se défait ou n'écrit rien ; sinon la personne coche elle-même
  const vor = useMemo(() => (!g ? new Set() : new Set(g.auftraege.length === 1 || (!einzeln && (wahl.tun !== "ja" || (g.g && g.g.rueckgaengig))) ? g.auftraege.map((a) => a.id) : [])), [g, einzeln, wahl.tun]);
  const gew = an || vor, l = g ? g.auftraege.filter((a) => gew.has(a.id)) : [], offen = darf && !aus;
  const zu = () => { if (laeuft === null) onZu(); };   // pendant l'écriture : le résultat serait perdu
  const um = (id) => setAn(einzeln ? new Set([id]) : new Set(gew.has(id) ? [...gew].filter((x) => x !== id) : [...gew, id]));
  useRecht("simulieren", onWeg, () => laeuft !== null || !!aus);
  const los = async () => { if (laeuft !== null || !l.length) return; setLaeuft(0); const nein = porten.recht ? await porten.recht() : ""; if (nein) { setLaeuft(null); if (nein === ENTZOGEN && onWeg) onWeg(nein); else setHinweis(nein); return; } setHinweis(""); const x = await antwortTun(porten, l, wahl.tun, { grund, weiter: setLaeuft }); setLaeuft(null); setAus({ ...x, rueck: wahl.tun === "ja" && !!(g.g && g.g.rueckgaengig) && x.fertig.length > 0 }); onEnde(x); };
  const rueck = async () => { if (laeuft !== null) return; setLaeuft(0); const nein = porten.recht ? await porten.recht() : ""; if (nein) { setLaeuft(null); setAus({ ...aus, stand: "nichts", satz: nein }); return; } const x = await zurueck(porten, aus.fertig); setLaeuft(null); setAus({ ...x, fertig: [], rueck: false }); onEnde(x); };
  const sperre = laeuft !== null ? "Wird gespeichert" : l.length ? "" : "Wähle zuerst eine Zeile aus";
  return (
    <Rahmen titel={TITEL[wahl.tun]} art={wahl.tun} onZu={zu}>
        <Blatt titel={TITEL[wahl.tun]} unter="Aus dem Digitalen Zwilling" onZu={zu} fuss={<Gesten>{offen ? <><Knopf art="haupt" data-pfa-ja="" gesperrt={sperre} onClick={los}>{knopfText(wahl.tun, l.length)}</Knopf><Knopf gesperrt={laeuft !== null ? "Wird gespeichert" : ""} onClick={zu}>Abbrechen</Knopf></> : <>{aus && aus.rueck ? <Knopf data-pfa-rueck="" gesperrt={laeuft !== null ? "Wird zurückgenommen" : ""} onClick={rueck}>Rückgängig</Knopf> : null}<Knopf onClick={zu}>Schließen</Knopf></>}</Gesten>}>
          {!r ? <Laden>Die Vorschläge werden gelesen …</Laden>
            : aus ? (aus.stand === "ganz" || aus.stand === "zurueck" ? <p role="status">{aus.satz}</p> : <Fehler titel={aus.satz} />)
              : !r.gelesen ? <Fehler titel={`Die Vorschläge sind nicht gelesen. ${WARUM[r.code] || ""}`.trim()}><Gesten><Knopf onClick={() => { setR(null); setNr((x) => x + 1); }}>Neu lesen</Knopf></Gesten></Fehler>
                : !g ? <p role="status">Diese Frage ist nicht mehr offen. Jemand hat sie schon beantwortet.</p>
                  : !darf ? <p role="status">{fremd || "Die App kann diesen Schritt nicht selbst ausführen."}</p>
                    : <><p><strong>{g.thema}</strong></p><p>{WAS[wahl.tun](g.g)}</p>
                      {g.mindestens ? <p>Der Server liefert nicht alle auf einmal. Danach siehst du die nächsten.</p> : null}
                      {einzeln ? <p>Diese Freigabe geht nur einzeln.</p> : g.auftraege.length > 1 ? <Gesten><Knopf gesperrt={laeuft !== null ? "Wird gespeichert" : ""} onClick={() => setAn(l.length === g.auftraege.length ? new Set() : new Set(g.auftraege.map((a) => a.id)))}>{l.length === g.auftraege.length ? "Keine auswählen" : `Alle ${g.auftraege.length} auswählen`}</Knopf></Gesten> : null}
                      {wahl.tun === "ja" ? null : <label className="pfa-grund">Grund (freiwillig)<input type="text" maxLength={260} value={grund} disabled={laeuft !== null} autoComplete="off" onChange={(e) => setGrund(e.target.value)} /></label>}
                      <ul className="pfa-liste" aria-label="Betroffen">{g.auftraege.map((a) => <li key={a.id}><label><input type={einzeln ? "radio" : "checkbox"} name="pfa" checked={gew.has(a.id)} disabled={laeuft !== null} onChange={() => um(a.id)} /><span>{worte(a)}<small>{a.einspruch_bis && g.status === "einspruch_frist" ? `läuft von allein am ${uhrzeitBerlin(a.einspruch_bis)} Uhr` : `vorgeschlagen am ${uhrzeitBerlin(a.erstellt_am)} Uhr`}</small></span></label></li>)}</ul>
                      {hinweis ? <p role="alert">{hinweis}</p> : null}
                      {laeuft !== null ? <p role="status">{`${laeuft} von ${l.length} gespeichert …`}</p> : null}</>}
        </Blatt>
    </Rahmen>);
}

/** Écoute la page ; une seule feuille à la fois. */
export default function AntwortEmpfang({ porten = PORTEN }) {
  const [auf, setAuf] = useState(null), offen = useRef(null), frage = useRef(null);
  const sag = useCallback((an, m) => { try { if (an) an.postMessage(harmlos(m), window.location.origin); } catch { /* la page est partie : l'app garde son propre résultat */ } }, []);
  useEffect(() => {
    const hoeren = (e) => {
      const d = e.data; if (!d || d.kanal !== KANAL || !["antwort", "antwort-lesen"].includes(d.art) || !vonDerSeite(e)) return;
      const ruf = typeof d.ruf === "string" ? d.ruf : "", an = e.source;
      if (d.art === "antwort-lesen") { frage.current = { an, ruf }; lesen(porten).then((r) => sag(an, standNachricht(r, ruf, Date.now(), darfPlanspiel("simulieren")))); return; }
      if (!darfPlanspiel("simulieren")) return sag(an, antwort(ruf, "abgelehnt", NUR_ANSEHEN));
      const r = antwortWahl(d);
      if (offen.current) return sag(an, antwort(ruf, "abgelehnt", "In der App ist schon eine Frage offen. Bitte zuerst dort abschließen."));
      if (!r.ok) return sag(an, antwort(ruf, "abgelehnt", r.grund));
      const x = { wahl: r.wahl, an, fertig: false }; offen.current = x; setAuf(x); sag(an, antwort(r.wahl.ruf, "offen", "Die Frage ist in der App offen. Noch ist nichts geändert."));
    };
    window.addEventListener("message", hoeren);
    const marke = markeFolgen(AN_MARKE, "lesen");   // les questions se lisent aussi sans le droit d'y répondre
    return () => { marke(); window.removeEventListener("message", hoeren); try { window.sessionStorage.removeItem(AN_MARKE); window.sessionStorage.removeItem("josan-planspiel-antwort-stand"); } catch { /* rien */ } };
  }, [porten, sag]);
  // un droit donné ou retiré : la page reçoit ses questions de nouveau, avec ou sans boutons, sans recharger
  useEffect(() => aufAenderung(() => { const f = frage.current; if (f) lesen(porten).then((r) => sag(f.an, standNachricht(r, f.ruf, Date.now(), darfPlanspiel("simulieren")))); }), [porten, sag]);
  const onEnde = (r) => { const x = offen.current; if (!x) return; x.fertig = true; sag(x.an, antwort(x.wahl.ruf, r.stand, r.satz)); lesen(porten).then((s) => sag(x.an, standNachricht(s, x.wahl.ruf, Date.now(), darfPlanspiel("simulieren")))); };
  const zu = () => { const x = offen.current; offen.current = null; setAuf(null); if (x && !x.fertig) sag(x.an, antwort(x.wahl.ruf, "zu", "Geschlossen. Nichts wurde geändert.")); };
  const weg = (satz) => { const x = offen.current; if (!x || x.nein) return; sag(x.an, antwort(x.wahl.ruf, "abgelehnt", satz)); offen.current = { nein: satz, fertig: true }; setAuf({ nein: satz }); };
  if (auf && auf.nein) return <NurSatz satz={auf.nein} onZu={zu} />;
  return auf ? <AntwortBlatt key={auf.wahl.ruf} wahl={auf.wahl} porten={porten} onEnde={onEnde} onZu={zu} onWeg={weg} /> : null;
}
