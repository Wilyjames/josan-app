// ============================================================
//  Z1 · D1 (13.12.2026) — LA BANDE ZWILLING DES MODULES EN PREMIUM (clé zwilling:premium_ueberall_1213 ; AUS : la bande
//  zmb- d'hier). Même état (bandStand), mêmes gestes (go, Verbunden, simulateur), même protection de la paie (avancement
//  seul, aucun objet, aucune personne). Ce qui change :
//   · trois chiffres lisibles d'un coup d'œil (Punkte · Std. im Spiel · nicht gemessen), plus une phrase entassée ;
//   · UNE action principale (« Zuerst »), la liste en action secondaire ;
//   · la liste : statut par FORME (carré = dringend, triangle = wichtig, rond = Hinweis, pointillé = nicht gemessen) au
//     lieu de pastilles « 1 / 1 / 2 » ambiguës ; le compte du fait dit « ×n » ; « Warum? » en frise.
// ============================================================
import { useState } from "react"; import { simAbsichtSetzen } from "../q6/simAbsicht.js";   // Z1 · Q6 l.87 (13.12)
import { tt } from "../../../i18n.js"; import { nichtAllesGeladen } from "../../../lib/planUngelesen.js";
import { warumKette, fadenObjekt } from "../etape5/gesten.js"; import { BandFaden } from "../conceptReste/FadenPremium.jsx";
import VerbundenKnopf from "../../smart/components/VerbundenKnopf.jsx"; import AbwesenheitErsatz from "../q2/AbwesenheitErsatz.jsx";   // Z1 Q2 ligne 93 (AUS : rien)
import { Zp, ZpKarte, ZpZahlen, ZpZahl, ZpAktion, ZpListe, ZpZeile, ZpStatus, ZwillingZeichen } from "./Teile.jsx"; import { bandPremiumResteAn, GEPLANT_IM_BAND_TITEL, ZpGehandelt } from "./bandPremiumReste.jsx"; import BandReste from "../conceptReste/BandReste.jsx";
import { ohneStundenwert } from "../grenzenL7/ohneStundenwert.js";   // L7 (13.12) : « ohne Stundenwert » (AUS : rien)

const MAX = 4;
const tagKurz = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
  if (!m) return String(iso || "");
  return `${["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"][new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12)).getUTCDay()]} ${m[3]}.${m[2]}.`;
};
const SCHWERE = { rot: "gefahr", orange: "warn", info: "info" };
const SCHWERE_TEXT = Object.freeze({ rot: "dringend", orange: "wichtig", info: "Hinweis" });
const KETTE_WORT = Object.freeze({ fakt: "Festgestellt", ursache: "Ursache", ungemessen: "Nicht gemessen", ausloeser: "Auslöser", katalog: "Im Katalog", erstes: "Erstes Ereignis" });

export function ZpWarum({ e, schutz }) {
  const k = warumKette(e, { schutz });
  return (
    <details className="zp-warum" data-geste="warum">
      <summary>{tt("Warum?")}</summary>
      <ol className="zp-ursachen" aria-label={tt("Ursachenkette")}>
        {k.map((x, i) => <li key={i} data-art={x.art}><small className="zp-zeile-meta">{tt(KETTE_WORT[x.art])}{x.eig ? ` · ${tt("von der Geschäftsführung gewählt")}` : ""}</small> {tt(x.text)}</li>)}
      </ol>
    </details>
  );
}

/** « Später » et « Dossier öffnen » de Josan sur la ligne du même cas (seite:ein_block_1224). */
const BandGesten = ({ g }) => (g ? <>{g.spaeter ? <ZpAktion art="leise" data-anker="josan-spaeter" onClick={g.spaeter}>{tt("Später")}</ZpAktion> : null}{g.dossier ? <ZpAktion art="leise" data-anker="josan-dossier" onClick={g.dossier}>{tt("Dossier öffnen")}</ZpAktion> : null}</> : null);

