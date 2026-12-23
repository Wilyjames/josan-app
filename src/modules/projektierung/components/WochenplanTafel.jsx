// ============================================================
//  PROJEKTIERUNG · LE TABLEAU DE BORD DU MODULE (sans dossier ouvert)
//
//  Ce que le Wochenplan demande au module : les tuiles, puis la liste des
//  Projektierungen à lire, à finir, à contrôler ou dont le plan expire, la
//  plus urgente d'abord (date de la prochaine Schicht). L'écran ne lit aucun
//  stockage : l'index des dossiers lui est remis (`eintraege`), le calcul est
//  `tafel()` (wochenplanBindung.js).
// ============================================================
import { zahlOderStrich, oderLuecke, QUELLE } from "../../../lib/planUngelesen.js"; import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { C } from "../../../styles.js";
import { berlinTag } from "../../../lib/dates.js";
import { tafel } from "../wochenplanBindung.js";
import { AUFGABE_WORT, DRINGLICHKEIT_WORT, KLASSE_WORT, MARKE_WORT, datumDe, wochenplanText } from "../hinweisTextWochenplan.js";

const DRINGLICH_CHIP = { ueberfaellig: "orange", sofort: "orange", hoch: "orange", mittel: "blau", normal: "grau", ohne_termin: "grau" };
const KEINE = Object.freeze({});
const LEER = Object.freeze([]);
/** Les Schichten sans Sicherungsplan montrées d'office (les plus proches) ; un geste montre les autres. */
const OHNE_SIPLA_ZEIGEN = 10;
const KLASSE_CHIP = { ohne_dossier: "orange", entwurf: "orange", zur_pruefung: "blau", geprueft: "gruen" };

