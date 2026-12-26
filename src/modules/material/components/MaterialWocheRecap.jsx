// ============================================================
//  11.11.2026 · RÉCAPITULATIF DE LA SEMAINE — MATERIAL, l'écran.
//  HOTFIX-FLOTTE, complément 2 de Proprietaire (12:15Z), point 4 : « par semaine,
//  par Baustelle : matériel sorti, rendu, manquant, loué (Mietmaterial) et
//  coût ; pour la semaine suivante, le besoin anticipé si le plan le dit ».
//
//  LECTURE SEULEMENT : aucun bouton n'écrit, aucune porte n'est appelée.
//  Les montants sont derrière `mieteGeldSicht` (décision n°34), comme partout
//  dans Mietmaterial : qui ne voit pas les euros lit « — » et sait pourquoi.
//
//  AUCUNE CLASSE CSS NEUVE — `src/styles.js` est tenu par A.hotfix-bureau :
//  on n'emploie que les classes que le module utilise déjà (`sec`, `kf-zahl`,
//  `tbl`, `tbl-wrap`, `lbl`, `inp`, `hint`, `tnum`, `kf-chip`).
//  Et AUCUNE ligne dans App.jsx : `MaterialModulKopf` est monté sur chaque
//  page du module et porte déjà `mat`, `weeks` et `week` — c'est lui qui
//  affiche cet écran quand son Reiter est actif.
// ============================================================
import { useMemo, useState } from "react"; import { leerSatz, QUELLE, zahlOderStrich } from "../../../lib/planUngelesen.js";
import { useProjekteFuerEnde } from "../useProjekteFuerEnde.js";   // 14.11 · train 42 : la clôture du projet termine la Baustelle (interrupteur AUS)
import { secIkone, zeichen } from "../../gemeinsam/SecIkone.jsx";
import { tt } from "../../../i18n.js";
import { clean, euro } from "../../../lib/format.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { mieteGeldSicht, mieteHeute, mieteTag } from "../miete.js";
import { einheitenWort } from "../verfolgungKpis.js";   // §17.18 : le mot des unités, une seule autorité
import { csvDownload } from "../../../lib/export/datev.js";
import { materialWocheRecap, bekannteWochen, zeileLeer, wochenEnde,
  materialWocheTrend, materialWocheAnomalien, materialWocheCsv, WOCHE_ANOMALIE } from "../materialWoche.js";

const GELD_HINWEIS = "Beträge sieht nur, wer die Mietkosten sehen darf.";
const TREND_WOCHEN = 6;
/** Le mot de chaque anomalie. La logique rend un `art`, l'écran la phrase :
 *  aucun texte n'est écrit dans `materialWoche.js`. */
const ANOMALIE_WORT = {
  [WOCHE_ANOMALIE.DRAUSSEN_WAECHST]: "Mehr draußen als in der Woche davor",
  [WOCHE_ANOMALIE.LANGE_DRAUSSEN]: "Seit langem draußen, nichts zurück",
  [WOCHE_ANOMALIE.VERLUST_HAEUFT]: "Verlust in dieser Woche gemeldet",
  [WOCHE_ANOMALIE.MIETE_SIGNAL]: "Mietmaterial: Rückgabe klären",
  [WOCHE_ANOMALIE.MIETE_OHNE_BAUSTELLE]: "Gemietet, aber keine Baustelle hinterlegt",
  [WOCHE_ANOMALIE.AUSGANG_OHNE_PLAN]: "Ausgegeben, nichts zurück, nächste Woche nicht geplant",
};
/** Et QUEL signal, pour une location : sans ce mot, « Rückgabe klären » ne dit
 *  pas si le retour est en retard ou si la Baustelle a quitté le plan. Ce sont
 *  les quatre signaux de `mieteHinweise` / `mieteHinweiseVoll`. */
