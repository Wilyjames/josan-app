// ============================================================
//  UNTERKUNFT-BEREICH — cahier §9 (Bloc 3.1), l'écran.
//  Liste + fiche (adresse, Baustelle, distance, capacité, coût, terme),
//  occupations (loger / clore), et le PANNEAU DU GASPILLAGE : vide,
//  sous-occupé, inutile, contrat qui expire — chiffré, daté.
// ============================================================
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { unterkunftRepository, UNTERKUNFT_QK } from "../repository.js";
import { belegungAm, auslastungAm, kostenJeKopf, verschwendung, doppelBelegungen } from "../logic.js";

const heute = () => new Date().toISOString().slice(0, 10);

export default function UnterkunftBereich({ mitarbeiter = [], baustellen = [], toast, akteur = "Verwaltung" }) {
  const q = useQuery({ queryKey: UNTERKUNFT_QK, queryFn: () => unterkunftRepository.liste() });
  const unterkuenfte = useMemo(() => q.data || [], [q.data]);
  const [form, setForm] = useState({ name: "", adresse: "", baustelle: "", entfernungKm: "", plaetze: "", kostenMonat: "", vertragsEnde: "" });
  const [beleg, setBeleg] = useState(null); // { unterkunftId, maId, von, bis }

  const funde = useMemo(() => verschwendung(unterkuenfte, { datum: heute(), baustellenAktiv: baustellen }), [unterkuenfte, baustellen]);
  const doppel = useMemo(() => doppelBelegungen(unterkuenfte, heute()), [unterkuenfte]);

  const anlegen = async () => {
    try {
      await unterkunftRepository.anlegen(form, akteur);
      setForm({ name: "", adresse: "", baustelle: "", entfernungKm: "", plaetze: "", kostenMonat: "", vertragsEnde: "" });
      toast && toast(tt("Unterkunft angelegt ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };
  const belegen = async () => {
    try {
      const ma = mitarbeiter.find((m) => m.id === beleg.maId);
      await unterkunftRepository.belegen(beleg.unterkunftId,
        { maId: beleg.maId, name: (ma && ma.name) || "", von: beleg.von, bis: beleg.bis || "" }, akteur);
      setBeleg(null);
      toast && toast(tt("Belegt ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };

  return (
    <div className="kf-lt">
      {/* ---------- LE GASPILLAGE D'ABORD : c'est lui qui coûte ---------- */}
      {(funde.length > 0 || doppel.length > 0) &&
        <section className="sec">
          <div className="sec-h"><span className="sec-n">⚠</span>
            <span className="sec-t">{tt("KOSTET FÜR NICHTS")} ({funde.length + doppel.length})</span></div>
          <div className="sec-b">
            {funde.map((f, i) => (
              <div key={i} className="drow">
                <span className={"wchip " + (f.typ === "leer" || f.typ === "vertrag_abgelaufen" ? "red" : "amber")}>
                  {f.typ === "leer" ? tt("leer") : f.typ === "unterbelegt" ? tt("unterbelegt")
                    : f.typ === "unnoetig" ? tt("unnötig") : f.typ === "vertrag_endet" ? tt("Vertrag endet") : tt("Vertrag abgelaufen")}</span>
                <span className="grow">{f.text}</span>
              </div>))}
            {doppel.map((d, i) => (
              <div key={"d" + i} className="drow">
                <span className="wchip red">{tt("doppelt")}</span>
                <span className="grow">{d.ma}: {d.orte.join(" + ")} — {tt("zweimal Miete für denselben Kopf")}</span>
              </div>))}
          </div>
        </section>}

      {/* ---------- Les logements ---------- */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">🏠</span>
          <span className="sec-t">{tt("UNTERKÜNFTE")} ({unterkuenfte.length})</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Adresse, Baustelle, Entfernung, Plätze, Kosten, Vertragsende — und wer wann dort schläft. Die 🏠 erscheint neben jedem Mitarbeiter im Wochenplan.")}</div>
          {unterkuenfte.map((u) => {
            const belegt = belegungAm(u, heute());
            const quote = auslastungAm(u, heute());
            return (
              <div key={u.id} className="ln-panel" style={{ marginTop: 10 }}>
                <div className="ln-panel-t">🏠 {u.name}
                  {quote != null && <span className={"wchip " + (quote >= 0.5 ? "green" : "amber")} style={{ marginLeft: 8 }}>
                    {belegt.length}/{u.plaetze} {tt("belegt")}</span>}
                  {u.kostenMonat > 0 && <span className="wchip blue" style={{ marginLeft: 4 }}>
                    {euro(u.kostenMonat)}/{tt("Monat")} · {euro(kostenJeKopf(u, heute()))} {tt("je Kopf")}</span>}
                </div>
                <div className="fns">{u.adresse || "—"}
                  {u.baustelle ? ` · ${tt("Baustelle")}: ${u.baustelle}` : ""}
                  {u.entfernungKm ? ` · ${u.entfernungKm} km` : ""}
                  {u.vertragsEnde ? ` · ${tt("Vertrag bis")} ${u.vertragsEnde}` : ""}</div>
                {(u.belegungen || []).length > 0 &&
                  <table className="tbl" style={{ marginTop: 6 }}><thead><tr>
                    <th>{tt("Wer")}</th><th>{tt("von")}</th><th>{tt("bis")}</th><th className="no-print" />
                  </tr></thead><tbody>
                    {u.belegungen.map((b) => (
                      <tr key={b.id}>
                        <td className="b">{b.name || b.maId}</td><td>{b.von}</td><td>{b.bis || tt("offen")}</td>
                        <td className="no-print">{!b.bis &&
                          <button className="linkbtn" onClick={async () => {
                            await unterkunftRepository.freigeben(u.id, b.id, heute(), akteur);
                            toast && toast(tt("Freigegeben ✓"));
                          }}>↩ {tt("auszieht heute")}</button>}</td>
                      </tr>))}
                  </tbody></table>}
                <div className="kf-lt-akt no-print" style={{ marginTop: 6, gap: 6 }}>
                  <button className="btn-ghost sm" onClick={() => setBeleg({ unterkunftId: u.id, maId: "", von: heute(), bis: "" })}>
                    + {tt("Mitarbeiter einquartieren")}</button>
                  <button className="btn-ghost sm" onClick={async () => {
                    const grund = prompt(tt("Grund der Löschung?"));
                    if (grund == null) return;
                    await unterkunftRepository.loeschen(u.id, akteur, grund);
                    toast && toast(tt("Gelöscht — Akt im Verlauf dokumentiert."));
                  }}>🗑 {tt("Löschen")}</button>
                </div>
                {beleg && beleg.unterkunftId === u.id &&
                  <div className="kf-lt-akt no-print" style={{ marginTop: 6, gap: 6, flexWrap: "wrap" }}>
                    <select className="inp" value={beleg.maId} onChange={(e) => setBeleg({ ...beleg, maId: e.target.value })}>
                      <option value="">{tt("— Mitarbeiter —")}</option>
                      {mitarbeiter.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </select>
                    <input className="inp" type="date" value={beleg.von} onChange={(e) => setBeleg({ ...beleg, von: e.target.value })} />
                    <input className="inp" type="date" value={beleg.bis} onChange={(e) => setBeleg({ ...beleg, bis: e.target.value })} />
                    <button className="btn-prim" style={{ width: "auto" }} onClick={belegen}>{tt("Einquartieren")}</button>
                    <button className="btn-ghost sm" onClick={() => setBeleg(null)}>{tt("Abbrechen")}</button>
                  </div>}
              </div>);
          })}
          {!unterkuenfte.length && <div className="hint" style={{ marginTop: 8 }}>{tt("Noch keine Unterkunft angelegt.")}</div>}

          {/* ---------- Neue Unterkunft ---------- */}
          <div className="ln-panel no-print" style={{ marginTop: 12 }}>
            <div className="ln-panel-t">+ {tt("Neue Unterkunft")}</div>
            <div className="kf-lt-akt" style={{ gap: 6, flexWrap: "wrap" }}>
              <input className="inp" placeholder={tt("Name")} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input className="inp" style={{ minWidth: 220 }} placeholder={tt("Adresse")} value={form.adresse} onChange={(e) => setForm({ ...form, adresse: e.target.value })} />
              <input className="inp" list="uk-baustellen" placeholder={tt("Baustelle")} value={form.baustelle} onChange={(e) => setForm({ ...form, baustelle: e.target.value })} />
              <datalist id="uk-baustellen">{baustellen.map((b) => <option key={b} value={b} />)}</datalist>
              <input className="inp" style={{ width: 90 }} type="number" placeholder={tt("km")} value={form.entfernungKm} onChange={(e) => setForm({ ...form, entfernungKm: e.target.value })} />
              <input className="inp" style={{ width: 90 }} type="number" placeholder={tt("Plätze")} value={form.plaetze} onChange={(e) => setForm({ ...form, plaetze: e.target.value })} />
              <input className="inp" style={{ width: 110 }} type="number" placeholder={tt("€/Monat")} value={form.kostenMonat} onChange={(e) => setForm({ ...form, kostenMonat: e.target.value })} />
              <label className="fns">{tt("Vertrag bis")}{" "}
                <input className="inp" type="date" value={form.vertragsEnde} onChange={(e) => setForm({ ...form, vertragsEnde: e.target.value })} /></label>
              <button className="btn-prim" style={{ width: "auto" }} onClick={anlegen}>{tt("Anlegen")}</button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
