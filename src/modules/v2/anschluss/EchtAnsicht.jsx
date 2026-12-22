// ============================================================
//  V2 · ANSCHLUSS · EchtAnsicht.jsx (plan 1217, V2-RACCORD LOT 4) — LES ÉCRANS V2 SUR LES DONNÉES RÉELLES.
//  Clé concept:v2_echte_daten_1217 (AUS : rien de ceci n'est rendu ni calculé ; chaque écran garde sa copie fictive).
//  Chaque écran de v2/ansicht choisit par `datenWahl` (ligne existante complétée) entre sa copie et la vue d'ici :
//   · Lage : `useV2Verdikte` — les verdicts réels de la semaine ;
//   · Wochenplan : `EchtWochenplan` — une ligne par Schicht, postes, verdict ;
//   · Dossier 17.2 : `EchtDossier` — chaque personne planifiée deux fois au même moment ;
//   · Vergleich : `EchtVergleich` — P0 le plan lu, P1 avec une Verstärkung fictive par poste ouvert ;
//   · Krise : `EchtKrise` — ce qui manque, ce que cela pèse, les deux plans, le repli.
//  Données : l'état déposé par le relais du Wochenplan (appStand.js) ; calculs : echt.js (moteurs V2 en prod).
//  Lecture seule : aucun bouton n'écrit, n'envoie, ne réserve ni n'affecte.
// ============================================================
import { useMemo, useState } from "react"; import { fallStart } from "../ansicht/warum/adresse.js"; import { useDossierWarum } from "../ansicht/dossierwarum/useDossierWarum.jsx";   // K-DOSSIER-WARUM (concept:v2_dossier_warum_1219 ; AUS : null, le Wochenplan d'avant)
import { tt } from "../../../i18n.js"; import { bueroTextFuer, vertretungHoeren, vertretungStand, vertretungErlaubtAn } from "./vertretungErlaubt1221.js"; import { useSyncExternalStore as p3Abo } from "react";   /* fix:v2_vertretung_nicht_erlaubt_1221 (AUS : le texte tel quel) */   /* R2 (19.12, COORD) : la fonction dans son écriture officielle « 100 SI » (funktionR2, echt.js) */
import { V2Stil, NeuMarke, VerdiktChip, VerdiktBlock } from "../ansicht/Teile.jsx"; import { datumDe } from "../ansicht/datum1219.js";   /* fix:v2_r2_datum_1219 (AUS : la valeur inchangée) */
import { datenWahl, v2EchteDatenAn } from "./schalter.js";
import { echteVerdikte, echterPlan, echteDoppelbelegungen, echterVergleich, echteKrise, funktionR2 } from "./echt.js"; import { heuteVerdikte } from "./heuteDatiert.js"; import { appStandZeiten } from "./appStand.js";
import { QuellenBand, useAppStand, heuteIso, Verweigert } from "./QuellenBand.jsx"; import { quellenUnten } from "../ansicht/quellenUnten1221Punkt.js";   /* C2-QUELLEN-UNTEN : css:v2_quellen_unten_1221 (AUS : l'élément tel quel) */
import { useLeser } from "./leserHook.js"; import { mitRechten } from "../ansicht/mzRechte/rechteUngelesen.js";   // c3 mz01 (fix:v2_mz_rechte_ungelesen_1219, AUS : même objet) : droits non lus → « nicht gelesen », hors V2MeinZwilling (épinglé)
import { verdikteSicht, planSicht, doppeltSicht, vergleichSicht, kriseSicht } from "./sicht.js";   // LOT 4e : tout passe par le filtre de droits
import { MitFortschritt } from "./Fortschritt.jsx"; import NeueBaustelleKarte from "../ansicht/teamEcran1219/NeueBaustelleKarte.jsx";   // K-TEAM-ECRAN (C3 19.12) : concept:v2_team_ecran_1219 AUS → null, rien calculé ni rendu
import { SignalMarken } from "./SignalMarken.jsx"; import SeitSimulation from "./SeitSimulation.jsx"; import { v2ExperteAn } from "../ansicht/experte/schalter.js"; import { Experte } from "../ansicht/experte/Experte.jsx"; import { lauf } from "./echt.js"; import { bestandDazu } from "./bestandHost.jsx";   /* K-R48 : stock commun (concept:v2_bestand_gemeinsam_1219, AUS : null) */   // V2-MZ Lot C·D (concept:v2_warum_1218, AUS : null) ;   // R4 : les quatre gestes du signal V2 de la Schicht (clé AUS : rien)   // K-EXPERTE (concept:v2_experte_1219 ; AUS : rien de rendu, rien de calculé)

