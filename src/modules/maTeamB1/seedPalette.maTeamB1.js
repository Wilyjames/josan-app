// ============================================================
//  08.11.2026 · LAUF 4 · B1 — SEED de l'écran Team MA (données seules, ordre de B : « ton fragment
//  seedPalette.<écran>.js dans ton module »). Les valeurs de team.html#ma (77c2eecb84 → 177b3409cb^),
//  dans la FORME DES HOOKS DE PROD qui nourrissent l'écran :
//   baustellen = maBaustellen ; unread = useSchichtUnread ; letzte = dernier message de chatRepository.nachrichten ;
//   alle = team_alle_lesen ; gruppen = team_gruppen meine().gruppen ; abtFaeden = meineAbteilungsFaeden ;
//   dispo = { maId, msgs } (state:msgs) ; held = useTeamMaHeld().held ; antraege = state:antraege.
//  Personnes et lieux anonymisés (MA-n, BS-0nn). Aucun appel, aucune écriture : celui qui monte la
//  démo (point d'appel commun de A) lit ces objets. demoData.js n'est pas touché.
// ============================================================
export const SEED_MA_TEAM_B1 = /* @__PURE__ */ Object.freeze({
  quelle: "maquettes/team.html#ma (177b3409cb^)",
  jetzt: "2026-11-09T09:00:00",
  ich: { id: "m13", name: "MA-13" },
  baustellen: [
    { id: "bs014", baustelle: "BS-014 Nordring", archiviert: false },
    { id: "bs021", baustelle: "BS-021 Hafenblock", archiviert: false },
    { id: "bs003", baustelle: "BS-003 Westkreuz", archiviert: true },
    { id: "bs007", baustelle: "BS-007 Lindenhof", archiviert: true },
  ],
  unread: { bs014: 3 },   // B1-r4 : un seul monde de données — le fil Schicht-Chat BS-014 KW 46 a 3 non-lus (A 6ak0, tranché par B)
  letzte: {
    bs014: { von: "MA-17", text: "Signalhorn für Posten 2 fehlt noch.", ts: "2026-11-09T06:58:00" },
    bs021: { von: "MA-7", text: "Ab Mo., 16.11. seid ihr hier eingeplant. Baustelleneinrichtung ab 7 Uhr.", ts: "2026-11-08T09:00:00" },
  },
  // team.png : une non lue (rouge 1) et, en dernier, MON message avec la coche (B1-r4, ordre de le propriétaire : seed comme l'image)
  alle: { nachrichten: [
    { id: "alle-0", text: "Ab 7 Uhr Sperrpause Gleis 3, bitte Kolonnen informieren.", am: "2026-11-09T06:10:00", gelesen: false, mein: false },
    { id: "alle-1", text: "Verstanden, gebe ich an meine Kolonne weiter.", am: "2026-11-09T06:24:00", gelesen: true, mein: true, leser: 11 }],
    zaehler: { dispo: 3, baustelle: 9 } },   // team.png : coche BLEUE, lu par tous (11 ≥ 3 + 9 − 1)
  gruppen: [
    { id: "g-unt", name: "Unterweisung Gleisbereich", typ: "unterweisung", verwalter: false, mitglieder: 14,
      letzte: { von: "Disposition", text: "Unterweisung: Arbeiten im Gleisbereich", am: "2026-11-08T16:00:00" }, offen: 2 },
  ],
  abtFaeden: [
    { konvId: "abt:ln:ma-13", abteilungId: "ln", abteilung: { id: "ln", label: "LN-Management" }, anzahl: 3, ungelesen: 1, letzteTs: "2026-11-08T14:00:00",
      letzterText: "Leistungsnachweis abgelehnt: BS-014 Nordring · Fr., 06.11. · Grund: Unterschrift fehlt", letzterVon: "LN-Management", vomBuero: true, archiviert: false },
    { konvId: "abt:kraftstoff:ma-13", abteilungId: "kraftstoff", abteilung: { id: "kraftstoff", label: "Kraftstoff" }, anzahl: 4, ungelesen: 2, letzteTs: "2026-11-09T08:01:00",
      letzterText: "Tankbeleg fehlt noch: KA-121 · Werkstatt", letzterVon: "Kraftstoff", vomBuero: true, archiviert: false },
    { konvId: "abt:qm:ma-13", abteilungId: "qm", abteilung: { id: "qm", label: "Qualitätsstelle" }, anzahl: 1, ungelesen: 1, letzteTs: "2026-11-09T07:12:00",
      letzterText: "Deine Erklärung ist gefragt: Abweichung auf BS-014", letzterVon: "Qualitätsstelle", vomBuero: true, archiviert: false },
    { konvId: "abt:einsatzleitung:ma-13", abteilungId: "einsatzleitung", abteilung: { id: "einsatzleitung", label: "Einsatzleitung" }, anzahl: 2, ungelesen: 1, letzteTs: "2026-11-09T07:05:00",
      letzterText: "Stellungnahme erbeten: Fr., 06.11. · BS-014 Nordring · Verspätung", letzterVon: "Einsatzleitung", vomBuero: true, archiviert: false },
    { konvId: "abt:material:ma-13", abteilungId: "material", abteilung: { id: "material", label: "Materialwirtschaft" }, anzahl: 2, ungelesen: 2, letzteTs: "2026-11-09T07:20:00",
      letzterText: "Material-Rückgabe: 4 Absperrgitter von BS-007 bitte bis Fr., 13.11. zurückgeben", letzterVon: "Materialwirtschaft", vomBuero: true, archiviert: false },
    { konvId: "abt:verwaltung:ma-13", abteilungId: "verwaltung", abteilung: { id: "verwaltung", label: "Verwaltung" }, anzahl: 1, ungelesen: 0, letzteTs: "2026-11-02T10:00:00",
      letzterText: "✅ Dein Urlaub 19.11.–20.11.2026 ist genehmigt. 2 Tage vom Urlaubskonto abgebucht, Rest 11 Tage.", letzterVon: "Verwaltung", vomBuero: true, archiviert: false },
  ],
  // t-mateam · V-03 (Vidéo, 11.11) : les MESSAGES de chaque fil annoncé (clé = id de la ligne : Baustelle, ou konvId
  // d'Abteilung), autant que la pastille et « anzahl », le dernier = celui de la ligne. Le dépôt de démo du chat
  // les lit dans le monde palette (chat/repository.js, M1.t-chat). Banc : __tests__/v03-seed-faeden.test.js.
  faeden: {
    bs014: [
      { von: "MA-13", text: "Bin um 6:45 am Gleis 3.", ts: "2026-11-09T06:30:00" },
      { von: "MA-17", text: "Sperrpause ist bestätigt, wir fangen pünktlich an.", ts: "2026-11-09T06:41:00" },
      { von: "MA-20", text: "Absperrung steht.", ts: "2026-11-09T06:50:00" },
      { von: "MA-17", text: "Signalhorn für Posten 2 fehlt noch.", ts: "2026-11-09T06:58:00" },
    ],
    bs021: [{ von: "MA-7", text: "Ab Mo., 16.11. seid ihr hier eingeplant. Baustelleneinrichtung ab 7 Uhr.", ts: "2026-11-08T09:00:00" }],
    "abt:ln:ma-13": [
      { von: "MA-13", text: "Leistungsnachweis BS-014 Nordring · Fr., 06.11. hochgeladen.", ts: "2026-11-06T17:00:00" },
      { von: "LN-Management", text: "Danke, wird geprüft.", ts: "2026-11-07T09:00:00" },
      { von: "LN-Management", text: "Leistungsnachweis abgelehnt: BS-014 Nordring · Fr., 06.11. · Grund: Unterschrift fehlt", ts: "2026-11-08T14:00:00" },
    ],
    "abt:kraftstoff:ma-13": [
      { von: "MA-13", text: "Tankbeleg KA-118 hochgeladen.", ts: "2026-11-08T18:00:00" },
      { von: "Kraftstoff", text: "Erhalten, danke.", ts: "2026-11-08T18:30:00" },
      { von: "Kraftstoff", text: "Bitte auch den Beleg für KA-121 nachreichen.", ts: "2026-11-09T07:55:00" },
      { von: "Kraftstoff", text: "Tankbeleg fehlt noch: KA-121 · Werkstatt", ts: "2026-11-09T08:01:00" },
    ],
    "abt:qm:ma-13": [{ von: "Qualitätsstelle", text: "Deine Erklärung ist gefragt: Abweichung auf BS-014", ts: "2026-11-09T07:12:00" }],
    "abt:einsatzleitung:ma-13": [
      { von: "Einsatzleitung", text: "Danke für die Meldung zur Verspätung.", ts: "2026-11-06T18:00:00" },
      { von: "Einsatzleitung", text: "Stellungnahme erbeten: Fr., 06.11. · BS-014 Nordring · Verspätung", ts: "2026-11-09T07:05:00" },
    ],
    "abt:material:ma-13": [
      { von: "Materialwirtschaft", text: "Bitte die Rückgabe einplanen.", ts: "2026-11-09T07:15:00" },
      { von: "Materialwirtschaft", text: "Material-Rückgabe: 4 Absperrgitter von BS-007 bitte bis Fr., 13.11. zurückgeben", ts: "2026-11-09T07:20:00" },
    ],
    "abt:verwaltung:ma-13": [{ von: "Verwaltung", text: "✅ Dein Urlaub 19.11.–20.11.2026 ist genehmigt. 2 Tage vom Urlaubskonto abgebucht, Rest 11 Tage.", ts: "2026-11-02T10:00:00" }],
  },
  dispo: { maId: "m13", msgs: [
    ...["06:40", "06:45", "06:50", "06:55", "07:00"].map((h, i) => ({ id: "d0" + i, maId: "m13", from: "dispo", topic: "allgemein", text: "Hinweis " + (i + 1), ts: "2026-11-09T" + h + ":00", rm: false })),
    { id: "d1", maId: "m13", from: "dispo", topic: "allgemein", text: "Verfügbarkeit für KW 47 melden", ts: "2026-11-09T07:10:00", rm: false },
  ] },
  // B1-r2 : Sakra-Kanal (kanalSichtFuerLeser) et Schwarzes Brett (useAnschlaege), formes des hooks de prod
  sakra: { nachrichten: [{ vonName: "MA-20", text: "BS-033 ist hochgeladen.", ts: "2026-11-09T08:20:00" }], bilanz: { ungelesen: 2 } },
  brett: { liste: [{ id: "an-1", titel: "Neue Sicherheitsunterweisung", von: "MA-1", ts: "2026-11-09T07:30:00" }], ungelesen: 1 },
  held: { konvId: "bs014", zeit: "07:00–16:00", titel: "BS-014 Nordring", ort: "Sakra · Gleis 3", offen: 13, ueberfaellig: 4, da: false, busy: false },
  zahlen: { fuerDich: 14, mitteilungen: 20 },
  // B1-r6 (M27) : quelques cloches du MA (forme de useNotifications) pour le segment « Mitteilungen » ; le compteur 20 reste celui de team.png
  mitteilungen: [
    { id: "n1", titel: "Neue Sicherheitsunterweisung", text: "Arbeiten im Gleisbereich · bis Di., 10.11.", erstellt_am: "2026-11-09T05:45:00Z", gelesen_am: null },
    { id: "n2", titel: "Leistungsnachweis abgelehnt", text: "BS-014 Nordring · Fr., 06.11. · Unterschrift fehlt", erstellt_am: "2026-11-08T16:10:00Z", gelesen_am: null },
    { id: "n3", titel: "Urlaub genehmigt", text: "19.11.–20.11.2026 · 2 Tage abgebucht", erstellt_am: "2026-11-02T09:00:00Z", gelesen_am: "2026-11-02T09:05:00Z" },
  ],
  antraege: [
    { id: "a-urlaub-1", typ: "urlaub", name: "MA-13", von: "2026-11-19", bis: "2026-11-20", status: "genehmigt", erstellt: "2026-11-02T09:00:00Z" },
  ],
});

