// ============================================================
//  TAGESBERICHT · D3 — « MEINE VERTRETUNG » (concept v7 §4 D ; T3 §3 ; maquette t9/2-vertretung.html).
//  Monté par « Mein Tagesbericht », onglet Tag, SEULEMENT sous la clé tagesbericht:vertretung (et le module).
//  Pour le jour affiché :
//    · « Funktion zu vertreten: <Funktion> » — bloc couleur --st-info, la période, les tâches de la fonction,
//      l'Übergabe reçue (note, points ouverts), le bouton « Kann nicht vertreten » (aujourd'hui ou plus tard) ;
//    · « Kann nicht vertreten » déjà dit : « Doch vertreten » le reprend ;
//    · « Vertretung (nicht dran) » — un bloc REPLIÉ (details) pour un rang non appelé : on peut écrire quand même.
//  Puis « Demnächst » (les jours à venir où la personne porte une fonction), « Meine Abwesenheiten » (qui porte
//  mes fonctions ; au retour : la Rückgabe-Notiz SEULE, jamais le rapport du remplaçant) et « Ich bin abwesend »
//  (von, bis ou Ende offen — AUCUN champ de motif).
//  NON-FUITE (banc d3-vertretung, ⑤) : rien ici ne nomme un statut (aucun libellé de STATUS), un motif, une
//  source de fenêtre ou une date de pose ; la donnée arrive déjà projetée (vertretungQuelle.meineProjizieren).
//  Texte brut partout (jamais d'HTML). Cibles 44 px (tb-knopf, summary). Classes tb-vertr-* (§18 de la feuille).
// ============================================================
/* eslint-disable react-refresh/only-export-components -- la période, le texte de période et les libellés sont exportés pour les bancs d3-vertretung */
import { useId, useState } from "react";
import { tt } from "../../../i18n.js";
import { berlinTagPlus } from "../../../lib/dates.js";
import { tagKurz } from "../erinnerung.js";
import { useMeineVertretung, useVertretungSchreiben } from "../vertretungHooks.js";

/** La période lue : du jour affiché (ou d'aujourd'hui, le plus tôt) à 28 jours après le plus tard des deux. */
export function meineZeitraum(datum, heute) {
  const a = datum && datum < heute ? datum : heute;
  const b = datum && datum > heute ? datum : heute;
  return { von: a, bis: berlinTagPlus(b, 28) };
}

/** « Mi 25.11. – Do 26.11. », « Mi 25.11. », « ab Mi 25.11., Ende offen ». */
export function zeitraumText(von, bis) {
  if (!von) return "";
  if (!bis) return `${tt("ab")} ${tagKurz(von)}, ${tt("Ende offen")}`;
  return von === bis ? tagKurz(von) : `${tagKurz(von)} – ${tagKurz(bis)}`;
}

export const TEXTE = Object.freeze({
  titel: "Meine Vertretung",
  zuVertreten: "Funktion zu vertreten",
  nichtDran: "Vertretung (nicht dran)",
  nichtDranText: "Du bist an diesem Tag nicht an der Reihe. Schreiben kannst du trotzdem.",
  kannNicht: "Kann nicht vertreten",
  kannNichtGemeldet: "Du hast gemeldet: Kann nicht vertreten. Die nächste Vertretung ist dran.",
  dochVertreten: "Doch vertreten",
  demnaechst: "Demnächst",
  abwesenheiten: "Meine Abwesenheiten",
  abwesend: "Ich bin abwesend",
  ohneGrund: "Ohne Grund: niemand sieht, warum. Das ist kein Antrag und zieht keine Tage ab.",
  niemand: "noch niemand (im Vertretungsplan gemeldet)",
  uebergabeVon: "Übergabe von",
  rueckgabeVon: "Rückgabe von",
});

const rangText = (r) => (Number.isInteger(r) ? `${r}.` : "");

