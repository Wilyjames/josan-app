// FONCTIONS-2, 25.12.2026 (ordre du Chef : dicter aussi dans le Chat ; clé chat:diktat_geraet_1225, AUS : rien sur l'écran).
// LISTE FERMÉE de ce que ce lot ajoute à des lignes existantes des fichiers que d'autres bancs figent. `vorDiktat` rend le fichier d'avant ; un ajout absent ou double lève. Tout autre écart reste rouge.
const IMP = (haken, teile, namen = "") => `import { ${namen}useChatDiktat } from "${haken}useChatDiktat.js"; import { ChatDiktatKnopf, ChatDiktatZeile } from "${teile}ChatDiktat.jsx"; `, HIER = "../diktat/", KOMM = "../../chat/diktat/";
/** MA-1, 26.12.2026 (ordre du Chef : Smart, Team, Wily und Zwilling, eine Anwendung ; clé zwilling:vier_apps_1226, AUS : nichts davon ist zu sehen), Wort für Wort. */
const VIER_CHAT = [
  ['import { WeiterNachricht } from "../../dispoteam/komm/WeiterTeam.jsx"; import { useSacheEntwurf, zeileFuer } from "../../dispoteam/komm/weiterTeamHaken.js"; '], [' useSacheEntwurf("bs:" + faden.id, txt, setTxt);'],
  [' const [gewaehlt, setGewaehlt] = useState(null);   // zwilling:vier_apps_1226 : die angetippte Nachricht zeigt « Weiter in »'], [' data-eintrag={zeileFuer("bs:" + faden.id, m.id)}'], [' onClick={() => setGewaehlt((x) => (x === m.id ? null : m.id))}'],
  ['{gewaehlt === m.id && <WeiterNachricht m={m} data={data} />}'],
];
const VIER_TEAM = [
  [' import { TeamAnkunft, WeiterChat, WeiterNachricht } from "./WeiterTeam.jsx"; import { rueckNehmen, useRueckNachricht, useSacheEntwurf, zeileFuer } from "./weiterTeamHaken.js";   /* 26.12 zwilling:vier_apps_1226 */'],
  [' useSacheEntwurf(zeile.id, text, setText, kannSchreiben && !sperre, taRef);'], ['nurLesen={!kannSchreiben} faden={zeile.id}', 'nurLesen={!kannSchreiben}'], ['function Blase({ e, faden = "", istGruppe', 'function Blase({ e, istGruppe'], [' data-eintrag={zeileFuer(faden, m.id)}'],
  ['<WeiterNachricht m={m} data={quellen && quellen.data} vorher={onReaktMenu} />'], [' start: startRoh = "",', ' start = "",'], ['const [rueck0] = useState(() => (ausstehend0 || fadenVonAussen ? null : rueckNehmen())), start = startRoh || (rueck0 ? rueck0.faden : ""); '],
  ['fadenVonAussen || ausstehend0 || rueck0 ? "thread" : "list"); useRueckNachricht(rahmen, rueck0);', 'fadenVonAussen || ausstehend0 ? "thread" : "list");'], ['  return (<>{fadenVonAussen ? null : <TeamAnkunft faden={cur} schreibt={ansicht === "thread" || !mobil} />}\n', '  return (\n'],
  ['<WeiterChat faden={cur} sache={{ art: "baustelle", id: "", name: (bsFaeden.find((f) => "bs:" + f.id === cur) || {}).baustelle }} />'], ['<MaFaden key={cur} data={quellen.data} ', '<MaFaden key={cur} '], ['    </div></>\n', '    </div>\n'],
];
const LISTE = {
  "src/modules/chat/components/DispoChatFaeden.jsx": [...VIER_CHAT, [IMP(HIER, HIER)], [" const diktFeld = useRef(null); const dikt = useChatDiktat({ setText: setTxt, feld: () => diktFeld.current, faden: faden.id });"], ["<ChatDiktatZeile d={dikt} text={txt} /><textarea ref={diktFeld} ", "<textarea "], ['<ChatDiktatKnopf d={dikt} klasse="btn-ghost sm" zu={busy} />'],
    /* 84569de6d41, 26.12 : ohne lesbare Zeit keine Zeit, nie « Invalid Date » */ [' import { zeitOderLeer } from "../../../lib/zeitOderLeer.js";'], ['return zeitOderLeer(ts, (d) => d.toLocaleTimeString(activeLocale(), { hour: "2-digit", minute: "2-digit" }));', 'return new Date(ts).toLocaleTimeString(activeLocale(), { hour: "2-digit", minute: "2-digit" });']],
  "src/modules/chat/components/MaChatSchichten.jsx": [[IMP(HIER, HIER, "namenDesFadens, ")], [" const diktFeld = useRef(null); const dikt = useChatDiktat({ setText: setTxt, feld: () => diktFeld.current, faden: aktiv.konvId, mitarbeiter: true, namen: () => namenDesFadens(aktiv, name) });"], ["<ChatDiktatZeile d={dikt} text={txt} />"], ["<textarea ref={diktFeld} ", "<textarea "], ['<ChatDiktatKnopf d={dikt} klasse="btn-ghost sm" zu={busy} />']],
  "src/modules/maTeamB1/TeamFil.jsx": [[IMP("../chat/diktat/", "../chat/diktat/", "namenDesFadens, ")], [" const feldRef = useRef(null); const dikt = useChatDiktat({ setText: setTxt, feld: () => feldRef.current, faden: aktiv.konvId, mitarbeiter: true, namen: () => namenDesFadens(aktiv, name) });"], ["<ChatDiktatZeile d={dikt} text={txt} />"], ["<NachrichtFeld ref={feldRef} value", "<input value"], ["{!nimmtAuf && <ChatDiktatKnopf d={dikt} zu={busy} />}"]],
  "src/modules/dispoteam/komm/KommTeam.jsx": [...VIER_TEAM, [IMP(KOMM, KOMM)], [" const dikt = useChatDiktat({ setText, feld: () => taRef.current, faden: zeile.id, nach: grow });"], ["<ChatDiktatZeile d={dikt} text={text} />"], ['<ChatDiktatKnopf d={dikt} klasse="ib" zu={busy} />']],
};
/** Dieselben Paare als [neu, vorher], für Listen, die sie so lesen. */
export const diktatPaare = (pfad) => (LISTE[pfad] || []).map(([neu, alt = ""]) => [neu, alt]);
export function vorDiktat(pfad, text) {
  return (LISTE[pfad] || []).reduce((t, [neu, alt = ""]) => { if (t.split(neu).length !== 2) throw new Error(`NON PROUVÉ : ${pfad} : ajout de la dictée trouvé ${t.split(neu).length - 1} fois : ${neu.slice(0, 80)}`); return t.replace(neu, () => alt); }, text);
}
