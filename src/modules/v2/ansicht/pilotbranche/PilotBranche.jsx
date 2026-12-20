// ============================================================
//  V2 · ÉCRANS · pilotbranche/PilotBranche.jsx (compte 2, C2-PILOT-BRANCHE, lot F36 = audit §17 K2) — EN LECTURE.
//  Carte de l'écran « Pilot » (ansicht/pilot/V2Pilot.jsx, Geschäftsführung + Administrator), montée par `PilotBrancheTor`
//  derrière la clé concept:v2_pilot_1218 (audit B, réutilisée ; AUS : null, l'écran Pilot reste identique).
//  Montre : « Population je Bildschirm » (17.3), les différences V1/V2 réelles (P2), les fiches (P1), les motifs de
//  suspension (P3) et la décision de passage (P4). Données réelles seulement si concept:v2_echte_daten_1217 ET
//  concept:v2_vergleich_1219 sont AN et que le droit « plan » est lu ; sinon « nicht gelesen ». Aucun bouton n'écrit : read_from reste au compte 1.
//  Modèle pur : src/modules/v2/pilot/branche.js.
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../../i18n.js"; import { datumAnzeige } from "../datumAnzeige.js";   /* I146c : fix:datum_anzeige_1219 (AUS : valeur telle quelle, à l'octet) */
import { pilotAn } from "../../pilot/pilot1218.js";
import { brancheModell } from "../../pilot/branche.js";
import { schalterLesbar } from "../pilot/schalterLesbar.js";
import { v2EchteDatenAn } from "../../anschluss/schalter.js";
import { useAppStand, heuteIso } from "../../anschluss/QuellenBand.jsx";
import { useLeser } from "../../anschluss/leserHook.js";
import { vergleichEcht } from "../../vergleich/echt.js";
import { v2VergleichAn } from "../../vergleich/schalter.js";
import { verlaufAkteur } from "../../../../lib/akteurKarte.js";
import { p3An, p3Messung, quelleText } from "../../pilot/p3Messung.js";   /* C2-PILOT-P3 : concept:v2_pilot_p3_1219 ; AUS : null */ import { usePassage1220 } from "../../pilot/passage1220.js"; import { PassageFreigabe } from "./PassageFreigabe.jsx";   /* lot 26 : concept:v2_pilot_passage_1220 ; AUS : null, rien lu */

/** Téléphone : cartes empilées (aucun tableau à défilement latéral) ; repli des détails ≥ 2.75rem. */
const BRANCHE_CSS = `.v2e [data-pilot^=branche] summary{min-height:2.75rem;display:flex;align-items:center}.v2e [data-pop-zeile]{border-top:1px solid var(--linie-weich);padding:.625rem 0}@container v2e (max-width:40rem){.v2e [data-pop-zeile] dl{display:block}.v2e [data-pop-zeile] dd{margin:0 0 .25rem}}`;
const NG = ({ w = "nicht gemessen" }) => <span className="v2e-ng">{tt(w)}</span>;
const ICH_TEXT = { sieht: "Sie sehen diesen Bildschirm", nicht: "nicht in der Population", "nicht gelesen": "Ihr Profil: nicht gelesen" };

