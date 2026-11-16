// ============================================================
//  04.11.2026 · MITTEILUNGEN — Chat mit Mitarbeitern (MsgsView, App.jsx).
//  Inhaber 04.11 (Profil LN) : « ce n'est pas beau du tout cette fenêtre, ça
//  doit être optimisé et hyper méga mieux designé ».
//
//  Kleine Bausteine, damit App.jsx zeilengenau bleibt :
//   · MaTon      — legt den sanften Ton (aus dem Namen) um den Avatar.
//   · ChatLeer   — der Faden ohne gewählte Person : ein ruhiger, zentrierter
//                  Hinweis, KEIN Eingabefeld (vorher : graues Band, ein
//                  aktives « Bitte MA wählen » und der Senden-Knopf unter dem
//                  schwebenden J).
//  Stil : styles/mitteilungenChat.js (MITTEILUNGEN_CHAT_CSS).
// ============================================================
import { tt } from "../../../i18n.js";
import { avatarTonKlasse } from "../chatListe.js";

export function MaTon({ name, children }) {
  return <span className={"mc-av " + avatarTonKlasse(name)}>{children}</span>;
}

export function ChatLeer({ anzahl = 0 }) {
  return (
    <div className="mc-leer" role="status">
      <span className="mc-leer-ic" aria-hidden="true">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
        </svg>
      </span>
      <b className="mc-leer-t">{tt("Wähle links eine Person")}</b>
      <span className="mc-leer-s">{anzahl > 0
        ? tt("Der Verlauf und das Eingabefeld erscheinen hier, sobald du jemanden auswählst.")
        : tt("Keine Mitarbeiter in der Liste.")}</span>
    </div>
  );
}

// Le banc audit-schirm-rendu peint le composant par défaut de chaque fichier de composants.
export default ChatLeer;
