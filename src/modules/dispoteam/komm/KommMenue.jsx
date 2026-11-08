// 08.11.2026 · KOMM-DESIGN-8 — les menus de la palette (showMenu / mbtn : headMenu, leftMenu, chatMenu) et le panneau de droite
// (renderRight : « info », « search »). Inventaire B6–B9 : 🔍 et ⋮ du fil, ⋮ de Chats et le chevron de ligne étaient sans action.
// Seules les entrées qui FONT quelque chose ici sont montrées (pas de contrôle mort) : Stumm, Archiv, Markierte… attendent leur serveur.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { Ic, Av } from "./kommTeile.jsx";
import { menuPlatz, suchText, suchTreffer } from "./kommMenue.js";

/** `#menu` de la palette. `anker` = l'élément qui l'a ouvert ; `punkte` = [{ k, i, l, tun, gefahr }]. */
export function Menue({ anker, punkte, onZu, label = "Menü" }) {
  const ref = useRef(null);
  const [pos, setPos] = useState(null);
  useLayoutEffect(() => {
    const m = ref.current; if (!m || !anker) return;
    setPos(menuPlatz(anker.getBoundingClientRect(), m.offsetWidth, m.offsetHeight, window.innerWidth, window.innerHeight));
  }, [anker]);
  useEffect(() => {
    const weg = (e) => { if (ref.current && !ref.current.contains(e.target) && !(anker && anker.contains(e.target))) onZu(); };
    const esc = (e) => { if (e.key === "Escape") onZu(); };
    document.addEventListener("pointerdown", weg, true);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", weg, true); document.removeEventListener("keydown", esc); };
  }, [anker, onZu]);
  return (
    <div className="menu km-pop" role="menu" aria-label={tt(label)} ref={ref} data-pos={pos ? "1" : undefined}
      style={pos ? { "--km-mx": pos.x + "px", "--km-my": pos.y + "px" } : undefined}>
      {punkte.map((p) => (
        <button key={p.k} type="button" role="menuitem" className={p.gefahr ? "danger" : undefined} data-anker={"team.menue." + p.k}
          onClick={(e) => { e.stopPropagation(); onZu(); p.tun(); }}><Ic n={p.i} />{tt(p.l)}</button>))}
    </div>);
}

function Markiert({ text, q }) {
  const s = String(q || "").trim(), i = s ? text.toLowerCase().indexOf(s.toLowerCase()) : -1;
  if (i < 0) return text;
  return <>{text.slice(0, i)}<mark>{text.slice(i, i + s.length)}</mark>{text.slice(i + s.length)}</>;
}

/** renderRight de la palette : « info » (Kontakt-/Gruppeninfo) et « search » (Nachrichten durchsuchen). */
export function RechtsPanel({ art, zeile, istGruppe, untertitel, sys, eintraege, uhr, onArt, onZu, onSprung }) {
  const [q, setQ] = useState("");
  const inp = useRef(null);
  useEffect(() => { if (art === "search" && inp.current) inp.current.focus(); }, [art]);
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
        <div className="acts"><button type="button" onClick={() => onArt("search")} data-anker="team.rechts.suchen"><Ic n="search" />{tt("Suchen")}</button></div></div>
      <div className="rs"><h4>{tt(istGruppe ? "Beschreibung" : "Info")}</h4><div className="km-rtext">{sys}</div></div>
    </div></>);
}
