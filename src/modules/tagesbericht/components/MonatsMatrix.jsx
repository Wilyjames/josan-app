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
export default function MonatsMatrix({ titel = "", art = "tage", monate = [], zeilen = [], summe, onMonatOeffnen, variante = null, periode = null }) {
  if (variante === "design") return <MatrixDesign titel={titel} art={art} monate={monate} zeilen={zeilen} summe={summe} onMonatOeffnen={onMonatOeffnen} periode={periode} />;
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

// ---- M8 design3c (clé tagesbericht:design, posée par TeamCockpit seulement) ----------------------------------------
const anteil = (a, b) => (Number(b) > 0 ? Math.max(0, Math.min(1, (Number(a) || 0) / Number(b))) : 0);
const breite = (q) => ({ width: Math.round(q * 1000) / 10 + "%" });
function MiniBalken({ q, klasse = "tb-cp-mini-balken" }) {
  return <span className={klasse} aria-hidden="true"><span style={breite(q)} /></span>;
}

/**
 * Le tableau propre de la gérante (capture prod 4.png) : UN tableau ; la dernière colonne de mois n'est plus répétée
 * quand elle couvre exactement la période (vue Monat : la colonne NOV = « Erfasst », même calcul teamKennzahlen sur les
 * mêmes bornes — cockpitDaten borne le dernier mois à la période ; voir le RENDU) ; ce mois-là regroupé sous un en-tête
 * discret ; les mois passés compacts, « 16 /22 », mini-barre NEUTRE (n° 10 : jamais d'or, ni pour la quote, ni pour les
 * heures) ; gras sur la seule Quote ; Offen > 0 en warn ; aucune infobulle native (l'info est EN CLAIR, et aria-label).
 * Au téléphone : une liste (le nom dans chaque ligne) — position sticky interdite par la maison (styles.test ②).
 */
function MatrixDesign({ titel, art, monate, zeilen, summe, onMonatOeffnen, periode }) {
  const stunden = art === "stunden";
  const spalten = SPALTEN[stunden ? "stunden" : "tage"];
  const letzter = monate.length ? monate[monate.length - 1] : null;
  const doppelt = !!(periode && letzter && letzter.von === periode.von && letzter.bis === periode.bis);
  const vor = doppelt ? monate.slice(0, -1) : monate;
  const gruppe = doppelt ? letzter.label : tt("Zeitraum");
  const fuss = summe || { proMonat: [], gesamt: {} };
  const maxStd = Math.max(0, ...zeilen.flatMap((z) => vor.map((m, i) => Number(((z.proMonat || [])[i] || {}).stunden) || 0)));
  const maxStdSumme = Math.max(0, ...vor.map((m, i) => Number(((fuss.proMonat || [])[i] || {}).stunden) || 0));
  const oeffnen = (id, m) => { if (onMonatOeffnen && id) onMonatOeffnen(id, m.jahr, m.monat); };
  const ansage = (name, m, k) => (stunden
    ? name + " · " + m.label + ": " + zahlText(k.stunden) + " " + tt("Std.")
    : name + " · " + m.label + ": " + zahlText(k.erfasst) + " " + tt("von") + " " + zahlText(k.soll) + " " + tt("Tagen erfasst"));

  const monatInhalt = (k, max) => (stunden
    ? <><span className="tb-cp-zahl">{zahlText(k.stunden)}</span><MiniBalken q={anteil(k.stunden, max)} /></>
    : <><span className="tb-cp-zahl">{zahlText(k.erfasst)}</span><span className="tb-cp-von">/{zahlText(k.soll)}</span><MiniBalken q={anteil(k.erfasst, k.soll)} /></>);

  const summeZelle = (s, k, knopf) => {
    if (s.key === "quote") {
      const q = k.quote === null || k.quote === undefined || !Number.isFinite(Number(k.quote)) ? null : Math.min(1, Number(k.quote));
      return <span className="tb-cp-quote"><span className="tb-cp-quote-zahl">{quoteText(k.quote)}</span>{q === null ? null : <MiniBalken q={q} klasse="tb-cp-balken" />}</span>;
    }
    if (s.key === "offen") return (Number(k.offen) || 0) > 0 ? <span className="tb-cp-offen" data-warn="ja">{s.text(k)}</span> : <span className="tb-cp-offen">{s.text(k)}</span>;
    if (knopf) return knopf;
    return s.text(k);
  };

  const zeile = (z, k0, proMonat, istSumme) => {
    const k = k0 || {};
    const max = istSumme ? maxStdSumme : maxStd;
    return (
      <tr key={z.id} className={istSumme ? "tb-matrix-zeile tb-matrix-summe tb-cp-summe" : "tb-matrix-zeile"} data-person={z.id}>
        <th scope="row"><span className="tb-cp-name">{z.name}</span></th>
        {vor.map((m, i) => {
          const km = (proMonat && proMonat[i]) || {};
          return (
            <td key={m.jahr + "-" + m.monat} className="tb-cp-monat">
              {istSumme ? <span className="tb-cp-zelle">{monatInhalt(km, max)}</span> : (
                <button type="button" className="tb-matrix-zelle tb-cp-zelle" data-monat={m.jahr + "-" + m.monat}
                  aria-label={ansage(z.name, m, km) + " — " + tt("Monat öffnen")} onClick={() => oeffnen(z.id, m)}>{monatInhalt(km, max)}</button>
              )}
            </td>
          );
        })}
        {spalten.map((s, j) => {
          const knopf = doppelt && j === 0 && !istSumme ? (
            <button type="button" className="tb-matrix-zelle tb-cp-zelle" data-monat={letzter.jahr + "-" + letzter.monat}
              aria-label={ansage(z.name, letzter, (proMonat && proMonat[monate.length - 1]) || {}) + " — " + tt("Monat öffnen")}
              onClick={() => oeffnen(z.id, letzter)}><span className="tb-cp-zahl">{s.text(k)}</span></button>
          ) : null;
          return <td key={s.key} className="tb-cp-summen" data-spalte={s.key} data-gruppe={j === 0 ? "start" : undefined}>{summeZelle(s, k, knopf)}</td>;
        })}
      </tr>
    );
  };

  const listenWerte = (k) => (stunden
    ? zahlText(k.stunden) + " " + tt("Std.") + " · Ø " + zahlText(k.schnitt) + " · " + zahlText(k.einsatz) + " " + tt("Einsatztage")
    : zahlText(k.erfasst) + " " + tt("von") + " " + zahlText(k.soll) + " " + tt("erfasst"));
  const listenMonate = (proMonat) => vor.map((m, i) => {
    const k = (proMonat && proMonat[i]) || {};
    return m.label.slice(0, 3) + " " + (stunden ? zahlText(k.stunden) : zahlText(k.erfasst));
  }).join(" · ");

  return (
    <div className="tb-cp-matrix" data-matrix-design={art}>
      <div className="tb-matrix tb-cp-tabelle" data-matrix={art} role="region" aria-label={titel} tabIndex={0}>
        <table>
          <thead className="tb-matrix-kopf">
            <tr className="tb-cp-gruppen">
              <th scope="col" rowSpan={2}>{tt("Person")}</th>
              {vor.length ? <td colSpan={vor.length} className="tb-cp-gruppe-leer" /> : null}
              <th scope="colgroup" colSpan={spalten.length} className="tb-cp-gruppe">{gruppe}</th>
            </tr>
            <tr>
              {vor.map((m) => <th key={m.jahr + "-" + m.monat} scope="col" className="tb-cp-monat">{m.label}</th>)}
              {spalten.map((s, j) => <th key={s.key} scope="col" className="tb-cp-summen" data-gruppe={j === 0 ? "start" : undefined}>{tt(s.label)}</th>)}
            </tr>
          </thead>
          <tbody>
            {zeilen.map((z) => zeile({ id: z.profil_id, name: z.name }, z.gesamt, z.proMonat, false))}
            {zeile({ id: "TEAM", name: tt("TEAM GESAMT") }, fuss.gesamt, fuss.proMonat, true)}
          </tbody>
        </table>
      </div>
      <ul className="tb-cp-liste" aria-label={titel}>
        {zeilen.map((z) => {
          const k = z.gesamt || {};
          return (
            <li key={z.profil_id} className="tb-cp-listenzeile" data-person-liste={z.profil_id}>
              <button type="button" className="tb-cp-listenknopf" disabled={!letzter || !onMonatOeffnen}
                aria-label={z.name + " · " + listenWerte(k) + (letzter ? " — " + tt("Monat öffnen") : "")} onClick={() => letzter && oeffnen(z.profil_id, letzter)}>
                <span className="tb-cp-listenkopf">
                  <span className="tb-cp-name">{z.name}</span>
                  {stunden ? <span className="tb-cp-zahl">{zahlText(k.stunden)} <span className="tb-cp-einheit">{tt("Std.")}</span></span>
                    : <span className="tb-cp-quote-zahl">{quoteText(k.quote)}</span>}
                </span>
                {stunden ? null : <MiniBalken q={k.quote === null || k.quote === undefined ? 0 : Math.min(1, Number(k.quote) || 0)} klasse="tb-cp-balken" />}
                <span className="tb-cp-listenwerte">{listenWerte(k)}{!stunden && (Number(k.offen) || 0) > 0
                  ? <> · <span className="tb-cp-offen" data-warn="ja">{zahlText(k.offen)} {tt("offen")}</span></> : null}</span>
                {vor.length ? <span className="tb-cp-listenmonate">{listenMonate(z.proMonat)}</span> : null}
              </button>
            </li>
          );
        })}
        <li className="tb-cp-listenzeile tb-cp-summe" data-person-liste="TEAM">
          <span className="tb-cp-listenkopf"><span className="tb-cp-name">{tt("TEAM GESAMT")}</span>
            {stunden ? <span className="tb-cp-zahl">{zahlText((fuss.gesamt || {}).stunden)} <span className="tb-cp-einheit">{tt("Std.")}</span></span>
              : <span className="tb-cp-quote-zahl">{quoteText((fuss.gesamt || {}).quote)}</span>}</span>
          <span className="tb-cp-listenwerte">{listenWerte(fuss.gesamt || {})}</span>
        </li>
      </ul>
    </div>
  );
}
