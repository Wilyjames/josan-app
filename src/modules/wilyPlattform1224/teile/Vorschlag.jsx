// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — LA CARTE DE NUIT : la proposition la plus forte, une seule, en haut de l'onglet « Smart ».
//  À gauche ce que cela rapporte et la réponse ; à droite comment, un nœud par pas sur le fil d'or. Elle ne calcule rien : elle montre.
//
//  Props :
//   · ueber    : le sur-titre (« Smart · Vorschlag für diese Woche ») ; il nomme aussi la carte pour le lecteur d'écran ;
//   · um       : l'heure du calcul, « 18:42 », ou null (rien) ;
//   · zahl, einheit : le chiffre déjà écrit (« +22,5 ») et ses mots (« Stunden mehr besetzt ») ; pas de chiffre → la phrase prend sa place ;
//   · satz     : la phrase ;
//   · ja       : { label, onClick, laeuft? } ou null — le seul bouton d'or ; `laeuft` : la réponse est en route ;
//   · neben    : { label, onClick, zeichen?, offen? } ou null — le bouton de verre ; `zeichen` : une icône (défaut « fokus », la ville) ;
//                `offen` (vrai ou faux) quand il ouvre `children` ;
//   · schritte : [{ id, wann, was, wo, gut }] ; `gut` : le nœud vert, ce qui est vérifié ; aucun pas → une seule colonne ;
//   · klaeren  : ce qui reste à éclaircir (« Noch zu klären: 9 ») : à gauche, avant la réponse — on le voit avant de dire oui ; null → rien ;
//   · laedt    : Smart calcule encore : pas de chiffre, une lueur à sa place ;
//   · noch     : « Im Plan ist noch nichts geändert. » : la carte porte alors l'étiquette « Vorschlag » et un cadre en pointillé (26.12, le Chef) ; null → rien ;
//   · children : la pièce qui existe, ouverte sous la carte, d'un seul tenant ; rien → la carte est fermée.
//  Un geste qui manque : pas de bouton (jamais un bouton éteint).
// ============================================================
import { tt } from "../../../i18n.js";
import Zeichen from "./Zeichen.jsx";
import "../stil/grund.css";
import "../stil/smart.css";
import "../stil/smart-fein.css";
import "../stil/smart-offen.css";

export default function Vorschlag({ ueber, um = null, zahl = null, einheit = "", satz = "", ja = null, neben = null, schritte = [], klaeren = null, laedt = false, noch = null, children = null }) {
  const mitZahl = !laedt && zahl != null && zahl !== "", kann = (k) => !!(k && k.label && typeof k.onClick === "function"), offen = neben && typeof neben.offen === "boolean" ? neben.offen : undefined;
  return (
    <section className="wpl-vorschlag" data-anker="wily.smart.vorschlag" data-offen={children ? "" : undefined} aria-label={ueber}>
      <div className="wpl-nacht" data-wege={schritte.length || undefined} data-noch={noch ? "" : undefined}>
        <div className="wpl-nacht-stadt" aria-hidden="true" />
        <div className="wpl-nacht-links">
          {noch ? <p className="wpl-nacht-noch"><b>{tt("Vorschlag")}</b><span>{noch}</span></p> : null}
          <p className="wpl-nacht-ueber"><i aria-hidden="true" /><span>{ueber}</span>{um ? <small>{um} {tt("Uhr")}</small> : null}</p>
          {laedt ? <i className="wpl-nacht-laedt" aria-hidden="true" /> : null}
          {mitZahl ? <h2 className="wpl-nacht-zahl"><b>{zahl}</b>{einheit ? <> <span>{einheit}</span></> : null}</h2> : satz ? <h2 className="wpl-nacht-wort">{satz}</h2> : null}
          {mitZahl && satz ? <p className="wpl-nacht-satz">{satz}</p> : null}
          {klaeren ? <p className="wpl-nacht-klaeren">{klaeren}</p> : null}
          {kann(ja) || kann(neben) ? (
            <div className="wpl-nacht-taten">
              {kann(ja) ? <button type="button" className="wpl-nacht-ja" disabled={!!ja.laeuft} onClick={() => ja.onClick()}>{ja.label}</button> : null}
              {kann(neben) ? <button type="button" className="wpl-nacht-neben" aria-expanded={offen} onClick={() => neben.onClick()}><Zeichen name={neben.zeichen || "fokus"} /><span>{neben.label}</span></button> : null}
            </div>
          ) : null}
        </div>
        {schritte.length ? (
          <ol className="wpl-nacht-weg" aria-label={tt("So geht es")}>
            {schritte.map((s) => (
              <li key={s.id} data-gut={s.gut ? "" : undefined}>
                <i aria-hidden="true">{s.gut ? <Zeichen name="check" /> : null}</i>
                {s.wann ? <small>{s.wann}</small> : null}<b>{s.was}</b>{s.wo ? <span>{s.wo}</span> : null}
              </li>
            ))}
          </ol>
        ) : null}
      </div>
      {children ? <div className="wpl-vorschlag-innen">{children}</div> : null}
    </section>
  );
}
