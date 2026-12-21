// ============================================================
//  ZahlFeld — LE champ d'un montant ou d'une valeur décimale (€, l/100 km,
//  Menge). 04.11.2026 · Business-Audit AUD-D10-301 / AUD-D09-301 (S1).
//
//  LE DÉFAUT. `<input type="number">` en de-DE : « 7,5 » → 75,
//  « 380,50 » → 38050 — la virgule tombait sans un mot, et le montant faux
//  partait en magasin (fahrzeuge.verbrauch_l_100km = 75, une panne à
//  38 050 €, une Warnweste à 750 €).
//
//  LA FORME. Un champ texte `inputMode="decimal"` (clavier chiffré au
//  téléphone) lu par `lib/zahlEingabe.js` : virgule ET point acceptés,
//  « 1.234,56 » lu 1234,56. Hors focus il MONTRE « 1.234,56 ».
//
//  LE CONTRAT AVEC L'ÉCRAN — inchangé. Les gestionnaires reçoivent le même
//  `e.target.value` qu'un champ numérique : forme JavaScript (« 7.5 »), ""
//  pour vide. `Number(e.target.value)`, `zahl()`, `zahlAusDe()` lisent donc
//  la bonne valeur sans qu'un appelant change. Une frappe incomplète
//  (« 7, ») n'émet rien ; une frappe ILLISIBLE n'est jamais avalée en
//  silence : le champ se marque `aria-invalid` et dit pourquoi, et au blur
//  il reprend la valeur enregistrée en le disant (« Wert unverändert »).
//
//  Props : celles d'un `input` (value/defaultValue, onChange, onBlur…), plus
//  `nachkomma` (2), `geld` (deux décimales à l'affichage), `min`/`max`
//  (bornes jugées, pas des attributs HTML), `onWert(n|null)`, `onGueltig(bool)`.
//  `type`, `step`, `inputMode` d'hier sont ignorés. `punktIstDezimal` (04.11.2026,
//  lot perf-transverse) : « . » est aussi la décimale (« 1.789 » €/l = 1,789).
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../i18n.js";
import { zahlAnzeige, zahlEingabeLesen, zahlAusWert } from "../lib/zahlEingabe.js";
import { schalterAn } from "../data/backendFlag.js";
//  HF4 (16.11.2026, DIAG ; p068-azk) — interrupteur AUS `zahlfeld:illisible_zurueck` : au blur d'une
//  frappe ILLISIBLE, le parent revient à la valeur AU FOCUS (`vorher`), PUIS onGueltig(true). Sans lui,
//  le parent restait sur le préfixe lisible tapé en chemin (« 7 » de « 7:30 ») et ba-10 rouvrait le
//  bouton : l'AZK-Korrektur buchait +7 h. AUS = le comportement d'avant, à l'identique.
export const ILLISIBLE_ZURUECK_SCHALTER = "zahlfeld:illisible_zurueck";
const illisibleZurueckAn = () => { try { return schalterAn(ILLISIBLE_ZURUECK_SCHALTER) === true; } catch { return false; } };