// ============================================================
//  B1-r4 · FRAGMENT DU MONDE PALETTE (magasin Team, demande de A 6ak0 via B) — assemblé par seedPalette.js, DEV seulement.
//  Le fil Schicht-Chat BS-014 KW 46 porte 3 messages non lus pour MA-13, comme heute-*.png (« Schicht-Chat · 3 ») :
//  ce sont des DONNÉES (chat:konv:<id>, gelesenVon sans ma-13), Heute et Team comptent eux-mêmes (useSchichtUnread).
//  L'id du fil vient de maBaustellen, la même source que l'écran ; après le fragment Heute (90) qui pose la semaine.
//  Un fil déjà posé par une autre fenêtre est gardé tel quel.
// ============================================================
import { maBaustellen } from "../chat/logic.js";
import { chatPalette } from "../maDesign2/seedPalette.chat.js";

export const reihenfolge = 95;
const KONV_KEY = (id) => "chat:konv:" + id;   // = CHAT_KONV_KEY (chat/repository.js), recopié : pas de dépôt dans un seed
// FIX-TEAM (A, 08.11 : « l'image prime ») : LE fil de dk-heute.png (« MA-14 · BS-014 · gestern »), celui de 2b
//  (seedPalette.chat.js, dates relatives à l'horloge du monde) — mêmes ids, donc un seul fil de 3 messages quel que soit
//  l'ordre des fragments, aucun daté du futur, et un auteur nommé (vonName) : plus jamais « Team · 06:58 ».
const SCHICHT_CHAT_BS014 = (jetzt = new Date()) => chatPalette(jetzt).schichtChat.messages.map((m) => ({ ...m, von: m.vonName }));

