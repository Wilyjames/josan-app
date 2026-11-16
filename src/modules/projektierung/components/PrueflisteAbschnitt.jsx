// ============================================================
//  PROJEKTIERUNG · LA LISTE DE CONTRÔLE DU VORDRUCK 132.0118V10 (écran)
//
//  Par section du Sicherungsplan, repliable : chaque point avec son état, sa
//  preuve et, quand il revient au Prüfer, sa case (qui, quand, remarque).
//  Tout le calcul est dans pruefliste.js ; l'écran ne garde que l'ouverture
//  des sections, et ouvre tout pour l'impression.
//
//  Saisies : UN champ d'option, `pruefliste`, écrit en entier par
//  setzen("pruefliste", objet).
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { akteurPerson, verlaufAkteur } from "../../../lib/verlauf.js";
import { MODUS, SCHWERE, ZUSTAND_PUNKT } from "../prueflisteKatalog.js";
import { prueflisteAuswerten, prueflisteSetzen } from "../pruefliste.js";
import { MODUS_WORT, SCHWERE_WORT, ZUSTAND_WORT } from "../hinweisTextPruefliste.js";
import { TextFeld } from "./felder.jsx";

const ZUSTAND_CHIP = {
  [ZUSTAND_PUNKT.ERFUELLT]: "kf-chip gruen", [ZUSTAND_PUNKT.OFFEN]: "kf-chip orange",
  [ZUSTAND_PUNKT.ABWEICHUNG]: "kf-chip orange", [ZUSTAND_PUNKT.NICHT_ZUTREFFEND]: "kf-chip grau",
};
const zeitText = (iso) => { const m = String(iso || "").match(/^(\d{4})-(\d\d)-(\d\d)T(\d\d:\d\d)/); return m ? `${m[3]}.${m[2]}.${m[1]} ${m[4]}` : ""; };