/** La vue pure (bancs : appelée directement). */
export function MeineVertretungAnsicht({ daten, laedt = false, fehler = null, datum, heute, themen = [], formular = null,
  onFormular = () => {}, onAbwesend = () => {}, onKannNicht = () => {}, laeuft = false, meldung = null, basisId = "vertr" }) {
  if (fehler && fehler.nichtAngeschlossen) return null;
  const titelId = `${basisId}-titel`;
  if (fehler) return <section className="tb-vertr" aria-labelledby={titelId}><h3 className="tb-vertr-titel" id={titelId}>{tt(TEXTE.titel)}</h3><p className="tb-fehler" role="alert">{fehler.fehler}</p></section>;
  if (laedt || !daten) return <section className="tb-vertr" aria-labelledby={titelId}><h3 className="tb-vertr-titel" id={titelId}>{tt(TEXTE.titel)}</h3><p className="tb-hinweis" role="status">{tt("Vertretung wird geladen …")}</p></section>;

  const tag = (daten.tage || []).find((t) => t.datum === datum) || { funktionen: [] };
  const themenVon = (fid) => (Array.isArray(themen) ? themen : []).filter((t) => t && t.funktion_id === fid
    && (!t.gueltig_ab || t.gueltig_ab <= datum) && (!t.gueltig_bis || t.gueltig_bis >= datum));
  const uebergabeFuer = (fid) => (daten.uebergaben || []).find((u) => u.funktion_id === fid && (!u.ab || u.ab <= datum) && (!u.bis || u.bis >= datum));
  // la suite de jours « zu vertreten » d'une fonction autour du jour affiché
  const lauf = (fid) => {
    const tage = (daten.tage || []).filter((t) => t.funktionen.some((f) => f.funktion_id === fid && f.rolle === "zu_vertreten")).map((t) => t.datum);
    const i = tage.indexOf(datum);
    if (i < 0) return "";
    let a = i, b = i;
    while (a > 0 && tage[a - 1] >= berlinTagPlus(tage[a], -3)) a -= 1;
    while (b < tage.length - 1 && tage[b + 1] <= berlinTagPlus(tage[b], 3)) b += 1;
    return zeitraumText(tage[a], tage[b]);
  };
  const kommend = (daten.tage || []).filter((t) => t.datum > datum)
    .flatMap((t) => t.funktionen.filter((f) => f.rolle === "zu_vertreten").map((f) => ({ datum: t.datum, ...f })));
  const darfMelden = datum >= heute;

  return (
    <section className="tb-vertr" aria-labelledby={titelId} data-anker="tagesbericht.vertretung">
      <h3 className="tb-vertr-titel" id={titelId}>{tt(TEXTE.titel)}</h3>

      {tag.funktionen.filter((f) => f.rolle === "zu_vertreten").map((f) => {
        const u = uebergabeFuer(f.funktion_id);
        const th = themenVon(f.funktion_id);
        return (
          <div key={"z:" + f.funktion_id} className="tb-vertr-block" role="note" data-rolle="zu_vertreten">
            <p className="tb-vertr-block-titel">{tt(TEXTE.zuVertreten)}: {f.name}</p>
            <p className="tb-vertr-text">{lauf(f.funktion_id)}{rangText(f.rang) ? ` · ${tt("Rang")} ${rangText(f.rang)}` : ""}</p>
            {th.length ? <ul className="tb-vertr-themen" aria-label={tt("Themen der Funktion")}>{th.map((t) => <li key={t.id}>{t.titel}</li>)}</ul> : null}
            {u ? (
              <div className="tb-vertr-uebergabe">
                <p className="tb-vertr-von">{tt(TEXTE.uebergabeVon)} {u.von_name || "—"}</p>
                {u.notiz ? <p className="tb-vertr-notiz">{u.notiz}</p> : null}
                {u.offene_punkte.length ? <ul className="tb-vertr-themen" aria-label={tt("Offene Punkte")}>{u.offene_punkte.map((p, i) => <li key={i}>{p.text}</li>)}</ul> : null}
              </div>
            ) : null}
            {darfMelden ? (
              <div className="tb-werkzeug">
                <button type="button" className="tb-knopf" disabled={laeuft} data-aktion="kann-nicht"
                  onClick={() => onKannNicht({ funktion_id: f.funktion_id, datum })}>{tt(TEXTE.kannNicht)}</button>
              </div>
            ) : null}
          </div>
        );
      })}

      {tag.funktionen.filter((f) => f.rolle === "abgemeldet").map((f) => (
        <div key={"a:" + f.funktion_id} className="tb-vertr-block" role="note" data-rolle="abgemeldet">
          <p className="tb-vertr-block-titel">{f.name}</p>
          <p className="tb-vertr-text">{tt(TEXTE.kannNichtGemeldet)}</p>
          {darfMelden ? (
            <div className="tb-werkzeug">
              <button type="button" className="tb-knopf" disabled={laeuft} data-aktion="doch"
                onClick={() => onKannNicht({ funktion_id: f.funktion_id, datum, zurueck: true })}>{tt(TEXTE.dochVertreten)}</button>
            </div>
          ) : null}
        </div>
      ))}

      {tag.funktionen.filter((f) => f.rolle === "nicht_dran").map((f) => (
        <details key={"n:" + f.funktion_id} className="tb-vertr-nichtdran" data-rolle="nicht_dran">
          <summary className="tb-vertr-summary">{tt(TEXTE.nichtDran)}: {f.name}</summary>
          <p className="tb-hinweis">{rangText(f.rang) ? `${tt("Rang")} ${rangText(f.rang)} · ` : ""}{tt(TEXTE.nichtDranText)}</p>
        </details>
      ))}

      {meldung ? <p className={meldung.fehler ? "tb-fehler" : "tb-hinweis"} role={meldung.fehler ? "alert" : "status"}>{meldung.fehler || meldung.text}</p> : null}

      {kommend.length ? (
        <div className="tb-vertr-teil">
          <p className="tb-vertr-untertitel">{tt(TEXTE.demnaechst)}</p>
          <ul className="tb-vertr-liste">
            {kommend.slice(0, 10).map((k) => <li key={k.datum + k.funktion_id}>{tagKurz(k.datum)} · {k.name}</li>)}
          </ul>
        </div>
      ) : null}

      <div className="tb-vertr-teil">
        <p className="tb-vertr-untertitel">{tt(TEXTE.abwesenheiten)}</p>
        {(daten.fenster || []).length ? (
          <ul className="tb-vertr-liste">
            {daten.fenster.map((f) => {
              const rueck = (daten.rueckgaben || []).filter((r) => r.fenster_id === f.id);
              return (
                <li key={f.id} className="tb-vertr-fenster">
                  <span>{zeitraumText(f.von, f.bis)}</span>
                  {f.vertretung.map((v) => (
                    <span key={v.funktion_id} className={v.ungedeckt ? "tb-vertr-luecke" : "tb-vertr-text"}>
                      {v.name} → {v.ungedeckt ? tt(TEXTE.niemand) : `${v.traeger_name || "—"}${rangText(v.rang) ? ` (${rangText(v.rang)})` : ""}`}
                    </span>
                  ))}
                  {rueck.map((r) => (
                    <span key={r.id} className="tb-vertr-uebergabe">
                      <span className="tb-vertr-von">{tt(TEXTE.rueckgabeVon)} {r.von_name || "—"} · {r.name}</span>
                      <span className="tb-vertr-notiz">{r.notiz}</span>
                    </span>
                  ))}
                </li>
              );
            })}
          </ul>
        ) : <p className="tb-hinweis">{tt("Keine Abwesenheit eingetragen.")}</p>}
      </div>

      {formular ? (
        <form className="tb-vertr-form" aria-label={tt(TEXTE.abwesend)} onSubmit={(e) => { if (e && e.preventDefault) e.preventDefault(); onAbwesend(formular); }}>
          <p className="tb-hinweis">{tt(TEXTE.ohneGrund)}</p>
          <label className="tb-feld" htmlFor={`${basisId}-von`}>
            <span className="tb-feld-label">{tt("Von")}</span>
            <input id={`${basisId}-von`} className="tb-feld-text" type="date" name="von" min={heute} value={formular.von || ""}
              onChange={(e) => onFormular({ ...formular, von: e.target.value })} />
          </label>
          {formular.endeOffen ? null : (
            <label className="tb-feld" htmlFor={`${basisId}-bis`}>
              <span className="tb-feld-label">{tt("Bis")}</span>
              <input id={`${basisId}-bis`} className="tb-feld-text" type="date" name="bis" min={formular.von || heute} value={formular.bis || ""}
                onChange={(e) => onFormular({ ...formular, bis: e.target.value })} />
            </label>
          )}
          <label className="tb-vertr-check">
            <input type="checkbox" name="ende_offen" checked={!!formular.endeOffen} onChange={(e) => onFormular({ ...formular, endeOffen: !!e.target.checked })} />
            <span>{tt("Ende offen")}</span>
          </label>
          <div className="tb-werkzeug">
            <button type="submit" className="tb-knopf tb-knopf-prim" disabled={laeuft || !formular.von}
              title={!formular.von ? tt("Bitte zuerst „von“ wählen.") : ""}>{tt("Eintragen")}</button>
            <button type="button" className="tb-knopf" onClick={() => onFormular(null)}>{tt("Abbrechen")}</button>
          </div>
        </form>
      ) : (
        <div className="tb-werkzeug">
          <button type="button" className="tb-knopf" data-aktion="abwesend"
            onClick={() => onFormular({ von: heute, bis: heute, endeOffen: false })}>{tt(TEXTE.abwesend)}</button>
        </div>
      )}
    </section>
  );
}

