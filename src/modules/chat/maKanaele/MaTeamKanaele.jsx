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
import { SAKRA_KANAL_TEXT, sakraKanalHinweis, zeigtSakraKanal } from "./kanaele.js";   // P106 : la phrase passe par sa règle (AUS = celle d'aujourd'hui)
import TeamGruppen from "../components/TeamGruppen.jsx";
import SakraKanal from "../../ln/components/SakraKanal.jsx";
import { gruppenServer as hausServer } from "../gruppen.js";
import { DEMO } from "../../../lib/storage.js";

const STIL_ID = "ma-team-kanaele-stil";
const CSS = `
.mtk{display:flex;flex-direction:column;gap:var(--sp-3,12px);margin:0 0 var(--sp-3,12px);min-width:0}
.mtk-zeile{display:flex;align-items:center;gap:var(--sp-3);width:100%;min-height:var(--tap,48px);padding:calc(var(--sp-2) + var(--sp-1) / 2) var(--sp-4);border-radius:var(--sp-4);border:1px solid var(--linie);background:var(--flaeche);color:var(--tinte);font:inherit;text-align:left;cursor:pointer;min-width:0}
.mtk-zeile:focus-visible{outline:none;box-shadow:var(--ring)}
.mtk-ic{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;width:calc(var(--sp-6) + var(--sp-1));height:calc(var(--sp-6) + var(--sp-1));border-radius:50%;background:var(--flaeche-tief);font-size:var(--mx-ic-m)}
.mtk-t{flex:1 1 auto;display:flex;flex-direction:column;gap:2px;min-width:0;overflow-wrap:anywhere}
.mtk-t b{font-weight:var(--fw-stark,700)}
.mtk-t small{color:var(--tx-muted);font-size:var(--t-klein,13px)}
.mtk-pfeil{flex:0 0 auto;color:var(--tx-muted)}
.mtk-fenster{max-width:min(640px,100%);width:100%}
/* B.k5 delta (verdict B) : les cibles du SakraKanal monté côté MA, à toutes les largeurs (≥ 44 px) */
.mtk-fenster .kanal-head .linkbtn,.mtk-fenster .btn-mini{min-height:44px;display:inline-flex;align-items:center;justify-content:center;padding-top:8px;padding-bottom:8px}
/* B.k5 delta 3 · B1 (C.rel-css 20gr) : SakraKanal fait scrollIntoView({block:"end"}), qui
   défilait AUSSI .sec (overflow:hidden reste défilable par le code) : la tête « Sakras & BÜPs ·
   Mitglieder & Kontakt » remontait sous l'en-tête de la fenêtre, hors d'atteinte du doigt.
   Ici : .sec ne défile plus (clip), .sec-b non plus ; seule la liste .kanal-msgs défile.
   Le titre et l'intro de section redisent l'en-tête et le cadenas : masqués dans la fenêtre. */
/* Spécificité 0,5,0 : bat « .macontent:not([data-ma-tab=…]):not(…) .sec » (0,4,0) sans !important. */
.mtk-fenster.mtk-fenster.mtk-fenster .sec.sec{overflow:clip;flex:none;max-height:none;margin-bottom:0}
.mtk-fenster.mtk-fenster.mtk-fenster .sec-b.sec-b{flex:none;max-height:none;overflow:visible;overflow-x:clip}
.mtk-fenster .sec-h,.mtk-fenster .sec-sub{display:none}
.mtk-fenster .kanal-msgs{max-height:min(40vh,420px)}
/* m2 : « + Neue Gruppe » et « Gruppe verwalten » à 44 px côté MA (styles.js et SakraKanal.jsx intacts). */
.mtk .tg-neu,.mtk .tg-knopf{min-height:44px;display:inline-flex;align-items:center;justify-content:center}
.mtk-hinweis{display:flex;gap:8px;align-items:flex-start;margin:0 0 12px;padding:10px 12px;border-radius:12px;background:var(--flaeche-tief);color:var(--tx-muted);font-size:var(--t-klein,13px);overflow-wrap:anywhere}
`;

function stilEinsetzen() {
  if (typeof document === "undefined" || !document.head || document.getElementById(STIL_ID)) return;
  const st = document.createElement("style");
  st.id = STIL_ID;
  st.textContent = CSS;
  document.head.appendChild(st);
}

/* m1 (C.rel-css 20gr) : dans la DÉMO, le magasin partagé dit darf_anlegen:true (il sert aussi la
   démo Dispo, gruppen.js n'est pas à moi). Côté MA, la démo ne doit pas offrir « Neue Gruppe ».
   Hors démo, le serveur décide seul (schreiben.chat_gruppen) : rien n'est réécrit. */
const MA_GRUPPEN_SERVER = new Proxy({}, {
  get: (_t, k) => (k === "meine" && DEMO
    ? () => hausServer.meine().then((r) => (r ? { ...r, darf_anlegen: false } : r))
    : hausServer[k]),
});

export default function MaTeamKanaele({ data, name, me, toast, nurLesen = false, tt = ttStd, gruppenServer = undefined }) {
  const [sakraOffen, setSakraOffen] = useState(false);
  stilEinsetzen();
  const sakra = zeigtSakraKanal({ data, name, nurLesen });
  const gp = { server: gruppenServer || MA_GRUPPEN_SERVER };
  return (
    <div className="mtk" data-anker="team.ma.kanaele">
      {sakra && (
        <button type="button" className="mtk-zeile" data-anker="team.ma.sakra-kanal" onClick={() => setSakraOffen(true)}>
          <span className="mtk-ic" aria-hidden="true">⭐</span>
          <span className="mtk-t"><b>{tt(SAKRA_KANAL_TEXT.titel)}</b><small>{tt(SAKRA_KANAL_TEXT.unter)}</small></span>
          <span className="mtk-pfeil" aria-hidden="true">›</span>
        </button>
      )}
      {/* Nur-Ansicht (= viewAs) : les RPC team_gruppen_* lisent auth.uid(), donc les groupes
          de CELUI QUI REGARDE, pas du Mitarbeiter regardé — on ne les montre pas. */}
      {!nurLesen && <TeamGruppen tt={tt} toast={toast} nurLesen={false} {...gp} />}
      {sakra && sakraOffen && (
        <div className="modal-bg" onClick={(e) => e.target === e.currentTarget && setSakraOffen(false)}>
          <div className="modal mtk-fenster" role="dialog" aria-modal="true" aria-label={tt(SAKRA_KANAL_TEXT.titel)} data-anker="team.ma.sakra-kanal.fenster">
            <div className="modal-h"><b>{tt(SAKRA_KANAL_TEXT.titel)}</b>
              <button type="button" className="m-x" aria-label={tt("Schließen")} onClick={() => setSakraOffen(false)}>×</button></div>
            <p className="mtk-hinweis">🔒 <span>{tt(sakraKanalHinweis())}</span></p>
            <SakraKanal data={data} mich={{ name, id: (me && me.id) || null, istSakra: true }} toast={toast} />
          </div>
        </div>
      )}
    </div>
  );
}