export function WochenplanTafel({ data, eintraege, geltungen, heute, onOeffnen, onLesen, oeffneZiel, geoeffnetId }) {
  const weeks = data && Array.isArray(data.weeks) ? data.weeks : null;
  const tag = heute || berlinTag(new Date());
  const t = useMemo(() => tafel({ weeks: weeks || LEER, eintraege: eintraege || LEER, heute: tag, geltungen: geltungen || KEINE }), [weeks, eintraege, tag, geltungen]);
  const k = t.kpis;
  const [alle, setAlle] = useState(false);
  const ohneSipla = alle ? t.ohneSipla : t.ohneSipla.slice(0, OHNE_SIPLA_ZEIGEN);
  const kachel = (anker, wert, wort, farbe, unter) => (
    <div className="kpi" data-null={wert ? undefined : "ja"} data-anker={`projektierung-tafel-${anker}`}><div className="ka" style={{ background: farbe }} />
      <div className="kpi-row"><div className="kv">{zahlOderStrich(wert, QUELLE.projektierung)}</div></div><div className="kl">{tt(wort)}{unter ? ` · ${unter}` : ""}</div></div>);
  const schichtenWort = (n) => `${zahlOderStrich(n, QUELLE.projektierung)} ${tt(n === 1 ? "Schicht" : "Schichten")}`;

  return (
    <section className="sec" data-anker="projektierung-tafel">
      <div className="sec-h"><span className="sec-n">📅</span><span className="sec-t">{tt("KONTROLLE DES WOCHENPLANS")}{k.aufgaben ? ` · ${k.aufgaben} ${tt("offen")}` : ""}</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Welche Schicht noch keinen Sicherungsplan nennt und welcher Plan noch keine geprüfte Projektierung hat.")}</div>
        {!weeks && <div className="hint" data-anker="projektierung-tafel-ohne-daten">{tt("Der Wochenplan ist noch nicht geladen.")}</div>}
        <div className="kpis" data-anker="projektierung-tafel-kennzahlen">
          {kachel("ohne-sipla", k.ohneSipla, "Schichten ohne Sicherungsplan-Nummer", k.ohneSipla ? C.amber : C.green)}
          {kachel("ohne-dossier", k.ohneDossier, "Pläne ohne Projektierung", k.ohneDossier ? C.amber : C.green, schichtenWort(k.schichten.ohneDossier))}
          {kachel("entwurf", k.entwurf, "Im Entwurf", k.entwurf ? C.amber : C.green, schichtenWort(k.schichten.entwurf))}
          {kachel("zur-pruefung", k.zurPruefung, "Zur Planprüfung", C.blue, schichtenWort(k.schichten.zurPruefung))}
          {kachel("geprueft", k.geprueft, "Geprüft", C.green, schichtenWort(k.schichten.geprueft))}
          {kachel("ablauf", k.abgelaufen + k.laeuftAb, "Plan außer Kraft oder läuft ab", k.abgelaufen + k.laeuftAb ? C.amber : C.green)}
          {kachel("neu-gelesen", k.neueFassung, "Neu gelesene Pläne", C.blue)}
        </div>
        {t.hinweise.map((h) => <div key={h.code} className="hint">{tt(wochenplanText(h.code))}</div>)}

        {!t.zeilen.length && <div className="hint" data-anker="projektierung-tafel-leer">{tt(oderLuecke("Keine kommende Schicht im Wochenplan nennt einen Sicherungsplan, und kein Dossier wartet.", QUELLE.projektierung))}</div>}
        {t.zeilen.length > 0 && <div className="table-scroll" data-anker="projektierung-tafel-liste"><table className="tbl tbl-karten"><thead><tr>
          <th>{tt("Dringlichkeit")}</th><th>{tt("Sicherungsplan Nr.")}</th><th>{tt("Baustelle")}</th><th>{tt("Nächste Schicht")}</th><th className="r">{tt("Schichten")}</th>
          <th>{tt("Zustand")}</th><th>{tt("Zu tun")}</th><th /></tr></thead>
          <tbody>{t.zeilen.map((z) => (
            <tr key={z.nummer} data-anker="projektierung-tafel-zeile">
              <td><span className={`kf-chip ${z.aufgabe ? DRINGLICH_CHIP[z.dringlichkeit] : "gruen"}`}>{tt(z.aufgabe ? DRINGLICHKEIT_WORT[z.dringlichkeit] : "erledigt")}</span></td>
              <td className="b" data-lbl={tt("Sicherungsplan Nr.")}>{z.nummer}</td><td data-lbl={tt("Baustelle")}>{z.baustelle || "—"}</td>
              <td className="tnum" data-lbl={tt("Nächste Schicht")}>{z.naechste ? datumDe(z.naechste) : "—"}{z.tageBis != null && z.naechste ? <span className="fns">{" "}({z.tageBis === 0 ? tt("heute") : z.tageBis === 1 ? tt("morgen") : `${tt("in")} ${z.tageBis} ${tt("Tagen")}`})</span> : null}</td>
              <td className="r tnum" data-lbl={tt("Schichten")}>{z.schichtenZahl}</td>
              <td data-lbl={tt("Zustand")}><span className={`kf-chip ${KLASSE_CHIP[z.klasse]}`}>{tt(KLASSE_WORT[z.klasse])}</span>
                {z.marken.map((m) => <span key={m}>{" "}<span className={`kf-chip ${m === "neue_fassung" || m === "geltung_unbekannt" ? "grau" : "orange"}`}>{tt(MARKE_WORT[m])}</span></span>)}
                {z.geltung && <div className="fns tnum">{tt("gültig")} {datumDe(z.geltung.von)} – {datumDe(z.geltung.bis)}</div>}</td>
              <td data-lbl={tt("Zu tun")}>{z.aufgabe ? tt(AUFGABE_WORT[z.aufgabe]) : "—"}</td>
              <td className="no-print">
                {z.id && onOeffnen && (geoeffnetId === z.id ? tt("geöffnet") : <button className="linkbtn" data-anker="projektierung-tafel-oeffnen" onClick={() => onOeffnen(z.id)}>{tt("Dossier öffnen")}</button>)}
                {!z.id && onLesen && <button className="linkbtn" data-anker="projektierung-tafel-lesen" onClick={() => onLesen(z.nummer)}>{tt("Sicherungsplan lesen")}</button>}
                {z.ziel && oeffneZiel && <>{" "}<button className="linkbtn" data-anker="projektierung-tafel-zur-schicht" onClick={() => oeffneZiel(z.ziel)}>{tt("Zur Schicht")}</button></>}
              </td></tr>))}
          </tbody></table></div>}

        {t.ohneSipla.length > 0 && <><div className="table-scroll" data-anker="projektierung-tafel-ohne-sipla-liste"><table className="tbl tbl-karten"><thead><tr>
          <th>{tt("Schicht ohne Sicherungsplan-Nummer")}</th><th>{tt("Baustelle")}</th><th>{tt("Warum ein Sicherungsplan erwartet wird")}</th><th /></tr></thead>
          <tbody>{ohneSipla.map((s) => (
            <tr key={s.schluessel}><td className="tnum b">{datumDe(s.datum)} {s.uhrzeit}</td><td data-lbl={tt("Baustelle")}>{s.baustelle}</td>
              <td>{s.gruende.map((g) => <div key={g} className="fns">{tt(wochenplanText(g))}</div>)}</td>
              <td className="no-print">{oeffneZiel && <button className="linkbtn" data-anker="projektierung-tafel-schicht-oeffnen" onClick={() => oeffneZiel(s.ziel)}>{tt("Zur Schicht")}</button>}</td></tr>))}
          </tbody></table></div>
          {t.ohneSipla.length > OHNE_SIPLA_ZEIGEN && <button type="button" className="pj-knopf no-print" data-anker="projektierung-tafel-ohne-sipla-alle" aria-expanded={alle} onClick={() => setAlle((x) => !x)}>{alle ? tt("Weniger anzeigen") : `${tt("Alle anzeigen")} (${t.ohneSipla.length})`}</button>}</>}
      </div>
    </section>
  );
}

export default WochenplanTafel;
