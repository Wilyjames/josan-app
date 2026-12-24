// ============================================================
//  Z1 · lot F2B (13.12.2026) — LES ONGLETS « GLIEDER » ET « VERGLEICH » DU REGLER, EN PREMIUM (clé
//  zwilling:leitstand_voll_1213 ; kit src/modules/zwillingRegler/premium/, D1).
//   · Glieder : la cinquième boucle en tête (prévision contre Ist, facteur appris, nouveau Soll général proposé — rien ne
//     s'applique seul : un bouton, la Leitung décide), puis chaque maillon en carte : Ist, Soll, atteignable, ses
//     paramètres (Fristen) et ses EFFETS CROISÉS MESURÉS (taux de transmission de l'historique, lernen.js#querwirkung).
//   · Vergleich : deux scénarios côte à côte, sept sortes (Personal fällt aus, Baustelle fällt aus, Büro fehlt, Funktion im
//     Ablauf fehlt, Machbarkeit der Woche, Einstellung testen, ou un scénario enregistré) dans le simulateur commun
//     (simulator.js#simulierenGemeinsam : le serveur borne et dit les profils touchés) ; « Als Übung speichern ».
//  Grand écran (2560 × 1080) : grilles qui remplissent la largeur (auto-fill) ; 390 : une colonne. Jetons de l'app seuls.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { berlinTag, dayDate, isoDay } from "../../../lib/dates.js";
import { BUERO_PROFILE } from "../stand.js";
import { GLIEDER } from "../stundenKette.js";
import { fristGefunden } from "./fristenWirken.js";
import { anteileAusHistorie, sollJeGliederVoll, ketteVoll } from "./kette.js";
import { useLeitstandDaten, leitstandPorten, refusText } from "./laden.js";
import { SIM_ARTEN, SIM_ARTEN_Q6, EINSTELLUNG_ELEMENTE, SERVER_ART, serverEingaben, simulierenGemeinsam, vorschauZeilen, vergleichen, UEBUNG_SATZ } from "./simulator.js"; import { simModus, alsUebung } from "./uebungswelt.js";
import { FRISTEN_KATALOG } from "./fristenWirken.js";
import { zeitraumFenster } from "./ausnahmen.js";
import { lernenMonat, querwirkung } from "./lernen.js";
import { f2bLernenLeser, f2bZusatz } from "./szeneF2b.js";
import { q6An } from "../q6/schalter.js";   // Q6 l.209 (HF3, fusion F2B) : effets mesurés par Stellschraube et rejeu sur 4 semaines (AUS : rien)
import { wirkungGemessen } from "../q6/wirkung.js";
import { WirktAuf } from "../q6/WirktAuf.jsx"; import { wirkungDatumAn } from "../q6/wirkungDatum.js"; import { QUER_WORTE, querStdSatz } from "../q6/WirktAufDatiert.jsx";
import { HebelRejeu } from "../q6/HebelRejeu.jsx";
import { q1SollOptionen } from "../q1Konzept/rechnen.js";   // Q1 batch ① (zwilling:q1_konzept_1213, fusion F2B) ; AUS : {}
import { q2An } from "../q2/schalter.js"; import { sollDatum, sollDatumText } from "../q2/sollDatum.js";   // Z1 Q2 ligne 61 (fusion F2B)
import WeitereStellschrauben from "./WeitereStellschrauben.jsx";   // HF1 ligne 12 (fusion F2B)
import { Zp, ZpKarte, ZpKopf, ZpZahlen, ZpZahl, ZpErst, ZpAktion, ZpListe, ZpZeile, ZpStatus, ZpLeer, ZpFehler, ZpMeldung, ZpFuss } from "../premium/Teile.jsx"; import { glossarWort } from "../../../lib/kohaerenz1216.js"; /* C4 (hotfix:glossar_1216) ; AUS : tel quel */ import { planspielRechteAn } from "../../../lib/planspielRecht1223.js"; import NurAnsehen from "../NurAnsehen.jsx";

const zahl = (x, n = 1) => (x == null ? null : new Intl.NumberFormat("de-DE", { maximumFractionDigits: n }).format(x));
const pz = (a) => (a == null ? null : zahl(a * 100));
const profilName = (p) => DROLE_LABEL[p] || p;
const EINZAHL = Object.freeze({ werktage: "Werktag", tage: "Tag", stunden: "Stunde" });
const MEHRZAHL = Object.freeze({ werktage: "Werktage", tage: "Tage", stunden: "Stunden" });
const einheitText = (n, e) => tt(Number(n) === 1 ? EINZAHL[e] || e : MEHRZAHL[e] || e);
const QK = Object.freeze({ leitung: "von der Leitung", vertrag: "aus dem Vertrag", fristen: "aus Fristen", gesamt: "aus dem Gesamt-Soll", historie: "bester gehaltener Wert", start: "Startwert" });