/** Le contenu (sans lecture) : modèle déjà calculé. Exporté pour les bancs. */
export function PilotBrancheInhalt({ m, passage = null, profil = null }) {
  const { population: pop, vorschlag: v } = m;
  return (
    <div className="v2e-karte" data-pilot="branche"><style>{BRANCHE_CSS}</style>
      <h3>{tt("Pilot · Stand aus den Daten")}</h3>
      <p className="v2e-leise">{tt("Nur lesen. Hier wird nichts eingeschaltet, gespeichert oder versendet.")}</p>

      <section data-pilot="branche-population" aria-label={tt("Population je Bildschirm")}>
        <h4>{tt("Population je Bildschirm")}</h4>
        {!pop.gelesen ? <p><NG w="nicht gelesen" /></p> : (<>
          <p className="v2e-leise" data-pop-mechanismus={pop.mechanismus ? "an" : "aus"}>{tt("Schalter")} „{tt(schalterLesbar("concept:v2_population_1219"))}“: <b>{tt(pop.mechanismus ? "an" : "aus")}</b>{pop.mechanismus ? null : ` · ${tt("solange aus, sieht niemand einen Bildschirm auf „population“")}`}</p>
          {!pop.zeilen.length ? <p data-pop-leer="">{tt("Kein Bildschirm auf „population“.")}</p> : pop.zeilen.map((z) => (
            <div key={z.key} data-pop-zeile={z.key} data-zustand={z.zustand}>
              <p><b>{tt(schalterLesbar(z.key))}</b> · <span data-pop-zustand="">{tt(z.zustandText)}</span> · <span data-pop-ich={z.ich}>{tt(ICH_TEXT[z.ich])}</span></p>
              <dl>
                <dt>{tt("Profile")}</dt><dd>{z.profile.length ? z.profile.map((p) => tt(p)).join(", ") : "—"}{z.rechtFehlt.length ? <span className="v2e-leise"> · {tt("Recht fehlt")}: {z.rechtFehlt.map((p) => tt(p)).join(", ")}</span> : null}</dd>
                <dt>{tt("Konten")}</dt><dd>{z.konten ? z.konten : "—"}</dd>
                <dt>{tt("Baustellen")}</dt><dd>{z.baustellen.length ? z.baustellen.join(", ") : "—"}</dd>
                <dt>{tt("Teams")}</dt><dd>{z.teams.length ? z.teams.join(", ") : "—"}</dd>
                <dt>{tt("Zeitraum")}</dt><dd>{z.von || <NG w="nicht gesetzt" />} – {z.bis || <NG w="nicht gesetzt" />}</dd>
              </dl>
              {z.gruende.length ? <p className="v2e-leise">{z.gruende.map((g) => tt(g)).join(" · ")}</p> : null}
            </div>))}
        </>)}
        <details data-pilot="branche-vorschlag">
          <summary>{tt("Vorschlag für die Population (nicht eingeschaltet)")}</summary>
          {!v ? <p><NG w="nicht gelesen" /></p> : (<>
            <p>{tt("Profile")}: <b>{v.profile.map((p) => tt(p)).join(", ")}</b> · {tt("Zeitraum")}: <b>{v.von} – {v.bis}</b></p>
            <p>{tt("Baustellen")}: <b data-vorschlag-baustellen="">{tt(v.baustellen)}</b></p>
            <p>{tt("Bildschirme")}: {v.bildschirme.map((k) => tt(schalterLesbar(k))).join(", ")}</p>
            <p className="v2e-leise">{tt("Quelle")}: {tt(v.quelle)}</p>
            <p className="v2e-leise">{tt("Rückweg")}: {tt(v.rueckweg)}</p>
          </>)}
        </details>
      </section>

      <section data-pilot="branche-vergleich" aria-label={tt("Abweichungen V1 / V2")}>
        <h4>{tt("Abweichungen V1 / V2")}</h4>
        {!m.p2 ? <p><NG w="nicht gemessen" /> <span className="v2e-leise">· {tt(m.p2Grund)}</span></p> : (
          <p data-p2="">{`${m.p2.gleich} ${tt("gleich")} · ${m.p2.abweichungen.length} ${tt("abweichend")} (${m.p2.abweichungen.filter((a) => a.richtung === "v2_strenger").length} ${tt("V2 strenger")}, ${m.p2.abweichungen.filter((a) => a.richtung === "v2_milder").length} ${tt("V2 milder")}) · ${m.p2.nichtVergleichbar.length} ${tt("nicht beurteilbar")}`}</p>)}
        <p data-p1="">{tt("Begründete Entscheidungen")}: {!m.p1 ? <NG /> : <b>{`${m.p1.vollstaendig} ${tt("von")} ${m.p1.gesamt}`}</b>}{m.p1 && m.p1.wichtigOffen ? <span className="v2e-leise"> · {tt("wichtig offen")}: {m.p1.wichtigOffen}</span> : null}</p>
      </section>

      <section data-pilot="branche-aussetzen" aria-label={tt("Ausweitung aussetzen?")}>
        <h4>{tt("Ausweitung aussetzen?")}</h4>
        <p data-p3={m.p3.urteil}><b>{tt({ aussetzen: "aussetzen", weiter: "weiter", unklar: "unklar" }[m.p3.urteil])}</b></p>
        <ul>{[...m.p3.gruende, ...m.p3.nichtGemessen].map((g) => <li key={g}>{tt(g)}</li>)}</ul>
        {m.p3Quellen ? <p className="v2e-leise" data-p3-quellen="">{tt("Gemessen an")}: {m.p3Quellen.map((q) => tt(datumAnzeige(quelleText(q)))).join(" · ")} · {tt(m.p3Quellen[0] ? m.p3Quellen[0].umgebung : "")}</p> : null}
      </section>

      <section data-pilot="branche-passage" aria-label={tt("Nächster Schritt")}>
        <h4>{tt("Nächster Schritt")}</h4>
        <p data-p4={m.p4.naechste}><b>{tt(m.p4.naechste === "vorbereitung" ? "Vorbereitung" : "Pilot bleibt nur lesen")}</b></p>
        {m.p4.gruende.length ? <ul>{m.p4.gruende.map((g) => <li key={g}>{tt(g)}</li>)}</ul> : null}
      </section>{passage ? <PassageFreigabe passage={passage} profil={profil} /> : null}
    </div>
  );
}

function PilotBranche({ karte = null, heute = null, ich = undefined, passagePorten = null }) {
  const wer = ich !== undefined ? ich : verlaufAkteur();
  const stand = useAppStand();
  const L = useLeser();
  const echt = v2EchteDatenAn() && v2VergleichAn() && !!(L && L.darf && L.darf.plan);   // les trois : données réelles, comparaison V1/V2, droit « plan »
  const tag = heute || heuteIso();   // I24 (B-P1) : le MÊME jour que la population, et la comparaison suit minuit (jour dans les dépendances)
  const vergleich = useMemo(() => { if (!echt) return null; try { return vergleichEcht(stand, { heute: tag }); } catch { return null; } }, [echt, stand, tag]);
  const p3Schalter = p3An(); const passage = usePassage1220(passagePorten ? { porten: passagePorten } : {}); const rollen = passage && passage.modell.rollen;   // lot 26 : clé AUS → null, aucun effet, aucune lecture
  const p3 = useMemo(() => p3Messung({ an: () => p3Schalter }), [p3Schalter]);   // clé AUS → null : befunde et p3Quellen absents, sortie inchangée
  const m = useMemo(() => brancheModell({ karte, heute, ich: wer, vergleich, ...(p3 ? { befunde: p3.befunde, p3Quellen: p3.quellen } : {}), ...(rollen ? { rollen } : {}) }), [karte, heute, wer, vergleich, p3, rollen]);
  return passage ? <PilotBrancheInhalt m={m} passage={passage} profil={L && L.profil} /> : <PilotBrancheInhalt m={m} />;
}

/** L'hôte : clé concept:v2_pilot_1218 AUS → null (l'écran Pilot reste identique). */
export function PilotBrancheTor(props) {
  if (!pilotAn()) return null;
  return <PilotBranche {...props} />;
}
