// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — CE QU'ON VOIT PENDANT QUE LE CADRE ARRIVE (« Start » est la première page de l'app).
//  La nuit tout de suite, jamais du blanc (l'entrée en fondu de l'hôte se tait aussi) : la barre, la scène, le champ et les trois cartes à LEUR place et à LEUR taille — les mesures de
//  stil/{leiste,buehne,feld,karten}.css, recopiées ici ; quand Plattform.jsx se pose, rien ne bouge. Le catalogue et le dictionnaire, posés par
//  l'hôte dessous, attendent leur habit (stil/unten.css) sans se montrer : ils paraissent une fois, à leur place.
//  Le mot de bienvenue de l'app (`.wtoast`) se tait : la scène salue déjà (Start.jsx fait de même ; comme l'écran du premier jour, App.jsx).
//  Au bureau, le rond « W » de l'hôte se tait aussi, comme sur l'écran qui vient (stil/unten.css) ; au téléphone il reste dans la barre du bas.
//  26.12.2026 (A5, « l'app n'est pas utilisable ») : LE CHAMP PREND DÉJÀ LA QUESTION. Le cerveau de Wily pèse 2,4 Mo : à 400 kbit/s il arrive plus d'une minute après cette
//  page. Le champ d'ici s'écrit et s'envoie tout de suite ; ce qu'il tient (`vorfeld`, index.js) passe au vrai champ quand il se pose : le texte, le curseur, l'envoi. Une
//  question envoyée se corrige encore : elle n'est posée qu'une fois Wily là. Ici rien n'est compris, rien n'est répondu et rien n'est exécuté.
//  josan:sofort_1226 : une question simple (qui travaille, qui manque, une adresse) a sa réponse ici, sous le champ, à la place des trois cartes (sofortStueck1226.js, chargé avant le
//  cerveau) ; Wily la repose lui-même quand il arrive. Clé éteinte : rien n'est chargé, rien ne change.
//  Aucun nombre. Ce fichier voyage avec la coque (index.js) : pas d'image, sa feuille est une petite chaîne, posée avec lui.
//  Les mots « Wird geladen … » et la limite de dix secondes restent ceux de la maison (LadeWache).
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { useWurzelMarke } from "../../gemeinsam/wurzelMarke.js";
import Marke from "./Marke.jsx"; import { sofortLaden } from "../sofortTor1226.js";

const FORM = `
.wtoast{display:none}
@media (min-width:621px){.jt-tor>.jd-knopf:not(#_){display:none}}
[data-wpl-wartet]:not(#_)>*{animation:none}
[data-wpl-wartet]>:is([data-anker="katalog.tor"],[data-anker="woerterbuch.tor"]){visibility:hidden}
.wpl-warten{container:wpl-warten/inline-size;display:flex;flex-direction:column;min-width:0;margin-top:-.5rem;color:var(--tinte)}
.wpl-warten-leiste{display:flex;align-items:center;gap:.5rem;height:3.625rem;padding:0 .25rem;font-size:calc(var(--fs-xl)*1.2353);font-weight:700;line-height:1;letter-spacing:-.04em}
.wpl-warten-leiste svg{width:1.43em;height:1.19em}
.wpl-warten-nacht{min-height:clamp(20rem,85vh - 24.5625rem,27.5rem);border-radius:1.75rem;background:radial-gradient(circle at 50% 36%,rgb(228 189 98/.2),transparent 8.5rem),radial-gradient(ellipse 60% 90% at 50% 0,#10233d,transparent),#071120;box-shadow:inset 0 0 0 1px rgb(228 199 124/.3)}
.wpl-warten-feld{position:relative;box-sizing:border-box;display:grid;grid-template-columns:minmax(0,1fr) auto;align-content:space-between;align-items:center;width:min(47.5rem,100% - 3rem);min-height:7.75rem;margin:-3.25rem auto 0;padding:1.03125rem .90625rem .71875rem 1.28125rem;border:.09375rem solid color-mix(in srgb,var(--akzent) 46%,var(--linie));border-radius:1.5rem;background:var(--flaeche);color:var(--tx-muted);font-size:max(1rem,calc(var(--fs-xl)*1.0588));line-height:1.5}
.wpl-warten-feld:focus-within{box-shadow:0 0 0 .25rem color-mix(in srgb,var(--akzent) 22%,transparent)}
.wpl-warten-feld>input:not(#_){grid-column:1/-1;width:100%;min-width:0;min-height:2.8125rem;margin:0;padding:0 .125rem;border:0;border-radius:0;outline:none;background:none;box-shadow:none;color:var(--tinte);font:inherit;letter-spacing:-.008em;caret-color:var(--akzent-tx);text-overflow:ellipsis}
.wpl-warten-feld>input:not(#_)::placeholder{color:var(--tx-muted);opacity:1}
.wpl-warten-feld>small{padding:0 .75rem 0 .125rem;font-size:calc(var(--fs-xs)*1.0455);line-height:1.4}
.wpl-warten-feld>button:not(#_){display:grid;place-items:center;width:2.5625rem;height:2.5625rem;min-width:0;min-height:0;margin:0;padding:0;border:1px solid color-mix(in srgb,var(--akzent) 86%,#6d5320);border-radius:50%;background:var(--akzent);color:var(--akzent-tinte);cursor:pointer}
.wpl-warten-feld>button:not(#_):disabled{cursor:default}
.wpl-warten-feld>button:not(#_):focus-visible{outline:.125rem solid var(--fokus);outline-offset:.125rem}
.wpl-warten-feld>button>svg{width:1.1875rem;height:1.1875rem}
@media (pointer:coarse),(max-width:40rem){.wpl-warten-feld>button:not(#_){width:var(--tap,2.75rem);height:var(--tap,2.75rem)}}
.wpl-warten-blick{display:flex;flex-wrap:wrap;gap:1rem;margin-top:3.75rem}
.wpl-warten-blick>i{box-sizing:border-box;flex:1 1 calc((42rem - 100%)*999);min-height:10.90625rem;border:1px solid var(--linie);border-radius:1.375rem;background:var(--flaeche)}
@container wpl-warten (max-width:48rem){.wpl-warten-leiste{height:3.5rem;margin-inline:-.25rem;font-size:calc(var(--fs-xl)*1.1176)}}
@container wpl-warten (max-width:40rem){.wpl-warten-nacht{min-height:25.125rem;border-radius:1.5rem}}
@container wpl-warten (min-width:48.13rem) and (max-width:61rem){.wpl-warten-blick>i{min-height:12.09375rem}}
@container wpl-warten (min-width:42rem) and (max-width:48.125rem){.wpl-warten-blick>i{min-height:14.1875rem}}
@media (max-width:40rem){
.wpl-warten-feld{width:calc(100% - 1rem);min-height:8.234375rem;margin-top:-2.875rem;padding:.84375rem .65625rem .65625rem 1.03125rem;border-radius:1.375rem}
.wpl-warten-blick{gap:.625rem;margin-top:4.625rem}
.wpl-warten-blick>i{min-height:10.3125rem;border-radius:1.125rem}
}`;

