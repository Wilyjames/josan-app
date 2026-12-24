// ============================================================
//  K20.7 (Cockpit-Test K4) — RENTABILITÄT JE KUNDE.
//
//  Die Beschreibung verspricht « nach Kunde ausgewertet ». Dieser Abschnitt
//  steht im Reiter Rentabilität, unter der Tabelle je Baustelle, und sieht
//  damit genau, wer diese Tabelle sieht — kein eigenes Recht. Er rechnet
//  nichts selbst : `rentabilitaetJeKunde` (logic.js) summiert die Zeilen
//  derselben Tabelle. Die Sortierung ist die des Reiters (« Sortierung »),
//  der Filter wählt einen Kunden oder « ohne Kunde ».
// ============================================================
import { useWurzelMarke } from "../../gemeinsam/wurzelMarke.js";
import { Fragment, useState } from "react"; import { Zahl, ZahlTeileZeile } from "./ZahlAuf.jsx"; import { useZahlAuf } from "../zahlAuf1224.js"; import { SUMME } from "../zahlTeile1224.js"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { tt } from "../../../i18n.js";
import { euro, prozent } from "../../../lib/format.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import Ohne, { SpalteOderLuecke } from "./Ohne.jsx"; import { ohneAus } from "../quellenGelesen1224.js"; import { rentabilitaetJeKunde } from "../logic.js"; import { LOHN_NICHT_SICHTBAR } from "../lohnSichtbarkeit.js";   // Inhaber C4 : dasselbe Wort wie die Tabelle je Baustelle

const eur = (x) => euro(Math.round((+x || 0) * 100) / 100);
const ALLE = "alle";

