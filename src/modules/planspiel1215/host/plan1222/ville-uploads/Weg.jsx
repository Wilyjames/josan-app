// ============================================================
//  K4 · 22.12.2026 — LE CHEMIN DES BELEGE, DESSINÉ sous l'intérieur de chaque bâtiment qui en reçoit (clé planspiel:ville_uploads_1222 ;
//  chargé à la demande par host/pied1221/villeUploads.js). Le même bâtiment ouvert que les intérieurs (modell1222/bild) : quatre pièces,
//  du téléphone au bureau ; chaque pièce déposée se tient là où elle attend ; refusée = devant une porte fermée, avec sa raison.
//  Toucher un objet ou une pièce ouvre sa fiche ; son geste ouvre le vrai écran de l'app. Lecture seule : rien n'est écrit, aucun fichier ouvert.
// ============================================================
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { raeumeVon, zeileText, ARTEN, ZUSTAND_WORT } from "../../../lesen/innen/modell1222/_vertrag.js";
import { grundriss, PFAD_Y, PAS, TIEFE, U, WAND } from "../../../lesen/innen/modell1222/bild/geometrie.js";
import { Gebaeude } from "../../../lesen/innen/modell1222/bild/Gebaeude.jsx";
import { Fiche } from "../../../lesen/innen/modell1222/bild/Fiche.jsx";
import { BAU_CSS } from "../../../lesen/innen/modell1222/bild/stil.js";
import { schirmOeffnen } from "../../rueckweg1222.js";
import { bauName } from "../../innen.js";
import { haus } from "./haeuser.js";
import { belegeHausLesen } from "./lesen.js";
import { belegeHoeren } from "./hoeren.js";
import { neuAngekommen } from "./modell.js";

const CSS = `
.vu{margin:1rem 0 0;padding:1rem;border:1px solid var(--ps-rand,#1D3549);border-radius:1rem;background:var(--ps-kn,#13283A)}
.vu .el-kopf p b{color:var(--ps-gold,#FFD27A);font-weight:650}
.vu .vu-neu{color:var(--ps-gold,#FFD27A)}.vu .vu-neu:empty{display:none}
@media (max-width:47.99em){.vu{padding:.75rem .5rem}}
`;
const ZEICHEN = { blockiert: "!", offen: "○", ohne: "?", ok: "✓" };
const K_MIN = 0.4, K_MAX = 1.8, K_LESBAR = 0.8;

function raumFiche(r, alle) {
  const z = (w) => r.objekte.filter((o) => o.zustand === w).reduce((s, o) => s + (o.anzahl || 1), 0);
  return { id: r.id, titel: r.name, unter: `Raum ${r.nr} von ${alle}`, raum: true, zustand: "ok", punkte: [], bedingungen: [], gesten: [], weg: null, innen: null,
    fragen: [{ frage: "Was passiert hier?", antwort: [r.text] }, { frage: "Wie weit ist es?", antwort: r.objekte.length ? ["blockiert", "offen", "ohne", "ok"].filter((w) => z(w)).map((w) => `${z(w).toLocaleString("de-DE")} ${ZUSTAND_WORT[w]}`) : [r.leerSatz] }],
    inhalte: [], links: r.objekte.map((o) => o.id) };
}