const SIGNAL_WORT = {
  ueberfaellig: "Rückgabe überfällig",
  bald: "Rückgabe fällig",
  baustelle_beendet: "Baustelle beendet",
  nicht_im_plan: "Baustelle nicht (mehr) im Plan",
};
const ZAHL = (n) => (n == null ? "" : String(n));
const ecartWort = (n) => (n > 0 ? `+${n}` : String(n));
// §17.18 : l'écart se dit FAMILLE PAR FAMILLE — une variation de somme mélangée
// n'est pas une variation. Rien n'a changé → rien à dire.
const ecartJeWort = (liste = []) => (Array.isArray(liste) ? liste : [])
  .filter((e) => e && e.zuwachs)
  .map((e) => `${ecartWort(e.zuwachs)} ${e.einheit}`).join(" · ");
const wortJe = (liste = []) => einheitenWort(liste);
const deTag = (t) => (mieteTag(t) ? `${t.slice(8, 10)}.${t.slice(5, 7)}.${t.slice(0, 4)}` : "—");
//  11.11.2026 · audit JOSAN-P1-027 · n°109(b) — « chaque ligne de matériel
//  porte son UNITÉ à côté de la Menge et s'affiche PARTOUT où la Menge se
//  montre ». Sans unité connue, on écrit le nombre seul : on n'invente
//  jamais « Stück ».
const MENGE_OHNE_EINHEIT = "Mehrere Einheiten in diesem Bedarf — die Zahl ist die Summe der Positionen, keine Menge in einer Einheit.";
//  11.11.2026 · DEUX SORTES D'ARGENT, DEUX LIGNES — ET ELLES SONT DÉJÀ
//  TRACÉES PAR LA MAISON :
//   · le PRIX DU CATALOGUE est ouvert à qui voit le module : la table de
//     l'inventaire écrit `euro(a.preis)` pour tous les profils qui ont la vue
//     Material (`App.jsx:15896`, aucune garde), et l'analyse §6.6 de
//     `MaterialLage` affiche déjà en euros ce que la perte et l'immobilisé
//     coûtent, sans garde non plus ;
//   · le PRIX DU LOUEUR (loyer, Kaution, frais) est réservé à
//     `mieteGeldSicht` — c'est la décision Mietmaterial du 11.11.
//  La VALEUR DU VERLUST est du premier genre : quantité perdue × prix de la
//  fiche, deux colonnes que le lecteur a déjà sous les yeux. La cacher au
//  Teamleiter — celui qui court après le matériel sur le chantier — ne
//  protégeait rien et lui retirait le seul chiffre qui dit ce que la perte
//  coûte. Elle s'affiche donc sans garde ; les montants de LOCATION restent
//  derrière `betrag()`.
const mitEinheit = (menge, einheit) => (clean(einheit) ? `${menge} ${clean(einheit)}` : `${menge}`);
const rund = (x) => Math.round((Number(x) || 0) * 100) / 100;
/** Le lundi de la semaine d'un jour de Berlin. */
function montagVon(tag) {
  const t = mieteTag(tag);
  if (!t) return "";
  const d = new Date(`${t}T12:00:00Z`);
  if (isNaN(d)) return "";
  const vor = (d.getUTCDay() || 7) - 1;
  d.setUTCDate(d.getUTCDate() - vor);
  return d.toISOString().slice(0, 10);
}

