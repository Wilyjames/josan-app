// PLANSPIEL · PLAN 1222 · DESIGN — les mêmes composants en React (intérieurs, « Wenn? », « Einstellen », « Mein Zwilling »).
// Mêmes classes et même ordre que html.js ; la feuille est posée par stil.js, clé AN seulement.
import { useRef } from "react";
import { zustandVon, zustandWort } from "./jetons.js";

export const Zeichen = ({ zustand }) => <span className="psd-zeichen" data-psd-zustand={zustandVon(zustand)} aria-hidden="true" />;
export const Zustand = ({ zustand, wort }) => { const k = zustandVon(zustand); return <span className="psd-zustand" data-psd-zustand={k}><Zeichen zustand={k} />{wort || zustandWort(zustand)}</span>; };
export const Etikett = ({ zustand = "neutral", children }) => <span className="psd-etikett" data-psd-zustand={zustandVon(zustand)}>{children}</span>;
/** gesperrt : la raison ; le bouton reste atteignable au clavier et ne fait rien. */
export function Knopf({ art = "neben", gesperrt = "", onClick, children, ...rest }) {
  return <button type="button" {...rest} className="psd-knopf" data-art={art} aria-disabled={gesperrt ? "true" : undefined} title={gesperrt || rest.title} onClick={gesperrt ? undefined : onClick}>{children}</button>;
}
export const Gesten = ({ children }) => <div className="psd-gesten">{children}</div>;
export const Liste = ({ name, children }) => <ul className="psd-liste" aria-label={name}>{children}</ul>;
export function Zeile({ name, neben, wert, zustand, gewaehlt, onClick, ...rest }) {
  const Tag = onClick ? "button" : "div";
  return (
    <li><Tag {...rest} {...(onClick ? { type: "button", onClick } : {})} className="psd-zeile" aria-current={gewaehlt ? "true" : undefined}>
      {zustand === undefined ? null : <Zeichen zustand={zustand} />}
      <span className="psd-zeile-text"><span className="psd-zeile-name">{name}</span>{neben ? <span className="psd-zeile-neben">{neben}</span> : null}</span>
      {wert == null ? null : <span className="psd-zeile-wert">{wert}</span>}
    </Tag></li>
  );
}
export const Werte = ({ paare = [] }) => <dl className="psd-werte">{paare.map(([k, v]) => [<dt key={`${k}-k`}>{k}</dt>, <dd key={`${k}-w`}>{v == null || v === "" ? <Zustand zustand="ungelesen" /> : v}</dd>])}</dl>;
export function Zahl({ name, wert, einheit, quelle, zustand }) {
  const fehlt = wert == null || wert === "";
  return <div className="psd-zahl" data-psd-zustand={fehlt ? "ungelesen" : zustand ? zustandVon(zustand) : undefined}><span className="psd-zahl-name">{name}</span><span className="psd-zahl-wert">{fehlt ? "nicht gelesen" : wert}{!fehlt && einheit ? <> <small>{einheit}</small></> : null}</span>{quelle ? <span className="psd-quelle">{quelle}</span> : null}</div>;
}
/** Onglets : flèches, Pos1 et Ende déplacent le choix, comme partout au clavier. */
export function Reiter({ name, liste = [], an, onWahl }) {
  const ref = useRef(null);
  const taste = (e) => {
    const i = liste.findIndex((r) => r.id === an), n = liste.length;
    const j = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (j < 0 || !n) return;
    e.preventDefault(); onWahl(liste[j].id);
    const b = ref.current && ref.current.children[j]; if (b) b.focus();
  };
  return <div ref={ref} className="psd-reiter" role="tablist" aria-label={name} onKeyDown={taste}>{liste.map((r) => <button key={r.id} type="button" role="tab" aria-selected={r.id === an} tabIndex={r.id === an ? 0 : -1} onClick={() => onWahl(r.id)}>{r.name}</button>)}</div>;
}
export const Teil = ({ titel, children }) => <section className="psd-teil">{titel ? <h3 className="psd-teil-titel">{titel}</h3> : null}{children}</section>;
export const Leer = ({ titel, children }) => <div className="psd-leer"><strong>{titel}</strong>{children}</div>;
export const Fehler = ({ titel, children }) => <div className="psd-fehler" role="alert"><strong>{titel}</strong>{children}</div>;
export const Laden = ({ children }) => <div className="psd-laden" role="status">{children || "Wird gelesen …"}</div>;
export function Blatt({ titel, unter, zustand, wort, fuss, onZu, eingebettet, children }) {
  return (
    <article className="psd-blatt" data-eingebettet={eingebettet ? "" : undefined}>
      <header className="psd-blatt-kopf"><h2 className="psd-blatt-titel">{titel}</h2>{onZu ? <Knopf art="zeichen" aria-label="Schließen" onClick={onZu}>×</Knopf> : null}
        {zustand || unter ? <p className="psd-blatt-unter">{zustand ? <><Zustand zustand={zustand} wort={wort} />{" "}</> : null}{unter}</p> : null}</header>
      <div className="psd-blatt-inhalt">{children}</div>
      {fuss ? <footer className="psd-blatt-fuss">{fuss}</footer> : null}
    </article>
  );
}
