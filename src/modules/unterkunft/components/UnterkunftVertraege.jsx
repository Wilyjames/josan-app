// ============================================================
//  VUE ④ — VERTRÄGE & ZAHLUNGEN (Konzept 07.08 §9.4).
//  · Verträge : partner, période, Miete + Nebenkosten, Kaution,
//    Kündigungsfrist → deadline calculée (§11.4). JAMAIS supprimés,
//    seulement Beendet (règle 13).
//  · Zahlungen : le plan d'échéances par contrat (ids déterministes,
//    règle 19), six statuts, acomptes cumulés, In Klärung décidé (§5D).
//  · Regeln : les seuils du module, réglés ICI, jamais codés en dur (§17).
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { monthKey, heuteIso as heute } from "../../../lib/dates.js";
import { unterkunftVertragRepository, unterkunftZahlungRepository,
  unterkunftRegelnRepository } from "../repository.js";
import { zahlungStatus, zahlungDifferenz, zahlungVorgabe, kuendigungsDeadline,
  vertragBezeichnung, VERTRAG_ZYKLEN } from "../logic.js";
// n°124 : la boîte de la maison remplace la fenêtre système —
// invisible en WebView native, et validée d'un geste distrait.
import { frage } from "../../../lib/frage.js";

const FORM_LEER = { unterkunftId: "", partner: "", von: "", bis: "", betrag: "",
  nebenkosten: "", kaution: "", zyklus: "monatlich", kuendigungsfristTage: "" };
const Z_FARBE = { Bezahlt: "green", Teilbezahlt: "amber", Überfällig: "red",
  "Fällig": "blue", "In Klärung": "amber", Geplant: "slate" };
// La valeur stockée reste technique — l'œil lit un mot allemand propre.
const ZYKLUS_WORT = { monatlich: "monatlich", woechentlich: "wöchentlich",
  pauschal: "pauschal", pro_person: "pro Person", pro_nacht: "pro Nacht" };

