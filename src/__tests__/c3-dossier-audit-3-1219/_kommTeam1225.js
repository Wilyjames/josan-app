// ============================================================
//  25.12.2026 — KommTeam.jsx : LISTE FERMÉE [aujourd'hui, avant] des changements du 25.12., pour dossier-audit-3-1219.
//  Trois sources : la photo et le document dans un groupe (HOTFIX 237e2d23627), « Wily damit beauftragen » (9c525ff18c1, ee02b6d0dcf),
//  Team à côté de la ville (8ba5a958155). BLOECKE : des lignes entières, neuves ou remplacées, à l'octet et dans l'ordre.
// ============================================================
const zeilen = (...z) => z.map((x) => x + "\n").join("");

export const KOMM_BLOECKE_1225 = Object.freeze([
  // la photo et le document dans un groupe (HOTFIX) : l'import
  Object.freeze([zeilen(
    "import { ortVon, anhangSenden, anhangFehlerText, useTeamAnhaenge, ohneDateiname, textFuerDatei } from \"../../chat/teamAnhang1225.js\"; import TeamAnhang from \"../../chat/components/TeamAnhang.jsx\";   // 25.12 HOTFIX : photo et document dans un groupe"),
    ""]),
  // … : à quel fil appartiennent les pièces, et leur carte
  Object.freeze([zeilen(
    "  const anhOrt = ortVon({ team: cur === FIX.team, alle: cur === FIX.alle, gruppe: gId || \"\" });",
    "  const anhKarte = useTeamAnhaenge(anhOrt, bearbZahl);"),
    ""]),
  // … : l'envoi avec pièce et son refus en clair
  Object.freeze([zeilen(
    "  const dateiZeichen = (f) => [f.name, f.size, f.lastModified];",
    "  const anhangMit = (ort, id, inhalt, f, alsText) => anhangSenden(ort, id, inhalt, f, alsText).catch((e) => { const w = anhangFehlerText(e); if (w) throw new Error(w); throw e; });"),
    ""]),
  // … : « Ganzes Team »
  Object.freeze([zeilen(
    "        if (datei) { const mitText = { ...eingabe, text: eingabe.text || (art === \"empfehlung\" ? \"\" : textFuerDatei(datei)) }, id = stabileId(gruppeId.current, [eingabe, dateiZeichen(datei)], neueId); await anhangMit(\"dispo\", id, gruppeInhalt(mitText), datei, () => dispoGruppeRepository.senden(meinIch, id, mitText)); }",
    "        else await dispoGruppeRepository.senden(meinIch, stabileId(gruppeId.current, eingabe, neueId), eingabe);"),
    zeilen(
    "        await dispoGruppeRepository.senden(meinIch, stabileId(gruppeId.current, eingabe, neueId), eingabe);")]),
  // … : « Alle Mitarbeiter »
  Object.freeze([zeilen(
    "      if (datei) return mit(async () => { await anhangMit(\"alle\", aId, { ...alleInhalt(t, wie), ...(zitat && zitat.id ? { zitat: zitat.id } : {}) }, datei, () => alleSendenSchritt({ server, zustand: alleZ, text: t, id: aId })); if (geb) setGebEntw(null); else alleId.current.id = null; await alleLaden(); }, \"Die Nachricht konnte nicht gesendet werden.\");"),
    ""]),
  // … : un groupe
  Object.freeze([zeilen(
    "      if (datei) return mit(async () => {",
    "        const g0 = gOffen && gOffen.id === gId ? gOffen : null, id = stabileId(gSendeId.current, [gId, t, !!best, zitat && zitat.id, !!dringend, dateiZeichen(datei)], neueGruppenNachrichtId);",
    "        const b = !!best && darfBestaetigungVerlangen(g0), z = zitat && zitat.id ? zitat.id : null, d = gruppeDringendOk(g0) && !!dringend;",
    "        await anhangMit(\"gruppe:\" + gId, id, { text: t, ...(z ? { zitat: z } : {}), ...(b ? { bestaetigung: true } : {}), ...(d ? { dringend: true } : {}) }, datei, () => gruppenServer.senden(gId, id, t, b, z, d));",
    "        gSendeId.current.id = null; await gOeffnen(gId); await gLaden();",
    "      }, \"Nicht gesendet\");"),
    ""]),
  // « Wily damit beauftragen » (clé team:wily_aus_chat_1225) : l'envoi vers UN chat sort de « Weiterleiten », la demande part à Wily
  Object.freeze([zeilen(
    "  // ein Text an EINEN Chat, auf seinem gewöhnlichen Weg ; auch « Wily damit beauftragen » schreibt sein Ergebnis so (team:wily_aus_chat_1225)",
    "  const anZiel = async (zid, t) => {",
    "    if (zid === FIX.team) { await dispoGruppeRepository.senden(meinIch, neueId(), { text: t, art: \"nachricht\", titel: \"\", verweis: null, zitat: null }); gruppeAnkuendigen(); }",
    "    else if (zid === FIX.alle) await kommServer.alleSenden(neueAlleId(), alleInhalt(alleKanalText(t), {}), { nurLesen });",
    "    else if (zid.startsWith(\"g:\")) await gruppenServer.senden(zid.slice(2), neueGruppenNachrichtId(), gruppenText(t), false, null);",
    "    else if (zid.startsWith(\"dm:\")) {",
    "      const k = personen.find((p) => p.email === zid.slice(3)); if (!k) throw new Error(\"Kontakt unbekannt\");",
    "      const r = await dispoNachrichtenRepository.senden({ id: neueId(), von: { email: ich.email, kontoId: ich.kontoId }, vonName: ich.name, an: [{ email: k.email, id: k.id }], text: t, art: \"nachricht\", titel: \"\", bezug: null, antworten: null, faellig: \"\", verweis: null, sichtbarAb: \"\", dringend: false, kontext: \"\" });",
    "      if (r && r.liste) onListe(r.liste);",
    "    } else throw new Error(\"In diesen Chat wird hier nicht geschrieben\");",
    "  };",
    "  const wilyBeauftragen = (m, l, darf) => {",
    "    const chat = cur, i = l.findIndex((x) => x.m && x.m.id === m.id), vorher = l.slice(Math.max(0, i - 12), i).filter((x) => x.m && !x.m.zurueckgezogen && x.m.text).map((x) => ({ text: weiterQuelle(x.m.roh) || x.m.text, von: x.m.name || \"\", am: x.m.ts || null }));",
    "    if (!chatFrageStellen({ text: weiterQuelle(m.roh) || m.text, von: m.name || (kollege && kollege.name) || \"\", am: m.ts || null, vorher, chat: (zeile && zeile.titel) || \"\", ...(chat === FIX.alle ? { an: andereImZaehler(alleZ.zaehler) } : chat === FIX.team ? { an: andere(gruppe0.mitglieder) } : chat.startsWith(\"g:\") ? { an: andere(gOffen && gOffen.id === chat.slice(2) ? gOffen.mitglieder : null) } : {}), ...(chat === FIX.alle || (chat.startsWith(\"g:\") && !nurBuero(gOffen && gOffen.id === chat.slice(2) ? gOffen.mitglieder : null, gruppe0.mitglieder)) ? { mitarbeiter: \"\" } : {}), senden: darf ? async (t) => { await anZiel(chat, t); await Promise.all([gruppeLaden(), alleLaden(), gLaden()].map((x) => Promise.resolve(x).catch(() => null))); if (chat.startsWith(\"g:\")) await gOeffnen(chat.slice(2)).catch(() => null); return true; } : null }) && toast) toast(tt(\"Wily ist gerade nicht geladen. Versuch es gleich noch einmal.\"), \"warn\");",
    "  };"),
    ""]),
  // 26.12 (echtzeit:tabellen_1226, AUS : rien) : ce qui change ailleurs dans Team est relu tout de suite
  Object.freeze([zeilen(
    "  /* 26.12.2026 (echtzeit:tabellen_1226) : was ein anderes Gerät schreibt, steht hier sofort ; nur der Teil, der sich geändert hat */ useTabellenRuf(/^(team_|dispo_|ma_chat_|alle_kanal_|smart_relais$)/, (n) => {",
    "    const hat = (m) => [...n].some((x) => m.test(x)) || !n.size, faeden = new Set([...(hat(/^team_alle_/) ? [FADEN.alle] : []), ...(hat(/^team_gruppen/) ? [FADEN.gruppen, ...(gId ? [FADEN.gruppe(gId)] : [])] : [])]); if (faeden.size) nachlesen(faeden);",
    "    if (hat(/^team_reaktionen$/)) alleReaktLaden(); if (hat(/^dispo_chat_angeheftet$/)) anheftLaden(); if (hat(/^ma_chat_umfrage/)) uLaden(); if (hat(/^ma_chat_termin/)) { termLaden(); setDmTN((x) => x + 1); }",
    "    if (hat(/^(alle_kanal|dispo_gruppe)_profil$|^team_anzeigename$/)) setProfilTakt((x) => x + 1); if (hat(/^team_anforderung|^smart_relais$/)) anforderungenRepository.lesen().then((d) => { if (d) setAnfLesung(d); }, () => {}); if (hat(/^team_eingaenge$/)) Promise.resolve(teamServer.eingaengeLesen()).then((r) => { if (Array.isArray(r)) setEingaenge(r); }, () => {});",
    "  });"),
    ""]),
  // « Weiterleiten » passe par ce même envoi : hier il l'écrivait sur place
  Object.freeze([zeilen(
    "        await anZiel(zid, t);"),
    zeilen(
    "        if (zid === FIX.team) { await dispoGruppeRepository.senden(meinIch, neueId(), { text: t, art: \"nachricht\", titel: \"\", verweis: null, zitat: null }); gruppeAnkuendigen(); }",
    "        else if (zid === FIX.alle) await kommServer.alleSenden(neueAlleId(), alleInhalt(alleKanalText(t), {}), { nurLesen });",
    "        else if (zid.startsWith(\"g:\")) await gruppenServer.senden(zid.slice(2), neueGruppenNachrichtId(), gruppenText(t), false, null);",
    "        else if (zid.startsWith(\"dm:\")) {",
    "          const k = personen.find((p) => p.email === zid.slice(3)); if (!k) throw new Error(\"Kontakt unbekannt\");",
    "          const r = await dispoNachrichtenRepository.senden({ id: neueId(), von: { email: ich.email, kontoId: ich.kontoId }, vonName: ich.name, an: [{ email: k.email, id: k.id }], text: t, art: \"nachricht\", titel: \"\", bezug: null, antworten: null, faellig: \"\", verweis: null, sichtbarAb: \"\", dringend: false, kontext: \"\" });",
    "          if (r && r.liste) onListe(r.liste);",
    "        }")]),
]);

