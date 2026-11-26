// ============================================================
//  TAGESBERICHT · COCKPIT — LA MATRICE PERSONNE × MOIS (lot A6).
//  Deux grilles du classeur, un seul composant :
//   · art="tage"    « Erfasste Tage je Monat »  : jours saisis par mois, puis Erfasst / Soll / Offen / Quote ;
//   · art="stunden" « Arbeitsstunden je Monat » : heures par mois, puis Gesamt / Ø Std./Tag / Einsatztage.
//  Une ligne TEAM GESAMT ferme la grille. Carte de chaleur tb-heat-0…4 (tage : quote du mois ;
//  stunden : part du plus grand mois de la grille). Un clic sur une case de personne ouvre
//  ce mois (onMonatOeffnen). La grille défile DANS son cadre, jamais la page (téléphone).
//  Composant PUR : les chiffres viennent de teamKennzahlen (logic.js) via TeamCockpit.
// ============================================================
/* eslint-disable react-refresh/only-export-components -- les formats et la chaleur sont exportés pour TeamCockpit et le banc */
import { tt } from "../../../i18n.js";
import { tagesberichtDesignAn } from "../schalter.js";

const ZAHL = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
export const zahlText = (n) => (n === null || n === undefined || !Number.isFinite(Number(n)) ? "—" : ZAHL.format(Number(n)));
export const quoteText = (q) => (q === null || q === undefined || !Number.isFinite(Number(q)) ? "—" : Math.round(Math.min(1, Number(q)) * 100) + " %");

/** Chaleur d'une case « jours » : la part du Soll du mois qui est saisie. */
export function heatTage(k) {
  const soll = Number(k && k.soll) || 0;
  if (!soll) return 0;
  const q = Math.min(1, (Number(k.erfasst) || 0) / soll);
  if (q >= 1) return 4;
  if (q >= 0.75) return 3;
  if (q >= 0.5) return 2;
  return q > 0 ? 1 : 0;
}

/** Chaleur d'une case « heures » : la part du plus grand mois de la grille. */
export function heatStunden(stunden, max) {
  const s = Number(stunden) || 0;
  if (s <= 0 || !(max > 0)) return 0;
  return Math.max(1, Math.min(4, Math.ceil((s / max) * 4)));
}

const SPALTEN = {
  tage: [
    { key: "erfasst", label: "Erfasst", text: (k) => zahlText(k.erfasst) },
    { key: "soll", label: "Soll", text: (k) => zahlText(k.soll) },
    { key: "offen", label: "Offen", text: (k) => zahlText(k.offen) },
    { key: "quote", label: "Quote", text: (k) => quoteText(k.quote) },
  ],
  stunden: [
    { key: "stunden", label: "Gesamt", text: (k) => zahlText(k.stunden) },
    { key: "schnitt", label: "Ø Std./Tag", text: (k) => zahlText(k.schnitt) },
    { key: "einsatz", label: "Einsatztage", text: (k) => zahlText(k.einsatz) },
  ],
};

/**
 * @param {{ titel?: string, art?: "tage"|"stunden",
 *           monate: { jahr:number, monat:number, label:string }[],
 *           zeilen: { profil_id:string, name:string, proMonat:object[], gesamt:object }[],
 *           summe: { proMonat:object[], gesamt:object },
 *           onMonatOeffnen?: (profil_id:string, jahr:number, monat:number)=>void }} props
 */
export default function MonatsMatrix({ titel = "", art = "tage", monate = [], zeilen = [], summe, onMonatOeffnen }) {
  const stunden = art === "stunden";
  const spalten = SPALTEN[stunden ? "stunden" : "tage"];
  const wert = (k) => (stunden ? Number(k && k.stunden) || 0 : Number(k && k.erfasst) || 0);
  const max = stunden ? Math.max(0, ...zeilen.flatMap((z) => (z.proMonat || []).map(wert))) : 0;
  // Design TB.2 n° 10 : aucune couleur de performance par personne — sous la clé design, la case « jours » d'une PERSONNE
  // (la quote du mois) n'a plus de chaleur or (bouton neutre) ; la ligne TEAM GESAMT la garde. AUS : la chaleur d'hier.
  let neutral = false;
  try { neutral = !stunden && tagesberichtDesignAn() === true; } catch { neutral = false; }
  const heat = (k) => (stunden ? heatStunden(wert(k), max) : heatTage(k));
  const fuss = summe || { proMonat: [], gesamt: {} };
  const maxSumme = stunden ? Math.max(0, ...(fuss.proMonat || []).map(wert)) : 0;
  const heatSumme = (k) => (stunden ? heatStunden(wert(k), maxSumme) : heatTage(k));

  return (
    // le défilement dans le cadre (téléphone) vient de la feuille : .tb-matrix{overflow-x:auto;max-width:100%}
    <div className="tb-matrix" data-matrix={art} role="region" aria-label={titel} tabIndex={0}>
      <table>
        <thead className="tb-matrix-kopf">
          <tr>
            <th scope="col">{tt("Person")}</th>
            {monate.map((m) => <th key={m.jahr + "-" + m.monat} scope="col">{m.label}</th>)}
            {spalten.map((s) => <th key={s.key} scope="col" className="tb-matrix-summe">{tt(s.label)}</th>)}
          </tr>
        </thead>
        <tbody>
          {zeilen.map((z) => (
            <tr key={z.profil_id} className="tb-matrix-zeile" data-person={z.profil_id}>
              <th scope="row">{z.name}</th>
              {monate.map((m, i) => {
                const k = (z.proMonat && z.proMonat[i]) || {};
                const text = stunden ? zahlText(k.stunden) : zahlText(k.erfasst);
                const titelZelle = stunden
                  ? z.name + " · " + m.label + ": " + zahlText(k.stunden) + " " + tt("Std.")
                  : z.name + " · " + m.label + ": " + zahlText(k.erfasst) + " " + tt("von") + " " + zahlText(k.soll) + " " + tt("Tagen erfasst");
                return (
                  <td key={m.jahr + "-" + m.monat}>
                    <button
                      type="button"
                      className={neutral ? "tb-matrix-zelle" : "tb-matrix-zelle tb-heat-" + heat(k)}
                      data-monat={m.jahr + "-" + m.monat}
                      title={titelZelle}
                      aria-label={titelZelle + " — " + tt("Monat öffnen")}
                      onClick={() => { if (onMonatOeffnen) onMonatOeffnen(z.profil_id, m.jahr, m.monat); }}
                    >{text}</button>
                  </td>
                );
              })}
              {spalten.map((s) => <td key={s.key} className="tb-matrix-summe">{s.text(z.gesamt || {})}</td>)}
            </tr>
          ))}
          <tr className="tb-matrix-zeile tb-matrix-summe" data-person="TEAM">
            <th scope="row">{tt("TEAM GESAMT")}</th>
            {monate.map((m, i) => {
              const k = (fuss.proMonat && fuss.proMonat[i]) || {};
              return (
                <td key={m.jahr + "-" + m.monat} className={"tb-matrix-zelle tb-heat-" + heatSumme(k)}>
                  {stunden ? zahlText(k.stunden) : zahlText(k.erfasst)}
                </td>
              );
            })}
            {spalten.map((s) => <td key={s.key} className="tb-matrix-summe">{s.text(fuss.gesamt || {})}</td>)}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
