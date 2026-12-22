// ============================================================
//  PLANSPIEL 1222 · bild/ — LA SCÈNE : le Regelkreis au-dessus, la Kette der Stunde au centre (l'artère), les 8 Bedingungen
//  dessous. Les points sont de vrais boutons posés par une grille : deux étiquettes ne peuvent pas se recouvrir. Le dessin
//  (voie, pertes, conduites, boucle) est tracé derrière, à partir des places MESURÉES ; il n'a pas de texte à lui seul.
//  Tout ce qui est dessiné est une mesure ou une relation du concept (§2) ; pas de décor.
// ============================================================
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { PROFIL_NAME, std, wert, uhr, zustandWort, NICHT } from "./modell.js";
import { arterie, bogen } from "./geometrie.js";

const gleich = (a, b) => { const k = Object.keys(a), l = Object.keys(b); return k.length === l.length && k.every((x) => b[x] && ["x", "y", "w", "h"].every((c) => Math.abs(a[x][c] - b[x][c]) < 0.5)); };

/** Les places des points dans la scène, remesurées à chaque changement de taille. */
function useOrte(ref, schluessel) {
  const [orte, setOrte] = useState({});
  const messen = useCallback(() => {
    const el = ref.current; if (!el) return; const r = el.getBoundingClientRect(), o = { "": { x: 0, y: 0, w: r.width, h: r.height } };
    el.querySelectorAll("[data-ort]").forEach((n) => { const b = n.getBoundingClientRect(); o[n.dataset.ort] = { x: b.left - r.left, y: b.top - r.top, w: b.width, h: b.height }; });
    setOrte((alt) => (gleich(alt, o) ? alt : o));
  }, [ref]);
  useLayoutEffect(() => {
    messen(); if (typeof ResizeObserver !== "function" || !ref.current) return undefined;
    const ro = new ResizeObserver(messen); ro.observe(ref.current); ref.current.querySelectorAll("[data-ort]").forEach((n) => ro.observe(n)); return () => ro.disconnect();
  }, [messen, ref, schluessel]);
  return orte;
}

export const Lampe = ({ z }) => <i className={`p22-lampe z-${z || "nix"}`} aria-hidden="true" />;

function Profile({ liste, stand, k, ort }) {
  return <span className="p22-profile">{liste.map((p) => {
    const P = ((stand && stand.profile) || []).find((x) => x.key === p), id = `prof.${p}`, name = PROFIL_NAME[p];
    return <button key={p} type="button" className={`p22-prof${k.wahl === id ? " an" : ""}`} data-punkt={`${id}@${ort}`} aria-pressed={k.wahl === id} aria-label={`${name}, Profil${P && P.faelle ? `, ${P.faelle} offene Fälle` : ""}`} onClick={() => k.waehlen(id)}>{name}{P && P.faelle ? <b>{P.faelle}</b> : null}</button>;
  })}</span>;
}
function Punkte({ punkte, k }) {
  if (!punkte.length) return null;
  const mehr = punkte.length > 3 ? punkte.length - 2 : 0, zeige = mehr ? punkte.slice(0, 2) : punkte;
  return <span className="p22-dinge">{zeige.map((p) => <button key={`${p.teil}.${p.id}`} type="button" className={`p22-ding z-${p.zustand || "nix"}`} title={p.text || undefined} onClick={() => (p.klick ? p.klick(k) : k.oeffnen(p.ziel || p.id))}><Lampe z={p.zustand} />{p.titel}</button>)}
    {mehr ? <button type="button" className="p22-ding" onClick={() => k.waehlen(punkte[0].an)}>+ {mehr} weitere</button> : null}</span>;
}

