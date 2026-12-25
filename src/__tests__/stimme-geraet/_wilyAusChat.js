// 25.12.2026 · « Wily damit beauftragen » (ZWILLING-SMART-4, clé team:wily_aus_chat_1225, éteinte : rien) dans KommTeam.jsx : l'entrée du menu d'une bulle, et l'envoi d'un texte à UN chat sorti de weiterSenden dans anZiel.
//  LISTE FERMÉE, paires [aujourd'hui, avant], chacune une seule fois ; le code est prouvé par les essais de wilyChat1225.
export const WILY_AUS_CHAT = Object.freeze([
 [
  "chatFrageStellen, kannWily } from \"../../wilyChat1225/post.js\"; import { ",
  ""
 ],
 [
  "nfo = null, onWily = null",
  "nfo = null"
 ],
 [
  "onWily={onWily ? (m) => onWily(m, eintraege, kannSchreiben && !sperre) : null} ",
  ""
 ],
 [
  ", onWily = null",
  ""
 ],
 [
  " !m.event) || onWily",
  " !m.event)"
 ],
 [
  "Wily && kannWily(m, mein) && <button type=\"button\" className=\"mi\" onClick={() => { onWily(m); onReaktMenu(); }} data-anker=\"team.wily-beauftragen\"><JosanMarke />{tt(\"Wily damit beauftragen\")}</button>}{on",
  ""
 ],
 [
  "  // ein Text an EINEN Chat, auf seinem gewöhnlichen Weg ; auch « Wily damit beauftragen » schreibt sein Ergebnis so (team:wily_aus_chat_1225)\n  const anZiel = async (zid, t) => {\n    if (zid === FIX.team) { await dispoGruppeRepository.senden(meinIch, neueId(), { text: t, art: \"nachricht\", titel: \"\", verweis: null, zitat: null }); gruppeAnkuendigen(); }\n    else if (zid === FIX.alle) await kommServer.alleSenden(neueAlleId(), alleInhalt(alleKanalText(t), {}), { nurLesen });\n    else if (zid.startsWith(\"g:\")) await gruppenServer.senden(zid.slice(2), neueGruppenNachrichtId(), gruppenText(t), false, null);\n    else if (zid.startsWith(\"dm:\")) {\n      const k = personen.find((p) => p.email === zid.slice(3)); if (!k) throw new Error(\"Kontakt unbekannt\");\n      const r = await dispoNachrichtenRepository.senden({ id: neueId(), von: { email: ich.email, kontoId: ich.kontoId }, vonName: ich.name, an: [{ email: k.email, id: k.id }], text: t, art: \"nachricht\", titel: \"\", bezug: null, antworten: null, faellig: \"\", verweis: null, sichtbarAb: \"\", dringend: false, kontext: \"\" });\n      if (r && r.liste) onListe(r.liste);\n    } else throw new Error(\"In diesen Chat wird hier nicht geschrieben\");\n  };\n  const wilyBeauftragen = (m, l, darf) => {\n    const chat = cur, i = l.findIndex((x) => x.m && x.m.id === m.id), vorher = l.slice(Math.max(0, i - 12), i).filter((x) => x.m && !x.m.zurueckgezogen && x.m.text).map((x) => ({ text: weiterQuelle(x.m.roh) || x.m.text, von: x.m.name || \"\", am: x.m.ts || null }));\n    if (!chatFrageStellen({ text: weiterQuelle(m.roh) || m.text, von: m.name || (kollege && kollege.name) || \"\", am: m.ts || null, vorher, chat: (zeile && zeile.titel) || \"\", ...(chat === FIX.alle ? { mitarbeiter: \"\" } : {}), senden: darf ? async (t) => { await anZiel(chat, t); await Promise.all([gruppeLaden(), alleLaden(), gLaden()].map((x) => Promise.resolve(x).catch(() => null))); if (chat.startsWith(\"g:\")) await gOeffnen(chat.slice(2)).catch(() => null); return true; } : null }) && toast) toast(tt(\"Wily ist gerade nicht geladen. Versuch es gleich noch einmal.\"), \"warn\");\n  };\n",
  ""
 ],
 [
  "await anZiel(zid, t);",
  "if (zid === FIX.team) { await dispoGruppeRepository.senden(meinIch, neueId(), { text: t, art: \"nachricht\", titel: \"\", verweis: null, zitat: null }); gruppeAnkuendigen(); }\n        else if (zid === FIX.alle) await kommServer.alleSenden(neueAlleId(), alleInhalt(alleKanalText(t), {}), { nurLesen });\n        else if (zid.startsWith(\"g:\")) await gruppenServer.senden(zid.slice(2), neueGruppenNachrichtId(), gruppenText(t), false, null);\n        else if (zid.startsWith(\"dm:\")) {\n          const k = personen.find((p) => p.email === zid.slice(3)); if (!k) throw new Error(\"Kontakt unbekannt\");\n          const r = await dispoNachrichtenRepository.senden({ id: neueId(), von: { email: ich.email, kontoId: ich.kontoId }, vonName: ich.name, an: [{ email: k.email, id: k.id }], text: t, art: \"nachricht\", titel: \"\", bezug: null, antworten: null, faellig: \"\", verweis: null, sichtbarAb: \"\", dringend: false, kontext: \"\" });\n          if (r && r.liste) onListe(r.liste);\n        }"
 ],
 [
  "onWily={nurLesen ? null : wilyBeauftragen} ",
  ""
 ]
].map((x) => Object.freeze(x)));
