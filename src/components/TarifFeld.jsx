// ============================================================
//  TarifFeld — le champ d'un taux ou d'un prix (€/h, h) dans les matrices
//  de tarifs : Stundenlöhne, Preiskatalog je Kunde, Soll/Preis d'un projet.
//
//  EXT-08 (28.10.2026, Anzeige 3.5). LE DÉFAUT MESURÉ À L'ÉCRAN
//  (scripts/ext08-tarif/matrix-bank.mjs, Chromium, lang="de", de-DE) :
//  `<input type="number">` montrait « 19.5 » et, à la frappe de « 19,5 »,
//  posait 195 — la virgule tombait sans un mot. Le navigateur ne localise
//  pas le champ numérique : la maison écrit l'euro avec une virgule
//  (`eurKurz`, les placeholders hérités), le champ le contredisait.
//
//  LA FORME. Un champ texte `inputMode="decimal"` (clavier chiffré au
//  téléphone). Il AFFICHE la virgule et accepte les deux décimales
//  (`deZahl` : « 19,5 », « 19.5 », « 1.234,5 »). Il ÉMET vers l'écran la
//  MÊME chaîne qu'avant (« 19.5 », "" pour vide) : `setLohnSatz`,
//  `katalogSetzen`, `sollSetzen` et le journal (`spur`) ne voient aucune
//  différence — les valeurs enregistrées ne changent pas d'un centime.
//
//  PAS DE SAUT. Pendant la frappe, le champ montre SON texte (« 19, »
//  reste « 19, ») ; la valeur venue du magasin n'est reprise que hors du
//  focus — la leçon de StabilesFeld (24.07). Une frappe incomplète n'émet
//  rien ; au blur, une frappe illisible rend la valeur enregistrée au lieu
//  de rester à l'écran.
//
//  Deux usages, comme les `input` qu'il remplace :
//   · contrôlé   — `value` + `onChange` (émet à chaque frappe lisible) ;
//   · au blur    — `defaultValue` + `onBlur` (Projekte : écrit au blur).
// ============================================================
import { useEffect, useRef, useState } from "react";
import { kommaText, punktText } from "../lib/tarifZahl.js";

export default function TarifFeld({ value, defaultValue, onChange, onFocus, onBlur, className = "", ...rest }) {
  // `type`, `step`, `min` venaient du champ numérique : un champ texte ne les porte pas.
  delete rest.type; delete rest.step; delete rest.min;
  const kontrolliert = value !== undefined;
  const extern = kommaText(kontrolliert ? value : defaultValue);
  const [lokal, setLokal] = useState(extern);
  const fokus = useRef(false);
  useEffect(() => { if (!fokus.current) setLokal(extern); }, [extern]);
  // L'événement que reçoivent les gestionnaires de l'écran : même `target.value`
  // qu'un champ numérique (point décimal, "" pour vide).
  const ereignis = (e, wert) => ({ ...e, target: { ...e.target, value: wert, name: e.target.name } });
  return (
    <input {...rest} type="text" inputMode="decimal" autoComplete="off" lang="de"
      className={className + " tarif-zahl"} value={lokal}
      onFocus={(e) => { fokus.current = true; if (onFocus) onFocus(ereignis(e, punktText(lokal) ?? "")); }}
      onChange={(e) => {
        const t = e.target.value;
        setLokal(t);
        const p = punktText(t);
        if (p !== null && onChange) onChange(ereignis(e, p));
      }}
      onBlur={(e) => {
        fokus.current = false;
        const p = punktText(lokal);
        // Illisible : la vérité est celle du magasin (rien n'a été émis).
        if (p === null) { setLokal(extern); if (onBlur) onBlur(ereignis(e, punktText(extern) ?? "")); return; }
        if (kontrolliert) setLokal(extern);
        else setLokal(kommaText(p));
        if (onBlur) onBlur(ereignis(e, p));
      }} />
  );
}