export default function Karte({ k, modell, zusatz, stand, kacheln = null }) {
  const ref = useRef(null), { glieder, bedingungen, kreis } = modell, schmal = k.schmal, lies = (t) => (k.liest && t === NICHT ? "wird gelesen" : t);
  const orte = useOrte(ref, `${schmal}|${modell.P ? modell.P.id : ""}|${glieder.length}|${zusatz.punkte.length}`);
  const an = (id) => zusatz.punkte.filter((p) => p.an === id);
  const linien = k.linien, rel = useMemo(() => new Set(linien.flatMap((l) => [l.von, l.nach])), [linien]);
  const klasse = (id, z) => `z-${z || "nix"}${k.wahl === id ? " an" : ""}${rel.size && !rel.has(id) && k.wahl !== id ? " leise" : rel.has(id) ? " mit" : ""}`;

  return <div ref={ref} className={`p22-karte${schmal ? " schmal" : ""}`} data-karte>
    <Zeichnung orte={orte} modell={modell} schmal={schmal} linien={linien} />
    <section className="p22-kreis" aria-label="Der Regelkreis">
      <h3 className="p22-ebene">Regelkreis<small>vergleicht, entscheidet, handelt</small></h3>
      <ol>{kreis.map((e) => <li key={e.id} className={`p22-e e-${e.id}${e.dazu ? " dazu" : ""}`}>
        <button type="button" data-ort={e.id} className={`p22-kn ${klasse(e.id, e.zustand)}`} aria-pressed={k.wahl === e.id} onClick={() => k.waehlen(e.id, e.ziel)}>
          <span>{e.name}</span><b className={e.wert === NICHT ? "nix" : ""}>{lies(e.wert)}</b><small>{e.text}</small></button>
        {e.profile.length ? <Profile liste={e.profile} stand={stand} k={k} ort={e.id} /> : <span />}<Punkte punkte={an(e.id)} k={k} /></li>)}</ol>
    </section>
    <section className="p22-kette" aria-label="Die Kette der Stunde">
      <h3 className="p22-ebene">Kette der Stunde<small>Die Breite der Bahn sind die Stunden. Was abfällt, ist verloren.</small></h3>
      {modell.kacheln[0].zustand ? <p className="p22-gesamt"><b>{modell.kacheln[0].wert}</b> {modell.kacheln[0].text}</p> : null}
      <ol>{glieder.map((g) => <li key={g.id} className={`p22-g${g.engpass ? " engpass" : ""}`}>
        <button type="button" data-ort={g.id} className={`p22-kn ${klasse(g.id, g.zustand)}`} aria-pressed={k.wahl === g.id} onClick={() => k.waehlen(g.id)}
          aria-label={`${g.nr}. ${g.label}: ${wert(g.messung.ist, g.messung.einheit)}${g.messung.geschaetzt ? " (geschätzt)" : ""}${g.messung.soll != null ? `, Soll ${wert(g.messung.soll, g.messung.einheit)}` : ""}${g.verlustStunden ? `, ${std(g.verlustStunden)} gehen hier verloren` : ""}, ${zustandWort(g.zustand)}${g.engpass ? ", Engpass" : ""}`}>
          {g.engpass ? <em className="p22-eng">Engpass</em> : null}
          <span><i>{g.nr}</i>{g.label}</span><b className={g.messung.ist == null ? "nix" : ""}>{lies(wert(g.messung.ist, g.messung.einheit))}</b>
          <small>{g.messung.soll == null ? (g.nr === 1 ? "Start der Kette" : "ohne Soll") : `Soll ${wert(g.messung.soll, g.messung.einheit)}`}{g.messung.geschaetzt ? " · geschätzt" : ""}</small>
          <small className="p22-quelle" title={g.messung.istQuelle || undefined}>{g.messung.ist == null ? g.messung.nichtGelesen : `${g.messung.istQuelle}${uhr(g.messung.istZeit) ? ` · ${uhr(g.messung.istZeit)}` : ""}`}</small></button>
        <span className="p22-bahn" data-ort={`bahn${g.nr}`} aria-hidden="true" />
        <span className="p22-ab">{g.verlustStunden > 0 ? <span className="p22-verlust" data-ort={`verlust${g.nr}`}>−{std(g.verlustStunden)}</span> : null}{g.offenStunden > 0 ? <span className="p22-offen">{std(g.offenStunden)} offen</span> : null}</span>
        <Profile liste={g.profile} stand={stand} k={k} ort={g.id} /><Punkte punkte={an(g.id)} k={k} /></li>)}</ol>
    </section>
    {kacheln}
    <section className="p22-bed" aria-label="Die 8 Bedingungen">
      <h3 className="p22-ebene">8 Bedingungen<small>Ohne sie läuft keine Stunde.</small></h3>
      <ul>{bedingungen.map((b) => <li key={b.id} className="p22-b">
        <button type="button" data-ort={b.id} className={`p22-kn ${klasse(b.id, b.zustand)}`} aria-pressed={k.wahl === b.id} onClick={() => k.waehlen(b.id)}>
          <span><Lampe z={b.zustand} />{b.label}</span>
          <b className={b.zustand == null ? "nix" : ""}>{b.zustand == null ? lies(NICHT) : b.stunden != null ? (b.stunden > 0 ? `${std(b.stunden)} blockiert` : "frei") : b.faelle != null ? (b.faelle ? `${b.faelle} ${b.faelle === 1 ? "Fall" : "Fälle"} offen` : "frei") : zustandWort(b.zustand)}</b></button>
        <Profile liste={b.profile} stand={stand} k={k} ort={b.id} /><Punkte punkte={an(b.id)} k={k} /></li>)}</ul>
    </section>
  </div>;
}