/** Lage : les verdicts réels (clé AN) ou la copie (`fiktiv`, clé AUS : exactement l'appel d'avant). */
export function useV2Verdikte(fiktiv, { heute = null, runde = 0, voll = false, heuteWoche = false } = {}) {   // pose l (V2MeinZwilling) : jour lu, « Erneut prüfen », choix entier ; défauts = l'appel d'avant
  const stand = useAppStand();
  const an = v2EchteDatenAn();
  const L = useLeser();
  return useMemo(() => { void runde; const rechnen = (s) => (L.darf.plan ? verdikteSicht(echteVerdikte(s, { heute: heute || heuteIso() }), L) : []); let hw = null; const w = datenWahl({ an: () => an, fiktiv, echt: () => (heuteWoche ? (hw = heuteVerdikte(stand, heute || heuteIso(), L, rechnen, { am: appStandZeiten().weeks })).daten : rechnen(stand)) }); const w2 = hw && hw.grund && w.echt ? { ...w, grund: hw.grund } : w; return voll ? (w2 && w2.daten != null ? mitRechten(w2, L) : w2) : w2.daten; }, [an, stand, fiktiv, L, heute, runde, voll, heuteWoche]);   // V2-MZ Lot C·E (E1-396) : `heuteWoche` (Mein Zwilling, clé concept:v2_warum_1218) — jamais la semaine d'un autre écran sous « heute »
}

const Leer = ({ text }) => <p className="v2e-leise" data-v2-leer="">{tt(text)}</p>;

