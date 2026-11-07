// ============================================================
//  07.11.2026 · MA v22 · B.k5 point 1 — Team côté Mitarbeiter : les
//  Gruppen (Allgemein / Unterweisung / Projekt) et le Sakra-Kanal.
//  Référence : maquettes/team.html#ma (Sakra-Kanal « LN-Management und
//  alle Sakras », groupes « Gruppe · N Mitglieder », Unterweisung avec
//  « Gelesen & verstanden »).
//
//  Rien de neuf côté droits : on MONTE les composants existants.
//  - TeamGruppen : le serveur (20261108203200_team_gruppen.sql) ne rend que
//    les groupes dont on est membre ; « Neue Gruppe » n'apparaît que si le
//    serveur dit darf_anlegen (schreiben.chat_gruppen) — un Mitarbeiter ne
//    l'a pas. La Lesebestätigung passe par team_gruppe_bestaetigen (soi-même).
//  - SakraKanal : le même fil que dans le LN-Bereich du Sakra ; l'entrée
//    n'est montrée qu'à un Sakra (istSakra, la règle existante).
//  nurLesen (Nur-Ansicht) : transmis tel quel ; le Sakra-Kanal n'est pas
//  ouvert sous Nur-Ansicht (il n'a pas de mode lecture seule à lui).
// ============================================================
import { useState } from "react";
import { tt as ttStd } from "../../../i18n.js";
import { istSakra } from "../../ln/logic.js";
import TeamGruppen from "../components/TeamGruppen.jsx";
import SakraKanal from "../../ln/components/SakraKanal.jsx";

const STIL_ID = "ma-team-kanaele-stil";
const CSS = `
.mtk{display:flex;flex-direction:column;gap:var(--sp-3,12px);margin:0 0 var(--sp-3,12px);min-width:0}
.mtk-zeile{display:flex;align-items:center;gap:12px;width:100%;min-height:var(--tap,48px);padding:10px 16px;border-radius:16px;border:1px solid var(--linie);background:var(--flaeche);color:var(--tinte);font:inherit;text-align:left;cursor:pointer;min-width:0}
.mtk-zeile:focus-visible{outline:none;box-shadow:var(--ring)}
.mtk-ic{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;background:var(--flaeche-tief);font-size:18px}
.mtk-t{flex:1 1 auto;display:flex;flex-direction:column;gap:2px;min-width:0;overflow-wrap:anywhere}
.mtk-t b{font-weight:var(--fw-stark,700)}
.mtk-t small{color:var(--tx-muted);font-size:var(--t-klein,13px)}
.mtk-pfeil{flex:0 0 auto;color:var(--tx-muted)}
.mtk-fenster{max-width:min(640px,100%);width:100%}
.mtk-hinweis{display:flex;gap:8px;align-items:flex-start;margin:0 0 12px;padding:10px 12px;border-radius:12px;background:var(--flaeche-tief);color:var(--tx-muted);font-size:var(--t-klein,13px);overflow-wrap:anywhere}
`;

function stilEinsetzen() {
  if (typeof document === "undefined" || !document.head || document.getElementById(STIL_ID)) return;
  const st = document.createElement("style");
  st.id = STIL_ID;
  st.textContent = CSS;
  document.head.appendChild(st);
}

/** Wortlaut de la maquette (team.html#ma, l. 2596-2597). */
export const SAKRA_KANAL_TEXT = Object.freeze({
  titel: "Sakra-Kanal",
  unter: "LN-Management und alle Sakras",
  hinweis: "Sakra-Kanal: LN-Management schreibt hier allen Sakras. Du bist Sakra und für den Leistungsnachweis der Schicht verantwortlich.",
});

/** Qui voit l'entrée Sakra-Kanal : un Sakra, hors Nur-Ansicht. */
export const zeigtSakraKanal = ({ data, name, nurLesen }) => !nurLesen && !!istSakra(data, name);

export default function MaTeamKanaele({ data, name, me, toast, nurLesen = false, tt = ttStd, gruppenServer = undefined }) {
  const [sakraOffen, setSakraOffen] = useState(false);
  stilEinsetzen();
  const sakra = zeigtSakraKanal({ data, name, nurLesen });
  const gp = gruppenServer ? { server: gruppenServer } : {};
  return (
    <div className="mtk" data-anker="team.ma.kanaele">
      {sakra && (
        <button type="button" className="mtk-zeile" data-anker="team.ma.sakra-kanal" onClick={() => setSakraOffen(true)}>
          <span className="mtk-ic" aria-hidden="true">⭐</span>
          <span className="mtk-t"><b>{tt(SAKRA_KANAL_TEXT.titel)}</b><small>{tt(SAKRA_KANAL_TEXT.unter)}</small></span>
          <span className="mtk-pfeil" aria-hidden="true">›</span>
        </button>
      )}
      <TeamGruppen tt={tt} toast={toast} nurLesen={!!nurLesen} {...gp} />
      {sakra && sakraOffen && (
        <div className="modal-bg" onClick={(e) => e.target === e.currentTarget && setSakraOffen(false)}>
          <div className="modal mtk-fenster" role="dialog" aria-modal="true" aria-label={tt(SAKRA_KANAL_TEXT.titel)} data-anker="team.ma.sakra-kanal.fenster">
            <div className="modal-h"><b>{tt(SAKRA_KANAL_TEXT.titel)}</b>
              <button type="button" className="m-x" aria-label={tt("Schließen")} onClick={() => setSakraOffen(false)}>×</button></div>
            <p className="mtk-hinweis">🔒 <span>{tt(SAKRA_KANAL_TEXT.hinweis)}</span></p>
            <SakraKanal data={data} mich={{ name, id: (me && me.id) || null, istSakra: true }} toast={toast} />
          </div>
        </div>
      )}
    </div>
  );
}