/** Le dessin seul, d'un modèle déjà fait (les bancs l'appellent sans lecture). */
export function WegBild({ modell: M, name, art = "Belege", tor = ["Kommt an", "vom Handy und aus dem Büro"] }) {   // `art`, `tor`, `zeile` d'une pièce : un autre chemin dans le même bâtiment (plan1222/wirtschaft) ; absents = les Belege, comme avant
  const raeume = useMemo(() => raeumeVon(M), [M]), je = useMemo(() => new Map(M.objekte.map((o) => [o.id, o])), [M]);
  const [wahl, setWahl] = useState(null), [offen, setOffen] = useState(null), [k, setK] = useState(null), [weite, setWeite] = useState(0);
  const rahmen = useRef(null), kopf = useRef(null), sprung = useRef(false), huelle = useRef(null);
  const plan = useMemo(() => grundriss(raeume, offen), [raeume, offen]);
  const faktor = k || (weite ? Math.min(1.15, Math.max(0.82, weite / plan.breite)) : 1);
  const F = useMemo(() => { const r = raeume.find((x) => x.id === wahl); return r ? raumFiche(r, raeume.length) : je.get(wahl) || null; }, [wahl, raeume, je]);
  const orte = useMemo(() => { const m = new Map(); for (const r of plan.raeume) { for (const s of r.sichtbar) m.set(s.o.id, s); if (r.gruppe) for (const o of r.gruppe.objekte) m.set(o.id, r.gruppe); } return m; }, [plan]);
  const verbunden = useMemo(() => { const s = new Set(), o = je.get(wahl), r = raeume.find((x) => x.id === wahl); if (r) { s.add(r.id); s.add(`gruppe:${r.id}`); r.objekte.forEach((x) => s.add(x.id)); } if (o) { s.add(o.id); s.add(o.stufe); if (orte.get(o.id) && orte.get(o.id).objekte) s.add(`gruppe:${o.stufe}`); } return s; }, [wahl, je, raeume, orte]);
  useLayoutEffect(() => { const e = rahmen.current; if (!e) return undefined; const m = () => setWeite(e.clientWidth); m(); if (typeof ResizeObserver !== "function") return undefined; const o = new ResizeObserver(m); o.observe(e); return () => o.disconnect(); }, []);
  const zeige = useCallback((id) => { const R = rahmen.current, p = orte.get(id), r = plan.raeume.find((x) => x.id === id); if (!R || (!p && !r)) return; const [x, y] = p ? plan.pt(p.x, p.y) : plan.pt((r.x0 + r.x1) / 2, TIEFE / 2); R.scrollLeft = x * faktor - R.clientWidth / 2; R.scrollTop = y * faktor - R.clientHeight / 2; }, [orte, plan, faktor]);
  // au début : ce qui est refusé, sinon ce qui attend, sinon l'entrée ; ensuite ce qu'on touche
  const anfang = useRef(false);
  useEffect(() => { if (!weite) return; if (wahl) zeige(wahl); else if (!anfang.current) { anfang.current = true; const o = M.objekte.find((x) => x.zustand === "blockiert") || M.objekte.find((x) => x.zustand === "offen"); if (o && plan.breite * faktor > weite) zeige(o.id); } }, [wahl, weite, offen]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (sprung.current && kopf.current) { sprung.current = false; kopf.current.focus({ preventScroll: true }); if (weite < 768 && huelle.current && huelle.current.scrollIntoView) huelle.current.scrollIntoView({ block: "start" }); } }, [wahl, weite]);
  const waehle = (id) => { const o = je.get(id), p = orte.get(id); if (o && p && p.objekte) setOffen(o.stufe); sprung.current = true; setWahl(id); };
  const zu = () => { const alt = wahl; setWahl(null); const e = huelle.current && [...huelle.current.querySelectorAll("[data-oid]")].find((x) => x.getAttribute("data-oid") === alt); if (e) e.focus({ preventScroll: true }); };
  const raumAuf = (id) => { setOffen(id); setWahl(id); };
  const zoom = (f) => setK(Math.min(K_MAX, Math.max(K_MIN, f)));
  const setz = (x, y, z = 0) => { const [a, b] = plan.pt(x, y, z); return { left: `${(a * faktor).toFixed(1)}px`, top: `${(b * faktor).toFixed(1)}px` }; };
  const oid = (id) => ({ "data-oid": id, "data-an": !wahl || verbunden.has(id) ? "" : undefined, "aria-pressed": wahl === id });
  return (
    <div className="el" ref={huelle} data-wahl={wahl ? "" : undefined} data-klein={faktor < K_LESBAR ? "" : undefined} onKeyDown={(e) => { if (e.key === "Escape" && wahl) { e.preventDefault(); e.stopPropagation(); zu(); } }}>
      <header className="el-kopf"><div><p>{M.frage}</p><h2>{M.antwort}</h2>{M.detail && <p>{M.detail}</p>}</div>
        <div className="gb-werkzeug"><span className="gb-zoom" role="group" aria-label="Größe"><button type="button" aria-label="Kleiner" onClick={() => zoom(faktor / 1.25)}>−</button><button type="button" onClick={() => zoom(weite / plan.breite)}>Ganz</button><button type="button" aria-label="Größer" onClick={() => zoom(faktor * 1.25)}>+</button></span></div></header>
      <div className="gb-platz" data-fiche={F ? "" : undefined}>
        <div className="gb-rahmen" ref={rahmen} tabIndex={-1}>
          <div className="gb-plan" style={{ width: `${plan.breite * faktor}px`, height: `${plan.hoehe * faktor}px`, "--gb-b": `${(2 * PAS * U * faktor - 6).toFixed(0)}px` }}>
            <Gebaeude plan={plan} wahl={wahl} verbunden={verbunden} linien={[]} k={faktor} onObjekt={waehle} onRaum={(id, auf) => (auf ? raumAuf(id) : waehle(id))} />
            <span className="gb-tor" data-nur="" style={setz(0, PFAD_Y, WAND)}><small>{tor[0]}</small>{tor[1]}</span>
            {plan.raeume.map((r) => <div key={r.id} role="group" aria-label={`Raum ${r.nr}: ${r.name}`} style={{ display: "contents" }}>
              <button type="button" className="gb-raum" style={setz(r.x0 + 0.15, 0, WAND)} data-z={r.zu ? "blockiert" : undefined} {...oid(r.id)} onClick={() => (wahl === r.id ? zu() : waehle(r.id))}><i>{r.nr}</i><b>{r.name}</b><span>{r.zeile || zeileText({ ...r, objekte: { length: r.objekte.reduce((s, o) => s + o.anzahl, 0) } })}</span></button>
              {[...r.sichtbar].sort((a, b) => a.x - b.x).map(({ o, x, y }) => <button key={o.id} type="button" className="gb-schild" style={setz(x, y)} data-z={o.zustand} {...oid(o.id)} onClick={() => (wahl === o.id ? zu() : waehle(o.id))} title={o.name}>
                <b>{o.schild}</b><span><i aria-hidden="true">{ZEICHEN[o.zustand]}</i>{o.kurz}</span><em className="el-sr">{`${ARTEN[o.art][0]}, ${ZUSTAND_WORT[o.zustand]}`}</em></button>)}
              {r.gruppe && <button type="button" className="gb-schild gb-gruppe" style={setz(r.gruppe.x, r.gruppe.y)} {...oid(`gruppe:${r.id}`)} onClick={() => raumAuf(r.id)}><b>{`+ ${r.gruppe.objekte.reduce((s, o) => s + o.anzahl, 0).toLocaleString("de-DE")} weitere`}</b><span>Raum ganz öffnen</span></button>}
            </div>)}
          </div>
        </div>
        {F && <Fiche F={F.raum ? { ...F, inhalte: raeume.find((r) => r.id === F.id).inhalte } : F} je={je} onWahl={waehle} zu={zu} vorher={() => {}} oeffnen={(pfad) => schirmOeffnen(pfad, { titel: "Stadt" })} kopfRef={kopf}
          wahlRaum={F.raum && raeume.find((r) => r.id === F.id).objekte.length > 4 ? { offen: offen === F.id, um: () => setOffen(offen === F.id ? null : F.id) } : null} />}
      </div>
      <div className="el-fuss">
        {M.nichtGelesen.length > 0 && <p>{`Nicht gelesen: ${M.nichtGelesen.join(", ")}.`}</p>}
        {(M.nichtFrei || []).length > 0 && <p>{`Nicht freigegeben für dein Profil: ${M.nichtFrei.join(", ")}.`}</p>}
        {M.ohneZahl.length > 0 && <details className="gb-mehr"><summary>{`Hier nicht gezählt (${M.ohneZahl.length})`}</summary><ul className="gb-inhalte">{M.ohneZahl.map((x) => <li key={x.name}><b>{x.name}</b><span>{x.grund}</span></li>)}</ul></details>}
      </div>
      <span className="el-sr">{`Gebäude der ${art}: ${name}`}</span>
    </div>
  );
}

