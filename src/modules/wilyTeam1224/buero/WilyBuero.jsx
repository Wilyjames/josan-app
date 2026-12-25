// ============================================================
//  25.12.2026 · « FRAG WILY » IM TEAM DES BÜROS (ordre du Chef : « comme tu l'as fait côté Mitarbeiter téléphone … un truc du genre Frag Wily, avec des
//  liens également vers le Zwilling, pour tous les profils Dispo »). Clé team:wily_buero_1225.
//  Le MÊME chat (WilyFaden.jsx, son habit) ; ici seulement ce qui change au bureau : son métier auprès de ce profil, quatre questions de ce métier, et la ville :
//   · « Im Digitalen Zwilling zeigen » dans l'en-tête, toujours là ; après une réponse qui parle d'un endroit de la ville, il ouvre cet endroit ;
//   · à l'accueil, les maisons où quelque chose attend ce profil, avec leur nombre : la liste commune (wilyPlattform1224/daten), aucun compte à nous. Pas lue : seulement la porte.
//  Qui peut ouvrir la ville : la porte de l'app en juge (stadtTuer.js) ; un refus se dit.
// ============================================================
import { useMemo, useRef, useState } from "react";
import { berufFuer } from "../../../lib/assistent/lesart.js";
import { tt } from "../../../i18n.js";
import { ctxBauen } from "../../wilyPlattform1224/ctx.js";
import { stadtTuer } from "../../wilyPlattform1224/stadtTuer.js";
import { orteVon } from "../../wilyPlattform1224/daten/orte.js";
import { useGemeinsameListe } from "../../wilyPlattform1224/daten/liste.js";
import { profilVon } from "../../wilyPlattform1224/daten/quellen.js";
import WilyFaden from "../WilyFaden.jsx";
import { bueroFragen } from "./fragen.js";
import { zielDer } from "./ziel.js";
import "./buero.css";

export const WER_BUERO = "Ich bin Wily. Frag mich, was du für heute wissen musst. Ich zeige es dir auch im Digitalen Zwilling.";
const Stadt = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 20.5h18M5 20.5V9.5l5-3v14M10 20.5V4l6 3.2v13.3M16 11h3.5v9.5M7.4 12v.01M7.4 15.5v.01M13 10.5v.01M13 14v.01M13 17.5v.01" /></svg>;

/** Les maisons où quelque chose attend ; un clic ouvre la ville dessus. */
function Orte({ ctx, zeigen }) {
  const profil = profilVon(ctx), liste = useGemeinsameListe(ctx), orte = orteVon(liste, profil);
  return (
    <div className="wtb-stadt" data-anker="team.wily.stadt" role="group" aria-label={tt("Digitaler Zwilling")}>
      <h3>{tt("Digitaler Zwilling")}</h3>
      {orte.length ? <div className="wtb-orte">{orte.map((o) => (
        <button key={o.id} type="button" className="wtb-ort" data-ort={o.id} data-rot={o.rot ? "" : undefined} aria-label={`${tt(o.name)}: ${o.zahl} ${tt(o.zahl === 1 ? "Sache" : "Sachen")}`} onClick={() => zeigen({ haus: o.id })}><span>{tt(o.name)}</span><b>{o.zahl}</b></button>))}</div> : null}
      <button type="button" className="wtm-bsp wtb-zeigen" data-anker="team.wily.stadt.zeigen" onClick={() => zeigen(null)}><Stadt /><span>{tt("Im Digitalen Zwilling zeigen")}</span><svg className="wtm-pfeil" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg></button>
    </div>
  );
}

export default function WilyBuero({ wily, onZurueck }) {
  const { type: Feld, props } = wily, drole = props.kontext ? props.kontext.drole : null, name = (props.kontext && props.kontext.person && props.kontext.person.name) || "";
  const [nein, setNein] = useState(false), ctx = ctxBauen({ props }), jetzt = useRef(ctx); jetzt.current = ctx;
  const zeigen = useMemo(() => (ziel) => setNein(!stadtTuer(jetzt.current, ziel)), []);
  const buero = {
    unter: berufFuer(drole), wer: WER_BUERO, fragen: bueroFragen(drole), stadt: <Orte ctx={ctx} zeigen={zeigen} />,
    stadtKnopf: (antwort) => <button type="button" className="wtm-glas wtb-knopf" data-anker="team.wily.zwilling" title={tt("Im Digitalen Zwilling zeigen")} aria-label={tt("Im Digitalen Zwilling zeigen")} onClick={() => zeigen(zielDer(antwort))}><Stadt /><span>{tt("Im Digitalen Zwilling zeigen")}</span></button>,
  };
  return (
    <div className="maapp wtb">
      <WilyFaden wily={{ ...props, Feld }} name={name} onZurueck={onZurueck} buero={buero} />
      {nein ? <p className="wtb-nein" role="status">{tt("Der Digitale Zwilling lässt sich gerade nicht öffnen.")}</p> : null}
    </div>
  );
}