/** Les cas de cet écran, l'un sous l'autre, chacun avec ses gestes : la bande et EinBlock.jsx dessinent les mêmes lignes. */
export function BandFaelle({ s, faelle, view, drole, welt, go, reste = null, faden = null, gesten = null }) {
  const [alle, setAlle] = useState(false), lohn = s.schutz === "lohn", sicht = alle ? faelle : faelle.slice(0, MAX);
  const gehe = (e) => { if (typeof go === "function") go(view, e && e.anker ? { anker: e.anker } : undefined); };
  return (
    <>
      <ZpListe label={tt("Was hier ansteht · nach Wirkung")}>
        {sicht.map((e, i) => {
          const objekt = lohn ? null : fadenObjekt(e, s.faden);
          const stand = e.nichtGemessen ? "ungemessen" : SCHWERE[e.schwere] || "info";
          return (
            <ZpZeile key={e.id} erst={i === 0} data-regel={e.regel} vorne={<ZpStatus stand={stand} />}
              titel={`${tt(e.text)}${e.anzahl > 1 && !lohn ? ` ×${e.anzahl}` : ""}`}
              meta={[!lohn && (e.baustelle || e.tag) ? [e.baustelle, e.tag ? tagKurz(e.tag) : ""].filter(Boolean).join(" · ") : e.nichtGemessen ? tt("nicht gemessen") : "", ohneStundenwert(e, lohn) ? tt("ohne Stundenwert") : ""].filter(Boolean).join(" · ")}
              rechts={e.anker && typeof go === "function" ? <ZpAktion art="leise" data-geste="oeffnen" onClick={() => gehe(e)}>{tt("Öffnen")}</ZpAktion> : null}
              mehr={<div className="zp-chips">{reste && reste.an ? <BandReste e={e} schutz={s.schutz} plan={reste.plan} faelle={s.faelle} fakten={reste.fakten} go={go} jetzt={reste.jetzt} /> : <ZpWarum e={e} schutz={s.schutz} />}{e.regel === "ausfall" && e.zwillingVia === "zustand" && !lohn ? <AbwesenheitErsatz faktId={e.id} /> : null}{objekt ? <VerbundenKnopf objekt={objekt} welt={welt} profil={drole} onGehZu={(a) => { if (typeof go === "function" && a && a.view) go(a.view, a.anker ? { anker: a.anker } : undefined); }} /> : null}{gesten ? <BandGesten g={gesten(e)} /> : null}{faden ? <BandFaden e={e} schutz={s.schutz} reste={faden} faelle={s.faelle} go={go} /> : null}</div>} />
          );
        })}
      </ZpListe>
      {faelle.length > MAX ? <ZpAktion art="sek" breit data-geste="alle" onClick={() => setAlle(!alle)}>{tt(alle ? "Weniger zeigen" : `Alle ${faelle.length} zeigen`)}</ZpAktion> : null}
    </>
  );
}

export default function BandPremium({ s, view, drole, welt, go, listeOffen = false, prognose = null, wasWaere = null, handeln = null, reste = null, faden = null }) {   // Z1 Q2 ligne 83 : `prognose` (AUS : null, la bande d'hier) ; Z1 Zeile 201 : wasWaere { offen, umschalten, panel } (clé zwilling:was_waere_ueberall_1213) ; AUS : absent
  const [liste, setListe] = useState(!!listeOffen);
  const lohn = s.schutz === "lohn";
  const gehe = (e) => { if (typeof go === "function") go(view, e && e.anker ? { anker: e.anker } : undefined); };
  const lueckig = !s.anzahl && nichtAllesGeladen(); const laedt = !s.anzahl && (!!s.laedt || lueckig); const ruhig = !s.anzahl && !s.ungemessen && !laedt;
  return (
    <section className="no-print" data-anker="zwilling.modul-band" data-view={view} aria-label={tt("Digitaler Zwilling")} style={{ margin: "0 0 14px" }}>
      <Zp>
        <ZpKarte held ton={s.schwere === "rot" ? "gefahr" : ruhig ? "ok" : undefined}>
          <div className="zp-band">
            <div className="zp-band-text">
              <p className="zp-marke"><ZwillingZeichen g={14} />{tt("Zwilling")} · {tt(s.modul)}</p>
              <p className="zp-satz">{tt(s.satz)}{s.geplant && bandPremiumResteAn() ? <> <span className="zp-chip" data-ton="geplant" data-satz="geplant" title={tt(GEPLANT_IM_BAND_TITEL)}>{tt("geplant")}</span></> : null}</p>{prognose ? <p className="zp-satz" data-prognose={prognose.art} data-ton={prognose.ton} style={{ color: prognose.ton === "gefahr" ? "var(--st-gefahr)" : prognose.ton === "warn" ? "var(--st-warn)" : "var(--tx-body)", fontWeight: prognose.ton === "offen" ? 400 : 600 }}>{tt(prognose.text)}</p> : null}
            </div>
            <ZpZahlen label={tt("Stand dieses Bildschirms")}>
              <ZpZahl label={tt(s.anzahl === 1 ? "Punkt wartet" : "Punkte warten")} wert={laedt ? "…" : String(s.anzahl)} ton={laedt ? "ungemessen" : !s.anzahl ? "ok" : SCHWERE[s.schwere] || "warn"} fuss={s.schwere && s.anzahl ? tt(SCHWERE_TEXT[s.schwere]) : laedt ? tt(s.ladeFehler || lueckig ? "nicht gelesen" : "wird geladen") : ruhig ? tt("ruhig") : ""} anker="zwilling.modul-band.anzahl" />
              {/* 23.12. : aucun point du module ne porte d'heures → pas de tuile (elle disait « nicht gemessen » pour toujours, sans geste possible) */}{!lohn && !laedt && s.stunden != null ? <ZpZahl label={tt("Stunden im Spiel")} wert={String(s.stunden).replace(".", ",")} einheit="h" ton={s.stunden ? "warn" : "ok"} fuss={s.stundenBasis ? tt(s.stundenBasis) : undefined} anker="zwilling.modul-band.stunden" /> : null}
              {s.ungemessen ? <ZpZahl label={tt("nicht gemessen")} wert={String(s.ungemessen)} ton="ungemessen" fuss={tt("nichts wird angenommen")} /> : null}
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
