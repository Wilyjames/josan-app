// 08.11.2026 · KOMM-DESIGN-8 — les menus de la palette (showMenu / mbtn : headMenu, leftMenu, chatMenu) et le panneau de droite
// (renderRight : « info », « search »). Inventaire B6–B9 : 🔍 et ⋮ du fil, ⋮ de Chats et le chevron de ligne étaient sans action.
// Seules les entrées qui FONT quelque chose ici sont montrées (pas de contrôle mort) : Stumm, Archiv, Markierte… attendent leur serveur.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { Ic, Av } from "./kommTeile.jsx";
import { menuPlatz, suchText, suchTreffer, umfrageGueltig } from "./kommMenue.js";

/** `#menu` de la palette. `anker` = l'élément qui l'a ouvert ; `punkte` = [{ k, i, l, tun, gefahr }]. */
export function Menue({ anker, punkte, onZu, label = "Menü", art = "" }) {
  const ref = useRef(null);
  const [pos, setPos] = useState(null);
  useLayoutEffect(() => {
    const m = ref.current; if (!m || !anker) return;
    setPos(menuPlatz(anker.getBoundingClientRect(), m.offsetWidth, m.offsetHeight, window.innerWidth, window.innerHeight));
  }, [anker]);
  // KOMM-10 (v10.ladewache-echter-geste ⑦) : plus d'écouteur global sur le pointeur — un fond transparent SOUS le menu (React) prend le
  // geste hors du menu et le referme (l'ancre comprise : un 2e toucher sur ⋮ ferme). Échap reste au clavier.
  useEffect(() => {
    const esc = (e) => { if (e.key === "Escape") onZu(); };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [onZu]);
  return (
    <>
    <div className="km-pop-schirm" aria-hidden="true" onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); onZu(); }} />
    <div className={"menu km-pop" + (art ? " km-pop-" + art : "")} role="menu" aria-label={tt(label)} ref={ref} data-pos={pos ? "1" : undefined}
      style={pos ? { "--km-mx": pos.x + "px", "--km-my": pos.y + "px" } : undefined}>
      {punkte.map((p) => (
        <button key={p.k} type="button" role="menuitem" className={p.gefahr ? "danger" : undefined} data-anker={"team.menue." + p.k} data-k={p.k}
          onClick={(e) => { e.stopPropagation(); onZu(); p.tun(); }}>{art === "anhang" ? <span className="km-anh-kreis"><Ic n={p.i} /></span> : <Ic n={p.i} />}{art === "anhang" ? <span className="km-anh-l">{tt(p.l)}</span> : tt(p.l)}</button>))}
    </div></>);
}

function Markiert({ text, q }) {
  const s = String(q || "").trim(), i = s ? text.toLowerCase().indexOf(s.toLowerCase()) : -1;
  if (i < 0) return text;
  return <>{text.slice(0, i)}<mark>{text.slice(i, i + s.length)}</mark>{text.slice(i + s.length)}</>;
}

/** renderRight de la palette : « info » (Kontakt-/Gruppeninfo) et « search » (Nachrichten durchsuchen). */
/** B12 · « Umfrage erstellen » (newPoll de la palette) : la question, 2 à 10 options (une case vide s'ajoute en tapant), mehrfach. */
function UmfrageNeu({ onZu, onUmfrageNeu, busy }) {
  const [frage, setFrage] = useState("");
  const [opts, setOpts] = useState(["", ""]);
  const [mehr, setMehr] = useState(false);
  const setzen = (i, v) => setOpts((l) => { const n = l.map((x, j) => (j === i ? v.slice(0, 80) : x)); return n[n.length - 1] && n.length < 10 ? [...n, ""] : n; });
  const gueltig = umfrageGueltig(frage, opts);
  return (<>
    <div className="rh"><button type="button" className="ib" aria-label={tt("Schließen")} onClick={onZu} data-anker="team.rechts.zu"><Ic n="x" /></button>{tt("Umfrage erstellen")}</div>
    <form className="rb2 km-rweiss km-umfrage" onSubmit={(e) => { e.preventDefault(); if (gueltig && onUmfrageNeu) onUmfrageNeu(frage.trim(), opts.map((o) => o.trim()).filter(Boolean), mehr); }}>
      <input className="inp" value={frage} maxLength={200} placeholder={tt("Frage stellen")} aria-label={tt("Frage")} onChange={(e) => setFrage(e.target.value)} data-anker="team.umfrage.frage" />
      {opts.map((o, i) => <input key={i} className="inp thin" value={o} maxLength={80} placeholder={tt("+ Option hinzufügen")} aria-label={tt("Option") + " " + (i + 1)} onChange={(e) => setzen(i, e.target.value)} data-anker={"team.umfrage.neu." + i} />)}
      <label className="km-mehr"><input type="checkbox" checked={mehr} onChange={(e) => setMehr(e.target.checked)} />{tt("Mehrere Antworten erlauben")}</label>
      <button type="submit" className="btn pri" disabled={busy || !gueltig} title={busy ? tt("Wird gesendet …") : !gueltig ? tt("Frage und mindestens zwei verschiedene Antworten eingeben") : ""} data-anker="team.umfrage.senden"><Ic n="send" />{tt("Senden")}</button>
    </form></>);
}