function Zeichnung({ orte, modell, schmal, linien }) {
  const g = orte[""]; if (!g || !orte.bahn1 || !orte.soll) return null;
  const bahn = modell.glieder.map((x) => orte[`bahn${x.nr}`]), b1 = bahn[0];
  const zellen = bahn.map((b, i) => (schmal ? { a0: i ? (bahn[i - 1].y + bahn[i - 1].h + b.y) / 2 : b.y, a1: bahn[i + 1] ? (b.y + b.h + bahn[i + 1].y) / 2 : b.y + b.h } : { a0: b.x, a1: b.x + b.w }));
  const quer = schmal ? b1.w : b1.h, q0 = schmal ? b1.x : b1.y + quer * 0.06, dicke = quer * (schmal ? 0.8 : 0.72);
  const A = arterie({ zellen, fluss: modell.glieder.map((x) => x.fluss), q0, dicke, hoch: schmal, ende: q0 + quer * (schmal ? 0.95 : 0.98) });
  const oben = (id) => ({ x: orte[id].x + orte[id].w / 2, y: orte[id].y }), unten = (id) => ({ x: orte[id].x + orte[id].w / 2, y: orte[id].y + orte[id].h });
  const links = (id) => ({ x: orte[id].x, y: orte[id].y + orte[id].h / 2 }), rechts = (id) => ({ x: orte[id].x + orte[id].w, y: orte[id].y + orte[id].h / 2 });
  const ebene = (id) => (/^bed\./.test(id) ? 2 : /^g\d$/.test(id) ? 1 : 0), fuss = (id) => (/^g\d$/.test(id) && A.rand.length ? { x: orte[id].x + orte[id].w / 2, y: A.rand[+id[1] - 1] + 4 } : unten(id));   // un maillon finit au bord de la voie
  const W = [];   // la boucle et les conduites, en largeur seulement (au téléphone : l'ordre de lecture et les relations au toucher)
  if (!schmal) {
    const q = (v, n, art) => W.push({ key: `${v}-${n}`, art, d: `M${rechts(v).x + 2} ${rechts(v).y}L${links(n).x - 7} ${links(n).y}` });
    q("soll", "summe", "ziel"); q("summe", "regler", "ziel"); q("regler", "stell", "ziel"); q("stoerung", "voraus", "dazu");
    // vers la chaîne : les Stellglieder agissent sur la voie, les Störungen la frappent ; le Beobachter la lit au bout
    const kopf = orte.g4.y; [["stell", "stell", "g4"], ["stoerung", "stoer", "g5"]].forEach(([v, art, n]) => { const p = unten(v); W.push({ key: `${v}-kette`, art, d: `M${p.x} ${p.y + (v === "stell" ? 38 : 3)}L${p.x} ${(orte[n] || { y: kopf }).y - 8}` }); });
    W.push({ key: "kette-beob", art: "dazu", d: `M${unten("beobachter").x} ${orte.g7.y - 3}L${unten("beobachter").x} ${unten("beobachter").y + 8}` });
    // retours au-dessus : Beobachter → Σ (le Ist revient), Vorausschau → Regler (agir avant)
    const y1 = orte.soll.y - 24, y2 = orte.soll.y - 12, rueck = (v, n, y, art) => { const a = oben(v), z = oben(n); W.push({ key: `${v}-${n}`, art, d: `M${a.x} ${a.y - 2}L${a.x} ${y + 8}Q${a.x} ${y} ${a.x - 8} ${y}L${z.x + 8} ${y}Q${z.x} ${y} ${z.x} ${y + 8}L${z.x} ${z.y - 7}` }); };
    rueck("beobachter", "summe", y1, "rueck"); rueck("voraus", "regler", y2, "dazu");
    // les 8 conditions : une conduite chacune vers la barre commune, trois montées vers les maillons des Schichten (2, 3, 4)
    const yb = Math.min(...modell.bedingungen.map((b) => orte[b.id].y)) - 20;
    modell.bedingungen.forEach((b) => { const p = oben(b.id); W.push({ key: b.id, art: `rohr z-${b.zustand || "nix"}`, d: `M${p.x} ${p.y - 1}L${p.x} ${yb}` }); });
    const xs = modell.bedingungen.map((b) => oben(b.id).x); W.push({ key: "barre", art: "rohr", d: `M${Math.min(...xs)} ${yb}L${Math.max(...xs)} ${yb}` });
    [2, 3, 4].forEach((n) => { const b = orte[`bahn${n}`], li = b.x + b.w - 9; W.push({ key: `steig${n}`, art: "rohr steig", d: `M${li} ${yb}L${li} ${A.rand[n - 1] + 1}` }); });
  }
  return <svg className="p22-svg" width={g.w} height={g.h} viewBox={`0 0 ${g.w} ${g.h}`} aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="p22-gold" gradientUnits="userSpaceOnUse" {...(schmal ? { x1: q0, y1: 0, x2: q0 + dicke, y2: 0 } : { x1: 0, y1: q0, x2: 0, y2: q0 + dicke })}><stop offset="0" stopColor="#FFE3A8" /><stop offset=".5" stopColor="#FFC65C" /><stop offset="1" stopColor="#C98A2B" /></linearGradient>
      <linearGradient id="p22-rot" x1="0" y1="0" x2={schmal ? "1" : "0"} y2={schmal ? "0" : "1"}><stop offset="0" stopColor="#FF6B5E" /><stop offset="1" stopColor="#FF6B5E" stopOpacity=".15" /></linearGradient>
      <pattern id="p22-weg" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#7A5B22" /><rect width="3" height="8" fill="#B98A3A" /></pattern>
      {["ziel", "dazu", "rueck", "stell", "stoer", "bezug"].map((a) => <marker key={a} id={`p22-pf-${a}`} className={`pf-${a}`} viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L8 4L0 8Z" /></marker>)}
    </defs>
    {W.map((w) => <path key={w.key} className={`w-${w.art}`} d={w.d} markerEnd={/rohr/.test(w.art) ? undefined : `url(#p22-pf-${w.art})`} />)}
    {A.verluste.map((v) => <path key={`v${v.nr}`} className="b-verlust" d={v.d} />)}
    {A.baender.map((b) => <path key={`${b.nr}${b.art}`} className={`b-${b.art}`} d={b.d} />)}
    {A.voll ? modell.glieder.filter((x) => x.fluss.gelesen && x.fluss.ist > 0).map((x) => { const z = zellen[x.nr - 1], m = q0 + ((x.fluss.ist / A.voll) * dicke) / 2; return <path key={`s${x.nr}`} className="b-strom" d={schmal ? `M${m} ${z.a0}L${m} ${z.a1}` : `M${z.a0} ${m}L${z.a1} ${m}`} />; }) : null}
    {A.soll.map((s) => <path key={`o${s.nr}`} className="b-soll" d={s.d} />)}
    {linien.map((l, i) => { if (!orte[l.von] || !orte[l.nach]) return null; const st = !schmal && ebene(l.von) !== ebene(l.nach);   // d'une bande à l'autre : par le haut et le bas ; dans la même : par les côtés
      const [a, z] = st ? (ebene(l.von) < ebene(l.nach) ? [fuss(l.von), oben(l.nach)] : [oben(l.von), fuss(l.nach)]) : schmal ? [links(l.von), links(l.nach)] : orte[l.nach].x > orte[l.von].x ? [rechts(l.von), links(l.nach)] : [links(l.von), rechts(l.nach)];
      if (schmal) { const x = Math.min(a.x, z.x) - 7; return <path key={`l${i}`} className={`w-bezug${l.gestrichelt ? " str" : ""}`} d={`M${a.x} ${a.y}L${x} ${a.y}L${x} ${z.y}L${z.x - 2} ${z.y}`} />; }
      return <path key={`l${i}`} className={`w-bezug${l.gestrichelt ? " str" : ""}`} d={bogen(a, z, st)} markerEnd="url(#p22-pf-bezug)" />; })}
  </svg>;
}
