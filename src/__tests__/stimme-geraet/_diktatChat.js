// FONCTIONS-2, 25.12.2026 (ordre du Chef : dicter aussi dans le Chat ; clé chat:diktat_geraet_1225, AUS : rien sur l'écran).
// LISTE FERMÉE de ce que ce lot ajoute à des lignes existantes des fichiers que d'autres bancs figent. `vorDiktat` rend le fichier d'avant ; un ajout absent ou double lève. Tout autre écart reste rouge.
const IMP = (haken, teile, namen = "") => `import { ${namen}useChatDiktat } from "${haken}useChatDiktat.js"; import { ChatDiktatKnopf, ChatDiktatZeile } from "${teile}ChatDiktat.jsx"; `, HIER = "../diktat/", KOMM = "../../chat/diktat/";
const LISTE = {
  "src/modules/chat/components/DispoChatFaeden.jsx": [[IMP(HIER, HIER)], [" const diktFeld = useRef(null); const dikt = useChatDiktat({ setText: setTxt, feld: () => diktFeld.current, faden: faden.id });"], ["<ChatDiktatZeile d={dikt} text={txt} /><textarea ref={diktFeld} ", "<textarea "], ['<ChatDiktatKnopf d={dikt} klasse="btn-ghost sm" zu={busy} />'],
    /* 84569de6d41, 26.12 : ohne lesbare Zeit keine Zeit, nie « Invalid Date » */ [' import { zeitOderLeer } from "../../../lib/zeitOderLeer.js";'], ['return zeitOderLeer(ts, (d) => d.toLocaleTimeString(activeLocale(), { hour: "2-digit", minute: "2-digit" }));', 'return new Date(ts).toLocaleTimeString(activeLocale(), { hour: "2-digit", minute: "2-digit" });']],
  "src/modules/chat/components/MaChatSchichten.jsx": [[IMP(HIER, HIER, "namenDesFadens, ")], [" const diktFeld = useRef(null); const dikt = useChatDiktat({ setText: setTxt, feld: () => diktFeld.current, faden: aktiv.konvId, mitarbeiter: true, namen: () => namenDesFadens(aktiv, name) });"], ["<ChatDiktatZeile d={dikt} text={txt} />"], ["<textarea ref={diktFeld} ", "<textarea "], ['<ChatDiktatKnopf d={dikt} klasse="btn-ghost sm" zu={busy} />']],
  "src/modules/maTeamB1/TeamFil.jsx": [[IMP("../chat/diktat/", "../chat/diktat/", "namenDesFadens, ")], [" const feldRef = useRef(null); const dikt = useChatDiktat({ setText: setTxt, feld: () => feldRef.current, faden: aktiv.konvId, mitarbeiter: true, namen: () => namenDesFadens(aktiv, name) });"], ["<ChatDiktatZeile d={dikt} text={txt} />"], ["<NachrichtFeld ref={feldRef} value", "<input value"], ["{!nimmtAuf && <ChatDiktatKnopf d={dikt} zu={busy} />}"]],
  "src/modules/dispoteam/komm/KommTeam.jsx": [[IMP(KOMM, KOMM)], [" const dikt = useChatDiktat({ setText, feld: () => taRef.current, faden: zeile.id, nach: grow });"], ["<ChatDiktatZeile d={dikt} text={text} />"], ['<ChatDiktatKnopf d={dikt} klasse="ib" zu={busy} />']],
};
/** 26.12 (Schalter team:wily_aus_chat_1225) : « Wily damit beauftragen » auch in diesen Chats. LISTE FERMÉE : ganze Zeilen, jede genau einmal. */
const WILY_ZEILEN = {
  "src/modules/chat/components/DispoChatFaeden.jsx": [
    "import { chatFrageStellen, kannWily } from \"../../wilyChat1225/post.js\"; import \"../../wilyChat1225/faden.css\";   // team:wily_aus_chat_1225\n",
    "  // 26.12 (ZWILLING-SMART-4, team:wily_aus_chat_1225) : « Wily damit beauftragen », wie in den anderen Chats. Baustelle : das Team liest mit, also ohne Namen anderer ; Abteilung : ein Mitarbeiter, also « du ».\n  const einer = faden.abteilungId ? ((faden.team || [])[0] || {}).name || \"\" : \"\";\n  const wily = (m) => {\n    const l = konv.list, i = l.indexOf(m), kennung = neuerSendeSchluessel(faden.id, michId), name = (x) => (x.vonId && x.vonId === michId ? michName : x.vonName || \"\");\n    chatFrageStellen({\n      text: m.text, von: name(m), am: m.ts || null, chat: faden.baustelle || \"\", mitarbeiter: einer,\n      vorher: l.slice(Math.max(0, i - 12), Math.max(0, i)).filter((x) => x.text && !x.zurueckgezogen).map((x) => ({ text: x.text, von: name(x), am: x.ts || null })),\n      ...(faden.abteilungId ? {} : { baustelle: faden.baustelle || \"\", an: { zahl: null } }),\n      warumNicht: darf ? null : \"Nur lesen. In diesen Chat schreibst du hier nicht.\",\n      senden: darf ? async (t) => {\n        const r = await chatRepository.dispoSenden(faden.id, { text: t, vonId: michId, vonName: michName || drole, baustelle: faden.baustelle, sendeSchluessel: kennung }, { drole, schreibRechte, nurLesen, empfaenger }), v = sendeGelungen(r);\n        if (!v.gesendet) return false; eigeneZeigen(faden.id, r, { text: t, vonId: michId, vonName: michName || drole, sendeSchluessel: kennung }); konv.refresh(); return true;\n      } : null,\n    });\n  };\n\n",
    "                      {!nurLesen && kannWily(m, mine) && <button type=\"button\" className=\"wch-knopf\" onClick={(e) => { e.stopPropagation(); wily(m); }} data-anker=\"team.wily-beauftragen\">{tt(\"Wily damit beauftragen\")}</button>}\n",
  ],
};
/** Ohne diese Zeilen, im Text der Datei oder in ihrem Patch (dort steht vor jeder Zeile ein +). */
const ohneWily = (pfad, text) => (WILY_ZEILEN[pfad] || []).reduce((t, neu) => {
  const imPatch = `+${neu.slice(0, -1).split("\n").join("\n+")}\n`, x = t.includes(`\n${imPatch}`) ? imPatch : neu, n = t.split(x).length - 1;
  if (n !== 1) throw new Error(`NON PROUVÉ : ${pfad} : « Wily damit beauftragen » trouvé ${n} fois : ${neu.trim().slice(0, 80)}`);
  return t.replace(x, () => "");
}, text);
/** Dieselben Paare als [neu, vorher], für Listen, die sie so lesen. */
export const diktatPaare = (pfad) => (LISTE[pfad] || []).map(([neu, alt = ""]) => [neu, alt]);
export function vorDiktat(pfad, text) {
  return (LISTE[pfad] || []).reduce((t, [neu, alt = ""]) => { if (t.split(neu).length !== 2) throw new Error(`NON PROUVÉ : ${pfad} : ajout de la dictée trouvé ${t.split(neu).length - 1} fois : ${neu.slice(0, 80)}`); return t.replace(neu, () => alt); }, ohneWily(pfad, text));
}