// la mise en page : des grilles qui remplissent la largeur (jetons de l'app ; aucune couleur propre)
const F2B_CSS = `
.f2b-oben{display:grid;gap:16px;grid-template-columns:minmax(0,1fr);align-items:stretch}
.f2b-raster{display:grid;gap:16px;grid-template-columns:minmax(0,1fr);align-items:stretch}
@container zp (min-width:720px){.f2b-raster{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container zp (min-width:1100px){.f2b-raster{grid-template-columns:repeat(3,minmax(0,1fr))}.f2b-oben{grid-template-columns:minmax(0,3fr) minmax(0,2fr)}}
@container zp (min-width:2000px){.f2b-raster{grid-template-columns:repeat(6,minmax(0,1fr))}}
.f2b-vergleich{display:grid;gap:16px;grid-template-columns:minmax(0,1fr);align-items:start}
.f2b-wahlen{display:flex;flex-direction:column;gap:16px;min-width:0}
@container zp (min-width:1100px){.f2b-vergleich{grid-template-columns:minmax(0,2fr) minmax(0,3fr)}}
.f2b-wahl{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none;min-width:0}
.f2b-wahl .zp-aktion[aria-pressed=true]{background:var(--tinte);color:var(--flaeche);border-color:var(--tinte)}
.f2b-wirkung{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none}
.f2b-tabelle{display:grid;grid-template-columns:minmax(0,1.7fr) repeat(3,minmax(0,1fr));column-gap:12px;min-width:0}
.f2b-tabelle>*{padding:10px 0;border-top:1px solid var(--linie-weich);font-variant-numeric:tabular-nums;overflow-wrap:anywhere;min-width:0}
.f2b-tabelle>.f2b-k{border-top:0;font-size:var(--fs-xs);font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--tx-muted)}
.f2b-tabelle>.f2b-r{text-align:right}
.f2b-tabelle b[data-ton=gut]{color:var(--st-ok)}
.f2b-tabelle b[data-ton=schlecht]{color:var(--st-gefahr)}
@media (max-width:480px){.f2b-tabelle{grid-template-columns:minmax(0,1.3fr) repeat(3,minmax(0,1fr));column-gap:8px}}
`;
const F2bStil = () => <style>{F2B_CSS}</style>;

// ------------------------------------------------------------
//  LA CINQUIÈME BOUCLE
// ------------------------------------------------------------
export function LernenKarte({ lernen, darf = false, onSoll = null, laeuft = false }) {
  if (!lernen) return <ZpKarte held anker="zwilling.regler.lernen"><ZpKopf marke={tt("Fünfte Schleife · lernt jeden Monat")} titel={tt("Prognose gegen Wirklichkeit")} /><ZpLeer ungemessen titel={tt("Wird gelesen …")} /></ZpKarte>;
  if (lernen.fehler) return <ZpKarte held anker="zwilling.regler.lernen"><ZpKopf marke={tt("Fünfte Schleife · lernt jeden Monat")} titel={tt("Prognose gegen Wirklichkeit")} /><ZpFehler text={tt(refusText(lernen))} /></ZpKarte>;
  const g2 = lernen.glieder.find((g) => g.nr === 2) || {};
  const held = g2.fehler != null ? pz(g2.fehler) : null;
  return (
    <ZpKarte held anker="zwilling.regler.lernen">
      <ZpKopf marke={tt("Fünfte Schleife · lernt jeden Monat")} titel={tt("Prognose gegen Wirklichkeit")}
        satz={lernen.wochen.length ? `${tt("Verglichen")}: ${lernen.wochen.length} ${tt(lernen.wochen.length === 1 ? "Woche" : "Wochen")} · ${tt("die Prognose wird vor jeder Woche festgehalten")}` : tt("Die Prognose wird vor jeder Woche festgehalten; nach der Woche vergleicht der Zwilling.")}
        zahl={{ wert: held, einheit: "%", label: tt("Abweichung · Geplant"), ton: held == null ? undefined : g2.fehler > 0.15 ? "warn" : "ok" }} />
      <ZpZahlen label={tt("Abweichung je Glied")}>
        {lernen.glieder.map((g) => (
          <ZpZahl key={g.nr} label={tt(GLIEDER[g.nr - 1].label)} wert={g.fehler == null ? null : pz(g.fehler)} einheit="%"
            ton={g.fehler == null ? undefined : g.fehler > 0.15 ? "warn" : "ok"}
            fuss={g.faktor != null ? `×${zahl(g.faktor, 2)} · ${g.bias > 0 ? tt("zu niedrig") : g.bias < 0 ? tt("zu hoch") : tt("genau")}` : g.wochen ? tt("noch eine Woche zu wenig") : tt("noch kein Vergleich")} />
        ))}
      </ZpZahlen>
      {lernen.sollVorschlag != null ? (
        <ZpErst ueber="Vorschlag des Zwillings" titel={`${tt("Neues Gesamt-Soll")}: ${pz(lernen.sollVorschlag)} %`}
          grund={`${tt("Median der letzten")} ${lernen.sollWochen} ${tt("abgeschlossenen Wochen")} · ${tt("gilt erst, wenn die Leitung es übernimmt")}`}
          knopf={!darf && planspielRechteAn() ? <NurAnsehen /> : <ZpAktion data-geste="lernen-soll" disabled={!darf || laeuft || !onSoll} title={!darf ? tt("Nur die Leitung legt das Soll fest.") : undefined} onClick={() => onSoll && onSoll(lernen.sollVorschlag)}>{tt("Als Gesamt-Soll übernehmen")}</ZpAktion>} />
      ) : <ZpLeer neutral titel={tt("Noch kein neues Gesamt-Soll")} text={tt("Dafür braucht der Zwilling zwei abgeschlossene Wochen mit gemessenem Bilanz-Glied.")} />}
    </ZpKarte>
  );
}

