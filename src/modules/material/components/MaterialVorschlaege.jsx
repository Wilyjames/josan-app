// ============================================================
//  MaterialVorschlaege — le RADAR propose, l'humain décide (accepter/refuser).
//  Destinataires : Einsatzplaner & Material-Manager (+ Admin/Teamleiter/Chef).
//  · rueckgabe_faellig : matériel dehors et ÜBERFÄLLIG au sens du Wortlaut 160
//    — Einsatz fini selon le plan OU dernier Stand plus vieux que 7 jours
//    (n°308 / Wortlaut 163 ②) ; le `detail` du Vorschlag DIT lequel des deux.
//    Accepter = marquer rendu ; en plus, on peut OUVRIR UNE CONVERSATION avec
//    le dernier détenteur — c'est là que la Disposition décide, ou non,
//    d'écrire à l'homme pour le cas des 7 jours (Wortlaut 163 ③).
//  · nachbestellen : sous le seuil → accepter = acté (tracé).
//  · ausgeben_geplant : le plan prévoit du matériel non sorti → accepter = Ausgabe.
//  Refuser mémorise le Vorschlag (ne réapparaît plus). Mobile-responsive.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { clean } from "../../../lib/format.js";
import ContactActions from "../../../components/ContactActions.jsx";
import { materialVorschlaege } from "../logic.js";

const TYP_META = {
  rueckgabe_faellig: { ic: "↩", farbe: "rot", label: "Rückgabe fällig" },
  nachbestellen: { ic: "🛒", farbe: "orange", label: "Nachbestellen" },
  ausgeben_geplant: { ic: "➡", farbe: "blau", label: "Geplante Materialausgabe" },
};

export default function MaterialVorschlaege({ mat, weeks = [], mitarbeiter = [], wer, toast, kompakt = false, onAktion }) {
  const vorschlaege = useMemo(
    () => materialVorschlaege(mat.inventar, mat.bewegungen, weeks, { entscheidungen: mat.vorschlagEntscheidungen, rueckgaben: mat.rueckgaben }),
    [mat.inventar, mat.bewegungen, weeks, mat.vorschlagEntscheidungen, mat.rueckgaben]);

  const [ablehnenId, setAblehnenId] = useState(null);
  const [motiv, setMotiv] = useState("");
  const [busy, setBusy] = useState(false);

  const maByName = (name) => (mitarbeiter || []).find((m) => clean(m.name).toLowerCase() === clean(name).toLowerCase()) || null;

  const entscheiden = async (v, status, notiz) => {
    if (status === "akzeptiert" && onAktion && (v.aktion.typ === "ausgabe" || v.aktion.typ === "rueckgabe")) {
      onAktion(v); return;
    }
    if (status === "akzeptiert") {
      if (!await frage({
        titel: v.titel, gefahr: false, text: v.detail,
        details: `${tt("Baustelle")}: ${v.baustelle || "—"}\n${tt("Menge")}: ${v.menge || "—"}\n\n`
          + tt("Erst nach Ihrer Bestätigung werden Bestand, QR-Verfolgung und Einsatzplanung aktualisiert."),
        okLabel: tt("Übernehmen"),
      })) return;
    }
    // 04.09.2026, DÉCISION DE LA SESSION (sur la règle 1 de Wilfrid) : une
    // décision non destructrice mais IMPORTANTE, prise d'un seul clic avec son
    // motif, reçoit aussi la question « es-tu sûr ? ». Sans le mot
    // « irréversible » : le radar reproposera. L'objet et le motif tapé sont
    // nommés dans la boîte — c'est ce que le refus emporte.
    if (status === "abgelehnt") {
      if (!await frage({
        titel: tt("Vorschlag wirklich ablehnen?"),
        text: v.detail || v.titel,
        details: `${tt("Baustelle")}: ${v.baustelle || "—"}\n${tt("Grund")}: ${clean(notiz) || "—"}\n\n`
          + tt("Der Vorschlag verschwindet aus der Liste; der Radar kann ihn später erneut vorschlagen."),
        gefahr: true, okLabel: tt("Ja, Vorschlag ablehnen"),
      })) return;
    }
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
            const traegerMitMa = (v.traeger || []).map((t) => ({ ...t, ma: maByName(t.name) }));
            return (
              <div key={v.key} className={"kf-item mat-vorschlag-card " + meta.farbe}>
                <div className="kf-item-h">
                  <b className="kf-item-t">{meta.ic} {v.titel}</b>
                  <span className="grow" />
                  <span className={"kf-chip " + (v.prioritaet === "hoch" ? "rot" : "grau")}>{tt(meta.label)}</span>
                </div>
                <div className="kf-item-g">{v.detail}</div>
                {/* n°294 : les porteurs, chacun avec SA part — pas le dernier
                    servi avec la quantité de toute la position. */}
                {(v.traeger || []).length > 0 && (
                  <div className="kf-item-z" style={{ flexWrap: "wrap" }}>
                    {v.traeger.map((t) => (
                      <span key={t.name}>👤 {tt("Noch bei")}: <b>{t.name}</b> · {t.menge}</span>
                    ))}
                  </div>
                )}
                <div className="kf-lt-akt mat-vorschlag-actions no-print">
                  <button className="bst-ok" disabled={busy} onClick={() => entscheiden(v, "akzeptiert")}>
                    ✓ {v.aktion.typ === "rueckgabe" ? tt("Rückgabe-Prozess öffnen")
                      : v.aktion.typ === "ausgabe" ? tt("Ausgabe-Prozess öffnen")
                      : tt("Übernehmen")}{v.menge ? " · " + v.menge : ""}
                  </button>
                  {/* Conversation avec CHAQUE porteur en cas de non-retour
                      (n°294) : un porteur sans coordonnées ne masque plus
                      celui qu'on peut atteindre. */}
                  {v.typ === "rueckgabe_faellig" && traegerMitMa.map((t) => (t.ma && (t.ma.tel || t.ma.email)
                    ? <ContactActions key={t.name} name={t.ma.name} tel={t.ma.tel} mail={t.ma.email} size="sm" showLabel={false}
                      waMsg={tt("Hallo") + " " + (t.ma.name || "").split(" ")[0] + ", bitte bring das Material „" + v.artikelName + "“ von der Baustelle „" + v.baustelle + "“ zurück ins Lager. Danke!"} />
                    : <span key={t.name} className="fns">💬 {tt("Kontakt zu")} {t.name} {tt("nicht hinterlegt")}</span>))}
                  {ablehnenId === v.key
                    ? <span className="mat-vorschlag-reject">
                        {/* 04.09.2026, audit des champs (l.110) : le motif d'un
                            refus mérite son étiquette ; `.mat-vorschlag-reject`
                            gère déjà la largeur. */}
                        <label className="lbl">{tt("Warum? Was korrigierst du? (Pflicht)")}
                          <input className="inp" placeholder={tt("Warum? Was korrigierst du? (Pflicht)")} value={motiv} onChange={(e) => setMotiv(e.target.value)} /></label>
                        <button className="bst-nein solid" disabled={busy || !clean(motiv)} onClick={() => entscheiden(v, "abgelehnt", motiv)}>{tt("Ablehnen & korrigieren")}</button>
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
