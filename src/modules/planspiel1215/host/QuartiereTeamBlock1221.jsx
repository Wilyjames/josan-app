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
import { useEffect, useState } from "react";
import { PraeferenzenTeil, TEXT as PRAEF_TEXT } from "./PraeferenzenTeil1221.jsx";
import { ecransV2Laden, ecransV2Stand, postenModell, leserAusRechten, V2_VERTRAG_PRIORITAET, TEAM_ECRAN, TEAM_UNTERKUNFT } from "./quartiereTeam1221.js";   // HÔTES 1221 : l'hôte inscrit charge les écrans V2 (clé fix AUS : team.v2 absent, rien chargé)   // L14 1221 (AUS : team.praeferenzen absent, rien rendu)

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
  teamWas: "Wähle die Personen, den Termin (fest oder verhandelbar) und die Tage. Du siehst, ob das Team vollständig ist, und die Nächte je Person. Nur Simulation: der Wochenplan ändert sich nicht.",
  postenWas: "Jeder Posten der Woche mit seiner Priorität aus dem Vertrag. Ohne hinterlegten Vertrag steht „nicht hinterlegt“.",
  aus: (k) => `Ausgeschaltet: der Schalter „${k}“ ist nicht an.`,
  verweigert: "Nicht freigegeben: dein Profil sieht den Wochenplan nicht.",
  auftraege: "Aufträge mit Priorität: nicht gelesen (die App führt sie noch nicht).",
  keinePosten: "Keine Posten in dieser Woche.",
  laedt: "wird geladen …",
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

/** HÔTES (autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221) : ① et ② réels, seulement si team.v2 (clé fix AN). */
function useEcransV2(ja) {
  const [m, setM] = useState(null);
  useEffect(() => {
    if (!ja || ecransV2Stand()) return undefined;
    let lebt = true;
    ecransV2Laden().then((x) => { if (lebt) setM(x); }, () => {});
    return () => { lebt = false; };
  }, [ja]);
  return ja ? (m || ecransV2Stand()) : null;
}
function TeamTeilV2({ v, M }) {
  if (!v.teamAn) return <p className="pq-aus" role="note" data-aus={TEAM_ECRAN}>{TEXT.aus(`${TEAM_ECRAN}“ und „${TEAM_UNTERKUNFT}`)}</p>;
  const L = leserAusRechten(v.rechte);
  if (!(L && L.darf.plan === true)) return <p className="pq-aus" role="note">{TEXT.verweigert}</p>;
  if (!v.stand) return <p className="pq-aus" role="status">Woche: nicht gelesen</p>;
  return <div className="v2e" data-pq-team-v2=""><M.NeueBaustelleKarte stand={v.stand} L={L} /></div>;
}
function PostenTeilV2({ v, M }) {
  const m = postenModell(v.lauf, { rechte: v.rechte, an: (k) => (k === V2_VERTRAG_PRIORITAET ? v.postenAn === true : false), M });
  if (m.aus) return <p className="pq-aus" role="note" data-aus={m.aus}>{TEXT.aus(m.aus)}</p>;
  if (m.verweigert) return <p className="pq-aus" role="note">{TEXT.verweigert}</p>;
  if (!m.gelesen) return <p className="pq-aus" role="status">{m.text}</p>;
  return (
    <>
      <p role="status" data-pq-posten-text="">{m.text}</p>
      <p className="pq-aus">{TEXT.auftraege}</p>
      {m.posten.length ? (
        <ul className="pq-liste" aria-label={TEXT.posten}>
          {m.posten.map((p, i) => <li key={`${i}${p.posten}`} className="pq-zeile" data-prioritaet={p.prioritaet == null ? "" : p.prioritaet}><b>{p.posten}</b><span>{p.schicht}</span><span>{p.text} · {p.art}</span></li>)}
        </ul>
      ) : <p>{TEXT.keinePosten}</p>}
    </>
  );
}

/** Le bloc ; `team` = modell.team1221 (./quartiereTeam1221.js). */
export function QuartiereTeamBlock({ team }) {
  const t = team && typeof team === "object" ? team : {};
  const v = t.v2 && typeof t.v2 === "object" ? t.v2 : null;
  const M = useEcransV2(!!v);
  return (
    <section className="pq-team" id={BLOCK_ID} data-pq-team="" aria-label={TEXT.titel}>
      <style>{QUARTIERE_TEAM_CSS}</style>
      <h2>{TEXT.titel}</h2>
      <p>{TEXT.satz}</p>
      <div className="pq-teil" data-teil="ressourcen"><h3>{TEXT.res}</h3><p>{TEXT.resWas}</p><RessourcenTeil m={t.ressourcen} /></div>
      {!v ? <div className="pq-teil" data-teil="team"><h3>{TEXT.team}</h3><p className="pq-aus" role="note" data-nicht-verfuegbar="team">{TEXT.teamWo}</p></div>
        : <div className="pq-teil" data-teil="team"><h3>{TEXT.team}</h3><p>{TEXT.teamWas}</p>{M ? <TeamTeilV2 v={v} M={M} /> : <p className="pq-aus" data-v2-laedt="">{TEXT.laedt}</p>}</div>}
      {!v ? <div className="pq-teil" data-teil="posten"><h3>{TEXT.posten}</h3><p className="pq-aus" role="note" data-nicht-verfuegbar="posten">{TEXT.postenWo}</p></div>
        : <div className="pq-teil" data-teil="posten"><h3>{TEXT.posten}</h3><p>{TEXT.postenWas}</p>{M ? <PostenTeilV2 v={v} M={M} /> : <p className="pq-aus" data-v2-laedt="">{TEXT.laedt}</p>}</div>}
      {t.praeferenzen ? <div className="pq-teil" data-teil="praeferenzen"><h3>{PRAEF_TEXT.titel}</h3><PraeferenzenTeil m={t.praeferenzen} /></div> : null}
    </section>
  );
}
