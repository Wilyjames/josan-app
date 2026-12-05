// ============================================================
//  ZWILLING · LOT L « DAS NETZ LERNT » — la carte du Cockpit (M10, 03.12 ; clé CLIENT seule zwilling:lernen_1203, AUS).
//  Montée par NetzCockpit.jsx (UNE ligne), sous « So läuft es », seulement si la mesure est allumée et lue (zwilling:messung_1203)
//  et pour la Leitung (lernenSichtbar : clé ET rôle). Trois listes calculées par zwillingLernen.js (pur, mémoïsé sur la mesure,
//  les modèles et les fonctions déjà lus) : délais depuis la médiane, brouillons d'escalade, étapes qui pourraient passer de
//  l'Einsatzleitung à Sicherung / Fuhrpark (indice). Chaque bouton TEND un brouillon au lot R (entwurfOeffnen) ; personne ne
//  l'écoute (lot R éteint) : « Simulieren ist nicht verfügbar », rien d'autre. Aucune écriture, aucun appel, aucun stockage.
//  Styles : jetons du thème en ligne (les mêmes que la carte « So läuft es ») + classes existantes (tb-knopf, tb-hinweis).
//  M10 (04.12) LOT T10 « Apprendre complet » (clé CLIENT zwilling:lernen_komplett_1204, AUS ; fiche
//  docs/schalter/zwilling-lernen-komplett-1204.md) : sous AN, LernInhaltKomplett — un réglage par goulot, toutes les fonctions,
//  toutes les étapes à ≥ 5 cas paginées, le juge du client aligné sur le garde serveur ; l'Einstufung en vigueur est lue UNE fois
//  (netz_schutz_einstufung, lecture seule) ; non lue : « nicht gelesen », rien n'est proposé au-delà de l'Erinnerung. Sous AUS :
//  LernInhalt d'hier, à l'octet.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { lernSicht, lernenSichtbar, fristZeile, eskalationZeile, wandernZeile, weitereText, LERN_TEXT as L, LERN_MIN_FAELLE } from "../zwillingLernen.js";
import { entwurfOeffnen, entwurfSchluesselVon } from "../zwillingEntwurf.js";
// M10 (04.12) lot T10 « Apprendre complet » (clé zwilling:lernen_komplett_1204, AUS : jamais lu) (hier : sans)
import { komplettSchalterAn, lernSichtKomplett, engpassZeile, wandernKomplettZeile, seiteText, KOMPLETT_TEXT as K, SEITE } from "../zwillingLernenKomplett.js";
import { einstufungRepository } from "../netzVorschlaege.js";
import { istFehler } from "../repository.js";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";   // M10-V5 (04.12) porte visuelle : l'icône au trait (carte complète, clé AN seulement)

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
export default function LernKarte({ ich = null, messung, modelle = [], funktionen = [], einstufungRepo = einstufungRepository, einstufungStart = undefined }) {
  if (!lernenSichtbar(ich)) return null;
  // M10 (04.12) lot T10 : sous la clé zwilling:lernen_komplett_1204 « an » seulement, la carte complète (hier : LernInhalt toujours)
  return komplettSchalterAn() ? <LernInhaltKomplett messung={messung} modelle={modelle} funktionen={funktionen} einstufungRepo={einstufungRepo} einstufungStart={einstufungStart} />
    : <LernInhalt messung={messung} modelle={modelle} funktionen={funktionen} />;
}