/** Le conteneur : lit par l'adaptateur (vertretungQuelle), écrit par ses gestes. */
export default function MeineVertretung({ datum, heute, themen = [] }) {
  const basisId = useId();
  const { von, bis } = meineZeitraum(datum, heute);
  const { daten, laedt, fehler } = useMeineVertretung(von, bis);
  const { fensterSchreiben, kannNicht, laeuft } = useVertretungSchreiben();
  const [formular, setFormular] = useState(null);
  const [meldung, setMeldung] = useState(null);

  const onAbwesend = async (f) => {
    const r = await fensterSchreiben({ fenster: { von: f.von, bis: f.endeOffen ? null : (f.bis || f.von) }, version: null });
    if (r && r.fehler) { setMeldung({ fehler: r.fehler }); return; }
    setFormular(null);
    setMeldung({ text: tt("Abwesenheit eingetragen.") });
  };
  const onKannNicht = async (args) => {
    const r = await kannNicht(args);
    setMeldung(r && r.fehler ? { fehler: r.fehler } : { text: args.zurueck ? tt("Du vertrittst wieder.") : tt("Gemeldet.") });
  };

  return (
    <MeineVertretungAnsicht daten={daten} laedt={laedt} fehler={fehler} datum={datum} heute={heute} themen={themen}
      formular={formular} onFormular={setFormular} onAbwesend={onAbwesend} onKannNicht={onKannNicht}
      laeuft={laeuft} meldung={meldung} basisId={basisId} />
  );
}
