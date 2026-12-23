// C4-GARDES (23.12.2026, c4/app-gardes-1223) — LISTE FERMÉE des lignes changées EXPRÈS par les lots de « app entière », dans des fichiers que des
// bancs d'autres lots comparent ligne à ligne à une version ancienne. [lignes d'aujourd'hui, lignes d'avant (production h96g, 309f79cdf0e)], entières,
// mot pour mot. `vorGewollt` rend le fichier d'avant ces lots ; une ligne absente ou trouvée deux fois lève : NON PROUVÉ. Tout autre écart reste rouge.
export const GEWOLLT = Object.freeze({
  // A5 lot 2 (9563903711d) : les conversations privées dans « Neu im Team »
  "src/modules/maHeute/components/NeuInTeamQuellen.jsx": [
    [["import { neuInTeamGemischt, teamUngelesenSumme } from \"../logic.js\"; import { useTeamRest } from \"../teamRest.js\"; import { usePrivatFaeden } from \"../../chat/privatFaeden.js\";"],
      ["import { neuInTeamGemischt, teamUngelesenSumme } from \"../logic.js\"; import { useTeamRest } from \"../teamRest.js\";"]],
    [["export default function NeuInTeamQuellen({ data, name, me, msgs = [], dispoUngelesen = 0, onTeam, nurLesen = false }) {"],
      ["export default function NeuInTeamQuellen({ data, name, me, msgs = [], dispoUngelesen = 0, onTeam }) {"]],
    [["  const abt = useMeineAbteilungsFaeden(name, michId, 0); const rest = useTeamRest(); const privat = usePrivatFaeden(baustellen, name, michId, { aus: !!nurLesen }).liste;   // nuit 1121 : 0 sous AUS", "  const liste = neuInTeamGemischt({ dispoMsgs: msgs, maId: michId || \"\", michId, name, abteilungen: abt, privat,"],
      ["  const abt = useMeineAbteilungsFaeden(name, michId, 0); const rest = useTeamRest();   // nuit 1121 : 0 sous AUS", "  const liste = neuInTeamGemischt({ dispoMsgs: msgs, maId: michId || \"\", michId, name, abteilungen: abt,"]],
    [["  return <NeuInTeam eintraege={liste} ungelesen={teamUngelesenSumme({ dispo: dispoUngelesen, schichten: unread, privat, abteilungen: abt, rest })} onTeam={onTeam} {...(keinFalschesGruenAn() && qs.some((q) => q && q.isError) ? { nichtGelesen: true } : {})} />;"],
      ["  return <NeuInTeam eintraege={liste} ungelesen={teamUngelesenSumme({ dispo: dispoUngelesen, schichten: unread, abteilungen: abt, rest })} onTeam={onTeam} {...(keinFalschesGruenAn() && qs.some((q) => q && q.isError) ? { nichtGelesen: true } : {})} />;"]],
  ],
  // A5 lot 2 (9563903711d) : les conversations privées, tous les fils comptés, « Im Team lesen » ouvre le fil
  "src/modules/ma-design/neuInTeamDaten.js": [
    [["import { neuInTeamGemischt, teamUngelesenSumme } from \"../maHeute/logic.js\"; import { useTeamRest } from \"../maHeute/teamRest.js\"; import { usePrivatFaeden } from \"../chat/privatFaeden.js\"; import { dossierAuditAn, dossierAuditGefallen } from \"../../lib/dossierAudit1219.js\";"],
      ["import { neuInTeamGemischt, teamUngelesenSumme } from \"../maHeute/logic.js\"; import { useTeamRest } from \"../maHeute/teamRest.js\"; import { dossierAuditAn, dossierAuditGefallen } from \"../../lib/dossierAudit1219.js\";"]],
    [["  const unread = useSchichtUnread((baustellen || []).map((b) => b.id), michId);   // A5 : TOUS ses fils, comme la pastille Team (H5) — avec six fils, la carte disait « alles gelesen » sous une pastille rouge", "  const abt = useMeineAbteilungsFaeden(name, michId, 0); const rest = useTeamRest(); const privat = usePrivatFaeden(baustellen, name, michId, { aus: !q || !!q.nurLesen }).liste; const fadenFehler = dossierAuditGefallen(offen.map((b) => \"chat:konv:\" + b.id + \"*\"));   // nuit 1121 : 0 sous AUS · fix:dossier_audit_1219 : un fil tombé passe par sGet (repli { messages: [] }, jamais isError), le registre des Lesefehler le sait ; AUS : aucune clé suivie"],
      ["  const unread = useSchichtUnread(offen.map((b) => b.id), michId);", "  const abt = useMeineAbteilungsFaeden(name, michId, 0); const rest = useTeamRest(); const fadenFehler = dossierAuditGefallen(offen.map((b) => \"chat:konv:\" + b.id + \"*\"));   // nuit 1121 : 0 sous AUS · fix:dossier_audit_1219 : un fil tombé passe par sGet (repli { messages: [] }, jamais isError), le registre des Lesefehler le sait ; AUS : aucune clé suivie"]],
    [["  const eintraege = neuInTeamGemischt({ dispoMsgs: q.msgs || [], maId: michId || \"\", michId, name, abteilungen: abt, privat, jetzt: new Date(),"],
      ["  const eintraege = neuInTeamGemischt({ dispoMsgs: q.msgs || [], maId: michId || \"\", michId, name, abteilungen: abt, jetzt: new Date(),"]],
    [["  return { eintraege, ungelesen: teamUngelesenSumme({ dispo: q.teamUngelesen || 0, schichten: unread, privat, abteilungen: abt, rest }),", "    ...(q.onTeamFaden ? { onFaden: (e) => { const z = (e && e.ziel) || {}; q.onTeamFaden(z.konvId ? { konvId: z.konvId, von: z.von } : { dispo: true }); } } : {}),   // A5 : « Im Team lesen » ouvre CE fil"],
      ["  return { eintraege, ungelesen: teamUngelesenSumme({ dispo: q.teamUngelesen || 0, schichten: unread, abteilungen: abt, rest }),"]],
  ],
  // A5 (9983052f36e) : dans une conversation neuve la bulle part avant l'Umfrage, le Termin ou la voix ; l'objet posé se relit tout de suite
  "src/modules/chat/components/MaChatSchichten.jsx": [
    [["import { UmfrageKarte, UmfrageErstellen } from \"./ChatUmfrage.jsx\"; import { useUmfragen } from \"../useUmfragen.js\"; import { neueUmfrageId, umfrageText } from \"../umfragen.js\"; import { mitFaden } from \"../fadenZuerst.js\";"],
      ["import { UmfrageKarte, UmfrageErstellen } from \"./ChatUmfrage.jsx\"; import { useUmfragen } from \"../useUmfragen.js\"; import { neueUmfrageId, umfrageText } from \"../umfragen.js\";"]],
    [["      <MaEinreichen tt={tt} nurLesen={nurLesen} plan={{ data, name, maId: michId || \"\" }} onWahl={oeffneEinreichen}"],
      ["      <MaEinreichen tt={tt} nurLesen={nurLesen} onWahl={oeffneEinreichen}"]],
    [["  const [objekte, setObjekte] = useState(0);   // A5 (23.12) : +1 après chaque objet posé — la carte se relit tout de suite, pas 30 s plus tard", "  const um = useUmfragen(aktiv.konvId, { aus: !aktiv.konvId || !konv.list.length, stand: konv.list.length + objekte, ichName: name, nurLesen,   // MJ-V2"],
      ["  const um = useUmfragen(aktiv.konvId, { aus: !aktiv.konvId || !konv.list.length, stand: konv.list.length, ichName: name, nurLesen,   // MJ-V2"]],
    [["  const ter = useTermine(aktiv.konvId, { aus: !aktiv.konvId || !konv.list.length, stand: konv.list.length + objekte, ichName: name, nurLesen,   // MJ-V3"],
      ["  const ter = useTermine(aktiv.konvId, { aus: !aktiv.konvId || !konv.list.length, stand: konv.list.length, ichName: name, nurLesen,   // MJ-V3"]],
    [["    // A5 (23.12) : dans une conversation neuve, la bulle d'abord — le serveur refuse l'objet d'un fil qui n'existe pas (fadenZuerst.js).", "    const r = await mitFaden(aktiv.konvId, { anlegen: () => um.anlegen(id, wert), senden: () => konv.senden({ text: umfrageText(wert.frage, wert.optionen), umfrageId: id,"],
      ["    await um.anlegen(id, wert);", "    const r = await konv.senden({ text: umfrageText(wert.frage), umfrageId: id,"]],
    [["      sendeSchluessel: \"umfrage:\" + id }, { nurLesen }) });"],
      ["      sendeSchluessel: \"umfrage:\" + id }, { nurLesen });"]],
    [["    umfrageIdRef.current = null; setUmfrageNeu(false); setUmfrageFehlerText(\"\"); setObjekte((n) => n + 1);"],
      ["    umfrageIdRef.current = null; setUmfrageNeu(false); setUmfrageFehlerText(\"\");"]],
    [["    const ablegen = async () => { try { await spracheRepository.ablegen(aktiv.konvId, id, { blob: e.blob, mime: e.mime, dauerMs, welle }); }"],
      ["    try { await spracheRepository.ablegen(aktiv.konvId, id, { blob: e.blob, mime: e.mime, dauerMs, welle }); }"]],
    [["    } };", "    const r = await mitFaden(aktiv.konvId, { anlegen: ablegen, senden: () => konv.senden({ text: spracheText(dauerMs), sprache: { id, dauerMs, welle },"],
      ["    }", "    const r = await konv.senden({ text: spracheText(dauerMs), sprache: { id, dauerMs, welle },"]],
    [["      sendeSchluessel: \"sprache:\" + id }, { nurLesen }) });"],
      ["      sendeSchluessel: \"sprache:\" + id }, { nurLesen });"]],
    [["    const r = await mitFaden(aktiv.konvId, { anlegen: () => ter.anlegen(id, wert), senden: () => konv.senden({ text: terminText(wert.titel, wert.beginn), terminId: id,"],
      ["    await ter.anlegen(id, wert);", "    const r = await konv.senden({ text: terminText(wert.titel, wert.beginn), terminId: id,"]],
    [["      sendeSchluessel: \"termin:\" + id }, { nurLesen }) });"],
      ["      sendeSchluessel: \"termin:\" + id }, { nurLesen });"]],
    [["    terminIdRef.current = null; setTerminNeu(false); setUmfrageFehlerText(\"\"); setObjekte((n) => n + 1);"],
      ["    terminIdRef.current = null; setTerminNeu(false); setUmfrageFehlerText(\"\");"]],
    // SRV1 (15930535216, déjà dans h96g) : rien demandé au serveur pour un fil sans message ; défait APRÈS les lignes d'A5 ci-dessus
    [["  const statusVon = useFadenStatus(aktiv.konvId, { aus: !aktiv.konvId || !konv.list.length, stand: konv.list.length });   // B.ma2 t-1 ; SRV1 (23.12) : un fil sans message n'existe pas encore au serveur (403) et n'a ni Status, ni Umfrage, ni Termin : rien n'est demandé"],
      ["  const statusVon = useFadenStatus(aktiv.konvId, { aus: !aktiv.konvId, stand: konv.list.length });   // B.ma2 t-1"]],
    [["  const um = useUmfragen(aktiv.konvId, { aus: !aktiv.konvId || !konv.list.length, stand: konv.list.length, ichName: name, nurLesen,   // MJ-V2"],
      ["  const um = useUmfragen(aktiv.konvId, { aus: !aktiv.konvId, stand: konv.list.length, ichName: name, nurLesen,   // MJ-V2"]],
    [["  const ter = useTermine(aktiv.konvId, { aus: !aktiv.konvId || !konv.list.length, stand: konv.list.length, ichName: name, nurLesen,   // MJ-V3"],
      ["  const ter = useTermine(aktiv.konvId, { aus: !aktiv.konvId, stand: konv.list.length, ichName: name, nurLesen,   // MJ-V3"]],
  ],
  // A4 (5c8c391b2d1) : la voiture attribuée pour une période se dit
  "src/modules/fuhrpark/components/FahrzeugAkte.jsx": [
    [["import { berlinTag, heuteIso } from \"../../../lib/dates.js\";"],
      ["import { berlinTag } from \"../../../lib/dates.js\";"]],
    [["import { fahrtenJeFahrzeug, fahrzeugNutzungssperre, fahrzeugWarnung, befristetZugeordnet } from \"../logic.js\";"],
      ["import { fahrtenJeFahrzeug, fahrzeugNutzungssperre, fahrzeugWarnung } from \"../logic.js\";"]],
    [["  const oeffne = (x) => setOffen(x); const befristet = befristetZugeordnet(fp.zuordnungen, f, heuteIso());   // A4 23.12"],
      ["  const oeffne = (x) => setOffen(x);"]],
    [["        <div className=\"fz-akte-kachel\"><span>{tt(\"Fahrer laut Fuhrpark\")}</span><b>{f.mitarbeiterId ? maName(f.mitarbeiterId) || \"—\" : befristet ? tt(\"kein fester Fahrer\") : tt(\"frei\")}</b>{befristet && <small>{tt(\"bis\")} {datumDe(befristet.bis)}: {befristet.name || maName(befristet.maId) || tt(\"eine Person\")}</small>}</div>"],
      ["        <div className=\"fz-akte-kachel\"><span>{tt(\"Fahrer laut Fuhrpark\")}</span><b>{f.mitarbeiterId ? maName(f.mitarbeiterId) || \"—\" : tt(\"frei\")}</b></div>"]],
  ],
});

/** Le fichier `pfad` (texte `txt`) sans les lignes voulues de la liste. Un fichier hors de la liste revient tel quel. */
export function vorGewollt(pfad, txt) {
  let s = "\n" + txt + "\n";
  for (const [neu, alt] of GEWOLLT[pfad] || []) {
    const n = "\n" + neu.join("\n") + "\n", x = s.split(n);
    if (x.length !== 2) throw new Error(`NON PROUVÉ : ${pfad} : ligne voulue trouvée ${x.length - 1} fois : ${neu[0].slice(0, 80)}`);
    s = x.join("\n" + alt.join("\n") + "\n");
  }
  return s.slice(1, -1);
}
