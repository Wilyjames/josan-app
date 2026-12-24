// ============================================================
//  Z1 · D1 (13.12.2026) — LES PIÈCES COMMUNES DU ZWILLING PREMIUM (clé zwilling:premium_ueberall_1213 ; la clé se lit chez
//  l'appelant, ces pièces ne lisent rien). Feuille : stil.js (préfixe zp-), posée une fois dans <head>.
//   ZpStil · ZpKarte · ZpKopf (en-tête de section + chiffre fort) · ZpZahlen/ZpZahl · ZpKette (chaîne) · ZpStatus (forme +
//   couleur) · ZpZeile (ligne de liste) · ZpErst (action principale) · ZpAktion · ZpRuhig (repli) · ZpLeer · ZpFehler.
//  Règle : un « non mesuré » ne s'affiche JAMAIS comme 0 — ZpZahl/ZpKopf reçoivent `wert == null` → « nicht gemessen ».
// ============================================================
import { leerSatz, zahlOderStrich } from "../../../lib/planUngelesen.js"; import { useInsertionEffect } from "react";
import { tt } from "../../../i18n.js";
import { ZP_CSS } from "./stil.js"; import { einheitText } from "./zahlen.js"; import { hfTexteAn } from "../../../lib/hotfixTexte1214.js"; import { KACHEL_CSS, ZeilenKnopf } from "./kachelKnopf1214.jsx";

const STIL_ID = "zp-stil-1213";
/** Pose la feuille zp- une fois dans <head> (et en rendu serveur/banc : un <style> en ligne). */
export function ZpStil() {
  useInsertionEffect(() => {
    if (typeof document === "undefined" || document.getElementById(STIL_ID)) return;
    const s = document.createElement("style"); s.id = STIL_ID; s.textContent = ZP_CSS; document.head.appendChild(s);
  }, []);
  return null;
}

/** Formes du statut : la forme dit l'état même sans couleur (daltonisme, impression). */
const FORM = {
  ok: <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="currentColor" /><path d="m4.8 8.3 2.2 2.2 4.2-4.4" fill="none" stroke="var(--flaeche)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  warn: <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5 15 14H1z" fill="currentColor" /><path d="M8 6v3.6" stroke="var(--flaeche)" strokeWidth="1.8" strokeLinecap="round" /><circle cx="8" cy="11.6" r="1" fill="var(--flaeche)" /></svg>,
  gefahr: <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="2" width="12" height="12" rx="2.5" fill="currentColor" /><path d="M8 4.8v4" stroke="var(--flaeche)" strokeWidth="1.8" strokeLinecap="round" /><circle cx="8" cy="11.2" r="1" fill="var(--flaeche)" /></svg>,
  info: <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="8" cy="8" r="2.4" fill="currentColor" /></svg>,
  offen: <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="2" /></svg>,
  ungemessen: <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeDasharray="2.6 2.2" /></svg>,
};

export const ZwillingZeichen = ({ g = 16 }) => (
  <svg width={g} height={g} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <circle cx="8.5" cy="12" r="5" /><circle cx="15.5" cy="12" r="5" />
  </svg>
);

/** Statut : forme + couleur + mot. `stand` ∈ ok | warn | gefahr | info | offen | ungemessen. */
export function ZpStatus({ stand = "offen", children = null, anker = undefined }) {
  const s = FORM[stand] ? stand : "offen";
  return <span className="zp-st" data-stand={s} data-anker={anker}>{FORM[s]}{children}</span>;
}

export function ZpKarte({ held = false, ton = undefined, anker = undefined, label = undefined, labelledby = undefined, children, als = "section" }) {
  const Tag = als;
  return <Tag className="zp-karte" data-held={held ? "" : undefined} data-ton={ton} data-anker={anker} aria-label={label} aria-labelledby={labelledby}>{children}</Tag>;
}

/**
 * En-tête de section. `zahl` : { wert, einheit?, label, ton?, ungefaehr? } — wert null/undefined = « nicht gemessen » (jamais 0).
 */
export function ZpKopf({ marke = "", titel = "", satz = "", zahl = null, id = undefined, klein = false, rechts = null, zeichen = true }) {
  return (
    <header className="zp-kopf">
      <div className="zp-kopf-text">
        {marke ? <p className="zp-marke">{zeichen ? <ZwillingZeichen g={14} /> : null}{marke}</p> : null}
        {titel ? <h2 className="zp-titel" id={id} data-klein={klein ? "" : undefined}>{titel}</h2> : null}
        {satz ? <p className="zp-satz">{satz}</p> : null}
      </div>
      {zahl ? <ZpHeld {...zahl} /> : null}
      {rechts}
    </header>
  );
}

