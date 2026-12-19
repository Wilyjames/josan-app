// ============================================================
//  V2 · ÉCRANS · V2Vergleich.jsx — Zwilling-Steuerung › Vergleich : jusqu'à trois variantes (P0, P1, P2), au moins deux
//  (maquette #varianten ; concept 9.3, 10.1, L4). Clé concept:v2_ecran_vergleich_1217 (AUS : rien, aucun calcul).
//  Ordinateur : tableau côte à côte ; téléphone : une carte par variante (pas de défilement latéral). Choix des variantes
//  par boutons (aucune liste déroulante). Lignes : verdict + raison, Std. possibles, équipes, véhicules, lit, coûts par poste,
//  total. Un prix seulement s'il existe dans l'app (le lit) ; sinon « nicht gemessen » ; un total partiel n'est jamais
//  un total. Calcul : vergleich.js → moteurs V2 en prod, sur COPIE. Monté dans etape7/ReglerSeite.jsx (onglet Vergleich).
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { v2SichtbarFuerIch, V2_ECRAN_VERGLEICH } from "./schalter.js";   /* C2-MONTAGES-C2 (F33) : porte par profil (concept:v2_pilot_profil_1219 AUS = schalterAn) */
import { vergleichRechnen, auswahlUmschalten, VGL_CSS } from "./vergleich.js"; import { mitStrategie } from "./inverse/StrategieGF.jsx"; import { mitChoix } from "./choix/Choix.jsx";   /* C2-INVERSE (8.5) puis C2-ECRAN-CHOIX (7.5 + 8.2, concept:v2_ecran_choix_1219) : AUS = le même élément ; aucune ligne ajoutée */
import { PLAENE } from "./kriseWelt.js"; import { trancheVergleichDazu } from "./tranchevgl/TrancheVergleich.jsx"; import { mitBerichtZeile } from "./berichtZeile.jsx";   /* C2-AUDIT-RESTE : concept 2.4 (concept:v2_audit_reste_1219 ; AUS : les mêmes lignes) */
import { V2Stil, NeuMarke, KopieBand, VerdiktChip } from "./Teile.jsx"; import { datenWahl } from "../anschluss/schalter.js"; import { EchtVergleich } from "../anschluss/EchtAnsicht.jsx";   /* V2-RACCORD LOT 4 : concept:v2_echte_daten_1217 (AUS : la copie, à l'octet) */ import { ArbeitsstandMarke } from "./ArbeitsstandMarke.jsx";   /* C2-AUDIT-04-05 : concept 5.5 (concept:v2_audit_04_05_1219 ; AUS : rien) */

const ng = (t = "nicht gemessen") => <span className="v2e-ng">{tt(t)}</span>;
const Total = ({ t }) => (t.gemessen ? <b>{t.text}</b> : <span>{t.text === "Preis: nicht gelesen" ? tt(t.text) : ng()}<br /><small className="v2e-leise">{tt(t.hinweis)}</small></span>);

const ZEILEN = [
  ["Verdikt", (v) => <span className="v2e-stapel" style={{ gap: ".25rem" }}><VerdiktChip v={v} /><small className="v2e-leise">{tt(v.grund)}</small></span>],
  ["Std. möglich, wenn bestätigt", (v) => <b>{v.stunden}</b>],
  ["Teams", (v) => tt(v.teams)],
  ["Fahrzeuge", (v) => tt(v.fahrzeuge)],
  ["Bett", (v) => tt(v.bett)],
  ["Kosten je Posten", (v) => <span className="v2e-stapel" style={{ gap: ".125rem" }}>{v.kosten.map((k) => <span key={k.id}>{tt(k.text)}: {k.betrag ? <b>{k.betrag}</b> : ng()}</span>)}</span>],
  ["Gesamt", (v) => <Total t={v.total} />],
];

function Inhalt() {
  const [auswahl, setAuswahl] = useState(Object.keys(PLAENE));
  const r = useMemo(() => vergleichRechnen(auswahl), [auswahl]);
  return (
    <section className="v2e" aria-label={tt("Varianten vergleichen")} data-anker="v2.vergleich">
      <V2Stil /><style>{VGL_CSS}</style>
      <div className="v2e-karte v2e-neu" data-held="">
        <NeuMarke />
        <p className="v2e-ueber">{tt("Vergleich · bis zu drei Varianten")}</p>
        <h2>{tt("Welche Variante trägt?")}</h2>
        <p className="v2e-leise">{tt("Krise A · B · C, Montag 14.12., 22–6 Uhr. Mindestens zwei Varianten; tippe eine an, um sie aus- oder einzublenden.")}</p>
        <KopieBand /><ArbeitsstandMarke stand="kopie" />
        <div className="v2e-wahl" role="group" aria-label={tt("Varianten")}>
          {Object.entries(PLAENE).map(([id, p]) => <button key={id} type="button" aria-pressed={auswahl.includes(id)} data-variante={id} title={tt(p.name)}
            disabled={auswahl.includes(id) && auswahl.length <= 2} onClick={() => setAuswahl(auswahlUmschalten(auswahl, id))}>{id}</button>)}
        </div>
      </div>
      <div className="v2e-karte v2e-vgl-tabelle" data-ansicht="tabelle">
        <div className="v2e-scroll"><table data-tabelle="vergleich">
          <thead><tr><th scope="col" />{r.varianten.map((v) => <th key={v.id} scope="col" data-variante={v.id}>{tt(v.name)}</th>)}</tr></thead>
          <tbody>{mitBerichtZeile(ZEILEN).map(([titel, f]) => <tr key={titel}><th scope="row">{tt(titel)}</th>{r.varianten.map((v) => <td key={v.id}>{f(v)}</td>)}</tr>)}</tbody>
        </table></div>
      </div>
      <div className="v2e-vgl-karten" data-ansicht="karten">
        {r.varianten.map((v) => (
          <div key={v.id} className="v2e-karte" data-variante={v.id}>
            <h3>{tt(v.name)}</h3>
            {mitBerichtZeile(ZEILEN).map(([titel, f]) => <div key={titel} className="v2e-vgl-zeile"><span className="v2e-leise">{tt(titel)}</span><span>{f(v)}</span></div>)}
          </div>
        ))}
      </div>
      <p className="v2e-leise">{tt("Ein Preis steht hier nur, wenn die App ihn kennt (Bett: Preis pro Nacht). Für Verstärkung und Mietwagen gibt es in der App keinen Preis: „nicht gemessen“, nie geschätzt. Josan bucht nie selbst.")}</p>{trancheVergleichDazu()}{/* QUELLEN K4 (concept:v2_vergleich_tranche_1218 ; AUS : rien) */}
    </section>
  );
}

export function V2Vergleich() {
  if (!v2SichtbarFuerIch(V2_ECRAN_VERGLEICH)) return null;
  return mitChoix(mitStrategie(datenWahl({ fiktiv: () => <Inhalt />, echt: () => <EchtVergleich /> }).daten));   /* C2-INVERSE : concept 8.5, concept:v2_inverse_1219 (AUS ou autre profil : le même élément) */
}
