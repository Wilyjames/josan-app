// MA-3 (23.12.2026) : les lignes de MaChatSchichten.jsx qui posent le fil vide avant un vocal, une Umfrage ou un Termin (chat/fadenBereit.js) ;
// et celles de TeamFil.jsx : le bouton qui mène à la réponse d'une Umfrage ou d'un Termin, et le point de trop après une date.
export const MA3_FADEN_ZEILEN = Object.freeze([
  "import { fadenBereit } from \"../fadenBereit.js\"; import { UmfrageKarte, UmfrageErstellen } from \"./ChatUmfrage.jsx\"; import { useUmfragen } from \"../useUmfragen.js\"; import { neueUmfrageId, umfrageText } from \"../umfragen.js\";",
  "    await fadenBereit(aktiv.konvId, konv.list); await um.anlegen(id, wert);",
  "    await fadenBereit(aktiv.konvId, konv.list); try { await spracheRepository.ablegen(aktiv.konvId, id, { blob: e.blob, mime: e.mime, dauerMs, welle }); }",
  "    await fadenBereit(aktiv.konvId, konv.list); await ter.anlegen(id, wert);",
  "const TeamFilNachricht = memo(function TeamFilNachricht({ m, mine, zu, rk, tt, onOpen, onKarte = null }) {   // MA-3 23.12 : onKarte ouvre « Alle Funktionen », là où l'on répond à une Umfrage ou à un Termin (hors de gleicheBulle : toujours le même geste)",
  "        <span className=\"mx-txt\">{m.sprache && m.sprache.id ? <SpracheInhalt m={m} tt={tt} /> : m.zurueckgezogen ? tt(\"Gelöscht\") : <NachrichtText text={m.text} tt={tt} />}</span>{!zu && onKarte && (m.umfrageId || m.terminId) ? <button type=\"button\" className=\"mx-btn line sm\" data-anker=\"ma-team-b1.karte-antworten\" onClick={onKarte}>{tt(m.umfrageId ? \"Abstimmen\" : \"Zusagen\")}</button> : null}",
  "          return <TeamFilNachricht key={m.id} m={m} mine={mine} zu={gesperrt || !!m.zurueckgezogen} rk={rk} tt={tt} spr={spr} onOpen={setVorschau} onKarte={onVoll} />;",
  "            {!gesperrt && <small>{tt(\"Schreib unten die erste Nachricht\") + (titel ? \" an \" + titel : \"\") + (/\\.$/.test(titel || \"\") ? \"\" : \".\")}</small>}</div>}",
]);
