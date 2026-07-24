// ============================================================
//  DurchfuehrungBoard — l'Einsatzplaner constate, APRÈS coup, si chaque
//  Mitarbeiter a fait sa Schicht (Wortlaut 24.07 : « le einsatzplaner doit
//  pouvoir dire signifier a la fin si le mitarbeiter a fait le schicht ou
//  pas »).
//
//  Parti pris d'usage : le cas NORMAL est « tout le monde était là ». Un
//  bouton confirme donc toute la liste d'un coup, et seules les EXCEPTIONS se
//  saisissent à la main — sinon personne ne remplirait l'écran.
//
//  Un « nicht durchgeführt » touche le salaire : le motif est donc obligatoire
//  et le Mitarbeiter est prévenu (repository).
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { C } from "../../../styles.js";
import { DAYS_S, dateLabel } from "../../../lib/dates.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { maByName } from "../../../lib/lohn.js";
import { herkunftText } from "../../../lib/herkunft.js";
import StabilesFeld from "../../../components/StabilesFeld.jsx";
import { useDurchfuehrung } from "../hooks.js";
import { durchMeta, AUSFALL_GRUENDE, grundLabel } from "../logic.js";

function Kpi({ l, v, c }) {
  return (<div className="kpi"><div className="ka" style={{ background: c || C.ink }} />
    <div className="kpi-row"><div className="kv" style={{ color: c || C.ink }}>{v}</div></div>
    <div className="kl">{tt(l)}</div></div>);
}