export function PrueflisteAbschnitt({ plan, modell, optionen, setzen, haus, nurLesen, toast, akteur }) {
  const pruefliste = (optionen || {}).pruefliste;
  const sicht = useMemo(() => prueflisteAuswerten(modell, plan, pruefliste, { haus }), [modell, plan, pruefliste, haus]);
  const [offen, setOffen] = useState({});
  const [druck, setDruck] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const an = () => setDruck(true);
    const aus = () => setDruck(false);
    window.addEventListener("beforeprint", an);
    window.addEventListener("afterprint", aus);
    return () => { window.removeEventListener("beforeprint", an); window.removeEventListener("afterprint", aus); };
  }, []);
  if (!modell) return null;

  const wer = akteurPerson(akteur) || akteurPerson(verlaufAkteur());
  const schreiben = (id, aenderung) => {
    const neu = prueflisteSetzen(pruefliste, id, aenderung, { wer, wann: new Date().toISOString() });
    if (!neu) { if (toast) toast(tt("Ohne den Namen des Planprüfers wird kein Punkt abgehakt.")); return false; }
    if (!setzen) return false;
    return setzen("pruefliste", Object.keys(neu.punkte).length ? neu : undefined);
  };
  // Une section s'ouvre d'elle-même tant qu'un de ses points bloque.
  const istOffen = (a) => druck || (offen[a.id] ?? a.zaehler.blockiert > 0);
  const alleOffen = sicht.abschnitte.every(istOffen);
  const z = sicht.zaehler;

  return (
    <section className="sec" data-anker="projektierung-pruefliste">
      <div className="sec-h"><span className="sec-n">☑</span><span className="sec-t">{tt("PRÜFLISTE ZUM VORDRUCK 132.0118V10")}</span>
        <span className="sec-act no-print"><button className="btn-ghost" data-anker="projektierung-pruefliste-alle"
          onClick={() => setOffen(Object.fromEntries(sicht.abschnitte.map((a) => [a.id, !alleOffen])))}>{tt(alleOffen ? "Alle zuklappen" : "Alle aufklappen")}</button></span></div>
      <div className="sec-b">
        <div className="kpis" data-anker="projektierung-pruefliste-kacheln">
          <div className="kpi"><div className="kv tnum">{z.erfuellt}</div><div className="kl">{tt("erfüllt")}</div></div>
          <div className="kpi"><div className="kv tnum">{z.offen}</div><div className="kl">{tt("offen")}</div></div>
          <div className="kpi"><div className="kv tnum">{z.abweichung}</div><div className="kl">{tt("Abweichungen")}</div></div>
          <div className="kpi"><div className="kv tnum">{z.nicht_zutreffend}</div><div className="kl">{tt("nicht zutreffend")}</div></div>
          <div className="kpi"><div className="kv tnum">{z.blockiert}</div><div className="kl">{tt("blockieren die Prüfung")}</div></div>
        </div>
        <div className="hint" data-anker="projektierung-pruefliste-stand">
          {sicht.abschliessbar
            ? <><span className="kf-chip gruen">{tt("Prüfliste vollständig")}</span>{" "}{tt("Kein Punkt blockiert die Prüfung.")}</>
            : <><span className="kf-chip orange">{tt("Prüfung blockiert")}</span>{" "}{sicht.blockiert.map((b) => b.rubrik).filter((r, i, alle) => alle.indexOf(r) === i).join(" · ")}</>}
          <div className="fns">{tt("Unterschriften, Ausschlusskriterien und die Grenzen der Betriebsstelle liest das Modul nicht, diese Punkte hakt der Planprüfer am Plan ab.")}</div>
        </div>

        {sicht.abschnitte.map((a) => (
          <div key={a.id} data-anker={`projektierung-pruefliste-${a.id}`}>
            <div className="hint">
              <button className="linkbtn" aria-expanded={istOffen(a)} onClick={() => setOffen({ ...offen, [a.id]: !istOffen(a) })}><b>{istOffen(a) ? "▾" : "▸"} {tt(a.titel)}</b></button>{" "}
              <span className="kf-chip gruen">{a.zaehler.erfuellt} {tt("erfüllt")}</span>{" "}
              {a.zaehler.offen + a.zaehler.abweichung > 0 && <><span className="kf-chip orange">{a.zaehler.offen + a.zaehler.abweichung} {tt("offen oder abweichend")}</span>{" "}</>}
              {a.zaehler.nicht_zutreffend > 0 && <span className="kf-chip grau">{a.zaehler.nicht_zutreffend} {tt("nicht zutreffend")}</span>}
            </div>
            {istOffen(a) && <div className="table-scroll"><table className="tbl"><thead><tr>
              <th>{tt("Rubrik")}</th><th>{tt("Prüfpunkt")}</th><th>{tt("Stand")}</th><th>{tt("Befund")}</th><th>{tt("Planprüfer")}</th></tr></thead>
              <tbody>{a.punkte.map((p) => {
                const pruefer = p.modus === MODUS.PRUEFER;
                const schlecht = p.zustand === ZUSTAND_PUNKT.OFFEN || p.zustand === ZUSTAND_PUNKT.ABWEICHUNG;
                // Une case : pour un point du Prüfer qui s'applique, ou pour acquitter un écart qui n'est pas bloquant par nature.
                const mitKasten = pruefer ? p.zustand !== ZUSTAND_PUNKT.NICHT_ZUTREFFEND : (schlecht && p.schwere !== SCHWERE.SPERREND);
                return (
                  <tr key={p.id} data-anker={`projektierung-pruefpunkt-${p.id}`}>
                    <td className="tnum">{p.rubrik}</td>
                    <td>{tt(p.frage)}<div className="fns">{tt(SCHWERE_WORT[p.schwere])}{" · "}{tt(MODUS_WORT[p.modus])}{" · "}{p.quelle}</div></td>
                    <td><span className={ZUSTAND_CHIP[p.zustand]}>{tt(ZUSTAND_WORT[p.zustand])}</span>
                      {p.blockiert && <div className="fns">{tt(p.schwere === SCHWERE.SPERREND && !pruefer ? "muss korrigiert werden" : "blockiert die Prüfung")}</div>}</td>
                    <td className="fns">{p.beleg || "—"}</td>
                    <td>
                      {mitKasten && <label className="chk no-print"><input type="checkbox" data-anker={`projektierung-pruefpunkt-kasten-${p.id}`} disabled={nurLesen} checked={p.quittiert}
                        onChange={(e) => schreiben(p.id, { ok: e.target.checked, beleg: pruefer ? null : p.beleg })} />{" "}{tt(pruefer ? "geprüft" : "bestätigt")}</label>}
                      {p.quittiert && <div className="fns"><b>{p.wer}</b>{p.wann ? <>{" · "}<span className="tnum">{zeitText(p.wann)}</span></> : null}</div>}
                      {(mitKasten || p.bemerkung) && <div className="no-print"><TextFeld anker={`projektierung-pruefpunkt-bemerkung-${p.id}`} wert={p.bemerkung} gesperrt={nurLesen} platzhalter={tt("Bemerkung")}
                        onWert={(v) => schreiben(p.id, { bemerkung: v || "" })} /></div>}
                      {p.bemerkung && <div className="fns">{p.bemerkung}</div>}
                    </td>
                  </tr>);
              })}</tbody></table></div>}
          </div>))}
      </div>
    </section>
  );
}

export default PrueflisteAbschnitt;
