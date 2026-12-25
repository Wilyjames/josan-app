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
import { tt } from "../../../i18n.js"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";   // M13 (04.12) format LN tour 2 : la tuile de titre en icône au trait
import { clean, euroOderStrich } from "../../../lib/format.js";
import { DAYS_S } from "../../../lib/dates.js";
import { sGet } from "../../../lib/storage.js"; import { leseFehlerFuer } from "../../../lib/leseFehler.js"; import { keinFalschesGruenAn } from "../../../lib/keinFalschesGruen1219.js";
import { frage } from "../../../lib/frage.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { darfSchreiben } from "../../../lib/roles.js";
import { ausgangNummern, rechnungBetragText } from "../rechnung.js";
import { sgetGefallen } from "../../../lib/sgetEhrlich1219.js"; import { ERLOES_SCHICHT_KEY, ERLOES_SCHICHT_QK, ERLOES_BEREICH, schichtenDerWoche, geldeingangJeBaustelle } from "../erloesSchicht.js"; import { anzeigeTag } from "../../../lib/dates.js";   // n°211
import { erloesSchichtRepository } from "../erloesSchichtRepository.js"; import { registerV5An } from "../registerV5.js"; import ErloesMehrfach from "./ErloesMehrfach.jsx";   // HOTFIX 13.11 (propriétaire) : plusieurs factures par Schicht / Baustelle, numéro tapé + fiche (interrupteur rechnung.register_v5)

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