export default function ZahlFeld({ value, defaultValue, onChange, onFocus, onBlur, onWert, onGueltig, nachkomma = 2, geld = false,
  punktIstDezimal = false, min, max, vorherExakt = false, className = "", ...rest }) {   // M9 (01.12) R2 : + vorherExakt (hier : sans)
  delete rest.type; delete rest.step; delete rest.inputMode;
  const opt = { nachkomma, punktIstDezimal, min: min === "" || min == null ? null : Number(min), max: max === "" || max == null ? null : Number(max) };
  const kontrolliert = value !== undefined;
  const extern = zahlAnzeige(kontrolliert ? value : defaultValue, { nachkomma, geld, punktIstDezimal });
  const [lokal, setLokal] = useState(extern);
  const [fehler, setFehler] = useState("");
  const fokus = useRef(false);
  const vorher = useRef(null);   // M1.ba-10 · E4 : la valeur (point décimal) au début de la saisie
  useEffect(() => { if (!fokus.current) { setLokal(extern); setFehler(""); } }, [extern]);   // mod-components 10 : une AUTRE valeur arrive du magasin (autre fiche, formulaire vidé, enregistrement) — le « Wert unverändert » d'avant ne la concerne plus
  const ereignis = (e, wert) => ({ ...e, target: { ...e.target, value: wert, name: e.target.name } });
  const punkt = (t) => { const r = zahlEingabeLesen(t, opt); return { ...r, p: r.wert === "" ? "" : r.wert == null ? null : String(r.wert) }; };
  return (
    <>
      <input className={className || undefined} {...rest} type="text" inputMode="decimal" autoComplete="off" lang="de"
        value={lokal}
        aria-invalid={fehler ? "true" : undefined} title={fehler ? tt(fehler) : rest.title}
        onFocus={(e) => { fokus.current = true; vorher.current = vorherExakt && kontrolliert && lokal === extern ? String(zahlAusWert(value) ?? "") : punkt(lokal).p ?? ""; if (onFocus) onFocus(ereignis(e, punkt(lokal).p ?? ""));  /* M9 (01.12) R2 (urlaub:nicht_negativ_1201) : avec vorherExakt (cases Urlaub seulement), la valeur d'avant est la valeur STOCKÉE exacte — un refus (hors bornes, blur HF4) ne réémet jamais l'affichée arrondie (hier : punkt(lokal).p, « -0.123457 » pour -0.1234567) ; sans la prop : à l'identique */ }}
        onChange={(e) => {
          const t = e.target.value;
          setLokal(t);
          const r = punkt(t);
          // « 7, » est une frappe en cours, pas une erreur : on ne crie pas, on n'émet pas.
          setFehler(r.p === null && !/[.,]$|^[+\-\u2212]$/.test(t.trim()) ? r.fehler : "");   // audit2 restes R1 : un « - » seul (AZK-Korrektur ±) est aussi une frappe en cours
          // AUD-D11-406 : l'écran apprend qu'une frappe est HORS BORNES ou illisible (Speichern grisé),
          // au lieu de garder sans le savoir le dernier préfixe lisible (« 100 » de « 1000 »).
          if (onGueltig) onGueltig(r.p !== null);
          if (r.p !== null) { if (onChange) onChange(ereignis(e, r.p)); if (onWert) onWert(r.p === "" ? null : r.wert); }
          // M1.ba-10 · E4 (M2.audit-material, material.md:72) : une frappe HORS BORNES (nombre lisible, au-delà de
          // min/max) ne laisse plus le parent sur le préfixe tapé en chemin (« 15 » au-dessus de max 10 gardait « 1 »,
          // un chiffre faux) : il revient à la valeur d'avant la saisie — celle que le blur affichera (« Wert unverändert »).
          // Une frappe ILLISIBLE (« 🚗 ») garde, elle, la dernière valeur valide (rev-mab3-1111-beleg-blur).
          else if (vorher.current !== null && zahlEingabeLesen(t, { ...opt, min: null, max: null }).wert != null) {
            if (onChange) onChange(ereignis(e, vorher.current));
            if (onWert) onWert(vorher.current === "" ? null : Number(vorher.current));
          }
        }}
        onBlur={(e) => {
          fokus.current = false;
          const r = punkt(lokal);
          if (r.p === null) {
            // Illisible : la vérité reste celle du magasin — ET ON LE DIT.
            setFehler(r.fehler + " — Wert unverändert");
            const zurueck = vorher.current !== null && illisibleZurueckAn() ? vorher.current : null;   // HF4 : la valeur AU FOCUS
            if (zurueck !== null) {
              setLokal(zahlAnzeige(zurueck, { nachkomma, geld, punktIstDezimal }));
              if (onChange) onChange(ereignis(e, zurueck));
              if (onWert) onWert(zurueck === "" ? null : Number(zurueck));
              if (onGueltig) onGueltig(true);
              if (onBlur) onBlur(ereignis(e, zurueck));
              return;
            }
            setLokal(extern);
            if (onGueltig) onGueltig(true);   // M1.ba-10 (transverse.md:66) : la valeur du magasin est rétablie — Speichern ne reste pas gris
            if (onBlur) onBlur(ereignis(e, String(zahlAusWert(kontrolliert ? value : defaultValue) ?? "")));
            return;
          }
          setFehler("");
          setLokal(kontrolliert ? extern : zahlAnzeige(r.p, { nachkomma, geld, punktIstDezimal }));
          if (onBlur) onBlur(ereignis(e, r.p));
        }} />
      {fehler && <span className="hint rot zahl-feld-fehler" role="alert">{tt(fehler)}</span>}
    </>
  );
}
