// JUMEAU-3 (24.12.2026) · zwilling:pilot_ja_1224 — dans la feuille d'un Ablauf qui hängt : « Ich schlage vor: Fuhrpark fragen … », « Ja, fragen », « Rückgängig ».
// La question part par la porte que Wily prend déjà (« Frag die … », smart/relaisRepository.js) : cloche et Lage du profil ; la réponse revient au demandeur
// et se lit ici. Ce qui est déjà demandé est relu au serveur : rouvrir la feuille ne redemande rien. Aucune étape, aucune Frist, aucun porteur ne change.
import { useEffect, useState } from "react"; import { useTabellenRunde } from "../../../lib/useTabellenRunde.js";
import { tt } from "../../../i18n.js";
import { fehlerKlartext } from "../../../lib/fehlerKlartext.js";
import { ZnKnopf } from "../kern/Karten.jsx";
import { pilotFrage } from "./pilotFrage.js";

const relais = () => import("../../smart/relaisRepository.js");
const PORTEN = {
  an: async () => (await relais()).josanRelaisAn(),
  meine: async () => { const r = await (await relais()).relaisLageLesen(); return r ? r.meine : null; },
  fragen: async (f, ich) => (await relais()).josanRelaisStellen({ id: f.id, an: `dispo:${f.an}`, text: f.frage, vonLabel: ich && ich.name }),
  zurueck: async (id) => (await relais()).josanRelaisZurueckziehen(id),
};

/** Pur : `stand` = la question au serveur ({ beantwortet_am, antwort }) ou null. */
export function PilotFrageBild({ f, stand = null, laeuft = false, nein = null, onJa, onZurueck }) {
  const offen = !!stand && !stand.beantwortet_am;
  return (
    <div className="abn-vorschlag" data-anker="abn.pilot-frage">
      {stand && stand.antwort ? <p className="abn-satz" data-pilot-antwort=""><b>{tt("Antwort von")} {tt(f.wer)}:</b> {stand.antwort}</p> : null}
      {offen ? <p className="abn-satz" role="status"><b>{tt("Gefragt")}:</b> {tt(f.wer)}. {tt("Die Antwort steht hier, sobald sie da ist.")}</p>
        : stand && stand.antwort ? null : <p className="abn-satz"><b>{tt("Ich schlage vor")}:</b> {tt(f.wer)} {tt("fragen, wann es weitergeht und was fehlt")}, {tt("denn")} {tt(f.grund)}{f.rest ? ` ${tt("und")} ${f.rest} ${tt(f.rest === 1 ? "Schritt wartet dahinter" : "Schritte warten dahinter")}` : ""}. {tt("Die Antwort kommt zu dir zurück; am Ablauf ändert sich nichts.")}</p>}
      {offen ? <ZnKnopf data-geste="abn-pilot-zurueck" disabled={laeuft} onClick={onZurueck}>{tt("Rückgängig")}</ZnKnopf> : <ZnKnopf data-geste="abn-pilot-ja" disabled={laeuft} onClick={onJa}>{tt(laeuft ? "Wird gesendet …" : stand && stand.antwort ? "Noch einmal fragen" : "Ja, fragen")}</ZnKnopf>}
      {nein ? <p className="abn-satz" role="alert">{tt(nein)}</p> : null}
    </div>
  );
}

export default function PilotFrage({ e, ich, heute, porten = PORTEN }) {
  const f = pilotFrage(e, { heute, ich }), id = f && f.id, [meine, setMeine] = useState(undefined), [laeuft, setLaeuft] = useState(false), [nein, setNein] = useState(null); const tabRunde = useTabellenRunde(/^smart_relais$/);
  useEffect(() => { let lebt = true; if (id) (async () => { if (!(await porten.an())) return; const m = await porten.meine(); if (lebt) setMeine(m); })().catch(() => {}); return () => { lebt = false; }; }, [id, porten, tabRunde]);
  if (!f || !meine) return null;   // pas lu : on ne propose pas une question qui est peut-être déjà partie
  const tun = async (was) => { if (laeuft) return; setLaeuft(true); setNein(null); try { const t = await was(); if (t) setNein(t); } catch (x) { setNein(fehlerKlartext(x) || "Der Server hat das nicht angenommen."); } const m = await porten.meine(); if (m) setMeine(m); setLaeuft(false); };
  return <PilotFrageBild f={f} stand={meine.find((x) => x.id === f.id) || null} laeuft={laeuft} nein={nein} onJa={() => tun(async () => { await porten.fragen(f, ich); })}
    onZurueck={() => tun(async () => ((await porten.zurueck(f.id)) ? null : "Diese Frage ist schon beantwortet oder zurückgenommen."))} />;
}
