// ============================================================
//  Z1 · D1 (13.12.2026) — LA BANDE ZWILLING DES MODULES EN PREMIUM (clé zwilling:premium_ueberall_1213 ; AUS : la bande
//  zmb- d'hier). Même état (bandStand), mêmes gestes (go, Verbunden, simulateur), même protection de la paie (avancement
//  seul, aucun objet, aucune personne). Ce qui change :
//   · trois chiffres lisibles d'un coup d'œil (Punkte · Std. im Spiel · nicht gemessen), plus une phrase entassée ;
//   · UNE action principale (« Zuerst »), la liste en action secondaire ;
//   · la liste : statut par FORME (carré = dringend, triangle = wichtig, rond = Hinweis, pointillé = nicht gemessen) au
//     lieu de pastilles « 1 / 1 / 2 » ambiguës ; le compte du fait dit « ×n » ; « Warum? » en frise.
// ============================================================
import { genauHin } from "../etape5/genauHin1224.js"; import { useState } from "react"; import { simAbsichtSetzen } from "../q6/simAbsicht.js";   // Z1 · Q6 l.87 (13.12)
import "../verhalten/bandRuhig1224.css"; import { tt } from "../../../i18n.js"; import { nichtAllesGeladen, nurOhneRecht } from "../../../lib/planUngelesen.js";
import { useBlockAktiv } from "../../gemeinsam/einBlock.js"; import BandImBlock from "./BandImBlock.jsx";
import { Zp, ZpKarte, ZpZahlen, ZpZahl, ZpAktion, ZwillingZeichen } from "./Teile.jsx"; import { bandPremiumResteAn, GEPLANT_IM_BAND_TITEL, ZpGehandelt } from "./bandPremiumReste.jsx"; import { BandFaelle } from "./BandFaelle.jsx"; import { useBefundStand } from "../verhalten/befundStand1224.js";

const SCHWERE = { rot: "gefahr", orange: "warn", info: "info" };
const SCHWERE_TEXT = Object.freeze({ rot: "dringend", orange: "wichtig", info: "Hinweis" });
export { ZpWarum } from "./BandFaelle.jsx";