export const KOMM_1225 = Object.freeze([
  Object.freeze([" import { useTabellenRuf } from \"../../../lib/useTabellenRunde.js\";", ""]),   // echtzeit:tabellen_1226
  // la photo et le document dans un groupe
  Object.freeze(["gruppeInhalt, gruppeInfo", "gruppeInfo"]),
  Object.freeze(["{m.anhang && !m.zurueckgezogen && <TeamAnhang ort={m.anhang.ort} id={m.id} a={m.anhang} toast={toast} />}", ""]),
  Object.freeze(["const mA = e.m._d || e.m, anh = anhOrt && mA.id ? anhKarte[mA.id] : null, m0 = anh ? { ...mA, anhang: { ...anh, ort: anhOrt }, text: ohneDateiname(mA.text, anh) } : mA, lt", "const m0 = e.m._d || e.m, lt"]),
  Object.freeze(["alleKanalText(text || (datei ? textFuerDatei(datei) : \"\"))", "alleKanalText(text)"]),
  Object.freeze(["zitat && zitat.id, ...(datei ? [dateiZeichen(datei)] : [])], neueAlleId)", "zitat && zitat.id], neueAlleId)"]),
  Object.freeze(["gruppenText(text || (datei ? textFuerDatei(datei) : \"\"))", "gruppenText(text)"]),
  // « Wily damit beauftragen » (team:wily_aus_chat_1225, éteinte : rien)
  Object.freeze([" import { chatFrageStellen, kannWily, nurBuero } from \"../../wilyChat1225/post.js\"; import { andere, andereImZaehler } from \"../../wilyChat1225/empfaenger.js\";", ""]),
  Object.freeze(["onInfo = null, onWily = null }) {", "onInfo = null }) {"]),
  Object.freeze(["fotoVon = null, onWily = null }) {", "fotoVon = null }) {"]),
  Object.freeze([" onWily={onWily ? (m) => onWily(m, eintraege, kannSchreiben && !sperre) : null}", ""]),
  Object.freeze(["(onAnheften && !m.event) || onWily) &&", "(onAnheften && !m.event)) &&"]),
  Object.freeze(["{onWily && kannWily(m, mein) && <button type=\"button\" className=\"mi\" onClick={() => { onWily(m); onReaktMenu(); }} data-anker=\"team.wily-beauftragen\"><JosanMarke />{tt(\"Wily damit beauftragen\")}</button>}", ""]),
  Object.freeze([" onWily={nurLesen ? null : wilyBeauftragen}", ""]),
  // 26.12 (ZWILLING-SMART-4, chat:sprache_als_text_1226) : le texte d'une Sprachnachricht va à Wily par ce contexte ; la bulle elle-même ne change pas
  Object.freeze([", TonZuWily } from \"./KommAudio.jsx\"", " } from \"./KommAudio.jsx\""]),
  Object.freeze(["<TonZuWily.Provider value={onWily && !mein ? (text) => onWily({ ...m, roh: {}, text }) : null}>", ""]),
  Object.freeze(["<KommAudioBlase audio={m.roh.audio} />}</TonZuWily.Provider>", "<KommAudioBlase audio={m.roh.audio} />}"]),
  // Team à côté de la ville (JUMEAU-2, zwilling:team_1225) ; sans faden, comme avant
  Object.freeze([", faden: fadenVonAussen = \"\" }) {", " }) {"]),
  Object.freeze(["fadenVonAussen (JUMEAU-2, 25.12, zwilling:team_1225) : Team steht neben der Stadt und zeigt gleich diesen Faden ; ", ""]),
  Object.freeze(["useState(fadenVonAussen || ausstehend0 ? \"thread\"", "useState(ausstehend0 ? \"thread\""]),
  Object.freeze([" const fadenDa = useRef(fadenVonAussen); useEffect(() => { if (!fadenVonAussen || fadenDa.current === fadenVonAussen) return; fadenDa.current = fadenVonAussen; oeffnen(fadenVonAussen); });  ", ""]),
  Object.freeze(["if (fadenVonAussen || !mobil ||", "if (!mobil ||"]),
  Object.freeze(["[mobil, ansicht, fadenVonAussen]", "[mobil, ansicht]"]),
  Object.freeze(["neben der Stadt gehört « Zurück » der Spalte (TeamEmpfang.jsx) · ", ""]),
]);

/** Le texte sans les blocs ; un bloc absent, changé ou double est nommé. */
export function ohneBloecke(text, bloecke = KOMM_BLOECKE_1225) {
  return bloecke.reduce((t, [neu, alt]) => {
    const n = t.split(neu).length - 1;
    if (n !== 1) throw new Error(`KommTeam : bloc trouvé ${n} fois (attendu 1) : ${neu.trim().slice(0, 60)}`);
    return t.replace(neu, () => alt);
  }, text);
}
