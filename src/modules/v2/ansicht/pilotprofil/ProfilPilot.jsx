// ============================================================
//  V2 · ÉCRANS · pilotprofil/ProfilPilot.jsx (compte 2, C2-PILOT-PROFIL, lot F10) — la carte « Pilot je Profil », EN LECTURE.
//  Montée dans l'écran « Pilot » (ansicht/pilot/V2Pilot.jsx, Geschäftsführung + Administrator) par `ProfilPilotTor`,
//  derrière la clé concept:v2_pilot_profil_1219 (AUS : null, rien d'autre ne change).
//  Montre, LU dans la carte read_from : qui est dans le pilote, ce que chaque profil voit (global / seulement pilote),
//  ce que son droit d'écran ne laisse pas passer, et le registre V1/V2 par profil (« nicht gemessen » sans comparaison).
//  Rien n'est allumé ni écrit : la carte par défaut (`pilotVorschlag`) est seulement affichée.
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../../i18n.js";
import { profilStand, pilotVorschlag, PROFIL_SCHALTER } from "../../pilot/profilSchalter.js";
import { v2PilotProfilAn } from "../../pilot/profilTor.js";
import { registerJeProfil } from "../../vergleich/jeProfil.js";

const NG = ({ w = "nicht gemessen" }) => <span className="v2e-ng">{tt(w)}</span>;

/** Le modèle (pur) : carte et comparaison injectées. */
export function profilPilotModell({ karte = null, vergleich = null, v2 = null } = {}) {
  return { stand: profilStand(karte), vorschlag: pilotVorschlag(), register: registerJeProfil({ vergleich, v2, karte: karte || undefined }) };
}

export function ProfilPilot({ karte = null, vergleich = null, v2 = null }) {
  const m = useMemo(() => profilPilotModell({ karte, vergleich, v2 }), [karte, vergleich, v2]);
  const reg = new Map(m.register.profile.map((r) => [r.profil, r]));
  return (
    <div className="v2e-karte" data-pilot="je-profil">
      <h3>{tt("Pilot je Profil")}</h3>
      <p className="v2e-leise">{tt("Ein Schalter je Profil: ein Bildschirm auf „pilot“ ist nur für die Profile im Pilot sichtbar, und nur, wenn ihr Recht den Bildschirm schon erlaubt. „an“ gilt weiter für alle. Lohn und Projekte: manuell, auf Wunsch des Chefs.")}</p>
      {!m.stand.gelesen ? <p data-pilot-profil-stand=""><NG w="nicht gelesen" /></p> : (
        <div className="v2e-scroll"><table data-tabelle="pilot-je-profil">
          <thead><tr><th scope="col">{tt("Profil")}</th><th scope="col">{tt("Im Pilot")}</th><th scope="col">{tt("V2-Bildschirme")}</th><th scope="col">{tt("Recht fehlt")}</th><th scope="col">{tt("V1/V2-Abweichungen")}</th></tr></thead>
          <tbody>{m.stand.profile.map((p) => { const r = reg.get(p.profil); return (
            <tr key={p.profil} data-profil={p.profil}>
              <th scope="row">{tt(p.name)}</th>
              <td>{tt(p.imPilot ? "ja" : "nein")}</td>
              <td>{p.sieht.length}{p.nurPilot.length ? <span className="v2e-leise"> · {tt("davon nur Pilot")}: {p.nurPilot.length}</span> : null}</td>
              <td>{p.rechtFehlt.length ? p.rechtFehlt.length : "—"}</td>
              <td>{r.zeilen == null ? <NG w={r.zustaendig ? "nicht gemessen" : "nicht zuständig"} /> : `${r.summe.abweichend} · ${tt("wichtig offen")}: ${r.summe.wichtigOffen}`}</td>
            </tr>); })}</tbody>
        </table></div>
      )}
      <details data-pilot="vorschlag">
        <summary>{tt("Voreinstellung für den Pilot (nicht eingeschaltet)")}</summary>
        <ul>{Object.entries(m.vorschlag.karte).map(([k, w]) => <li key={k}><code>{k}</code> = <b>{w}</b></li>)}</ul>
        <p className="v2e-leise">{tt("Rückweg")}: <code>{PROFIL_SCHALTER}</code> {tt("entfernen; jede Pilot-Freigabe erlischt.")}</p>
      </details>
    </div>
  );
}

/** L'hôte : clé maître AUS → null. */
export function ProfilPilotTor(props) {
  if (!v2PilotProfilAn()) return null;
  return <ProfilPilot {...props} />;
}