export function ZpHeld({ wert: wertRoh = null, einheit = "", label = "", ton = undefined, ungefaehr = false, anker = undefined }) {
  const wert = zahlOderStrich(wertRoh) === wertRoh ? wertRoh : null;   // MA-3 23.12 : eine 0 aus einer gefallenen Lesung ist nicht gemessen
  const gemessen = wert != null && wert !== "";
  return (
    <div className="zp-held" data-anker={anker}>
      <b data-ton={gemessen ? ton : "ungemessen"}>{gemessen ? `${ungefaehr ? "≈ " : ""}${wert}${einheit ? ` ${einheitText(einheit)}` : ""}` : "—"}</b>
      <span>{gemessen ? label : tt("nicht gemessen")}</span>
    </div>
  );
}

export const ZpZahlen = ({ children, label = undefined }) => <ul className="zp-zahlen" aria-label={label}>{children}</ul>;
/** Une tuile chiffrée. wert null = « nicht gemessen » en pointillés, jamais 0. */
export function ZpZahl({ label, wert: wertRoh = null, einheit = "", fuss = "", ton = undefined, ungefaehr = false, anker = undefined, ziel = undefined, leer = undefined }) {
  const wert = zahlOderStrich(wertRoh) === wertRoh ? wertRoh : null, gemessen = wert != null && wert !== "";
  return (
    <li className="zp-zahl" data-ton={gemessen ? ton : "ungemessen"} data-anker={anker}>
      <span>{label}</span>
      <b>{gemessen ? `${ungefaehr ? "≈ " : ""}${wert}${einheit ? ` ${einheitText(einheit)}` : ""}` : leer || tt("nicht gemessen")}</b>
      {fuss ? <small>{fuss}</small> : null}{ziel !== undefined && hfTexteAn() ? <><style>{KACHEL_CSS}</style><ZeilenKnopf ziel={ziel} /></> : null}
    </li>
  );
}

export function ZpBalken({ anteil = null, label = "" }) {
  if (anteil == null) return null;
  const w = Math.max(0, Math.min(100, Number(anteil) || 0));
  return <div className="zp-balken" role="img" aria-label={`${label}: ${w} %`}><i style={{ width: `${w}%` }} /></div>;
}

/** La chaîne : glieder = [{ id, name, wert?, stand, ich? }] ; stand ∈ ok | warn | gefahr | offen | ungemessen. */
export function ZpKette({ glieder = [], label = "", legende = "" }) {
  return (
    <>
    <ol className="zp-kette" aria-label={label}>
      {glieder.map((g, i) => (
        <li key={g.id || i} className="zp-glied" data-stand={g.stand || "offen"} data-ich={g.ich ? "" : undefined} aria-current={g.ich ? "step" : undefined} data-glied={g.id}>
          {g.onClick ? (   /* D1 · Leitstand : un maillon qui s'ouvre (chiffre fort, perte, détail sous la chaîne) */
            <button type="button" aria-pressed={!!g.offen} aria-label={g.aria} onClick={g.onClick}>
              <span className="zp-knoten"><span>{g.nr != null ? g.nr : i + 1}</span></span>
              <span className="zp-glied-name">{g.name}</span>
              <span className="zp-glied-gross" data-ungemessen={g.gross == null || g.wort ? "" : undefined}>{g.gross == null ? tt("nicht gemessen") : g.gross}</span>
              {g.fuss ? <span className="zp-glied-fuss" data-ton={g.fussTon}>{g.fuss}</span> : null}
            </button>
          ) : (
            <>
              <span className="zp-knoten"><span>{g.nr != null ? g.nr : i + 1}</span></span>
              <span className="zp-glied-name">{g.name}</span>
              {g.wert ? <span className="zp-glied-wert">{g.wert}</span> : null}
            </>
          )}
        </li>
      ))}
    </ol>
    {legende ? <p className="zp-kette-legende" aria-hidden="true">{legende}</p> : null}
    </>
  );
}

/** Le sélecteur à boutons (jamais de <select>) : optionen = [{ key, label }]. */
export function ZpUmschalter({ optionen = [], wert, onWahl, label = "" }) {
  return (
    <div className="zp-umschalter" role="group" aria-label={label}>
      {optionen.map((o) => <button key={o.key} type="button" aria-pressed={wert === o.key} data-wahl={o.key} onClick={() => onWahl(o.key)}>{o.label}</button>)}
    </div>
  );
}