export default function DurchfuehrungBoard({ week, data, drole = "", toast }) {
  const df = useDurchfuehrung(week);
  const [ausfallFuer, setAusfallFuer] = useState(null); // schichtKey+name en cours de saisie
  const [grundId, setGrundId] = useState("nicht_erschienen");
  const [notiz, setNotiz] = useState("");
  const [filter, setFilter] = useState("offen"); // offen | alle

  const akteur = DROLE_LABEL[drole] || tt("Einsatzplanung");
  const darf = ["master", "chefin", "einsatzleiter", "teamleiter"].includes(drole);
  const sd = data && data.stammdaten;
  const maIdVon = (name) => { const m = maByName(sd, name); return (m && m.id) || null; };

  if (!week) return <div className="empty">{tt("Keine Woche geladen.")}</div>;

  const sichtbar = df.liste.filter((z) => filter === "alle" || z.status === "offen");
  const zeilenId = (z) => `${z.name}|${z.schichtKey}`;

  const setze = async (z, status, extra = {}) => {
    try {
      await df.setzen({
        tag: week.tag, name: z.name, maId: maIdVon(z.name), schichtKey: z.schichtKey,
        status, akteur, baustelle: z.baustelle,
        datumLabel: z.datum ? dateLabel(z.datum) : "",
        ...extra,
      });
      toast && toast("✓ " + tt(durchMeta(status).label));
    } catch (e) { toast && toast(tt(e.message || "Fehlgeschlagen"), "err"); }
  };

  const ausfallSpeichern = async (z) => {
    if (!grundId) return toast && toast(tt("Bitte einen Grund wählen"), "warn");
    await setze(z, "nicht_durchgefuehrt", { grundId, notiz });
    setAusfallFuer(null); setNotiz(""); setGrundId("nicht_erschienen");
  };

  const alleBestaetigen = async () => {
    const offene = df.liste.filter((z) => z.status === "offen");
    if (!offene.length) return;
    if (typeof window !== "undefined" &&
      !window.confirm(tt("Alle noch offenen Schichten als durchgeführt bestätigen?") + ` (${offene.length})`)) return;
    try {
      await df.alleDurchgefuehrt({ tag: week.tag, eintraege: offene, akteur });
      toast && toast("✓ " + tt("Alle als durchgeführt erfasst") + ` (${offene.length})`);
    } catch (e) { toast && toast(tt(e.message || "Fehlgeschlagen"), "err"); }
  };

  return (
    <div className="kf-lt">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">✓</span>
          <span className="sec-t">{tt("DURCHFÜHRUNG DER SCHICHTEN")}</span>
          <span className="sec-act">
            <button className={"btn-ghost sm" + (filter === "offen" ? " on" : "")} onClick={() => setFilter("offen")}>
              {tt("Nur offene")}</button>
            <button className={"btn-ghost sm" + (filter === "alle" ? " on" : "")} onClick={() => setFilter("alle")}>
              {tt("Alle")}</button>
          </span></div>
        <div className="sec-sub">{tt("Nach der Schicht: hat der Mitarbeiter sie tatsächlich geleistet? Das ist NICHT die Bestätigung (Zusage vorher), sondern die Feststellung danach. Eine nicht durchgeführte Schicht wird nicht vergütet.")}</div>
        <div className="sec-b">
          <div className="kpis">
            <Kpi l="Beendet" v={df.bilanz.faellig} />
            <Kpi l="Noch offen" v={df.bilanz.offen} c={df.bilanz.offen ? C.amber : C.green} />
            <Kpi l="Durchgeführt" v={df.bilanz.durchgefuehrt} c={C.green} />
            <Kpi l="Nicht durchgeführt" v={df.bilanz.nichtDurchgefuehrt} c={df.bilanz.nichtDurchgefuehrt ? C.red : C.ink} />
          </div>
          {darf && df.bilanz.offen > 0 &&
            <div className="kf-lt-akt no-print" style={{ marginTop: 8 }}>
              <button className="bst-ok" disabled={df.busy} onClick={alleBestaetigen}>
                ✓ {tt("Alle offenen als durchgeführt bestätigen")} ({df.bilanz.offen})
              </button>
              <span className="fns">{tt("Nur die Ausnahmen danach einzeln erfassen.")}</span>
            </div>}
        </div>
      </section>

      <section className="sec">
        <div className="sec-h"><span className="sec-n">📋</span>
          <span className="sec-t">{tt("BEENDETE SCHICHTEN")} ({sichtbar.length})</span></div>
        <div className="sec-b">
          {df.laedt && <div className="hint">{tt("Lädt …")}</div>}
          {!df.laedt && !sichtbar.length &&
            <div className="empty">{filter === "offen"
              ? tt("Nichts offen — alle beendeten Schichten sind erfasst.")
              : tt("Noch keine Schicht dieser Woche ist beendet.")}</div>}

          {sichtbar.map((z) => {
            const m = durchMeta(z.status);
            const offenAusfall = ausfallFuer === zeilenId(z);
            return (
              <div key={zeilenId(z)} className={"kf-item " + (z.status === "durchgefuehrt" ? "gruen"
                : z.status === "nicht_durchgefuehrt" ? "rot" : "")}>
                <div className="kf-item-h">
                  <b className="kf-item-t">👤 {z.name}</b>
                  <span className="kf-item-g" style={{ margin: 0 }}>
                    {tt(DAYS_S[z.tag])} {z.datum ? dateLabel(z.datum) : ""} · {z.uhrzeit || "—"} · 🛠 {z.baustelle}
                  </span>
                  <span className={"kf-chip " + m.chip}>{m.ic} {tt(m.label)}</span>
                </div>

                {z.status === "nicht_durchgefuehrt" &&
                  <div className="kf-item-z">
                    <span>⛔ {tt(grundLabel(z.grundId)) || tt("Nicht durchgeführt")}
                      {z.notiz ? ` · 📝 „${z.notiz}“` : ""}</span>
                    {herkunftText(z) && <span className="fns">· {herkunftText(z)}</span>}
                  </div>}
                {z.status === "durchgefuehrt" && herkunftText(z) &&
                  <div className="kf-item-z"><span className="fns">{tt("Erfasst von")} {herkunftText(z)}</span></div>}

                {darf &&
                  <div className="kf-lt-akt no-print">
                    {z.status !== "durchgefuehrt" &&
                      <button className="bst-ok" disabled={df.busy} onClick={() => setze(z, "durchgefuehrt")}>
                        ✓ {tt("Durchgeführt")}
                      </button>}
                    {z.status !== "nicht_durchgefuehrt" &&
                      <button className="btn-ghost sm" disabled={df.busy}
                        onClick={() => { setAusfallFuer(offenAusfall ? null : zeilenId(z)); setNotiz(""); }}>
                        ✗ {tt("Nicht durchgeführt")}
                      </button>}
                    {z.status !== "offen" &&
                      <button className="linkbtn" disabled={df.busy} onClick={() => setze(z, "offen")}>
                        ↩ {tt("Feststellung zurücknehmen")}
                      </button>}
                  </div>}

                {offenAusfall &&
                  <div className="kf-lt-form no-print">
                    <label className="kf-k">{tt("Grund (Pflicht — die Schicht wird nicht vergütet)")}</label>
                    <select className="inp" value={grundId} onChange={(e) => setGrundId(e.target.value)}>
                      {AUSFALL_GRUENDE.map((g) => <option key={g.id} value={g.id}>{tt(g.label)}</option>)}
                    </select>
                    <StabilesFeld mehrzeilig className="inp" rows={2} value={notiz}
                      placeholder={tt("Ergänzung (optional) — z. B. „telefonisch um 06:40 abgemeldet“")}
                      onChange={(e) => setNotiz(e.target.value)} />
                    <div className="kf-lt-akt">
                      <button className="bst-ok" disabled={df.busy} onClick={() => ausfallSpeichern(z)}>
                        ✓ {tt("Speichern & Mitarbeiter informieren")}
                      </button>
                      <button className="linkbtn" onClick={() => setAusfallFuer(null)}>{tt("Abbrechen")}</button>
                    </div>
                  </div>}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