const uhrzeit = (d) => new Date(d).toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });
/** Ce qui vient de bouger, avec l'heure de cette lecture (heure allemande). */
const gesagt = (alt, m, ort) => { const H = haus(ort), t = H && neuAngekommen(alt, m, H.wege); return t ? `${uhrzeit(Date.now())} Uhr · ${t}` : null; };

/** Le pied : lit les pièces du bâtiment à l'ouverture, les dessine, et les relit quand une d'elles arrive (hoeren.js), sans vider l'écran. */
export default function Weg({ ort, bauId = null, appBaustellen = null, weeks = null, profil = null, heute = null, stand = 0, lesen = belegeHausLesen, hoeren = belegeHoeren }) {
  const versuch = useRef(0), [gelesen, setGelesen] = useState(null), [runde, setRunde] = useState(0), H = haus(ort), baustelle = bauId ? bauName(bauId, appBaustellen) : null, stempel = `${ort}|${baustelle}|${profil}|${heute}|${Array.isArray(weeks) ? weeks.length : 0}`;
  const da = gelesen && gelesen.fuer === stempel ? gelesen : null, M = da ? da.modell : null;
  useEffect(() => {
    let lebt = true;
    const setzen = (m) => { if (lebt) setGelesen((alt) => { const vor = alt && alt.fuer === stempel ? alt : null; return { fuer: stempel, modell: m || false, neu: gesagt(vor && vor.modell, m, ort) || (vor && vor.neu) || null }; }); };
    Promise.resolve().then(() => lesen(ort, { profil, heute, baustelle, weeks })).then(setzen, () => setzen(null));
    return () => { lebt = false; };
  }, [stempel, stand, runde]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => hoeren(() => setRunde((n) => n + 1)), [hoeren]);
  // une source trop lente : l'image d'avant reste, et on relit (cinq fois au plus de suite)
  useEffect(() => { if (!M || !M.spaet) { versuch.current = 0; return undefined; } if (versuch.current >= 5) return undefined; versuch.current += 1; const t = setTimeout(() => setRunde((n) => n + 1), 5000); return () => clearTimeout(t); }, [M]);
  if (!H || (bauId && !baustelle)) return null;
  return (
    <section className="vu" data-ville-uploads={ort} aria-label={`Belege, Fotos und Dokumente: ${H.name}`}>
      <style>{BAU_CSS}{CSS}</style>
      <div className="el"><header className="el-kopf"><p><b>Belege, Fotos und Dokumente</b> · vom Handy bis zur Ablage</p></header>
        <p className="vu-neu" role="status">{M === null ? "Belege werden gelesen …" : M === false ? "Die Belege sind nicht gelesen. Schließe das Gebäude und öffne es noch einmal." : da.neu}</p>
        {M && M.spaet && <p role="status">{M.stand ? `Stand ${uhrzeit(M.stand)} Uhr. Neuere Belege werden noch gelesen.` : "Manches wird noch gelesen."}</p>}</div>
      {M && <WegBild modell={M} name={H.name} />}
    </section>
  );
}
