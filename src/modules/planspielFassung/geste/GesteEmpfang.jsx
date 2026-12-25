// ============================================================
//  PLANSPIEL-FASSUNG · GESTE — L'OREILLE DE L'APP (clé planspiel:fassung_geste_1223). La page dit « In der App übernehmen » : ici le message
//  est vérifié (vertrag.js), traduit en gestes (uebersetzen.js) et montré dans la vraie liste « Übernehmen » (plan1222/hand). Rien ne
//  part avant le Ja d'un humain. La page apprend ce qui s'est passé ; la ville le voit par le direct.
//  <dialog> : passe devant le cadre, même en plein écran, tient le focus, et la ville dessous ne bouge pas.
// ============================================================
import { harmlos } from "../host/harmlos.js";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Blatt, Teil, Knopf, Gesten, Zustand, Laden, Fehler } from "../../planspiel1215/host/plan1222/design/Bauteile.jsx";
import { PLAN_DESIGN_CSS } from "../../planspiel1215/host/plan1222/design/stil.js";
import { ALTBAU_CSS } from "../../planspiel1215/host/plan1222/design/altbau.css.js";
import { handStilSetzen } from "../../planspiel1215/host/plan1222/hand/stil.js";
import HandUebernehmen from "../../planspiel1215/host/plan1222/hand/HandUebernehmen.jsx";
import { echtePorten } from "../../planspiel1215/host/plan1222/hand/porten.js";
import FrageHost from "../../../components/FrageHost.jsx";
import { wahlLesen, ablageNehmen, vonDerSeite, antwort, KANAL, AN_MARKE, wegFuerVerlauf } from "./vertrag.js";
import { uebersetzen } from "./uebersetzen.js";
import { einmalNeu } from "./einmal.js";
import { alsAuftrag, merkeErgebnis, mitEinemJa, schritteFuer, zurueckVonDerSeite } from "./rueckweg.js";
import { darfPlanen, PLANT_NUR, darfPlanspiel, markeFolgen, rechtJetzt, NUR_ANSEHEN, ENTZOGEN } from "../rechte/planspielRechte.js";
import { useRecht } from "../rechte/useRecht.js";

// les jetons et les pièces de design/, sans la retouche de l'ancienne ville (ALTBAU) : cette clé ne change rien autour de la feuille
const CSS = `${PLAN_DESIGN_CSS.slice(0, PLAN_DESIGN_CSS.length - ALTBAU_CSS.length)}
.pfg-dialog{border:0;padding:0;margin:auto;background:transparent;color:inherit;width:min(46rem,calc(100vw - 1.5rem));max-width:none;max-height:calc(100dvh - 1.5rem);overflow:visible}
.pfg-dialog[open]{display:flex}
.pfg-dialog::backdrop{background:rgb(4 12 20 / .72)}
.pfg-dialog>.psd-wurzel{display:flex;flex:1 1 auto;min-width:0;max-height:inherit;background:transparent}
.pfg-dialog .psd-blatt{flex:1 1 auto}
.pfg-dialog [data-eingebettet]>:is(.psd-blatt-kopf,.psd-blatt-inhalt,.psd-blatt-fuss){padding-inline:0}
.pfg-dialog [data-eingebettet]>.psd-blatt-kopf{padding-top:0}
.pfg-dialog [data-eingebettet] .psd-blatt-titel{font-size:var(--fs-xl,1.0625rem)}
.pfg-dialog [data-eingebettet]>.psd-blatt-fuss{position:sticky;bottom:0;z-index:1}
.pfg-dialog>.psd-wurzel>.psd-blatt>.psd-blatt-inhalt{padding-bottom:0}
.pfg-dialog .psd-blatt-inhalt>.psd-teil:last-child,.pfg-dialog .psd-blatt-inhalt>.hd-neben:last-child{padding-bottom:var(--psd-a4)}
.pfg-selbst{list-style:none;margin:0;padding:0}
.pfg-dialog .hd-pas-kopf{flex-wrap:nowrap;align-items:flex-start}
.pfg-dialog .hd-pas-kopf>strong{flex:1 1 auto;min-width:0;overflow-wrap:anywhere;font-size:var(--fs-lg);line-height:1.35}
.pfg-dialog .hd-pas-kopf>:not(strong){flex:0 0 auto;white-space:nowrap}
.pfg-dialog .hd-pas p{font-size:var(--fs-md)}
.pfg-dialog .hd-pas :is(.hd-neben,.hd-grund),.pfg-dialog [data-hand-stand]{font-size:var(--fs-sm)}
.pfg-dialog [data-hand-stand]{margin:var(--psd-a3,.75rem) 0 0}
.pfg-dialog [data-hand] .psd-teil+.psd-teil{margin-top:var(--psd-a4,1rem)}
@media (max-width:620px){.pfg-dialog .psd-blatt-fuss .psd-gesten{flex-wrap:nowrap;width:100%}.pfg-dialog .psd-blatt-fuss .psd-knopf.psd-knopf{flex:0 0 auto;white-space:nowrap;padding-inline:.625rem}.pfg-dialog .psd-blatt-fuss .psd-knopf.psd-knopf[data-hand-ja]{flex:1 1 0;min-width:0;white-space:normal;overflow-wrap:normal}.pfg-dialog>.psd-wurzel>.psd-blatt>.psd-blatt-kopf .psd-blatt-titel{font-size:var(--fs-xl)}}
`;
const zahl = (n) => (n === 1 ? "1 Schritt" : `${n} Schritte`);

