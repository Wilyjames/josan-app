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
import { LEER_WORT, inhaltText, leerText, nichtGelesenText, raeumeVon, rolleVon, zahlWort, zeileText, ARTEN, ZUSTAND_WORT } from "../_vertrag.js";
import { zumZeichnen } from "../uebernehmen.js";
import { breiteBei, ganzFaktor, grundriss, PFAD_Y, RAND_OBEN, RAND_UNTEN, TIEFE, WAND } from "./geometrie.js";
import { dingKasten, KOPF, naechstesDing, raumKaesten, schilderSetzen } from "./schilder.js";
import { Gebaeude } from "./Gebaeude.jsx";
import { Fiche } from "./Fiche.jsx";
import { BAU_CSS } from "./stil.js";
import { beiRueckkehr, ortGemerkt, ortMerken, rueckkehrFertig, schirmOeffnen, vorgemerktFuer, vorgemerktGenommen } from "../../../../host/rueckweg1222.js";

const K_MIN = 0.12, K_MAX = 1.8;   // à l'arrivée : le bâtiment dans toute sa largeur ; au téléphone, un étage par pièce, le chemin descend
const ZEICHEN = { blockiert: "!", offen: "○", ohne: "?", ok: "✓" };
const std = (h) => `${h.toLocaleString("de-DE")} Std.`;

