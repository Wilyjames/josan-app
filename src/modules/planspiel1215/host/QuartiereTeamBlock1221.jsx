// ============================================================
//  L7 P-V2-QUARTIERE-TEAM · 21.12.2026 — la VUE du bloc « Team, Posten, Ressourcen » sous la vue d'ensemble « Quartiere »
//  (clé planspiel:v2_quartiere_team_1221 AN seulement ; AUS : ce morceau n'est jamais chargé). Rien de neuf n'est calculé ici.
//  CORRECTIF K-PS-QUART2 (21.12) : HORS de src/modules/v2, n'importe RIEN de la V2 (garde zeit V2_HOSTS, liste inchangée).
//   ① « Neue Baustelle » (§3.2, §7.2) : BLOQUÉ — la carte NeueBaustelleKarte n'est montée que par v2/anschluss/EchtAnsicht.jsx ;
//      aucun hôte inscrit ne l'expose seule → « Hier nicht verfügbar. » (elle reste dans Mein Zwilling).
//   ② « Posten nach vertraglicher Priorität » (§7.6) : BLOQUÉ — le moteur postenNachPrioritaet (v2/modell) n'a pas de voie.
//   ③ Bett, Material, Fahrzeug je Schicht et le double retrait (§7.8) : le modèle de ./quartiereTeam1221.js.
//   ④ « Vorlieben (nur bei Gleichstand) » (L14, §7.3) : ./PraeferenzenTeil1221.jsx, rendue seulement si team.praeferenzen
//      (clé planspiel:v2_praeferenzen_1221 AN) ; Projekt : refusé (BLOQUÉ, domaine manuel).
//  Rem et var(--fs-*), 1px seulement ; aucune liste déroulante ; aucun nom de personne en ③.
// ============================================================
import { PraeferenzenTeil, TEXT as PRAEF_TEXT } from "./PraeferenzenTeil1221.jsx";   // L14 1221 (AUS : team.praeferenzen absent, rien rendu)

export const TEXT = Object.freeze({
  titel: "Team, Posten, Ressourcen",
  satz: "Hier prüfst du Bett, Material und Fahrzeug jeder Schicht der Woche. Nur Lesen: der Wochenplan ändert sich nicht, nichts wird gebucht.",
  team: "Neue Baustelle: Team, Termin, Nächte",
  teamWo: "Hier nicht verfügbar. Die Karte „Neue Baustelle“ bleibt in Mein Zwilling erreichbar.",
  posten: "Posten nach vertraglicher Priorität",
  postenWo: "Hier nicht verfügbar.",
  res: "Bett, Material, Fahrzeug je Schicht",
  resWas: "Für jede Schicht der Woche: Bett, Material und Fahrzeug, wie der Zwilling sie geprüft hat. Darunter: was doppelt entnommen oder belegt ist.",
  doppelt: "Doppelt entnommen oder belegt",
  keinDoppelt: "Nichts doppelt entnommen oder belegt.",
  keineSchicht: "Keine Schicht in dieser Woche.",
});
/** L'ancre du bloc (même littéral que la porte, ./quartiereTeamTor1221.jsx ; banc : égalité). */
export const BLOCK_ID = "pq-team-1221";