/** Ce que l'app ne fait pas toute seule : la raison, et le vrai écran. */
function Selbst({ liste, porten }) {
  const [nein, setNein] = useState(-1);
  const auf = (z, i) => { const f = porten.fenster(); if (!f || typeof f.ziel !== "function" || f.ziel(z) === false) setNein(i); };
  return <Teil titel={`${zahl(liste.length)} von Hand`}><ul className="pfg-selbst" data-geste-selbst="">{liste.map((s, i) => (
    <li className="hd-pas" key={`${s.text}|${i}`}><strong>{s.text}</strong><p className="hd-grund">{s.grund}</p>
      <Gesten><Knopf onClick={() => auf(s.ziel, i)}>{s.ziel.view === "plan" ? "Im Wochenplan öffnen" : "Fahrzeuge öffnen"}</Knopf>{nein === i ? <span role="status">Dieser Schirm ist für dein Profil nicht offen.</span> : null}</Gesten></li>))}</ul></Teil>;
}

const Z_WORT = { x: ["blockiert", "geht so nicht"], f: ["blockiert", "fehlt"], w: ["spaet", "noch zu bestätigen"] };
/** Avant le Ja : ce qui reste ouvert, le plus grave d'abord ; les points du même genre sous un seul titre. */
function Offen({ punkte, fehlt: alle, stand }) {
  const gesagt = (s) => punkte.some((q) => q.titel === s || q.text === s), fehlt = alle.filter((s) => !gesagt(s));   // une chose, une ligne : pas redite en phrase sous la liste
  if (!punkte.length && !fehlt.length) return null;
  const gr = new Map(); for (const z of ["x", "f", "w"]) for (const q of punkte.filter((x) => x.z === z)) { const k = z === "w" && q.name ? `w|${q.name}` : `${z}|${q.titel}`; gr.set(k, [...(gr.get(k) || []), q]); }
  return <Teil titel="Noch offen"><ul className="pfg-selbst" data-geste-offen="">{[...gr].map(([k, l]) => (
    <li className="hd-pas" key={k} data-z={l[0].z}><div className="hd-pas-kopf"><strong>{l.length === 1 || l[0].z !== "w" ? l[0].titel : `${l[0].name}: ${l.length} Punkte`}</strong><Zustand zustand={Z_WORT[l[0].z][0]} wort={l[0].hand && l[0].z === "w" ? "zu tun" : Z_WORT[l[0].z][1]} /></div>
      {l.map((q, i) => { const t = [l.length > 1 && l[0].z === "w" ? q.titel : "", q.text].filter(Boolean).join(". "); return t ? <p className="hd-neben" key={i}>{t}</p> : null; })}</li>))}</ul>
    {fehlt.length ? <p className="hd-grund" data-geste-fehlt="">Noch offen: {fehlt.join(" · ")}. Du kannst den Plan trotzdem senden.</p> : null}
    {stand ? <p className="hd-neben">Nach dem Stand des Digitalen Zwillings von {stand}.</p> : null}</Teil>;
}
const uhr = (iso) => { const d = new Date(iso); return iso && !Number.isNaN(d.getTime()) ? d.toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : ""; };

