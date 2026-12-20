// ============================================================
//  TAGESBERICHT · D3 — « MEINE VERTRETUNG » (concept v7 §4 D ; T3 §3 ; maquette t9/2-vertretung.html).
//  Monté par « Mein Tagesbericht », onglet Tag, SEULEMENT sous la clé tagesbericht:vertretung (et le module).
//  Données : l'adaptateur UNIQUE de l'étape D (hooks.js de D2 → repository.js `vertretungRepository` → D1
//  `tagesbericht_vertretung_lesen`), projeté par vertretungQuelle.meineProjizieren (liste blanche).
//  Pour le jour affiché :
//    · « Funktion zu vertreten: <Funktion> » — bloc couleur --st-info, la période, les tâches de la fonction,
//      le bouton « Kann nicht vertreten » (de heute à heute + 90, comme D1) ;
//    · « Kann nicht vertreten » déjà dit : « Doch vertreten » le reprend (D1 ARCHIVE l'absage, jamais un DELETE) ;
//    · « Vertretung (nicht dran) » — un bloc REPLIÉ (details) pour un remplaçant non appelé : on peut écrire quand même.
//  Puis « Demnächst » (les jours à venir où la personne porte une fonction), « Meine Abwesenheiten » (pour chaque
//  fonction que je tiens : mes remplaçants et leur rang — l'affectation, jamais qui porte tel jour) et « Ich bin
//  abwesend » (von, bis ou Ende offen — AUCUN champ de motif ; RÉTROACTIF permis par D1 : l'écran demande d'abord).
//  Un message (fait, refus) vaut pour SON jour seulement ; un conflit de version (PT409 → KONFLIKT_CODE) offre
//  « Neu laden ». Les noms des remplaçants viennent de la liste des comptes de la maison, jamais du serveur D (N1).
//  NON-FUITE (banc d3-vertretung) : rien ici ne nomme un statut (aucun libellé de STATUS), un motif, une source
//  de fenêtre ou une date de pose. Texte brut partout (jamais d'HTML). Cibles 44 px (tb-knopf, summary).
//  Classes tb-vertr-* (§20 de la feuille).
// ============================================================
/* eslint-disable react-refresh/only-export-components -- la période, le texte de période et les libellés sont exportés pour les bancs d3-vertretung */
import DatumFeld from "../../../components/DatumFeld.jsx";   // la date de la maison (agenten-datumfeld ③), jamais un input nu
import { useEffect, useId, useState } from "react";
import { tt } from "../../../i18n.js";
import { berlinTagPlus } from "../../../lib/dates.js";
import { frage } from "../../../lib/frage.js";
import { dispoKontenLesen } from "../../dispoteam/kontenLeser.js";
import { tagKurz, nameVon } from "../erinnerung.js";
import { useVertretung, useFensterSchreiben, useKannNicht, vertretungNeuLaden } from "../hooks.js";
import { KONFLIKT_CODE } from "../repository.js";
import { tagesberichtVertretungAn, tagesberichtDesignAn } from "../schalter.js";
import { fensterRueckwirkend, FENSTER_AB, FENSTER_VORAUS_TAGE } from "../traegerAm.js";
import { meineProjizieren, meineZeitraum, kontenNamen, VORAUS_TAGE } from "../vertretungQuelle.js";

export { meineZeitraum };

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
  vertretenDurch: "Vertretung",
  uebergabe: "Übergabe",
  rueckgabe: "Rückgabe",
  rueckwirkend: "rückwirkend eingetragen",
  neuLaden: "Neu laden",
  rueckwirkendTitel: "Abwesenheit rückwirkend eintragen?",
  rueckwirkendText: "Der Beginn liegt mehr als 7 Tage zurück. Die Abwesenheit wird als rückwirkend vermerkt. Trotzdem eintragen?",
  rueckwirkendOk: "Rückwirkend eintragen",
});

const rangText = (r) => (Number.isInteger(r) ? `${r}.` : "");
const vertretungAnSicher = () => { try { return tagesberichtVertretungAn() === true; } catch { return false; } };

/** Le message d'un geste : pour SON jour seulement ; un conflit de version (KONFLIKT_CODE) porte « Neu laden ». */
export function meldungAus(r, datum, text) {
  if (r && r.fehler) return { datum, fehler: r.fehler, konflikt: r.code === KONFLIKT_CODE };
  return { datum, text };
}

