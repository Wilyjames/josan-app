// ============================================================
//  KLÄRUNG-TAB — Bloc 13 : la liste des cas à clarifier du Lohnmanagers.
//  Circuit : Klärung erforderlich → Frage gesendet (à l'Einsatzleitung,
//  DEPUIS le cas) → Antwort erhalten → geklärt → für Lohn freigegeben.
//  Les candidats (Ausfall offen, nicht bestätigt) remontent d'eux-mêmes.
// ============================================================
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { monthKey, monthLabel, berlinZeit } from "../../../lib/dates.js";
import {
  lohnKlaerungRepository, LOHN_KLAERUNG_QK, LOHN_KLAERUNG_STATUS,
  offeneFaelle, klaerungsKandidaten,
} from "../klaerung.js";

// La clé Schicht d'un candidat = son futur libellé de cas : un cas déjà
// ouvert ne se repropose pas.
const schichtLabel = (k) => `${k.baustelle || "—"} · ${k.datum}`;

const STATUS_FARBE = {
  "Klärung erforderlich": "red",
  "Frage gesendet": "orange",
  "Antwort erhalten": "blue",
  "geklärt": "green",
  "für Lohn freigegeben": "green",
};

export default function KlaerungTab({ einsaetze, sd, toast, suche, drole }) {
  const [monat, setMonat] = useState(monthKey(new Date()));
  const [zeigeErledigte, setZeigeErledigte] = useState(false);
  // Formulaire « Fall anlegen »
  const [fName, setFName] = useState("");
  const [fSchicht, setFSchicht] = useState("");
  const [fGrund, setFGrund] = useState("");
  // Saisies par cas (question / décision)
  const [frageFuer, setFrageFuer] = useState(null);
  const [frageTxt, setFrageTxt] = useState("");
  const [entschFuer, setEntschFuer] = useState(null);
  const [entschTxt, setEntschTxt] = useState("");

  const akteur = drole === "master" ? tt("Master") : tt("Lohnbüro");
  const q = useQuery({ queryKey: LOHN_KLAERUNG_QK, queryFn: () => lohnKlaerungRepository.liste() });
  const faelle = useMemo(() => {
    const l = (q.data || []).filter((f) =>
      !suche || String(f.name || "").toLowerCase().includes(String(suche).toLowerCase()));
    return zeigeErledigte ? l : offeneFaelle(l);
  }, [q.data, suche, zeigeErledigte]);

  const monate = useMemo(() => {
    const s = new Set([monat]);
    for (const e of einsaetze) if (e.date) s.add(monthKey(e.date));
    return [...s].sort().reverse();
  }, [einsaetze, monat]);

  // Les cas que la paie ne peut pas trancher seule — un clic les ouvre.
  const kandidaten = useMemo(() => {
    const schon = new Set((q.data || []).map((f) => `${f.name}|${f.schicht}`));
    return klaerungsKandidaten(einsaetze, monat)
      .filter((k) => !schon.has(`${k.name}|${schichtLabel(k)}`))
      .slice(0, 20);
  }, [einsaetze, monat, q.data]);

  const anlegen = async ({ name, schicht, grund }) => {
    try {
      await lohnKlaerungRepository.anlegen({ name, monat, schicht, grund }, akteur);
      toast && toast(tt("Fall angelegt — Klärung erforderlich"));
      setFName(""); setFSchicht(""); setFGrund("");
    } catch (e) { toast && toast(tt(e.message || "Fehlgeschlagen"), "err"); }
  };

  const zaehler = LOHN_KLAERUNG_STATUS.map((s) => ({
    s, n: (q.data || []).filter((f) => f.status === s).length,
  }));

  return (
    <div className="kf-lt">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">⚖</span>
          <span className="sec-t">{tt("LOHN-KLÄRUNG — FÄLLE, DIE DIE PAIE NICHT ALLEIN ENTSCHEIDET")}</span></div>
        <div className="sec-b">
          <div className="hint no-print">{tt("Bloc 13: Der Fall trägt das Gespräch — Frage an die Einsatzleitung DIREKT aus dem Fall, Antwort kommt zurück, dann geklärt und für Lohn freigegeben.")}</div>
          <div className="kf-lt-akt no-print" style={{ marginTop: 8, flexWrap: "wrap", gap: 6 }}>
            <select className="inp" value={monat} onChange={(e) => setMonat(e.target.value)}>
              {monate.map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}
            </select>
            {zaehler.map(({ s, n }) => n > 0 &&
              <span key={s} className={"wchip " + (STATUS_FARBE[s] || "")}>{tt(s)} · {n}</span>)}
            <span className="grow" />
            <label className="chk fns"><input type="checkbox" checked={zeigeErledigte}
              onChange={(e) => setZeigeErledigte(e.target.checked)} /> {tt("auch freigegebene zeigen")}</label>
          </div>

          {/* ---------- Candidats automatiques du mois ---------- */}
          {kandidaten.length > 0 &&
            <div className="ln-panel no-print" style={{ marginTop: 10 }}>
              <div className="ln-panel-t">{tt("Kandidaten aus dem Plan")} ({kandidaten.length})</div>
              {kandidaten.map((k, i) => (
                <div key={i} className="rowbtns" style={{ marginTop: 4, alignItems: "center", gap: 8 }}>
                  <span className="fns"><b>{k.name}</b> · {k.datum}{k.baustelle ? ` · ${k.baustelle}` : ""} — {tt(k.grund)}</span>
                  <span className="grow" />
                  <button className="btn-mini" onClick={() =>
                    anlegen({ name: k.name, schicht: schichtLabel(k), grund: k.grund })}>
                    {tt("Fall anlegen")}</button>
                </div>))}
            </div>}

          {/* ---------- Fall von Hand anlegen (n°93 : grille étiquetée) ---------- */}
          <div className="uk-karte no-print" style={{ marginTop: 10 }}>
            <div className="uk-kopf"><b className="uk-name">⚖ {tt("Fall anlegen")}</b></div>
            <div className="fgrid" style={{ marginTop: 8 }}>
              <label>{tt("Mitarbeiter")}
                <select className="inp" value={fName} onChange={(e) => setFName(e.target.value)}>
                  <option value="">{tt("— Mitarbeiter wählen —")}</option>
                  {(sd.mitarbeiter || []).map((m) => <option key={m.id} value={m.name}>{m.name}</option>)}
                </select></label>
              <label>{tt("Schicht/Baustelle (optional)")}
                <input className="inp" value={fSchicht} onChange={(e) => setFSchicht(e.target.value)} /></label>
              <label className="f2">{tt("Grund — warum ist der Fall unklar?")}
                <input className="inp" value={fGrund} onChange={(e) => setFGrund(e.target.value)} /></label>
              <div className="fakt">
                <button className="btn-mini" onClick={() => anlegen({ name: fName, schicht: fSchicht, grund: fGrund })}>
                  ⚖ {tt("Fall anlegen")}</button>
              </div>
            </div>
          </div>

          {/* ---------- La liste des cas ---------- */}
          {!faelle.length && <div className="hint" style={{ marginTop: 10 }}>{tt("Keine offenen Fälle — nichts zu klären.")}</div>}
          {faelle.map((f) => (
            <div key={f.id} className="uk-karte">
              <div className="uk-kopf">
                <b className="uk-name">{f.name}</b>
                <span className={"wchip " + (STATUS_FARBE[f.status] || "")}>{tt(f.status)}</span>
                <span className="grow" />
                <span className="klr-zeit">{berlinZeit(f.createdAt)} · {f.von}</span>
              </div>
              <div className="uk-fakten">
                {f.monat && <span>📆 {monthLabel(f.monat)}</span>}
                {f.schicht && <span>🚧 {f.schicht}</span>}
                <span>⚖ {f.grund}</span>
              </div>
              {/* Le dialogue vit AU cas — question, réponse, décision (Bloc 13). */}
              {f.frage && <div className="klr-dialog frage">❓ {f.frage}</div>}
              {f.antwort && <div className="klr-dialog antwort">💬 {f.antwort} <i>— {f.antwortVon}, {berlinZeit(f.antwortTs)}</i></div>}
              {f.entscheidung && <div className="klr-dialog fertig">✔ {f.entscheidung} <i>— {f.geklaertVon}, {berlinZeit(f.geklaertTs)}</i></div>}

              {/* Actions selon le statut du circuit */}
              {f.status !== "für Lohn freigegeben" &&
                <div className="rowbtns no-print" style={{ marginTop: 6, flexWrap: "wrap", gap: 6 }}>
                  {f.status === "Frage gesendet" &&
                    <span className="hint">{tt("Wartet auf Antwort der Einsatzleitung (Durchführung).")}</span>}
                  {(f.status === "Klärung erforderlich" || f.status === "Antwort erhalten") && (
                    frageFuer === f.id
                      ? <>
                          <textarea className="inp" rows={2} style={{ flex: 1, minWidth: 220 }} value={frageTxt}
                            placeholder={tt("Frage an die Einsatzleitung — direkt aus dem Fall")}
                            onChange={(e) => setFrageTxt(e.target.value)} />
                          <button className="btn-mini" onClick={async () => {
                            try { await lohnKlaerungRepository.fragen(f.id, frageTxt, akteur);
                              setFrageFuer(null); setFrageTxt("");
                              toast && toast(tt("Frage gesendet — die Einsatzleitung ist benachrichtigt."));
                            } catch (e) { toast && toast(tt(e.message), "err"); }
                          }}>📨 {tt("Senden")}</button>
                          <button className="linkbtn" onClick={() => setFrageFuer(null)}>{tt("Abbrechen")}</button>
                        </>
                      : <button className="btn-mini" onClick={() => { setFrageFuer(f.id); setFrageTxt(""); }}>
                          📨 {tt("Frage an Einsatzleitung")}</button>)}
                  {(f.status === "Klärung erforderlich" || f.status === "Antwort erhalten") && frageFuer !== f.id && (
                    entschFuer === f.id
                      ? <>
                          <textarea className="inp" rows={2} style={{ flex: 1, minWidth: 220 }} value={entschTxt}
                            placeholder={tt("Entscheidung — sie bleibt am Fall dokumentiert")}
                            onChange={(e) => setEntschTxt(e.target.value)} />
                          <button className="btn-mini" onClick={async () => {
                            try { await lohnKlaerungRepository.geklaert(f.id, entschTxt, akteur);
                              setEntschFuer(null); setEntschTxt("");
                              toast && toast(tt("geklärt ✓"));
                            } catch (e) { toast && toast(tt(e.message), "err"); }
                          }}>✔ {tt("geklärt")}</button>
                          <button className="linkbtn" onClick={() => setEntschFuer(null)}>{tt("Abbrechen")}</button>
                        </>
                      : <button className="btn-mini" onClick={() => { setEntschFuer(f.id); setEntschTxt(""); }}>
                          ✔ {tt("geklärt …")}</button>)}
                  {f.status === "geklärt" &&
                    <button className="btn-mini" onClick={async () => {
                      try { await lohnKlaerungRepository.freigeben(f.id, akteur);
                        toast && toast(tt("für Lohn freigegeben ✓"));
                      } catch (e) { toast && toast(tt(e.message), "err"); }
                    }}>💶 {tt("für Lohn freigeben")}</button>}
                </div>}
            </div>))}
        </div>
      </section>
    </div>
  );
}
