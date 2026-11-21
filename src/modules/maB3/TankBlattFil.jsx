// 09.11 · APRÈS-A (audit de parité, point 1) — le fil de messages d'UN Tankbeleg dans l'onglet Tank du MA.
// L'ancien écran (kraftstoff/components/MeineAnfragen.jsx, TransaktionsChat sous chaque Anfrage) le montrait ; le détail
// palette (TankBlattDetail, « Nachrichten zum Tankbeleg ») ne menait qu'à l'onglet Team. Même composant, même chemin
// serveur : useKraftstoff(me).chats / chatSenden → kraftstoffRepository.chatSenden, von « ma », le fil de la transaction.
import TransaktionsChat from "../kraftstoff/components/TransaktionsChat.jsx";
import "./tank-fil.css";

export default function TankBlattFil({ anfrage: a, chats = [], chatSenden, chatZuruecknehmen = null, name = "", toast, nurLesen = false, onClose, onZurueck }) {
  const tx = a && a.transaktion;
  return (
    <>
      <div className="mx-sh-h">
        <button className="mx-x mxb3-x" data-a="zurueck" aria-label="Zurück" onClick={onZurueck || onClose}>
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
        </button>
        <span>
          <b>{"Nachrichten zum Tankbeleg"}</b>
          <small>{(a && a.nummer ? a.nummer + " · " : "") + "an Kraftstoff"}</small>
        </span>
        <button className="mx-x mxb3-x" data-a="close" aria-label="Schließen" onClick={onClose}>
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
      </div>
      <div className="mx-sh-b mxb3-fil" data-anker="tank-fil">
        {tx ? <TransaktionsChat transaktionId={tx.id} chats={chats} chatSenden={chatSenden} von="ma" name={name} toast={toast} chatZuruecknehmen={chatZuruecknehmen} maId={a.maId}
          nurLesen={nurLesen} titel="Nachrichten zum Tankbeleg" aufgeklappt />
          : <p className="mx-lead">{"Der Nachrichtenfaden öffnet sich, sobald Kraftstoff das Geld gesendet hat."}</p>}
      </div>
    </>
  );
}