// ------------------------------------------------------------
//  GLIEDER
// ------------------------------------------------------------
export function GliederVoll({ daten, parameter = {}, lesen = null, zuFrist = () => {}, porten = null }) {
  const heute = berlinTag(new Date());
  const { daten: ls } = useLeitstandDaten(heute, { lesen, profil: "regler" });
  const P = useMemo(() => porten || leitstandPorten(), [porten]);
  const [lernRoh, setLernRoh] = useState(null);
  const [meldung, setMeldung] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  useEffect(() => { let lebt = true; (async () => { const l = f2bLernenLeser(); const r = l ? await l() : await P.lernenLesen(); if (lebt) setLernRoh(r); })(); return () => { lebt = false; }; }, [P]);
  const fristen = daten && Array.isArray(daten.fristen) ? daten.fristen : [];
  const anteile = useMemo(() => anteileAusHistorie(ls && ls.historie ? ls.historie.zeilen : []), [ls]);
  const soll = useMemo(() => sollJeGliederVoll(ls && ls.soll ? ls.soll.soll : [], anteile, q1SollOptionen(ls, heute)), [ls, anteile, heute]);   // Q1 #55/195 : rangs 2 et 3 (clé AUS : {})
  const lernen = useMemo(() => (lernRoh == null ? null : lernRoh.fehler ? lernRoh : lernenMonat(lernRoh)), [lernRoh]);
  const darf = planspielRechteAn() ? !!(ls && ls.soll && ls.soll.darf_regeln === true) : !!(daten && daten.darf_regeln === true);   // RECHTE-1223 : le Gesamt-Soll selon la marque de sa lecture
  const uebersicht = useMemo(() => {
    let unter = 0, gemessen = 0, abstand = null, glied = null;
    for (const g of GLIEDER.filter((x) => x.nr > 1)) {
      const w = anteile[g.nr] || []; const s = soll[g.nr];
      if (!w.length || !s) continue;
      gemessen += 1;
      const d = s.wert - w[w.length - 1];
      if (d > 0) { unter += 1; if (abstand == null || d > abstand) { abstand = d; glied = g.nr; } }
    }
    return { unter: gemessen ? unter : null, gemessen, abstand: gemessen ? (abstand == null ? 0 : abstand) : null, glied, fristen: fristen.length };
  }, [anteile, soll, fristen]);
  const sollUebernehmen = async (w) => {
    setLaeuft(true);
    try { const r = await P.sollSetzen({ ziel: "gesamt", geste: "ersetzen", wert: w, einheit: "anteil", abgeleitet: { quelle: "lernen", wochen: lernen ? lernen.sollWochen : null } }); setMeldung(r.fehler ? { fehler: true, text: refusText(r) } : { text: "Gesamt-Soll übernommen — es gilt ab jetzt." }); }
    finally { setLaeuft(false); }
  };
  if (!ls) return <Zp anker="zwilling.regler.glieder"><ZpLeer ungemessen titel={tt("Wird geladen …")} /></Zp>;
  return (
    <Zp anker="zwilling.regler.glieder">
      <F2bStil />
      <div className="f2b-oben">
        <LernenKarte lernen={lernen} darf={darf} laeuft={laeuft} onSoll={sollUebernehmen} />
        <ZpKarte anker="zwilling.regler.glieder.kopf">
          <ZpKopf marke={tt(glossarWort("Regler · Glieder"))} titel={tt(glossarWort("Jedes Glied, jede Stellschraube"))} klein
            satz={tt("Ist der letzten Wochen, Soll und was erreichbar ist — und was eine Stunde mehr an einem Glied an den Gliedern danach bewirkt, aus dem Verlauf gemessen.")} />
          <ZpZahlen label={tt("Lage der Glieder")}>
            <ZpZahl label={tt("Glieder unter Soll")} wert={uebersicht.unter == null ? null : uebersicht.unter} ton={uebersicht.unter ? "gefahr" : "ok"} fuss={uebersicht.gemessen ? `${tt("von")} ${uebersicht.gemessen} ${tt("gemessenen")}` : ""} />
            <ZpZahl label={tt("Größter Abstand")} wert={uebersicht.abstand == null ? null : zahl(uebersicht.abstand * 100)} einheit={uebersicht.abstand == null ? "" : "Pkt."} ton={uebersicht.abstand > 0 ? "warn" : undefined} fuss={uebersicht.glied ? tt(GLIEDER[uebersicht.glied - 1].label) : ""} />
            <ZpZahl label={tt("Fristen eingestellt")} wert={uebersicht.fristen} ton="akzent" fuss={tt("von der Leitung")} />
          </ZpZahlen>
          {meldung ? <ZpMeldung fehler={!!meldung.fehler}>{tt(meldung.text)}</ZpMeldung> : null}
          <ZpFuss>{tt("Wirkung = gemessene Weitergabe: wie viel einer Stunde an diesem Glied im Verlauf bis zum nächsten Glied kam. Ohne Verlauf: nicht gemessen, nie geschätzt.")}</ZpFuss>
        </ZpKarte>
      </div>
      <div className="f2b-raster">
        {GLIEDER.filter((g) => g.nr > 1).map((g) => {
          const s = soll[g.nr];
          const w = anteile[g.nr] || [];
          const ist = w.length ? w[w.length - 1] : null;
          const ton = ist == null || !s ? undefined : ist >= s.wert ? "ok" : ist >= s.wert - 0.05 ? "warn" : "gefahr";
          const qw = querwirkung(anteile, g.nr);
          const params = parameter[g.nr] || [];
          return (
            <ZpKarte key={g.nr} ton={ton === "gefahr" ? "gefahr" : ton === "ok" ? "ok" : undefined} anker={`zwilling.regler.glied.${g.nr}`}>
              <div data-glied={g.key} style={{ display: "contents" }} />
              <ZpKopf marke={`${tt("Glied")} ${g.nr} · ${tt(profilName(g.profil))}`} titel={tt(g.label)} klein zeichen={false}
                zahl={{ wert: pz(ist), einheit: "%", label: tt("Ist · letzte Woche"), ton }} />
              <ZpZahlen label={tt("Kennzahlen")}>
                <ZpZahl label={tt("Soll")} wert={s ? pz(s.wert) : null} einheit="%" fuss={s ? (q2An() ? `${tt(QK[s.quelle] || "")} · ${sollDatumText(sollDatum(s, { zeilen: ls && ls.historie ? ls.historie.zeilen : [], nr: g.nr }), tt)}` : tt(QK[s.quelle] || "")) : ""} />{/* Z1 Q2 ligne 61 : la date du Soll (AUS : rien) */}
                <ZpZahl label={tt("Erreichbar")} wert={s && s.erreichbar != null ? pz(s.erreichbar) : null} einheit="%" fuss={s && s.erreichbar != null ? tt(s.wochen >= 2 && s.wochen < 4 ? `aus ${s.wochen} Wochen` : "beste 4 von 12 Wochen") : ""} ton="akzent" />
              </ZpZahlen>
              {s && (s.nieErreicht || s.vorschlag != null) ? (
                <div>{s.nieErreicht ? <ZpStatus stand="gefahr">{tt("nie erreicht")}</ZpStatus> : null}{s.vorschlag != null ? <ZpStatus stand="ok">{tt("enger möglich")}: {pz(s.vorschlag)} %</ZpStatus> : null}</div>
              ) : null}
              <div>
                <p className="zp-marke" style={{ marginBottom: 6 }}>{tt(wirkungDatumAn() ? QUER_WORTE.f2bTitel : "Wirkung auf die Glieder danach")}</p>
                {Object.keys(qw).length ? (
                  <ul className="f2b-wirkung" aria-label={tt(wirkungDatumAn() ? QUER_WORTE.f2bAria : "Wirkung")} data-querwirkung={g.nr}>
                    {Object.entries(qw).slice(0, 3).map(([j, t]) => <li key={j}><ZpStatus stand="info">{wirkungDatumAn() ? querStdSatz(j, t, qw.wochen && qw.wochen[j]) : <>+1 Std. → {tt(GLIEDER[Number(j) - 1].label)} +{zahl(t, 2)} Std.</>}</ZpStatus></li>)}
                  </ul>
                ) : g.nr === 7 ? <ZpStatus stand="info">{tt("letztes Glied — hier endet die Kette")}</ZpStatus> : <ZpStatus stand="ungemessen">{tt("nicht gemessen")}</ZpStatus>}
              </div>
              {params.length ? (
                <ZpListe label={tt("Stellschrauben")}>
                  {params.map((p) => {
                    const f = fristGefunden(p.art, p.element, {}, fristen);
                    return (
                      <ZpZeile key={`${p.art}:${p.element}`} titel={tt(p.text)}
                        meta={f ? `${tt("eingestellt")}: ${zahl(Number(f.wert))} ${einheitText(f.wert, f.einheit)} · ${tt("Standard")} ${zahl(p.hier)} ${einheitText(p.hier, p.einheit)}` : `${tt("Standard")}: ${zahl(p.hier)} ${einheitText(p.hier, p.einheit)}`}
                        rechts={<ZpAktion art="leise" onClick={() => zuFrist({ art: p.art, element: p.element, einheit: p.einheit })}>{tt("Frist einstellen")}</ZpAktion>}
                        mehr={q6An() ? <><WirktAuf w={wirkungGemessen(anteile, g.nr, p)} /><HebelRejeu p={p} /></> : <small>{tt("wirkt auf")}: {p.wirkt.map((n) => tt(GLIEDER[n - 1].label)).join(", ")}</small>} />
                    );
                  })}
                </ZpListe>
              ) : <ZpLeer neutral titel={tt("Keine eigene Stellschraube")} text={tt("Dieses Glied folgt den Gliedern davor.")} />}
            </ZpKarte>
          );
        })}
      </div>
      <WeitereStellschrauben fristen={fristen} zuFrist={zuFrist} />{/* HF1 ligne 12 (zwilling:fristen_wirken_1213 ; AUS : rien) */}
    </Zp>
  );
}

