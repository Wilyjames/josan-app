// ============================================================
//  TransaktionsChat — le fil de discussion attaché à UNE transaction
//  (donc à UN Tankbeleg).
//
//  Wortlaut 25.07 (25) : « quand on lance la conversation avec un mitarbeiter
//  pour le tank .. quand on l'écrit par rapport à son beleg, où est-ce qu'il
//  reçoit le message ? » — nulle part, jusqu'ici. Le composant vivait dans
//  LeitstandBelege.jsx, l'écran du GESTIONNAIRE. Le Mitarbeiter ne recevait
//  que les 120 premiers caractères dans sa cloche, sans pouvoir lire la suite
//  ni répondre.
//
//  Il est donc sorti ici pour servir LES DEUX CÔTÉS. Un seul paramètre change :
//  `von` — 'kraftstoff' ou 'ma'. Le reste est identique, exprès : les deux
//  interlocuteurs doivent voir exactement le même fil, dans le même ordre.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
// n°310 (famille (ii), Wortlaut 162) : une seule autorite pour le mot
// du verrou — roles.js l. 400-402.
import { MA_ANSICHT_SPERRWORT } from "../../../lib/roles.js";
import { clean, tsLabel } from "../../../lib/format.js";

//  `nurLesen` (n°303 · Wortlaut 162) — le fil se LIT entièrement ; seule la
//  plume s'abstient quand ce sont des yeux étrangers qui regardent la vue du
//  salarié. Le côté gestionnaire (`von="kraftstoff"`) n'est pas concerné : il
//  agit depuis SON écran, sous SON nom.
export default function TransaktionsChat({
  transaktionId, chats, chatSenden, von = "kraftstoff", name, toast,
  offenStandard = false, titel = null, nurLesen = false,
}) {
  const [offen, setOffen] = useState(offenStandard);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  const faden = (chats || []).filter((c) => c.transaktionId === transaktionId)
    .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));

  // Le point orange : un message de l'autre camp qu'on n'a pas encore ouvert.
  const vomAnderen = faden.filter((c) => c.von !== von).length;

  const senden = async () => {
    if (nurLesen || !clean(text) || busy) return;
    setBusy(true);
    try {
      await chatSenden({ transaktionId, von, name, text });
      setText("");
    } catch (e) { toast && toast(e.message, "err"); }
    setBusy(false);
  };

  return (
    <div className="kf-txchat no-print">
      <button className="linkbtn" onClick={() => setOffen((o) => !o)}>
        💬 {titel || tt("Chat zur Transaktion")} ({faden.length})
        {!offen && vomAnderen > 0 && <span className="kf-chip rot" style={{ marginLeft: 6 }}>{vomAnderen}</span>}
        {" "}{offen ? "▴" : "▾"}
      </button>
      {offen && <div className="kf-txchat-b">
        {faden.map((c) => (
          <div key={c.id} className={"kf-txmsg" + (c.von === von ? " ma" : "")}>
            <span className="kf-txmsg-w">
              {c.name || (c.von === "ma" ? tt("Mitarbeiter") : tt("Kraftstoff"))}
            </span>
            <span className="kf-txmsg-t">{c.text}</span>
            <span className="kf-txmsg-d">{tsLabel(c.createdAt)}</span>
          </div>
        ))}
        {!faden.length && <div className="hint">{tt("Noch keine Nachrichten zu dieser Transaktion.")}</div>}
        {nurLesen
          ? <div className="hint">{tt(MA_ANSICHT_SPERRWORT)}</div>
          : <div className="kf-beleg-row">
              <input className="inp" value={text} placeholder={tt("Nachricht schreiben …")}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") senden(); }} />
              <button className="btn-ghost sm" disabled={busy || !clean(text)} onClick={senden}>
                {tt("Senden")}</button>
            </div>}
      </div>}
    </div>
  );
}