/** La ligne du message (fait, refus, conflit + « Neu laden »). Partagée avec le Vertretungsplan. */
export function MeldungZeile({ meldung, onNeuLaden }) {
  if (!meldung) return null;
  if (!meldung.fehler) return <p className="tb-hinweis" role="status">{meldung.text}</p>;
  return (
    <div className="tb-vertr-meldung" role="alert">
      <p className="tb-fehler">{meldung.fehler}</p>
      {meldung.konflikt ? (
        <div className="tb-werkzeug">
          <button type="button" className="tb-knopf" data-aktion="neu-laden" onClick={() => { if (onNeuLaden) onNeuLaden(); }}>{tt(TEXTE.neuLaden)}</button>
        </div>
      ) : null}
    </div>
  );
}

/** La vue pure (bancs : appelée directement). `daten` = meineProjizieren(…) ; `namen` = { profil_id: nom }. */
export function MeineVertretungAnsicht({ daten, laedt = false, fehler = null, datum, heute, themen = [], namen = {}, formular = null,
  onFormular = () => {}, onAbwesend = () => {}, onKannNicht = () => {}, onNeuLaden = () => {}, laeuft = false, meldung = null, basisId = "vertr" }) {
  const titelId = `${basisId}-titel`;
  if (fehler) {
    return (
      <section className="tb-vertr" aria-labelledby={titelId}>
        <h3 className="tb-vertr-titel" id={titelId}>{tt(TEXTE.titel)}</h3>
        <MeldungZeile meldung={{ fehler: fehler.fehler, konflikt: fehler.code === KONFLIKT_CODE }} onNeuLaden={onNeuLaden} />
      </section>
    );
  }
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
  // D1 (tagesbericht_kann_nicht) : de heute à heute + 90
  const darfMelden = datum >= heute && datum <= berlinTagPlus(heute, VORAUS_TAGE);
  const meldungHier = meldung && meldung.datum === datum ? meldung : null;
  const name = (pid) => nameVon({ profil_id: pid }, namen);

  // « Ich bin abwesend » (le formulaire ou son bouton). Design TB.2 n° 8 (clé tagesbericht:design) : EN TÊTE du bloc,
  //  juste sous le titre — une absence se déclare d'abord ainsi. AUS : en bas, comme hier (mêmes octets).
  const design = tagesberichtDesignAn() === true;
  const abwesendTeil = (formular ? (
        <form className="tb-vertr-form" aria-label={tt(TEXTE.abwesend)} onSubmit={(e) => { if (e && e.preventDefault) e.preventDefault(); onAbwesend(formular); }}>
          <p className="tb-hinweis">{tt(TEXTE.ohneGrund)}</p>
          <label className="tb-feld" htmlFor={`${basisId}-von`}>
            <span className="tb-feld-label">{tt("Von")}</span>
            <DatumFeld id={`${basisId}-von`} className="tb-feld-text" name="von" min={FENSTER_AB} max={berlinTagPlus(heute, FENSTER_VORAUS_TAGE)} value={formular.von || ""}
              onChange={(e) => onFormular({ ...formular, von: e.target.value })} />
          </label>
          {formular.endeOffen ? null : (
            <label className="tb-feld" htmlFor={`${basisId}-bis`}>
              <span className="tb-feld-label">{tt("Bis")}</span>
              <DatumFeld id={`${basisId}-bis`} className="tb-feld-text" name="bis" min={formular.von || FENSTER_AB} value={formular.bis || ""}
                onChange={(e) => onFormular({ ...formular, bis: e.target.value })} />
            </label>
          )}
          <label className="tb-vertr-check">
            <input type="checkbox" name="ende_offen" checked={!!formular.endeOffen} onChange={(e) => onFormular({ ...formular, endeOffen: !!e.target.checked })} />
            <span>{tt("Ende offen")}</span>
          </label>
          <div className="tb-werkzeug">
            <button type="submit" className="tb-knopf tb-knopf-prim" disabled={laeuft || !formular.von}
              title={laeuft ? tt("Wird gespeichert …") : !formular.von ? tt("Zuerst „Von“ wählen") : ""}>{tt("Eintragen")}</button>
            <button type="button" className="tb-knopf" onClick={() => onFormular(null)}>{tt("Abbrechen")}</button>
          </div>
        </form>
      ) : (
        <div className="tb-werkzeug">
          <button type="button" className="tb-knopf" data-aktion="abwesend"
            onClick={() => onFormular({ von: heute, bis: heute, endeOffen: false })}>{tt(TEXTE.abwesend)}</button>
        </div>
      ));

  return (
    <section className="tb-vertr" aria-labelledby={titelId} data-anker="tagesbericht.vertretung">
      {/* un seul emplacement d'enfant, comme hier (AUS : le h3 seul ; les mêmes useId en aval) */}
      {design ? <><h3 className="tb-vertr-titel" id={titelId}>{tt(TEXTE.titel)}</h3>{abwesendTeil}</>
        : <h3 className="tb-vertr-titel" id={titelId}>{tt(TEXTE.titel)}</h3>}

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
                <p className="tb-vertr-von">{tt(TEXTE.uebergabe)}</p>
                {u.notiz ? <p className="tb-vertr-notiz">{u.notiz}</p> : null}
                {u.offene_punkte && u.offene_punkte.length ? <ul className="tb-vertr-themen" aria-label={tt(tagesberichtDesignAn() ? "Themen der Funktion" : "Offene Punkte")}>{u.offene_punkte.map((p, i) => <li key={i}>{p.text}</li>)}</ul> : null}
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

      <MeldungZeile meldung={meldungHier} onNeuLaden={onNeuLaden} />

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
                  <span>{zeitraumText(f.von, f.bis)}{f.rueckwirkend ? ` · ${tt(TEXTE.rueckwirkend)}` : ""}</span>
                  {f.vertretung.map((v) => (
                    <span key={v.funktion_id} className={v.ungedeckt ? "tb-vertr-luecke" : "tb-vertr-text"}>
                      {v.name} → {v.ungedeckt ? tt(TEXTE.niemand)
                        : `${tt(TEXTE.vertretenDurch)}: ${v.vertreter.map((x) => `${name(x.profil_id)}${rangText(x.rang) ? ` (${rangText(x.rang)})` : ""}`).join(", ")}`}
                    </span>
                  ))}
                  {rueck.map((r) => (
                    <span key={r.id} className="tb-vertr-uebergabe">
                      <span className="tb-vertr-von">{tt(TEXTE.rueckgabe)} · {r.name}</span>
                      <span className="tb-vertr-notiz">{r.notiz}</span>
                    </span>
                  ))}
                </li>
              );
            })}
          </ul>
        ) : <p className="tb-hinweis">{tt("Keine Abwesenheit eingetragen.")}</p>}
      </div>

      {design ? null : abwesendTeil}
    </section>
  );
}

