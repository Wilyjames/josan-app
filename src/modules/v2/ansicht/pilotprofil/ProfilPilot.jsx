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
import { schalterLesbar } from "../pilot/schalterLesbar.js";

/** C2-MAQUETTE (lot 29) : au téléphone, le tableau devient des cartes empilées (libellé par data-label), comme V2Pilot. */
const PROFIL_CSS = `@container v2e (max-width:40rem){.v2e table[data-tabelle=pilot-je-profil] thead{display:none}.v2e table[data-tabelle=pilot-je-profil] tr{display:block;padding:.625rem 0;border-top:1px solid var(--linie-weich)}.v2e table[data-tabelle=pilot-je-profil] th,.v2e table[data-tabelle=pilot-je-profil] td{display:block;border:0;padding:.125rem 0}.v2e table[data-tabelle=pilot-je-profil] td[data-label]::before{content:attr(data-label) ": ";font-size:var(--fs-xs);color:var(--tx-muted)}}`;

const NG = ({ w = "nicht gemessen" }) => <span className="v2e-ng">{tt(w)}</span>;

/** Le modèle (pur) : carte et comparaison injectées. */
export function profilPilotModell({ karte = null, vergleich = null, v2 = null } = {}) {
  return { stand: profilStand(karte), vorschlag: pilotVorschlag(), register: registerJeProfil({ vergleich, v2, karte: karte || undefined }) };
}

export function ProfilPilot({ karte = null, vergleich = null, v2 = null }) {
  const m = useMemo(() => profilPilotModell({ karte, vergleich, v2 }), [karte, vergleich, v2]);
  const reg = new Map(m.register.profile.map((r) => [r.profil, r]));
  return (
    <div className="v2e-karte" data-pilot="je-profil"><style>{PROFIL_CSS}</style>
      <h3>{tt("Pilot je Profil")}</h3>
      <p className="v2e-leise">{tt("Ein Schalter je Profil: ein Bildschirm auf „pilot“ ist nur für die Profile im Pilot sichtbar, und nur, wenn ihr Recht den Bildschirm schon erlaubt. „an“ gilt weiter für alle. Lohn und Projekte: manuell, auf Wunsch des Chefs.")}</p>
      {!m.stand.gelesen ? <p data-pilot-profil-stand=""><NG w="nicht gelesen" /></p> : (
        <div className="v2e-scroll"><table data-tabelle="pilot-je-profil">
          <thead><tr><th scope="col">{tt("Profil")}</th><th scope="col">{tt("Im Pilot")}</th><th scope="col">{tt("V2-Bildschirme")}</th><th scope="col">{tt("Recht fehlt")}</th><th scope="col">{tt("V1/V2-Abweichungen")}</th></tr></thead>
          <tbody>{m.stand.profile.map((p) => { const r = reg.get(p.profil); return (
            <tr key={p.profil} data-profil={p.profil}>
              <th scope="row">{tt(p.name)}</th>
              <td data-label={tt("Im Pilot")}>{tt(p.imPilot ? "ja" : "nein")}</td>
              <td data-label={tt("V2-Bildschirme")}>{p.sieht.length}{p.nurPilot.length ? <span className="v2e-leise"> · {tt("davon nur Pilot")}: {p.nurPilot.length}</span> : null}</td>
              <td data-label={tt("Recht fehlt")}>{p.rechtFehlt.length ? p.rechtFehlt.length : "—"}</td>
              <td data-label={tt("V1/V2-Abweichungen")}>{r.zeilen == null ? <NG w={r.zustaendig ? "nicht gemessen" : "nicht zuständig"} /> : `${r.summe.abweichend} · ${tt("wichtig offen")}: ${r.summe.wichtigOffen}`}</td>
            </tr>); })}</tbody>
        </table></div>
      )}
      <details data-pilot="vorschlag">
        <summary>{tt("Voreinstellung für den Pilot (nicht eingeschaltet)")}</summary>
        <ul>{Object.entries(m.vorschlag.karte).map(([k, w]) => <li key={k} data-schluessel={k}>{tt(schalterLesbar(k))}: <b>{tt(w)}</b></li>)}</ul>
        <p className="v2e-leise">{tt("Rückweg")}: {tt("Schalter")} „{tt(schalterLesbar(PROFIL_SCHALTER))}“ {tt("entfernen; jede Pilot-Freigabe erlischt.")}</p>
      </details>
    </div>
  );
}

/** L'hôte : clé maître AUS → null. */
export function ProfilPilotTor(props) {
  if (!v2PilotProfilAn()) return null;
  return <ProfilPilot {...props} />;
}
