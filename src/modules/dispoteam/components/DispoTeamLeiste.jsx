// ============================================================
//  03.11.2026 · DISPO-TEAM IN DER KOMMUNIKATION-ZENTRALE — die kompakte
//  Leiste unter der Bande : wer aus der Disposition gerade verbunden ist
//  (grüner Punkt, Profil, seit wann) — NUR die Verbundenen (Inhaber). Ein
//  Klick öffnet das Gespräch im Fenster der Kopfleiste (`dispoTeamOeffnen`).
//  Nur auf den Schirmen der Kommunikation-Zentrale (gemeinsam/zentralen.js).
//  08.11.2026 · KOMM K1 (C.rel-k4) : NICHT auf Team (`showroom`) — Team ist der Chat allein,
//  auf der ganzen Seite ; « Team online » bleibt auf den anderen Schirmen (Maquette 10-Team).
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { zentraleBand, TEAM_KOPF } from "../../gemeinsam/zentralen.js";
import { useDispoPraesenz } from "../hooks.js";
import { anzeigeName, teamListe, ungelesenJeAbsender, dispoTeamOeffnen, uhrzeit, em } from "../logic.js";
import TeamAvatar from "./TeamAvatar.jsx";
import DtIcon from "./DtIcon.jsx";
// M3.css-divers-2 (12.11.2026, wagon W4b-divers-2) — LA FEUILLE DU WAGON, posée d'ici.
// La coque monte cette barre à CHAQUE écran de bureau (legacy/App.jsx:5719) et le plan des
// morceaux la garde dans la coquille de démarrage (scripts/lib/chunk-plan.mjs, HUELLE_DAZU) :
// c'est l'endroit déjà chargé d'où un seul texte CSS couvre les huit écrans du wagon, sans
// un fichier de plus dans dist/assets (borne MAX_ASSETS, public/sw.js:38).
import { stilEinsetzen as diversLesbarEinsetzen } from "../../gemeinsam/diversLesbarStil.js";

export default function DispoTeamLeiste({ view, nav, account, dispoProfiles, dispoMsgs }) {
  // Dans le CORPS, et avant le `return null` d'en bas : la barre ne s'affiche que sur les
  // écrans de la Kommunikation-Zentrale, mais son corps, lui, s'exécute partout. Pendant le
  // rendu, donc après `<AppStil/>` (App.jsx:3079) : à spécificité égale, cette feuille gagne.
  diversLesbarEinsetzen();
  const z = zentraleBand(view, nav);
  const email = em(account && account.email);
  const praesenz = useDispoPraesenz();
  const ungelesen = useMemo(() => ungelesenJeAbsender(dispoMsgs, { email, kontoId: (account && account.id) || "" }), [dispoMsgs, email, account]);
  const team = useMemo(() => teamListe({ dispoProfiles, praesenz, ich: email, ungelesen }), [dispoProfiles, praesenz, email, ungelesen]);
  if (!z || z.id !== "kommunikation" || !email || view === TEAM_KOPF) return null;
  return (
    <section className="dt-leiste no-print" aria-label={tt("Dispo-Team")} data-anker="dispoteam.leiste">
      <div className="dt-leiste-kopf">
        <span className="dt-ueber">{team.online.length > 0 && <span className="dt-live" aria-hidden="true" />}{tt("Team online")}</span>
        <button type="button" className="dt-leiste-alle" onClick={() => dispoTeamOeffnen("")}>{tt("Team & Nachrichten")}<DtIcon name="weiter" groesse={16} /></button>
        <b className="dt-leiste-t">{team.online.length ? team.online.length + " " + (team.online.length === 1 ? tt("Kollege verbunden") : tt("Kollegen verbunden")) : tt("Gerade niemand sonst verbunden")}</b>
      </div>
      <div className="dt-leiste-reihe">
        {team.online.map((k) => (
          <button key={k.email || k.kennung} type="button" className="dt-karte" onClick={() => dispoTeamOeffnen(k.email)} data-anker={"dispoteam.leiste." + (k.email || k.kennung)}
            title={k.email ? tt("Nachricht an") + " " + anzeigeName(k) : tt(anzeigeName(k)) + " · " + tt("online, nicht im Dispo-Verzeichnis")}>
            <TeamAvatar email={k.email || k.kennung} name={anzeigeName(k)} online />
            <span className="dt-karte-text">
              <b className="dt-zeile-name">{anzeigeName(k)}</b>
              <span className="dt-zeile-profil">{tt(DROLE_LABEL[k.drole] || k.drole || "Disposition")}</span>
            </span>
            <span className="dt-zeile-rechts">
              {k.ungelesen > 0 && <span className="dt-zahl" aria-label={k.ungelesen + " " + tt("ungelesen")}>{k.ungelesen}</span>}
              <span className="dt-zeile-zeit">{tt("seit")} {uhrzeit(k.seit)}</span>
            </span>
          </button>))}
        {team.online.length === 0 && <p className="dt-leiste-leer"><span className="dt-leer-ring" aria-hidden="true"><DtIcon name="team" groesse={20} /></span><span>{tt("Sobald sich eine Kollegin oder ein Kollege der Disposition anmeldet, erscheint sie hier — ein Klick, und ihr schreibt euch.")}</span></p>}
      </div>
    </section>
  );
}