import { wocheInZeit } from "../../statistik/kopfZeit1225.js"; import { useWechsel } from "../../kraftstoff/kopfWoche1225.js"; import { useRechnregEineQuelle } from "../useRechnregEineQuelle1213.js"; export default function ErloesSchirm({ data, week: weekProp = null, rechnreg: regRoh, fin: finProp, drole = "", toast = null, schreibRechte = null, zeit = null, anker = null }) { const rechnreg = useRechnregEineQuelle(regRoh);
  const weeks = (data && data.weeks) || [];
  const inZeit = (i) => (zeit ? wocheInZeit(weeks, { periode: zeit.periode, anker }, i) : i), wieOben = () => { const i = standardWoche(weeks), k = inZeit(i); return k < 0 ? i : k; }, [wi, setWi] = useState(wieOben); useWechsel(zeit ? zeit.key : "", () => setWi(wieOben()));   // 25.12 (Chef) : die Woche folgt der Wahl oben
  const week = weekProp || weeks[wi] || null;
  const zuordnungQ = useQuery({ queryKey: ERLOES_SCHICHT_QK, queryFn: () => erloesSchichtRepository.list() });
  const finQ = useQuery({ queryKey: ["fin", "raw"], queryFn: () => sGet("state:finanzen", null), enabled: finProp === undefined });
  const fin = finProp === undefined ? finQ.data : finProp;
  const zuordnung = useMemo(() => zuordnungQ.data || {}, [zuordnungQ.data]);   const kfg = keinFalschesGruenAn(), zuordnungUngelesen = (kfg && !zuordnungQ.isSuccess) || (!!zuordnungQ.isSuccess && sgetGefallen(ERLOES_SCHICHT_KEY)), ausgangUngelesen = kfg && (rechnreg == null || !!leseFehlerFuer("state:rechnreg")), geldUngelesen = zuordnungUngelesen || ausgangUngelesen || (kfg && finProp === undefined && (!finQ.isSuccess || !!leseFehlerFuer("state:finanzen")));   // fix:kein_falsches_gruen_1219 : non lu ≠ « kein Rechnungsausgang » / « nicht zugeordnet » / 0 €
  const darf = !!drole && darfSchreiben(ERLOES_BEREICH, drole, schreibRechte);
  const ausgang = useMemo(() => ausgangNummern(rechnreg), [rechnreg]);
  const schichten = useMemo(() => schichtenDerWoche(week), [week]);
  const geld = useMemo(() => {
    try { return geldeingangJeBaustelle({ data, fin: fin || null, rechnreg, zuordnung, week }); }
    catch (e) { console.warn("[erloes] Geldeingang je Baustelle", e); return null; }
  }, [data, fin, rechnreg, zuordnung, week]);
  const [busy, setBusy] = useState(false); const mehrfach = registerV5An();

  const melde = (text, art = "ok") => { if (toast) toast(text, art); };
  const akteur = () => (verlaufAkteur() && verlaufAkteur().name) || "";
  const setzen = async (s, nr, wegNr = "") => {   // HOTFIX 13.11 · EIN : `s.keys` = toutes les Schichten d'une Baustelle ; `wegNr` = le numéro à retirer (les autres restent) ; rend true si posé
    if (busy) return false;
    setBusy(true);
    try {
      if (clean(nr)) {
        await erloesSchichtRepository.zuordnen({ keys: s.keys || [s.key], nr, rechnreg, akteur: akteur(), baustelle: s.baustelle, mehrere: mehrfach });
        melde(`${tt("Rechnung der Schicht zugeordnet")}: ${clean(nr)} · ${s.baustelle}`); return true;
      } else {
        const a = await frage({ titel: tt("Rechnung von der Schicht entfernen"),
          text: `${wegNr ? "Nr. " + wegNr + " · " : ""}${s.baustelle} · ${anzeigeTag(s.datum)}`, okLabel: tt("Entfernen"), gefahr: true,
          eingabe: { label: tt("Begründung"), pflicht: true } });
        if (!a || !a.ok) return false;
        await erloesSchichtRepository.entfernen({ keys: [s.key], akteur: akteur(), baustelle: s.baustelle, grund: a.text, nr: wegNr });
        melde(`${tt("Rechnung von der Schicht entfernt")} · ${s.baustelle}`);
      }
    } catch (e) {
      melde(String((e && e.message) || e), "err"); return false;
    } finally { setBusy(false); }
  };

  return (
    <section className="sec" data-anker="erloes-schirm">
      <div className="sec-h"><span className="sec-n">{secIkone("💶")}</span><span className="sec-t">{tt("Erlös je Schicht — Rechnungsausgang → Schicht, Geldeingang → Baustelle")}</span></div>
      <div className="sec-sub">{tt("Die Nummer kommt immer aus dem Rechnungsausgang. Der Geldeingang der Rechnung geht an die Baustelle der Schicht.")}</div>
      <div className="sec-b">
        {!weekProp && weeks.length > 1 &&
          <JosanWahl className="inp" value={wi} onChange={(ev) => setWi(+ev.target.value)}>
            {weeks.map((w, i) => <option key={w.tag || i} value={i}>{`${tt("Woche")} ${w.tag || i + 1}`}</option>)}
          </JosanWahl>}
        {zeit && !weekProp && inZeit(wi) < 0 && <div className="hint" role="status" data-anker="erloes-woche-nicht-geladen">{zeit.titel}: {tt("keine Woche geladen. Gezeigt wird die laufende Woche.")}</div>}{!darf && <div className="hint">{tt("Nur lesen: das Recht „Erlös-Zuordnung (Rechnung → Schicht)“ fehlt.")}</div>}
        {ausgangUngelesen ? <div className="hint" role="status" data-anker="erloes-ausgang-nicht-gelesen">{tt("Rechnungsausgang nicht gelesen.")}</div> : darf && !ausgang.length && <div className="hint">{tt("Kein Rechnungsausgang geladen — Tab „Daten“ → Register hochladen.")}</div>}
        {zuordnungUngelesen ? <div className="hint" role="status" data-anker="erloes-zuordnung-nicht-gelesen">{tt(zuordnungQ.isError || zuordnungQ.isSuccess ? "Erlös-Zuordnung nicht gelesen — keine Schicht wird als nicht zugeordnet gezeigt." : "Erlös-Zuordnung wird gelesen …")}</div> : !schichten.length
          ? <div className="hint">{tt("Keine Schicht in dieser Woche.")}</div>
          : mehrfach ? <ErloesMehrfach schichten={schichten} zuordnung={zuordnung} rechnreg={rechnreg} ausgang={ausgang} darf={darf} busy={busy} onZuordnen={(keys, nr, baustelle) => setzen({ key: keys[0], keys, baustelle }, nr)} onEntfernen={(s, nr) => setzen(s, "", nr)} /> : <div className="table-scroll ts-karten" style={{ maxHeight: "none", overflow: "visible" }}><table className="tbl tbl-karten">
              <thead><tr>
                <th>{tt("Tag")}</th><th>{tt("Baustelle")}</th><th>{tt("A-Nr.")}</th>
                <th>{tt("Rechnung (Kasten)")}</th><th>{tt("Rechnung (Schicht)")}</th>
              </tr></thead>
              <tbody>
                {schichten.map((s) => {
                  const nr = clean((zuordnung[s.key] && zuordnung[s.key].nr) || "");
                  return <tr key={s.key} data-anker={"erloes-schicht-" + s.key}>
                    <td data-lbl={tt("Tag")}>{`${DAYS_S[s.d] || ""} ${anzeigeTag(s.datum)}`}</td>
                    <td data-lbl={tt("Baustelle")}>{s.baustelle || "—"}</td>
                    <td data-lbl={tt("A-Nr.")}>{s.anr || "—"}</td>
                    <td data-lbl={tt("Rechnung (Kasten)")}>{s.kastenNr || "—"}</td>
                    <td data-lbl={tt("Rechnung (Schicht)")}>{darf
                      ? <JosanWahl className="inp" value={nr} disabled={busy} onChange={(ev) => setzen(s, ev.target.value)}>
                          <option value="">{tt("— keine —")}</option>
                          {nr && !ausgang.some((r) => clean(r.nr) === nr) && <option value={nr}>{nr}</option>}
                          {ausgang.map((r) => <option key={r.nr} value={clean(r.nr)}>
                            {`Nr. ${r.nr} · ${rechnungBetragText(r)}${r.baustelle ? " · " + r.baustelle : ""}`}</option>)}
                        </JosanWahl>
                      : (nr || "—")}</td>
                  </tr>;
                })}
              </tbody>
            </table></div>}
        {geldUngelesen && geld && geld.zeilen.length > 0 ? <div className="hint" role="status" data-anker="erloes-geld-nicht-gelesen">{tt("Geldeingang je Baustelle nicht berechnet — Rechnungsausgang, Finanzen oder Zuordnung nicht gelesen.")}</div> : geld && geld.zeilen.length > 0 &&
          <div className="table-scroll ts-karten" style={geld.zeilen.length > 4 ? undefined : { maxHeight: "none", overflow: "visible" }}><table className="tbl tbl-karten" data-anker="erloes-geldeingang-je-baustelle">
            <thead><tr>
              <th>{tt("Baustelle")}</th><th>{tt("Schichten mit Nummer")}</th><th>{tt("Rechnungen")}</th><th>{tt("Geldeingang")}</th>
            </tr></thead>
            <tbody>
              {geld.zeilen.map((z) => <tr key={z.baustelle}>
                <td data-lbl={tt("Baustelle")}>{z.baustelle}</td>
                <td data-lbl={tt("Schichten mit Nummer")}>{`${z.schichtenMitNr} / ${z.schichten}`}</td>
                <td data-lbl={tt("Rechnungen")}>{z.rechnungen.length ? z.rechnungen.map((r) => `${r.nr} (${mehrfach && r.storniert ? tt("storniert") : eur(r.eingNetto)}${!(mehrfach && r.storniert) && r.offen > 0.005 ? ", " + tt("offen") + " " + eur(r.offen) : ""})`).join(" · ") : "—"}</td>
                <td data-lbl={tt("Geldeingang")}><b>{eur(z.geldeingang)}</b></td>
              </tr>)}
              <tr><td><b>{tt("Summe")}</b></td><td /><td /><td><b>{eur(geld.gesamt)}</b></td></tr>
            </tbody>
          </table></div>}
      </div>
    </section>);
}
