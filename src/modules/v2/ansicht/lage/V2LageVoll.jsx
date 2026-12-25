// ============================================================
//  V2 · LAGE COMPLÈTE · V2LageVoll.jsx (plan 1217, V2-TERRAIN LOT 3) — la maquette du poste de direction (concept 10.2,
//  maquette #lage) : en-tête (date, état des sources, Umfang ▾, Festgestellt | Prognose | Simulation), bloc « noch zu
//  klären » (phrase, chiffre, davon fällig, trois gestes), Einsätze bereit / fragil / blockiert avec compteurs, volet
//  « Ausgewählte Entscheidung », indicateurs (Basis Plan), chaîne des 7 maillons, frise Historie … 90 Tage, volet Experte.
//  Clés : concept:v2_ecran_lage_1217 ET concept:v2_ecran_lage_voll_1218 (monté par V2LageKopf.jsx, ligne existante complétée).
//  Données : datenWahl (concept:v2_echte_daten_1217) — copie de référence 17.2 ou `v2Lage` réel ; Simulation = TOUJOURS
//  la copie avec renfort fictif, bandeau permanent. Rien n'est écrit, envoyé ni affecté.
// ============================================================
import { useMemo, useState } from "react"; import { nichtAllesGeladen, QUELLE } from "../../../../lib/planUngelesen.js";
import { tt } from "../../../../i18n.js"; import { schalterAn } from "../../../../lib/schalterKarte.js"; import { anzeigeDatum } from "../../zeit/anzeigeDatum.js";   /* n1-stand 02 : fix:lage_voll_datum_1219 (AUS : la valeur brute, à l'octet) · fix:lage_voll_c1_1219 : l.84 et l.89 (C LANGUE 0f091c6ddc, NULL-STATT-0 a131179421) ; AUS : l'écran d'avant, à l'octet */
/* T4 (QUELLEN, COORD 19.12) : plus d'import de leitstandPremium/modell.js (chaîne → paie) ; le RÉSULTAT arrive par la prop `lage` (V2LageKopf la transmet telle quelle) */
import { lageKopf } from "../lageKopf.js"; import { ohneUngeleseneBestaetigung, kopfOhneUngeleseneBestaetigung } from "../quote/quoteEcht.js";   /* C2 I161b (besoin C1) : fix:v2_bestaetigt_ungelesen_1219 AUS → r et k inchangés (même objet) */
import { V2Stil, NeuMarke, KopieBand, VerdiktChip } from "../Teile.jsx"; import { datumDe } from "../datum1219.js";   /* fix:v2_r2_datum_1219 (AUS : la valeur inchangée) */ import { ArbeitsstandMarke } from "../ArbeitsstandMarke.jsx";   /* C2-AUDIT-04-05 : concept 5.5 (concept:v2_audit_04_05_1219 ; AUS : rien) */ import { ZugangC1Stil } from "../zugangc1/ZugangC1Stil.jsx";   /* C2-ZUGANG-C1 (concept:v2_zugang_c1_1219 ; AUS : null, à l'octet) */
import { V2Dossier } from "../V2Dossier.jsx"; import { glossarDazu } from "../glossar/V2Glossar.jsx";   /* A30 (19.12) : le glossaire 19.2 sous « Experte » (concept:v2_glossar_1219 ; AUS : rien) */
import { v2SichtbarFuerIch, V2_ECRAN_DOSSIER } from "../schalter.js"; import { fermetureAn } from "../fermeture.js";   /* C2-MONTAGES-C2 (F33) : porte par profil (concept:v2_pilot_profil_1219 AUS = schalterAn) */
import { datenWahl, v2EchteDatenAn } from "../../anschluss/schalter.js"; import { UeberfaelligMarke } from "./UeberfaelligMarke.jsx";
import { v2LageFuerLeser } from "../../anschluss/lageTor.js"; import { useLaufRuhig } from "../../anschluss/laufRuhig1223.js";   /* perf:app_tempo_1223 : le calcul au Worker (AUS : l'état tel quel) */ import { ohnePersonen } from "../../anschluss/lageTor.js";   /* C4 23.12 : Stammdaten nicht gelesen, also kein Urteil */
import { useLeser } from "../../anschluss/leserHook.js"; import { lageFuerTafelMelden } from "../tafelBestaetigung1221/relais.js";   /* C2-NICHT-GELESEN P2 : fix:v2_tafel_bestaetigung_lage_1221 (AUS : rien gardé) */
import { useAppStand, heuteIso } from "../../anschluss/QuellenBand.jsx"; import { useSelbstStand, selbstQuellen } from "../../anschluss/selbstHook.js";   /* fix:v2_selbst_lesen_1219 */   import { appStandZeiten } from "../../anschluss/appStand.js"; import { lageWidersprueche, verdikteOhneAbwesende } from "../../quellen/widerspruchLage.js"; import { widerspruchBandDazu } from "../../quellen/WiderspruchBand.jsx";   /* A42 QUELLEN 19.12 : fix:quellen_widerspruch_1219 (AUS : rien) */
import { MODI, SIMULATION_BAND, perimeterListe, einsatzListe, entscheidung, kette7, offeneSchichten, kennzahlen, zeitleiste, experte } from "./modell.js"; import { useLeisteHorizont } from "./horizont1221.js";   // C2-NICHT-GELESEN P7 : fix:v2_lage_horizont_1221 (AUS : rien lu, la même frise)
import { kopieVerdikte, simulationVerdikte, KOPIE_JETZT, KOPIE_STAND } from "./kopie.js"; import { useListeKarte } from "../karte/ListeKarte.jsx";   /* C2-LISTE-KARTE : Liste ↔ Karte (concept:v2_liste_karte_1219 ; AUS : rien) */ import { kopieGesperrt } from "../../anschluss/OhneKopie.jsx";   /* HOTFIX7 : clé echte_daten AN → pas de Simulation sur la copie */
import { kennungText as kennungTextOhne } from "../ohneIdNull.js"; /* K-OHNE-ID-NULL (concept:v2_ohne_id_null_1219 ; AUS : à l'octet) */ import { V2L_CSS } from "./stil.js"; import { komplettStilDazu, komplettZeileDazu, komplettVoletDazu, kennungText, kennungAttr } from "../lagekomplett/LageKomplett.jsx";   /* K-LAGE (concept:v2_lage_komplett_1219 ; AUS : rien, à l'octet) */ import { stempelDazu, quellenKopfDazu } from "../../quellen/montage.jsx"; import { wocheDazu, folgeDazu, quellenPruefenDazu } from "../lagekopf/LageKopfDetails.jsx"; import { lageGestenDazu } from "../lagegesten/LageGesten.jsx"; import { useLageUmfang, umfangQuelleDazu, umfangTextDazu, umfangWahlDazu } from "../umfang/LageUmfang.jsx";   /* QUELLEN L1 (concept:v2_lage_kopf_details_1218 ; AUS : rien) */   /* QUELLEN : tampon « Stand hh:mm · Quelle » (concept:v2_quellen_1218 ; AUS : rien) */ import { fuenfFragenDazu } from "./FuenfFragen.jsx"; import { zuPruefenAn } from "./zuPruefen1220.js";   /* C3 n°70 L2 : concept 1.2, quatre groupes + Lösungsweg (fix:v2_lage_zu_pruefen_1220 ; AUS : les groupes d'avant, à l'octet) */ import { gestenOffen, ueberfaelligWort, schichtDatum, stornoKnopfDazu, stornoListeDazu, anomalieDazu } from "./DreiGesten.jsx";   /* C3 n°70 L3 : concept 2.2, trois gestes (fix:v2_lage_drei_gesten_1220 ; AUS : à l'octet) */   /* C3 n°70 L1 : concept 1.1, cinq questions (concept:v2_fuenf_fragen_1220 ; AUS : rien, à l'octet) */ import { seiteStilDazu, quellenVolet } from "./seite1221.jsx"; import { quellenOhneDoppel } from "./quellenDoppelt1221.js";   /* K-LAGE-CSS 21.12 : css:v2_lage_seite_1221 et fix:v2_lage_quellen_doppelt_1221 (AUS : à l'octet) */ import { vertragFelderDazu, vertragFelderZeile } from "./VertragFelder.jsx"; import { rueckkehrDazu, rueckkehrBlock } from "./RueckkehrBlock.jsx";   /* C3 n°70 lot 3 : concept 16.2/16.7, retour et capacités (concept:v2_rueckkehr_ecran_1220 ; AUS : rien, à l'octet) */   /* C3 n°70 lot 1 : concept 16.2/16.3, champs du besoin (concept:v2_vertrag_felder_1220 ; AUS : rien, à l'octet) */ import { kopfRasterDazu } from "./kopfRaster1221.jsx";   /* fix:v2_lage_kopf_raster_1221 : hotfix grille du haut (AUS : rien) */

