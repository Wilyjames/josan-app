// ============================================================
//  TAGESBERICHT · SchreibFeld — le champ d'écriture confortable (lot A11, 24.11.2026).
//  Ordre du propriétaire : « beaucoup d'espace pour écrire, la saisie confortable, des
//  paragraphes, souligner, des feutres ».
//
//  <SchreibFeld id value onChange(text) onBlur? titel max? disabled? nurLesen?
//               aria-describedby? aria-invalid? zaehlerId? />
//  Même contrat que le <textarea> d'hier dans ThemaKarte : la valeur est du TEXTE (syntaxe de
//  textFormat.js), onChange reçoit la chaîne entière, l'id et les aria-* sont ceux du champ.
//
//  CE QU'IL OFFRE.
//   · Une grande zone : au moins 8 lignes, elle grandit avec le texte (field-sizing:content, et
//     `rows` qui suit les lignes là où le navigateur ne le sait pas), police ≥ 16 px (pas de zoom
//     iOS), interligne 1,6, pleine largeur.
//   · Une barre d'outils maison au-dessus (role=toolbar, un seul arrêt de Tab, flèches) :
//     Fett, Kursiv, Unterstrichen, Textmarker (4 teintes dans une petite palette maison, jamais de
//     liste native), Aufzählung, Nummerierung, Checkliste, Absatz, Vorschau, Groß schreiben.
//     aria-pressed dit ce qui est déjà formaté à la sélection ; re-cliquer retire la forme.
//     Ctrl/Cmd+B/I/U ; Entrée continue une liste, Entrée sur un point vide la termine.
//     Ctrl/Cmd+S remonte à TagEditor (enregistrer) : jamais arrêté ici.
//   · « Groß schreiben » : une feuille qui couvre l'écran, en <dialog> ouvert par showModal() —
//     la couche haute du navigateur, sans position fixe ni z-index dans nos feuilles ; Échap et
//     « Fertig » la ferment, le focus revient au champ. Le même champ (même id) y vit le temps
//     de la feuille ; à sa place, la lecture formatée.
//   · La Vorschau (lecture formatée, celle que verra la Geschäftsführung) sous le champ — à côté
//     dans la grande feuille, sur un écran large. Elle s'ouvre d'elle-même dès qu'une forme
//     existe, et se ferme ou se rouvre d'un geste. Le champ reste un textarea : le curseur va là
//     où l'on touche, rien ne saute pendant la frappe, et la barre agit sur le vrai texte.
//   · Coller : toujours du texte nu (textFormat.einfuegen), paragraphes gardés, coupé à la limite.
//   · Le compteur, discret, se signale à l'approche de la limite (≥ 90 %).
//  nurLesen : TextAnzeige seule, ni barre ni champ. disabled : le champ et la barre inertes.
// ============================================================
import { useId, useLayoutEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { TEXT_MAX } from "../konstanten.js";
import { MARKER_FARBEN, aktiveArten, umschliessen, zeilePraefix, absatz, zeilenUmbruch, einfuegen, hatFormat } from "../textFormat.js";
import TextAnzeige from "./TextAnzeige.jsx";

export const MIN_ZEILEN = 8;
const MAX_ZEILEN = 60;
/** Le compteur se signale à partir de cette part de la limite. */
export const ZAEHLER_NAH = 0.9;

const FARB_NAME = { gelb: "Gelb", gruen: "Grün", blau: "Blau", rosa: "Rosa" };

/** La feuille « Groß schreiben » : ouverte en modale (couche haute) dès qu'elle est montée,
 *  refermée à son démontage. Un ref à nettoyage, STABLE (fonction de module), comme blattFokus. */
function blattOeffnen(n) {
  if (!n) return undefined;
  try { if (typeof n.showModal === "function" && !n.open) n.showModal(); } catch { /* déjà ouverte, ou pas de DOM */ }
  return () => { try { if (n.open && typeof n.close === "function") n.close(); } catch { /* démontée */ } };
}

const zeilenVon = (t) => Math.min(MAX_ZEILEN, Math.max(MIN_ZEILEN, String(t || "").split("\n").length + 1));

export default function SchreibFeld({
  id, value = "", onChange, onBlur, titel = "", max = TEXT_MAX, disabled = false, nurLesen = false,
  zaehlerId, "aria-describedby": beschrieben, "aria-invalid": ungueltig, "aria-labelledby": benannt,
  werkzeugEnde = null,   // M9 schrift2 (clé design) : un bloc à DROITE de la barre, hors du role=toolbar ; null : la barre d'hier
}) {
  const eigen = useId();
  const basis = String(id || "tb-schreib-" + eigen);
  const wert = value == null ? "" : String(value);
  const feld = useRef(null);
  const auswahl = useRef(null);            // la dernière sélection connue [a, b] (le bouton prend le focus)
  const ziel = useRef(null);               // la sélection à poser après le prochain rendu
  const [sel, setSel] = useState([wert.length, wert.length]);
  const [gross, setGross] = useState(false);
  const [vorschau, setVorschau] = useState(null);   // null : d'elle-même (dès qu'une forme existe)
  const [palette, setPalette] = useState(false);
  const [fokusKnopf, setFokusKnopf] = useState(0);
  const schliessen = () => { ziel.current = jetzt(); setGross(false); };

  // Après une action de la barre : le champ reprend le focus et la sélection calculée.
  useLayoutEffect(() => {
    const z = ziel.current, n = feld.current;
    if (!z || !n) return;
    ziel.current = null;
    try { n.focus(); if (typeof n.setSelectionRange === "function") n.setSelectionRange(z[0], z[1]); } catch { /* pas de DOM */ }
  });
  if (nurLesen) return <TextAnzeige text={wert} id={id} aria-labelledby={benannt} role={benannt ? "group" : undefined} />;

  const jetzt = () => {
    const n = feld.current;
    if (n && typeof n.selectionStart === "number" && n.ownerDocument && n.ownerDocument.activeElement === n) return [n.selectionStart, n.selectionEnd];
    return auswahl.current || sel;
  };
  const merken = (t) => { if (t && typeof t.selectionStart === "number") { const s = [t.selectionStart, t.selectionEnd]; auswahl.current = s; setSel(s); } };
  const setzen = (r) => {
    if (!r) return false;
    ziel.current = [r.selStart, r.selEnd];
    auswahl.current = [r.selStart, r.selEnd];
    setSel([r.selStart, r.selEnd]);
    if (r.text !== wert && typeof onChange === "function") onChange(r.text);
    return true;
  };
  const tun = (fn) => { if (disabled) return; const [a, b] = jetzt(); setzen(fn(wert, a, b)); };
  const form = (art) => tun((t, a, b) => umschliessen(t, a, b, art, { max }));
  const zeile = (art) => tun((t, a, b) => zeilePraefix(t, a, b, art, { max }));

  const aktiv = aktiveArten(wert, sel[0], sel[1]);
  const markerAktiv = MARKER_FARBEN.find((f) => aktiv.has(f)) || "";
  const zeigeVorschau = vorschau == null ? hatFormat(wert) : vorschau;
  const nah = wert.length >= Math.floor(max * ZAEHLER_NAH);

  /** Ce que fait chaque bouton (lu au geste, jamais au rendu). */
  const handeln = (k) => {
    if (k === "fett" || k === "kursiv" || k === "unterstrichen") return form(k);
    if (k === "marker") return setPalette((p) => !p);
    if (k.startsWith("farbe-")) { form(k.slice(6)); return setPalette(false); }
    if (k === "punkt" || k === "nummer" || k === "check") return zeile(k);
    if (k === "absatz") return tun((t, a, b) => absatz(t, a, b, { max }));
    if (k === "vorschau") return setVorschau(!zeigeVorschau);
    if (k === "gross") { ziel.current = jetzt(); setPalette(false); setGross(true); }
    return undefined;
  };
  const knoepfe = [
    { k: "fett", label: tt("Fett"), zeichen: <strong>F</strong>, kurz: "B", druck: aktiv.has("fett") },
    { k: "kursiv", label: tt("Kursiv"), zeichen: <em>K</em>, kurz: "I", druck: aktiv.has("kursiv") },
    { k: "unterstrichen", label: tt("Unterstrichen"), zeichen: <u>U</u>, kurz: "U", druck: aktiv.has("unterstrichen") },
    { k: "marker", label: tt("Textmarker"), zeichen: <mark className={"tb-marker-" + (markerAktiv || "gelb")}>{tt("Marker")}</mark>, offen: palette },
    ...(palette ? MARKER_FARBEN.map((f) => ({
      k: "farbe-" + f, label: tt("Textmarker") + " " + tt(FARB_NAME[f]), farbe: f, druck: aktiv.has(f),
      zeichen: <mark className={"tb-marker-" + f}>{tt(FARB_NAME[f])}</mark>,
    })) : []),
    { k: "punkt", label: tt("Aufzählung"), zeichen: "–", druck: aktiv.has("punkt"), trenner: true },
    { k: "nummer", label: tt("Nummerierung"), zeichen: "1.", druck: aktiv.has("nummer") },
    { k: "check", label: tt("Checkliste"), zeichen: "☐", druck: aktiv.has("check") },
    { k: "absatz", label: tt("Absatz"), zeichen: "¶" },
    { k: "vorschau", label: tt("Vorschau"), zeichen: tt("Vorschau"), druck: zeigeVorschau, trenner: true },
    ...(gross ? [] : [{ k: "gross", label: tt("Groß schreiben"), zeichen: tt("Groß schreiben") }]),
  ];
  const aktivKnopf = Math.min(fokusKnopf, knoepfe.length - 1);

  /** Un seul arrêt de Tab dans la barre : les flèches, Début et Fin passent d'un bouton à l'autre. */
  const leisteTaste = (e) => {
    const nach = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    const ende = e.key === "Home" ? 0 : e.key === "End" ? knoepfe.length - 1 : null;
    if (nach == null && ende == null) return;
    e.preventDefault();
    const i = ende != null ? ende : (aktivKnopf + nach + knoepfe.length) % knoepfe.length;
    setFokusKnopf(i);
    const liste = e.currentTarget && typeof e.currentTarget.querySelectorAll === "function" ? e.currentTarget.querySelectorAll("button") : null;
    if (liste && liste[i]) liste[i].focus();
  };

  const leiste = (
    <div className="tb-werkzeugleiste" role="toolbar" aria-label={tt("Textformat")} aria-controls={basis} onKeyDown={leisteTaste}>
      {knoepfe.map((k, i) => (
        <button
          key={k.k}
          type="button"
          className={"tb-schreib-knopf" + (k.trenner ? " tb-schreib-knopf--trenner" : "") + (k.farbe ? " tb-schreib-farbe" : "")}
          aria-label={k.label}
          aria-keyshortcuts={k.kurz ? "Control+" + k.kurz + " Meta+" + k.kurz : undefined}
          title={k.label + (k.kurz ? " (Strg+" + k.kurz + ")" : "")}
          aria-pressed={k.druck === undefined ? undefined : k.druck ? "true" : "false"}
          aria-expanded={k.offen === undefined ? undefined : k.offen ? "true" : "false"}
          data-knopf={k.k}
          tabIndex={i === aktivKnopf ? 0 : -1}
          disabled={disabled}
          onMouseDown={(e) => { if (e && typeof e.preventDefault === "function") e.preventDefault(); }}
          onFocus={() => setFokusKnopf(i)}
          onClick={() => handeln(k.k)}
        >
          {k.zeichen}
        </button>
      ))}
    </div>
  );

  const taste = (e) => {
    const mod = e.ctrlKey || e.metaKey;
    const key = String(e.key || "").toLowerCase();
    if (mod && !e.altKey && !e.shiftKey && (key === "b" || key === "i" || key === "u")) {
      e.preventDefault();
      merken(e.target);
      form(key === "b" ? "fett" : key === "i" ? "kursiv" : "unterstrichen");
      return;
    }
    if (e.key === "Enter" && !mod && !e.shiftKey && !e.altKey && !(e.nativeEvent && e.nativeEvent.isComposing)) {
      const t = e.target && typeof e.target.selectionStart === "number" ? e.target : null;
      const [a, b] = t ? [t.selectionStart, t.selectionEnd] : jetzt();
      const r = zeilenUmbruch(wert, a, b, { max });
      if (r) { e.preventDefault(); setzen(r); }
    }
  };

  const kleben = (e) => {
    const daten = e && e.clipboardData;
    if (!daten || typeof daten.getData !== "function" || disabled) return;
    e.preventDefault();
    const t = e.target && typeof e.target.selectionStart === "number" ? e.target : null;
    const [a, b] = t ? [t.selectionStart, t.selectionEnd] : jetzt();
    setzen(einfuegen(wert, a, b, daten.getData("text/plain"), { max }));
  };

  const textfeld = (
    <textarea
      id={basis}
      ref={feld}
      className="tb-schreib-text"
      rows={zeilenVon(wert)}
      maxLength={max}
      value={wert}
      disabled={disabled}
      spellCheck
      aria-invalid={ungueltig}
      aria-describedby={beschrieben}
      aria-labelledby={benannt}
      onChange={(e) => { merken(e.target); if (typeof onChange === "function") onChange(e.target.value); }}
      onSelect={(e) => merken(e.target)}
      onKeyDown={taste}
      onPaste={kleben}
      onBlur={(e) => { merken(e.target); if (typeof onBlur === "function") onBlur(e); }}
    />
  );
  const zaehler = (
    <span id={zaehlerId} className={"tb-hinweis tb-schreib-zaehler" + (nah ? " tb-schreib-zaehler--nah" : "")}>
      {`${wert.length} / ${max}`}
    </span>
  );
  const vorschauBlock = zeigeVorschau ? (
    <div className="tb-schreib-vorschau">
      <span className="tb-feld-label">{tt("Vorschau")}</span>
      <TextAnzeige text={wert} leer={tt("Noch nichts geschrieben")} />
    </div>
  ) : null;

  if (gross) {
    const titelId = basis + "-blatt-titel";
    return (
      <div className="tb-schreib">
        <TextAnzeige text={wert} leer={tt("Noch nichts geschrieben")} />
        <p className="tb-hinweis">{tt("Wird im großen Fenster bearbeitet")}</p>
        <dialog className="tb-schreib-blatt" ref={blattOeffnen} aria-labelledby={titelId}
          onCancel={(e) => { if (e && typeof e.preventDefault === "function") e.preventDefault(); schliessen(); }}
          onKeyDown={(e) => { if (e.key === "Escape" && typeof e.stopPropagation === "function") e.stopPropagation(); }}>
          <div className="tb-schreib-blatt-kopf">
            <h2 id={titelId}>{titel || tt("Groß schreiben")}</h2>
            <button type="button" className="tb-knopf tb-knopf-prim" data-knopf="fertig" onClick={schliessen}>{tt("Fertig")}</button>
          </div>
          {leiste}
          <div className={"tb-schreib-blatt-koerper" + (zeigeVorschau ? " tb-schreib-blatt-koerper--zwei" : "")}>
            {textfeld}
            {vorschauBlock}
          </div>
          {zaehler}
        </dialog>
      </div>
    );
  }

  return (
    <div className="tb-schreib">
      {werkzeugEnde ? <div className="tb-werkzeug-zeile">{leiste}{werkzeugEnde}</div> : leiste}
      {textfeld}
      {zaehler}
      {vorschauBlock}
    </div>
  );
}
