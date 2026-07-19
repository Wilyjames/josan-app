// ============================================================
//  MaterialVorschlaege — le RADAR propose, l'humain décide (accepter/refuser).
//  Destinataires : Einsatzplaner & Material-Manager (+ Admin/Teamleiter/Chef).
//  · rueckgabe_faellig : matériel dehors, Einsatz fini → accepter = marquer
//    rendu ; en plus, on peut OUVRIR UNE CONVERSATION avec le dernier détenteur.
//  · nachbestellen : sous le seuil → accepter = acté (tracé).
//  · ausgeben_geplant : le plan prévoit du matériel non sorti → accepter = Ausgabe.
//  Refuser mémorise le Vorschlag (ne réapparaît plus). Mobile-responsive.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
import ContactActions from "../../../components/ContactActions.jsx";
import { materialVorschlaege } from "../logic.js";

const TYP_META = {
  rueckgabe_faellig: { ic: "↩", farbe: "rot", label: "Rückgabe fällig" },
  nachbestellen: { ic: "🛒", farbe: "orange", label: "Nachbestellen" },
  ausgeben_geplant: { ic: "➡", farbe: "blau", label: "Ausgeben (geplant)" },
};

export default function MaterialVorschlaege({ mat, weeks = [], mitarbeiter = [], wer, toast, kompakt = false }) {
  const vorschlaege = useMemo(
    () => materialVorschlaege(mat.inventar, mat.bewegungen, weeks, { entscheidungen: mat.vorschlagEntscheidungen }),
    [mat.inventar, mat.bewegungen, weeks, mat.vorschlagEntscheidungen]);

  const [ablehnenId, setAblehnenId] = useState(null);
  const [motiv, setMotiv] = useState("");
  const [busy, setBusy] = useState(false);

  const maByName = (name) => (mitarbeiter || []).find((m) => clean(m.name).toLowerCase() === clean(name).toLowerCase()) || null;

  const entscheiden = async (v, status, notiz) => {
    setBusy(true);
    try {
      await mat.vorschlagEntscheiden({ vorschlag: v, status, wer, notiz, empfaenger: v.empfaenger });
      toast && toast(status === "akzeptiert" ? "✓ " + tt("Vorschlag übernommen") : tt("Vorschlag abgelehnt"));
      setAblehnenId(null); setMotiv("");
    } catch (e) { toast && toast(tt(e.message), "err"); }
    setBusy(false);
  };

  if (!vorschlaege.length) {
    return kompakt ? null : (
      <section className="sec"><div className="sec-h"><span className="sec-n">🤖</span>
        <span className="sec-t">{tt("VORSCHLÄGE DES RADARS")} (0)</span></div>
        <div className="sec-b"><div className="okrow">✓ <span>{tt("Keine offenen Vorschläge — alles im grünen Bereich.")}</span></div></div>
      </section>
    );
  }

  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">🤖</span>
        <span className="sec-t">{tt("VORSCHLÄGE DES RADARS")} ({vorschlaege.length})</span></div>
      <div className="sec-b">
        {!kompakt && <div className="hint">{tt("Das Material-Radar erkennt in Echtzeit, was zu tun ist, und schlägt es vor. Einsatzplaner & Material-Manager übernehmen oder lehnen ab — abgelehnte Vorschläge kommen nicht wieder.")}</div>}
        <div className="kf-liste" style={{ marginTop: 10 }}>
          {vorschlaege.map((v) => {
            const meta = TYP_META[v.typ] || { ic: "•", farbe: "grau", label: v.typ };
            const ma = v.empfaenger ? maByName(v.empfaenger) : null;
            return (
              <div key={v.key} className={"kf-item " + meta.farbe}>
                <div className="kf-item-h">
                  <b className="kf-item-t">{meta.ic} {v.titel}</b>
                  <span className="grow" />
                  <span className={"kf-chip " + (v.prioritaet === "hoch" ? "rot" : "grau")}>{tt(meta.label)}</span>
                </div>
                <div className="kf-item-g">{v.detail}</div>
                {v.empfaenger && (
                  <div className="kf-item-z">
                    <span>👤 {tt("Zuletzt bei")}: <b>{v.empfaenger}</b></span>
                  </div>
                )}
                <div className="kf-lt-akt no-print" style={{ flexWrap: "wrap", gap: 6 }}>
                  <button className="bst-ok" disabled={busy} onClick={() => entscheiden(v, "akzeptiert")}>
                    ✓ {v.aktion.typ === "rueckgabe" ? tt("Als zurück markieren")
                      : v.aktion.typ === "ausgabe" ? tt("Jetzt ausgeben")
                      : tt("Übernehmen")}{v.menge ? " · " + v.menge : ""}
                  </button>
                  {/* Conversation avec le dernier détenteur en cas de non-retour */}
                  {v.typ === "rueckgabe_faellig" && v.empfaenger && ma && (ma.tel || ma.email) && (
                    <ContactActions name={ma.name} tel={ma.tel} mail={ma.email} size="sm" showLabel={false}
                      waMsg={tt("Hallo") + " " + (ma.name || "").split(" ")[0] + ", bitte bring das Material „" + v.artikelName + "“ von der Baustelle „" + v.baustelle + "“ zurück ins Lager. Danke!"} />
                  )}
                  {v.typ === "rueckgabe_faellig" && v.empfaenger && !ma && (
                    <span className="fns">💬 {tt("Kontakt zu")} {v.empfaenger} {tt("nicht hinterlegt")}</span>
                  )}
                  {ablehnenId === v.key
                    ? <span style={{ display: "inline-flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                        <input className="inp" style={{ width: 160 }} placeholder={tt("Grund (optional)")} value={motiv} onChange={(e) => setMotiv(e.target.value)} />
                        <button className="bst-nein solid" disabled={busy} onClick={() => entscheiden(v, "abgelehnt", motiv)}>{tt("Ablehnen")}</button>
                        <button className="linkbtn" onClick={() => { setAblehnenId(null); setMotiv(""); }}>{tt("Abbrechen")}</button>
                      </span>
                    : <button className="bst-nein" disabled={busy} onClick={() => { setAblehnenId(v.key); setMotiv(""); }}>✕ {tt("Ablehnen")}</button>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