const SIM = <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="3" y="4" width="14" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M6 8h8M6 11h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>;

/** La vue (pure pour les tests : tout arrive par props). */
export function LageVollAnsicht({ quelle, kette, einsaetze = null, heute = "", onGehZu = null, dossierAn = false, startModus = "prognose", profil = "" }) {
  const [modus, setModus] = useState(startModus);
  const [baustelle, setBaustelle] = useState(""); const umf = useLageUmfang(profil, perimeterListe((quelle && quelle.verdikte) || []));   // QUELLEN H (concept:v2_lage_umfang_1218 ; AUS : { an: false })
  const [wahl, setWahl] = useState(null);
  const [liste69, setListe69] = useState(null);
  const [dossier, setDossier] = useState(false); const lk = useListeKarte();
  const sim = modus === "simulation" && !kopieGesperrt();
  const q = sim ? { verdikte: simulationVerdikte(), kopie: true, jetzt: KOPIE_JETZT, stand: KOPIE_STAND, kopf: null, quellen: {} } : umfangQuelleDazu(quelle && Array.isArray(quelle.verdikte) ? quelle : { ...(quelle || {}), verdikte: [], ungelesen: true }, umf);   // NULL-STATT-0 (TERRAIN) : sans liste de verdicts, « nicht gelesen » et non un plantage
  const k = useMemo(() => kopfOhneUngeleseneBestaetigung(lageKopf(kette), kette), [kette]);
  const liste = useMemo(() => einsatzListe(q.verdikte, { modus, jetzt: q.jetzt, baustelle, fermeture: fermetureAn() }), [q, modus, baustelle]);
  const alle = liste.gruppen.flatMap((g) => g.eintraege); const lageGelesen = !(!liste.gesamt && q.kopie !== true && nichtAllesGeladen(QUELLE.plan)) && !q.ungelesen && (q.kopie === true || (q.quellen || {}).Wochenplan === "gelesen");   // QUELLEN NULL-STATT-0 (18.12) : Lage non lue → « nicht gelesen », jamais « 0 » ; le vrai 0 reste quand c'est lu
  const gewaehlt = alle.find((v) => v.id === wahl) || alle[0] || null;
  const e = entscheidung(gewaehlt, { jetzt: q.jetzt }); const eq = e ? quellenOhneDoppel(e.quellen) : [];   // K-LAGE-CSS : fix:v2_lage_quellen_doppelt_1221 (AUS : le même tableau)
  const glieder = useMemo(() => kette7(kette, q.verdikte), [kette, q]);
  const offen = useMemo(() => gestenOffen(offeneSchichten(einsaetze, { heute }), einsaetze), [einsaetze, heute]);
  const kz = useMemo(() => kennzahlen(q.verdikte, { ungelesen: !lageGelesen }), [q, lageGelesen]);
  const leiste0 = useMemo(() => zeitleiste(q.verdikte, { jetzt: q.jetzt, bis: q.bis }), [q]); const leiste = useLeisteHorizont(leiste0, !sim && q.kopie === false && !(umf && umf.an && umf.wirksam && !umf.wirksam.alle), q.jetzt);
  const rechnungAm = useMemo(() => Math.floor(Date.now() / 60000), [q.kopf]); const ex = experte({ kopf: q.kopf, quellen: q.quellen, verdikte: q.verdikte, kopie: v2EchteDatenAn() && q.kopie == null ? false : q.kopie, stand: q.stand, rechnungAm });   // ERFUNDEN-1219 (règle du Chef « rien d inventé ») : echte_daten AN, lecture cassée → jamais « Kopie … (erfunden) » ; R2 R-8 : l heure où le calcul arrive (echte AN seulement lue)
  const orte = perimeterListe((quelle && quelle.verdikte) || []);
  const zeig69 = liste69 && liste69 !== "storniert" && offen.gelesen ? offen.offen.filter((s) => liste69 === "alle" || s.ueberfaellig) : null;
  return (
    <section className="v2e v2l" aria-label={tt("Lage")} data-anker="v2.lage.voll" data-modus={modus}>
      <V2Stil /><ZugangC1Stil /><style>{V2L_CSS}</style>{komplettStilDazu()}{seiteStilDazu()}{/* K-LAGE-CSS : css:v2_lage_seite_1221 (AUS : null) */}
      <div className="v2e-karte v2e-neu" data-held="">
        <NeuMarke />
        <div className="v2l-kopf">
          <div className="v2e-stapel" style={{ gap: ".25rem" }}>
            <p className="v2e-ueber">{tt("Lage")}</p>
            <div className="v2l-meta"><span data-v2l-stand="">{tt("Stand")}: {schalterAn("fix:lage_voll_datum_1219") ? anzeigeDatum(q.stand) : datumDe(q.stand)}</span><span>{tt("Umfang")}: {umfangTextDazu(umf, baustelle ? `${tt("Baustelle")} ${baustelle}` : tt("Unternehmen"))}</span>{wocheDazu(q.jetzt)}{quellenKopfDazu(q.quellen, { kopie: q.kopie })}</div>{widerspruchBandDazu(q.widerspruch)}
          </div>
          <div className="v2l-seg" role="group" aria-label={tt("Ansicht")}>
            {MODI.filter((m) => !(m.key === "simulation" && kopieGesperrt())).map((m) => <button key={m.key} type="button" aria-pressed={modus === m.key} data-geste="v2l-modus" data-modus={m.key} onClick={() => { setModus(m.key); setWahl(null); }}>{tt(m.text)}</button>)}
          </div>
        </div>
        {sim ? <p className="v2l-sim" role="note" data-v2l-simulation="">{SIM}{tt(SIMULATION_BAND)}</p> : null}
        {q.kopie ? <><KopieBand /><ArbeitsstandMarke stand="kopie" /></> : null}
        {umfangWahlDazu(umf, <details className="v2l-umfang"><summary>{tt("Umfang")}: {baustelle || tt("Unternehmen")}</summary>
          <div className="v2l-chips" role="group" aria-label={tt("Umfang")}>
            <button type="button" className="v2l-chip" aria-pressed={!baustelle} onClick={() => setBaustelle("")}>{tt("Unternehmen")}</button>
            {orte.map((o) => <button key={o} type="button" className="v2l-chip" aria-pressed={baustelle === o} data-geste="v2l-umfang" onClick={() => setBaustelle(o)}>{tt("Baustelle")} {o}</button>)}
          </div>
        </details>)}
        {kopfRasterDazu()}{/* fix:v2_lage_kopf_raster_1221 (AUS : null) */}<div className="v2e-top">
          <div className="v2e-stapel">
            <p className="v2e-satz" data-v2-satz="" {...(k.gemessen ? {} : { "data-ton": "ungemessen" })}>{tt(k.satz)}</p>
            <p className="v2e-leise"><span className="v2e-zahl">{tt(k.zahl)}</span> · {k.quote === "nicht gemessen" ? tt("nicht gemessen") : k.quote} · {tt("davon fällig")}: <span data-v2l-faellig="">{tt(offen.gelesen ? offen.faellig : "nicht gelesen")}</span>{folgeDazu(glieder)}</p>
          </div>
          <div className="v2e-reihe">
            {onGehZu ? <button type="button" className="v2e-knopf" data-haupt="" data-geste="v2-schichten-pruefen" onClick={() => onGehZu({ view: "unbest", anker: null })}>{tt("Schichten prüfen")}</button> : null}
            <button type="button" className="v2e-knopf" aria-pressed={liste69 === "alle"} data-geste="v2l-offen" disabled={!offen.gelesen} title={offen.gelesen ? undefined : tt("Offene Schichten noch nicht gelesen")} onClick={() => setListe69(liste69 === "alle" ? null : "alle")}>{tt("Offene Schichten")}</button>
            <button type="button" className="v2e-knopf" aria-pressed={liste69 === "ueberfaellig"} data-geste="v2l-ueberfaellig" disabled={!offen.gelesen} title={offen.gelesen ? undefined : tt("Offene Schichten noch nicht gelesen")} onClick={() => setListe69(liste69 === "ueberfaellig" ? null : "ueberfaellig")}>{tt(ueberfaelligWort())}{offen.gelesen ? ` · ${offen.ueberfaellig}` : ""}</button>{stornoKnopfDazu({ offen, liste69, setListe69 })}{lageGestenDazu({ eintraege: alle, setWahl, dossierAn, setDossier })}{/* QUELLEN L2 (concept:v2_lage_gesten_1218 ; AUS : rien) */}
          </div>
        </div>
        {zeig69 ? (zeig69.length ? <ul className="v2l-offen" data-v2l-liste69={liste69}>{zeig69.map((s) => (
          <li key={s.id}><span>{schichtDatum(s.iso)} · {tt("Baustelle")} {s.baustelle}</span><span>{s.stunden}{s.ueberfaellig ? <> · <UeberfaelligMarke iso={s.iso} heute={heute} /></> : null}{anomalieDazu(s)}</span></li>))}</ul>
          : <p className="v2l-leer" data-v2l-liste69={liste69}>{tt(liste69 === "ueberfaellig" ? "Keine überfällige Antwort." : "Keine offene Schicht.")}</p>) : null}{stornoListeDazu({ offen, liste69 })}
        {!offen.gelesen ? <p className="v2e-leise">{tt(schalterAn("fix:lage_voll_c1_1219") ? "Einzelne Schichten nicht gelesen · Stornos stehen in „Schichten prüfen“" : "Einzelne Schichten nicht gelesen · Stornos stehen in « Schichten prüfen »")}</p> : null}{/* sprache-ok : AUS = le texte d'hier, à l'octet ; la clé fix:lage_voll_c1_1219 le corrige („Schichten prüfen“) */}
      </div>{fuenfFragenDazu({ kopf: k, liste, glieder, gelesen: lageGelesen, entscheidung: (v) => entscheidung(v, { jetzt: q.jetzt }) })}{/* C3 n°70 L1 (concept:v2_fuenf_fragen_1220 ; AUS : null) */}

      <div className="v2l-raster">
        <div className="v2e-karte" data-v2l-einsaetze="">
          <div className="v2l-kopf"><h3>{tt("Einsätze")}</h3>{quellenPruefenDazu(alle, setWahl, { gelesen: lageGelesen })}<span className="v2e-leise" data-v2l-gesamt="">{lageGelesen ? liste.gesamt : tt("nicht gelesen")} · {tt(MODI.find((m) => m.key === modus).text)}</span>{lk.knopf}</div>
          {liste.leer ? <p className="v2l-leer">{tt(q.ungelesen === "Stammdaten" ? "Einsätze nicht beurteilt: Die Mitarbeiter sind gerade nicht geladen." : !lageGelesen ? "Einsätze nicht gelesen: der Wochenplan ist noch nicht geladen." : modus === "festgestellt" ? "Noch kein Einsatz begonnen in diesem Umfang." : "Kein Einsatz in diesem Umfang.")}</p> : null}
          {lk.karte ? lk.ansicht(liste, { gewaehlt, waehle: setWahl }) : liste.gruppen.map((g) => (
            <div key={g.key} className="v2l-gruppe" data-gruppe={g.key}>
              <h4>{tt(g.text)} <span className="v2l-zahl" data-v2l-zaehler={g.key}>{lageGelesen ? (g.gemessen === false ? tt("nicht gemessen") : g.eintraege.length) : tt("nicht gelesen")}</span></h4>
              {g.eintraege.map((v) => (
                <button key={v.id} type="button" className="v2l-zeile" aria-pressed={!!gewaehlt && gewaehlt.id === v.id} data-geste="v2l-einsatz" data-verdikt={v.id} onClick={() => setWahl(v.id)}>
                  <VerdiktChip v={v} />
                  <span><b>{tt("Baustelle")} {v.baustelle}</b><small>{[v.tag, v.team && tt(v.team)].filter(Boolean).join(" · ")}</small>{komplettZeileDazu(v, { einsaetze, jetzt: q.jetzt })}</span>
                  <span className="v2e-id" {...kennungAttr(v.id)}>{kennungText(kennungTextOhne(v.kurz))}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
        <aside className="v2l-volet" aria-label={tt("Ausgewählte Entscheidung")} data-v2l-volet={e ? e.id : ""}>
          <p className="v2e-ueber">{tt("Ausgewählte Entscheidung")}</p>
          {e ? <>
            <div className="v2e-reihe"><VerdiktChip v={{ id: e.id, zustand: e.zustand }} /><b>{tt("Baustelle")} {e.ort}</b><span className="v2e-id" {...kennungAttr(e.id)}>{kennungText(kennungTextOhne(e.kurz))}</span></div>
            <dl className="v2l-dl">
              <dt>{tt("Zeit")}</dt><dd>{e.zeit || tt("nicht gelesen")}</dd>
              <dt>{tt(e.rolleTitel || "Offene Rolle")}</dt><dd>{tt(e.rolle)}</dd>
              <dt>{tt("Zeit bleibt")}</dt><dd data-v2l-frist="">{tt(e.frist)}</dd>
              <dt>{tt("Zuständig · Vertretung")}</dt><dd>{tt(e.zustaendig)}</dd>
              <dt>{tt("Reihenfolge")}</dt><dd>{tt(e.regel || "—")}</dd>
            </dl>{zuPruefenAn() && gewaehlt && gewaehlt.weg ? <p className="v2e-leise" data-v2l-weg="">{tt("Lösungsweg")}: {tt(gewaehlt.weg)}</p> : null}{/* C3 n°70 L2 (AUS : rien) */}
            {e.gruende.length ? <details><summary>{tt("Warum?")} ({e.gruende.length})</summary><ul>{e.gruende.map((x) => <li key={x}>{tt(x)}</li>)}</ul></details> : null}
            {quellenVolet(eq, stempelDazu(eq, { kopie: q.kopie }), <><div className="v2e-quellen">{eq.map((x) => <span key={x.k} className="v2e-chip" data-gelesen={x.s === "gelesen" ? "ja" : "nein"}>{tt(x.k)}: {tt(x.s)}</span>)}</div>{stempelDazu(eq, { kopie: q.kopie })}</>)}{/* K-LAGE-CSS : sources repliées (css:v2_lage_seite_1221) ; eq = sans doublon (fix:v2_lage_quellen_doppelt_1221) ; AUS : l'élément d'avant, à l'octet */}{komplettVoletDazu({ v: gewaehlt, einsaetze, jetzt: q.jetzt, dossierAn, setDossier, onGehZu })}
            {dossierAn ? <div className="v2e-reihe"><button type="button" className="v2e-knopf" data-haupt="" aria-expanded={dossier} data-geste="v2l-varianten" onClick={() => setDossier(!dossier)}>{tt(dossier ? "Varianten schließen" : "Varianten öffnen")}</button></div> : null}
          </> : <p className="v2l-leer">{tt("Kein Einsatz ausgewählt.")}</p>}
        </aside>
      </div>
      {dossier && dossierAn ? <V2Dossier zu={() => setDossier(false)} /> : null}

      <div className="v2e-karte">
        <h3>{tt("Kennzahlen")}</h3>{stempelDazu({ Wochenplan: (q.quellen || {}).Wochenplan || "nicht gelesen" }, { kopie: q.kopie })}
        <div className="v2l-kz">{kz.map((x) => <div key={x.key} data-v2l-kz={x.key}><span className="v2e-leise">{tt(x.name)}</span><b>{tt(x.wert)}</b>{x.basis ? <small>{tt(x.basis)}</small> : null}</div>)}</div>{rueckkehrBlock(q)}
        <h3>{tt("Kette der Stunde")}</h3>
        <ol className="v2l-kette">{glieder.map((g) => (
          <li key={g.nr} className="v2l-glied" data-glied={g.nr} data-gemessen={g.gemessen ? "ja" : "nein"}><span>{g.nr} · {tt(g.label)}</span><b>{tt(g.wert)}</b>{g.zusatz ? <span>{tt(g.zusatz)}</span> : null}</li>))}</ol>
        <h3>{tt("Zeitleiste")}</h3>
        <div className="v2l-leiste" role="list">{leiste.map((h) => (
          <div key={h.key} role="listitem" data-key={h.key} data-gelesen={h.gelesen ? "ja" : "nein"} title={tt(h.genau)}><span>{tt(h.text)}</span><b>{h.zeile ? tt(h.zeile) : h.anzahl == null || !lageGelesen ? tt("nicht gelesen") : `${h.anzahl} ${tt(h.anzahl === 1 ? "Einsatz" : "Einsätze")}`}</b></div>))}</div>
        <details className="v2l-ex" data-v2l-experte=""><summary>{tt("Experte")}</summary>
          <dl className="v2l-dl"><dt>{tt("Version")}</dt><dd data-v2-rechnung={ex.rechnungId}>{tt(ex.version)}</dd><dt>{tt("Fenster")}</dt><dd>{datumDe(ex.fenster)}</dd><dt>{tt("Stand")}</dt><dd>{schalterAn("fix:lage_voll_datum_1219") ? anzeigeDatum(ex.stand) : datumDe(ex.stand)}</dd></dl>
          <p className="v2e-leise">{tt("Angewandte Regeln")}</p><ul>{ex.regeln.map((r) => <li key={r}>{tt(r)}</li>)}</ul>
          {ex.quellen.length ? <><p className="v2e-leise">{tt("Quellen")}</p><div className="v2e-quellen">{ex.quellen.map((x) => <span key={x.k} className="v2e-chip" data-gelesen={x.s === "gelesen" ? "ja" : "nein"}>{tt(x.k)}: {tt(x.s)}</span>)}</div></> : null}
          <p className="v2e-leise">{tt("Objekte der Rechnung")}</p><ul>{ex.objekte.map((o) => <li key={o}>{o}</li>)}</ul>{vertragFelderZeile(q)}
        </details>{glossarDazu()}
      </div>
    </section>
  );
}

/** Monté par V2LageKopf (clés AN). Les chiffres de la Lage : leitstandRechnen (kette, einsaetze), comme le haut de Lage. */
export function V2LageVoll({ lage, heute, onGehZu = null }) {
  const stand = useLaufRuhig(useAppStand(), heuteIso());   // (fix:v2_wochenplan_selbst_1221 : lu AVANT r — un nouveau relais relit la porte de confirmation ; AUS : même r)
  const r = useMemo(() => { if (lage == null) return null; try { return ohneUngeleseneBestaetigung(lage); } catch { return null; } }, [lage, stand]);   // T4 : le résultat déposé par l'hôte ; R2 I161b (AUS : même objet) ; sans hôte : rien de mesuré
  const an = v2EchteDatenAn(); lageFuerTafelMelden(lage);   // C2-NICHT-GELESEN P2 : la Tafel lit la même semaine (AUS : rien)
  const leser = useLeser();   // V2-RACCORD 4g : la Lage passe le filtre des droits (sicht.js), relue quand la table change
  const selbst = useSelbstStand(stand, leser);   // fix:v2_selbst_lesen_1219 AN, sans plan : l'état des sources lues par la V2 elle-même (AUS : null)
  const quelle = useMemo(() => datenWahl({
    an: () => an,
    fiktiv: () => ({ verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: KOPIE_STAND, kopf: null, quellen: {} }),
    echt: () => { const tag = heuteIso(); const l = v2LageFuerLeser(stand, { heute: tag, leser }); const jetzt = Math.floor(Date.now() / 60000);
      const w = lageWidersprueche({ stand, zeiten: appStandZeiten(), leser, jetzt }); return { verdikte: verdikteOhneAbwesende(l.verdikte, w), kopie: false, jetzt, bis: null, stand: l.kopf ? l.kopf.datum : null, kopf: l.kopf, quellen: (selbst && selbstQuellen(selbst, leser, { heute: tag })) || l.quellen || {}, ...(w ? { widerspruch: w } : {}), ...vertragFelderDazu(l), ...rueckkehrDazu(l) }; },
  }).daten, [an, stand, leser, selbst]); if (quelle && !quelle.kopie && ohnePersonen(stand)) { quelle.verdikte = []; quelle.ungelesen = "Stammdaten"; }   // C4 23.12 : ohne Mitarbeiter kein Urteil (quelle gehört nur dieser Anzeige)
  return <LageVollAnsicht quelle={quelle} kette={r ? r.kette : null} einsaetze={r && Array.isArray(r.einsaetze) ? r.einsaetze : null} heute={heute} onGehZu={onGehZu} dossierAn={v2SichtbarFuerIch(V2_ECRAN_DOSSIER)} profil={leser && leser.profil} />;
}
