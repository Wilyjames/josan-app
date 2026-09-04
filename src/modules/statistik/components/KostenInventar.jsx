// ============================================================
//  INVENTAIRE DES COÛTS — le panneau où l'on règle comment chaque coût agit.
//
//  Wortlaut 25.07 (26) : « il doit avoir un panel ou on choisit les kosten et
//  on defini ceux qui sont pauschaliser ou ceux qui sont distribuer un un
//  chantier particulier ( A-nummer , meme nom ) sur une periode precise etc »
//  Wortlaut 25.07 (27) : « on doit pouvoir avoir un inventaire de kosten ..
//  einstellen comment ces kostens wirken .. ensuite on a le vorschlag »
//
//  L'ordre du Wortlaut est un ordre de LECTURE : d'abord l'inventaire, ensuite
//  le réglage, ensuite seulement la proposition. Ce panneau est donc la
//  PREMIÈRE chose que voit le Statistiker — la file des Vorschläge n'a de sens
//  qu'une fois les règles posées.
//
//  Une ligne par catégorie, triée par ce qu'elle coûte : on règle d'abord là où
//  il y a de l'argent.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { C } from "../../../styles.js";
import { darfSchreiben } from "../../../lib/roles.js";
// La table des libellés vit dans son fichier (Fast Refresh + testabilité).
import { KAT_LABEL } from "../kostenKategorien.js";
import {
  kostenInventar, KOSTEN_WIRKUNG, wirkungMeta, KOSTENMODELL_STANDARD,
  // n°85 : l'inventaire compte sur une PÉRIODE, comme le moteur — et il la dit.
  periodenKey, periodenTitel,
} from "../logic.js";

const katLabel = (k) => KAT_LABEL[k] || k;

function Zeile({ z, setzen, zuruecksetzen, toast, akteur, drole, darf = true, monat = null }) {
  const [busy, setBusy] = useState(false);
  const meta = wirkungMeta(z.wirkung);

  // 04.09.2026 (audit §6.6, ligne « Kostenmodell d'une catégorie ») — CE
  // PANNEAU DÉPLAÇAIT DES MILLIERS D'EUROS SANS DIRE QUI. Deux défauts, un
  // seul geste : (1) `KostenInventar` était rendu sans `drole` → aucune garde,
  // le sélecteur était ouvert à tout profil qui atteignait l'écran ;
  // (2) l'appel ne portait pas `akteur` → `logEreignis({akteur: undefined})`,
  // contre la doctrine que la porte cite elle-même trois lignes plus haut.
  // Les deux champs voyagent maintenant avec le geste, plus le mois affiché,
  // qui laisse le verrou du Monatsabschluss refuser.
  const aendern = async (wirkung) => {
    if (wirkung === z.wirkung) return;
    setBusy(true);
    try {
      await setzen({ kategorie: z.kategorie, wirkung, akteur, drole, monat });
      toast && toast(`✓ ${katLabel(z.kategorie)} — ${tt(wirkungMeta(wirkung).label)}`);
    } catch (e) { toast && toast(e.message, "err"); }
    setBusy(false);
  };

  return (
    <div className="ki-zeile">
      <div className="ki-kat">
        <b>{tt(katLabel(z.kategorie))}</b>
        <span className="fns">
          {z.anzahl
            ? `${z.anzahl} ${tt("Position(en)")} · ${euro(z.summe)}`
            : tt("noch keine Position")}
        </span>
      </div>

      <select className="inp ki-wahl" value={z.wirkung} disabled={busy || !darf}
        onChange={(e) => aendern(e.target.value)}>
        {KOSTEN_WIRKUNG.map((w) => (
          <option key={w} value={w}>{wirkungMeta(w).ic} {tt(wirkungMeta(w).label)}</option>
        ))}
      </select>

      <div className="ki-status">
        {!z.istStandard && darf && (
          <button className="linkbtn" disabled={busy}
            title={`${tt("Standard")}: ${tt(wirkungMeta(KOSTENMODELL_STANDARD[z.kategorie] || "pauschal_tage").label)}`}
            onClick={async () => {
              setBusy(true);
              try { await zuruecksetzen({ kategorie: z.kategorie, akteur, drole, monat }); toast && toast(tt("Auf Standard zurückgesetzt")); }
              catch (e) { toast && toast(e.message, "err"); }
              setBusy(false);
            }}>↺ {tt("Standard")}</button>
        )}
        {/* Une position qui porte SA propre règle échappe au réglage de la
            catégorie. Le taire donnerait l'illusion d'avoir tout réglé. */}
        {z.eigeneRegel > 0 && (
          <span className="wchip" style={{ background: C.lineSoft, color: C.amber }}
            title={tt("Diese Positionen tragen eine eigene Regel und folgen dieser Einstellung NICHT.")}>
            {z.eigeneRegel}{tt("×")} {tt("eigene Regel")}
          </span>
        )}
      </div>

      <div className="ki-wirkt fns">{meta.ic} {tt(meta.label)}</div>
    </div>
  );
}