/** La fiche d'une pièce : ce qui s'y fait, ce qui s'y trouve, ce qui bloque. */
function raumFiche(r, alle) {
  const z = (w) => r.objekte.filter((o) => o.zustand === w);
  // une porte fermée : chaque arrêt, sa cause et le rôle qui l'ouvre
  const punkte = r.halt ? r.halt.objekte.slice(0, 6).map((o) => ({ id: o.id, titel: `${o.schild || o.name}: ${o.kurz || o.grund}`, ursache: o.grund && o.grund !== o.kurz ? o.grund : null, zustaendig: rolleVon(o) || "nicht eingetragen", frist: o.frist, stunden: o.stunden, schwere: "blockiert", ding: o.id })) : [];
  return { id: r.id, titel: r.name, unter: `Raum ${r.nr} von ${alle}`, raum: true, zustand: r.zu ? "blockiert" : z("offen").length ? "offen" : "ok", kurz: r.objekte.length ? inhaltText(r) : leerText(r), punkte, mehr: r.halt && r.halt.objekte.length > 6 ? r.halt.objekte.length - 6 : 0, bedingungen: [], gesten: [], weg: null, innen: null,
    fragen: [...(r.text ? [{ frage: "Was passiert hier?", antwort: [r.text] }] : []), { frage: "Was steht hier?", antwort: [r.objekte.length ? inhaltText(r) : leerText(r)] },
      ...(r.objekte.length ? [{ frage: "Wie weit ist es?", antwort: ["blockiert", "offen", "ohne", "ok"].filter((w) => z(w).length).map((w) => `${z(w).length} ${ZUSTAND_WORT[w]}`) }] : []),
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
  // l'objet choisi dans la ville (host/rueckweg1222.js#objektVormerken) reste choisi quand le toit s'ouvre ; il mène à la pièce où il attend
  const [mit] = useState(() => (M ? vorgemerktFuer(M) : null));
  const [wahl, setWahl] = useState(() => (mit ? mit : merk && kennt(merk.id) ? merk.id : !merk && M && kennt(M.start) ? M.start : null));
  const [offen, setOffen] = useState(() => (!mit && merk && merk.raum) || null);
  const [beruehrt, setBeruehrt] = useState(!!merk || !!mit);   // rien touché encore : le bâtiment tel qu'il s'ouvre
  const [k, setK] = useState(null);   // null = à la taille du cadre
  const [breite, setBreite] = useState(0), [weite, setWeite] = useState(0), [hoch, setHoch] = useState(0);
  const huelle = useRef(null), rahmen = useRef(null), fkopf = useRef(null), sprung = useRef(false), zug = useRef(null), finger = useRef(null), striche = useRef(null);

  const schmal = breite > 0 && breite < 768, hochkant = breite > 0 && breite < 560;   // la largeur de toute la vue : une fiche ouverte à côté ne fait pas un téléphone
  const plan = useMemo(() => grundriss(raeume, offen, { hochkant }), [raeume, offen, hochkant]);
  const ganz = useMemo(() => (weite ? ganzFaktor(plan, weite, schmal ? Infinity : Math.max(480, 0.92 * window.innerHeight)) : 1), [plan, weite, schmal]);
  const alles = useMemo(() => (weite && hochkant && hoch ? ganzFaktor(plan, weite, hoch) : ganz), [plan, weite, hochkant, hoch, ganz]);   // « Ganz » : tous les étages d'un coup
  const faktor = k || (!weite ? 1 : schmal ? (!hochkant && beruehrt && (wahl || offen) ? Math.max(ganz, 0.88) : ganz) : offen ? Math.max(ganz, 1) : ganz);
  // le bâtiment au milieu du cadre : la place qui reste est partagée des deux côtés
  const voll = { b: Math.max(weite, breiteBei(plan, faktor)), h: Math.max(schmal ? hoch : 0, plan.hoehe * faktor + RAND_OBEN + RAND_UNTEN) };
  const rx = Math.max(0, (voll.b - breiteBei(plan, faktor)) / 2), ry = (hochkant ? 6 : RAND_OBEN) + Math.max(0, (voll.h - plan.hoehe * faktor - RAND_OBEN - RAND_UNTEN) / 2);
  const schluessel = M ? `${ort.schluessel}|${M.kw || ""}` : null;

  // où se tient chaque id : à sa place, dans un groupe, ou (stufe null) chez ceux qui le portent
  const orte = useMemo(() => {
    const m = new Map();
    for (const r of plan.raeume) { for (const s of r.sichtbar) m.set(s.o.id, { x: s.x, y: s.y, id: s.o.id }); for (const g of r.gruppen) for (const o of g.objekte) m.set(o.id, { x: g.x, y: g.y, id: g.id, auf: g.art ? `${r.id}|${g.art}` : r.id }); }
    return m;
  }, [plan]);
  const V = useMemo(() => {
    const ids = new Set(), linien = [], o = je.get(wahl), raum = raeume.find((r) => r.id === wahl);
    if (raum) { ids.add(raum.id); for (const r of plan.raeume) if (r.id === raum.id) for (const g of r.gruppen) ids.add(g.id); for (const x of raum.objekte) ids.add(x.id); }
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
    const [auf, art] = (offen || "").split("|"), teile = plan.raeume.filter((x) => x.id === id), r = teile[0];
    // une sorte dépliée : on va à ses objets, pas au premier groupe
    const neu = art && auf === id ? teile.flatMap((x) => x.sichtbar).find((q) => q.o.art === art) : null, p = orte.get(id) || neu || (r ? { x: (r.x0 + r.x1) / 2, y: TIEFE / 2 } : null); if (!p) return;
    const [x, y] = plan.pt(p.x, p.y); R.scrollLeft = x * f + rx - R.clientWidth / 2; R.scrollTop = y * f + ry - R.clientHeight / 2 - 10;
    if (seite && schmal && huelle.current.closest) {   // téléphone : le dessin sous la barre, la fiche dessous
      const h = huelle.current.closest(".pli"), q = huelle.current.closest(".pli-rumpf"), l = huelle.current.parentElement.querySelector(".pi-leiste");
      if (h && h.scrollIntoView) h.scrollIntoView({ block: "end" });
      if (q) q.scrollTop += R.getBoundingClientRect().top - q.getBoundingClientRect().top - (l ? l.offsetHeight : 0) - 16;
    }
  }, [faktor, plan, orte, schmal, rx, ry, offen]);

  useEffect(() => { if (M && mit) vorgemerktGenommen(M); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (M) ortMerken({ kw: schluessel, id: wahl, raum: offen }); }, [M, schluessel, wahl, offen]);
  useLayoutEffect(() => {
    const e = rahmen.current; if (!e) return undefined;
    const m = () => { setBreite(huelle.current ? huelle.current.clientWidth : e.clientWidth); setWeite(e.clientWidth); setHoch(e.clientHeight); }; m();
    if (typeof ResizeObserver !== "function") return undefined;
    const o = new ResizeObserver(m); o.observe(e); return () => o.disconnect();
  }, []);
  // au début : la première chose arrêtée (sinon l'entrée) ; ensuite, ce qu'on touche
  const anfang = useRef(false);
  useEffect(() => { if (!weite) return; if (wahl) zeige(wahl, beruehrt); else if (!anfang.current) { const b = M && M.objekte.find((o) => o.zustand === "blockiert" && orte.has(o.id)); if (b && voll.b > weite + 1) zeige(b.id, false); } anfang.current = true; }, [wahl, weite, offen]);   // eslint-disable-line react-hooks/exhaustive-deps
  // à l'ouverture, le haut du bâtiment (Zurück, titre, Einstellen) est à l'écran, même si la ville avait défilé
  useEffect(() => { const h = huelle.current && huelle.current.closest ? huelle.current.closest(".pli") : null; if (!merk && h && h.scrollIntoView) { const o = h.getBoundingClientRect().top; if (o < 64 || o > window.innerHeight / 2) h.scrollIntoView({ block: "start" }); } }, []);   // eslint-disable-line react-hooks/exhaustive-deps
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

  // bâtiment entier : l'étiquette entière pour ce qui est arrêté ou attend ; le reste, son signe (toucher, survol ou zoom l'ouvre)
  const nah = hochkant ? faktor >= 0.45 : faktor > ganz + 0.03 && faktor >= 0.8;
  const zeigtVoll = (o) => nah || o.zustand === "blockiert" || o.zustand === "offen" || (!!wahl && V.ids.has(o.id));
  // la place de chaque étiquette, une fois sa taille connue : jamais sur un autre objet, un meuble, un nom de pièce ou une autre étiquette
  const setzen = () => {
    const h = huelle.current, brett = h && h.querySelector(".gb-plan"); if (!brett || !weite) return;
    const B = brett.getBoundingClientRect(), kasten = (e) => { const b = e.getBoundingClientRect(); return { l: b.left - B.left, r: b.right - B.left, o: b.top - B.top, u: b.bottom - B.top }; };
    const ort2 = (x, y, z = 0) => { const [a, b] = plan.pt(x, y, z); return [a * faktor + rx, b * faktor + ry]; };
    for (const e of h.querySelectorAll(".gb-tor")) { e.style.marginLeft = ""; e.style.marginTop = ""; const b = kasten(e); e.style.marginLeft = b.l < 4 ? `${(4 - b.l).toFixed(1)}px` : b.r > voll.b - 4 ? `${(voll.b - 4 - b.r).toFixed(1)}px` : ""; }   // les deux portes restent dans le cadre
    // une porte ne passe pas sous le numéro d'une pièce : elle s'écarte du plus court chemin, 1 rem au plus
    const nummern = [...h.querySelectorAll(".gb-raum")].map(kasten);
    for (const e of h.querySelectorAll(".gb-tor")) { const b = kasten(e), n = nummern.find((x) => b.l < x.r && b.r > x.l && b.o < x.u && b.u > x.o); if (!n) continue; const runter = n.u - b.o + 2, hoch = n.o - b.u - 2, ab = runter < -hoch ? runter : hoch; if (Math.abs(ab) <= 16) e.style.marginTop = `${ab.toFixed(1)}px`; }
    const namen = [...h.querySelectorAll(".gb-raum,.gb-tor")].map(kasten), fest = [...namen], liste = [];   // bâtiment tout petit : un signe replié ne couvre jamais une porte ni un numéro (l'objet dessous reste à toucher)
    for (const r of plan.raeume) {
      fest.push(...raumKaesten(r, ort2, faktor));
      for (const s of [...r.sichtbar, ...r.gruppen]) fest.push(dingKasten(...ort2(s.x, s.y), faktor, s.o ? s.o.id : s.id));
    }
    const alle = [...h.querySelectorAll(".gb-schild")]; alle.forEach((e) => { e.removeAttribute("data-eng"); e.style.transform = ""; e.style.visibility = ""; });
    const wo = new Map(); for (const r of plan.raeume) { for (const s of r.sichtbar) wo.set(s.o.id, { ...s, rang: s.o.id === wahl ? -1 : ["blockiert", "offen"].indexOf(s.o.zustand) < 0 ? 3 : s.o.zustand === "blockiert" ? 0 : 1 }); for (const g of r.gruppen) wo.set(g.id, { ...g, rang: 2 }); if (r.zu && r.letzter) wo.set(`tuer:${r.id}`, { x: r.x1, y: PFAD_Y, rang: 0.5 }); }
    for (const e of alle) { const s = wo.get(e.getAttribute("data-oid")); if (!s) continue; const [x, y] = ort2(s.x, s.y); if (e.hasAttribute("data-kurz")) { const b = kasten(e); fest.push(b); } else liste.push({ e, id: e.getAttribute("data-oid"), x, y, b: e.offsetWidth, h: e.offsetHeight, rang: s.rang }); }
    const platz = schilderSetzen(liste, fest, voll, faktor, faktor < 0.5 && !hochkant ? 260 : hochkant ? 110 : 170), d = [];
    for (const s of liste) { const p = platz.get(s.id); if (!p) { if (s.id.startsWith("tuer:")) { s.e.style.visibility = "hidden"; continue; } s.e.setAttribute("data-eng", ""); if (faktor < 0.5) { const b = kasten(s.e); if (namen.some((x) => b.l < x.r && b.r > x.l && b.o < x.u && b.u > x.o)) s.e.style.visibility = "hidden"; } continue; } s.e.style.transform = `translate(${(p.l - s.x).toFixed(1)}px,${(p.o - s.y).toFixed(1)}px)`; if (p.strich && (!wahl || V.ids.has(s.id))) d.push(`M${p.strich.map((q) => q.map((n) => n.toFixed(1)).join(" ")).join("L")}`); }
    if (striche.current) striche.current.setAttribute("d", d.join(""));
  };
  useLayoutEffect(() => { if (M) setzen(); });
  useEffect(() => { let da = true; if (typeof document !== "undefined" && document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (da && huelle.current) setHoch((x) => x + 0.01); }); return () => { da = false; }; }, []);

  if (!M) return null;
  const raumOeffnen = (id, art = null) => { setBeruehrt(true); setOffen(art ? `${id}|${art}` : id); sprung.current = false; setWahl(id); };
  const waehle = (id) => { const o = orte.get(id); if (o && o.auf) setOffen(o.auf); setBeruehrt(true); sprung.current = true; setWahl(id); };
  const schliessen = () => { const alt = wahl; setWahl(null); const p = orte.get(alt), e = finde(p ? p.id : alt); if (e) e.focus({ preventScroll: true }); };
  const hinaus = (pfad) => schirmOeffnen(pfad, M.ort && M.ort.titel ? { titel: M.ort.titel } : {});
  const vorher = () => ortMerken({ kw: schluessel, id: wahl, raum: offen });
  const zoom = (f) => { const R = rahmen.current, neu = Math.min(K_MAX, Math.max(K_MIN, f)); const mx = R ? (R.scrollLeft + R.clientWidth / 2 - rx) / faktor : 0, my = R ? (R.scrollTop + R.clientHeight / 2 - ry) / faktor : 0; setK(neu); if (R) requestAnimationFrame(() => { R.scrollLeft = mx * neu - R.clientWidth / 2; R.scrollTop = my * neu + RAND_OBEN - R.clientHeight / 2; }); };
  const abstand = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  const ziehen = {   // souris : on tire le plan ; doigts : le cadre défile seul, deux doigts zooment
    onPointerDown: (e) => { rueckkehrFertig(); if (e.pointerType === "mouse" && e.button === 0 && !(e.target.closest && e.target.closest("button"))) zug.current = { x: e.clientX, y: e.clientY, l: rahmen.current.scrollLeft, t: rahmen.current.scrollTop }; },
    onPointerMove: (e) => { const z = zug.current; if (!z) return; rahmen.current.scrollLeft = z.l - (e.clientX - z.x); rahmen.current.scrollTop = z.t - (e.clientY - z.y); if (Math.abs(e.clientX - z.x) + Math.abs(e.clientY - z.y) > 6) z.weit = true; },
    onPointerUp: () => { setTimeout(() => { zug.current = null; }, 0); }, onPointerLeave: () => { zug.current = null; },
    onClickCapture: (e) => { if (zug.current && zug.current.weit) { e.stopPropagation(); e.preventDefault(); } },
    onTouchStart: (e) => { if (e.touches.length === 2) finger.current = { d: abstand(e.touches), k: faktor }; }, onTouchMove: (e) => { if (finger.current && e.touches.length === 2) zoom(finger.current.k * (abstand(e.touches) / finger.current.d)); }, onTouchEnd: () => { finger.current = null; },
  };

  const halte = M.objekte.filter((o) => o.zustand === "blockiert" && o.stufe), hier = halte.findIndex((o) => o.id === wahl);
  const reihe = plan.raeume.flatMap((r) => [...r.gruppen.map((g) => ({ x: g.x, id: g.id })), ...r.sichtbar.map((s) => ({ x: s.x, id: s.o.id }))].sort((a, b) => a.x - b.x).map((s) => s.id));
  const taste = (e) => {
    rueckkehrFertig();
    if (e.key === "Escape" && wahl) { e.preventDefault(); e.stopPropagation(); schliessen(); return; }
    const da = e.target.closest ? e.target.closest(".gb-schild,.gb-raum") : null; if (!da || !/^Arrow/.test(e.key)) return;
    // les flèches suivent le chemin : droite/gauche d'un objet au suivant, haut/bas d'une pièce à l'autre
    const id = da.getAttribute("data-oid"), vor = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1, raumzug = e.key === "ArrowUp" || e.key === "ArrowDown";
    const l = raumzug ? raeume.map((r) => r.id) : reihe, jetzt = raumzug ? raeume.findIndex((r) => r.id === id || id.startsWith(`gruppe:${r.id}:`) || `tuer:${r.id}` === id || r.objekte.some((o) => o.id === id)) : l.indexOf(id);
    const z = raumzug || jetzt >= 0 ? l[jetzt + vor] : (() => { const r = plan.raeume.find((x) => x.id === id), s = r && [...r.sichtbar]; return s && s.length ? s[0].o.id : null; })();
    if (!z) return; e.preventDefault(); const el = finde(z); if (el) { el.focus({ preventScroll: true }); zeige(z); }
  };
  const oid = (id) => ({ "data-oid": id, "data-an": !wahl || V.ids.has(id) ? "" : undefined, "aria-pressed": wahl === id });
  const setz = (x, y, z = 0) => { const [a, b] = plan.pt(x, y, z); return { left: `${(a * faktor + rx).toFixed(1)}px`, top: `${(b * faktor + ry).toFixed(1)}px` }; };
  /** Au téléphone, l'étage porte son nom du côté où le chemin ne passe pas ; sinon au-dessus du mur. */
  const raumOrt = (r) => (hochkant ? { top: `${(r.oben * faktor + ry + 4).toFixed(1)}px`, ...(r.spiegel ? { left: "4px" } : { right: "4px" }) } : setz(r.x0 + 0.15, 0, WAND));
  /** Un doigt à côté d'un petit signe : le plus proche s'ouvre (même règle que la ville, 14 points au plus). */
  const tippen = (e) => {
    if (e.target.closest && e.target.closest("button,.gb-ding")) return;
    const id = naechstesDing(e.clientX, e.clientY, [...huelle.current.querySelectorAll(".gb-ding")].map((g) => ({ id: g.getAttribute("data-ding"), k: g.querySelector(".gb-ring").getBoundingClientRect() })));
    if (!id) return; e.stopPropagation(); const g = plan.raeume.flatMap((r) => r.gruppen.map((q) => ({ ...q, raum: r.id }))).find((q) => q.id === id); if (g) raumOeffnen(g.raum, g.art); else waehle(id);
  };
  const fil = Array.isArray(pfad) ? pfad.filter((p, i) => i === pfad.length - 1 || p.titel !== pfad[i + 1].titel) : pfad;
  const [, satz, mehr] = /^(.*?[^.]\.) (?=[A-ZÄÖÜ0-9])(.*)$/.exec(M.antwort || "") || [null, M.antwort || M.frage, null];   // la réponse d'abord, le détail dessous
  const ng = nichtGelesenText(M), hin = (n) => () => { if (typeof onZiel === "function") onZiel(n.ziel); };

  return (
    <section className="pi-innen" data-thema={thema === "dunkel" || thema === "hell" ? thema : undefined} data-nacht={nacht ? "" : undefined} aria-label={`Innen: ${ort.titel}`} data-einsatzmodell="">
      <style>{innenCss()}{BAU_CSS}</style>
      <div className="pi-rahmen">
        {leiste && <Leiste pfad={fil} titel={ort.titel} onZiel={onZiel} onZurueck={onZurueck} aktionen={aktionen} kw={M.kw} />}
        <div className="el" ref={huelle} data-wahl={wahl ? "" : undefined} data-klein={faktor < 0.8 ? "" : undefined} data-winzig={faktor < 0.5 ? "" : undefined} data-schmal={schmal ? "" : undefined} data-hochkant={hochkant ? "" : undefined} onKeyDown={taste}>
          <header className="el-kopf"><div><p>{M.frage}</p><h2>{satz}</h2>{mehr && <p>{mehr}</p>}</div>
            <div className="gb-werkzeug">
              {halte.length > 0 && <button type="button" className="gb-halt" onClick={() => waehle(halte[(hier + 1) % halte.length].id)}>{hier < 0 ? "Zum ersten Halt" : halte.length > 1 ? `Nächster Halt (${hier + 1} von ${halte.length})` : "Der einzige Halt"}</button>}
              <span className="gb-zoom" role="group" aria-label="Größe"><button type="button" aria-label="Kleiner" onClick={() => zoom(faktor / 1.25)}>−</button><button type="button" aria-pressed={Math.abs(faktor - alles) < 0.005} onClick={() => { setK(hochkant && Math.abs(faktor - alles) < 0.005 ? null : alles); requestAnimationFrame(() => { if (rahmen.current) { rahmen.current.scrollLeft = 0; rahmen.current.scrollTop = 0; } }); }}>Ganz</button><button type="button" aria-label="Größer" onClick={() => zoom(faktor * 1.25)}>+</button></span>
            </div></header>
          {M.verweigert || M.leer && M.leer.gesten || !raeume.length ? <div className="el-leer">{M.leer && M.leer.gesten ? <Fiche.Gesten gesten={M.leer.gesten} vorher={vorher} oeffnen={hinaus} /> : <p>{typeof M.leer === "string" ? M.leer : "Diesen Ort darf dein Profil nicht öffnen."}</p>}</div>
            : <div className="gb-platz" data-fiche={F ? "" : undefined}>
              <div className="gb-rahmen" ref={rahmen} tabIndex={-1} {...ziehen}>
                <div className="gb-plan" onClickCapture={schmal ? tippen : undefined} style={{ width: `${voll.b}px`, height: `${voll.h}px`, "--gb-kopf": `${(KOPF * faktor).toFixed(1)}px` }}>
                  <div className="gb-haus" style={{ left: `${rx}px`, top: `${ry}px` }}><Gebaeude plan={plan} wahl={wahl} verbunden={V.ids} linien={V.linien} k={faktor} onObjekt={waehle} onRaum={(id, auf) => (auf === undefined ? waehle(id) : raumOeffnen(id, auf))} /></div>
                  <svg className="gb-striche" width={voll.b} height={voll.h} aria-hidden="true"><path ref={striche} /></svg>
                  {ort.von && <Tor n={ort.von} style={setz(0, PFAD_Y, WAND)} hin={hin}><small>Eingang, kommt aus</small>{ort.von.titel}</Tor>}
                  {plan.raeume.map((r) => <div key={`${r.id}:${r.teil}`} role="group" aria-label={`Raum ${r.nr}: ${r.name}${r.teil ? `, Teil ${r.teil + 1}` : ""}`} style={{ display: "contents" }}>
                    {!r.teil && <button type="button" className="gb-raum" data-hoch={!hochkant && raeume.length > 8 && r.nr % 2 === 0 ? "" : undefined} style={raumOrt(r)} data-z={r.zu ? "blockiert" : undefined} data-leer={r.leerArt} {...oid(r.id)} onClick={() => (wahl === r.id ? schliessen() : waehle(r.id))}><i>{r.nr}</i><b>{r.name}</b><span data-wort={r.leerArt ? LEER_WORT[r.leerArt] : undefined}>{zeileText(r)}</span></button>}
                    {[...r.sichtbar].sort((a, b) => a.x - b.x).map(({ o, x, y }) => <button key={o.id} type="button" className="gb-schild" style={setz(x, y)} data-z={o.zustand} data-kurz={zeigtVoll(o) ? undefined : ""} {...oid(o.id)} onClick={() => (wahl === o.id ? schliessen() : waehle(o.id))}>
                      <b>{o.schild || o.name}</b><span><i aria-hidden="true">{ZEICHEN[o.zustand]}</i>{o.kurz || o.grund || ZUSTAND_WORT[o.zustand]}</span><em className="el-sr">{`${ARTEN[o.art][0]}, ${ZUSTAND_WORT[o.zustand]}`}</em></button>)}
                    {r.gruppen.map((g) => <button key={g.id} type="button" className="gb-schild gb-gruppe" style={setz(g.x, g.y)} {...oid(g.id)} onClick={() => (offen === r.id ? waehle(r.id) : raumOeffnen(r.id, g.art))}><b>{g.art ? `+ ${zahlWort(g.objekte.length, g.art)}` : `+ ${g.objekte.length} weitere`}</b><span>{offen === r.id ? "alle in der Karte" : "aufklappen"}</span></button>)}
                    {r.zu && r.letzter && <button type="button" className="gb-schild gb-tuer" style={setz(r.x1, PFAD_Y)} data-z="blockiert" {...oid(`tuer:${r.id}`)} data-an={!wahl || V.ids.has(r.id) ? "" : undefined} aria-pressed={undefined} onClick={() => waehle(r.id)}><b><i aria-hidden="true">×</i>{`Tür zu: ${r.halt.grund}${r.halt.mehr ? ` und ${r.halt.mehr} weitere` : ""}`}</b><span>{`öffnet: ${r.halt.wer.slice(0, 2).join(", ") || "nicht eingetragen"}`}</span></button>}
                  </div>)}
                  {ort.nach && <Tor n={ort.nach} aus style={setz(plan.X + 2.7, PFAD_Y, 0)} hin={hin}><small>Ausgang, weiter zu</small>{ort.nach.titel}</Tor>}
                </div>
              </div>
              {F && <Fiche key={schmal ? F.id : "fiche"} F={F} je={je} klappbar={schmal && typeof ficheZusatz !== "function"} raumName={F.raum ? null : (raeume.find((r) => r.id === F.stufe) || {}).name} ersatzSuchen={typeof M.ersatzSuchen === "function" ? M.ersatzSuchen : null} wahlRaum={F.raum && raeume.find((r) => r.id === F.id).objekte.length > 4 ? { offen: (offen || "").split("|")[0] === F.id, um: () => setOffen((offen || "").split("|")[0] === F.id ? null : F.id) } : null} onWahl={waehle} onZiel={onZiel} zu={schliessen} vorher={vorher} oeffnen={hinaus} kopfRef={fkopf} zusatz={typeof ficheZusatz === "function" ? ficheZusatz(F) : null} />}
            </div>}
          {!M.verweigert && raeume.length > 0 && (faktor < 0.5 || hochkant && !F) && <div className="gb-namen" role="group" aria-label="Räume">{raeume.map((r) => <button key={r.id} type="button" data-z={r.zu ? "blockiert" : undefined} aria-pressed={wahl === r.id} onClick={() => waehle(r.id)}><i aria-hidden="true">{r.nr}</i>{r.name}</button>)}</div>}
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
