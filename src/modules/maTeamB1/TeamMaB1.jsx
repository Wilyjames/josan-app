// ============================================================
//  08.11.2026 · LAUF 4 · B1 — l'onglet Team du Mitarbeiter, version maquette (team.html#ma).
//  Monté par App.jsx (sous jeton de A) à la place de MaChat quand MA_TEAM_B1 est vrai ; reçoit
//  les MÊMES props que MaChat. Liste, héros et Gesendet : vues converties (TeamChats, TeamGesendet).
//  Un fil ouvert, Alle Mitarbeiter, les groupes et Für dich : les composants de PROD déjà branchés
//  (ChatFil : CH-07 alsGelesen, CH-08 réactions, CH-10 pièces jointes ; AlleMitarbeiterKanal CH-04 ;
//  TeamGruppen D8/G7 ; MaFuerDich) — DÉCIDÉ : la forme maquette du fil ouvert reste à convertir,
//  le comportement est celui de prod (le plus réversible).
// ============================================================
import { useCallback, useEffect, useState } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { chatRepository } from "../chat/repository.js";
import { ChatFil } from "../chat/components/MaChatSchichten.jsx";
import AlleMitarbeiterKanal from "../chat/components/AlleMitarbeiterKanal.jsx";
import TeamGruppen from "../chat/components/TeamGruppen.jsx";
import MaFuerDich from "../anforderungen/components/MaFuerDich.jsx";
import SakraKanal from "../ln/components/SakraKanal.jsx";
import MaAnschlaege from "../anschlaege/components/MaAnschlaege.jsx";
import { BrettAlsKanal } from "../anschlaege/brettKanal.js";
import { istSakra } from "../ln/logic.js";
import TeamChats from "./TeamChats.jsx";
import TeamGesendet from "./TeamGesendet.jsx";
import { useTeamMaChats, useTeamMaHeld } from "./useTeamMaChats.js";
import { useTeamMaGesendet } from "./useTeamMaGesendet.js";

function Zurueck({ onZurueck, tt }) {
  return <button type="button" className="btn-ghost" data-anker="ma-team-b1.zurueck" onClick={onZurueck}>‹ {tt("Zurück")}</button>;
}

// bureau (≥ 1024 px, comme la palette) : liste | volet ; le fil s'ouvre dans le volet droit
const BREIT = "(min-width: 1024px)";
function useBreit() {
  const mq = typeof window !== "undefined" && window.matchMedia ? window.matchMedia(BREIT) : null;
  const [b, setB] = useState(() => !!(mq && mq.matches));
  useEffect(() => { if (!mq) return undefined; const f = (e) => setB(e.matches); mq.addEventListener("change", f); return () => mq.removeEventListener("change", f); }, [mq]);
  return b;
}