/** seite:ein_block_1224 : dans le bloc unique du bas ; AUS : la bande, à sa place d'hier. */
export default function BandPremium(p) { return useBlockAktiv() ? <BandImBlock {...p} /> : <Band {...p} />; }
function Band({ s, view, drole, welt, go, listeOffen = false, prognose = null, wasWaere = null, handeln = null, reste = null, faden = null }) {   // Z1 Q2 ligne 83 : `prognose` (AUS : null, la bande d'hier) ; Z1 Zeile 201 : wasWaere { offen, umschalten, panel } (clé zwilling:was_waere_ueberall_1213) ; AUS : absent
  const [liste, setListe] = useState(!!listeOffen);
  const lohn = s.schutz === "lohn", nurBuero = lohn && nurOhneRecht();   // N6 24.12 : den Lohn sieht nur das Lohnbüro — kein Lesefehler
  const gehe = (e) => { if (typeof go === "function") go(...genauHin(e, view, drole)); };   // 24.12 : l'endroit exact, quand on est déjà sur l'écran de la règle
  const lueckig = !s.anzahl && nichtAllesGeladen(); const laedt = !s.anzahl && (!!s.laedt || lueckig); const vonKarte = useBefundStand(), karte = !s.anzahl && !laedt && !lohn ? vonKarte : null; const ruhig = !s.anzahl && !s.ungemessen && !laedt && !karte;   // 24.12 (C4) : file vide, mais la carte de l'écran a un fait → son chiffre, ses mots
  return (
    <section className="no-print" data-anker="zwilling.modul-band" data-view={view} aria-label={tt("Digitaler Zwilling")} style={{ margin: "0 0 14px" }}>
      <Zp>
        <ZpKarte held ton={s.schwere === "rot" || (karte && karte.ton === "rot") ? "gefahr" : ruhig ? "ok" : undefined}>
          <div className="zp-band">
            <div className="zp-band-text">
              <p className="zp-marke"><ZwillingZeichen g={14} />{tt("Zwilling")} · {tt(s.modul)}</p>
              <p className="zp-satz">{tt(s.satz)}{s.geplant && bandPremiumResteAn() ? <> <span className="zp-chip" data-ton="geplant" data-satz="geplant" title={tt(GEPLANT_IM_BAND_TITEL)}>{tt("geplant")}</span></> : null}</p>{prognose ? <p className="zp-satz" data-prognose={prognose.art} data-ton={prognose.ton} style={{ color: prognose.ton === "gefahr" ? "var(--st-gefahr)" : prognose.ton === "warn" ? "var(--st-warn)" : "var(--tx-body)", fontWeight: prognose.ton === "offen" ? 400 : 600 }}>{tt(prognose.text)}</p> : null}
            </div>
            <ZpZahlen label={tt("Stand dieses Bildschirms")}>
              {karte ? <ZpZahl label={tt(karte.text)} wert={String(karte.n)} ton={SCHWERE[karte.ton]} fuss={tt(SCHWERE_TEXT[karte.ton])} anker="zwilling.modul-band.anzahl" /> : <ZpZahl label={tt(s.anzahl === 1 ? "Punkt wartet" : "Punkte warten")} wert={laedt ? (nurBuero && !s.laedt ? "–" : "…") : String(s.anzahl)} ton={laedt ? "ungemessen" : !s.anzahl ? "ok" : SCHWERE[s.schwere] || "warn"} fuss={s.schwere && s.anzahl ? tt(SCHWERE_TEXT[s.schwere]) : laedt ? tt(nurBuero && !s.laedt ? "nur Lohnbüro" : s.ladeFehler || lueckig ? "nicht gelesen" : "wird geladen") : ruhig ? tt("ruhig") : ""} anker="zwilling.modul-band.anzahl" />}
              {!lohn && !laedt ? <ZpZahl label={tt("Stunden im Spiel")} wert={s.stunden != null && !karte ? String(s.stunden).replace(".", ",") : null} einheit="h" ton={s.stunden ? "warn" : "ok"} fuss={s.stundenBasis ? tt(s.stundenBasis) : undefined} leer={karte ? tt("steht in der Karte") : s.stundenStand ? tt(s.stundenStand) : undefined} anker="zwilling.modul-band.stunden" /> : null}
              {s.ungemessen && !nurBuero ? <ZpZahl label={tt("nicht gemessen")} wert={String(s.ungemessen)} ton="ungemessen" fuss={tt("nichts wird angenommen")} /> : null}
            </ZpZahlen>
          </div>
          {s.beste || s.faelle.length || s.simulator || wasWaere ? (
            <div className="zp-band-gesten">
              {s.beste ? <ZpAktion data-geste="beste-aktion" onClick={() => gehe(s.beste)}>{tt("Zuerst")}: {tt(s.beste.text)}</ZpAktion> : null}{handeln ? <ZpGehandelt h={handeln} /> : null}
              {s.faelle.length ? <ZpAktion art="sek" aria-expanded={liste} data-geste="liste" onClick={() => setListe(!liste)}>{tt(liste ? "Liste schließen" : `Was hier ansteht (${s.faelle.length})`)}</ZpAktion> : null}
              {wasWaere ? <ZpAktion art="leise" aria-expanded={wasWaere.offen} data-geste="was-waere-inline" onClick={wasWaere.umschalten}>{tt("Was wäre wenn?")}</ZpAktion> : s.simulator ? <ZpAktion art="leise" data-geste="was-waere-wenn" onClick={() => { simAbsichtSetzen(s.simulator); if (typeof go === "function") go(s.simulator.view); }}>{tt(s.simulator.text)}</ZpAktion> : null}
            </div>
          ) : null}
          {wasWaere ? wasWaere.panel : null}
          {s.faelle.length && liste ? (
            <>
              <BandFaelle s={s} faelle={s.faelle} view={view} drole={drole} welt={welt} go={go} reste={reste} faden={faden} />
            </>
          ) : null}
        </ZpKarte>
      </Zp>
    </section>
  );
}
