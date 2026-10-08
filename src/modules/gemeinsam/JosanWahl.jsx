// Wortlaut 459 : « Partt dans l app ou c est comme ca doit etre rapidement
// corriger » (Wilfrid, CEO). Les listes de choix natives ne paraissent plus
// dans l'app ; ce module en est la loi écrite.
// ============================================================
//  CLAUSE 459 — UNE LISTE DE CHOIX DE LA MAISON, À LA PLACE DE CELLE DU
//  SYSTÈME.
//
//  CE QUE WILFRID A VU, deux fois, en photo : « C trop moche ca », puis
//  « Partt dans l app ou c est comme ca doit etre rapidement corriger ». Un
//  `<select>` natif sur Android ouvre la liste du SYSTÈME : grand panneau
//  gris, boutons radio d'Android, par-dessus l'écran, sans un seul trait de
//  l'app. Aucune feuille de style ne corrige cela : le menu déroulant d'un
//  `<select>` n'est pas stylable, c'est le système qui le dessine. Le seul
//  remède est de ne plus employer l'élément natif pour ce geste.
//
//  POURQUOI CE COMPOSANT RESSEMBLE À UN `<select>`. Il y en a 294 dans
//  l'application, répartis sur 70 fichiers. Les réécrire un par un serait
//  294 occasions de se tromper. Celui-ci prend donc EXACTEMENT ce que prend
//  un `<select>` : `value`, `onChange`, et des `<option>` comme enfants. Son
//  `onChange` rend un événement de la même forme (`{ target: { value } }`),
//  si bien que les gestionnaires existants ne changent pas d'une lettre. La
//  conversion d'un appel est le remplacement du nom de la balise et un
//  import, rien d'autre.
//
//  CE QU'IL AJOUTE, et que le natif ne donnait pas : la hauteur du pouce sur
//  chaque ligne (44 px), les jetons de la maison, le clavier (flèches, Entrée,
//  Échap, première lettre), une feuille qui défile au lieu de grandir sans
//  fin (clauses 442 et 462), et le nom de ce qui est choisi lu à voix d'écran.
//
//  CE QU'IL NE FAIT PAS. Il ne remplace pas un `<select multiple>` ni un
//  `<optgroup>` : ces deux-là restent natifs jusqu'à ce qu'un écran en ait
//  vraiment besoin, et le composant le DIT au lieu de rendre un choix faux.
// ============================================================
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../i18n.js";
import { optionenVon } from "./josanWahlOptionen.js";


