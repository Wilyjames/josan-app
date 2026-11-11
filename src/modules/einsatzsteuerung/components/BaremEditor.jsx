// ============================================================
//  L'ÉDITEUR DE BARÈME — U7.5.
//
//  CE QUE CET ÉCRAN EXISTE POUR EMPÊCHER.
//
//  Un Geschäftsführer qui règle ses propres poids peut, en toute bonne foi,
//  écrire une clé qui n'existe pas — ou pire, une clé qui ressemble à un
//  verrou (`darfEingeplantWerden`, `SPERRE`…). S'il croit avoir desserré un
//  interdit et qu'on l'écarte en silence, il planifiera pendant des mois avec
//  une conviction fausse, et personne ne saura qu'il a essayé.
//
//  `gfEinstellungPruefen` rend donc DEUX choses : ce qui a été retenu, et ce
//  qui a été ÉCARTÉ avec son motif. Cet écran doit montrer les deux. Un
//  éditeur qui n'afficherait que le résultat serait exactement le « pire des
//  deux mondes » que l'unité nomme.
//
//  ET LES VERROUS NE SE PONDÈRENT PAS. `STRATEGIE_UNANTASTBAR` liste ce
//  qu'aucun barème ne touche : la porte, ses motifs, le poids du titre. Une
//  pondération qui pourrait ouvrir un verrou ne serait pas un réglage, ce
//  serait une dérogation — et une dérogation se signe, elle ne se glisse pas
//  dans un champ numérique.
// ============================================================
import { useState } from "react";
import {
  GEWICHT_SCHLUESSEL, gfEinstellungPruefen, gewichteFuer, baremId,
  STRATEGIE, GEWICHT_LABEL,
} from "../logic.js";

// 01.10.2026 · clause 306 : les libellés des poids vivent dans `logic.js`
// (`GEWICHT_LABEL`), en mots de métier, et servent aussi la phrase d'après.
const LABEL = GEWICHT_LABEL;

