// ============================================================
//  G1 · ERLÖS-SCHIRM (K1-ERLOES, 30.10.2026, Inhaber-Entscheid QCM A1).
//
//  « Statistiker und LN-Manager ordnen die Nummer aus der Tabelle
//  Rechnungsausgang der Schicht zu ; der Geldeingang dieser Rechnung geht an
//  die Baustelle. » Un écran, deux portes (Statistik › Wirtschaft et
//  LN-Management › Rechnungen), le même composant :
//    ① les Schichten de la semaine, chacune avec sa Nr. (choisie dans le
//      Rechnungsausgang, jamais tapée — Wortlaut §90) ;
//    ② le Geldeingang par Baustelle, lu chez `buildGeld` (même euro que la
//      Statistik, Wortlaut 155).
//  Sans le droit `schreiben.erloes_zuordnung`, l'écran se lit sans sélecteur.
// ============================================================
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { tt } from "../../../i18n.js";
import { clean, euroOderStrich } from "../../../lib/format.js";
import { DAYS_S } from "../../../lib/dates.js";
import { sGet } from "../../../lib/storage.js";
import { frage } from "../../../lib/frage.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { darfSchreiben } from "../../../lib/roles.js";
import { ausgangNummern } from "../rechnung.js";
import { ERLOES_SCHICHT_QK, ERLOES_BEREICH, schichtenDerWoche, geldeingangJeBaustelle } from "../erloesSchicht.js";
import { erloesSchichtRepository } from "../erloesSchichtRepository.js";
import { registerV5An } from "../registerV5.js";
import ErloesMehrfach from "./ErloesMehrfach.jsx";   // HOTFIX 13.11 (propriétaire) : plusieurs factures par Schicht / Baustelle, numéro tapé + fiche

const eur = euroOderStrich;

/** La semaine ouverte par défaut : celle d'aujourd'hui si elle est chargée,
 *  sinon la dernière. */
function standardWoche(weeks) {
  const heute = new Date();
  const i = (weeks || []).findIndex((w) => {
    if (!w || !w.monday) return false;
    const m = new Date(w.monday); if (isNaN(m)) return false;
    return heute >= m && heute < new Date(m.getTime() + 7 * 86400000);
  });
  return i >= 0 ? i : Math.max(0, (weeks || []).length - 1);
}

