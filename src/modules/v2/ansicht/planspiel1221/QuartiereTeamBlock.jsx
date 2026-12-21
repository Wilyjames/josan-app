// ============================================================
//  L7 P-V2-QUARTIERE-TEAM · 21.12.2026 — la VUE du bloc « Team, Posten, Ressourcen » sous la vue d'ensemble « Quartiere »
//  (clé planspiel:v2_quartiere_team_1221 AN seulement ; AUS : ce morceau n'est jamais chargé). Rien de neuf n'est calculé ici :
//   ① NeueBaustelleKarte, la carte EXISTANTE de Mein Zwilling (v2/ansicht/teamEcran1219), montée telle quelle avec l'état de
//      l'app (useAppStand) et le lecteur des droits (useLeser) — ses clés : concept:v2_team_ecran_1219, concept:v2_team_unterkunft_1219,
//      concept:v2_echte_daten_1217 ;
//   ② et ③ : le modèle déjà lu par ./quartiereTeam.js (postes par priorité contractuelle, ressources et double retrait).
//  Rem et var(--fs-*), 1px seulement ; aucune liste déroulante ; aucun nom de personne dans ② et ③.
// ============================================================
import NeueBaustelleKarte from "../teamEcran1219/NeueBaustelleKarte.jsx";
import { teamEcranAn, TEAM_ECRAN } from "../teamEcran1219/schalter.js";
import { schalterAn } from "../../../../lib/schalterKarte.js";
// la porte du moteur des nuits (clé concept:v2_team_unterkunft_1219) lue par son littéral : son dossier n'admet qu'UN importeur, l'écran
// Team (banc de ce moteur, liste exacte) ; la carte montée ici passe par cet écran.
const TEAM_UNTERKUNFT = "concept:v2_team_unterkunft_1219";
const teamUnterkunftAn = () => { try { return schalterAn(TEAM_UNTERKUNFT) === true; } catch { return false; } };
import { V2Stil } from "../Teile.jsx";
import { useAppStand } from "../../anschluss/QuellenBand.jsx";
import { useLeser } from "../../anschluss/leserHook.js";
import { PraeferenzenTeil, TEXT as PRAEF_TEXT } from "./PraeferenzenTeil.jsx";   // L14 1221 : ④ (rendu seulement si team.praeferenzen, clé planspiel:v2_praeferenzen_1221 AN)

export const TEXT = Object.freeze({
  titel: "Team, Posten, Ressourcen",
  satz: "Hier stellst du ein Team zusammen und prüfst Termin, Nächte, Posten und Ressourcen der Woche. Nur Simulation: der Wochenplan ändert sich nicht, nichts wird gebucht.",
  team: "Neue Baustelle: Team, Termin, Nächte",
  teamWas: "Wähle die Personen, den Termin (fest oder verhandelbar) und die Tage. Du siehst, ob das Team vollständig ist, und die Nächte je Person.",
  posten: "Posten nach vertraglicher Priorität",
  postenWas: "Jeder Posten der Woche mit seiner Priorität aus dem Vertrag. Ohne hinterlegten Vertrag steht „nicht hinterlegt“.",
  res: "Bett, Material, Fahrzeug je Schicht",
  resWas: "Für jede Schicht der Woche: Bett, Material und Fahrzeug, wie der Zwilling sie geprüft hat. Darunter: was doppelt entnommen oder belegt ist.",
  doppelt: "Doppelt entnommen oder belegt",
  keinDoppelt: "Nichts doppelt entnommen oder belegt.",
  aus: (k) => `Ausgeschaltet: der Schalter „${k}“ ist nicht an.`,
  verweigert: "Nicht freigegeben: dein Profil sieht den Wochenplan nicht.",
  auftraege: "Aufträge mit Priorität: nicht gelesen (die App führt sie noch nicht).",
  keinePosten: "Keine Posten in dieser Woche.",
  keineSchicht: "Keine Schicht in dieser Woche.",
});
/** L'ancre du bloc (même littéral que la porte de l'hôte, planspiel1215/host/quartiereTeamTor1221.jsx ; banc : égalité). */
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

function TeamTeil({ teamAn, stand, L }) {
  if (!teamAn) return <p className="pq-aus" role="note" data-aus={TEAM_ECRAN}>{TEXT.aus(`${TEAM_ECRAN}“ und „${TEAM_UNTERKUNFT}`)}</p>;
  if (!(L && L.darf && L.darf.plan === true)) return <p className="pq-aus" role="note">{TEXT.verweigert}</p>;   // la carte ne se montre qu'avec le droit Plan : on le dit
  return <div className="v2e"><V2Stil /><NeueBaustelleKarte stand={stand} L={L} /></div>;
}

function PostenTeil({ m }) {
  if (!m) return <p className="pq-aus" role="note">{TEXT.verweigert}</p>;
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

/** Le bloc ; `team` = modell.team1221 (./quartiereTeam.js). `stand`, `L`, `teamAn` : portes des bancs (sinon l'app). */
export function QuartiereTeamBlock({ team, stand = undefined, L = undefined, teamAn = undefined }) {
  const s0 = useAppStand(), L0 = useLeser();
  let tAn = teamAn; if (tAn === undefined) { try { tAn = teamEcranAn() && teamUnterkunftAn(); } catch { tAn = false; } }
  const t = team && typeof team === "object" ? team : {};
  return (
    <section className="pq-team" id={BLOCK_ID} data-pq-team="" aria-label={TEXT.titel}>
      <style>{QUARTIERE_TEAM_CSS}</style>
      <h2>{TEXT.titel}</h2>
      <p>{TEXT.satz}</p>
      <div className="pq-teil" data-teil="team"><h3>{TEXT.team}</h3><p>{TEXT.teamWas}</p><TeamTeil teamAn={tAn} stand={stand === undefined ? s0 : stand} L={L === undefined ? L0 : L} /></div>
      <div className="pq-teil" data-teil="posten"><h3>{TEXT.posten}</h3><p>{TEXT.postenWas}</p><PostenTeil m={t.posten} /></div>
      <div className="pq-teil" data-teil="ressourcen"><h3>{TEXT.res}</h3><p>{TEXT.resWas}</p><RessourcenTeil m={t.ressourcen} /></div>
      {t.praeferenzen ? <div className="pq-teil" data-teil="praeferenzen"><h3>{PRAEF_TEXT.titel}</h3><PraeferenzenTeil m={t.praeferenzen} L={L === undefined ? L0 : L} stand={stand === undefined ? s0 : stand} /></div> : null}
    </section>
  );
}
