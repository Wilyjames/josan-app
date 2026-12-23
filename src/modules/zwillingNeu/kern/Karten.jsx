// ZWILLING NEU — les pièces communes, au style du nouveau Planspiel : cadre, section, carte d'une chose à faire, groupe, état, bouton, « nicht gelesen ».
// `oeffnen(ziel, eintrag)` est donné par l'écran : ces pièces n'ouvrent, ne lisent et n'écrivent rien.
import { tt } from "../../../i18n.js";
import { tonVon } from "./ton.js";
import "./stil.css";

export const Zn = ({ children, ...p }) => <section className="zn" {...p}>{children}</section>;
export const ZnTitel = ({ children }) => <h2 className="zn-titel">{children}</h2>;
export const ZnAbschnitt = ({ titel, neben = null, children, ...p }) => <div className="zn-abschnitt" {...p}><h3>{titel}{neben ? <small>{neben}</small> : null}</h3>{children}</div>;
export const ZnStand = ({ ton = "ruhig", children }) => <span className="zn-stand" data-ton={ton}>{children}</span>;
export const ZnKnopf = ({ haupt = false, children, ...p }) => <button type="button" className="zn-knopf" data-art={haupt ? "haupt" : undefined} {...p}>{children}</button>;

/** Une chose à faire. `erste` : son bouton est le bouton principal de l'écran. */
export function ZnEintrag({ eintrag: e, erste = false, oeffnen }) {
  // le titre d'un cas du Planspiel dit déjà le lieu et le nombre : ils ne s'écrivent pas deux fois
  const ort = [e.wo && e.was.includes(e.wo) ? null : e.wo, e.wann].filter(Boolean).join(" · ");
  return (
    <li className="zn-karte" data-ton={tonVon(e)} data-eintrag={e.id}>
      <div>
        <strong>{tt(e.was)}{e.anzahl > 1 && e.art !== "fall" ? ` (${e.anzahl})` : ""}</strong>
        {ort ? <p className="zn-ort">{ort}</p> : null}
        {e.folge ? <p className="zn-satz"><b>{tt("Sonst:")}</b> {tt(e.folge)}</p> : null}
        <p className="zn-satz">{e.bis ? <><b>{tt("Bis:")}</b> {e.bis}. </> : null}{tt(e.warumDu)}</p>
      </div>
      <ZnKnopf haupt={erste} onClick={() => oeffnen(e.ziel, e)}>{tt(e.geste)}</ZnKnopf>
    </li>
  );
}
export const ZnListe = ({ eintraege, oeffnen }) => <ol className="zn-liste">{eintraege.map((e, i) => <ZnEintrag key={e.id} eintrag={e} erste={i === 0} oeffnen={oeffnen} />)}</ol>;
export const ZnGruppe = ({ gruppe: g, oeffnen }) => <li className="zn-gruppe" data-thema={g.regel}><b>{g.anzahl}</b><span>{tt(g.thema)}</span><ZnKnopf onClick={() => oeffnen(g.ziel, g)}>{tt(g.geste)}</ZnKnopf></li>;
export const ZnGruppen = ({ gruppen, oeffnen }) => <ul className="zn-liste">{gruppen.map((g) => <ZnGruppe key={g.regel} gruppe={g} oeffnen={oeffnen} />)}</ul>;
/** Ce qui manque, nommé. Rien ne manque : rien ne s'écrit. */
export const ZnUngelesen = ({ nichtGelesen }) => (nichtGelesen.length ? <p className="zn-hinweis" data-ungelesen={nichtGelesen.length}>{tt("Nicht gelesen")}: {nichtGelesen.join(" · ")}</p> : null);
