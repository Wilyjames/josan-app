// ============================================================
//  §8.2 — LE LOHN-PRÜFASSISTENT À L'ÉCRAN.
//  « Vérifier uniquement les anomalies. » Le Lohn-Manager ne relit pas
//  soixante lignes : il regarde les dix cas que le concept nomme, et rien
//  d'autre. Quand il n'y en a aucun, la phrase le dit et il passe.
//
//  L'adaptateur ci-dessous est la seule chose non triviale : le calcul du
//  mois parle de `netMin`, `rows`, `L` — le Prüfassistent parle d'heures,
//  de Schichten et de retenues. Traduire ici évite de tordre l'un ou
//  l'autre.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { euro, clean, gleicherName } from "../../../lib/format.js";
import { heuteIso } from "../../../lib/dates.js";
import { lohnAnomalien, lohnSimulation, lohnErklaerung, gemischteStunden, lohnZeilenAus } from "../pruefassistent.js";
// 04.09 (R01 · A9) — « ANSEHEN » a ete lu a 3,74:1 par la sonde (le jeton
// `.kf-chip.orange`) ; l'encre lisible et son calcul sont dans `../farben.js`.
import { AMBER_LESBAR } from "../farben.js";

const SCHWERE_FARBE = { hoch: "rot", mittel: "orange", niedrig: "grau" };

/**
 * `res`        : le retour de berechneLohnMonat (rows + summe)
 * `vorschuesse`: les Vorschüsse approuvés et pas encore coupés
 * `kraftstoff` : les retenues carburant encore ouvertes
 * `statusMap`  : la confirmation par Einsatz (null si l'option est off)
 */