function TeamMaB1Innen({ data, name, me, msgs = [], toast = null, nurLesen = false, einreichen = null, onDisposition = null, onMitteilungen = null, tt = (s) => s }) {
  const [ansicht, setAnsicht] = useState("list");   // list | todo | sent | fil | alle | gruppen | sakra | brett
  const [aktiv, setAktiv] = useState(null);
  const [marke, setMarke] = useState(0);
  const [fehler, setFehler] = useState("");
  const michId = (me && me.id) || null;
  const { zeilen, zahlen } = useTeamMaChats({ data, name, me, msgs, marke, nurLesen });
  const { held, checkin, offen } = useTeamMaHeld({ data, name, me, nurLesen, toast });
  const gesendet = useTeamMaGesendet(name);
  const breit = useBreit();
  const zurueck = useCallback(() => { setAktiv(null); setAnsicht("list"); setMarke((m) => m + 1); }, []);

  const oeffne = useCallback(async (z) => {
    setFehler("");
    if (z.art === "alle") return setAnsicht("alle");
    if (z.art === "gruppe" || z.art === "unterweisung") return setAnsicht("gruppen");
    if (z.art === "dispo") return onDisposition && onDisposition();
    if (z.art === "sakra") return setAnsicht("sakra");
    if (z.art === "brett") return setAnsicht("brett");
    if (z.art === "abt") { setAktiv({ art: "abteilung", konvId: z.konvId, abteilung: { id: z.schluessel, label: z.titel }, archiviert: !!z.archiviert }); return setAnsicht("fil"); }
    if (z.art === "bau") {
      // R7 : le fil d'une Baustelle s'ouvre par schichtKonvId (en mode tables, l'id logique ne désigne aucune conversation)
      const b = (zeilen.find((x) => x.konvId === z.konvId) || {});
      let konvId;
      try { konvId = await chatRepository.schichtKonvId({ id: z.konvId, ...b }); } catch (e) { setFehler((e && e.message) || "schichtKonvId"); return; }
      if (!konvId) { setFehler(tt("Dieser Faden ist noch nicht angelegt")); return; }
      setAktiv({ art: "gruppe", konvId, schicht: { id: z.konvId, baustelle: z.titel }, archiviert: !!b.archiviert });
      setAnsicht("fil");
    }
  }, [zeilen, onDisposition, tt]);

  const tab = useCallback((v) => {
    if (v === "bell") return onMitteilungen && onMitteilungen();
    if (v === "todo") return setAnsicht("todo");
    if (v === "sent") return setAnsicht("sent");
    setAnsicht("list");
  }, [onMitteilungen]);

  const fil = ansicht === "fil" && aktiv ? <ChatFil key={aktiv.konvId} aktiv={aktiv} data={data} name={name} michId={michId} tt={tt} nurLesen={nurLesen}
    onZurueck={zurueck} onDirekt={() => {}} onEinreichen={einreichen ? (e) => einreichen(e) : null} /> : null;
  if (fil && !breit) return fil;
  if (ansicht === "alle") return <div className="ma-team-b1-fil"><Zurueck onZurueck={zurueck} tt={tt} /><AlleMitarbeiterKanal tt={tt} nurLesen={nurLesen} toast={toast} /></div>;
  if (ansicht === "gruppen") return <div className="ma-team-b1-fil"><Zurueck onZurueck={zurueck} tt={tt} /><TeamGruppen tt={tt} toast={toast} nurLesen={nurLesen} /></div>;
  if (ansicht === "sakra") return <div className="ma-team-b1-fil"><Zurueck onZurueck={zurueck} tt={tt} /><SakraKanal data={data} mich={me || {}} toast={toast} /></div>;
  if (ansicht === "brett") return <div className="ma-team-b1-fil"><Zurueck onZurueck={zurueck} tt={tt} /><BrettAlsKanal><MaAnschlaege me={me} istSakra={istSakra(data, name)} toast={toast} quittiert={!nurLesen} /></BrettAlsKanal></div>;
  if (ansicht === "sent") return <TeamGesendet gruppen={gesendet || []} />;
  if (ansicht === "todo") {
    return <div className="ma-team-b1-fil"><Zurueck onZurueck={zurueck} tt={tt} />
      <button type="button" className="btn-ghost" data-anker="ma-team-b1.gesendet" onClick={() => setAnsicht("sent")}>{tt("Gesendet")}</button>
      <MaFuerDich onZiel={(z) => einreichen && einreichen({ tab: z })} toast={toast} nurLesen={nurLesen} /></div>;
  }
  return (<>
    {fehler && <p className="ma-team-b1-fehler" role="alert">{fehler}</p>}
    <TeamChats zeilen={zeilen} zahlen={{ ...zahlen, fuerDich: offen.n, mitteilungen: 0 }} held={held} nurLesen={nurLesen}
      onOeffne={oeffne} onTab={tab} onCheckin={checkin} onNeu={() => einreichen && einreichen({ seg: "neu" })}
      onAntraege={() => einreichen && einreichen({ tab: "antraege" })} breit={breit} rechts={fil} />
  </>);
}

export default function TeamMaB1(props) {
  return <QueryClientProvider client={queryClient}><TeamMaB1Innen {...props} /></QueryClientProvider>;
}
