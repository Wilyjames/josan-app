// Wortlaut 459 : « Partt dans l app ou c est comme ca doit etre rapidement
// corriger » (Proprietaire, CEO). Les listes de choix natives ne paraissent plus
// dans l'app ; ce module en est la loi écrite.
// ============================================================
//  CLAUSE 459 — UNE LISTE DE CHOIX DE LA MAISON, À LA PLACE DE CELLE DU
//  SYSTÈME.
//
//  CE QUE PROPRIETAIRE A VU, deux fois, en photo : « C trop moche ca », puis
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
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { tt } from "../../i18n.js";
import { optionenVon, blattLage, zeileZeigen } from "./josanWahlOptionen.js";

// ============================================================
//  WORTLAUT 511 (08.10.2026, 15 h 12) : « ici beuague je ne peux pas
//  selectionner le chantier pour le LN-vorbereitung » (Proprietaire, CEO).
//
//  CE QUE LA MESURE A DIT (bureau, 1280 x 900, souris, les deux semaines de
//  production de la clause 377 injectees dans le harnais) : le cablage, la
//  valeur, le clavier, les lignes, tout etait juste. Ce qui manquait etait
//  la PLACE. La section .sec de chaque ecran porte overflow:hidden ; la
//  feuille, posee en absolu dans la section, etait coupee a son bord bas
//  (section jusqu a y = 804, feuille de 620 a 1040). Quatre lignes se
//  voyaient, les sept autres n existaient pour personne, et un clic a leur
//  place tombait sur .content, que l ecouteur « clic a cote » lisait comme
//  une fermeture. La liste native n avait pas ce defaut : le systeme
//  dessine sa liste par-dessus la page, hors de tout conteneur.
//
//  LA FEUILLE SE POSE DONC DANS LE CORPS DU DOCUMENT (createPortal), en
//  position fixe, a l endroit du bouton, mesure a l ouverture et remesure
//  au defilement et au redimensionnement ; au-dessus du bouton quand le
//  bas de la fenetre ne laisse pas quatre lignes. Au telephone, le tiroir
//  du bas de la regle @media (max-width:560px) reste tel quel : la fonction
//  ne rend alors rien a poser. Le bouton nomme sa feuille (aria-controls)
//  puisqu elle ne vit plus sous lui dans l arbre.
// ============================================================
const TELEFON_FRAGE = "(max-width:560px)";
function istTelefon() {
  try { return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(TELEFON_FRAGE).matches; }
  catch { return false; }
}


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
  value, onChange, children, disabled = false, className = "", platzhalter, style, lesen = false, ref: aussenRef, ...reste
}) {
  // Audit 10.11.2026 (écrans M3) — `lesen` : un choix qui n'ÉCRIT rien (un filtre). Sous le garde de lecture seule
  // d'un écran (`<fieldset disabled>`, Fuhrpark), un <button> est gris quoi qu'on fasse ; le déclencheur devient alors
  // un `role="button"` qui n'est pas un contrôle de formulaire (même échappement que LeseKnopf / LeseFeld). La
  // feuille part déjà dans le corps du document, hors du garde.
  const Ausloeser = lesen ? "span" : "button";
  const anker = reste["data-anker"];
  const [offen, setOffen] = useState(false);
  const [zeiger, setZeiger] = useState(-1);
  // Wortlaut 511 : l endroit de la feuille dans la fenetre ; null au
  // telephone, ou la feuille est un tiroir du bas dessine par la regle CSS.
  const [lage, setLage] = useState(null);
  const blattId = useId();
  const knopf = useRef(null);
  // M13 (03.12, revue M3) : sous React 19 un `ref` posé par l'appelant arrive en prop ; dans `...reste` il ÉCRASAIT
  // ref={knopf} (knopf restait null : clic à côté sans effet, feuille non mesurée, focus non rendu). Les deux sont servis ;
  // sans ref de l'appelant, rien ne change.
  const knopfRef = useCallback((el) => {
    knopf.current = el;
    if (typeof aussenRef === "function") aussenRef(el);
    else if (aussenRef && typeof aussenRef === "object") aussenRef.current = el;
  }, [aussenRef]);
  const blatt = useRef(null);
  const leinwand = useRef(null); const blattRef = useCallback((n) => { blatt.current = n; if (n) zeileZeigen(n, n.querySelector(".jw-zeiger")); }, []);   // audit 11.11 : à l ouverture, la ligne choisie est dans la vue
  const options = useMemo(() => optionenVon(children), [children]);
  // Wortlaut 512 : la ligne la plus longue, mesuree sur une toile avec la
  // police du bouton, en gras (la ligne choisie l est, et c est la plus
  // large). Une largeur qui ne se demande pas ne se donne pas : avant, la
  // feuille prenait celle du bouton et une cellule de 58 px repliait
  // « Lohnsteuerklasse » sur six lignes de 140 px.
  const inhaltBreite = useCallback(() => {
    const k = knopf.current;
    if (!k || typeof window === "undefined" || typeof document === "undefined") return 0;
    try {
      if (!leinwand.current) leinwand.current = document.createElement("canvas").getContext("2d");
      const z = leinwand.current;
      if (!z) return 0;
      const s = window.getComputedStyle(k);
      z.font = "700 " + s.fontSize + " " + s.fontFamily;
      return options.reduce((m, o) => Math.max(m, z.measureText(o.text).width), 0);
    } catch { return 0; }
  }, [options]);
  const messen = useCallback(() => {
    const k = knopf.current;
    if (!k || typeof k.getBoundingClientRect !== "function" || typeof window === "undefined") return null;
    return blattLage(k.getBoundingClientRect(), window.innerHeight || 0, istTelefon(),
      { breite: window.innerWidth || 0, inhalt: inhaltBreite() });
  }, [inhaltBreite]);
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
    if (onChange && o.wert !== wert) onChange({ target: { value: o.wert } });   // revue 11.11 : comme le natif, reprendre la ligne choisie n'émet rien
    schliessen();
  }, [onChange, schliessen, wert]);

  // Le clic à côté referme. Posé seulement quand la feuille est ouverte :
  // un écouteur qui vit tout le temps est un écouteur qu'on oublie.
  // MA-TELEFON (24.12) : le brouillon du téléphone (lib/entwurfTelefon.js) remet un choix par cette poignée. Une propriété, pas un attribut : le balisage ne change pas.
  useEffect(() => { if (knopf.current) knopf.current.josanWahl = disabled || lesen ? null : { wert, setzen: (w) => { const o = options.find((x) => x.wert === w && !x.gesperrt); if (o && onChange) onChange({ target: { value: o.wert } }); return !!o; } }; });

  useEffect(() => {
    if (!offen) return undefined;
    const ailleurs = (ev) => {
      if (blatt.current && !blatt.current.contains(ev.target)
        && knopf.current && !knopf.current.contains(ev.target)) setOffen(false);
    };
    document.addEventListener("mousedown", ailleurs);
    return () => document.removeEventListener("mousedown", ailleurs);
  }, [offen]);

  // Wortlaut 511 : la feuille suit son bouton. Le defilement d un parent ou
  // de la page et le redimensionnement la remesurent ; l etat ne change que
  // depuis ces ecouteurs, jamais dans le corps de l effet.
  useEffect(() => {
    if (!offen || typeof window === "undefined") return undefined;
    const folgen = (ev) => { if (ev && blatt.current && ev.target instanceof Node && blatt.current.contains(ev.target)) return; setLage(messen()); };   // audit 11.11 : la feuille qui défile ne se remesure pas
    window.addEventListener("resize", folgen);
    window.addEventListener("scroll", folgen, true);
    return () => { window.removeEventListener("resize", folgen); window.removeEventListener("scroll", folgen, true); };
  }, [offen, messen]);

  // Le curseur se pose AU MOMENT DE L OUVERTURE, pas dans un effet : un
  // setState dans un effet declenche un second rendu en cascade, et le garde
  // de la maison le refuse a juste titre.
  const ouvrir = useCallback(() => {
    const i = options.findIndex((o) => o.wert === wert);
    setZeiger(i >= 0 ? i : options.findIndex((o) => !o.gesperrt));
    setLage(messen());
    setOffen(true);
  }, [options, wert, messen]);
  const basculer = useCallback(() => { if (offen) setOffen(false); else ouvrir(); }, [offen, ouvrir]);

  const taste = (ev) => {
    if (!offen) {
      if (ev.key === "Enter" || ev.key === " " || ev.key === "ArrowDown") { ev.preventDefault(); ouvrir(); }
      return;
    }
    if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); schliessen(); return; }   // audit 11.11 : Échap ferme la LISTE, pas la fenêtre autour (écouteurs window)
    if (ev.key === "Tab") { setOffen(false); return; } if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); waehlen(options[zeiger]); return; }   // audit 11.11 : Tab quitte la liste, elle se ferme (sans retenir Tab)
    if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
      ev.preventDefault();
      const pas = ev.key === "ArrowDown" ? 1 : -1;
      let i = zeiger;
      for (let n = 0; n < options.length; n++) {
        i = (i + pas + options.length) % options.length;
        if (!options[i].gesperrt) break;
      }
      setZeiger(i); zeileZeigen(blatt.current, blatt.current && blatt.current.children[i]);   // audit 11.11 : le curseur du clavier reste dans la vue
      return;
    }
    // La première lettre, comme dans un <select> : on va au suivant qui commence par elle.
    if (ev.key.length === 1) {
      const c = ev.key.toLowerCase();
      const depart = zeiger + 1;
      for (let n = 0; n < options.length; n++) {
        const i = (depart + n) % options.length;
        if (!options[i].gesperrt && options[i].text.toLowerCase().startsWith(c)) { setZeiger(i); zeileZeigen(blatt.current, blatt.current && blatt.current.children[i]); return; }
      }
    }
  };

  // Wortlaut 511 : la feuille, hors de tout conteneur qui coupe. Elle part
  // dans le corps du document quand il existe ; sans document (rendu
  // statique des bancs), elle reste sous le bouton, comme avant. Ecrite
  // comme une expression du rendu, pas comme une fonction appelee pendant
  // le rendu : le lint des refs lirait sinon les gestionnaires comme une
  // lecture de ref au rendu.
  const schwebt = !!lage;
  const feuille = !offen ? null : (
      <div className={"jw-blatt" + (schwebt ? " jw-schwebt" : "")} ref={blattRef} id={blattId} role="listbox" tabIndex={-1}
        style={schwebt ? lage : undefined}
        aria-activedescendant={zeiger >= 0 && options[zeiger] ? blattId + "-o-" + zeiger : undefined}
        onKeyDown={taste} data-anker={anker ? anker + ".blatt" : undefined}>
        {options.length === 0 ? (
          <p className="jw-leer-text">{tt("Nichts zur Auswahl.")}</p>
        ) : options.map((o, i) => (
          <button type="button" key={o.wert + "|" + i} id={blattId + "-o-" + i} role="option"
            data-wert={o.wert} aria-selected={o.wert === wert} disabled={o.gesperrt}
            title={o.gesperrt ? tt("Gesperrt") : o.text}
            className={"jw-zeile" + (o.wert === wert ? " jw-an" : "") + (i === zeiger ? " jw-zeiger" : "")}
            onMouseEnter={() => setZeiger(i)} onClick={() => waehlen(o)}>
            <span className="jw-zeile-t">{o.text}</span>
            {o.wert === wert ? <span className="jw-haken" aria-hidden="true">✓</span> : null}
          </button>
        ))}
      </div>
  );
  const feuilleGesetzt = feuille && typeof document !== "undefined" && document.body
    ? createPortal(feuille, document.body) : feuille;

  return (
    <div className={"jw" + (className ? " " + className : "")} style={style}>
      <Ausloeser {...(lesen ? { role: "button", tabIndex: disabled ? -1 : 0, "aria-disabled": disabled || undefined } : { type: "button", disabled })} ref={knopfRef} className="jw-knopf"
        title={disabled ? tt("Gesperrt") : undefined} {...reste}
        aria-haspopup="listbox" aria-expanded={offen} aria-controls={offen ? blattId : undefined}
        onClick={lesen && disabled ? undefined : basculer} onKeyDown={lesen && disabled ? undefined : taste}>
        {/* Wortlaut 474 : au téléphone, un libellé long s'ellipse ; le title le
            dit en entier (une liste ne coupe jamais sans le dire). */}
        <span className={"jw-wert" + (gewaehlt ? "" : " jw-leer")}
          title={typeof text === "string" && text ? text : undefined}>{text}</span>
        <span className="jw-pfeil" aria-hidden="true">▾</span>
      </Ausloeser>
      {feuilleGesetzt}
    </div>
  );
}