export default function PruefassistentPanel({ res, monat, vorschuesse = [],
  kraftstoff = [], vormonatBrutto = null, statusMap = null, sd, onZiel = null }) {
  const [erklaertFuer, setErklaertFuer] = useState(null);

  // ---- l'adaptateur vit maintenant dans pruefassistent.js : le contrôle de
  //      clôture lit EXACTEMENT la même chose que ce panneau. ----
  const zeilen = useMemo(
    () => lohnZeilenAus({ res, vorschuesse, kraftstoff, statusMap, sd }),
    [res, vorschuesse, kraftstoff, statusMap, sd]);

  // 3ᵉ argument : la date du jour. C'est le composant qui connaît le
  // calendrier — la logique pure ne lit pas l'horloge. Sans elle, le panneau
  // annonçait « abschlussbereit » sur un mois contenant des Schichten à venir.
  const anomalien = useMemo(() => lohnAnomalien(zeilen, null,
    heuteIso()), [zeilen]);
  const sim = useMemo(() => lohnSimulation({ zeilen, anomalien, vormonatBrutto }),
    [zeilen, anomalien, vormonatBrutto]);
  const jeMa = useMemo(() => {
    const m = new Map();
    for (const a of anomalien) {
      if (!m.has(a.name)) m.set(a.name, []);
      m.get(a.name).push(a);
    }
    return [...m.entries()];
  }, [anomalien]);

  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">🔎</span>
        <span className="sec-t">{tt("PRÜFASSISTENT")} {monat ? `· ${monat}` : ""}</span>
        <span className="grow" />
        <span className={"kf-chip " + (sim.abschlussBereit ? "gruen" : "rot")}>
          {sim.abschlussBereit ? "✓ " + tt("abschlussbereit")
            : `⚠ ${sim.offeneKorrekturen} ${tt("schwere Punkte offen")}`}</span>
      </div>
      <div className="sec-b">
        <div className="hint">{tt("Nur die Auffälligkeiten — was stimmt, steht hier nicht. Nichts wird automatisch geändert: jede Zeile nennt den Mitarbeiter und was zu prüfen ist.")}</div>

        {/* La simulation AVANT clôture : la masse, ce qui reste ouvert, et
            l'écart au mois précédent. Trois chiffres, pas un tableau. */}
        <div className="kf-zahlen" style={{ marginTop: 10 }}>
          <div className="kf-zahl"><b className="tnum">{euro(sim.brutto)}</b>
            <span>{tt("Brutto gesamt")}</span></div>
          <div className="kf-zahl"><b className="tnum">{sim.stunden} h</b>
            <span>{tt("Stunden")}</span></div>
          {/* n°72 — Wilfrid : « on doit voir le montant général ET le montant
              avec les Abzüge ». Les deux retenues se coupent au même endroit
              (onglet Abzüge) : elles se montrent donc ensemble, chacune
              nommée, et le total après retenues paraît dès qu'il en existe
              UNE — pas seulement un Vorschuss. */}
          {sim.vorschuesse > 0 &&
            <div className="kf-zahl"><b className="tnum red">−{euro(sim.vorschuesse)}</b>
              <span>{tt("Vorschüsse offen")}</span></div>}
          {sim.kraftstoff > 0 &&
            <div className="kf-zahl"><b className="tnum red">−{euro(sim.kraftstoff)}</b>
              <span>{tt("Kraftstoff-Abzüge offen")}</span></div>}
          {sim.abzuege > 0 &&
            <div className="kf-zahl"><b className="tnum">{euro(sim.auszahlung)}</b>
              <span>{tt("voraussichtliche Auszahlung")}</span></div>}
          {sim.veraenderung != null &&
            <div className="kf-zahl">
              <b className={"tnum " + (sim.veraenderung > 0 ? "red" : "green")}>
                {sim.veraenderung > 0 ? "+" : ""}{euro(sim.veraenderung)}</b>
              <span>{tt("gegenüber Vormonat")} ({sim.veraenderungProzent} %)</span></div>}
          {sim.ausfallStunden > 0 &&
            <div className="kf-zahl"><b className="tnum amber">{sim.ausfallStunden} h</b>
              <span>{tt("Ausfallschichten")}</span></div>}
        </div>

        {!anomalien.length
          ? <div className="okrow" style={{ marginTop: 10 }}>✓
            <span>{tt("Keine Auffälligkeiten — der Monat kann abgeschlossen werden.")}</span></div>
          : <div className="kf-liste" style={{ marginTop: 10 }}>
            {jeMa.map(([name, liste]) => (
              <div key={name} className={"kf-item " + (liste.some((a) => a.schwere === "hoch") ? "rot" : "orange")}>
                <div className="kf-item-h">
                  <b className="kf-item-t">👤 {name}</b>
                  <span className="grow" />
                  <span className="kf-chip grau">{liste.length} {tt("Punkt(e)")}</span>
                  <button className="linkbtn no-print"
                    onClick={() => setErklaertFuer(erklaertFuer === name ? null : name)}>
                    {erklaertFuer === name ? tt("weniger") : tt("Wie kommt der Betrag zustande?")}</button>
                </div>
                {/* 11.08 — « les cas qui remontent dans le Prüfassistent
                    doivent pouvoir être cliquables afin d'arriver à l'endroit
                    où le problème se trouve. » La ligne devient un bouton
                    quand la règle a nommé une destination ; sinon elle reste
                    du texte, sans faux affordance. La destination vient de la
                    RÈGLE (`a.ziel`) — l'écran ne devine jamais où aller. */}
                {liste.map((a, i) => {
                  const inhalt = <>
                    <span className={"kf-chip " + (SCHWERE_FARBE[a.schwere] || "grau")}
                      style={SCHWERE_FARBE[a.schwere] === "orange" ? { color: AMBER_LESBAR } : undefined}>
                      {tt(a.schwere === "hoch" ? "prüfen" : "ansehen")}</span>
                    <span>{tt(a.text)}</span>
                  </>;
                  if (!a.ziel || !onZiel) return <div key={i} className="kf-item-z">{inhalt}</div>;
                  return (
                    <button key={i} type="button" className="kf-item-z kf-item-z-klick"
                      title={tt("Zur Stelle springen")}
                      onClick={() => onZiel(a.ziel)}>
                      {inhalt}
                      <span className="grow" />
                      <span className="kf-spring no-print" aria-hidden="true">›</span>
                    </button>
                  );
                })}
                {erklaertFuer === name && (() => {
                  const z = zeilen.find((x) => gleicherName(x.name, name)) || {};
                  const stundensatz = z.stunden > 0 ? Math.round((z.brutto / z.stunden) * 100) / 100 : 0;
                  const e = lohnErklaerung({ grundlohn: stundensatz, stunden: z.stunden });
                  return (
                    <div className="kf-item-g">
                      {/* §8.2 « chaque montant doit être traçable » — le calcul
                          en clair, ligne par ligne. Le taux affiché est le taux
                          MOYEN du mois : il tient compte des majorations déjà
                          incluses, et on le dit plutôt que de laisser croire à
                          un Grundlohn. */}
                      <div className="fns">{tt("Durchschnittlicher Stundensatz des Monats (Zuschläge enthalten)")}</div>
                      {e.zeilen.map((l, k) => (
                        <div key={k} className="kf-item-z"><span>{tt(l.label)}</span>
                          <span className="grow" /><b>{l.wert}</b></div>))}
                      <div className="kf-item-z"><b>{tt("Summe")}</b>
                        <span className="grow" /><b>{euro(z.brutto)}</b></div>
                    </div>
                  );
                })()}
              </div>))}
          </div>}

        {/* §8.2 MIXTE — Büro et Baustelle comptés séparément, puis
            consolidés. Ne s'affiche que pour ceux qui font les deux.
            LE PARTAGE VIENT DE `gemischteStunden`, pas d'un second calcul
            écrit ici : cet écran recomptait les heures à la main pendant
            que la fonction du §8.2 les comptait ailleurs. Deux calculs pour
            un même chiffre finissent toujours par ne plus dire pareil. */}
        {(() => {
          const geteilt = zeilen
            .map((z) => ({ z, g: gemischteStunden(z) }))
            .filter((x) => x.g.gemischt);
          if (!geteilt.length) return null;
          return (
            <div style={{ marginTop: 12 }}>
              <div className="lbl">{tt("Gemischte Monate — Büro und Baustelle getrennt gerechnet")}</div>
              <div className="kf-liste">
                {geteilt.map(({ z, g }) => (
                  <div key={z.name} className="kf-item">
                    <div className="kf-item-h"><b className="kf-item-t">{clean(z.name)}</b>
                      <span className="grow" />
                      <span className="kf-chip blau">{g.baustelle.stunden} h {tt("Baustelle")}</span>
                      <span className="kf-chip grau">{g.buero.stunden} h {tt("Büro")}</span>
                    </div>
                    <div className="fns">{tt("getrennt gerechnet — der Gesamtbetrag addiert die beiden Rechnungen, er mittelt keinen Satz")}</div>
                  </div>))}
              </div>
            </div>
          );
        })()}
      </div>
    </section>
  );
}
