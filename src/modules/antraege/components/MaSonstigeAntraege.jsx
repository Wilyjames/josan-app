// ============================================================
//  MaSonstigeAntraege — écran Mitarbeiter (P5) : Check-in « ich bin vor Ort »
//  + demander un Tausch / Vorschuss. Le check-in alimente la Pünktlichkeit
//  (note objective) ; les Anträge partent en 'beantragt' vers la Dispo.
// ============================================================
import { useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { prepFile, saveFile } from "../../../lib/files.js";
import { uid } from "../../../lib/format.js";
import { DAYS, dayDate, dateLabel } from "../../../lib/dates.js";
import { weekEinsaetze } from "../../../lib/woche.js";
import { useSonstigeAntraege } from "../hooks.js";
import {
  ANTRAG_TYP, typInfo, statusInfo, antragFehler, antraegeVon,
  schichtStartIso, puenktlichkeitInfo, schonEingecheckt,
} from "../logic.js";

const tagLbl = (iso) => (iso ? dateLabel(new Date(iso)) : "—");

// ---------- Check-in : les Schichten du MA cette semaine ----------
function CheckinBlock({ me, week, sa, toast }) {
  const schichten = useMemo(() => {
    if (!week || !me) return [];
    return weekEinsaetze(week)
      .filter((e) => e.name === me.name)
      .map((e) => {
        const dd = dayDate(week.monday, e.tag);
        return {
          ref: `${week.tag}:${e.block}:${e.tag}:${me.id}`,
          tag: e.tag, baustelle: e.baustelle, uhrzeit: e.von,
          dd, startIso: schichtStartIso(dd, e.von),
        };
      })
      .sort((a, b) => a.tag - b.tag);
  }, [week, me]);
  const check = async (s) => {
    try {
      await sa.checkinBuchen({ zuweisungRef: s.ref, mitarbeiterId: me.id, startIso: s.startIso, baustelle: s.baustelle });
      toast && toast("✓ " + tt("Check-in gespeichert — du bist vor Ort"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };
  if (!schichten.length) return <div className="hint">{tt("Diese Woche keine eingeplanten Schichten.")}</div>;
  return (
    <div className="kf-liste">
      {schichten.map((s) => {
        const ci = (sa.checkins || []).find((c) => c.zuweisungRef === s.ref);
        const done = schonEingecheckt(sa.checkins, s.ref);
        return (
          <div key={s.ref} className="kf-item">
            <div className="kf-item-h"><b className="kf-item-t">{tt(DAYS[s.tag])} · {s.baustelle || "—"}</b>
              <span className="grow" /><span className="kf-chip grau">{s.uhrzeit || "—"}</span></div>
            {done
              ? <div className="checkin-ok">{puenktlichkeitInfo(ci.stufe).ic} {tt("Vor Ort gemeldet")} · {tagLbl(ci.am)}{ci.minuten > 0 ? ` (+${ci.minuten}′)` : ""}</div>
              : <button className="checkin-btn no-print" onClick={() => check(s)}>📍 {tt("Ich bin vor Ort")}</button>}
          </div>
        );
      })}
    </div>
  );
}

// ---------- Antrag : Tausch / Vorschuss ----------
const LEER = { typ: "tausch", betrag: "", grund: "", zielMitarbeiterId: "" };
// fixTyp : rend le formulaire pour UN seul type (Tausch OU Vorschuss) — les deux
// sont désormais découplés en sections distinctes (Wortlaut 19.07 : « chez les MA
// Tausch et Vorschuss doivent être décollés »).
function AntragBlock({ me, mitarbeiter, sa, toast, fixTyp }) {
  const [f, setF] = useState({ ...LEER, typ: fixTyp || "tausch" });
  const [datei, setDatei] = useState(null);
  const fRef = useRef();
  const patch = (p) => setF((x) => ({ ...x, ...p }));
  const kollegen = (mitarbeiter || []).filter((m) => m.id !== me.id);
  const stellen = async () => {
    try {
      let dateiId = null, fname = null;
      if (datei) { dateiId = uid(); await saveFile(dateiId, datei); fname = datei.name; }
      await sa.antragStellen({ ...f, dateiId, fname, mitarbeiterId: me.id, name: me.name });
      toast && toast("✓ " + tt("Antrag gesendet")); setF({ ...LEER, typ: fixTyp || "tausch" }); setDatei(null);
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const fehler = antragFehler({ ...f, mitarbeiterId: me.id });
  return (
    <div>
      {!fixTyp &&
        <div className="sa-typ no-print">
          {ANTRAG_TYP.map((tp) => (
            <button key={tp} className={f.typ === tp ? "on" : ""} onClick={() => patch({ typ: tp })}>
              {typInfo(tp).ic} {tt(typInfo(tp).label)}</button>
          ))}
        </div>}
      <div className="fp-form">
        {f.typ === "vorschuss" &&
          <label className="lbl">{tt("Betrag")} *
            <input className="inp" inputMode="decimal" value={f.betrag} onChange={(e) => patch({ betrag: e.target.value })} placeholder="z. B. 300" /></label>}
        {f.typ === "tausch" &&
          <label className="lbl">{tt("Tausch mit")}
            <select className="inp" value={f.zielMitarbeiterId} onChange={(e) => patch({ zielMitarbeiterId: e.target.value })}>
              <option value="">{tt("— egal —")}</option>
              {kollegen.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select></label>}
        <label className="lbl" style={{ gridColumn: "1 / -1" }}>{tt("Grund / Wunsch")}
          <textarea className="inp ta" rows={2} value={f.grund} onChange={(e) => patch({ grund: e.target.value })} /></label>
        <label className="lbl" style={{ gridColumn: "1 / -1" }}>{tt("Dokument (optional)")}
          <input ref={fRef} type="file" accept="image/*,application/pdf" className="inp"
            onChange={async (e) => { const x = e.target.files && e.target.files[0]; if (!x) return;
              try { setDatei(await prepFile(x, 1400)); } catch (err) { toast && toast(tt(err.message), "err"); } }} />
          {datei && <span className="fns">📎 {datei.name}</span>}</label>
      </div>
      <div className="kf-lt-akt" style={{ marginTop: 8 }}>
        <button className="btn-prim fp-einst-btn" disabled={!!fehler} onClick={stellen}>{tt("Antrag senden")}</button>
        {fehler && <span className="fns" style={{ color: "var(--rot,#b3261e)" }}>{tt(fehler)}</span>}
      </div>
    </div>
  );
}

export default function MaSonstigeAntraege({ me, mitarbeiter = [], week, toast, onZurueck, ansicht = "checkin" }) {
  const sa = useSonstigeAntraege();
  const meine = useMemo(() => antraegeVon(sa.antraege, me && me.id)
    .filter((a) => ansicht === "tausch" || ansicht === "vorschuss" ? a.typ === ansicht : false), [sa.antraege, me, ansicht]);
  if (!me) return <div className="hint">{tt("Kein Mitarbeiter.")}</div>;
  return (
    <div className="kf-lt">
      {ansicht === "checkin" && <section className="sec">
        <div className="sec-h"><span className="sec-n">📍</span>
          <span className="sec-t">{tt("CHECK-IN — ICH BIN VOR ORT")}</span>
          {onZurueck && <><span className="grow" /><button className="btn-ghost sm no-print" style={{ margin: "0 12px" }} onClick={onZurueck}>← {tt("Zurück")}</button></>}
        </div>
        <div className="sec-b"><CheckinBlock me={me} week={week} sa={sa} toast={toast} /></div>
      </section>}

      {ansicht === "tausch" && <section className="sec antrag-einzeln tausch">
        <div className="sec-h"><span className="sec-n">🔄</span>
          <span className="sec-t">{tt("SCHICHT-TAUSCH BEANTRAGEN")}</span>
          {onZurueck && <><span className="grow" /><button className="btn-ghost sm no-print" style={{ margin: "0 12px" }} onClick={onZurueck}>← {tt("Zurück")}</button></>}
        </div>
        <div className="sec-b"><div className="hint antrag-einzeln-hint">{tt("Nur Schicht-Tausch: Diese Anfrage geht direkt an die Einsatzleitung.")}</div>
          <AntragBlock me={me} mitarbeiter={mitarbeiter} sa={sa} toast={toast} fixTyp="tausch" /></div>
      </section>}

      {ansicht === "vorschuss" && <section className="sec antrag-einzeln vorschuss">
        <div className="sec-h"><span className="sec-n">💶</span>
          <span className="sec-t">{tt("VORSCHUSS BEANTRAGEN")}</span>
          {onZurueck && <><span className="grow" /><button className="btn-ghost sm no-print" style={{ margin: "0 12px" }} onClick={onZurueck}>← {tt("Zurück")}</button></>}
        </div>
        <div className="sec-b"><div className="hint antrag-einzeln-hint">{tt("Nur Vorschuss: Diese Anfrage geht an Lohnbuchhaltung und Geschäftsführung.")}</div>
          <AntragBlock me={me} mitarbeiter={mitarbeiter} sa={sa} toast={toast} fixTyp="vorschuss" /></div>
      </section>}

      {meine.length > 0 &&
        <section className="sec">
          <div className="sec-h"><span className="sec-n">≣</span>
            <span className="sec-t">{tt(ansicht === "tausch" ? "MEINE TAUSCHANTRÄGE" : "MEINE VORSCHÜSSE")} ({meine.length})</span></div>
          <div className="sec-b"><div className="kf-liste">
            {meine.map((a) => {
              const ti = typInfo(a.typ), st = statusInfo(a.status);
              return (
                <div key={a.id} className={"kf-item " + st.farbe}>
                  <div className="kf-item-h"><b className="kf-item-t">{ti.ic} {tt(ti.label)}</b>
                    <span className="grow" />
                    {a.betrag != null && <span className="kf-chip grau">{a.betrag} €</span>}
                    <span className={"kf-chip " + st.farbe}>{tt(st.label)}</span></div>
                  {a.grund && <div className="kf-item-g">{a.grund}</div>}
                  {a.bearbeitungNotiz && <div className="kf-item-g">📝 {a.bearbeitungNotiz}</div>}
                </div>
              );
            })}
          </div></div>
        </section>}
    </div>
  );
}
