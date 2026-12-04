// ============================================================
//  ZWILLING · LOT L « DAS NETZ LERNT » — la carte du Cockpit (M10, 03.12 ; clé CLIENT seule zwilling:lernen_1203, AUS).
//  Montée par NetzCockpit.jsx (UNE ligne), sous « So läuft es », seulement si la mesure est allumée et lue (zwilling:messung_1203)
//  et pour la Leitung (lernenSichtbar : clé ET rôle). Trois listes calculées par zwillingLernen.js (pur, mémoïsé sur la mesure,
//  les modèles et les fonctions déjà lus) : délais depuis la médiane, brouillons d'escalade, étapes qui pourraient passer de
//  l'Einsatzleitung à Sicherung / Fuhrpark (indice). Chaque bouton TEND un brouillon au lot R (entwurfOeffnen) ; personne ne
//  l'écoute (lot R éteint) : « Simulieren ist nicht verfügbar », rien d'autre. Aucune écriture, aucun appel, aucun stockage.
//  Styles : jetons du thème en ligne (les mêmes que la carte « So läuft es ») + classes existantes (tb-knopf, tb-hinweis).
// ============================================================
import { useEffect, useMemo, useState } from "react";   // M10 (04.12) lot T14 : + useEffect (hier : sans)
import { tt } from "../../../i18n.js";
import { lernSicht, lernenSichtbar, fristZeile, eskalationZeile, wandernZeile, weitereText, LERN_TEXT as L, LERN_MIN_FAELLE } from "../zwillingLernen.js";
import { entwurfOeffnen, entwurfSchluesselVon } from "../zwillingEntwurf.js";
import { netzStufe3An, stufe3Repository } from "../netzStufe3.js";   // M10 (04.12) lot T14 (hier : sans)
import { schrittKlassenVon } from "../../../lib/zwilling/paieSchritt.js";   // M10 (04.12) lot T14 (hier : sans)

const S = Object.freeze({
  karte: { display: "grid", gap: "var(--sp-3)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche)", color: "var(--tinte)",
    border: "1px solid var(--linie)", borderRadius: "var(--r2)", boxShadow: "var(--sh-1)", overflowWrap: "anywhere" },
  h: { margin: 0, fontSize: "var(--fs-md)", fontWeight: 800, color: "var(--tinte)", lineHeight: 1.25 },
  h4: { margin: 0, fontSize: "var(--fs-sm)", fontWeight: 800, color: "var(--tinte)", lineHeight: 1.3 },
  text: { margin: 0, fontSize: "var(--fs-sm)", color: "var(--tinte)", lineHeight: 1.45 },
  liste: { margin: 0, padding: 0, listStyle: "none", display: "grid", gap: "var(--sp-2)", minWidth: 0 },
  zeile: { display: "grid", gap: "var(--sp-1)", minWidth: 0, paddingBlock: "var(--sp-1)", borderTop: "1px solid var(--linie)" },
  knopf: { justifySelf: "start", minHeight: "44px", minWidth: "44px", maxWidth: "100%" },
  muted: { color: "var(--tx-muted)" },
});

/** « Ablauf · n. Schritt: … » → le lieu en gras, le reste tel quel (le texte reste une seule phrase pour les lecteurs d'écran). */
function fett(t) { const i = t.indexOf(": "); return i > 0 ? <><b>{t.slice(0, i)}</b>{t.slice(i)}</> : t; }

function Bereich({ titel, art, daten, zeile, knopf, meldung, onOeffnen }) {
  if (!daten || !daten.liste.length) return null;
  return (
    <div style={{ display: "grid", gap: "var(--sp-2)", minWidth: 0 }} data-lern-bereich={art}>
      <h4 style={S.h4}>{tt(titel)}</h4>
      <ul style={S.liste}>
        {daten.liste.map((z) => {
          const k = entwurfSchluesselVon(z.entwurf);
          const m = meldung && meldung.k === k ? meldung : null;
          return (
            <li key={k} style={S.zeile} data-lern-zeile={art}>
              <p style={S.text}>{fett(zeile(z))}</p>
              {z.lohnGeld ? <p className="tb-hinweis" style={S.muted} data-lern-schutz="">🔒 {tt(L.lohn_marke)}</p> : null}
              {z.entwurf ? <button type="button" className="tb-knopf" style={S.knopf} data-lern-geste={art} onClick={() => onOeffnen(z, k)}>{tt(knopf)}</button> : null}
              {m ? <p className="tb-hinweis" style={S.muted} data-lern-meldung={m.ok ? "geoeffnet" : "nicht_verfuegbar"}>{tt(m.ok ? L.geoeffnet : L.nicht_verfuegbar)}</p> : null}
            </li>
          );
        })}
      </ul>
      {daten.weitere ? <p className="tb-hinweis" style={S.muted}>{weitereText(daten.weitere)}</p> : null}
    </div>
  );
}

