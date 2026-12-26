// ============================================================
//  03.11.2026 · DISPO-TEAM IN DER KOPFLEISTE — ein kleiner Avatar-Stapel
//  (wer gerade da ist) und der Zähler der ungelesenen Direktnachrichten.
//  Ein Klick öffnet das Fenster. Diese Komponente hält auch den KANAL der
//  Präsenz (Realtime Presence, hooks.js) : sie wird nur in der Dispo-Schale
//  montiert (App.jsx, `Dispo`), also meldet sich nie eine Mitarbeiter-Sitzung. Sie hört auf
//  `dispoteam:oeffnen` (Leiste der Kommunikation-Zentrale, Glocke).
// ============================================================
import { Suspense, useCallback, useEffect, useMemo, useState } from "react"; import { useTabellenRuf } from "../../../lib/useTabellenRunde.js"; import { faul } from "../../../components/FaulerBildschirm.jsx";
import { createPortal } from "react-dom";
import { tt } from "../../../i18n.js";
import { dispoIch } from "../../chat/logic.js";
import { useDispoPraesenz, useDispoPraesenzKanal } from "../hooks.js";
import { anzeigeName, teamListe, ungelesenJeAbsender, OEFFNEN_EREIGNIS, em } from "../logic.js"; import { TEAM_KOPF } from "../../gemeinsam/zentralen.js"; import { ansichtenVon } from "../../../lib/roles.js";
import DtIcon from "./DtIcon.jsx";
import { dispoNachrichtenRepository } from "../repository.js";
import { zuzustellen, zustellerBauen } from "../modern.js";
import { gruppeLaden, gruppeLeeren, useDispoGruppe } from "../gruppeSpeicher.js";
import { gruppeUngelesen } from "../gruppe.js";
import { istBureau, vollbildVerlangen } from "../komm/vollbildWunsch.js"; import { istTestkonto } from "../logic.js"; import "./BearbeitetGerade.jsx";   // 11.11 · Lot E : der Hinweis wohnt im Start-Bündel (kein neuer Chunk für die faulen Schirme)
// Das Fenster (Gespräch, Anhang, Aufgabe) lädt erst beim ersten Klick : die Kopfleiste bleibt leicht.
const DispoTeamPanel = faul(() => import("./DispoTeamPanel.jsx"), { still: true });   // audit2 F2 : la Kopfleiste vit dans la coquille — un chunk manquant n'y fait plus tomber toute l'app

