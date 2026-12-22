// ============================================================
//  C2-PS-INTERIEURS-3 · 22.12.2026 — L'INTÉRIEUR DESSINÉ de tout domaine du contrat (_vertrag.js), clé planspiel:innen_modell_1222 (AUS :
//  jamais chargé). Ordre du Chef, 22.12 : « Les intérieurs doivent être des dessins comme dans le Planspiel : l'intérieur d'un bâtiment
//  normal, avec les vraies données. » Le toit s'ouvre ; une pièce par étape du travail ; un couloir de l'une à l'autre ; les objets lus se
//  tiennent dans la pièce de leur étape ; ce qui est bloqué est devant une porte fermée, avec sa raison. La sortie mène au bâtiment suivant.
//  Toucher un objet ou une pièce ouvre sa fiche ; un geste ouvre le vrai écran et ramène ici (host/rueckweg1222.js). Téléphone : le même
//  bâtiment, on glisse et on zoome. Aucune écriture, aucun calcul métier : le modèle dit tout.
// ============================================================
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { innenCss } from "../../ansicht/stil.js";
import { Leiste } from "../../ansicht/univers/UniversAnsicht.jsx";
import { inhaltText, nichtGelesenText, raeumeVon, zeileText, ARTEN, ZUSTAND_WORT } from "../_vertrag.js";
import { zumZeichnen } from "../uebernehmen.js";
import { grundriss, PFAD_Y, PAS, TIEFE, U, WAND } from "./geometrie.js";
import { Gebaeude } from "./Gebaeude.jsx";
import { Fiche } from "./Fiche.jsx";
import { BAU_CSS } from "./stil.js";
import { beiRueckkehr, ortGemerkt, ortMerken, rueckkehrFertig, schirmOeffnen } from "../../../../host/rueckweg1222.js";

const K_MIN = 0.4, K_MAX = 1.8, K_LESBAR = 0.8;   // sous K_LESBAR les étiquettes se replient en un signe
const ZEICHEN = { blockiert: "!", offen: "○", ohne: "?", ok: "✓" };
const std = (h) => `${h.toLocaleString("de-DE")} Std.`;

/** La fiche d'une pièce : ce qui s'y fait, ce qui s'y trouve, ce qui bloque. */
function raumFiche(r, alle) {
  const z = (w) => r.objekte.filter((o) => o.zustand === w);
  return { id: r.id, titel: r.name, unter: `Raum ${r.nr} von ${alle}`, raum: true, zustand: r.zu ? "blockiert" : z("offen").length ? "offen" : "ok", punkte: [], bedingungen: [], gesten: [], weg: null, innen: null,
    fragen: [...(r.text ? [{ frage: "Was passiert hier?", antwort: [r.text] }] : []), { frage: "Was steht hier?", antwort: [r.objekte.length ? inhaltText(r) : r.leerSatz || inhaltText(r)] },
      { frage: "Wie weit ist es?", antwort: r.objekte.length ? ["blockiert", "offen", "ohne", "ok"].filter((w) => z(w).length).map((w) => `${z(w).length} ${ZUSTAND_WORT[w]}`) : ["hier wartet nichts"] },
      ...(r.stunden != null ? [{ frage: "Wie viele Stunden?", antwort: [std(r.stunden)] }] : []), ...((r.zurueck || []).length ? [{ frage: "Wann geht es zurück?", antwort: r.zurueck }] : [])], inhalte: r.inhalte || [], links: r.objekte.map((o) => o.id) };
}

/** L'entrée ou la sortie : un bouton vers le bâtiment voisin ; son intérieur n'est pas ouvert → son nom seul. */
const Tor = ({ n, aus = false, style, hin, children }) => (n.ziel ? <button type="button" className="gb-tor" data-aus={aus ? "" : undefined} style={style} onClick={hin(n)}>{children}</button> : <span className="gb-tor" data-aus={aus ? "" : undefined} data-nur="" style={style}>{children}</span>);