export const QUARTIERE_TEAM_CSS = `
.ps1215 .pq-team{display:flex;flex-direction:column;gap:.75rem;margin:.75rem;padding:.75rem;border:1px solid var(--ps-rand2,#2A4A61);border-radius:.875rem;color:var(--tx-body,#B9CEDC)}
.ps1215 .pq-team h2{margin:0;font-size:var(--fs-lg);line-height:1.25;color:var(--tinte,#E8F1F7)}
.ps1215 .pq-team h3{margin:0;font-size:var(--fs-md);line-height:1.3;color:var(--tinte,#E8F1F7)}
.ps1215 .pq-team p{margin:0;font-size:var(--fs-sm);line-height:1.4}
.ps1215 .pq-teil{display:flex;flex-direction:column;gap:.5rem;min-width:0}
.ps1215 .pq-aus{padding:.5rem .75rem;border:1px dashed var(--ps-rand2,#2A4A61);border-radius:.625rem;color:var(--tx-muted,#8FA6B8)}
.ps1215 .pq-liste{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:.375rem}
.ps1215 .pq-zeile{display:flex;flex-direction:column;gap:.25rem;padding:.5rem .625rem;border:1px solid var(--ps-rand2,#2A4A61);border-radius:.625rem;font-size:var(--fs-sm);line-height:1.35;min-width:0}
.ps1215 .pq-zeile b{color:var(--tinte,#E8F1F7);overflow-wrap:anywhere}
.ps1215 .pq-felder{display:flex;flex-wrap:wrap;gap:.25rem .5rem}
.ps1215 .pq-feld{overflow-wrap:anywhere;min-width:0}
.ps1215 .pq-feld[data-zustand="nicht_moeglich"]{color:var(--pi-gefahr,#F08A7E)}
.ps1215 .pq-feld[data-zustand="zu_bestaetigen"]{color:var(--pi-warn,#F2C14E)}
.ps1215 .pq-feld[data-zustand="bereit"]{color:var(--pi-ok,#7BD389)}
`;

const ZEICHEN = { bereit: "✓", zu_bestaetigen: "◷", nicht_moeglich: "!" };

function RessourcenTeil({ m }) {
  if (!m || !m.gelesen) return <p className="pq-aus" role="status">{(m && m.text) || "Wochenrechnung: nicht gelesen"}</p>;
  return (
    <>
      {m.zeilen.length ? (
        <ul className="pq-liste" aria-label={TEXT.res}>
          {m.zeilen.map((z) => (
            <li key={z.id || z.titel} className="pq-zeile"><b>{z.titel}</b>
              <span className="pq-felder">{z.felder.map((f) => <span key={f.k} className="pq-feld" data-res={f.k} data-zustand={f.zustand || undefined}>{f.wort}: {ZEICHEN[f.zustand] ? <span aria-hidden="true">{ZEICHEN[f.zustand]} </span> : null}{f.text}</span>)}</span>
            </li>
          ))}
        </ul>
      ) : <p>{TEXT.keineSchicht}</p>}
      <h3>{TEXT.doppelt}</h3>
      {m.doppelt.length ? (
        <ul className="pq-liste" aria-label={TEXT.doppelt} data-pq-doppelt="">
          {m.doppelt.map((d, i) => <li key={i} className="pq-zeile"><b>{d.wort}: {d.text}</b><span>{d.schicht}</span></li>)}
        </ul>
      ) : <p data-pq-doppelt="">{TEXT.keinDoppelt}</p>}
    </>
  );
}

/** Le bloc ; `team` = modell.team1221 (./quartiereTeam1221.js). */
export function QuartiereTeamBlock({ team }) {
  const t = team && typeof team === "object" ? team : {};
  return (
    <section className="pq-team" id={BLOCK_ID} data-pq-team="" aria-label={TEXT.titel}>
      <style>{QUARTIERE_TEAM_CSS}</style>
      <h2>{TEXT.titel}</h2>
      <p>{TEXT.satz}</p>
      <div className="pq-teil" data-teil="ressourcen"><h3>{TEXT.res}</h3><p>{TEXT.resWas}</p><RessourcenTeil m={t.ressourcen} /></div>
      <div className="pq-teil" data-teil="team"><h3>{TEXT.team}</h3><p className="pq-aus" role="note" data-nicht-verfuegbar="team">{TEXT.teamWo}</p></div>
      <div className="pq-teil" data-teil="posten"><h3>{TEXT.posten}</h3><p className="pq-aus" role="note" data-nicht-verfuegbar="posten">{TEXT.postenWo}</p></div>
      {t.praeferenzen ? <div className="pq-teil" data-teil="praeferenzen"><h3>{PRAEF_TEXT.titel}</h3><PraeferenzenTeil m={t.praeferenzen} /></div> : null}
    </section>
  );
}