export default function DispoTeamKopf({ account, drole, dispoProfiles, dispoMsgs, onListe, toast, view, viewTitel, go, data = null, setDispoProfiles = null }) {
  const email = em(account && account.email);
  const ichName = anzeigeName({ name: (dispoIch(email, dispoProfiles) || {}).name, email, drole });   // 06.11 : nie die Adresse
  const ich = useMemo(() => ({ email, name: ichName, drole: drole || "", kontoId: (account && account.id) || "" }),
    [email, ichName, drole, account]);
  useDispoPraesenzKanal(email ? ich : null, { ansicht: view || "", dispoProfiles });
  const praesenz = useDispoPraesenz();
  const [offen, setOffen] = useState(null);   // null = zu ; "" = Team ; "<email>" = Gespräch
  // HOTFIX 11.11 (Proprietaire) : le bouton de la barre du haut ouvre Team EN VOLLBILD. Depuis 14:55Z toute ouverture de Team part en
  // Vollbild (KommVollbild.jsx) ; ici reste le cas « Team déjà ouvert, menus visibles » au bureau : le clic rend le Vollbild.
  const kopfKlick = () => {
    if (typeof go !== "function") { setOffen(""); return; }
    if (istBureau() && view === TEAM_KOPF) vollbildVerlangen();
    go(TEAM_KOPF);
  };
  useEffect(() => {
    const f = (e) => { if (typeof go === "function") { go(TEAM_KOPF); return; } setOffen(em(e && e.detail && e.detail.email)); };   // 09.11 Proprietaire : « c'est l'écran Team qu'on doit avoir », plus la fenêtre
    window.addEventListener(OEFFNEN_EREIGNIS, f);
    return () => window.removeEventListener(OEFFNEN_EREIGNIS, f);
  }, [go]);
  // 06.11 (relecture P2C, mn6) : eine Erinnerung, die fällig wird, zählt AB IHRER Zeit — eine Uhr
  // auf die nächste geplante Zeit (keine Minutenuhr), dann wird neu gezählt.
  const [uhr, setUhr] = useState(0);
  useEffect(() => {
    const jetzt = Date.now();
    const naechste = (Array.isArray(dispoMsgs) ? dispoMsgs : []).map((m) => Date.parse((m && m.sichtbarAb) || "")).filter((t) => Number.isFinite(t) && t > jetzt).sort((x, y) => x - y)[0];
    if (!naechste) return undefined;
    const t = setTimeout(() => setUhr((x) => x + 1), Math.min(naechste - jetzt + 500, 2147483000));
    return () => clearTimeout(t);
  }, [dispoMsgs, uhr]);
  const ungelesen = useMemo(() => ungelesenJeAbsender(dispoMsgs, ich), [dispoMsgs, ich, uhr]);   // eslint-disable-line react-hooks/exhaustive-deps
  // 06.11 · Teil 4.1 : « zugestellt » — dieses Gerät hat sie bekommen (Laden oder Echtzeit).
  // EINE gebündelte Schreibung je Ankunft, nie eine je Nachricht ; nichts Neues → nichts.
  // M14 (relecture P4) : une écriture à la fois ; une arrivée pendant le vol est relancée après, jamais sautée.
  const [zusteller] = useState(() => zustellerBauen(({ ich: wer, onListe: fertig }) => dispoNachrichtenRepository.zustellen(wer)
    .then((r) => { if (r && r.gesetzt && r.liste && fertig) fertig(r.liste); })
    .catch((e) => console.warn("[dispoteam] zugestellt", e))));
  const zuZustellen = useMemo(() => (email ? zuzustellen(dispoMsgs, { email, id: ich.kontoId }).join(",") : ""), [dispoMsgs, email, ich.kontoId]);
  useEffect(() => {
    if (!zuZustellen) return;
    zusteller.anstossen({ ich: { email, id: ich.kontoId }, onListe });
  }, [zuZustellen]);   // eslint-disable-line react-hooks/exhaustive-deps
  const team = useMemo(() => teamListe({ dispoProfiles, praesenz, ich: email, ungelesen }), [dispoProfiles, praesenz, email, ungelesen]);
  // 06.11 (Relecture m5) : die Pastille zählt nur, was das Fenster auch zeigt (Kollegen des Verzeichnisses).
  const zu = useCallback(() => setOffen(null), []);
  // 06.11 · Gruppe « Dispo » : gelesen beim Aufbau, wenn der Tab zurückkommt, und bei jedem Signal im Kanal.
  const gruppe = useDispoGruppe(); useTabellenRuf(/^dispo_gruppe_(nachrichten|reaktionen|vermerke|erledigt|profil)$/, () => { gruppeLaden(); }, !!email);
  useEffect(() => {
    if (!email || istTestkonto(email)) return undefined;
    gruppeLaden({ email, id: ich.kontoId, name: ichName }, dispoProfiles);
    const sicht = () => { if (document.visibilityState === "visible") gruppeLaden(); };
    document.addEventListener("visibilitychange", sicht);
    return () => { document.removeEventListener("visibilitychange", sicht); gruppeLeeren(); };
  }, [email, ich.kontoId]);   // eslint-disable-line react-hooks/exhaustive-deps
  const gruppeNeu = gruppe.bereit ? gruppeUngelesen(gruppe.nachrichten, { email, id: ich.kontoId }) : 0;
  const summe = [...team.online, ...team.offline].reduce((a, k) => a + (k.ungelesen || 0), 0) + gruppeNeu;   // die Gruppe zählt mit, auch stumm
  if (!email || !ansichtenVon(drole).includes(TEAM_KOPF)) return null;   // P037-F3 (11.11.2026) : sans la vue Team au menu (compte sans profil, Statistiker…), pas de bouton qui ne mène qu'à un refus « kein_profil »
  // 03.11 : la pastille verte dit COMBIEN sont là (Inhaber : « je ne vois pas les personnes en ligne »).
  const titel = team.online.length
    ? tt("Dispo-Team") + " · " + team.online.length + " " + tt("online") + (summe ? " · " + summe + " " + tt("ungelesen") : "")
    : tt("Dispo-Team") + (summe ? " · " + summe + " " + tt("ungelesen") : "");
  return (
    <>
      <button type="button" className="mbt dt-kopf dt-kopf-leer" title={titel} aria-label={titel} onClick={kopfKlick} data-anker="dispoteam.kopf">
        <span className="dt-stapel"><DtIcon name="team" groesse={20} /></span>
        {team.online.length > 0 && <span className="dt-kopf-online" aria-hidden="true">{team.online.length > 9 ? "9+" : team.online.length}</span>}
        {summe > 0 && <span className="nbell-badge" aria-hidden="true">{summe > 99 ? "99+" : summe}</span>}
      </button>
      {/* 03.11.2026 · Inhaber : « les miniatures des personnes connectées
          surchargent l'écran ». Plus de pile d'avatars dans la barre : le
          bouton est le carré de la maison (comme la cloche), l'icône équipe,
          un point vert si quelqu'un est là, la pastille rouge de la cloche
          pour les non-lus. Les visages restent dans la fenêtre. */}
      {/* Das Fenster geht an <body> : in der Kopfleiste (backdrop-filter) wäre .modal-bg an die Leiste gebunden statt an den Bildschirm. */}
      {offen !== null && typeof document !== "undefined" && createPortal(<Suspense fallback={null}><DispoTeamPanel ich={ich} dispoProfiles={dispoProfiles} dispoMsgs={dispoMsgs} praesenz={praesenz} start={offen}
        onListe={onListe} onClose={zu} toast={toast} data={data} setDispoProfiles={setDispoProfiles} bezug={view ? { view, titel: viewTitel || view } : null} go={go} /></Suspense>, document.body)}
    </>
  );
}
