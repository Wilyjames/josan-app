// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — CE QU'ON VOIT PENDANT QUE LE CADRE ARRIVE (« Start » est la première page de l'app).
//  La nuit tout de suite, jamais du blanc (l'entrée en fondu de l'hôte se tait aussi) : la barre, la scène, le champ et les trois cartes à LEUR place et à LEUR taille — les mesures de
//  stil/{leiste,buehne,feld,karten}.css, recopiées ici ; quand Plattform.jsx se pose, rien ne bouge. Le catalogue et le dictionnaire, posés par
//  l'hôte dessous, attendent leur habit (stil/unten.css) sans se montrer : ils paraissent une fois, à leur place.
//  Le mot de bienvenue de l'app (`.wtoast`) se tait : la scène salue déjà (Start.jsx fait de même ; comme l'écran du premier jour, App.jsx).
//  Au bureau, le rond « W » de l'hôte se tait aussi, comme sur l'écran qui vient (stil/unten.css) ; au téléphone il reste dans la barre du bas.
//  Aucun nombre, aucun bouton. Ce fichier voyage avec la coque (index.js) : pas d'image, sa feuille est une petite chaîne, posée avec lui.
//  Les mots « Wird geladen … » et la limite de dix secondes restent ceux de la maison (LadeWache).
// ============================================================
import { tt } from "../../../i18n.js";
import { useWurzelMarke } from "../../gemeinsam/wurzelMarke.js";
import Marke from "./Marke.jsx";

const FORM = `
.wtoast{display:none}
@media (min-width:621px){.jt-tor>.jd-knopf:not(#_){display:none}}
[data-wpl-wartet]:not(#_)>*{animation:none}
[data-wpl-wartet]>:is([data-anker="katalog.tor"],[data-anker="woerterbuch.tor"]){visibility:hidden}
.wpl-warten{container:wpl-warten/inline-size;display:flex;flex-direction:column;min-width:0;margin-top:-.5rem;color:var(--tinte)}
.wpl-warten-leiste{display:flex;align-items:center;gap:.5rem;height:3.625rem;padding:0 .25rem;font-size:calc(var(--fs-xl)*1.2353);font-weight:700;line-height:1;letter-spacing:-.04em}
.wpl-warten-leiste svg{width:1.43em;height:1.19em}
.wpl-warten-nacht{min-height:clamp(20rem,85vh - 24.5625rem,27.5rem);border-radius:1.75rem;background:radial-gradient(circle at 50% 36%,rgb(228 189 98/.2),transparent 8.5rem),radial-gradient(ellipse 60% 90% at 50% 0,#10233d,transparent),#071120;box-shadow:inset 0 0 0 1px rgb(228 199 124/.3)}
.wpl-warten-feld{box-sizing:border-box;width:min(47.5rem,100% - 3rem);min-height:7.75rem;margin:-3.25rem auto 0;padding:1.75rem 1.5rem;border:.09375rem solid color-mix(in srgb,var(--akzent) 46%,var(--linie));border-radius:1.5rem;background:var(--flaeche);color:var(--tx-muted);font-size:max(1rem,calc(var(--fs-xl)*1.0588));line-height:1.5}
.wpl-warten-blick{display:flex;flex-wrap:wrap;gap:1rem;margin-top:3.75rem}
.wpl-warten-blick>i{box-sizing:border-box;flex:1 1 calc((42rem - 100%)*999);min-height:10.90625rem;border:1px solid var(--linie);border-radius:1.375rem;background:var(--flaeche)}
@container wpl-warten (max-width:48rem){.wpl-warten-leiste{height:3.5rem;margin-inline:-.25rem;font-size:calc(var(--fs-xl)*1.1176)}}
@container wpl-warten (max-width:40rem){.wpl-warten-nacht{min-height:25.125rem;border-radius:1.5rem}}
@container wpl-warten (min-width:48.13rem) and (max-width:61rem){.wpl-warten-blick>i{min-height:12.09375rem}}
@container wpl-warten (min-width:42rem) and (max-width:48.125rem){.wpl-warten-blick>i{min-height:14.1875rem}}
@media (max-width:40rem){
.wpl-warten-feld{width:calc(100% - 1rem);min-height:9.3125rem;margin-top:-2.875rem;padding:1.375rem 1.25rem;border-radius:1.375rem}
.wpl-warten-blick{gap:.625rem;margin-top:4.625rem}
.wpl-warten-blick>i{min-height:10.3125rem;border-radius:1.125rem}
}`;

export default function Warten() {
  const wartet = useWurzelMarke("data-wpl-wartet", null, ".content");
  return (
    <div className="wpl-warten" ref={wartet} aria-busy="true" data-anker="wily.warten">
      <style>{FORM}</style>
      <div className="wpl-warten-leiste" aria-hidden="true"><Marke /><span>Wily</span></div>
      <div className="wpl-warten-nacht" aria-hidden="true" />
      <div className="wpl-warten-feld" role="status">{tt("Wird geladen …")}</div>
      <div className="wpl-warten-blick" aria-hidden="true"><i /><i /><i /></div>
    </div>
  );
}