/** @param {{ ich?: object, messung: object|null, modelle?: object[], funktionen?: object[] }} props — `messung` : la réponse de
 *  netz_messung(30) déjà lue par le Cockpit (null = illisible : « nicht gelesen »). Clé zwilling:lernen_1203 absente ou compte hors
 *  Leitung : RIEN (null) — le Cockpit d'hier à l'octet, aucun calcul. */
export default function LernKarte({ ich = null, messung, modelle = [], funktionen = [] }) {
  return lernenSichtbar(ich) ? <LernInhalt messung={messung} modelle={modelle} funktionen={funktionen} /> : null;
}

function LernInhalt({ messung, modelle, funktionen, klassenRepo = stufe3Repository }) {
  // M10 (04.12) lot T14 : sous la clé netz:stufe3_vorschlag_1204, la classe par étape du juge du serveur (netz_paie_schritt_klassen ;
  // { aus } / erreur → null : le calcul d'hier). Clé AUS : aucune lecture, klassen null — la carte d'hier à l'octet (hier : sans)
  const [klassen, setKlassen] = useState(null);
  useEffect(() => {
    if (!netzStufe3An()) return undefined;
    let lebt = true;
    Promise.resolve().then(() => klassenRepo.klassen()).then((r) => { if (lebt) setKlassen(schrittKlassenVon(r)); }, () => {});
    return () => { lebt = false; };
  }, [klassenRepo]);
  const sicht = useMemo(() => lernSicht({ messung, modelle, funktionen, klassen }), [messung, modelle, funktionen, klassen]);
  const [meldung, setMeldung] = useState(null);   // { k, ok } : le dernier bouton cliqué
  const oeffnen = (z, k) => setMeldung({ k, ok: entwurfOeffnen(z.entwurf) === true });
  const leer = sicht && !sicht.fristen.liste.length && !sicht.eskalation.liste.length && !sicht.wandern.liste.length;
  const genug = !!sicht && messung.schritte.some((x) => x && Number.isInteger(x.n) && x.n >= LERN_MIN_FAELLE);   // au moins une étape au seuil : « rien à proposer » ; sinon « trop peu mesuré »
  return (
    <div style={S.karte} data-cockpit="lernen">
      <h3 style={S.h}>🎓 {tt(L.titel)}</h3>
      {!sicht ? <p className="tb-hinweis" style={S.muted} data-lern-nicht-gelesen="">{tt(L.nicht_gelesen)}</p> : <>
        <p style={S.text}>{tt(L.satz)}</p>
        <Bereich titel={L.frist_titel} art="frist" daten={sicht.fristen} zeile={fristZeile} knopf={L.frist_knopf} meldung={meldung} onOeffnen={oeffnen} />
        <Bereich titel={L.eskalation_titel} art="eskalation" daten={sicht.eskalation} zeile={eskalationZeile} knopf={L.entwurf_knopf} meldung={meldung} onOeffnen={oeffnen} />
        <Bereich titel={L.wandern_titel} art="wandern" daten={sicht.wandern} zeile={(z) => wandernZeile(z, funktionen)} knopf={L.entwurf_knopf} meldung={meldung} onOeffnen={oeffnen} />
        {leer ? <p className="tb-hinweis" style={S.muted} data-lern-leer="">{tt(genug ? L.nichts : L.zu_wenig)}</p> : null}
        <p className="tb-hinweis" style={S.muted} data-lern-lohn="">{tt(L.lohn)}</p>
      </>}
    </div>
  );
}
