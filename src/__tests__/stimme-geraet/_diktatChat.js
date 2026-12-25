// FONCTIONS-2, 25.12.2026 (ordre du Chef : dicter aussi dans le Chat ; clé chat:diktat_geraet_1225, AUS : rien sur l'écran).
// LISTE FERMÉE de ce que ce lot ajoute à des lignes existantes des fichiers que d'autres bancs figent. `vorDiktat` rend le fichier d'avant ; un ajout absent ou double lève. Tout autre écart reste rouge.
import { WILY_AUS_CHAT } from "./_wilyAusChat.js";   // SMART-4, 25.12. : « Wily damit beauftragen »
const IMP = (haken, teile, namen = "") => `import { ${namen}useChatDiktat } from "${haken}useChatDiktat.js"; import { ChatDiktatKnopf, ChatDiktatZeile } from "${teile}ChatDiktat.jsx"; `, HIER = "../diktat/", KOMM = "../../chat/diktat/";
const LISTE = {
  "src/modules/chat/components/DispoChatFaeden.jsx": [[IMP(HIER, HIER)], [" const diktFeld = useRef(null); const dikt = useChatDiktat({ setText: setTxt, feld: () => diktFeld.current, faden: faden.id });"], ["<ChatDiktatZeile d={dikt} text={txt} /><textarea ref={diktFeld} ", "<textarea "], ['<ChatDiktatKnopf d={dikt} klasse="btn-ghost sm" zu={busy} />']],
  "src/modules/chat/components/MaChatSchichten.jsx": [[IMP(HIER, HIER, "namenDesFadens, ")], [" const diktFeld = useRef(null); const dikt = useChatDiktat({ setText: setTxt, feld: () => diktFeld.current, faden: aktiv.konvId, mitarbeiter: true, namen: () => namenDesFadens(aktiv, name) });"], ["<ChatDiktatZeile d={dikt} text={txt} />"], ["<textarea ref={diktFeld} ", "<textarea "], ['<ChatDiktatKnopf d={dikt} klasse="btn-ghost sm" zu={busy} />']],
  "src/modules/maTeamB1/TeamFil.jsx": [[IMP("../chat/diktat/", "../chat/diktat/", "namenDesFadens, ")], [" const feldRef = useRef(null); const dikt = useChatDiktat({ setText: setTxt, feld: () => feldRef.current, faden: aktiv.konvId, mitarbeiter: true, namen: () => namenDesFadens(aktiv, name) });"], ["<ChatDiktatZeile d={dikt} text={txt} />"], ["<input ref={feldRef} value", "<input value"], ["{!nimmtAuf && <ChatDiktatKnopf d={dikt} zu={busy} />}"]],
  "src/modules/dispoteam/komm/KommTeam.jsx": [...WILY_AUS_CHAT, [IMP(KOMM, KOMM)], [" const dikt = useChatDiktat({ setText, feld: () => taRef.current, faden: zeile.id, nach: grow });"], ["<ChatDiktatZeile d={dikt} text={text} />"], ['<ChatDiktatKnopf d={dikt} klasse="ib" zu={busy} />']],
};
/** Dieselben Paare als [neu, vorher], für Listen, die sie so lesen. */
export const diktatPaare = (pfad) => (LISTE[pfad] || []).map(([neu, alt = ""]) => [neu, alt]);
export function vorDiktat(pfad, text) {
  return (LISTE[pfad] || []).reduce((t, [neu, alt = ""]) => { if (t.split(neu).length !== 2) throw new Error(`NON PROUVÉ : ${pfad} : ajout de la dictée trouvé ${t.split(neu).length - 1} fois : ${neu.slice(0, 80)}`); return t.replace(neu, () => alt); }, text);
}