/** Une fenêtre neuve : rétroactive (D1 : permis, marqué) → la personne confirme d'abord. Rend false si elle refuse. */
export async function rueckwirkendBestaetigt(fenster, heute, fragen = frage) {
  if (!fensterRueckwirkend(null, fenster, heute)) return true;
  return (await fragen({ titel: tt(TEXTE.rueckwirkendTitel), text: tt(TEXTE.rueckwirkendText), okLabel: tt(TEXTE.rueckwirkendOk) })) === true;
}

/** Le conteneur : lit par l'adaptateur de D2 (useVertretung), écrit par ses gestes (useFensterSchreiben, useKannNicht). */
export default function MeineVertretung({ datum, heute, themen = [], bericht = null }) {
  const basisId = useId();
  const an = vertretungAnSicher();
  const { von, bis } = meineZeitraum(datum, heute);
  const { vertretung, laedt, fehler } = useVertretung(von, bis, { an });
  const { schreiben, laeuft: schreibt } = useFensterSchreiben();
  const { kannNicht, laeuft: meldet } = useKannNicht();
  const [formular, setFormular] = useState(null);
  const [meldung, setMeldung] = useState(null);
  const [konten, setKonten] = useState(null);

  useEffect(() => {
    let lebt = true;
    Promise.resolve().then(() => dispoKontenLesen()).then(
      (r) => { if (lebt) setKonten((r && r.konten) || null); },
      () => { if (lebt) setKonten(null); });
    return () => { lebt = false; };
  }, []);

  const daten = meineProjizieren(vertretung, { bericht, heute });
  const onAbwesend = async (f) => {
    const fenster = { von: f.von, bis: f.endeOffen ? null : (f.bis || f.von) };
    if (!(await rueckwirkendBestaetigt(fenster, heute))) return;
    const r = await schreiben({ fenster, version: null });
    if (r && r.fehler) { setMeldung(meldungAus(r, datum)); return; }
    setFormular(null);
    setMeldung(meldungAus(r, datum, tt("Abwesenheit eingetragen.")));
  };
  const onKannNicht = async (args) => {
    const r = await kannNicht(args);
    setMeldung(meldungAus(r, args.datum, args.zurueck ? tt("Du vertrittst wieder.") : tt("Gemeldet.")));
  };

  return (
    <MeineVertretungAnsicht daten={daten} laedt={laedt} fehler={fehler} datum={datum} heute={heute} themen={themen}
      namen={kontenNamen(konten)} formular={formular} onFormular={setFormular} onAbwesend={onAbwesend} onKannNicht={onKannNicht}
      onNeuLaden={() => { setMeldung(null); vertretungNeuLaden(); }} laeuft={schreibt || meldet} meldung={meldung} basisId={basisId} />
  );
}
