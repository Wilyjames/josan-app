// ============================================================
//  FAHRGEMEINSCHAFT-BEREICH — cahier §9 (Bloc 3.2), l'écran.
//  Jour par jour : les voitures, leurs places, qui monte où — et les
//  PROPOSITIONS de regroupement (la machine propose, l'homme regroupe,
//  Wortlaut 34) + les voitures qui roulent à vide.
// ============================================================
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { fahrgemeinschaftRepository, FAHRG_QK } from "../repository.js";
import { freiePlaetze, zusammenlegungsVorschlaege, leerfahrten, doppelFahrer } from "../logic.js";
// Géré à DEUX MAINS avec le Fuhrpark (cahier §9) : les véhicules viennent de lui.
import { useFuhrpark } from "../../fuhrpark/index.js";

const heute = () => new Date().toISOString().slice(0, 10);

export default function FahrgemeinschaftBereich({ mitarbeiter = [], baustellen = [], toast, akteur = "Einsatzplanung" }) {
  const fpk = useFuhrpark();
  const fahrzeuge = fpk.fahrzeuge || [];
  const [datum, setDatum] = useState(heute());
  const [form, setForm] = useState({ baustelle: "", abfahrtOrt: "", abfahrtZeit: "", zielOrt: "", fahrerId: "", fahrzeugId: "", plaetze: "", mehrfahrzeugGrund: "" });
  const [zustieg, setZustieg] = useState(null); // { fahrtId, maId }

  const q = useQuery({ queryKey: FAHRG_QK, queryFn: () => fahrgemeinschaftRepository.liste() });
  const alle = useMemo(() => q.data || [], [q.data]);
  const fahrten = useMemo(() => alle.filter((f) => f.datum === datum), [alle, datum]);
  const vorschlaege = useMemo(() => zusammenlegungsVorschlaege(alle, datum), [alle, datum]);
  const leer = useMemo(() => leerfahrten(alle, datum), [alle, datum]);
  const doppel = useMemo(() => doppelFahrer(alle, datum), [alle, datum]);

  const maName = (id) => ((mitarbeiter.find((m) => m.id === id) || {}).name) || id || "";

  const anlegen = async () => {
    try {
      await fahrgemeinschaftRepository.anlegen({ ...form, datum,
        fahrerName: maName(form.fahrerId) || form.fahrerId }, akteur);
      setForm({ baustelle: "", abfahrtOrt: "", abfahrtZeit: "", zielOrt: "", fahrerId: "", fahrzeugId: "", plaetze: "", mehrfahrzeugGrund: "" });
      toast && toast(tt("Fahrt angelegt ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };

  return (
    <div className="kf-lt">
      {/* ---------- Ce qui gaspille, d'abord ---------- */}
      {(vorschlaege.length > 0 || leer.length > 0 || doppel.length > 0) &&
        <section className="sec">
          <div className="sec-h"><span className="sec-n">💡</span>
            <span className="sec-t">{tt("VORSCHLÄGE & WARNUNGEN")}</span></div>
          <div className="sec-b">
            {vorschlaege.map((v, i) => (
              <div key={i} className="drow"><span className="wchip blue">{tt("zusammenlegen?")}</span>
                <span className="grow">{v.text} — {tt("Einsparung")}: {v.einsparung} {tt("Auto(s)")}</span></div>))}
            {leer.map((l, i) => (
              <div key={"l" + i} className="drow"><span className="wchip amber">{tt("fährt leer")}</span>
                <span className="grow">{l.text}</span></div>))}
            {doppel.map((d, i) => (
              <div key={"d" + i} className="drow"><span className="wchip red">{tt("doppelt")}</span>
                <span className="grow">{d.name}: {tt("in zwei Autos am selben Tag")} ({d.baustellen.join(" + ")})</span></div>))}
            <div className="hint">{tt("Die App schlägt vor — zusammengelegt wird von Hand (Einsatzplanung oder Fuhrpark). Nichts fährt von allein um.")}</div>
          </div>
        </section>}

      <section className="sec">
        <div className="sec-h"><span className="sec-n">🚗</span>
          <span className="sec-t">{tt("FAHRGEMEINSCHAFTEN")} ({fahrten.length})</span>
          <span className="grow" />
          <input className="inp no-print" type="date" value={datum} onChange={(e) => setDatum(e.target.value)} />
        </div>
        <div className="sec-b">
          <div className="hint">{tt("Fahrer, Mitfahrer, Fahrzeug, Plätze, Abfahrt, Ziel — geführt von Einsatzplanung UND Fuhrpark, gegen Doppelfahrten und leere Autos.")}</div>

          {fahrten.map((f) => (
            <div key={f.id} className="ln-panel" style={{ marginTop: 10 }}>
              <div className="ln-panel-t">🚗 {f.baustelle}
                <span className="wchip slate" style={{ marginLeft: 8 }}>
                  {f.abfahrtZeit || "—"} {f.abfahrtOrt ? `· ${f.abfahrtOrt}` : ""}</span>
                <span className={"wchip " + (freiePlaetze(f) ? "green" : "amber")} style={{ marginLeft: 4 }}>
                  {freiePlaetze(f)} {tt("Platz/Plätze frei")}</span>
              </div>
              <div className="fns">
                {tt("Fahrer")}: <b>{f.fahrerName || "—"}</b>
                {f.fahrzeugId ? ` · ${((fahrzeuge.find((x) => x.id === f.fahrzeugId) || {}).kennzeichen) || f.fahrzeugId}` : ""}
                {" · "}{tt("Mitfahrer")}: {(f.mitfahrer || []).map((m) => m.name || m.maId).join(", ") || "—"}
                {/* Bloc 25 : destination propre + justification multi-véhicules. */}
                {f.zielOrt && f.zielOrt !== f.baustelle ? ` · ${tt("Ziel")}: ${f.zielOrt}` : ""}
                {f.mehrfahrzeugGrund ? <span className="wchip amber" style={{ marginLeft: 6 }}
                  title={tt("Weiteres Fahrzeug — begründet")}>🚗+ {f.mehrfahrzeugGrund}</span> : null}
              </div>
              <div className="kf-lt-akt no-print" style={{ marginTop: 6, gap: 6, flexWrap: "wrap" }}>
                {zustieg && zustieg.fahrtId === f.id
                  ? <>
                    <select className="inp" value={zustieg.maId} onChange={(e) => setZustieg({ ...zustieg, maId: e.target.value })}>
                      <option value="">{tt("— Mitarbeiter —")}</option>
                      {mitarbeiter.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </select>
                    <button className="btn-prim" style={{ width: "auto" }} onClick={async () => {
                      try {
                        await fahrgemeinschaftRepository.einsteigen(f.id, { maId: zustieg.maId, name: maName(zustieg.maId) }, akteur);
                        setZustieg(null); toast && toast(tt("Eingestiegen ✓"));
                      } catch (e) { toast && toast(e.message, "err"); }
                    }}>{tt("Einsteigen")}</button>
                    <button className="btn-ghost sm" onClick={() => setZustieg(null)}>{tt("Abbrechen")}</button>
                  </>
                  : <button className="btn-ghost sm" onClick={() => setZustieg({ fahrtId: f.id, maId: "" })}>+ {tt("Mitfahrer")}</button>}
                {(f.mitfahrer || []).map((m) => (
                  <button key={m.maId || m.name} className="btn-ghost sm" title={tt("aussteigen")}
                    onClick={async () => { await fahrgemeinschaftRepository.aussteigen(f.id, m.maId || m.name, akteur); toast && toast(tt("Ausgestiegen")); }}>
                    ↩ {m.name || m.maId}</button>))}
                <button className="btn-ghost sm" onClick={async () => {
                  const grund = prompt(tt("Grund der Löschung?"));
                  if (grund == null) return;
                  await fahrgemeinschaftRepository.loeschen(f.id, akteur, grund);
                  toast && toast(tt("Fahrt gelöscht — Akt im Verlauf."));
                }}>🗑</button>
              </div>
            </div>))}
          {!fahrten.length && <div className="hint" style={{ marginTop: 8 }}>{tt("Keine Fahrt an diesem Tag.")}</div>}

          {/* ---------- Neue Fahrt ---------- */}
          <div className="ln-panel no-print" style={{ marginTop: 12 }}>
            <div className="ln-panel-t">+ {tt("Neue Fahrt")} · {datum}</div>
            <div className="kf-lt-akt" style={{ gap: 6, flexWrap: "wrap" }}>
              <input className="inp" list="fg-baustellen" placeholder={tt("Ziel (Baustelle)")} value={form.baustelle}
                onChange={(e) => setForm({ ...form, baustelle: e.target.value })} />
              <datalist id="fg-baustellen">{baustellen.map((b) => <option key={b} value={b} />)}</datalist>
              <select className="inp" value={form.fahrerId} onChange={(e) => setForm({ ...form, fahrerId: e.target.value })}>
                <option value="">{tt("— Fahrer —")}</option>
                {mitarbeiter.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
              <select className="inp" value={form.fahrzeugId} onChange={(e) => setForm({ ...form, fahrzeugId: e.target.value })}>
                <option value="">{tt("— Fahrzeug —")}</option>
                {fahrzeuge.map((z) => <option key={z.id} value={z.id}>{z.kennzeichen || z.id}</option>)}
              </select>
              <input className="inp" style={{ width: 90 }} type="number" placeholder={tt("Plätze")} value={form.plaetze}
                onChange={(e) => setForm({ ...form, plaetze: e.target.value })} />
              <input className="inp" style={{ width: 90 }} placeholder={tt("Abfahrt")} value={form.abfahrtZeit}
                onChange={(e) => setForm({ ...form, abfahrtZeit: e.target.value })} />
              <input className="inp" style={{ minWidth: 150 }} placeholder={tt("Abfahrtsort")} value={form.abfahrtOrt}
                onChange={(e) => setForm({ ...form, abfahrtOrt: e.target.value })} />
              {/* Bloc 25 : la DESTINATION est un champ propre (défaut Baustelle). */}
              <input className="inp" style={{ minWidth: 150 }} placeholder={tt("Ziel-Adresse (Standard: Baustelle)")} value={form.zielOrt}
                onChange={(e) => setForm({ ...form, zielOrt: e.target.value })} />
              {/* Bloc 25 : un DEUXIÈME véhicule vers la même Baustelle exige un Grund. */}
              {alle.some((x) => x.datum === datum
                && String(x.baustelle || "").trim().toLowerCase() === String(form.baustelle || "").trim().toLowerCase()
                && String(form.baustelle || "").trim()) &&
                <input className="inp" style={{ minWidth: 220 }} placeholder={tt("Warum ein weiteres Fahrzeug? (Pflicht)")}
                  value={form.mehrfahrzeugGrund} onChange={(e) => setForm({ ...form, mehrfahrzeugGrund: e.target.value })} />}
              <button className="btn-prim" style={{ width: "auto" }} onClick={anlegen}>{tt("Anlegen")}</button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
