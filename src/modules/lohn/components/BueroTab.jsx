// ============================================================
//  BÜRO-TAB — cahier §6 (Bloc 2.3) : « Baustelle et bureau, séparés. »
//  Le Lohn-Manager SAISIT les heures Büro (jamais déduites du plan) ; la
//  ventilation affiche Baustelle | Büro | Gesamt — trois colonnes, jamais
//  fusionnées en amont. Accessible : Lohn, GF, Admin, Einsatzleitung.
// ============================================================
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { monthKey, monthLabel } from "../../../lib/dates.js";
import { berechneLohnMonat } from "../logic.js";
import { bueroRepository, bueroMonat, ventilation, BUERO_QK } from "../buero.js";

const fh = (h) => (Math.round((+h || 0) * 100) / 100).toLocaleString("de-DE");

export default function BueroTab({ einsaetze, sd, konfig, ist, statusMap, toast, suche }) {
  const [monat, setMonat] = useState(monthKey(new Date()));
  const [form, setForm] = useState({ maId: "", datum: "", von: "", bis: "", stunden: "", notiz: "" });

  const q = useQuery({ queryKey: BUERO_QK, queryFn: () => bueroRepository.liste() });
  const eintraege = useMemo(() => (q.data || []).filter((e) => String(e.datum || "").slice(0, 7) === monat)
    .sort((a, b) => String(a.datum).localeCompare(String(b.datum))), [q.data, monat]);

  // Baustelle : le calcul EXISTANT du Lohn-Monat — pas un deuxième moteur.
  const baustelle = useMemo(
    () => berechneLohnMonat({ einsaetze, sd, konfig, ist, monat, statusMap }),
    [einsaetze, sd, konfig, ist, monat, statusMap]
  );
  const buero = useMemo(() => bueroMonat(q.data || [], sd, monat), [q.data, sd, monat]);

  const zeilen = useMemo(() => {
    const je = new Map();
    for (const r of baustelle.rows) je.set(r.maId || r.name, { name: r.name, maId: r.maId,
      bst: { stunden: r.netMin / 60, betrag: r.brutto } });
    for (const [maId, b] of Object.entries(buero)) {
      const m = (sd.mitarbeiter || []).find((x) => x.id === maId);
      const k = je.get(maId) || { name: (m && m.name) || maId, maId, bst: { stunden: 0, betrag: 0 } };
      k.buero = { stunden: b.stunden, betrag: b.betrag };
      je.set(maId, k);
    }
    return [...je.values()].map((x) => ({ ...x, v: ventilation(x.bst, x.buero) }))
      .sort((a, b) => String(a.name).localeCompare(String(b.name), "de"));
  }, [baustelle, buero, sd]);

  const speichern = async () => {
    try {
      await bueroRepository.eintragen({ ...form, akteur: tt("Lohnbüro") });
      setForm({ maId: form.maId, datum: form.datum, von: "", bis: "", stunden: "", notiz: "" });
      toast && toast(tt("Büro-Stunden erfasst ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };

  return (
    <div className="kf-lt">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">🏢</span>
          <span className="sec-t">{tt("BÜRO-STUNDEN")} · {monthLabel(monat)}</span>
          <span className="grow" />
          <input className="inp no-print" type="month" value={monat} onChange={(e) => setMonat(e.target.value)} />
        </div>
        <div className="sec-b">
          <div className="hint">{tt("Cahier §6: Baustelle und Büro werden GETRENNT gerechnet und nie vermischt. Büro folgt dem, was hier erfasst wird — nie der Einsatztabelle. Büro zahlt den individuellen Grundlohn: kein Funktionszusatz, keine Zuschläge.")}</div>

          {/* ---------- Saisie ---------- */}
          <div className="kf-lt-akt no-print" style={{ marginTop: 10, flexWrap: "wrap", gap: 6 }}>
            <select className="inp" style={{ maxWidth: 220 }} value={form.maId}
              onChange={(e) => setForm({ ...form, maId: e.target.value })}>
              <option value="">{tt("— Mitarbeiter —")}</option>
              {(sd.mitarbeiter || []).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
            <input className="inp" type="date" value={form.datum} onChange={(e) => setForm({ ...form, datum: e.target.value })} />
            <input className="inp" style={{ width: 84 }} placeholder={tt("von")} value={form.von}
              onChange={(e) => setForm({ ...form, von: e.target.value })} />
            <input className="inp" style={{ width: 84 }} placeholder={tt("bis")} value={form.bis}
              onChange={(e) => setForm({ ...form, bis: e.target.value })} />
            <span className="fns">{tt("oder")}</span>
            <input className="inp" style={{ width: 90 }} type="number" step="0.25" placeholder={tt("Std.")}
              value={form.stunden} onChange={(e) => setForm({ ...form, stunden: e.target.value })} />
            <input className="inp" style={{ minWidth: 160 }} placeholder={tt("Notiz")} value={form.notiz}
              onChange={(e) => setForm({ ...form, notiz: e.target.value })} />
            <button className="btn-prim" style={{ width: "auto" }} onClick={speichern}>{tt("Erfassen")}</button>
          </div>

          {/* ---------- Écritures du mois ---------- */}
          {!!eintraege.length &&
            <div className="table-scroll" style={{ marginTop: 10 }}>
              <table className="tbl"><thead><tr>
                <th>{tt("Datum")}</th><th>{tt("Mitarbeiter")}</th><th className="r">{tt("Std.")}</th>
                <th>{tt("Notiz")}</th><th>{tt("Erfasst von")}</th><th className="no-print" />
              </tr></thead><tbody>
                {eintraege.map((e) => {
                  const m = (sd.mitarbeiter || []).find((x) => x.id === e.maId);
                  return (<tr key={e.id}>
                    <td>{e.datum}</td><td className="b">{(m && m.name) || e.maId}</td>
                    <td className="r">{fh(e.stunden)}</td><td>{e.notiz || "—"}</td>
                    <td className="fns">{e.akteur}</td>
                    <td className="no-print"><button className="edp-del"
                      onClick={async () => { await bueroRepository.loeschen(e.id, tt("Lohnbüro")); toast && toast(tt("Gelöscht")); }}>{tt("×")}</button></td>
                  </tr>);
                })}
              </tbody></table>
            </div>}

          {/* ---------- LA VENTILATION : Baustelle | Büro | Gesamt ---------- */}
          <div className="ln-panel" style={{ marginTop: 12 }}>
            <div className="ln-panel-t">{tt("Ventilation — Baustelle · Büro · Gesamt")}</div>
            <div className="table-scroll">
              <table className="tbl"><thead><tr>
                <th>{tt("Mitarbeiter")}</th>
                <th className="r">{tt("Baustelle (h)")}</th><th className="r">{tt("Baustelle (€)")}</th>
                <th className="r">{tt("Büro (h)")}</th><th className="r">{tt("Büro (€)")}</th>
                <th className="r">{tt("Gesamt (h)")}</th><th className="r">{tt("Gesamt (€)")}</th>
              </tr></thead><tbody>
                {/* Bloc 11 : recherche globale par Mitarbeiter. */}
                {zeilen.filter((z) => !suche || String(z.name || "").toLowerCase().includes(String(suche).toLowerCase())).map((z) => (
                  <tr key={z.maId || z.name}>
                    <td className="b">{z.name}</td>
                    <td className="r">{fh(z.v.baustelle.stunden)}</td><td className="r">{euro(z.v.baustelle.betrag)}</td>
                    <td className="r">{z.v.buero.stunden ? fh(z.v.buero.stunden) : "—"}</td>
                    <td className="r">{z.v.buero.betrag ? euro(z.v.buero.betrag) : "—"}</td>
                    <td className="r b">{fh(z.v.gesamt.stunden)}</td><td className="r b">{euro(z.v.gesamt.betrag)}</td>
                  </tr>))}
                {!zeilen.length && <tr><td colSpan={7} className="fns">{tt("Kein Eintrag in diesem Monat.")}</td></tr>}
              </tbody></table>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