export function RechtsPanel({ art, zeile, istGruppe, untertitel, sys, eintraege, uhr, onArt, onZu, onSprung, onUmfrageNeu = null, busy = false, onVerwalten = null }) {
  const [q, setQ] = useState("");
  const inp = useRef(null);
  useEffect(() => { if (art === "search" && inp.current) inp.current.focus(); }, [art]);
  if (art === "umfrage" && onUmfrageNeu) return <UmfrageNeu onZu={onZu} onUmfrageNeu={onUmfrageNeu} busy={busy} />;
  if (art === "search") {
    const treffer = suchTreffer(eintraege, q);
    return (<>
      <div className="rh"><button type="button" className="ib" aria-label={tt("Schließen")} onClick={onZu} data-anker="team.rechts.zu"><Ic n="x" /></button>{tt("Nachrichten durchsuchen")}</div>
      <div className="km-rsuche"><label className="search"><Ic n="search" /><input ref={inp} placeholder={tt("Suchen …")} aria-label={tt("Im Chat suchen")} value={q} onChange={(e) => setQ(e.target.value)} data-anker="team.rechts.suche" /></label></div>
      <div className="rb2 km-rweiss" id="rres">
        {!q.trim() ? <div className="empty-l">{tt("Nachrichten in „{t}“ durchsuchen").replace("{t}", tt(zeile.titel))}</div>
          : treffer.length ? treffer.map((m) => (
            <button key={m.id} type="button" className="sres" onClick={() => onSprung(m.id)} data-anker="team.rechts.treffer"><small>{uhr(m.ts)} · {m.name || tt("Du")}</small><Markiert text={suchText(m)} q={q} /></button>))
            : <div className="empty-l">{tt("Keine Nachrichten gefunden")}</div>}
      </div></>);
  }
  return (<>
    <div className="rh"><button type="button" className="ib" aria-label={tt("Schließen")} onClick={onZu} data-anker="team.rechts.zu"><Ic n="x" /></button>{tt(istGruppe ? "Gruppeninfo" : "Kontaktinfo")}</div>
    <div className="rb2">
      <div className="rs hero"><Av z={zeile} cls="xl" /><b>{tt(zeile.titel)}</b><span>{untertitel}</span>
        <div className="acts"><button type="button" onClick={() => onArt("search")} data-anker="team.rechts.suchen"><Ic n="search" />{tt("Suchen")}</button>
          {/* KOMM-12 (ordre de le propriétaire) : la photo de profil du groupe et son nom se changent AUSSI depuis la Gruppeninfo,
              pas seulement par le menu ⋮ — même fenêtre, mêmes droits (Verwalter ; absent en lecture seule). */}
          {istGruppe && onVerwalten && <button type="button" onClick={onVerwalten} data-anker="team.rechts.gruppe.bearbeiten"><Ic n="edit" />{tt("Name & Bild")}</button>}</div></div>
      <div className="rs"><h4>{tt(istGruppe ? "Beschreibung" : "Info")}</h4><div className="km-rtext">{sys}</div></div>
    </div></>);
}