/** La seule feuille, d'où que vienne le choix (ville, « Entscheidungen », Wochenplan, Wily) : qui ne planifie pas y trouve l'Aufgabe à l'Einsatzleitung à la place. */
export function GesteBlatt({ wahl: gewaehlt, onStand, onZu, onWeg = null, recht = rechtJetzt, porten: gegeben = null, einmal = einmalNeu }) {
  const wahl = useMemo(() => (darfPlanen() ? gewaehlt : alsAuftrag(gewaehlt)), [gewaehlt]);
  const porten = useMemo(() => (wahl.kurz ? mitEinemJa(gegeben || echtePorten()) : gegeben || echtePorten()), [gegeben, wahl.kurz]);
  const weg = useMemo(() => wegFuerVerlauf(wahl), [wahl]);   // le journal des décisions garde le chemin et sa raison
  const [da, setDa] = useState(null), [nr, setNr] = useState(0), ref = useRef(null);
  const nacht = useMemo(() => { try { return !!document.querySelector('.ps1215-tor[data-ps-tor="planspiel"]'); } catch { return true; } }, []);   // devant la ville : sa nuit ; ailleurs (« Mein Zwilling », Wochenplan, Josan) : le jour ou la nuit de l'app
  useEffect(() => { handStilSetzen(); const d = ref.current; if (d && !d.open) { if (d.showModal) d.showModal(); else d.setAttribute("open", ""); } return () => { if (d && d.open && d.close) d.close(); }; }, []);
  useEffect(() => { let lebt = true; uebersetzen(wahl, porten).then((r) => { if (lebt) setDa(r); }, (e) => { console.warn("[geste]", e); if (lebt) setDa({ nichtGelesen: "Der Stand der App konnte nicht gelesen werden.", aktionen: [], selbst: [], punkte: [], fehlt: [] }); }); return () => { lebt = false; }; }, [wahl, porten, nr]);
  // l'app vient de s'ouvrir (retour de la page pleine) : ses semaines arrivent encore, on relit quelques fois avant de le dire
  const wartet = !!da && !!da.nichtGelesen && nr < 8;
  useEffect(() => { if (!wartet) return undefined; const t = setTimeout(() => { setDa(null); setNr((n) => n + 1); }, 1000); return () => clearTimeout(t); }, [wartet, nr]);
  const neu = () => { setDa(null); setNr((n) => n + 1); };
  // pendant l'exécution, Escape ne ferme pas : le résultat et son « Rückgängig » seraient perdus
  // `accordAn` : tout est relu juste avant le Ja et avant « Rückgängig », sans dépendre de planspiel:ville_fristen_1222 (sinon un retour se dit fait alors qu'un collègue a changé la place)
  const laeuft = () => !!ref.current && !!ref.current.querySelector('.frage-bg,[data-hand]:not([data-hand="liest"])[aria-busy="true"]');
  // « planspiel.simulieren » : relu juste avant le Ja et avant « Rückgängig » ; retiré pendant que la feuille est ouverte, elle se ferme
  const ergebnis = () => !!ref.current && !!ref.current.querySelector('[data-hand]:not([data-hand="liste"]):not([data-hand="liest"])'), fest = () => laeuft() || ergebnis();
  useRecht("simulieren", onWeg, fest);
  // UN FALL, EINE ENTSCHEIDUNG (einmal.js) : le premier Ja réserve au serveur ; l'autre personne voit lequel, et par qui, dès l'ouverture et tant que la feuille est ouverte
  const E = useMemo(() => (wahl.fall ? einmal({ fall: wahl.fall, stand: wahl.stand, weg: weg.nur, wegRoh: wahl.weg, wer: () => { const w = porten.wer(); return { name: w.name, profil: porten.profilName(w.drole) }; } }) : null), [wahl, weg, porten, einmal]), [sperre, setSperre] = useState(null), zu = useRef(null);
  const sperren = useCallback((s) => { const vorher = zu.current; zu.current = s; setSperre(s); if (vorher && !s) { setDa(null); setNr((n) => n + 1); } }, []);   // rouvert : l'autre a tout repris ou n'a rien fait, on relit
  useEffect(() => { if (!E) return undefined; let lebt = true; const seh = () => { if (document.visibilityState === "hidden" || fest()) return; E.lage().then((s) => { if (lebt && !fest()) sperren(s); }, (e) => console.warn("[einmal]", e && e.message)); };
    let n = 0; seh(); const t = setInterval(() => { n += 1; if (n % 5 === 0 || (zu.current && zu.current.art === "laeuft")) seh(); }, 3000); document.addEventListener("visibilitychange", seh); return () => { lebt = false; clearInterval(t); document.removeEventListener("visibilitychange", seh); }; }, [E, sperren]);   // eslint-disable-line react-hooks/exhaustive-deps
  const tor = async () => { const n = await recht("simulieren"); if (n === ENTZOGEN && onWeg && !ergebnis()) onWeg(n); if (n || !E) return n; const s = await E.nehmen(); if (s && E.sperre() && !ergebnis()) sperren(E.sperre()); return s; };
  const rest = () => { Promise.resolve(porten.neuLesen([["plan"], ["whatsapp"], ["koordination"], ["fuhrpark"]])).catch(() => {}).then(() => { E.weiter(); sperren(null); }); };   // ce que l'autre a fait : relu avant de nommer le reste
  const gehen = () => { if (sperre) onStand(sperre.art === "entschieden" ? "entschieden" : "abgelehnt", `${sperre.titel}: ${sperre.satz}`); onZu(); };
  const abbrechen = (e) => { e.preventDefault(); if (!laeuft()) gehen(); };
  const zuGeste = () => { if (!laeuft()) gehen(); };
  // un pas laissé à la main : la page n'entend jamais « tout est fait »
  const fertig = (erg) => { const st = ["ganz", "teilweise", "nichts", "zurueck"].includes(erg.stand) ? erg.stand : "teilweise", n = da ? da.selbst.length : 0;
    onStand(st === "ganz" && n ? "teilweise" : st, st === "ganz" && n ? `Die App hat ihre Schritte gemacht. ${zahl(n)} ${n === 1 ? "bleibt" : "bleiben"} von Hand.` : erg.satz || "", erg, da ? da.selbst : []); if (wahl.kurz && st === "ganz" && !n) onZu(); };
  const zuKnopf = <Gesten><Knopf onClick={gehen}>Schließen</Knopf></Gesten>;
  return createPortal(
    <dialog ref={ref} className="pfg-dialog" aria-label={wahl.titel} onCancel={abbrechen} data-geste="">
      <style>{CSS}</style>
      <div className="psd-wurzel" data-nacht={nacht ? "" : undefined}>
        <Blatt titel={wahl.titel} unter="Aus dem Digitalen Zwilling" onZu={zuGeste} fuss={sperre || (da && !da.aktionen.length) ? zuKnopf : null}>
          {wahl.grund ? <Teil titel="Warum"><p className="hd-neben">{wahl.grund}</p></Teil> : null}
          {sperre ? <Teil titel={sperre.titel}><p className="hd-satz" role="status" data-geste-sperre={sperre.art}>{sperre.satz}</p>{sperre.art === "teilweise" ? <Gesten><Knopf onClick={rest}>Offenen Rest prüfen</Knopf></Gesten> : null}</Teil>
            : !da || wartet ? <Laden>Der Stand der App wird gelesen …</Laden>
            : da.nichtGelesen ? <Fehler titel={da.nichtGelesen}><Gesten><Knopf onClick={neu}>Neu lesen</Knopf></Gesten></Fehler>
              : <>
                {da.aktionen.length ? <HandUebernehmen key={nr} aktionen={da.aktionen} titel="Das macht die App nach deinem Ja" weg={weg} onFertig={fertig} onZu={zuGeste} porten={porten} eingebettet accordAn tor={tor} nachTor={E ? E.fertig : null} schonFertig standUnten nach={<Offen punkte={da.punkte} fehlt={da.fehlt} stand={uhr(wahl.stand)} />} />
                  : <><Offen punkte={da.punkte} fehlt={da.fehlt} stand={uhr(wahl.stand)} /><p className="hd-satz" role="status">{da.selbst.length ? "Hier kann die App nichts von allein machen." : "Alles ist schon so eingetragen. Es gibt nichts zu tun."}</p></>}
                {da.selbst.length ? <Selbst liste={da.selbst} porten={porten} /> : null}
              </>}
        </Blatt>
      </div>
      {/* la question de l'app (« Plan senden ? ») : posée ICI, sinon elle resterait derrière la feuille */}
      <FrageHost />
    </dialog>, document.body);
}