/** Le fil Baustelle de MA-13 pour BS-014 en KW 46 (id de maBaustellen), ou null. Pur. */
export function schichtChatBs014(welt) {
  const l = maBaustellen(welt, "MA-13", new Date(2026, 10, 9));
  const kw46 = (b) => String(b.vonISO || "") >= "2026-11-09" && String(b.vonISO || "") <= "2026-11-15";
  const f = (l || []).find((b) => /^BS-014\b/.test(String(b.baustelle || "")) && kw46(b));
  return f ? f.id : null;
}

/** B1-r5 · une Unterweisung de Team OUVERTE pour MA-13 (heute-*.png : « Arbeiten im Gleisbereich · im Team », due Di., 10.11.).
 *  Magasin Team `state:team-unterweisungen` ; Heute le LIT en lecture seule (il n'y écrit jamais). Un magasin déjà posé est gardé. */
export const TEAM_UNTERWEISUNGEN_KEY = "team-unterweisungen";   // clé du monde → magasin state:team-unterweisungen (paletteVersen)
export const UNTERWEISUNG_MA13 = /* @__PURE__ */ Object.freeze({ id: "unt-gleisbereich-ma13", maId: "ma-13", ma: "MA-13", titel: "Arbeiten im Gleisbereich",
  ort: "im Team", frist: "2026-11-10", status: "offen", bestaetigt_am: null });

export default function team(welt) {
  // `gruppen` = la forme d'une ligne de team_gruppen_meine (complément d'A via B) : typ « unterweisung », offen > 0, frist, thema.
  if (!welt.demoStates[TEAM_UNTERWEISUNGEN_KEY]) welt.demoStates[TEAM_UNTERWEISUNGEN_KEY] = { items: [{ ...UNTERWEISUNG_MA13 }],
    gruppen: [{ id: "g-unt-gleisbereich", name: "Unterweisung Gleisbereich", typ: "unterweisung", thema: "Arbeiten im Gleisbereich", frist: "2026-11-10", offen: 1, verwalter: false, mitglieder: 14,
      letzte: { von: "Disposition", text: "Unterweisung: Arbeiten im Gleisbereich", am: "2026-11-08T16:00:00" } }] };
  const id = schichtChatBs014(welt);
  if (!id || welt.demoStates[KONV_KEY(id)]) return;
  welt.demoStates[KONV_KEY(id)] = { messages: SCHICHT_CHAT_BS014().map((m) => ({ ...m, konvId: id, typ: "nachricht", gelesenVon: [] })) };
}