export function EchtWochenplan() {
  const stand = useAppStand();
  const L = useLeser(); p3Abo(vertretungHoeren, vertretungStand, vertretungStand);   // fix:v2_vertretung_nicht_erlaubt_1221 : la ligne du Büro suit le refus du serveur
  const d = useMemo(() => planSicht(L.darf.plan ? echterPlan(stand, { heute: heuteIso() }) : null, L), [stand, L]);
  const [auf, setAuf] = useState(() => fallStart((d.zeilen || []).map((x) => [x.id, x.verdikt && x.verdikt.id]))); const D = useDossierWarum({ zeilen: d.zeilen || [], auf, setAuf, von: d.von, bis: d.bis });   // V2-MZ Lot C2 : lien ?v2fall= (concept:v2_warum_1218 ; AUS : null) ; K-DOSSIER-WARUM (concept:v2_dossier_warum_1219 ; AUS : null)
  const z = auf ? d.zeilen.find((x) => x.id === auf) : null; if (d.buero && !d.buero.gelesen && (Object.prototype.hasOwnProperty.call(d.buero, "p3Text") || vertretungErlaubtAn())) { if (!Object.prototype.hasOwnProperty.call(d.buero, "p3Text")) Object.defineProperty(d.buero, "p3Text", { value: d.buero.text }); d.buero.text = bueroTextFuer(d.buero.p3Text); }   // fix:v2_vertretung_nicht_erlaubt_1221 : « Büro: … nicht erlaubt » sous refus (AUS : rien touché)
  return (
    <section className="v2e" aria-label={tt("Wochenplan · Verdikte")} data-anker="v2.wochenplan.band" data-echt="">
      <V2Stil />
      <div className="v2e-karte v2e-neu">
        <NeuMarke />
        <div className="v2e-stapel" style={{ gap: ".25rem" }}>
          <p className="v2e-ueber">{tt("Wochenplan · Verdikt je Schicht")}</p>
          <h3>{d.von ? datumDe(`${d.von} – ${d.bis}`) : tt("Keine Woche gelesen")}</h3>
        </div>
        {quellenUnten(<QuellenBand />)}{/* C2-QUELLEN-UNTEN 1/4 (css:v2_quellen_unten_1221 ; AUS : l'élément tel quel) */}
        {d.verweigert ? <Verweigert L={L} /> : d.zeilen.length ? (
          <div className="v2e-scroll">
            <table className="v2e-plan" data-tabelle="wochenplan-v2-echt">
              <thead><tr><th scope="col">{tt("Schicht · Posten · Verdikt")}</th></tr></thead>
              <tbody>{d.zeilen.map((r) => (
                <tr key={r.id} data-engagement={r.id}>
                  <td>
                    <b style={{ display: "block", marginBottom: ".25rem" }}>{r.baustelle} · {r.zeit}</b>
                    {r.posten.map((p) => <span key={p.key} className="v2e-slot" {...(p.wer ? {} : { "data-offen": "" })}>{funktionR2(p.funktion)} · {p.wer || tt("offen")}</span>)}
                    <VerdiktChip v={r.verdikt} onClick={() => setAuf(auf === r.id ? null : r.id)} offen={auf === r.id} />
                  </td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <Leer text="In dieser Woche ist keine Schicht mit Uhrzeit geplant." />}
        {z && z.verdikt ? (
          <VerdiktBlock v={z.verdikt} titel={`${z.baustelle} · ${z.zeit}`}>
            <span className="v2e-id" data-v2-kennung={z.verdikt.id} />{/* R2 R-3 (19.12) : plus de « Dieselbe Kennung wie in der Lage » à l'écran ; SELBST (19.12) : la Kennung seulement en attribut, jamais en texte */}
            {z.verdikt.v1 ? <p className="v2e-leise" data-v2-v1="">{tt(z.verdikt.v1)}</p> : null}
            <SignalMarken stand={stand} engagementId={z.id} profil={L.profil} />{D ? D.knopf(z) : null}{v2ExperteAn() ? <Experte l={lauf(stand, { heute: heuteIso() })} engagementId={z.id} zeiten={appStandZeiten()} jetzt={Math.floor(Date.now() / 60000)} L={L} funktion={funktionR2} /> : null}
          </VerdiktBlock>
        ) : d.zeilen.length && !d.verweigert ? <p className="v2e-leise">{tt("Tippe ein Verdikt an: Grund und Quellen.")}</p> : null}{D ? D.ansicht : null}
        {d.buero && d.buero.verdikte && d.buero.verdikte.length ? (
          <details data-v2-buero="">
            <summary>{tt("Büro · Funktion je Tag")}</summary>
            <div className="v2e-stapel">{d.buero.verdikte.map((v) => <p key={v.id} className="v2e-leise" data-zustand={v.zustand}>{v.tag} · {tt(v.team)}: {tt(v.zeile)}</p>)}</div>
          </details>
        ) : d.buero && d.buero.text ? <p className="v2e-leise" data-v2-buero="">{tt(d.buero.text)}</p> : null}<NeueBaustelleKarte stand={stand} L={L} />{/* K-TEAM-ECRAN (C3 19.12) : AUS → null */}{bestandDazu()}
      </div>
    </section>
  );
}

function DossierInhalt({ zu = null }) {
  const stand = useAppStand();
  const L = useLeser();
  const d = useMemo(() => doppeltSicht(echteDoppelbelegungen(stand, { heute: heuteIso() }), L), [stand, L]);
  return (
    <section className="v2e" aria-label={tt("Zwei Baustellen, ein Mitarbeiter")} data-anker="v2.dossier.172" data-echt="">
      <V2Stil />
      <div className="v2e-karte v2e-neu" data-held="">
        <NeuMarke />
        <p className="v2e-ueber">{tt("Zwei Baustellen, ein Mitarbeiter · echte Woche")}</p>
        <h2>{tt(d.faelle.length ? "Wer ist zur selben Zeit zweimal eingeplant?" : (d.quellen || {}).Wochenplan === "gelesen" ? "Niemand ist zur selben Zeit zweimal eingeplant." : "Doppelbelegungen: nicht gelesen")}</h2>{/* R2 R-7 (19.12) : « niemand » seulement sur une semaine LUE */}
        {quellenUnten(<QuellenBand />)}{/* C2-QUELLEN-UNTEN 2/4 (css:v2_quellen_unten_1221 ; AUS : l'élément tel quel) */}
        {zu ? <div className="v2e-reihe"><button type="button" className="v2e-knopf" data-klein="" onClick={zu}>{tt("Dossier schließen")}</button></div> : null}
      </div>
      {d.faelle.map((f) => (
        <div key={`${f.ressourceId}|${f.zeit}`} className="v2e-karte" data-doppelt={f.ressourceId}>
          <h3>{f.person} · {f.zeit}</h3>
          <p>{tt("Baustellen")}: {f.baustellen.join(" · ")}</p>
          <div className="v2e-ergebnis" data-ton={f.antwort === "nein" ? "gefahr" : "warn"} data-ergebnis={f.antwort}><p><b>{tt(f.satz)}</b></p></div>
          <details><summary>{tt("Verdikte im Einzelnen")}</summary>
            <div className="v2e-stapel">{f.verdikte.map((v) => <VerdiktBlock key={v.id} v={v} titel={`${v.baustelle} · ${v.tag}`} />)}</div>
          </details>
        </div>
      ))}
      <p className="v2e-leise">{tt("Niemand wurde gefragt, niemand eingeteilt. Die Entscheidung bleibt im Wochenplan.")}</p>
    </section>
  );
}

function VergleichInhalt() {
  const stand = useAppStand();
  const L = useLeser();
  const r = useMemo(() => vergleichSicht(echterVergleich(stand, { heute: heuteIso() }), L), [stand, L]);
  const ZEILEN = [
    ["Verdikt", (v) => <span className="v2e-stapel" style={{ gap: ".25rem" }}><VerdiktChip v={v} /><small className="v2e-leise">{tt(v.grund)}</small></span>],
    ["Std. möglich, wenn bestätigt", (v) => <b>{v.stunden}</b>],
    ["Teams vollständig", (v) => v.teams],
    ["Posten besetzt", (v) => v.posten],
    ["Änderung", (v) => tt(v.zusatz)],
    ["Kosten", () => <span className="v2e-ng">{tt("nicht gemessen")}</span>],
  ];
  return (
    <section className="v2e" aria-label={tt("Varianten vergleichen")} data-anker="v2.vergleich" data-echt="">
      <V2Stil /><SeitSimulation stand={stand} L={L} heute={heuteIso()} />
      <div className="v2e-karte v2e-neu" data-held="">
        <NeuMarke />
        <p className="v2e-ueber">{tt("Vergleich · echte Woche")}</p>
        <h2>{tt("Welche Variante trägt?")}</h2>
        {quellenUnten(<QuellenBand />)}{/* C2-QUELLEN-UNTEN 3/4 (css:v2_quellen_unten_1221 ; AUS : l'élément tel quel) */}
      </div>
      <div className="v2e-karte v2e-vgl-tabelle" data-ansicht="tabelle">
        <div className="v2e-scroll"><table data-tabelle="vergleich">
          <thead><tr><th scope="col" />{r.varianten.map((v) => <th key={v.id} scope="col" data-variante={v.id}>{tt(v.name)}</th>)}</tr></thead>
          <tbody>{ZEILEN.map(([titel, f]) => <tr key={titel}><th scope="row">{tt(titel)}</th>{r.varianten.map((v) => <td key={v.id}>{f(v)}</td>)}</tr>)}</tbody>
        </table></div>
      </div>
      <div className="v2e-vgl-karten" data-ansicht="karten">
        {r.varianten.map((v) => (
          <div key={v.id} className="v2e-karte" data-variante={v.id}>
            <h3>{tt(v.name)}</h3>
            {ZEILEN.map(([titel, f]) => <div key={titel} className="v2e-vgl-zeile"><span className="v2e-leise">{tt(titel)}</span><span>{f(v)}</span></div>)}
          </div>
        ))}
      </div>
      <p className="v2e-leise">{tt("Für Verstärkung kennt die App keinen Preis: „nicht gemessen“, nie geschätzt. Josan bucht und teilt nie selbst ein.")}</p>
    </section>
  );
}

function KriseInhalt() {
  const stand = useAppStand();
  const L = useLeser();
  const k = useMemo(() => kriseSicht(echteKrise(stand, { heute: heuteIso() }), L), [stand, L]);
  const [planId, setPlanId] = useState("P0");
  const p = k.plaene[planId];
  return (
    <section className="v2e" aria-label={tt("Krise · echte Woche")} data-anker="v2.krise" data-echt="">
      <V2Stil /><SeitSimulation stand={stand} L={L} heute={heuteIso()} />
      <div className="v2e-karte v2e-neu" data-held="">
        <NeuMarke />
        <p className="v2e-ueber">{tt("Szenarien · echte Woche")}</p>
        <h2>{tt(k.titel)}</h2>
        <p className="v2e-kopie" role="note">{tt("Simulation · keine Änderungen am Einsatzplan")}</p>
        {quellenUnten(<QuellenBand />)}{/* C2-QUELLEN-UNTEN 4/4 (css:v2_quellen_unten_1221 ; AUS : l'élément tel quel) */}
      </div>
      <div className="v2e-raster" data-zwei="">
        <div className="v2e-karte"><h3>{tt("Was fehlt")}</h3>
          <div className="v2e-stapel">{k.ereignisse.map((e) => <div key={e.text} className="v2e-ergebnis" data-ton={e.art === "fehlt" ? "gefahr" : "warn"}><p>{tt(e.text)}</p></div>)}</div>
        </div>
        <div className="v2e-karte"><h3>{tt("Was das bedeutet")}</h3>
          {k.bedeutung.map((z) => <div key={z.was} className="v2e-vgl-zeile"><span>{tt(z.was)}</span><b>{z.wert}</b></div>)}
        </div>
      </div>
      <div className="v2e-karte v2e-neu" data-anker="v2.krise.plaene">
        <NeuMarke />
        <div className="v2e-reihe" style={{ justifyContent: "space-between" }}><h3>{tt("Zwei Pläne")}</h3>
          <div className="v2e-wahl" role="group" aria-label={tt("Plan")}>{Object.keys(k.plaene).map((id) => <button key={id} type="button" aria-pressed={planId === id} data-plan={id} onClick={() => setPlanId(id)}>{id}</button>)}</div>
        </div>
        <p className="v2e-reihe"><b>{tt(p.name)}</b><VerdiktChip v={p} /></p>
        <div className="v2e-vgl-zeile"><span>{tt("Teams vollständig")}</span><span>{p.teams}</span></div>
        <div className="v2e-vgl-zeile"><span>{tt("Std. möglich, wenn bestätigt")}</span><b>{p.stunden}</b></div>
        <div className="v2e-vgl-zeile"><span>{tt("Kosten")}</span><span className="v2e-ng">{tt("nicht gemessen")}</span></div>
        <p className="v2e-leise">{tt(p.zusatz)} · {tt(p.grund)}</p>
        <p className="v2e-leise" data-rueckfall=""><b>{tt("Rückfall")}:</b> {tt(k.rueckfall)}</p>
      </div>
    </section>
  );
}

/** LOT 7 : grande semaine → calcul par étapes avec progression (Fortschritt.jsx). */
/** LOT 4e : sans droit plan, rien n'est calculé ni montré (pas même la bande de calcul). */
function MitRecht({ titel, anker, children }) {
  const L = useLeser();
  if (L.darf.plan) return children();
  return <section className="v2e" aria-label={tt(titel)} data-anker={anker} data-echt="" data-v2-verweigert=""><V2Stil /><div className="v2e-karte"><Verweigert L={L} /></div></section>;
}

export function EchtDossier({ zu = null } = {}) {
  return <MitRecht titel="Zwei Baustellen, ein Mitarbeiter" anker="v2.dossier.172">{() => <MitFortschritt titel="Zwei Baustellen, ein Mitarbeiter" anker="v2.dossier.172">{() => <DossierInhalt zu={zu} />}</MitFortschritt>}</MitRecht>;
}

export function EchtVergleich() {
  return <MitRecht titel="Vergleich" anker="v2.vergleich">{() => <MitFortschritt titel="Vergleich" anker="v2.vergleich">{() => <VergleichInhalt />}</MitFortschritt>}</MitRecht>;
}

export function EchtKrise() {
  return <MitRecht titel="Krise" anker="v2.krise">{() => <MitFortschritt titel="Krise" anker="v2.krise">{() => <KriseInhalt />}</MitFortschritt>}</MitRecht>;
}