/** Le choix venait d'un autre écran de l'app : on y retourne, sauf si la personne est déjà partie ailleurs. */
function heim(pfad, w = window) { try { if (!/^\/mein_zwilling(\/|$)/.test(w.location.pathname)) return; w.history.replaceState(w.history.state, "", pfad); w.dispatchEvent(new w.PopStateEvent("popstate", { state: null })); } catch { /* la vue reste */ } }
/** Demandé par la page : elle montre déjà l'Aufgabe à la place, un envoi direct est donc refusé. Un choix qui change le plan n'est ouvert que pour qui planifie ; une Aufgabe seule passe toujours. */
const nurWerPlant = (r) => (r && r.ok && (r.wahl.schichten.length || (r.wahl.nurSenden || []).length) && !darfPlanen() ? { ok: false, grund: PLANT_NUR, ...(r.zurueck ? { zurueck: r.zurueck } : null) } : r);
/** Écoute la page ; une seule liste à la fois. */
export default function GesteEmpfang({ porten = null }) {
  const [auf, setAuf] = useState(null), offen = useRef(null), stand = useRef("");
  const melden = useCallback((an, ruf, st, satz, erg = null, selbst = []) => { stand.current = st; if (erg) merkeErgebnis(ruf, { erg, selbst, porten: porten || echtePorten() }); try { if (an) an.postMessage(harmlos(antwort(ruf, st, satz, erg ? schritteFuer(erg, selbst) : null)), window.location.origin); } catch { /* la page est partie : l'app garde son propre résultat */ } }, [porten]);
  const oeffnen = useCallback((r, an) => { const x = { ...(r.ok ? { wahl: r.wahl } : { nein: r.grund }), an, ruf: r.ok ? r.wahl.ruf : "", zurueck: r.zurueck || null }; offen.current = x; setAuf(x); if (r.ok) melden(an, x.ruf, "offen", "Die Liste ist in der App offen. Noch ist nichts passiert."); }, [melden]);
  useEffect(() => {
    const hoeren = (e) => {
      if (e.data && e.data.kanal === KANAL && e.data.art === "uebernehmen-zurueck" && vonDerSeite(e)) { const an = e.source; return void zurueckVonDerSeite(e.data, (m) => { try { an.postMessage(harmlos(m), window.location.origin); } catch { /* la page est partie */ } }); }
      if (!e.data || e.data.kanal !== KANAL || e.data.art !== "uebernehmen" || !vonDerSeite(e)) return;
      if (!darfPlanspiel("simulieren")) return void e.source.postMessage(harmlos(antwort(typeof e.data.ruf === "string" ? e.data.ruf : "", "abgelehnt", NUR_ANSEHEN)), window.location.origin);
      const r = nurWerPlant(wahlLesen(e.data)), ruf = typeof e.data.ruf === "string" ? e.data.ruf : "";
      if (offen.current) return void e.source.postMessage(harmlos(antwort(ruf, "abgelehnt", "In der App ist schon eine Liste offen. Bitte zuerst dort abschließen.")), window.location.origin);
      if (!r.ok) return void e.source.postMessage(harmlos(antwort(ruf, "abgelehnt", r.grund)), window.location.origin);
      oeffnen(r, e.source);
    };
    window.addEventListener("message", hoeren);
    let sp; try { sp = window.sessionStorage; } catch { sp = null; }
    const marke = markeFolgen(AN_MARKE, "simulieren");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- une boîte du navigateur, lue une fois au montage
    const r = sp && ablageNehmen(sp); if (r) oeffnen(darfPlanspiel("simulieren") ? r : { ok: false, grund: NUR_ANSEHEN }, null);   // la page pleine est revenue dans l'app avec son choix
    return () => { marke(); window.removeEventListener("message", hoeren); };
  }, [oeffnen]);
  const zu = () => { const x = offen.current; offen.current = null; setAuf(null); if (x && x.wahl && stand.current === "offen") melden(x.an, x.ruf, "zu", "Die Liste ist geschlossen. Nichts wurde geändert."); if (x && x.zurueck) heim(x.zurueck); };
  const weg = (satz) => { const x = offen.current; if (!x || x.nein) return; melden(x.an, x.ruf, "abgelehnt", satz); offen.current = { nein: satz, zurueck: x.zurueck }; setAuf({ nein: satz }); };
  if (!auf) return null;
  if (auf.nein) return <NurSatz satz={auf.nein} onZu={zu} />;
  return <GesteBlatt wahl={auf.wahl} porten={porten} onZu={zu} onWeg={weg} onStand={(st, satz, erg, selbst) => melden(auf.an, auf.ruf, st, satz, erg, selbst)} />;
}
function NurSatz({ satz, onZu }) {
  const ref = useRef(null);
  useEffect(() => { const d = ref.current; if (d && !d.open) { if (d.showModal) d.showModal(); else d.setAttribute("open", ""); } }, []);
  return createPortal(<dialog ref={ref} className="pfg-dialog" aria-label="Übernahme aus dem Digitalen Zwilling" onCancel={(e) => { e.preventDefault(); onZu(); }}><style>{CSS}</style><div className="psd-wurzel" data-nacht=""><Blatt titel="Übernahme aus dem Digitalen Zwilling" fuss={<Gesten><Knopf onClick={onZu}>Schließen</Knopf></Gesten>}><p>{satz}</p></Blatt></div></dialog>, document.body);
}
