// ============================================================
//  24.12.2026 · « FRAG WILY » — LE CHAT (clé team:wily_faden_1224), dans la forme des fils de Team : enfant direct de .macontent, .mx-team-fil,
//  en-tête .mx-ch-h, messages .mx-msgs, champ dans 80 px. Dedans, UN SEUL cerveau : `Feld` est l'AssistentFrage de l'hôte, avec les mêmes portes et
//  les mêmes données que le champ de « Heute » (`wily`, App.jsx). Ici : l'accueil, l'en-tête, l'habit (stil/). Rien n'est compris, répondu ni gardé ici.
//   · `reiter` "start" : l'accueil, et du champ seulement la ligne où l'on écrit ; la première question passe à "gespraech" (onReiter) ;
//   · `frage` : une question apportée (« Für dich ») part toute seule ; `auftrag` : l'ordre qui attend, il revient avec son vrai brouillon ;
//   · `buero` (25.12, buero/WilyBuero.jsx) : le même chat dans le Team du bureau — son sous-titre, sa phrase, ses questions, ses portes et ses liens vers la ville ; absent : le Mitarbeiter ;
//   · les prises viennent de S5 (assistent/wirt1224.js) : tout le fil (`ganzerFaden`), les classes de Team (`klassen`), « Abbrechen » (`diktatAus`).
// ============================================================
import { useCallback, useEffect, useRef, useState } from "react";
import { grussVorname } from "../ma-design/kopfLogik.js";
import { vorlesen, vorlesenStoppen, vorlesenVerfuegbar } from "../assistent/stimme.js";
import { tt } from "../../i18n.js"; import faul from "../../components/FaulerBildschirm.jsx";
import WilyKopf from "./WilyKopf.jsx";
import WilyStart, { WER_ICH_BIN } from "./WilyStart.jsx";
import { useFadenMarken, letzterLeseKnopf } from "./useFadenMarken.js";
import { tuerenImTeam, erstDerFinger } from "./tueren.js";
import "./stil/grund.css"; import "./stil/gemeinsam.css"; import "./stil/zeichen.css"; import "./stil/start.css"; import "./stil/feld.css"; import "./stil/antwort.css"; import "./stil/ja.css"; import "./stil/hoert.css";

const rueck = () => import("../wilyChat1225/ChatRueck.jsx"), ChatRueck = faul(rueck, { still: true }), ChatHerkunft = faul(() => rueck().then((m) => ({ default: m.ChatHerkunft })), { still: true }), ChatWahl = faul(() => rueck().then((m) => ({ default: m.ChatWahl })), { still: true });   // 25.12 (ZWILLING-SMART-4, team:wily_aus_chat_1225) : « Wily damit beauftragen » aus einem Chat
const KEINE_BEISPIELE = ["-"];   // les exemples sont à l'accueil : au-dessus du champ, rien ; le champ garde « Frag mich etwas … »
const KLASSEN = { faden: "mx-msgs", eingabe: "mx-comp mx-wa-comp" };   // celles des fils de Team : tastaturRand.js et ma-shell.css les cherchent

