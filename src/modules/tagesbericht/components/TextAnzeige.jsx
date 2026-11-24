// ============================================================
//  TAGESBERICHT · TextAnzeige — un texte de rapport, lu (lot A11, 24.11.2026).
//
//  <TextAnzeige text="…" leer="—" id? className? aria-labelledby? />
//  Rend l'arbre de textFormat.parse en éléments React : p (sauts de ligne en <br>), strong, em,
//  u, mark.tb-marker-<teinte>, ul/ol/li (le numéro tapé est gardé : <li value>), et les points
//  ouverts / faits d'une liste de contrôle. AUCUN HTML n'est lu : chaque morceau de texte est un
//  enfant texte de React, un « <script> » tapé s'affiche tel quel. Jamais de HTML injecté (aucune propriété « dangerously… » de React).
//  Un texte nu écrit avant se lit comme avant : ses paragraphes et ses sauts de ligne, ses signes.
// ============================================================
import { tt } from "../../../i18n.js";
import { parse } from "../textFormat.js";

function inline(knoten, schluessel) {
  return knoten.map((k, i) => {
    const key = schluessel + "." + i;
    if (typeof k === "string") return k;
    const kinder = inline(k.kinder, key);
    if (k.art === "fett") return <strong key={key}>{kinder}</strong>;
    if (k.art === "kursiv") return <em key={key}>{kinder}</em>;
    if (k.art === "unterstrichen") return <u key={key}>{kinder}</u>;
    return <mark key={key} className={"tb-marker-" + k.farbe}>{kinder}</mark>;
  });
}

function zeilenMitUmbruch(zeilen, key) {
  const raus = [];
  zeilen.forEach((z, i) => {
    if (i > 0) raus.push(<br key={key + ".br" + i} />);
    raus.push(...inline(z, key + "." + i));
  });
  return raus;
}

/** Les blocs d'un texte, en éléments (sans enveloppe). */
function textBloecke(text) {
  return parse(text).map((b, n) => {
    const key = "b" + n;
    if (b.typ === "absatz") return <p key={key}>{zeilenMitUmbruch(b.zeilen, key)}</p>;
    if (b.art === "nummer") {
      return <ol key={key} className="tb-schreib-liste">{b.punkte.map((p, i) => <li key={i} value={p.nr}>{inline(p.inhalt, key + "." + i)}</li>)}</ol>;
    }
    if (b.art === "check") {
      return (
        <ul key={key} className="tb-schreib-check">
          {b.punkte.map((p, i) => (
            <li key={i} data-erledigt={p.erledigt ? "ja" : "nein"}>
              <span className="tb-schreib-haken" role="img" aria-label={p.erledigt ? tt("erledigt") : tt("offen")}>{p.erledigt ? "☑" : "☐"}</span>{" "}
              {inline(p.inhalt, key + "." + i)}
            </li>
          ))}
        </ul>
      );
    }
    return <ul key={key} className="tb-schreib-liste">{b.punkte.map((p, i) => <li key={i}>{inline(p.inhalt, key + "." + i)}</li>)}</ul>;
  });
}

export default function TextAnzeige({ text, leer = "—", className = "", id, ...aria }) {
  const bloecke = textBloecke(text);
  const extra = className ? " " + className : "";
  if (!bloecke.length) return <div id={id} className={"tb-schreib-anzeige tb-schreib-anzeige--leer" + extra} {...aria}><p>{leer}</p></div>;
  return <div id={id} className={"tb-schreib-anzeige" + extra} {...aria}>{bloecke}</div>;
}
