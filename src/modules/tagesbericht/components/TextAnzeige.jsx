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
import { tagesberichtDesignAn } from "../schalter.js";

// Lot « Schrift » (26.11.2026, clé tagesbericht:design) : les textes repris du classeur Excel portent souvent des listes
//  TAPÉES que la syntaxe de la barre ne lit pas : puces « • », ou « - » / « 1. » au-delà de trois espaces de retrait.
//  Au RENDU seulement (le texte stocké ne change pas d'un octet), une suite d'AU MOINS DEUX lignes consécutives tapées de
//  la même façon — « • », « - » ou « 1. », SUIVI D'UNE ESPACE — se lit comme une vraie liste, alignée comme celles de la
//  barre, avec SA marque (• reste •, - devient la marque – de la barre, 1. garde son numéro). On n'invente jamais de
//  liste (réserve R2 du k97p) : une ligne seule, « 2.OG », « 1.FC Köln », « 1)Text », « *Preise netto », « → siehe oben »
//  restent du texte, tels quels. Clé AUS : le rendu d'hier.
const designAn = () => { try { return tagesberichtDesignAn() === true; } catch { return false; } };
const GETIPPT_PUNKT = /^\s*([•-])\s+/u;
const GETIPPT_NUMMER = /^\s*(\d{1,3})\.\s+/;

/** La ligne (ses nœuds) commence-t-elle par une puce ou un numéro tapés suivis d'une espace ?
 *  → { art: "punkt"|"nummer", zeichen, nr, rest } (rest : les nœuds sans la marque), ou null. */
function getippt(zeile) {
  const erst = zeile[0];
  if (typeof erst !== "string") return null;
  let m = GETIPPT_PUNKT.exec(erst), art = "punkt", nr = null, zeichen = m ? m[1] : null;
  if (!m) { m = GETIPPT_NUMMER.exec(erst); art = "nummer"; nr = m ? Number(m[1]) : null; zeichen = "1."; }
  if (!m) return null;
  const vorn = erst.slice(m[0].length);
  const rest = vorn ? [vorn, ...zeile.slice(1)] : zeile.slice(1);
  const inhalt = rest.some((k) => typeof k !== "string" || k.trim() !== "");
  return inhalt ? { art, zeichen, nr, rest } : null;
}

/** Un paragraphe sous la clé : ses lignes, groupées en morceaux (lignes simples / liste tapée d'au moins deux lignes). */
function absatzMitGetippt(b, key) {
  const teile = [];
  const zeile = (z) => { const l = teile[teile.length - 1]; if (l && l.art === "zeilen") l.zeilen.push(z); else teile.push({ art: "zeilen", zeilen: [z] }); };
  const gs = b.zeilen.map(getippt);
  for (let i = 0; i < b.zeilen.length;) {
    const g = gs[i];
    let j = i + 1;
    if (g) while (j < b.zeilen.length && gs[j] && gs[j].art === g.art && gs[j].zeichen === g.zeichen) j++;
    if (g && j - i >= 2) teile.push({ art: g.art, zeichen: g.zeichen, punkte: gs.slice(i, j) });
    else for (let n = i; n < j; n++) zeile(b.zeilen[n]);
    i = j;
  }
  if (teile.length === 1 && teile[0].art === "zeilen") return [<p key={key}>{zeilenMitUmbruch(b.zeilen, key)}</p>];
  return teile.map((t, i) => {
    const k = key + ".t" + i;
    const weiter = i > 0 ? "ja" : undefined;   // la suite du même paragraphe : un pas plus serré
    if (t.art === "zeilen") return <p key={k} data-fortsetzung={weiter}>{zeilenMitUmbruch(t.zeilen, k)}</p>;
    if (t.art === "nummer") {
      return <ol key={k} className="tb-schreib-liste" data-getippt="ja" data-fortsetzung={weiter}>
        {t.punkte.map((p, n) => <li key={n} value={p.nr}>{inline(p.rest, k + "." + n)}</li>)}</ol>;
    }
    return <ul key={k} className="tb-schreib-liste" data-getippt={t.zeichen === "•" ? "punkt" : "ja"} data-fortsetzung={weiter}>
      {t.punkte.map((p, n) => <li key={n}>{inline(p.rest, k + "." + n)}</li>)}</ul>;
  });
}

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
  const design = designAn();
  return parse(text).flatMap((b, n) => {
    const key = "b" + n;
    if (b.typ === "absatz") return design ? absatzMitGetippt(b, key) : <p key={key}>{zeilenMitUmbruch(b.zeilen, key)}</p>;
    if (b.art === "nummer") {
      return <ol key={key} className="tb-schreib-liste">{b.punkte.map((p, i) => <li key={i} value={p.nr}>{inline(p.inhalt, key + "." + i)}</li>)}</ol>;
    }
    if (b.art === "check") {
      return (
        <ul key={key} className="tb-schreib-check">
          {b.punkte.map((p, i) => (
            <li key={i} data-erledigt={p.erledigt ? "ja" : "nein"}>
              <span className="tb-schreib-haken" role="img" aria-label={p.erledigt ? tt("erledigt") : tt("offen")}>{p.erledigt ? "☑" : "☐"}</span>{design ? null : " "}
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