export function ZpAktion({ art = "prim", breit = false, children, onClick, ...rest }) {   // Z1 HF3 : onClick nommé (audit-gesten ① : un bouton porte son geste en clair)
  return <button type="button" className="zp-aktion" data-art={art} data-breit={breit ? "" : undefined} onClick={onClick} {...rest}>{children}</button>;
}

/** L'action principale, évidente : surtitre, quoi, pourquoi, un bouton. */
export function ZpErst({ ueber = "Jetzt zuerst", titel, grund = "", knopf = null, anker = undefined }) {
  return (
    <div className="zp-erst" data-anker={anker}>
      <div><small>{tt(ueber)}</small><strong>{titel}</strong>{grund ? <span>{grund}</span> : null}</div>
      {knopf}
    </div>
  );
}

export const ZpListe = ({ children, label = undefined, als = "ul" }) => { const Tag = als; return <Tag className="zp-liste" aria-label={label}>{children}</Tag>; };
/** Ligne : vorne (rang ou statut), titre, méta, à droite (statut, action), dessous (dépli). */
export function ZpZeile({ vorne = null, rang = null, titel, meta = "", rechts = null, mehr = null, erst = false, anker = undefined, ...data }) {
  return (
    <li className="zp-zeile" data-erst={erst ? "" : undefined} data-ohne-vorne={rang == null && !vorne ? "" : undefined} data-anker={anker} {...data}>
      {rang != null ? <span className="zp-rang">{rang}</span> : vorne}
      <div className="zp-zeile-text"><p className="zp-zeile-titel">{titel}</p>{meta ? <p className="zp-zeile-meta">{meta}</p> : null}</div>
      {rechts ? <div className="zp-zeile-rechts">{rechts}</div> : <span aria-hidden="true" />}
      {mehr ? <div className="zp-zeile-mehr">{mehr}</div> : null}
    </li>
  );
}

export function ZpAbschnitt({ titel, zahl = null, children, anker = undefined }) {
  return (
    <section className="zp-abschnitt" data-anker={anker} aria-label={typeof titel === "string" ? titel : undefined}>
      <h3>{titel}{zahl != null ? <span>{zahl}</span> : null}</h3>
      {children}
    </section>
  );
}

/** Le repli des éléments sans activité : « 5 ohne Aktivität » — rien ne disparaît, rien ne se répète. */
export function ZpRuhig({ anzahl, wort = "ohne Aktivität", children, anker = undefined }) {
  if (!anzahl) return null;
  return (
    <details className="zp-ruhig" data-anker={anker}>
      <summary><ZpStatus stand="ok">{anzahl}</ZpStatus>{tt(wort)}</summary>
      <div>{children}</div>
    </details>
  );
}

export function ZpLeer({ titel: titelRoh, text = "", neutral = false, ungemessen = false, anker = undefined }) {
  const titel = leerSatz(titelRoh); if (titel !== titelRoh) neutral = true;   // MA-3 23.12 : nicht gelesen ≠ nichts offen, also kein Haken
  return (
    <div className="zp-leer" data-art={neutral || ungemessen ? "neutral" : undefined} data-anker={anker} role="status">
      <i>{ungemessen ? FORM.ungemessen : neutral ? FORM.offen : <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>}</i>
      <div><strong>{titel}</strong>{text ? <span>{text}</span> : null}</div>
    </div>
  );
}

export function ZpFehler({ titel = "Nicht gelesen", text = "", onErneut = null, laeuft = false, anker = undefined }) {
  return (
    <div className="zp-fehler" role="alert" data-anker={anker}>
      <div><strong>{tt(titel)}</strong>{text ? <span>{text}</span> : null}</div>
      {onErneut ? <ZpAktion art="sek" disabled={laeuft} onClick={onErneut} data-geste="zp-erneut">{tt("Erneut laden")}</ZpAktion> : null}
    </div>
  );
}

export const ZpChips = ({ children, label = undefined }) => <ul className="zp-chips" aria-label={label}>{children}</ul>;
export const ZpChip = ({ ton = undefined, children, ...rest }) => <li className="zp-chip" data-ton={ton} {...rest}>{children}</li>;
export const ZpFuss = ({ children }) => <p className="zp-fuss">{children}</p>;
export const ZpMeldung = ({ fehler = false, children }) => <p className="zp-meldung" data-fehler={fehler ? "" : undefined} role={fehler ? "alert" : "status"}>{children}</p>;

/** Le cadre : la feuille + la racine `.zp`. */
export function Zp({ children, anker = undefined, ...rest }) {
  return <div className="zp" data-anker={anker} data-zp="1213" {...rest}><ZpStil />{children}</div>;
}