export default function KostenInventar({ st, toast, periode = null, ankerIso = null, satzBasis = null,
  drole = "statistiker", akteur = null }) {
  const darf = darfSchreiben("kosten", drole);
  // Le mois AFFICHÉ : quand la vue est posée sur un mois clos, le réglage se
  // refuse à la porte au lieu de rejouer une paie déjà versée.
  const monat = periode === "monat"
    ? String(periodenKey(ankerIso || new Date(), "monat")).slice(0, 7) : null;
  // n°85 : mêmes euros que la Rentabilität — récurrences dépliées, taux valués
  // sur la même base. Un inventaire qui compte moins que le moteur ment sur ce
  // qu'il promet de montrer.
  const inv = kostenInventar({
    kostenPositionen: st.alleKosten || [],
    einstellungen: st.einstellungen,
    periode, ankerIso: ankerIso || new Date(), satzBasis: satzBasis || {},
  });
  const gesamt = inv.reduce((s, z) => s + z.summe, 0);
  const geregelt = inv.filter((z) => !z.istStandard).length;

  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">🧮</span>
        <span className="sec-t">{tt("KOSTEN-INVENTAR — WIE WIRKEN DIESE KOSTEN?")} ({inv.length})</span>
        <span className="grow" />
        {/* Un total sans période ne se compare à rien : on écrit laquelle. */}
        {periode && <span className="wchip" style={{ background: C.lineSoft }}>
          {periodenTitel(periodenKey(ankerIso || new Date(), periode), periode)}</span>}
        <span className="wchip" style={{ background: C.lineSoft }}>{euro(gesamt)}</span>
        {geregelt > 0 &&
          <span className="wchip" style={{ background: C.lineSoft, color: C.prim }}>
            {geregelt} {tt("angepasst")}</span>}
      </div>
      <div className="sec-b">
        <div className="hint">
          {tt("Hier wird entschieden, WIE jede Art von Kosten auf die Baustellen wirkt — erst danach schlägt die App eine Zuordnung vor. Kfz-Kosten und ihre Versicherungen gehören auf ALLE Baustellen (der ganze Fuhrpark fährt für alle); Material gehört auf die Baustelle, auf die es geht. Eine Position kann jederzeit eine eigene Regel tragen — die schlägt diese Einstellung.")}
        </div>
        <div className="ki-kopf fns no-print">
          <span>{tt("Kostenart")}</span><span>{tt("Wirkung einstellen")}</span>
          <span>{tt("Status")}</span><span>{tt("Ergebnis")}</span>
        </div>
        {inv.map((z) => (
          <Zeile key={z.kategorie} z={z} toast={toast}
            akteur={akteur} drole={drole} darf={darf} monat={monat}
            setzen={st.kostenmodellSetzen} zuruecksetzen={st.kostenmodellZuruecksetzen} />
        ))}
        <div className="hint" style={{ marginTop: 10 }}>
          {tt("« Nicht umlegen » = Gemeinkosten: der Betrag bleibt sichtbar, belastet aber keine einzige Baustelle. « Direkt » braucht ein Ziel — A-Nr. oder Baustellenname; die A-Nr. gilt zuerst, denn sie ändert sich nicht.")}
        </div>
      </div>
    </section>
  );
}