export default function BaremEditor({ basis, wer, tt, onSpeichern, onAbbrechen }) {
  const start = basis || gewichteFuer(STRATEGIE.AUSGEWOGEN);
  const [werte, setWerte] = useState(() =>
    Object.fromEntries(GEWICHT_SCHLUESSEL.map((k) => [k, String(start[k] ?? 0).replace(".", ",")])));   // 11.11 (audit F17) : la virgule allemande, celle que le champ lit
  // LES CLÉS ÉTRANGÈRES ARRIVENT PAR ICI, ET PAR NULLE PART AILLEURS.
  //
  // Neuf champs fixes ne peuvent produire aucune clé inconnue — donc, tel
  // quel, cet éditeur rendait `gfEinstellungPruefen` INATTEIGNABLE. Un écran
  // sûr par construction, et une garde que personne ne peut plus déclencher :
  // c'est exactement le genre de règle muette que toute cette campagne passe
  // son temps à débusquer.
  //
  // Or la voie réelle existe : « voici les poids qu'on veut », collés depuis
  // un mail ou un tableur. C'est là qu'un `darfEingeplantWerden: 5` entre, en
  // toute bonne foi. Le champ ci-dessous est cette voie — et la garde y sert.
  const [einfuegen, setEinfuegen] = useState("");
  const [fremde, setFremde] = useState({});
  // 23.09.2026 (Gate Sweep ⑧) — LA CLEF DE CET ENVOI, frappée à l'ouverture
  // de l'éditeur (`clientRequestId`, comme kraftstoff et notation) : un second
  // « Speichern » du même éditeur n'empile pas une seconde ligne d'historique,
  // une nouvelle ouverture reste un nouveau geste. `onSpeichern` la reçoit en
  // second argument et la remet à `baremRepository.wechseln`.
  const [ruf] = useState(() => "bar-" + Math.random().toString(36).slice(2, 12)
    + Date.now().toString(36));

  // On calcule le verdict À CHAQUE FRAPPE, pas au moment d'enregistrer :
  // découvrir qu'une clé a été écartée APRÈS avoir cliqué « enregistrer »
  // laisse croire qu'elle a été acceptée puis perdue.
  // ============================================================
  //  16.10.2026 · BUGS-947 S122-4 et S122-6 (le même défaut, deux fois) —
  //  UN CHAMP VIDE N'EST PAS UN POIDS DE ZERO.
  //
  //  `Number(String("").replace(",", "."))` vaut 0, et 0 est fini : un champ
  //  qu'on vient de vider (ou qui ne porte que des espaces) passait les deux
  //  tests à la fois — il entrait dans `eigene` comme un poids ZERO, et il
  //  était absent de `ungueltig`, donc aucun avertissement. Le critère
  //  disparaissait du barème sans un mot, et l'ordre des propositions
  //  changeait pour tout le monde.
  //
  //  Un seul lecteur de la saisie, maintenant, pour les deux usages : vider
  //  un champ ne vaut pas « zéro », cela veut dire « je n'ai rien dit », et
  //  l'écran le dit à son tour (le champ entre dans `ungueltig`). Qui veut
  //  vraiment zéro tape zéro.
  // ============================================================
  const zahlVon = (x) => {
    const roh = String(x == null ? "" : x).trim();
    if (roh === "") return null;
    const n = Number(roh.replace(",", "."));
    return Number.isFinite(n) ? n : null;
  };
  const eigene = {
    ...fremde,
    ...Object.fromEntries(GEWICHT_SCHLUESSEL
      .map((k) => [k, zahlVon(werte[k])])
      .filter(([, v]) => v !== null)),
  };
  const pruefung = gfEinstellungPruefen(eigene);
  const ungueltig = GEWICHT_SCHLUESSEL.filter((k) => zahlVon(werte[k]) === null);

  return (
    <div className="geld-banner no-print reihe gb-fokus gb-gold" id="barem-editor"
      >
      <b>{tt("Eigene Gewichtung")}</b>
      <span className="fns gb-note" style={{ flexBasis: "100%" }}>
        {tt("Je größer die Zahl, desto stärker zählt der Punkt; ein Minus schiebt nach hinten. Ändert nur die Reihenfolge der Vorschläge — nie die Sperren.")}
      </span>

      {GEWICHT_SCHLUESSEL.map((k) => (
        <label key={k} className="fns"
          style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <span className="gb-note">{tt(LABEL[k] || k)}</span>
          {/* Audit des champs 04.09.2026 — `num` (alignement à droite,
              chiffres tabulaires : un « − » ne saute plus d'une ligne à
              l'autre) et `w-menge` (largeur nommée en ch) remplacent la
              largeur en px, qui débordait sous 390 px. */}
          <input className="inp num w-menge" type="text" inputMode="decimal"
            value={werte[k]}
            onChange={(e) => setWerte({ ...werte, [k]: e.target.value })}/>
        </label>
      ))}

      <span style={{ flexBasis: "100%", height: 0 }}/>
      <label className="fns" style={{ display: "flex", alignItems: "center", gap: 4, flexGrow: 1 }}>
        <span className="gb-note">{tt("Einfügen")}</span>
        <input className="inp" type="text" style={{ flexGrow: 1 }}
          placeholder={'{"satz": -2, "darfEingeplantWerden": 5}'}
          value={einfuegen}
          onChange={(e) => {
            setEinfuegen(e.target.value);
            let o;
            try { o = JSON.parse(e.target.value); } catch { o = null; }
            if (!o || typeof o !== "object") { setFremde({}); return; }
            // On sépare : les clés CONNUES remplissent les champs (le GF voit
            // ce qu'il a collé), les INCONNUES partent au verdict. Les fondre
            // ferait disparaître les secondes sans un mot.
            const bekannt = {}, rest = {};
            for (const [k, v] of Object.entries(o)) {
              if (GEWICHT_SCHLUESSEL.includes(k)) bekannt[k] = String(v);
              else rest[k] = v;
            }
            if (Object.keys(bekannt).length) setWerte((w) => ({ ...w, ...bekannt }));
            setFremde(rest);
          }}/>
      </label>
      <span style={{ flexBasis: "100%", height: 0 }}/>
      <span className="wchip" title={tt("Wird mit der Entscheidung festgehalten")}>
        {baremId(pruefung.gewichte)}
      </span>

      {/* CE QUI A ÉTÉ ÉCARTÉ, ET POURQUOI. Le cœur de l'unité. */}
      {pruefung.abgelehnt.map((a) => (
        <span key={a.schluessel}
          className={"wchip " + (a.grund === "gesetzliche_sperre" ? "red" : "amber")}
          title={a.grund === "gesetzliche_sperre"
            ? tt("Eine gesetzliche Sperre lässt sich nicht gewichten")
            : tt("Unbekannter Schlüssel — ignoriert")}>
          {`${a.schluessel} ${tt("verworfen")}`}</span>
      ))}
      {ungueltig.length > 0 && (
        <span className="wchip red" title={ungueltig.join(", ")}>
          {`${ungueltig.length}× ${tt("keine Zahl")}`}</span>)}

      <span className="grow"/>
      {/* S38 (11.09.2026) — la pastille rouge nomme DÉJÀ les clefs fautives ;
          le bouton dit à quoi ce gris tient, pour qui ne la lit pas. */}
      <button className="linkbtn" disabled={ungueltig.length > 0}
        title={ungueltig.length > 0 ? tt("Zuerst die ungültigen Werte korrigieren") : ""}
        onClick={() => onSpeichern(pruefung.gewichte, ruf)}>{tt("Speichern")}</button>
      <button className="linkbtn" onClick={onAbbrechen}>{tt("Abbrechen")}</button>
      {wer ? <span className="fns gb-note">{wer}</span> : null}
    </div>
  );
}