// ------------------------------------------------------------
//  VERGLEICH
// ------------------------------------------------------------
// HF3 (arbitrage Z1, 13.12) : « ablauf_ausfall » reste au Netz Cockpit (compté là, jamais « nicht gelesen » ici) ;
// « einstellung » = le moteur de Q6 (zwilling_hebel_rejeu), proposé seulement sous sa clé.
const VERGLEICH_ARTEN = ["ausfall_personal", "plan_baustelle", "vertretung", "machbarkeit", "einstellung"];
const artenF2b = () => [...SIM_ARTEN, ...(q6An() ? SIM_ARTEN_Q6.filter((a) => a.key === "einstellung") : [])].filter((a) => VERGLEICH_ARTEN.includes(a.key));
const SCHRAUBEN = FRISTEN_KATALOG.filter((f) => f.art === "objektiv" && EINSTELLUNG_ELEMENTE.includes(f.element));
const WERTE = Object.freeze({ stunden: [24, 48, 72, 96], tage: [1, 2, 3, 5], werktage: [1, 2, 3, 5] });
const FEHLER_TEXT = Object.freeze({ plan_fehlt: "Der Plan der nächsten Woche oder die Stammdaten sind nicht gelesen.", nicht_gelesen: "Nicht gelesen — bitte erneut versuchen.", ungueltig: "Diese Einstellung ist nicht gültig.", unbekannt: "Unbekannte Sorte." });