export default function MaterialWocheRecap({ mat = {}, weeks = [], week = null, drole = "", klappbar = false }) {
  const geld = mieteGeldSicht(drole);
  const heute = mieteHeute();
  const montagHeute = montagVon(heute);
  const planMontag = (week && mieteTag(week.monday)) || "";
  const [montag, setMontag] = useState(planMontag || montagHeute);
  const [alleZeigen, setAlleZeigen] = useState(false);
  // `klappbar` : tant que le récapitulatif est invité sur « Lage & Analyse »
  // (voir MaterialModulKopf), il s'ouvre REPLIÉ pour ne pas pousser l'écran
  // existant vers le bas. Avec son propre Reiter, il s'affiche d'emblée.
  const [offen, setOffen] = useState(!klappbar);

  const wochen = useMemo(() => bekannteWochen(weeks, mat.bewegungen, montagHeute), [weeks, mat.bewegungen, montagHeute]);
  const r = useMemo(() => materialWocheRecap({ inventar: mat.inventar || [], bewegungen: mat.bewegungen || [],
    miete: mat.miete || [], weeks, montag, heute }), [mat.inventar, mat.bewegungen, mat.miete, weeks, montag, heute]);
  const zeilen = alleZeigen ? r.zeilen : r.zeilen.filter((z) => !zeileLeer(z));
  const betrag = (n) => (geld ? euro(n) : "—");
  const trend = useMemo(() => materialWocheTrend({ inventar: mat.inventar || [], bewegungen: mat.bewegungen || [],
    miete: mat.miete || [], weeks, montag, anzahl: TREND_WOCHEN, heute }), [mat.inventar, mat.bewegungen, mat.miete, weeks, montag, heute]);
  const projekte = useProjekteFuerEnde();   // 14.11 · train 42 : AUS → null, rien n'est lu
  const anomalien = useMemo(() => materialWocheAnomalien({ inventar: mat.inventar || [], bewegungen: mat.bewegungen || [],
    miete: mat.miete || [], weeks, montag, heute, projekte }), [mat.inventar, mat.bewegungen, mat.miete, weeks, montag, heute, projekte]);
  // L'export n'écrit rien dans l'app : il rend un fichier à la personne.
  const exportieren = () => csvDownload(materialWocheCsv(r, { geld }), `Josan_Material_Woche_${r.montag || montag}.csv`);

  return (
    <section className="sec" data-anker="material-woche-recap">
      <div className="sec-h"><span className="sec-n">{secIkone("📅")}</span>
        <span className="sec-t">{tt("WOCHENRÜCKBLICK MATERIAL")}</span>
        <span className="sec-act fns">{deTag(r.montag)} – {deTag(r.bis || wochenEnde(montag))} · {zahlOderStrich(zeilen.length, QUELLE.material)} {tt(zeilen.length === 1 ? "Baustelle" : "Baustellen")}</span></div>
      <div className="sec-b">
        {klappbar && (
          <button type="button" className="btn-ghost sm no-print" aria-expanded={offen} data-anker="material-woche-klappe"
            onClick={() => setOffen((x) => !x)}>
            {tt(offen ? "Wochenrückblick ausblenden" : "Wochenrückblick anzeigen")}</button>
        )}
        {!offen ? null : <>
        {!geld && <div className="hint" data-anker="material-woche-ohne-betraege">{zeichen("🔒")} {tt(GELD_HINWEIS)}</div>}

        <div className="no-print">
          <label className="lbl">{tt("Woche (Montag)")}
            <JosanWahl lesen className="inp" value={montag} data-anker="material-woche-wahl"
              onChange={(e) => setMontag(e.target.value)}>
              {!wochen.includes(montag) && <option value={montag}>{deTag(montag)}</option>}
              {wochen.map((m) => <option key={m} value={m}>{deTag(m)}{m === montagHeute ? ` · ${tt("diese Woche")}` : ""}</option>)}
            </JosanWahl></label>
        </div>

        <div className="kf-zahlen" data-anker="material-woche-zahlen">
          {/* §17.18 — chaque unité pour elle-même : « 20 Stück · 50 Meter », jamais « 70 ». */}
          <div className="kf-zahl"><b className="tnum">{wortJe(r.summe.einheiten && r.summe.einheiten.ausgegeben)}</b><span>{tt("ausgegeben")}</span></div>
          <div className="kf-zahl"><b className="tnum">{wortJe(r.summe.einheiten && r.summe.einheiten.zurueck)}</b><span>{tt("zurückgegeben")}</span></div>
          <div className="kf-zahl"><b className={"tnum" + (r.summe.verloren ? " red" : "")}>{wortJe(r.summe.einheiten && r.summe.einheiten.verloren)}</b><span>{tt("als Verlust gemeldet")}</span></div>
          {/*  §6.6 — « ce que le matériel coûte pour rien ». La valeur de ce
              qui est perdu arrive ici parce que c'est l'écran qui est MONTÉ :
              `materialAnalyse` sait la calculer, mais le legacy ne lui passe
              jamais une position perdue (signalé à A). Derrière
              `mieteGeldSicht`, comme tous les montants de cet écran.  */}
          {r.summe.verloren > 0 && (
            <div className="kf-zahl" data-anker="material-woche-verlust-wert">
              <b className={"tnum" + (r.summe.verlustWertCt ? " red" : "")}>{euro(rund(r.summe.verlustWertCt / 100))}</b>
              <span>{tt("Wert des Verlusts")}</span></div>
          )}
          <div className="kf-zahl"><b className={"tnum" + (r.summe.nochDraussen ? " amber" : "")}>{wortJe(r.summe.einheiten && r.summe.einheiten.nochDraussen)}</b><span>{tt("noch draußen (Ende der Woche)")}</span></div>
          <div className="kf-zahl"><b className="tnum">{r.summe.mieten}</b><span>{tt("gemietete Positionen")}</span></div>
          <div className="kf-zahl" title={geld ? undefined : tt(GELD_HINWEIS)}><b className="tnum">{betrag(r.summe.mietKosten)}</b><span>{tt("Mietkosten der Woche")}</span></div>
        </div>
        {(r.summe.transferEin > 0 || r.summe.transferAus > 0) && (
          <div className="hint" data-anker="material-woche-transfer">
            {tt("Darin enthalten")}: {r.summe.transferEin} {tt("per Transfer angekommen")} · {r.summe.transferAus} {tt("per Transfer weitergegeben")} — {tt("kein Materialgang aus dem Lager.")}
          </div>
        )}
        {r.mieteOhneBaustelle > 0 && (
          <div className="hint" data-anker="material-woche-miete-ohne-baustelle">
            {r.mieteOhneBaustelle} {tt("gemietete Position ohne Baustelle — unter „—“ geführt.")}
          </div>
        )}

        {!zeilen.length
          ? <div className="hint" data-anker="material-woche-leer">{tt(leerSatz("In dieser Woche wurde kein Material bewegt und nichts gemietet.", QUELLE.material))}</div>
          : (<div className="table-scroll tbl-wrap"><table className="tbl" data-anker="material-woche-tbl">
            <thead><tr>
              <th>{tt("Baustelle")}</th>
              <th className="r">{tt("ausgegeben")}</th>
              <th className="r">{tt("zurück")}</th>
              <th className="r">{tt("Verlust")}</th>
              <th className="r">{tt("noch draußen")}</th>
              <th className="r">{tt("gemietet")}</th>
              <th className="r">{tt("Mietkosten")}</th>
              <th className="r">{tt("Kaution")}</th>
              <th>{tt("nächste Woche (Plan)")}</th>
            </tr></thead>
            <tbody>
              {zeilen.map((z) => (
                <tr key={z.baustelle} data-anker="material-woche-zeile" data-baustelle={z.baustelle}>
                  <td>{z.baustelle}</td>
                  <td className="r tnum" data-l={tt("ausgegeben")}>{z.ausgegeben ? wortJe(z.einheiten && z.einheiten.ausgegeben) : "—"}</td>
                  <td className="r tnum" data-l={tt("zurück")}>{z.zurueck ? wortJe(z.einheiten && z.einheiten.zurueck) : "—"}</td>
                  <td className={"r tnum" + (z.verloren ? " red" : "")} data-l={tt("Verlust")}>{z.verloren ? wortJe(z.einheiten && z.einheiten.verloren) : "—"}
                    {z.verloren > 0 && z.verlustWertCt > 0
                      ? <span className="fns"> · {euro(rund(z.verlustWertCt / 100))}</span> : null}</td>
                  <td className={"r tnum" + (z.nochDraussen ? " amber" : "")} data-l={tt("noch draußen")}>{z.nochDraussen ? wortJe(z.einheiten && z.einheiten.nochDraussen) : "—"}</td>
                  <td className="r tnum" data-l={tt("gemietet")}>{z.mieten || "—"}</td>
                  <td className="r tnum" data-l={tt("Mietkosten")} title={geld ? undefined : tt(GELD_HINWEIS)}>{z.mieten ? betrag(z.mietKosten) : "—"}</td>
                  <td className="r tnum" data-l={tt("Kaution")} title={geld ? undefined : tt(GELD_HINWEIS)}>{z.kaution ? betrag(z.kaution) : "—"}</td>
                  <td data-l={tt("nächste Woche (Plan)")}>{z.planNaechste
                    ? <span className="kf-chip" title={z.planNaechste.einheitenGemischt ? tt(MENGE_OHNE_EINHEIT) : undefined}>{z.planNaechste.positionen} {tt(z.planNaechste.positionen === 1 ? "Position" : "Positionen")} · {mitEinheit(z.planNaechste.menge, z.planNaechste.einheitenGemischt ? "" : z.planNaechste.einheit)}</span>
                    : <span className="fns">{tt(leerSatz("nichts geplant", QUELLE.material))}</span>}</td>
                </tr>
              ))}
            </tbody>
          </table></div>)}

        <button type="button" className="btn-ghost sm no-print" data-anker="material-woche-csv"
          disabled={!r.zeilen.length} title={!r.zeilen.length ? tt("Keine Bewegungen in dieser Woche") : undefined}
          onClick={exportieren}>⬇ {tt("CSV dieser Woche")}</button>

        {r.zeilen.length > zeilen.length && (
          <button type="button" className="btn-ghost sm no-print" aria-expanded={alleZeigen} data-anker="material-woche-alle"
            onClick={() => setAlleZeigen((x) => !x)}>
            {tt(alleZeigen ? "Baustellen ohne Bewegung ausblenden" : "Baustellen ohne Bewegung anzeigen")} ({r.zeilen.length - zeilen.length})</button>
        )}

        {anomalien.length > 0 && (<>
          <div className="sec-h" style={{ marginTop: 12 }}><span className="sec-n">{secIkone("⚠")}</span>
            <span className="sec-t">{tt("WAS AUFFÄLLT")}</span><span className="sec-act fns">{anomalien.length}</span></div>
          <ul data-anker="material-woche-anomalien">
            {anomalien.map((a, i) => (
              <li key={`${a.art}-${a.baustelle}-${a.artikelId || a.bezeichnung || i}`} data-art={a.art}>
                <b>{a.baustelle}</b> — {tt(ANOMALIE_WORT[a.art] || a.art)}
                {a.signal ? ` · ${tt(SIGNAL_WORT[a.signal] || a.signal)}` : ""}
                {a.tage != null ? ` · ${a.tage} ${tt(a.tage === 1 ? "Tag" : "Tagen")}` : ""}
                {a.artikel ? ` · ${a.artikel}` : ""}
                {a.menge != null ? ` · ${ZAHL(a.menge)}` : ""}
                {a.ausgegebenJeEinheit ? ` · ${wortJe(a.ausgegebenJeEinheit)}` : ""}
                {a.seitTagen != null ? ` · ${tt("seit")} ${a.seitTagen} ${tt(a.seitTagen === 1 ? "Tag" : "Tagen")}` : ""}
                {/* §17.18 : ce qui a GRANDI se dit par unité — « +20 Stück »,
                    jamais l'écart d'une somme mélangée. */}
                {a.gewachsen ? ` · ${ecartJeWort(a.gewachsen)}` : (a.zuwachs != null ? ` · ${ecartWort(a.zuwachs)}` : "")}
                {a.verlorenJeEinheit ? ` · ${wortJe(a.verlorenJeEinheit)}`
                  : (a.verloren != null ? ` · ${ZAHL(a.verloren)}` : "")}
                {a.bezeichnung ? ` · ${a.bezeichnung}` : ""}
              </li>
            ))}
          </ul>
        </>)}

        {trend.length > 1 && (<>
          <div className="sec-h" style={{ marginTop: 12 }}><span className="sec-n">{secIkone("📈")}</span>
            <span className="sec-t">{tt("TENDENZ DER LETZTEN WOCHEN")}</span><span className="sec-act fns">{trend.length}</span></div>
          <div className="table-scroll tbl-wrap"><table className="tbl" data-anker="material-woche-trend">
            <thead><tr><th>{tt("Woche ab")}</th><th className="r">{tt("ausgegeben")}</th><th className="r">{tt("zurück")}</th>
              <th className="r">{tt("Verlust")}</th><th className="r">{tt("noch draußen")}</th><th className="r">{tt("Mietkosten")}</th>
              <th className="r">{tt("Baustellen")}</th></tr></thead>
            <tbody>
              {trend.map((w) => (
                <tr key={w.montag} data-anker="material-woche-trend-zeile" data-woche={w.montag}>
                  <td>{deTag(w.montag)}</td>
                  <td className="r tnum" data-l={tt("ausgegeben")}>{wortJe(w.summe.einheiten && w.summe.einheiten.ausgegeben)}{w.einheitenEcart && ecartJeWort(w.einheitenEcart.ausgegeben) ? <small className="fns"> {ecartJeWort(w.einheitenEcart.ausgegeben)}</small> : null}</td>
                  <td className="r tnum" data-l={tt("zurück")}>{wortJe(w.summe.einheiten && w.summe.einheiten.zurueck)}{w.einheitenEcart && ecartJeWort(w.einheitenEcart.zurueck) ? <small className="fns"> {ecartJeWort(w.einheitenEcart.zurueck)}</small> : null}</td>
                  <td className={"r tnum" + (w.summe.verloren ? " red" : "")} data-l={tt("Verlust")}>{wortJe(w.summe.einheiten && w.summe.einheiten.verloren)}</td>
                  <td className={"r tnum" + (w.summe.nochDraussen ? " amber" : "")} data-l={tt("noch draußen")}>{wortJe(w.summe.einheiten && w.summe.einheiten.nochDraussen)}</td>
                  <td className="r tnum" data-l={tt("Mietkosten")} title={geld ? undefined : tt(GELD_HINWEIS)}>{betrag(w.summe.mietKosten)}</td>
                  <td className="r tnum" data-l={tt("Baustellen")}>{w.baustellen}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        </>)}

        <div className="sec-h" style={{ marginTop: 12 }}><span className="sec-n">{secIkone("→")}</span>
          <span className="sec-t">{tt("NÄCHSTE WOCHE — ERWARTETER BEDARF")}</span>
          <span className="sec-act fns">{deTag(r.naechste.montag)} · {zahlOderStrich(r.naechste.zeilen.length, QUELLE.material)} {tt(r.naechste.zeilen.length === 1 ? "Baustelle" : "Baustellen")}</span></div>
        {!r.naechste.zeilen.length
          ? <div className="hint" data-anker="material-woche-naechste-leer">{tt(leerSatz("Der Plan sagt für die nächste Woche noch keinen Materialbedarf.", QUELLE.material))}</div>
          : (<div className="table-scroll tbl-wrap"><table className="tbl" data-anker="material-woche-naechste-tbl">
            <thead><tr><th>{tt("Baustelle")}</th><th className="r">{tt("Positionen")}</th><th className="r">{tt("Menge")}</th><th>{tt("Material")}</th></tr></thead>
            <tbody>
              {r.naechste.zeilen.map((p) => (
                <tr key={p.baustelle} data-anker="material-woche-naechste-zeile" data-baustelle={p.baustelle}>
                  <td>{p.baustelle}</td>
                  <td className="r tnum" data-l={tt("Positionen")}>{p.positionen}</td>
                  <td className="r tnum" data-l={tt("Menge")}
                    {...(p.einheitenGemischt ? { "data-anker": "material-woche-einheiten-gemischt", title: tt(MENGE_OHNE_EINHEIT) } : {})}>
                    {mitEinheit(p.menge, p.einheitenGemischt ? "" : p.einheit)}{p.einheitenGemischt ? <span className="fns"> *</span> : null}</td>
                  <td data-l={tt("Material")}>{p.artikel.slice(0, 6).map((a) => (
                    <span key={`${p.baustelle}-${a.name}`} className="kf-chip"
                      title={a.einheitKonflikt ? tt("Der Plan schreibt für diesen Artikel mehrere Einheiten.") : undefined}>
                      {a.name} · {mitEinheit(a.menge, a.einheit)}{a.einheitKonflikt ? " ⚠" : ""}{a.taeglich ? ` · ${tt("täglich")}` : ""}</span>
                  ))}{p.artikel.length > 6 ? <span className="fns"> +{p.artikel.length - 6}</span> : null}</td>
                </tr>
              ))}
            </tbody>
          </table></div>)}
        </>}
      </div>
    </section>
  );
}