export default function KundenAuswertung({ zeilen = [], sortBy = "gewinn", lohnUnbekannt = false, zt = null }) { const zk = useZahlAuf(), za = zt ? zk : null; const sortlMarke = useWurzelMarke("data-rf-sortl"); /* M3 11.11 PR-verw-l-06 */
  const [wahl, setWahl] = useState(ALLE);
  const { kunden } = rentabilitaetJeKunde(zeilen);
  const gueltig = wahl === ALLE || kunden.some((k) => "k:" + k.kunde === wahl);
  const filter = gueltig && wahl !== ALLE ? wahl.slice(2) : null;
  const gruppen = rentabilitaetJeKunde(zeilen, { kunde: filter, sortBy }).gruppen.map((g) => ({ ...g, ...ohneAus(zeilen.filter((z) => g.baustellen.includes(z.baustelle))) }));
  if (!zeilen.length) return null;
  return (
    <div className="sec" data-testid="renta-je-kunde">
      <div className="sec-h"><span className="sec-n">{secIkone("👥")}</span>
        <span className="sec-t">{tt("RENTABILITÄT JE KUNDE")}</span>
        <span className="grow" />
        <label className="st-sortl" ref={sortlMarke}>{tt("Kunde")}
          <JosanWahl className="inp" value={gueltig ? wahl : ALLE} onChange={(e) => setWahl(e.target.value)}>
            <option value={ALLE}>{tt("Alle Kunden")}</option>
            {kunden.map((k) => <option key={"k:" + k.kunde} value={"k:" + k.kunde}>{k.ohneKunde ? tt(k.label) : k.label}</option>)}
          </JosanWahl>
        </label>
      </div>
      <div className="tbl-wrap ts-karten">
        <table className="tbl st-rent">
          <thead><tr>
            <th>{tt("Kunde")}</th><th className="r">{tt("Baustellen")}</th>
            <th className="r">{tt("Erlös")}</th><th className="r">{tt("Lohn")}</th>
            <th className="r">{tt("Kraftstoff")}</th><th className="r">{tt("Material")}</th>
            <th className="r">{tt("Unterkunft")}</th><th className="r">{tt("Sonstige")}</th>
            <th className="r">{tt("Pauschal-Umlage")}</th><th className="r">{tt("Kosten")}</th>
            <th className="r">{tt("Gewinn mit Plan")}</th><th className="r">{tt("Marge")}</th>
          </tr></thead>
          <tbody>
            {gruppen.map((g) => { const z = "k:" + g.kunde, Z = (s, inhalt) => <Zahl za={za} k={SUMME} z={z} s={s} leer={!g[s]}>{inhalt}</Zahl>; return (<Fragment key={z}>
              <tr className={g.gewinn < 0 && g.erloes > 0 ? "st-neg" : ""}>
                <td data-lbl={tt("Kunde")} title={g.baustellen.join(", ")}><b>{g.ohneKunde ? tt(g.label) : g.label}</b></td>
                <td className="r tnum" data-lbl={tt("Baustellen")}>{g.anzahlBaustellen}</td>
                <td className="r tnum" data-lbl={tt("Erlös")}>{Z("erloes", eur(g.erloes))}</td>
                <td className="r tnum" data-lbl={tt("Lohn")} title={lohnUnbekannt ? tt("Die Lohndaten stehen diesem Profil nicht zur Verfügung — der Wert ist unbekannt, nicht null.") : undefined}>{lohnUnbekannt ? tt(LOHN_NICHT_SICHTBAR) : Z("lohn", eur(g.lohn))}</td>
                <td className="r tnum" data-lbl={tt("Kraftstoff")}><SpalteOderLuecke von={g} spalte="kraftstoff">{Z("kraftstoff", eur(g.kraftstoff))}</SpalteOderLuecke></td>
                <td className="r tnum" data-lbl={tt("Material")}><SpalteOderLuecke von={g} spalte="material">{Z("material", eur(g.material))}</SpalteOderLuecke></td>
                <td className="r tnum" data-lbl={tt("Unterkunft")}><SpalteOderLuecke von={g} spalte="unterkunft">{Z("unterkunft", eur(g.unterkunft))}</SpalteOderLuecke></td>
                <td className="r tnum" data-lbl={tt("Sonstige")}><SpalteOderLuecke von={g} spalte="sonstige">{Z("sonstige", eur(g.sonstige))}</SpalteOderLuecke></td>
                <td className="r tnum muted" data-lbl={tt("Pauschal-Umlage")}>{Z("pauschalUmlage", eur(g.pauschalUmlage))}</td>
                <td className="r tnum" data-lbl={tt("Kosten")}>{Z("kosten", eur(g.kosten))}{lohnUnbekannt ? " *" : ""}<Ohne von={g} /></td>
                <td data-lbl={tt("Gewinn mit Plan")} className={"r tnum " + (g.gewinn < 0 ? "st-rot" : g.ohne ? "" : "st-gruen")}>
                  <b>{Z("gewinn", <>{g.gewinn >= 0 ? "▲ " : "▼ "}{eur(g.gewinn)}</>)}{lohnUnbekannt ? " *" : ""}</b><Ohne von={g} /></td>
                <td className="r tnum" data-lbl={tt("Marge")}>{g.marge == null ? prozent(g.marge) : Z("marge", prozent(g.marge))}{lohnUnbekannt && g.marge != null ? " *" : ""}{g.marge != null ? <Ohne von={g} /> : null}</td>
              </tr>{zt ? <ZahlTeileZeile {...zt} za={za} k={SUMME} z={z} fest name={g.ohneKunde ? tt(g.label) : g.label} spalten={12} q={{ ...zt.q, res: { ...zt.q.res, zeilen: zeilen.filter((r) => g.baustellen.includes(r.baustelle)), summe: g } }} /> : null}</Fragment>
            ); })}
          </tbody>
        </table>
      </div>
      {filter != null && !!gruppen.length &&
        <div className="hint muted">{tt("Baustellen")}: {gruppen[0].baustellen.join(", ")}</div>}
      <div className="hint muted">
        {tt("Summe der Baustellenzeilen je Kunde — Kosten ohne Baustelle gehören zu keinem Kunden.")}
      </div>
    </div>
  );
}