function Wahl({ name, w, setW, optionen, gespeichert }) {
  const art = w.art;
  const knopf = (aktiv, onClick, text, key) => <li key={key}><ZpAktion art="leise" aria-pressed={aktiv} onClick={onClick}>{text}</ZpAktion></li>;
  return (
    <ZpKarte anker={`zwilling.regler.vergleich.${name}`}>
      <div data-szenario-seite={name} style={{ display: "contents" }} />
      <ZpKopf marke={`${tt("Szenario")} ${name}`} titel={tt((artenF2b().find((a) => a.key === art) || { label: art === "gespeichert" ? "Gespeichert" : "Sorte wählen" }).label)} klein zeichen={false}
        satz={tt((artenF2b().find((a) => a.key === art) || { satz: art === "gespeichert" ? "Ein gespeichertes Szenario mit seinem Ergebnis." : "" }).satz)} />
      <ul className="f2b-wahl" aria-label={tt("Sorte")}>
        {artenF2b().map((a) => knopf(art === a.key, () => setW({ art: a.key }), tt(a.label), a.key))}
        {gespeichert.length ? knopf(art === "gespeichert", () => setW({ art: "gespeichert" }), tt("Gespeichert"), "gespeichert") : null}
      </ul>
      {art === "ausfall_personal" ? (
        <>
          {optionen.funktionen.length ? <ul className="f2b-wahl" aria-label={tt("Funktion")}>{optionen.funktionen.map((f) => knopf(w.funktion === f, () => setW({ ...w, funktion: f }), f, f))}</ul> : <ZpLeer neutral titel={tt("Keine Funktion im Plan der nächsten Woche")} />}
          <ul className="f2b-wahl" aria-label={tt("Anzahl")}>{[1, 2, 3, 4, 5].map((n) => knopf(w.anzahl === n, () => setW({ ...w, anzahl: n }), `${n} ${tt(n === 1 ? "Person" : "Personen")}`, n))}</ul>
        </>
      ) : null}
      {art === "plan_baustelle" ? (optionen.baustellen.length ? <ul className="f2b-wahl" aria-label={tt("Baustelle")}>{optionen.baustellen.map((b) => knopf(w.baustelle === b, () => setW({ ...w, baustelle: b }), b, b))}</ul> : <ZpLeer neutral titel={tt("Keine Baustelle im Plan der nächsten Woche")} />) : null}
      {art === "vertretung" ? <ul className="f2b-wahl" aria-label={tt("Abwesend")}>{BUERO_PROFILE.map((p) => knopf((w.abwesend || []).includes(p), () => setW({ ...w, abwesend: (w.abwesend || []).includes(p) ? w.abwesend.filter((x) => x !== p) : [...(w.abwesend || []), p] }), tt(profilName(p)), p))}</ul> : null}
      {art === "ablauf_ausfall" ? (
        <>
          {optionen.netzFunktionen.length ? <ul className="f2b-wahl" aria-label={tt("Funktion")}>{optionen.netzFunktionen.map((f) => knopf(w.funktionId === f.id, () => setW({ ...w, funktionId: f.id }), f.name, f.id))}</ul> : <ZpLeer neutral titel={tt("Funktionen des Netzes nicht gelesen")} />}
          <ul className="f2b-wahl" aria-label={tt("Dauer")}>{[5, 10, 20].map((n) => knopf((w.tage || 10) === n, () => setW({ ...w, tage: n }), `${n} ${tt("Tage")}`, n))}</ul>
        </>
      ) : null}
      {art === "einstellung" ? (
        <>
          <ul className="f2b-wahl" aria-label={tt("Stellschraube")}>{SCHRAUBEN.map((f) => knopf(w.element === f.element, () => setW({ art, element: f.element }), tt(f.wo), f.element))}</ul>
          {w.element ? <ul className="f2b-wahl" aria-label={tt("Wert")}>{(WERTE[(SCHRAUBEN.find((f) => f.element === w.element) || {}).einheit] || WERTE.tage).map((n) => knopf(w.wert === n, () => setW({ ...w, wert: n }), String(n), n))}</ul> : null}
        </>
      ) : null}
      {art === "gespeichert" ? <ul className="f2b-wahl" aria-label={tt("Szenario")}>{gespeichert.map((s) => knopf(w.id === s.id, () => setW({ ...w, id: s.id }), s.titel, s.id))}</ul> : null}
    </ZpKarte>
  );
}