export default function Ansicht1222({ innen, pfad, onZiel, onZurueck, thema, nacht = true, aktionen = null, standZusatz = null, gestern = null, leiste = true, ficheZusatz = null }) {
  const roh = innen && innen.modell1222, M = useMemo(() => zumZeichnen(roh), [roh]);
  const ort = (M && M.ort) || { schluessel: "", titel: "", von: null, nach: null };
  const merk = M ? ortGemerkt(`${ort.schluessel}|${M.kw || ""}`) : null;
  const raeume = useMemo(() => (M ? raeumeVon(M) : []), [M]);
  const je = useMemo(() => new Map(M ? M.objekte.map((o) => [o.id, o]) : []), [M]);
  const kennt = (id) => !!id && (je.has(id) || raeume.some((r) => r.id === id));
  const [wahl, setWahl] = useState(() => (merk && kennt(merk.id) ? merk.id : !merk && M && kennt(M.start) ? M.start : null));
  const [offen, setOffen] = useState(() => (merk && merk.raum) || null);
  const [k, setK] = useState(null);   // null = à la taille du cadre
  const [weite, setWeite] = useState(0);
  const huelle = useRef(null), rahmen = useRef(null), fkopf = useRef(null), sprung = useRef(false), zug = useRef(null), finger = useRef(null);

  const plan = useMemo(() => grundriss(raeume, offen), [raeume, offen]);
  const faktor = k || (weite ? Math.min(1.15, Math.max(0.88, weite / plan.breite)) : 1);
  const schmal = weite > 0 && weite < 768;
  const schluessel = M ? `${ort.schluessel}|${M.kw || ""}` : null;

  // où se tient chaque id : à sa place, dans un groupe, ou (stufe null) chez ceux qui le portent
  const orte = useMemo(() => {
    const m = new Map();
    for (const r of plan.raeume) { for (const s of r.sichtbar) m.set(s.o.id, { x: s.x, y: s.y, id: s.o.id }); if (r.gruppe) for (const o of r.gruppe.objekte) m.set(o.id, { x: r.gruppe.x, y: r.gruppe.y, id: `gruppe:${r.id}` }); }
    return m;
  }, [plan]);
  const V = useMemo(() => {
    const ids = new Set(), linien = [], o = je.get(wahl), raum = raeume.find((r) => r.id === wahl);
    if (raum) { ids.add(raum.id); ids.add(`gruppe:${raum.id}`); for (const x of raum.objekte) ids.add(x.id); }
    if (o) {
      ids.add(o.id); if (o.stufe) ids.add(o.stufe);
      const a = orte.get(o.id); if (a) ids.add(a.id);
      const traeger = a ? [] : M.objekte.filter((x) => x.links.includes(o.id)).map((x) => x.id);   // pas de place à lui : ceux qui le montrent
      for (const l of new Set([...o.links, ...traeger])) {
        const b = orte.get(l), z = je.get(l); if (!z) continue; ids.add(l); if (!b) continue; ids.add(b.id);
        if (a && a.id !== b.id) linien.push({ nach: l, a: plan.pt(a.x, a.y), b: plan.pt(b.x, b.y), art: z.zustand === "blockiert" || o.zustand === "blockiert" && z.art === "fahrzeug" && z.zustand !== "ok" ? "gefahr" : "ok" });
      }
    }
    return { ids, linien };
  }, [wahl, je, raeume, orte, plan, M]);
  const F = useMemo(() => { const r = raeume.find((x) => x.id === wahl); return r ? raumFiche(r, raeume.length) : je.get(wahl) || null; }, [wahl, raeume, je]);

  const finde = (id) => (huelle.current ? [...huelle.current.querySelectorAll("[data-oid]")].find((e) => e.getAttribute("data-oid") === id) || null : null);
  /** Amène un point du plan au milieu du cadre visible (au téléphone : au-dessus de la fiche basse). */
  const zeige = useCallback((id, seite = true) => {
    const f = faktor;
    const R = rahmen.current; if (!R || !id) return;
    const r = plan.raeume.find((x) => x.id === id), p = orte.get(id) || (r ? { x: (r.x0 + r.x1) / 2, y: TIEFE / 2 } : null); if (!p) return;
    const [x, y] = plan.pt(p.x, p.y); R.scrollLeft = x * f - R.clientWidth / 2; R.scrollTop = y * f - R.clientHeight / 2 - 10;
    if (seite && schmal && huelle.current.closest) {   // téléphone : le dessin sous la barre, la fiche dessous
      const h = huelle.current.closest(".pli"), q = huelle.current.closest(".pli-rumpf"), l = huelle.current.parentElement.querySelector(".pi-leiste");
      if (h && h.scrollIntoView) h.scrollIntoView({ block: "end" });
      if (q) q.scrollTop += R.getBoundingClientRect().top - q.getBoundingClientRect().top - (l ? l.offsetHeight : 0) - 16;
    }
  }, [faktor, plan, orte, schmal]);

  useEffect(() => { if (M) ortMerken({ kw: schluessel, id: wahl, raum: offen }); }, [M, schluessel, wahl, offen]);
  useLayoutEffect(() => {
    const e = rahmen.current; if (!e) return undefined;
    const m = () => setWeite(e.clientWidth); m();
    if (typeof ResizeObserver !== "function") return undefined;
    const o = new ResizeObserver(m); o.observe(e); return () => o.disconnect();
  }, []);
  // au début : la première chose arrêtée (sinon l'entrée) ; ensuite, ce qu'on touche
  const anfang = useRef(false);
  useEffect(() => { if (!weite) return; if (wahl) zeige(wahl); else if (!anfang.current) { const b = M && M.objekte.find((o) => o.zustand === "blockiert" && orte.has(o.id)); if (b && plan.breite * faktor > weite) zeige(b.id, false); } anfang.current = true; }, [wahl, weite, offen]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (sprung.current && fkopf.current) { sprung.current = false; fkopf.current.focus({ preventScroll: true }); } }, [wahl]);
  // retour d'un écran : le focus revient à l'objet ; la ville rattache sa couche juste après, on réessaie quelques images
  useEffect(() => {
    if (!M) return undefined;
    let n = 0, uhr = 0;
    const los = () => {
      const g = ortGemerkt(schluessel), id = g && g.id, p = id && orte.get(id), e = id ? finde(p ? p.id : id) || huelle.current.querySelector(".el-zu") : null;
      if (e) { e.focus({ preventScroll: true }); zeige(id); }
      if (e && document.activeElement !== e && n++ < 30) uhr = requestAnimationFrame(los);
    };
    const ab = beiRueckkehr(() => { n = 0; los(); });
    return () => { ab(); cancelAnimationFrame(uhr); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  if (!M) return null;
  const raumOeffnen = (id) => { setOffen(id); sprung.current = false; setWahl(id); };
  const waehle = (id) => { const o = orte.get(id); if (o && o.id.startsWith("gruppe:")) setOffen(je.get(id).stufe); sprung.current = true; setWahl(id); };
  const schliessen = () => { const alt = wahl; setWahl(null); const p = orte.get(alt), e = finde(p ? p.id : alt); if (e) e.focus({ preventScroll: true }); };
  const vorher = () => ortMerken({ kw: schluessel, id: wahl, raum: offen });
  const zoom = (f) => { const R = rahmen.current, neu = Math.min(K_MAX, Math.max(K_MIN, f)); const mx = R ? (R.scrollLeft + R.clientWidth / 2) / faktor : 0, my = R ? (R.scrollTop + R.clientHeight / 2) / faktor : 0; setK(neu); if (R) requestAnimationFrame(() => { R.scrollLeft = mx * neu - R.clientWidth / 2; R.scrollTop = my * neu - R.clientHeight / 2; }); };
  const abstand = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  const ziehen = {   // souris : on tire le plan ; doigts : le cadre défile seul, deux doigts zooment
    onPointerDown: (e) => { rueckkehrFertig(); if (e.pointerType === "mouse" && e.button === 0 && !(e.target.closest && e.target.closest("button"))) zug.current = { x: e.clientX, y: e.clientY, l: rahmen.current.scrollLeft, t: rahmen.current.scrollTop }; },
    onPointerMove: (e) => { const z = zug.current; if (!z) return; rahmen.current.scrollLeft = z.l - (e.clientX - z.x); rahmen.current.scrollTop = z.t - (e.clientY - z.y); if (Math.abs(e.clientX - z.x) + Math.abs(e.clientY - z.y) > 6) z.weit = true; },
    onPointerUp: () => { setTimeout(() => { zug.current = null; }, 0); }, onPointerLeave: () => { zug.current = null; },
    onClickCapture: (e) => { if (zug.current && zug.current.weit) { e.stopPropagation(); e.preventDefault(); } },
    onTouchStart: (e) => { if (e.touches.length === 2) finger.current = { d: abstand(e.touches), k: faktor }; }, onTouchMove: (e) => { if (finger.current && e.touches.length === 2) zoom(finger.current.k * (abstand(e.touches) / finger.current.d)); }, onTouchEnd: () => { finger.current = null; },
  };

  const halte = M.objekte.filter((o) => o.zustand === "blockiert" && o.stufe), hier = halte.findIndex((o) => o.id === wahl);
  const reihe = plan.raeume.flatMap((r) => [...(r.gruppe ? [{ x: r.gruppe.x, id: `gruppe:${r.id}` }] : []), ...r.sichtbar.map((s) => ({ x: s.x, id: s.o.id }))].sort((a, b) => a.x - b.x).map((s) => s.id));
  const taste = (e) => {
    rueckkehrFertig();
    if (e.key === "Escape" && wahl) { e.preventDefault(); e.stopPropagation(); schliessen(); return; }
    const da = e.target.closest ? e.target.closest(".gb-schild,.gb-raum") : null; if (!da || !/^Arrow/.test(e.key)) return;
    // les flèches suivent le chemin : droite/gauche d'un objet au suivant, haut/bas d'une pièce à l'autre
    const id = da.getAttribute("data-oid"), vor = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1, raumzug = e.key === "ArrowUp" || e.key === "ArrowDown";
    const l = raumzug ? raeume.map((r) => r.id) : reihe, jetzt = raumzug ? raeume.findIndex((r) => r.id === id || `gruppe:${r.id}` === id || r.objekte.some((o) => o.id === id)) : l.indexOf(id);
    const z = raumzug || jetzt >= 0 ? l[jetzt + vor] : (() => { const r = plan.raeume.find((x) => x.id === id), s = r && [...r.sichtbar]; return s && s.length ? s[0].o.id : null; })();
    if (!z) return; e.preventDefault(); const el = finde(z); if (el) { el.focus({ preventScroll: true }); zeige(z); }
  };
  const oid = (id) => ({ "data-oid": id, "data-an": !wahl || V.ids.has(id) ? "" : undefined, "aria-pressed": wahl === id });
  const setz = (x, y, z = 0) => { const [a, b] = plan.pt(x, y, z); return { left: `${(a * faktor).toFixed(1)}px`, top: `${(b * faktor).toFixed(1)}px` }; };
  const fil = Array.isArray(pfad) ? pfad.filter((p, i) => i === pfad.length - 1 || p.titel !== pfad[i + 1].titel) : pfad;
  const [, satz, mehr] = /^(.*?[^.]\.) (?=[A-ZÄÖÜ0-9])(.*)$/.exec(M.antwort || "") || [null, M.antwort || M.frage, null];   // la réponse d'abord, le détail dessous
  const ng = nichtGelesenText(M), hin = (n) => () => { if (typeof onZiel === "function") onZiel(n.ziel); };

  return (
    <section className="pi-innen" data-thema={thema === "dunkel" || thema === "hell" ? thema : undefined} data-nacht={nacht ? "" : undefined} aria-label={`Innen: ${ort.titel}`} data-einsatzmodell="">
      <style>{innenCss()}{BAU_CSS}</style>
      <div className="pi-rahmen">
        {leiste && <Leiste pfad={fil} titel={ort.titel} onZiel={onZiel} onZurueck={onZurueck} aktionen={aktionen} kw={M.kw} />}
        <div className="el" ref={huelle} data-wahl={wahl ? "" : undefined} data-klein={faktor < K_LESBAR ? "" : undefined} data-schmal={schmal ? "" : undefined} onKeyDown={taste}>
          <header className="el-kopf"><div><p>{M.frage}</p><h2>{satz}</h2>{mehr && <p>{mehr}</p>}</div>
            <div className="gb-werkzeug">
              {halte.length > 0 && <button type="button" className="gb-halt" onClick={() => waehle(halte[(hier + 1) % halte.length].id)}>{hier < 0 ? "Zum ersten Halt" : halte.length > 1 ? `Nächster Halt (${hier + 1} von ${halte.length})` : "Der einzige Halt"}</button>}
              <span className="gb-zoom" role="group" aria-label="Größe"><button type="button" aria-label="Kleiner" onClick={() => zoom(faktor / 1.25)}>−</button><button type="button" onClick={() => { setK(null); if (k == null || Math.abs(k - weite / plan.breite) > 0.01) zoom(weite / plan.breite); }}>Ganz</button><button type="button" aria-label="Größer" onClick={() => zoom(faktor * 1.25)}>+</button></span>
            </div></header>
          {M.verweigert || M.leer && M.leer.gesten || !raeume.length ? <div className="el-leer">{M.leer && M.leer.gesten ? <Fiche.Gesten gesten={M.leer.gesten} vorher={vorher} oeffnen={schirmOeffnen} /> : <p>{typeof M.leer === "string" ? M.leer : "Diesen Ort darf dein Profil nicht öffnen."}</p>}</div>
            : <div className="gb-platz" data-fiche={F ? "" : undefined}>
              <div className="gb-rahmen" ref={rahmen} tabIndex={-1} {...ziehen}>
                <div className="gb-plan" style={{ width: `${plan.breite * faktor}px`, height: `${plan.hoehe * faktor}px`, "--gb-b": `${(2 * PAS * U * faktor - 6).toFixed(0)}px` }}>
                  <Gebaeude plan={plan} wahl={wahl} verbunden={V.ids} linien={V.linien} k={faktor} onObjekt={waehle} onRaum={(id, auf) => (auf ? raumOeffnen(id) : waehle(id))} />
                  {ort.von && <Tor n={ort.von} style={setz(0, PFAD_Y, WAND)} hin={hin}><small>Eingang, kommt aus</small>{ort.von.titel}</Tor>}
                  {plan.raeume.map((r) => <div key={r.id} role="group" aria-label={`Raum ${r.nr}: ${r.name}`} style={{ display: "contents" }}>
                    <button type="button" className="gb-raum" style={setz(r.x0 + 0.15, 0, WAND)} data-z={r.zu ? "blockiert" : undefined} {...oid(r.id)} onClick={() => (wahl === r.id ? schliessen() : waehle(r.id))}><i>{r.nr}</i><b>{r.name}</b><span>{zeileText(r)}</span></button>
                    {[...r.sichtbar].sort((a, b) => a.x - b.x).map(({ o, x, y }) => <button key={o.id} type="button" className="gb-schild" style={setz(x, y)} data-z={o.zustand} {...oid(o.id)} onClick={() => (wahl === o.id ? schliessen() : waehle(o.id))} title={o.name}>
                      <b>{o.schild || o.name}</b><span><i aria-hidden="true">{ZEICHEN[o.zustand]}</i>{o.kurz || o.grund || ZUSTAND_WORT[o.zustand]}</span><em className="el-sr">{`${ARTEN[o.art][0]}, ${ZUSTAND_WORT[o.zustand]}`}</em></button>)}
                    {r.gruppe && <button type="button" className="gb-schild gb-gruppe" style={setz(r.gruppe.x, r.gruppe.y)} {...oid(`gruppe:${r.id}`)} onClick={() => (offen === r.id ? waehle(r.id) : raumOeffnen(r.id))}><b>{`+ ${r.gruppe.objekte.length} weitere`}</b><span>{offen === r.id ? "alle in der Liste" : "Raum ganz öffnen"}</span></button>}
                  </div>)}
                  {ort.nach && <Tor n={ort.nach} aus style={setz(plan.X + 2.7, PFAD_Y, 0)} hin={hin}><small>Ausgang, weiter zu</small>{ort.nach.titel}</Tor>}
                </div>
              </div>
              {F && <Fiche F={F} je={je} wahlRaum={F.raum && raeume.find((r) => r.id === F.id).objekte.length > 4 ? { offen: offen === F.id, um: () => setOffen(offen === F.id ? null : F.id) } : null} onWahl={waehle} onZiel={onZiel} zu={schliessen} vorher={vorher} oeffnen={schirmOeffnen} kopfRef={fkopf} zusatz={typeof ficheZusatz === "function" ? ficheZusatz(F) : null} />}
            </div>}
          <div className="el-fuss">
            {M.kette && <ol className="el-sr" aria-label="Weg der Stunde in dieser Woche">{M.kette.map((g) => <li key={g.name}>{`${g.name}: ${g.text}`}</li>)}</ol>}
            {(M.hinweise || []).map((h) => <p key={h}>{h}</p>)}
            {ng.length > 0 && <p>{`Nicht gelesen: ${ng.join(", ")}.`}</p>}
            {typeof gestern === "function" && <button type="button" className="gb-gestern" onClick={gestern}>Alle bisherigen Angaben zu diesem Ort</button>}
            {standZusatz}
          </div>
        </div>
      </div>
    </section>
  );
}
