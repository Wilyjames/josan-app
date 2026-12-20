// ============================================================
//  Z1 · HOTFIX 3 (13.12.2026) — LES BRIQUES PREMIUM COMMUNES (Regler, Digitaler Zwilling, Mein digitaler Zwilling).
//  Petites, pures, sans réseau : la feuille (PREMIUM_CSS), le héros, les chiffres clés, la barre Ist/offen/Verlust/Soll,
//  la tendance, le filtre segmenté, le dépliable en une ligne, l'état vide / l'échec, le squelette de chargement.
//  Textes en allemand ; ni <select> ni champ date.
// ============================================================
import { tt } from "../../../i18n.js"; import { hfTexteAn } from "../../../lib/hotfixTexte1214.js"; import { KachelKnopf } from "./kachelKnopf1214.jsx";
import { PREMIUM_CSS } from "./leitstandStil.js";
import { signiert } from "./zahlen.js";

/** La feuille commune, une fois par écran. */
export const PremiumStil = () => <style>{PREMIUM_CSS}</style>;

/** Le héros : l'œil, une phrase, un texte, et le chiffre fort à droite. */
export function Held({ auge, satz, text = null, zahl, zahlText = null, zahlFuss = null, fussTon = null, chips = null, anker = null }) {
  return (
    <section className="zpl-held" {...(anker ? { "data-anker": anker } : {})}>
      <div>
        {auge ? <p className="zpl-auge">{tt(auge)}</p> : null}
        <h2>{satz}</h2>
        {text ? <p className="zpl-text">{text}</p> : null}
        {chips ? <div className="zpl-held-chips">{chips}</div> : null}
      </div>
      {zahl != null ? (
        <div className="zpl-held-zahl" data-held-zahl="">
          <b>{zahl}</b>
          {zahlText ? <span>{zahlText}</span> : null}
          {zahlFuss ? <small {...(fussTon ? { "data-ton": fussTon } : {})}>{zahlFuss}</small> : null}
        </div>
      ) : null}
    </section>
  );
}

/** Un chiffre clé. `ton` : gefahr | ok | nacht. */
export function Kennzahl({ label, wert, fuss = null, ton = null, anker = null, ziel = undefined }) {
  return (
    <li className="zpl-zahl" {...(ton ? { "data-ton": ton } : {})} {...(anker ? { "data-kennzahl": anker } : {})}>
      {ziel !== undefined && hfTexteAn() ? <KachelKnopf ziel={ziel} label={label} wert={wert} fuss={fuss} /> : <><span>{tt(label)}</span><b>{wert}</b>{fuss ? <small>{fuss}</small> : null}</>}
    </li>
  );
}

/** Le titre d'une partie, avec son œil et un complément à droite. */
export function Teil({ auge = null, titel, rechts = null }) {
  return (
    <div className="zpl-teil">
      <div>{auge ? <p className="zpl-auge">{tt(auge)}</p> : null}<h3>{titel}</h3></div>
      {rechts}
    </div>
  );
}

/**
 * La barre (même sémantique que la Kette premium) : sur une échelle `basis`, la part Ist (noire, ou `istTon`), ce qui est
 * encore offen (hachuré), la perte (rouge pâle), et le repère Soll (doré). `leer` : pointillés, aucune longueur inventée.
 */
export function Balken({ basis, ist = 0, offen = 0, verlust = 0, soll = null, leer = false, label = "", istTon = "ist", duenn = false }) {
  if (leer || !basis) return <span className="zpl-balken" data-leer="" {...(duenn ? { "data-duenn": "" } : {})} aria-hidden="true" />;
  const w = (x) => `${Math.max(0, Math.min(100, (x / basis) * 100))}%`;
  return (
    <span className="zpl-balken" role="img" aria-label={label} {...(duenn ? { "data-duenn": "" } : {})}>
      {ist > 0 ? <i className={`zpl-b-${istTon}`} style={{ width: w(ist) }} /> : null}
      {offen > 0 ? <i className="zpl-b-offen" style={{ width: w(offen) }} /> : null}
      {verlust > 0 ? <i className="zpl-b-verlust" style={{ width: w(verlust) }} /> : null}
      {soll != null ? <i className="zpl-soll" style={{ left: w(soll) }} /> : null}
    </span>
  );
}