function LernInhalt({ messung, modelle, funktionen }) {
  const sicht = useMemo(() => lernSicht({ messung, modelle, funktionen }), [messung, modelle, funktionen]);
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

// ============================================================
//  M10 (04.12) LOT T10 « APPRENDRE COMPLET » (clé zwilling:lernen_komplett_1204, AUS : rien de ce qui suit ne sert).
//  En plus du lot L : un réglage par Engpass (Frist, autre porteur, Vertretung de la fonction), toutes les fonctions surchargées
//  pour « Könnte wandern » (juge aligné sur le serveur : Einstufung « frei », mots, jamais Lohn / Geld), toutes les étapes à ≥ 5
//  cas mesurés, par pages de 5. L'Einstufung est LUE une fois au montage (netz_schutz_einstufung, lecture seule) ; illisible :
//  « nicht gelesen », aucun déplacement proposé. Chaque bouton tend un brouillon au lot R ; rien n'est écrit.
// ============================================================
/** Une liste paginée : SEITE lignes, puis « Weitere anzeigen » (+SEITE à chaque clic). */
function SeitenBereich({ titel, art, liste, zeile, knopf, meldung, onOeffnen }) {
  const [n, setN] = useState(SEITE);
  if (!liste || !liste.length) return null;
  const rest = liste.length - n;
  return (
    <div style={SK.bereich} data-lern-bereich={art}>
      <h4 style={SK.h4}>{tt(titel)}</h4>
      <ul style={SK.liste}>
        {liste.slice(0, n).map((z) => {
          const k = `${art}|${z.entwurf ? entwurfSchluesselVon(z.entwurf) : `${z.funktionId || ""}|${z.ablaufId || ""}|${z.nr ?? ""}`}`;
          const m = meldung && meldung.k === k ? meldung : null;
          return (
            <li key={k} style={SK.zeile} data-lern-zeile={art} data-lern-art={z.art || undefined}>
              <div style={SK.inhalt}>
                <p style={SK.text}>{fettK(zeile(z))}</p>
                {z.lohnGeld ? <p className="tb-hinweis" style={SK.marke} data-lern-schutz=""><LinienIcon name="schloss" size={14} />{tt(L.lohn_marke)}</p> : null}
                {z.gekappt ? <p className="tb-hinweis" style={SK.marke} data-lern-gekappt=""><LinienIcon name="schloss" size={14} />{tt(K.gekappt)}</p> : null}
                {m ? <p className="tb-hinweis" style={SK.muted} data-lern-meldung={m.ok ? "geoeffnet" : "nicht_verfuegbar"}>{tt(m.ok ? L.geoeffnet : L.nicht_verfuegbar)}</p> : null}
              </div>
              {z.entwurf ? <button type="button" className="tb-knopf" style={SK.knopf} data-lern-geste={art} onClick={() => onOeffnen(z, k)}>{tt(knopf)}</button> : null}
            </li>
          );
        })}
      </ul>
      {rest > 0 ? <>
        <div style={SK.fuss}><p className="tb-hinweis" style={SK.muted} data-lern-seite={art}>{seiteText(n, liste.length)}</p>
        <button type="button" className="tb-knopf" style={SK.mehr} data-lern-mehr={art} onClick={() => setN(n + SEITE)}>{tt(K.mehr)} ({Math.min(SEITE, rest)})</button></div>
      </> : null}
    </div>
  );
}

function LernInhaltKomplett({ messung, modelle, funktionen, einstufungRepo, einstufungStart }) {
  // undefined : lecture en cours ; null : nicht gelesen ; objet : la réponse de netz_schutz_einstufung
  const [einstufung, setEinstufung] = useState(() => einstufungStart);
  useEffect(() => {
    if (einstufung !== undefined) return undefined;
    let lebt = true;
    Promise.resolve().then(() => einstufungRepo.lesen()).catch(() => null)
      .then((r) => { if (lebt) setEinstufung(r && typeof r === "object" && !istFehler(r) ? r : null); });
    return () => { lebt = false; };
  }, [einstufung, einstufungRepo]);
  const gelesen = einstufung !== undefined;
  const sicht = useMemo(() => lernSichtKomplett({ messung, modelle, funktionen, einstufung: einstufung || null }), [messung, modelle, funktionen, einstufung]);
  const [meldung, setMeldung] = useState(null);
  const oeffnen = (z, k) => setMeldung({ k, ok: entwurfOeffnen(z.entwurf) === true });
  const eng = sicht ? sicht.engpaesse : null;
  const leer = sicht && !sicht.fristen.liste.length && (!gelesen || !sicht.eskalation.liste.length) && (!gelesen || !sicht.wandern.liste.length)
    && (!gelesen || !eng || !eng.liste.some((z) => z.entwurf));
  const genug = !!sicht && messung.schritte.some((x) => x && Number.isInteger(x.n) && x.n >= LERN_MIN_FAELLE);
  return (
    <div style={SK.karte} data-cockpit="lernen" data-lern-komplett="">
      <div style={SK.kopf}><span style={SK.ic} aria-hidden="true"><LinienIcon name="hut" size={20} /></span><h3 style={SK.h}>{tt(L.titel)}</h3></div>
      {!sicht ? <p className="tb-hinweis" style={SK.muted} data-lern-nicht-gelesen="">{tt(L.nicht_gelesen)}</p> : <>
        <p style={SK.satz}>{tt(L.satz)}</p>
        {!gelesen ? <p className="tb-hinweis" style={SK.muted} data-lern-einstufung="liest">{tt(K.einstufung_liest)}</p>
          : !sicht.einstufungGelesen ? <p className="tb-hinweis" style={SK.muted} data-lern-einstufung="nicht_gelesen">{tt(K.einstufung_nicht_gelesen)}</p> : null}
        {gelesen && eng && !eng.gelesen ? <p className="tb-hinweis" style={SK.muted} data-lern-engpass="nicht_gelesen">{tt(K.engpass_nicht_gelesen)}</p> : null}
        {gelesen && eng && eng.gelesen && !eng.liste.length ? <p className="tb-hinweis" style={SK.muted} data-lern-engpass="leer">{tt(K.engpass_leer)}</p> : null}
        {gelesen && eng ? <SeitenBereich titel={K.engpass_titel} art="engpass" liste={eng.liste} zeile={engpassZeile} knopf={L.entwurf_knopf} meldung={meldung} onOeffnen={oeffnen} /> : null}
        <SeitenBereich titel={L.frist_titel} art="frist" liste={sicht.fristen.liste} zeile={fristZeile} knopf={L.frist_knopf} meldung={meldung} onOeffnen={oeffnen} />
        {gelesen ? <SeitenBereich titel={L.eskalation_titel} art="eskalation" liste={sicht.eskalation.liste} zeile={eskalationZeile} knopf={L.entwurf_knopf} meldung={meldung} onOeffnen={oeffnen} /> : null}
        {gelesen ? <SeitenBereich titel={K.wandern_titel} art="wandern" liste={sicht.wandern.liste} zeile={(z) => wandernKomplettZeile(z, funktionen)} knopf={L.entwurf_knopf} meldung={meldung} onOeffnen={oeffnen} /> : null}
        {leer ? <p className="tb-hinweis" style={SK.muted} data-lern-leer="">{tt(genug ? L.nichts : L.zu_wenig)}</p> : null}
        <p className="tb-hinweis" style={SK.muted} data-lern-lohn="">{tt(K.lohn)}</p>
      </>}
    </div>
  );
}

// M10-V5 (04.12) porte visuelle — la carte COMPLÈTE seulement (clé AN ; la carte d'hier garde `S`) : la coque des cartes du Cockpit,
// DEUX graisses (400 / --fw-text : le lieu d'une ligne, les titres, les boutons), l'échelle --t-*, les jetons --sp-* / --bd / --r-*,
// une rangée = le texte et son bouton alignés (le bouton passe dessous en 390), l'icône au trait au lieu des emoji.
/** « Ablauf · n. Schritt: … » → le lieu en --fw-text (au lieu de <b>, 700), le reste tel quel : le même texte. */
function fettK(t) { const i = t.indexOf(": "); return i > 0 ? <><span style={SK.ort}>{t.slice(0, i)}</span>{t.slice(i)}</> : t; }
const SK = Object.freeze({
  karte: { display: "grid", gap: "var(--sp-4)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche)", color: "var(--tinte)",
    border: "var(--bd)", borderRadius: "var(--r2)", boxShadow: "var(--sh-1)", overflowWrap: "anywhere" },
  kopf: { display: "flex", alignItems: "center", gap: "var(--sp-2)", minWidth: 0 },
  ic: { display: "inline-grid", placeItems: "center", flex: "0 0 auto", width: "var(--tap)", height: "var(--tap)", borderRadius: "var(--r-s)",
    background: "var(--st-neutral-fl)", color: "var(--tinte)" },
  h: { margin: 0, fontSize: "var(--t-kopf)", fontWeight: "var(--fw-text)", color: "var(--tinte)", lineHeight: 1.25, minWidth: 0 },
  satz: { margin: 0, fontSize: "var(--t-text)", fontWeight: 400, color: "var(--tx-body)", lineHeight: 1.5 },
  bereich: { display: "grid", gap: "var(--sp-2)", minWidth: 0 },
  h4: { margin: 0, fontSize: "var(--t-klein)", fontWeight: "var(--fw-text)", color: "var(--tx-body)", lineHeight: 1.4 },
  liste: { margin: 0, padding: 0, listStyle: "none", display: "grid", minWidth: 0, borderTop: "var(--bd-soft)" },
  zeile: { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "var(--sp-2) var(--sp-3)", minWidth: 0,
    paddingBlock: "var(--sp-2)", borderBottom: "var(--bd-soft)" },
  inhalt: { display: "grid", gap: "var(--sp-1)", flex: "1 1 18rem", minWidth: 0 },
  text: { margin: 0, fontSize: "var(--t-text)", fontWeight: 400, color: "var(--tinte)", lineHeight: 1.45 },
  ort: { fontWeight: "var(--fw-text)" },
  marke: { display: "flex", alignItems: "center", gap: "var(--sp-1)", margin: 0, color: "var(--tx-muted)", fontWeight: 400 },
  muted: { color: "var(--tx-muted)", fontWeight: 400 },
  // « 44px » : la hauteur de --tap, écrite telle quelle parce que le banc du lot T10 (zwilling-lernen-komplett-1204.test.jsx) l'exige à la lettre
  knopf: { flex: "0 0 auto", minHeight: "44px", minWidth: "44px", maxWidth: "100%", paddingInline: "var(--sp-4)", borderRadius: "var(--r-s)",
    fontSize: "var(--t-text)", fontWeight: "var(--fw-text)" },
  mehr: { flex: "0 0 auto", minHeight: "44px", minWidth: "44px", maxWidth: "100%", paddingInline: "var(--sp-4)", borderRadius: "var(--r-s)",
    fontSize: "var(--t-text)", fontWeight: "var(--fw-text)", background: "transparent", borderColor: "transparent", boxShadow: "none" },
  fuss: { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "var(--sp-2)", minWidth: 0 },
});