export default function UnterkunftVertraege({ unterkuenfte = [], vertraege = [],
  zahlungen = [], regeln = {}, toast, akteur = "Verwaltung" }) {
  const [form, setForm] = useState({ ...FORM_LEER, von: heute() });
  const [regelForm, setRegelForm] = useState(null);

  const hausVon = (id) => unterkuenfte.find((u) => u.id === id);

  const anlegen = async () => {
    try {
      await unterkunftVertragRepository.anlegen(form, akteur);
      setForm({ ...FORM_LEER, von: heute() });
      toast && toast(tt("Vertrag angelegt ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };
  const beenden = async (v) => {
    // n°328 : un Vertrag n'a pas de champ `name` — le repli sur l'identifiant
    // était donc la seule branche atteignable, et la boîte récitait un UUID.
    // La carte, elle, sait nommer ce contrat depuis toujours.
    const a = await frage({ titel: tt("Vertrag beenden?"),
      text: vertragBezeichnung(v, hausVon(v.unterkunftId)),
      details: tt("Der Vertrag bleibt dokumentiert — nur die Laufzeit endet."),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true }, okLabel: tt("Beenden") });
    if (!a || !a.ok) return;
    const grund = a.text;
    try {
      await unterkunftVertragRepository.beenden(v.id, heute(), akteur, grund);
      toast && toast(tt("Vertrag beendet — bleibt dokumentiert."));
    } catch (e) { toast && toast(e.message, "err"); }
  };
  const planErzeugen = async (v) => {
    try {
      const plan = await unterkunftZahlungRepository.planErzeugen(v.id, monthKey(new Date()), akteur);
      toast && toast(tt("Zahlungsplan erzeugt ✓") + ` (${plan.length} ${tt("Monate")})`);
    } catch (e) { toast && toast(e.message, "err"); }
  };
  const erfassen = async (z) => {
    // 02.09.2026, agents (R13) : la boîte proposait `zahlungDifferenz(z) ||
    // z.betragSoll` — un `||` ne distingue pas « rien à payer » de « pas de
    // valeur », et un mois soldé mis « In Klärung » se voyait reproposer le
    // loyer ENTIER, que `erfassen` AJOUTE : mille euros encaissés deux fois,
    // proposés par l'écran lui-même. `zahlungVorgabe` est la seule autorité
    // du RESTE — 0 quand il n'y a plus rien à payer.
    const a = await frage({ titel: tt("Gezahlter Betrag €?"), text: z.monat || "",
      eingabe: { label: tt("Betrag €"), pflicht: true,
        vorgabe: String(zahlungVorgabe(z)) }, okLabel: tt("Erfassen") });
    if (!a || !a.ok) return;
    const betrag = String(a.text).replace(",", ".");
    if (!(+betrag > 0)) return;
    try {
      await unterkunftZahlungRepository.erfassen(z.id, { betrag: +betrag }, akteur);
      toast && toast(tt("Zahlung erfasst ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };
  const klaerung = async (z, an) => {
    let grund = null;
    if (an) {
      const a = await frage({ titel: tt("Was ist zu klären? (Pflicht)"), text: z.monat || "",
        eingabe: { label: tt("Klärungsgrund"), pflicht: true }, okLabel: tt("In Klärung setzen") });
      if (!a || !a.ok || !String(a.text).trim()) return;
      grund = a.text;
    }
    try {
      await unterkunftZahlungRepository.klaerung(z.id, an, akteur, grund);
      toast && toast(an ? tt("In Klärung gesetzt") : tt("Klärung aufgehoben"));
    } catch (e) { toast && toast(e.message, "err"); }
  };

  const regelnSpeichern = async () => {
    try {
      await unterkunftRegelnRepository.setzen(regelForm, akteur);
      setRegelForm(null);
      toast && toast(tt("Regeln gespeichert ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };

  return (
    <>
      {/* ---------- §5C : les Verträge ---------- */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">📄</span>
          <span className="sec-t">{tt("VERTRÄGE")} ({vertraege.length})</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Ein Vertrag wird nie gelöscht — er wird beendet und bleibt lesbar. Sein Betrag (Miete + Nebenkosten) macht das Soll des Monats; die Kündigungsfrist rechnet die Deadline aus, bevor sie verstreicht.")}</div>
          {vertraege.map((v) => {
            const haus = hausVon(v.unterkunftId);
            const deadline = kuendigungsDeadline(v);
            const beendet = (v.status || "Aktiv") === "Beendet";
            const eigene = zahlungen.filter((z) => z.vertragId === v.id);
            return (
              <div key={v.id} className="uk-karte" style={beendet ? { opacity: 0.65 } : undefined}>
                <div className="uk-kopf">
                  {/* n°328 : la carte et la boîte lisent la MÊME autorité —
                      deux façons de nommer la même chose finissent par
                      diverger, et c'est alors la porte qui ment. */}
                  <b className="uk-name">📄 {vertragBezeichnung(v, haus)}</b>
                  <span className={"wchip " + (beendet ? "slate" : "green")}>{tt(v.status || "Aktiv")}</span>
                  <span className="wchip blue">{euro((+v.betrag || 0) + (+v.nebenkosten || 0))}/{tt("Monat")}</span>
                  {deadline && !beendet && <span className={"wchip " + (deadline <= heute() ? "red" : "amber")}
                    title={tt("Kündigungsfrist") + `: ${v.kuendigungsfristTage} ${tt("Tage")}`}>
                    ✂ {tt("kündbar bis")} {deadline}</span>}
                </div>
                <div className="uk-fakten">
                  <span>📆 {v.von} → {v.bis || tt("offen")}</span>
                  {+v.nebenkosten > 0 && <span>💡 {tt("Nebenkosten")}: {euro(+v.nebenkosten)}</span>}
                  {+v.kaution > 0 && <span>🔒 {tt("Kaution")}: {euro(+v.kaution)}</span>}
                  {v.zyklus && v.zyklus !== "monatlich" && <span>🔁 {tt(ZYKLUS_WORT[v.zyklus] || v.zyklus)}</span>}
                  {v.notiz && <span>📝 {v.notiz}</span>}
                </div>

                {/* ---- §5D : l'échéancier de CE contrat ---- */}
                {eigene.length > 0 &&
                  <div className="table-scroll" style={{ marginTop: 8 }}>
                    <table className="tbl"><thead><tr>
                      <th>{tt("Monat")}</th><th className="r">{tt("Soll")}</th><th className="r">{tt("Ist")}</th>
                      <th className="r">{tt("Differenz")}</th><th>{tt("Stand")}</th><th className="no-print" />
                    </tr></thead><tbody>
                      {eigene.map((z) => {
                        const status = zahlungStatus(z, heute());
                        return (
                          <tr key={z.id}>
                            <td className="tnum">{z.monat || z.faelligAm}</td>
                            <td className="r tnum">{euro(+z.betragSoll || 0)}</td>
                            <td className="r tnum">{+z.betragIst ? euro(+z.betragIst) : "—"}</td>
                            <td className="r tnum">{zahlungDifferenz(z) !== 0 ? euro(zahlungDifferenz(z)) : "—"}</td>
                            <td><span className={"wchip " + (Z_FARBE[status] || "slate")}>{tt(status)}</span></td>
                            <td className="no-print" style={{ whiteSpace: "nowrap" }}>
                              {/* 02.09.2026, agents (R13) : le bouton n'était caché que sur
                                  « Bezahlt ». Or « In Klärung » est une DÉCISION qui prime sur
                                  les montants : un mois soldé au centime gardait sa boîte
                                  d'encaissement. C'est le RESTE qui décide, pas le seul mot. */}
                              {status !== "Bezahlt" && zahlungVorgabe(z) > 0 && <button className="linkbtn" onClick={() => erfassen(z)}>💶 {tt("erfassen")}</button>}
                              {status === "In Klärung"
                                ? <button className="linkbtn" onClick={() => klaerung(z, false)}>✓ {tt("geklärt")}</button>
                                : <button className="linkbtn" onClick={() => klaerung(z, true)}>❓ {tt("klären")}</button>}
                            </td>
                          </tr>);
                      })}
                    </tbody></table>
                  </div>}

                <div className="uk-akt no-print">
                  {!beendet && <button className="btn-ghost sm" onClick={() => planErzeugen(v)}
                    title={tt("Fällige Monate als Zahlungsplan anlegen — bereits vorhandene bleiben unangetastet")}>
                    📅 {tt("Zahlungsplan bis heute")}</button>}
                  {!beendet && <button className="btn-ghost sm" onClick={() => beenden(v)}>⏹ {tt("Vertrag beenden")}</button>}
                </div>
              </div>);
          })}
          {!vertraege.length && <div className="hint" style={{ marginTop: 8 }}>{tt("Noch kein Vertrag hinterlegt.")}</div>}

          {/* ---- Neuer Vertrag ---- */}
          <div className="uk-karte no-print" style={{ marginTop: 14 }}>
            <div className="uk-kopf"><b className="uk-name">+ {tt("Neuer Vertrag")}</b></div>
            <div className="fgrid" style={{ marginTop: 8 }}>
              <label>{tt("Unterkunft")}
                <select className="inp" value={form.unterkunftId}
                  onChange={(e) => setForm({ ...form, unterkunftId: e.target.value })}>
                  <option value="">{tt("— wählen —")}</option>
                  {unterkuenfte.map((u) => <option key={u.id} value={u.id}>🏠 {u.name}</option>)}
                </select></label>
              <label>{tt("Vertragspartner")}
                <input className="inp" value={form.partner} onChange={(e) => setForm({ ...form, partner: e.target.value })} /></label>
              <label>{tt("von")}
                <input className="inp" type="date" value={form.von} onChange={(e) => setForm({ ...form, von: e.target.value })} /></label>
              <label>{tt("bis (leer = offen)")}
                <input className="inp" type="date" value={form.bis} onChange={(e) => setForm({ ...form, bis: e.target.value })} /></label>
              <label>{tt("Miete €/Monat")}
                <input className="inp" type="number" step="0.01" value={form.betrag} onChange={(e) => setForm({ ...form, betrag: e.target.value })} /></label>
              <label>{tt("Nebenkosten €")}
                <input className="inp" type="number" step="0.01" value={form.nebenkosten} onChange={(e) => setForm({ ...form, nebenkosten: e.target.value })} /></label>
              <label>{tt("Kaution €")}
                <input className="inp" type="number" step="0.01" value={form.kaution} onChange={(e) => setForm({ ...form, kaution: e.target.value })} /></label>
              <label>{tt("Zyklus")}
                <select className="inp" value={form.zyklus} onChange={(e) => setForm({ ...form, zyklus: e.target.value })}>
                  {VERTRAG_ZYKLEN.map((z) => <option key={z} value={z}>{tt(ZYKLUS_WORT[z] || z)}</option>)}
                </select></label>
              <label>{tt("Kündigungsfrist (Tage)")}
                <input className="inp" type="number" min="0" value={form.kuendigungsfristTage}
                  onChange={(e) => setForm({ ...form, kuendigungsfristTage: e.target.value })} /></label>
              <div className="fakt">
                <button className="btn-prim" style={{ width: "auto" }} onClick={anlegen}>{tt("Anlegen")}</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- §17 : les Regeln ---------- */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">⚙</span>
          <span className="sec-t">{tt("REGELN")}</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Die Schwellen des Moduls — einstellbar hier, nirgends im Code fest verdrahtet.")}</div>
          {!regelForm
            ? <div className="uk-fakten" style={{ marginTop: 6 }}>
                <span>📏 {tt("Bedarf ab Entfernung")}: <b>{regeln.bedarfAbStufe === "mittel" ? tt("mittel (schon Nachbarort)") : tt("fern (andere Region)")}</b></span>
                <span>📉 {tt("Warnung unterbelegt unter")}: <b>{Math.round((regeln.warnAuslastung || 0.5) * 100)} %</b></span>
                <span>⏰ {tt("Vertragswarnung Tage vorher")}: <b>{regeln.vertragWarnTage || 60}</b></span>
                <button className="btn-ghost sm no-print" onClick={() => setRegelForm({ ...regeln })}>✏ {tt("Regeln ändern")}</button>
              </div>
            : <div className="fgrid no-print" style={{ marginTop: 8 }}>
                <label>{tt("Bedarf ab Entfernung")}
                  <select className="inp" value={regelForm.bedarfAbStufe}
                    onChange={(e) => setRegelForm({ ...regelForm, bedarfAbStufe: e.target.value })}>
                    <option value="fern">{tt("fern (andere Region)")}</option>
                    <option value="mittel">{tt("mittel (schon Nachbarort)")}</option>
                  </select></label>
                <label>{tt("Warnung unterbelegt unter (0–1)")}
                  <input className="inp" type="number" step="0.05" min="0.05" max="1" value={regelForm.warnAuslastung}
                    onChange={(e) => setRegelForm({ ...regelForm, warnAuslastung: +e.target.value })} /></label>
                <label>{tt("Vertragswarnung Tage vorher")}
                  <input className="inp" type="number" min="1" value={regelForm.vertragWarnTage}
                    onChange={(e) => setRegelForm({ ...regelForm, vertragWarnTage: +e.target.value })} /></label>
                <div className="fakt">
                  <button className="btn-ghost sm" onClick={() => setRegelForm(null)}>{tt("Abbrechen")}</button>
                  <button className="btn-prim" style={{ width: "auto" }} onClick={regelnSpeichern}>{tt("Speichern")}</button>
                </div>
              </div>}
        </div>
      </section>
    </>
  );
}