// 08.10.2026 — LES ACCESSOIRES QUE LE COMPOSANT NE CONNAIT PAS PASSENT QUAND
// MEME. Premiere version : il ne lisait que value, onChange, disabled,
// className, id, data-anker, aria-label et title, et SUPPRIMAIT le reste en
// silence. L agent de conversion du lot 1 l a vu et a refuse cinq
// conversions plutot que de perdre un attribut : un `style`, et quatre
// `data-testid` que des bancs et des sondes lisent pour trouver l element.
// Il a eu raison. Un remplacant qui se dit « exactement comme un select »
// doit porter TOUT ce qu on lui donne, y compris ce qu il ne comprend pas :
// name, required, autoFocus, data-*, style, les gestionnaires de focus. Le
// reste part donc sur le bouton, tel quel.
export default function JosanWahl({
  // FUSION DU 08.10, et les deux cotes avaient raison sur un point. L autre
  // fenetre a nomme `data-testid` et `style` un par un ; c est juste, mais le
  // prochain attribut inconnu se perdrait de nouveau. Le reste part donc en
  // bloc, ce qui ferme la famille entiere. Et `style` reste sur l ENVELOPPE,
  // comme elle l avait vu : un `style` pose sur un select visait sa boite,
  // pas son bouton interieur.
  value, onChange, children, disabled = false, className = "", platzhalter, style, ...reste
}) {
  const anker = reste["data-anker"];
  const [offen, setOffen] = useState(false);
  const [zeiger, setZeiger] = useState(-1);
  const knopf = useRef(null);
  const blatt = useRef(null);
  const options = useMemo(() => optionenVon(children), [children]);
  const wert = value === undefined || value === null ? "" : String(value);
  const gewaehlt = options.find((o) => o.wert === wert) || null;
  const text = gewaehlt ? gewaehlt.text : (platzhalter || tt("— wählen —"));

  const schliessen = useCallback(() => {
    setOffen(false);
    if (knopf.current && typeof knopf.current.focus === "function") knopf.current.focus();
  }, []);

  const waehlen = useCallback((o) => {
    if (!o || o.gesperrt) return;
    // La MÊME forme qu'un <select> : l'appelant ne change pas d'une lettre.
    if (onChange) onChange({ target: { value: o.wert } });
    schliessen();
  }, [onChange, schliessen]);

  // Le clic à côté referme. Posé seulement quand la feuille est ouverte :
  // un écouteur qui vit tout le temps est un écouteur qu'on oublie.
  useEffect(() => {
    if (!offen) return undefined;
    const ailleurs = (ev) => {
      if (blatt.current && !blatt.current.contains(ev.target)
        && knopf.current && !knopf.current.contains(ev.target)) setOffen(false);
    };
    document.addEventListener("mousedown", ailleurs);
    return () => document.removeEventListener("mousedown", ailleurs);
  }, [offen]);

  // Le curseur se pose AU MOMENT DE L OUVERTURE, pas dans un effet : un
  // setState dans un effet declenche un second rendu en cascade, et le garde
  // de la maison le refuse a juste titre.
  const ouvrir = useCallback(() => {
    const i = options.findIndex((o) => o.wert === wert);
    setZeiger(i >= 0 ? i : options.findIndex((o) => !o.gesperrt));
    setOffen(true);
  }, [options, wert]);
  const basculer = useCallback(() => { if (offen) setOffen(false); else ouvrir(); }, [offen, ouvrir]);

  const taste = (ev) => {
    if (!offen) {
      if (ev.key === "Enter" || ev.key === " " || ev.key === "ArrowDown") { ev.preventDefault(); ouvrir(); }
      return;
    }
    if (ev.key === "Escape") { ev.preventDefault(); schliessen(); return; }
    if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); waehlen(options[zeiger]); return; }
    if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
      ev.preventDefault();
      const pas = ev.key === "ArrowDown" ? 1 : -1;
      let i = zeiger;
      for (let n = 0; n < options.length; n++) {
        i = (i + pas + options.length) % options.length;
        if (!options[i].gesperrt) break;
      }
      setZeiger(i);
      return;
    }
    // La première lettre, comme dans un <select> : on va au suivant qui commence par elle.
    if (ev.key.length === 1) {
      const c = ev.key.toLowerCase();
      const depart = zeiger + 1;
      for (let n = 0; n < options.length; n++) {
        const i = (depart + n) % options.length;
        if (!options[i].gesperrt && options[i].text.toLowerCase().startsWith(c)) { setZeiger(i); return; }
      }
    }
  };

  return (
    <div className={"jw" + (className ? " " + className : "")} style={style}>
      <button type="button" ref={knopf} className="jw-knopf"
        disabled={disabled} title={disabled ? tt("Gesperrt") : undefined} {...reste}
        aria-haspopup="listbox" aria-expanded={offen}
        onClick={basculer} onKeyDown={taste}>
        {/* Wortlaut 474 : au téléphone, un libellé long s'ellipse ; le title le
            dit en entier (une liste ne coupe jamais sans le dire). */}
        <span className={"jw-wert" + (gewaehlt ? "" : " jw-leer")}
          title={typeof text === "string" && text ? text : undefined}>{text}</span>
        <span className="jw-pfeil" aria-hidden="true">▾</span>
      </button>
      {offen ? (
        <div className="jw-blatt" ref={blatt} role="listbox" tabIndex={-1}
          aria-activedescendant={zeiger >= 0 && options[zeiger] ? "jw-o-" + zeiger : undefined}
          onKeyDown={taste} data-anker={anker ? anker + ".blatt" : undefined}>
          {options.length === 0 ? (
            <p className="jw-leer-text">{tt("Nichts zur Auswahl.")}</p>
          ) : options.map((o, i) => (
            <button type="button" key={o.wert + "|" + i} id={"jw-o-" + i} role="option"
              aria-selected={o.wert === wert} disabled={o.gesperrt}
              title={o.gesperrt ? tt("Gesperrt") : undefined}
              className={"jw-zeile" + (o.wert === wert ? " jw-an" : "") + (i === zeiger ? " jw-zeiger" : "")}
              onMouseEnter={() => setZeiger(i)} onClick={() => waehlen(o)}>
              <span className="jw-zeile-t">{o.text}</span>
              {o.wert === wert ? <span className="jw-haken" aria-hidden="true">✓</span> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
