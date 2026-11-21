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
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
// n°310 (famille (ii), Wortlaut 162) : une seule autorite pour le mot
// du verrou — roles.js l. 400-402.
import { MA_ANSICHT_SPERRWORT } from "../../../lib/roles.js";
import { clean, tsLabel } from "../../../lib/format.js"; import { chatZuruecknehmenKnopfAn, darfChatZuruecknehmen } from "../chatZuruecknehmen.js"; import ChatZuruecknehmenKnopf from "./ChatZuruecknehmenKnopf.jsx";   // NUIT 21.11 : le bouton « Zurücknehmen », sous clé neuve AUS — aucune ligne ne bouge. Monté par le Leitstand SEUL : les écrans du Mitarbeiter ne passent pas `chatZuruecknehmen` (le serveur ne lui laisse qu'AJOUTER au fil, sa marque ne serait pas gardée) ; ils montrent « Nachricht zurückgenommen »

//  `nurLesen` (n°303 · Wortlaut 162) — le fil se LIT entièrement ; seule la
//  plume s'abstient quand ce sont des yeux étrangers qui regardent la vue du
//  salarié. Le côté gestionnaire (`von="kraftstoff"`) n'est pas concerné : il
//  agit depuis SON écran, sous SON nom.
// ------------------------------------------------------------
//  BUGS-947 S149-3 — « NON LU » N EXISTAIT PAS.
//
//  Le point rouge comptait TOUS les messages de l autre camp, et
//  `offenStandard` ouvrait le fil des que le gestionnaire avait ecrit une
//  fois — pour toujours. Un fil lu dix fois gardait son « 3 » rouge, et le
//  seul moyen de le faire taire etait qu on ne lui reponde jamais.
//
//  CE QUI MANQUAIT est une marque de lecture. Elle est PAR VISITEUR et par
//  fil, donc elle vit dans `localStorage` — meme patron que le brouillon du
//  Stepper (`KraftstoffAnfrage.jsx#ladeEntwurf`), avec son `try/catch` :
//  sans localStorage, le composant se comporte comme avant, il ne tombe pas.
//  Ce n est PAS une donnee d entreprise : deux cotes du fil ont chacun leur
//  propre lecture, et rien de tout cela ne remonte au magasin.
// ------------------------------------------------------------
const gelesenKey = (von, transaktionId) =>
  "v2:kraftstoff:txchat-gelesen:" + (von || "?") + ":" + (transaktionId || "?");

function gelesenLesen(von, transaktionId) {
  try { return localStorage.getItem(gelesenKey(von, transaktionId)) || ""; }
  catch { return ""; }
}
function gelesenSchreiben(von, transaktionId, ts) {
  try { localStorage.setItem(gelesenKey(von, transaktionId), String(ts || "")); }
  catch { /* localStorage indisponible */ }
}

export default function TransaktionsChat({
  transaktionId, chats, chatSenden, von = "kraftstoff", name, toast,
  offenStandard = false, titel = null, nurLesen = false, chatZuruecknehmen = null, maId = null,
  // 09.11 APRÈS-A : la feuille Tank du MA (maB3/TankBlattFil) montre le fil déjà ouvert ; l'ouvrir, c'est le lire.
  aufgeklappt = false,
}) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false); const knopf = chatZuruecknehmenKnopfAn();   // clé neuve AUS : l'écran d'aujourd'hui
  // La marque de lecture de CE visiteur sur CE fil. Elle est lue une fois, au
  // montage, et avance quand il ouvre le fil.
  const [gelesenBis, setGelesenBis] = useState(() => gelesenLesen(von, transaktionId));

  const faden = (chats || []).filter((c) => c.transaktionId === transaktionId)
    .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));

  // Le point rouge : un message de l'autre camp PLUS RECENT que la derniere
  // lecture. Sans marque de lecture, le fil se comporte comme avant.
  const neu = faden.filter((c) => c.von !== von
    && String(c.createdAt || "") > String(gelesenBis || ""));
  const vomAnderen = (knopf ? neu.filter((c) => !c.zurueckgenommen) : neu).length;   // NUIT 21.11 (n°27, remède CTRL ky9m (a)) : sous la clé, un message retiré ne compte pas ; la ligne lue par S149-3 reste à l'identique
  // `offenStandard` ne vaut plus « le gestionnaire a ecrit un jour », mais
  // « il reste quelque chose de neuf a lire » : un fil deja lu ne se rouvre
  // pas tout seul a chaque montage.
  const [offen, setOffen] = useState(() => aufgeklappt || (!!offenStandard && vomAnderen > 0));

  // Ouvrir le fil, c est le lire : la marque avance jusqu au dernier message.
  const letzter = faden.length ? String(faden[faden.length - 1].createdAt || "") : "";
  useEffect(() => {
    // le fil est ouvert et affiché : la marque de lecture (localStorage, système externe) suit le dernier message
    if (aufgeklappt && offen && letzter) gelesenSchreiben(von, transaktionId, letzter);
  }, [aufgeklappt, offen, letzter, von, transaktionId]);
  // 11.11.2026 (K4) : fermer un fil ouvert d'office, c'est aussi l'avoir lu — la marque avance dans les deux sens.
  const umschalten = () => {
    if (letzter) {
      gelesenSchreiben(von, transaktionId, letzter);
      setGelesenBis(letzter);
    }
    setOffen(!offen);
  };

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
      <button className="linkbtn" onClick={umschalten}>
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
            {knopf && c.zurueckgenommen ? <span className="kf-txmsg-t" data-zurueckgenommen="1"><i>{tt("Nachricht zurückgenommen")}</i></span> : <span className="kf-txmsg-t">{c.text}</span>}
            <span className="kf-txmsg-d">{tsLabel(c.createdAt)}</span>{knopf && !nurLesen && chatZuruecknehmen && darfChatZuruecknehmen(c, { von, maId, anfrageMaId: maId }) && <ChatZuruecknehmenKnopf nachricht={c} von={von} name={name} chatZuruecknehmen={chatZuruecknehmen} toast={toast} />}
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