const bereitF2b = (w) => (w.art === "ausfall_personal" ? !!w.funktion && !!w.anzahl : w.art === "plan_baustelle" ? !!w.baustelle
  : w.art === "vertretung" ? (w.abwesend || []).length > 0 : w.art === "ablauf_ausfall" ? !!w.funktionId : w.art === "einstellung" ? !!w.element && w.wert != null
    : w.art === "machbarkeit" ? true : w.art === "gespeichert" ? !!w.id : false);

/** Le tableau côte à côte (pur, pour les bancs). */
export function VergleichTabelle({ erg }) {
  return (
    <div className="f2b-tabelle" role="table" aria-label={tt("Ergebnis nebeneinander")}>
      {["Messgröße", "Heute", "A", "B"].map((x, i) => <span key={x} role="columnheader" className={`f2b-k${i ? " f2b-r" : ""}`}>{tt(x)}</span>)}
      {erg.map((z) => [
        <span key={`${z.key}:l`} role="cell">{tt(z.profil ? profilName(z.label) : z.label)}</span>,
        <span key={`${z.key}:h`} role="cell" className="f2b-r">{z.heute == null ? "—" : zahl(z.heute)}</span>,
        ...["a", "b"].map((k) => <b key={`${z.key}:${k}`} role="cell" className="f2b-r" data-ton={z.besser === k ? "gut" : z.besser && z.besser !== k ? "schlecht" : undefined}>{z[k] == null ? "—" : zahl(z[k])}</b>),
      ])}
    </div>
  );
}