export default function WilyFaden({ wily, name = "", onZurueck, onListe = onZurueck, frage = null, auftrag = null, buero = null, ausChat = null }) {
  const { Feld, tueren, ...rest } = wily;
  const wurzel = useRef(null), zahl = useRef(0);
  const [reiter, setReiter] = useState(frage || (ausChat && ausChat.wahl) || (buero && buero.weiter) ? "gespraech" : "start");
  const [start, setStart] = useState(() => (frage ? { text: frage, t: "0", entwurfId: auftrag } : null));
  const [begruesst, setBegruesst] = useState(false), [abbruch, setAbbruch] = useState(0), [letzte, setLetzte] = useState(null), wer = (buero && buero.wer) || WER_ICH_BIN;
  const spricht = useFadenMarken(wurzel), [gewaehlt, setGewaehlt] = useState(null), alles = !!(buero && buero.alles);   // 26.12 (team:wily_alles_1226) : au bureau, aussi « Heute », « Verlauf » et « Favoriten »
  useEffect(() => erstDerFinger(wurzel.current), []);
  const alt = useRef(buero && buero.bekannt ? buero.bekannt : null);   // la réponse déjà là quand le chat s'ouvre : elle ne ramène pas de l'accueil à la conversation
  const antwortDa = useCallback((e) => { setLetzte(e || null); if (e && e.id && alt.current === e.id) return; alt.current = e ? e.id : null; setReiter("gespraech"); }, []);
  const fragen = useCallback((text, { entwurfId = null } = {}) => { zahl.current += 1; setReiter("gespraech"); setStart({ text, t: `${Date.now()}-${zahl.current}`, ...(entwurfId ? { entwurfId } : {}) }); }, []);
  const stelle = buero ? buero.stelle : null; useEffect(() => { if (!stelle) return undefined; stelle.current = fragen; return () => { stelle.current = null; }; }, [stelle, fragen]);
  const ziehe = buero ? buero.ziehe : null; useEffect(() => { if (!ziehe) return undefined; ziehe.current = setReiter; return () => { ziehe.current = null; }; }, [ziehe]);
  const vorname = grussVorname(name), beginn = reiter === "start", redet = reiter === "gespraech";
  const lesen = () => {
    if (redet) { const k = letzterLeseKnopf(wurzel.current); if (k) k.click(); return; }
    if (begruesst) { vorlesenStoppen(); setBegruesst(false); return; }
    const aus = () => setBegruesst(false);
    setBegruesst(vorlesen(`${tt("Hallo")}${vorname ? ` ${vorname}` : ""}. ${tt(wer)}`, { sprache: "de", onEnde: aus, onFehler: aus }) === true);
  };
  // « Das passiert nach deinem Ja » se lit en entier, à la suite ; un toucher le range étape par étape, un autre le remet à la suite.
  const auf = (e) => { const l = e.target.closest && e.target.closest("section.jab .jab-vorschau"); if (l) l.toggleAttribute("data-auf"); };
  return (
    <div className="mx-chat mx-team-fil wtm" id="wily-faden" data-wtm={reiter} data-anker="ma-team.wily" ref={wurzel} onClick={auf}>
      {beginn ? <div className="wtm-nacht" aria-hidden="true"><i /></div> : null}
      <WilyKopf onZurueck={onZurueck} onLesen={(beginn || redet) && vorlesenVerfuegbar() === true ? lesen : null} spricht={beginn ? begruesst : spricht} unter={buero ? buero.unter : null}>{buero ? buero.stadtKnopf(redet ? letzte : null) : null}</WilyKopf>
      {ausChat ? <ChatHerkunft q={ausChat} /> : null}{ausChat && ausChat.wahl && !gewaehlt ? <ChatWahl wahl={ausChat.wahl} titel={ausChat.titel} hinweis={ausChat.hinweis} onWahl={(w) => { setGewaehlt(w); fragen(w.satz); }} /> : null}
      {beginn ? <WilyStart vorname={vorname} onFrage={fragen} wer={wer} fragen={buero ? buero.fragen : undefined}>{buero ? buero.stadt : null}</WilyStart> : null}{(!beginn || alles) && buero && buero.leiste ? <div className="wtb-leiste">{buero.leiste(() => setReiter("start"), reiter, setReiter)}</div> : null}
      <Feld {...rest} tueren={buero ? tueren : tuerenImTeam(tueren, onListe)} ganzerFaden klassen={KLASSEN} ohneKopf ohneReiter ohneKi ohneBriefing mitReitern={alles} beispiele={KEINE_BEISPIELE} reiter={reiter} onReiter={setReiter}
        onAntwort={antwortDa} startFrage={start} diktatAus={abbruch} />
      <button type="button" className="wtm-abbruch" data-anker="ma-team.wily.abbrechen" onClick={() => setAbbruch((n) => n + 1)}>{tt("Abbrechen")}</button>
      {ausChat ? <ChatRueck q={gewaehlt ? { ...ausChat, sagt: gewaehlt.chat || "" } : ausChat} letzte={ausChat.wahl && !gewaehlt ? null : letzte} /> : null}
    </div>
  );
}
