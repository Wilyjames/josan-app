// ============================================================
//  LeitstandBericht — volets Baustellen vs Besonderheiten avec
//  PeriodSwitch Tag/Woche/Monat/Jahr (PLAN-V2 §1.6) : agrégats
//  au CENTIME, montants proposés vs freigegeben toujours visibles.
// ============================================================
import { useMemo, useState } from "react"; import { leerSatz, QUELLE } from "../../../lib/planUngelesen.js";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { C } from "../../../styles.js";
import { berichtAggregat, anfragenImZeitraum, routenPunkte, auszahlungenOhneBeleg } from "../logic.js";
import KraftstoffAbweichungen from "./KraftstoffAbweichungen.jsx";
import { useWechsel } from "../kopfWoche1225.js"; import KraftstoffBuchhaltung from "./KraftstoffBuchhaltung.jsx"; import { kfDesignAn } from "../kfDesign1211.js";

const PERIODEN_UI = [["tag", "Tag"], ["woche", "Woche"], ["monat", "Monat"], ["jahr", "Jahr"]];

function Kpi({ l, v, sub, c }) {
  return (
    <div className="kpi"><div className="ka" style={{ background: c || "var(--tinte)" }} />
      {/* W9-CONTRASTE, famille 5 : plus de teinte en ligne sur le chiffre.
          `c` vient de la palette CLAIRE et battait [data-theme=dark] :
          mesure 2,29:1 sur la surface sombre. La feuille dit deja
          `.kpi .kv{color:var(--tinte)}` ; le repere de couleur reste la
          barre `.ka`, juste au-dessus. */}
    <div className="kpi-row"><div className="kv">{v}</div></div>
      <div className="kl">{l}</div>
      {sub && <div className="kl" style={{ marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

function VoletZellen({ v }) {
  return (<>
    <td className="r">{v.n || "–"}</td>
    <td className="r">{v.n ? euro(v.vorschlag) : "–"}</td>
    <td className="r pet">{v.freigegeben ? euro(v.freigegeben) : (v.offen ? `(${v.offen} ${tt("offen")})` : "–")}</td>
  </>);
}

// ---------- Wortlaut 17.07 (a) : le Bericht reflète les DONNÉES RÉELLES des
// Anfragen genehmigt — Startpunkt, Umwege (avec raisons) et Endpunkt. ----------
function FahrtenDetail({ anfragen, periode, zeitKey }) {
  const fahrten = anfragenImZeitraum(anfragen, periode, zeitKey);
  if (!fahrten.length) return <div className="hint">{tt(leerSatz("Keine Fahrten in diesem Zeitraum.", QUELLE.kraftstoff))}</div>;
  return (
    <div className="kf-fahrten">
      {fahrten.map((a) => (
        <div key={a.id} className="kf-fahrt">
          <div className="kf-item-h">
            <b className="kf-item-t">{a.name || a.maId}</b>
            <span className="kf-item-g" style={{ margin: 0 }}>
              {a.besonderheit ? "⭐ " + (a.besonderheitGrund || tt("Besonderheit"))
                : "🛠 " + ((a.schichtInfo && a.schichtInfo.baustelle) || tt("Schicht"))}
            </span>
            <span className="kf-item-d">
              {a.fahrzeugTyp === "bus" ? "🚐" : "🚗"}
              {a.kmBerechnet != null ? ` ${String(a.kmBerechnet).replace(".", ",")} km` : ""}
              {" · "}{tt("Vorschlag")} {a.betragVorschlag != null ? euro(a.betragVorschlag) : "—"}
              {" · "}{tt("Freigegeben")} <b>{a.betragFreigegeben != null ? euro(a.betragFreigegeben) : "—"}</b>
            </span>
          </div>
          <div className="kf-route sm">
            {routenPunkte(a).map((p, i) => (
              <div key={i} className={"kf-pt " + p.art}>
                <i>{p.art === "start" ? "●" : p.art === "ziel" ? "◉" : "○"}</i>
                <span>{p.adresse}{p.grund ? (kfDesignAn() ? <em>{p.grund}</em> : <em> — {p.grund}</em>) : null}</span>
              </div>
            ))}
            {a.hinRueck && <div className="kf-pt rueck"><i>↩</i><span>{tt("… und zurück")}</span></div>}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function LeitstandBericht({ kopf = null, lt, weeks = null, mitarbeiter = [], preisEurL = null }) {
  const [periode, setPeriode] = useState("woche");
  const [detailKey, setDetailKey] = useState(kopf && kopf.andere ? kopf.key : null); useWechsel(kopf ? kopf.key : "", () => { setPeriode("woche"); setDetailKey(kopf && kopf.andere ? kopf.key : null); });   // eine andere Woche im Kopf : ihre Fahrten stehen offen
  const { zeilen, summe } = useMemo(
    () => berichtAggregat(lt.anfragen, periode), [lt.anfragen, periode]);
  // Q13c (04.11.2026, décision du propriétaire) : « chaque virement doit avoir son Tankbeleg » —
  // le récapitulatif nomme les versements sans Beleg (même juge que le Leitstand) : ils ne sont pas réglés.
  const ohneBeleg = useMemo(() => auszahlungenOhneBeleg(lt.anfragen), [lt.anfragen]);

  return (
    <>
    <section className="sec">
      <div className="sec-h"><span className="sec-n">Σ</span>
        <span className="sec-t">{tt("BERICHT — BAUSTELLEN vs BESONDERHEITEN")}</span></div>
      {/* `sec-b` : la respiration commune a toutes les sections. */}
      <div className="sec-b">
      <div className="seg2 no-print" role="tablist">
        {PERIODEN_UI.map(([id, l]) => (
          <button key={id} className={periode === id ? "on" : ""} role="tab"
            aria-selected={periode === id}
            onClick={() => { setPeriode(id); setDetailKey(null); }}>{tt(l)}</button>
        ))}
      </div>

      <div className="kpis" style={{ margin: "10px 0 14px" }}>
        <Kpi l={"🛠 " + tt("Baustellen (mit Schicht)")} v={euro(summe.baustellen.freigegeben)} c={C.primDeep}
          sub={`${summe.baustellen.n} ${tt(summe.baustellen.n === 1 ? "Anfrage" : "Anfragen")} · ${tt("Vorschlag")} ${euro(summe.baustellen.vorschlag)}`} />
        <Kpi l={"⭐ " + tt("Besonderheiten")} v={euro(summe.besonderheiten.freigegeben)} c={C.amber}
          sub={`${summe.besonderheiten.n} ${tt(summe.besonderheiten.n === 1 ? "Anfrage" : "Anfragen")} · ${tt("Vorschlag")} ${euro(summe.besonderheiten.vorschlag)}`} />
        <Kpi l={"Σ " + tt("Freigegeben gesamt")} v={euro(summe.gesamtFreigegeben)} c={C.green}
          sub={`${(summe.baustellen.offen + summe.besonderheiten.offen) || 0} ${tt("noch ohne Freigabe")}`} />
        {ohneBeleg && <Kpi l={"🧾 " + tt("Ausgezahlt ohne Tankbeleg")} v={euro(ohneBeleg.betrag)} c={ohneBeleg.n ? C.red : C.green}
          sub={ohneBeleg.n ? `${ohneBeleg.n} ${tt(ohneBeleg.n === 1 ? "Auszahlung — nicht erledigt" : "Auszahlungen — nicht erledigt")}${ohneBeleg.nichtFaellig ? ` · ${tt("davon")} ${ohneBeleg.nichtFaellig} ${tt("Schicht noch nicht gefahren")}` : ""}` : tt("Jede Auszahlung hat ihren Tankbeleg.")} />}
      </div>

      <div className="table-scroll"><table className="tbl">
        <thead>
          <tr>
            <th rowSpan={2}>{tt("Zeitraum")}</th>
            <th colSpan={3} className="c">🛠 {tt("Baustellen")}</th>
            <th colSpan={3} className="c">⭐ {tt("Besonderheiten")}</th>
            <th rowSpan={2} className="r">Σ {tt("Freigegeben")}</th>
          </tr>
          <tr>
            <th className="r">n</th><th className="r">{tt("Vorschlag")}</th><th className="r">{tt("Freigegeben")}</th>
            <th className="r">n</th><th className="r">{tt("Vorschlag")}</th><th className="r">{tt("Freigegeben")}</th>
          </tr>
        </thead>
        <tbody>
          {/* 05.09.2026, vague PREMIUM — CETTE LIGNE S OUVRE, et elle ne
              s ouvrait qu a la souris : ni tabulation, ni Entree, ni anneau
              de focus. La langue de design demande le focus visible sur
              TOUTE cible, lignes cliquables comprises. On n ajoute ni geste
              ni contenu : le meme clic, atteignable au clavier. */}
          {zeilen.map((z) => (
            <tr key={z.key} className={"kf-ber-z" + (detailKey === z.key ? " on" : "")}
              tabIndex={0} aria-expanded={detailKey === z.key}
              onClick={() => setDetailKey(detailKey === z.key ? null : z.key)}
              onKeyDown={(ev) => {
                if (ev.key !== "Enter" && ev.key !== " ") return;
                ev.preventDefault();
                setDetailKey(detailKey === z.key ? null : z.key);
              }}
              title={tt("Klicken: Fahrten mit Start, Umwegen und Ziel anzeigen")}>
              <td className="b">{detailKey === z.key ? "▾ " : "▸ "}{z.label}</td>
              <VoletZellen v={z.baustellen} />
              <VoletZellen v={z.besonderheiten} />
              <td className="r pet b">{z.gesamtFreigegeben ? euro(z.gesamtFreigegeben) : "–"}</td>
            </tr>
          ))}
          {!zeilen.length && <tr><td colSpan={8}><div className="hint">{tt(leerSatz("Keine Kraftstoff-Anfragen.", QUELLE.kraftstoff))}</div></td></tr>}
          {zeilen.length > 0 && <tr className="totrow2">
            <td className="b">{tt("Summe")}</td>
            <VoletZellen v={summe.baustellen} />
            <VoletZellen v={summe.besonderheiten} />
            <td className="r pet b">{euro(summe.gesamtFreigegeben)}</td>
          </tr>}
        </tbody>
      </table></div>
      {detailKey && (
        <div className="kf-ber-detail">
          <div className="lbl">🧭 {tt("FAHRTEN IM ZEITRAUM")} — {(zeilen.find((z) => z.key === detailKey) || {}).label || detailKey}</div>
          <FahrtenDetail anfragen={lt.anfragen} periode={periode} zeitKey={detailKey} />
        </div>
      )}
      <div className="hint">{tt("Abgelehnte Anfragen kosten nichts und fließen nicht ein. „Vorschlag“ = Summe der berechneten Schätzungen, „Freigegeben“ = Summe der von dir fixierten Beträge — auf den Cent.")}</div>
      <div className="hint">{tt("Die Zahlen sind DYNAMISCH: jede genehmigte Anfrage — mit ihren Umwegen, ihrem Start- und Endpunkt — verändert den jeweiligen Volet (Baustellen oder Besonderheiten). Zeile anklicken zeigt die echten Routen.")}</div>
      </div>
    </section>
    <KraftstoffAbweichungen />
    {weeks && <KraftstoffBuchhaltung lt={lt} weeks={weeks} mitarbeiter={mitarbeiter} preisEurL={preisEurL} />}
    </>
  );
}