/** Une marque. `ton` : gefahr | gefahr-leise | warn | ok | info | gold | leer. */
export const Marke = ({ ton = null, children, ...rest }) => <span className="zpl-marke" {...(ton ? { "data-ton": ton } : {})} {...rest}>{children}</span>;

/** La tendance : une petite courbe et l'écart en points. `werte` : 0..100 ; `hoeherBesser`. Moins de 2 valeurs : rien. */
export function Trend({ werte = [], delta = null, hoeherBesser = true }) {
  const w = (werte || []).map(Number).filter(Number.isFinite);
  if (w.length < 2 || delta == null) return null;
  const min = Math.min(...w), max = Math.max(...w), span = Math.max(1, max - min);
  const pts = w.map((v, i) => `${((i / (w.length - 1)) * 56).toFixed(1)},${(16 - ((v - min) / span) * 14 - 1).toFixed(1)}`).join(" ");
  const gut = Math.abs(delta) < 1 ? null : (delta > 0) === hoeherBesser;
  const pfeil = Math.abs(delta) < 1 ? "→" : delta > 0 ? "↗" : "↘";
  return (
    <span className="zpl-trend" {...(gut == null ? {} : { "data-ton": gut ? "gut" : "schlecht" })} data-trend={Math.abs(delta) < 1 ? "stabil" : delta > 0 ? "steigt" : "faellt"}>
      <svg width="56" height="16" viewBox="0 0 56 16" aria-hidden="true"><polyline points={pts} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" /></svg>
      {pfeil} {Math.abs(delta) < 1 ? tt("stabil") : signiert(delta, tt("Pkt."))}
    </span>
  );
}

/** Le filtre segmenté (radiogroup) : `optionen` = [[wert, label, anzahl?]]. Jamais un <select>. */
export function Filter({ optionen, wert, setzen, label }) {
  return (
    <div className="zpl-filter" role="radiogroup" aria-label={tt(label)}>
      {optionen.map(([k, l, n]) => (
        <button key={String(k)} type="button" role="radio" aria-checked={wert === k} data-filter={String(k)} onClick={() => setzen(k)}>
          {tt(l)}{n != null ? <small>{n}</small> : null}
        </button>
      ))}
    </div>
  );
}

/** La recherche (champ texte simple). */
export function Suche({ wert, setzen, platzhalter }) {
  return (
    <label className="zpl-suche">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
      <input type="text" inputMode="search" value={wert} onChange={(e) => setzen(e.target.value)} placeholder={tt(platzhalter)} aria-label={tt(platzhalter)} />
    </label>
  );
}

/** Le dépliable en UNE ligne : « 23 Abläufe ohne Schritte … » ; ouvert, son contenu. */
export function Aufklapper({ offen, setzen, titel, unter = null, children, anker = null }) {
  return (
    <>
      <button type="button" className="zpl-auf" aria-expanded={offen} onClick={() => setzen(!offen)} {...(anker ? { "data-anker": anker } : {})}>
        <span className="zpl-auf-ikon" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d={offen ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6"} /></svg>
        </span>
        <span>{titel}{unter ? <small>{unter}</small> : null}</span>
        <i>{tt(offen ? "Einklappen" : "Alle zeigen")}</i>
      </button>
      {offen ? children : null}
    </>
  );
}

const IKON = {
  leer: <path d="M4 7h16M4 12h10M4 17h7" />,
  fehler: <><circle cx="12" cy="12" r="9" /><path d="M12 7v6M12 16.5v.5" /></>,
  verlauf: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  ziel: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" /></>,
};
/** L'état vide (ou l'échec, `ton="fehler"`) : une icône, une phrase forte, une explication, une action. */
export function Leer({ titel, text = null, ikon = "leer", ton = null, aktion = null, role = null }) {
  return (
    <div className="zpl-leer" {...(ton ? { "data-ton": ton } : {})} {...(role ? { role } : {})}>
      <span className="zpl-leer-ikon" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{IKON[ikon] || IKON.leer}</svg>
      </span>
      <b>{titel}</b>
      {text ? <p>{text}</p> : null}
      {aktion ? <div className="zpl-reihe">{aktion}</div> : null}
    </div>
  );
}

/** Le squelette pendant la lecture (jamais un écran blanc). */
export const Skelett = ({ zeilen = 3 }) => (
  <div className="zpl-skelett" role="status" aria-label={tt("Wird geladen …")}>
    {Array.from({ length: zeilen }, (_, i) => <i key={i} />)}
  </div>
);
