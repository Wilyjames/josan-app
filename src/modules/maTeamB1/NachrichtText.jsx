// ============================================================
//  MA-13 · 09.11.2026 — LE TEXTE D'UN MESSAGE DE TEAM MA, RENDU EN REACT (jamais en HTML).
//  le propriétaire, sur sa capture du fil « Disposition · Allgemein » au bureau : « ça a l'air vraiment
//  très très touffu ». C'était le plan de semaine de la Dispo, en texte brut de téléphone.
//
//  Ce composant prend ce texte tel qu'il arrive et l'habille :
//   · *gras* / _italique_ / ~barré~ / `code` deviennent <b>/<i>/<s>/<code> — les astérisques
//     disparaissent (nachrichtText.js découpe, ici on ne fait que rendre) ;
//   · une URL devient un lien court : « Route öffnen » pour une carte, sinon le domaine. L'adresse
//     entière reste dans title=, donc rien n'est perdu ; rel=noreferrer, target=_blank ;
//   · un long message (le plan de semaine) n'arrive plus en pavé : début + « Mehr anzeigen », et
//     « Weniger anzeigen » pour le replier. Le pli est une décision de rendu, le texte ne bouge pas.
//  AUCUN dangerouslySetInnerHTML : le texte vient d'un autre utilisateur, il reste une donnée.
//  Le même composant sert dans TOUS les fils de Team MA (TeamFil, DispoFaden, AlleMitarbeiterKanal,
//  TeamSakra) : une seule règle de rendu, un seul endroit à corriger.
// ============================================================
import { Fragment, useState } from "react";
import { teile, kurzFassung } from "./nachrichtText.js";

const BALISE = { stark: "b", kursiv: "i", durch: "s", code: "code" };

/** Les styles ouverts emboîtent le contenu : ["stark","kursiv"] → <b><i>…</i></b>. */
function habille(inhalt, stil, cle) {
  let el = inhalt;
  for (let i = (stil || []).length - 1; i >= 0; i--) {
    const B = BALISE[stil[i]];
    if (B) el = <B key={cle + ".s" + i}>{el}</B>;
  }
  return el;
}

function Stuecke({ text, tt }) {
  return teile(text).map((j, i) => {
    const k = "j" + i;
    if (j.art === "umbruch") return <br key={k} />;
    if (j.art === "link") {
      return <Fragment key={k}>{habille(
        <a className="mx-team-link" data-karte={j.karte ? "" : undefined} href={j.ziel} title={j.ziel}
          target="_blank" rel="noreferrer noopener">{j.karte ? tt("Route öffnen") : j.wert}</a>, j.stil, k)}</Fragment>;
    }
    return <Fragment key={k}>{habille(j.wert, j.stil, k)}</Fragment>;
  });
}

/**
 * @param {string} text le message brut, tel qu'il a été envoyé
 * @param {boolean} pli  replier les longs messages (les fils le veulent ; un aperçu de liste, non)
 */
export default function NachrichtText({ text, tt = (s) => s, pli = true }) {
  const [offen, setOffen] = useState(false);
  const k = kurzFassung(text);
  const falte = pli && k.lang && !offen;
  if (!k.lang || !pli) return <Stuecke text={text} tt={tt} />;
  return (<>
    <Stuecke text={falte ? k.anfang : text} tt={tt} />
    <button type="button" className="mx-team-mehr" data-anker="ma-team-b1.mehr" data-offen={offen ? "" : undefined}
      aria-expanded={offen ? "true" : "false"} onClick={() => setOffen((o) => !o)}>
      {tt(offen ? "Weniger anzeigen" : "Mehr anzeigen")}
    </button>
  </>);
}