export default function ErloesSchirm({ data, week: weekProp = null, rechnreg, fin: finProp, drole = "", toast = null, schreibRechte = null }) {
  const weeks = (data && data.weeks) || [];
  const [wi, setWi] = useState(() => standardWoche(weeks));
  const week = weekProp || weeks[wi] || null;
  const zuordnungQ = useQuery({ queryKey: ERLOES_SCHICHT_QK, queryFn: () => erloesSchichtRepository.list() });
  const finQ = useQuery({ queryKey: ["fin", "raw"], queryFn: () => sGet("state:finanzen", null), enabled: finProp === undefined });
  const fin = finProp === undefined ? finQ.data : finProp;
  const zuordnung = useMemo(() => zuordnungQ.data || {}, [zuordnungQ.data]);
  const darf = !!drole && darfSchreiben(ERLOES_BEREICH, drole, schreibRechte);
  const ausgang = useMemo(() => ausgangNummern(rechnreg), [rechnreg]);
  const schichten = useMemo(() => schichtenDerWoche(week), [week]);
  const geld = useMemo(() => {
    try { return geldeingangJeBaustelle({ data, fin: fin || null, rechnreg, zuordnung, week }); }
    catch (e) { console.warn("[erloes] Geldeingang je Baustelle", e); return null; }
  }, [data, fin, rechnreg, zuordnung, week]);
  const [busy, setBusy] = useState(false);
  const mehrfach = registerV5An();

  const melde = (text, art = "ok") => { if (toast) toast(text, art); };
  const akteur = () => (verlaufAkteur() && verlaufAkteur().name) || "";
  const setzen = async (s, nr) => {
    if (busy) return;
    setBusy(true);
    try {
      if (clean(nr)) {
        await erloesSchichtRepository.zuordnen({ keys: [s.key], nr, rechnreg, akteur: akteur(), baustelle: s.baustelle });
        melde(`${tt("Rechnung der Schicht zugeordnet")}: ${clean(nr)} · ${s.baustelle}`);
      } else {
        const a = await frage({ titel: tt("Rechnung von der Schicht entfernen"),
          text: `${s.baustelle} · ${s.datum}`, okLabel: tt("Entfernen"), gefahr: true,
          eingabe: { label: tt("Begründung"), pflicht: true } });
        if (!a || !a.ok) return;
        await erloesSchichtRepository.entfernen({ keys: [s.key], akteur: akteur(), baustelle: s.baustelle, grund: a.text });
        melde(`${tt("Rechnung von der Schicht entfernt")} · ${s.baustelle}`);
      }
    } catch (e) {
      melde(String((e && e.message) || e), "err");
    } finally { setBusy(false); }
  };
  // HOTFIX 13.11 · EIN : une facture s'AJOUTE (une Schicht, ou toutes celles d'une Baustelle) ; le retrait vise UN numéro.
  const hinzu = async (keys, nr, baustelle) => {
    if (busy) return false;
    setBusy(true);
    try {
      const r = await erloesSchichtRepository.zuordnen({ keys, nr, rechnreg, akteur: akteur(), baustelle, mehrere: true });
      melde(`${tt("Rechnung der Schicht zugeordnet")}: ${clean(nr)} · ${baustelle} (${r.geaendert})`);
      return true;
    } catch (e) { melde(String((e && e.message) || e), "err"); return false; } finally { setBusy(false); }
  };
  const weg = async (s, nr) => {
    if (busy) return;
    const a = await frage({ titel: tt("Rechnung von der Schicht entfernen"),
      text: `Nr. ${nr} · ${s.baustelle} · ${s.datum}`, okLabel: tt("Entfernen"), gefahr: true,
      eingabe: { label: tt("Begründung"), pflicht: true } });
    if (!a || !a.ok) return;
    setBusy(true);
    try {
      await erloesSchichtRepository.entfernen({ keys: [s.key], nr, akteur: akteur(), baustelle: s.baustelle, grund: a.text });
      melde(`${tt("Rechnung von der Schicht entfernt")} · ${s.baustelle}`);
    } catch (e) { melde(String((e && e.message) || e), "err"); } finally { setBusy(false); }
  };

  return (
    <section className="sec" data-anker="erloes-schirm">
      <div className="sec-h"><span className="sec-n">€</span><span className="sec-t">{tt("Erlös je Schicht — Rechnungsausgang → Schicht, Geldeingang → Baustelle")}</span></div>
      <div className="sec-sub">{tt("Die Nummer kommt immer aus dem Rechnungsausgang. Der Geldeingang der Rechnung geht an die Baustelle der Schicht.")}</div>
      <div className="sec-b">
        {!weekProp && weeks.length > 1 &&
          <JosanWahl className="inp" value={wi} onChange={(ev) => setWi(+ev.target.value)}>
            {weeks.map((w, i) => <option key={w.tag || i} value={i}>{`${tt("Woche")} ${w.tag || i + 1}`}</option>)}
          </JosanWahl>}
        {!darf && <div className="hint">{tt("Nur lesen: das Recht „Erlös-Zuordnung (Rechnung → Schicht)“ fehlt.")}</div>}
        {darf && !ausgang.length && <div className="hint">{tt("Kein Rechnungsausgang geladen — Tab „Daten“ → Register hochladen.")}</div>}
        {!schichten.length
          ? <div className="hint">{tt("Keine Schicht in dieser Woche.")}</div>
          : mehrfach
          ? <ErloesMehrfach schichten={schichten} zuordnung={zuordnung} rechnreg={rechnreg} ausgang={ausgang}
              darf={darf} busy={busy} onZuordnen={hinzu} onEntfernen={weg} />
          : <div className="table-scroll"><table className="tbl">
              <thead><tr>
                <th>{tt("Tag")}</th><th>{tt("Baustelle")}</th><th>{tt("A-Nr.")}</th>
                <th>{tt("Rechnung (Kasten)")}</th><th>{tt("Rechnung (Schicht)")}</th>
              </tr></thead>
              <tbody>
                {schichten.map((s) => {
                  const nr = clean((zuordnung[s.key] && zuordnung[s.key].nr) || "");
                  return <tr key={s.key} data-anker={"erloes-schicht-" + s.key}>
                    <td>{`${DAYS_S[s.d] || ""} ${s.datum}`}</td>
                    <td>{s.baustelle || "—"}</td>
                    <td>{s.anr || "—"}</td>
                    <td>{s.kastenNr || "—"}</td>
                    <td>{darf
                      ? <JosanWahl className="inp" value={nr} disabled={busy} onChange={(ev) => setzen(s, ev.target.value)}>
                          <option value="">{tt("— keine —")}</option>
                          {nr && !ausgang.some((r) => clean(r.nr) === nr) && <option value={nr}>{nr}</option>}
                          {ausgang.map((r) => <option key={r.nr} value={clean(r.nr)}>
                            {`Nr. ${r.nr} · ${eur(r.eingNetto)}${r.baustelle ? " · " + r.baustelle : ""}`}</option>)}
                        </JosanWahl>
                      : (nr || "—")}</td>
                  </tr>;
                })}
              </tbody>
            </table></div>}
        {geld && geld.zeilen.length > 0 &&
          <div className="table-scroll"><table className="tbl" data-anker="erloes-geldeingang-je-baustelle">
            <thead><tr>
              <th>{tt("Baustelle")}</th><th>{tt("Schichten mit Nummer")}</th><th>{tt("Rechnungen")}</th><th>{tt("Geldeingang")}</th>
            </tr></thead>
            <tbody>
              {geld.zeilen.map((z) => <tr key={z.baustelle}>
                <td>{z.baustelle}</td>
                <td>{`${z.schichtenMitNr} / ${z.schichten}`}</td>
                <td>{z.rechnungen.length ? z.rechnungen.map((r) => `${r.nr} (${mehrfach && r.storniert ? tt("storniert") : eur(r.eingNetto)}${!(mehrfach && r.storniert) && r.offen > 0.005 ? ", " + tt("offen") + " " + eur(r.offen) : ""})`).join(" · ") : "—"}</td>
                <td><b>{eur(z.geldeingang)}</b></td>
              </tr>)}
              <tr><td><b>{tt("Summe")}</b></td><td /><td /><td><b>{eur(geld.gesamt)}</b></td></tr>
            </tbody>
          </table></div>}
      </div>
    </section>);
}