/** `vorfeld` : { text, gesendet, fokus, frage }, tenu par la porte — un simple objet, lu une fois quand le vrai champ se pose. `antworten(satz)` : vrai si le petit morceau a répondu (`frage`), le champ est alors libre pour la suite. */
function Vorfeld({ vorfeld, antworten }) {
  const [, neu] = useState(0), setze = (x) => { Object.assign(vorfeld, x); neu((n) => n + 1); };
  const satz = vorfeld.text.trim(), senden = () => { if (satz) setze(antworten(satz) ? { frage: satz, text: "", gesendet: false } : { gesendet: true }); };
  useEffect(() => { if (vorfeld.gesendet && satz && antworten(satz)) setze({ frage: satz, text: "", gesendet: false }); });   // gesendet, bevor das kleine Stück da war : jetzt
  return (
    <div className="wpl-warten-feld">
      <input id="wily-vorfeld" data-anker="wily.vorfeld" value={vorfeld.text} placeholder={tt("Frag mich etwas …")} aria-label={tt("Frage an Wily")} autoComplete="off"
        onChange={(ev) => setze({ text: ev.target.value, gesendet: false })} onKeyDown={(ev) => { if (ev.key === "Enter" && !ev.nativeEvent.isComposing) senden(); }}
        onFocus={() => { vorfeld.fokus = true; }} onBlur={() => { vorfeld.fokus = false; }} />
      <small role="status" data-anker="wily.vorfeld-stand">{tt(vorfeld.gesendet ? "Deine Frage ist notiert. Wily antwortet, sobald er da ist." : vorfeld.frage ? "Wily wird weiter geladen. Fragen zu Plan, Abwesenheit und Adressen beantwortet er schon." : "Wird geladen …")}</small>
      <button type="button" data-anker="wily.vorfeld-fragen" disabled={!satz || vorfeld.gesendet} aria-label={tt("Fragen")} onClick={senden}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 20V4M5 11l7-7 7 7" /></svg>
      </button>
    </div>
  );
}

export default function Warten({ vorfeld = null, welt = null, kontext = null, sprache = "de" }) {
  const wartet = useWurzelMarke("data-wpl-wartet", null, ".content"), [S, setS] = useState(null), [frage, setFrage] = useState(null);
  useEffect(() => { let lebt = true; if (vorfeld && sprache === "de") sofortLaden().then((m) => { if (lebt && m) setS(() => m); }); return () => { lebt = false; }; }, [vorfeld, sprache]);
  const lies = (satz) => (S && welt ? S.antwortAus(satz, { welt, kontext }) : null), antworten = (satz) => { const da = !!lies(satz); if (da) setFrage(satz); return da; }, a = frage ? lies(frage) : null;   // bei jedem Bild neu gelesen : ändert sich der Plan, ändert sich die Antwort
  return (
    <div className="wpl-warten" ref={wartet} aria-busy="true" data-anker="wily.warten">
      <style>{FORM}</style>
      <div className="wpl-warten-leiste" aria-hidden="true"><Marke /><span>Wily</span></div>
      <div className="wpl-warten-nacht" aria-hidden="true" />
      {vorfeld ? <Vorfeld vorfeld={vorfeld} antworten={antworten} /> : <div className="wpl-warten-feld" role="status">{tt("Wird geladen …")}</div>}
      {a ? <S.Antwort frage={frage} a={a} /> : <div className="wpl-warten-blick" aria-hidden="true"><i /><i /><i /></div>}
    </div>
  );
}