export function VergleichVoll({ daten, P, lesen = null, extra = null }) {
  const heute = berlinTag(new Date());
  const { daten: ls } = useLeitstandDaten(heute, { lesen, profil: "regler" });
  const [a, setA] = useState({ art: "ausfall_personal", anzahl: 3 });
  const [b, setB] = useState({ art: "ausfall_personal", anzahl: 1 });
  const [erg, setErg] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const [meldung, setMeldung] = useState(null);
  const [zusatz, setZusatz] = useState(() => extra || f2bZusatz());   // { sd, verlauf, netz } : lus au premier besoin
  const gespeichert = (daten && Array.isArray(daten.szenarien) ? daten.szenarien : []).filter((s) => s.ergebnis && (s.art === "vertretung" || s.art === "frist"));
  const naechste = useMemo(() => {
    const f = zeitraumFenster("naechste", heute);
    return ls && Array.isArray(ls.weeks) ? ls.weeks.find((w) => { const m = w && w.monday ? dayDate(w.monday, 0) : null; return m && isoDay(m) === f.montag; }) || null : null;
  }, [ls, heute]);
  const optionen = useMemo(() => {
    const leer = { funktionen: [], baustellen: [], netzFunktionen: [], schritte: [] };
    const v = naechste ? ketteVoll([naechste], { vorschau: true }) : null;
    const netz = zusatz && zusatz.netz ? zusatz.netz : null;
    return {
      ...leer,
      funktionen: v ? [...new Set(v.einsaetze.filter((x) => x.geplant).map((x) => String(x.e.funktion || "")).filter(Boolean))].sort() : [],
      baustellen: v ? [...new Set(v.einsaetze.map((x) => x.baustelle).filter((x) => x && x !== "—"))].sort().slice(0, 16) : [],
      netzFunktionen: netz && Array.isArray(netz.funktionen) ? netz.funktionen.filter((f) => f && f.id && !f.archiviert_am).map((f) => ({ id: f.id, name: f.name || f.id })).slice(0, 16) : [],
      schritte: netz && Array.isArray(netz.modelle) ? netz.modelle.filter((m) => m && !m.archiviert_am).flatMap((m) => (Array.isArray(m.schritte) ? m.schritte : []).map((s) => ({ id: `${m.id}#${s.nr}`, ablaufId: m.id, nr: Number(s.nr), name: `${m.name || m.id} · ${s.titel || `Schritt ${s.nr}`}` }))) : [],
    };
  }, [naechste, zusatz]);
  // les lectures du simulateur commun, au premier besoin (Stammdaten sans les taux de paie ; Verlauf du Netz ; modèles)
  useEffect(() => {
    if (zusatz) return undefined;
    let lebt = true;
    (async () => {
      const out = {};
      try { const { sGet } = await import("../../../lib/storage.js"); const sd = await sGet("app:stammdaten", null); out.sd = sd && Array.isArray(sd.mitarbeiter) ? { mitarbeiter: sd.mitarbeiter } : null; } catch { out.sd = null; }
      try { const { steuerungRepository } = await import("../../tagesbericht/netzVorschlaege.js"); out.verlauf = await steuerungRepository.verlauf(28); } catch { out.verlauf = null; }
      try {
        const { ablaufRepository } = await import("../../tagesbericht/ablaufRepository.js");
        const m = await ablaufRepository.lesen();
        const modelle = Array.isArray(m) ? m : [];
        const ids = [...new Set(modelle.filter((x) => x && !x.archiviert_am).flatMap((x) => (Array.isArray(x.schritte) ? x.schritte : []).map((s) => s && s.funktion_id)).filter(Boolean))].sort();
        out.netz = Array.isArray(m) ? { modelle, funktionen: ids.map((id) => ({ id, name: id })) } : null;
      } catch { out.netz = null; }
      if (lebt) setZusatz(out);
    })();
    return () => { lebt = false; };
  }, [zusatz]);
  const ctx = useMemo(() => ({ ...(simModus() ? { modus: simModus() } : {}), week: naechste, weeks: naechste ? [naechste] : [], machbarkeit: zusatz && zusatz.sd ? { sd: zusatz.sd } : null, verlauf: zusatz ? zusatz.verlauf : null, jetzt: new Date().toISOString() }), [naechste, zusatz]);
  const rechnen = async (w) => alsUebung(await rechnenRoh(w));   // Q10 : Übungswelt du tutoriel → Übung (simulator.js#mitModus) ; AUS : inchangé
  const rechnenRoh = async (w) => {
    if (w.art === "gespeichert") { const s = gespeichert.find((x) => x.id === w.id); return s ? vorschauZeilen(s.art, s.ergebnis) : null; }
    if (w.art === "vertretung") return vorschauZeilen("vertretung", await P.vorschau("vertretung", { abwesend: w.abwesend || [], vertretung: {} }));
    if (w.art === "einstellung") return simulierenGemeinsam("einstellung", { element: w.element, wert: w.wert }, { ...ctx, hebelRejeu: (P && P.hebelRejeu ? P : leitstandPorten()).hebelRejeu }, null);
    return simulierenGemeinsam(w.art, w, ctx, (art, e) => P.vorschau(art, e));
  };
  const beide = async () => {
    setLaeuft(true); setMeldung(null);
    try {
      const [ra, rb] = [await rechnen(a), await rechnen(b)];
      const fehler = [ra, rb].find((r) => r && r.fehler);
      setErg({ zeilen: vergleichen(ra, rb), a: ra, b: rb });
      if (fehler) setMeldung({ fehler: true, text: FEHLER_TEXT[fehler.fehler] || FEHLER_TEXT.nicht_gelesen });
    } finally { setLaeuft(false); }
  };
  const speichern = async (seite) => {
    const w = seite === "A" ? a : b; const r = erg && (seite === "A" ? erg.a : erg.b);
    const sa = SERVER_ART[w.art]; const e = sa ? serverEingaben(w.art, w, r) : null;
    if (!e || typeof P.speichern !== "function") return;
    const t = `${tt((artenF2b().find((x) => x.key === w.art) || {}).label || w.art)} · ${heute}`;
    const x = await P.speichern({ titel: t, art: sa, modus: "training", eingaben: e });
    setMeldung(x && !x.fehler ? { text: "Als Übung gespeichert — sie ändert nichts." } : { fehler: true, text: refusText(x) });
  };
  const brauchtPlan = (w) => ["ausfall_personal", "plan_baustelle", "machbarkeit"].includes(w.art);
  const grund = (!naechste && (brauchtPlan(a) || brauchtPlan(b))) ? "Der Plan der nächsten Woche ist nicht gelesen." : !bereitF2b(a) || !bereitF2b(b) ? "Zuerst beide Szenarien vollständig wählen." : null;
  if (!ls) return <Zp anker="zwilling.regler.vergleich"><ZpLeer ungemessen titel={tt("Wird geladen …")} /></Zp>;
  const profileText = (r) => (r && r.profile && r.profile.je_profil ? Object.entries(r.profile.je_profil).sort((x, y) => y[1] - x[1]).slice(0, 4).map(([p, n]) => `${tt(profilName(p))} ${n}`).join(" · ") : "");
  return (
    <Zp anker="zwilling.regler.vergleich">
      <F2bStil />
      <div className="f2b-vergleich">
        <div className="f2b-wahlen">
          <Wahl name="A" w={a} setW={(x) => { setA(x); setErg(null); }} optionen={optionen} gespeichert={gespeichert} />
          <Wahl name="B" w={b} setW={(x) => { setB(x); setErg(null); }} optionen={optionen} gespeichert={gespeichert} />
        </div>
        <ZpKarte held anker="zwilling.regler.vergleich.ergebnis">
          <ZpKopf marke={tt("Simulator · auf dem Zwilling")} titel={tt("Ergebnis nebeneinander")} klein
            satz={tt(simModus() ? UEBUNG_SATZ : "Durchspielen ändert nichts. Der Server prüft die Zahlen und nennt die betroffenen Profile.")} />
          <ZpErst ueber="Jetzt" titel={grund ? tt(grund) : erg ? tt("Durchgespielt — A und B nebeneinander") : tt("Beide Szenarien durchspielen")}
            knopf={<ZpAktion data-geste="vergleich-rechnen" disabled={laeuft || !!grund} title={grund && !laeuft ? tt(grund) : undefined} onClick={beide}>{laeuft ? tt("Läuft …") : erg ? tt("Erneut durchspielen") : tt("Beide durchspielen")}</ZpAktion>} />
          {meldung ? <ZpMeldung fehler={!!meldung.fehler}>{tt(meldung.text)}</ZpMeldung> : null}
          {erg && erg.zeilen.length ? <VergleichTabelle erg={erg.zeilen} /> : erg ? <ZpLeer neutral titel={tt("Kein vergleichbares Ergebnis")} /> : <ZpLeer neutral titel={tt("Noch nicht durchgespielt")} text={tt("Zwei Sorten wählen, dann durchspielen.")} />}
          {erg ? (
            <ZpListe label={tt("Betroffene Profile")}>
              {[["A", erg.a, a], ["B", erg.b, b]].map(([n, r, w]) => (
                <ZpZeile key={n} rang={n} titel={r && r.fehler ? tt(FEHLER_TEXT[r.fehler] || FEHLER_TEXT.nicht_gelesen) : profileText(r) || tt(r && r.server ? "Keine Profile betroffen" : "Ohne Serverprüfung")}
                  meta={r && r.serverFehler != null ? tt("Server nicht erreicht — Ergebnis nur auf diesem Gerät") : r && r.server ? tt("vom Server geprüft") : ""}
                  rechts={SERVER_ART[w.art] && r && !r.fehler ? <ZpAktion art="leise" onClick={() => speichern(n)}>{tt("Als Übung speichern")}</ZpAktion> : null} />
              ))}
            </ZpListe>
          ) : null}
          {erg && [a, b].some((w) => !SERVER_ART[w.art]) ? <p className="zp-zeile-meta" data-anker="zwilling.regler.vergleich.uebung-hinweis" style={{ margin: 0 }}>{tt("„Als Übung speichern“ gibt es hier nur für „Baustelle fällt aus“. Die anderen Sorten speicherst du im Vergleich des Reglers als Entwurf.")}</p> : null}
        </ZpKarte>
      </div>
    </Zp>
  );
}
