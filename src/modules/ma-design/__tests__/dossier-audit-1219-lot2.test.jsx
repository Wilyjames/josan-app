// ============================================================
//  fix:dossier_audit_1219 · LOT 2 (DOSSIER, 19.12.2026, relance COORD2 10:40Z) — la même cause : sGet rend le REPLI
//  quand la lecture tombe, jamais une erreur. Le registre des Lesefehler (lib/leseFehler.js) le sait ; les écrans le lisent
//  sous la clé (AUS : aucune clé suivie, l'app d'hier).
//   ① chat/hooks.js · useKonversation : `gefallen` (fil chat:konv:<id>* tombé) → TeamFil (MA) et MaChatSchichten
//      disent « Nachrichten nicht gelesen. » au lieu de « Noch keine Nachrichten … » ;
//   ② maTeamB1/DispoFaden : state:msgs tombé → « Nachrichten nicht gelesen. » au lieu de « Noch keine Nachrichten mit der Disposition. » ;
//   ③ antraege/SonstigeAntraegeBereich : state:sonstige_antraege tombé → « (— offen) », « Anträge nicht gelesen. »,
//      « (—) », « Check-ins nicht gelesen. » au lieu de « 0 offen », « Keine offenen … », « (0) », « Noch keine Check-ins. » ;
//   ④ forme : même nombre de lignes qu'à b1eebe51f3, chaque ligne changée porte la clé.
//  Données inventées. Aucun fichier de paie ouvert (exécution transitive seulement, 3 modules de paie remplacés par nom).
// ============================================================
import { vorDiktat } from "../../../__tests__/stimme-geraet/_diktatChat.js";   // la dictée du Chat, 25.12., liste fermée
import { ohneUngelesenAntraege } from "../../../__tests__/_ohneUngelesen1223.js"; import { SRV1_TEAM_ZEILEN } from "./_ma1-1223-zeilen.js"; import { MA3_FADEN_ZEILEN } from "./_ma3-1223-zeilen.js";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

vi.mock("../../../lib/lohnKontoProfile.js", () => ({ kontoProfile: () => [], istLohnRecht: () => false }));
vi.mock("../../../lib/lohnEntscheide1111.js", () => ({ LOHN_ENTSCHEIDE_SCHALTER: "lohn:entscheide_1111", lohnEntscheidAn: () => false, lohnEntscheidSetzen: () => {}, lohnEntscheideQuelle: () => {} }));
vi.mock("../../lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));
const SA = { laedt: false, antraege: [], papierkorb: [], checkins: [] };
vi.mock("../../antraege/hooks.js", async (orig) => ({ ...(await orig()), useSonstigeAntraege: () => SA }));

const { schalterLeserSetzen } = await import("../../../lib/schalterKarte.js");
const { leseFehlerMelden, _leseFehlerVergessen } = await import("../../../lib/leseFehler.js");
const { useKonversation } = await import("../../chat/hooks.js");
const { chatQK } = await import("../../chat/repository.js");
const { default: DispoFaden } = await import("../../maTeamB1/DispoFaden.jsx");
const { default: SonstigeAntraegeBereich } = await import("../../antraege/components/SonstigeAntraegeBereich.jsx");

const KLAR = "fix:dossier_audit_1219";
const AUS_WERTE = [undefined, "aus", "AN", "true", ""];
const auf = (w) => schalterLeserSetzen(() => (w === undefined ? {} : { [KLAR]: w }));
afterEach(() => { _leseFehlerVergessen(); schalterLeserSetzen(null); });
const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const fall = (k) => leseFehlerMelden(k, Object.assign(new Error("banc : lecture coupée"), { status: 500 }));
const qc = () => new QueryClient({ defaultOptions: { queries: { retry: false, retryOnMount: false, staleTime: Infinity } } });

function konv(konvId) {
  const c = qc(); c.setQueryData(chatQK(konvId), []);   // la lecture « réussie » : le repli vide de sGet
  let aus = null;
  const C = () => { aus = useKonversation(konvId, "ma-13", { michName: "MA-13" }); return null; };
  r(h(QueryClientProvider, { client: c }, h(C)));
  return aus;
}

describe("① useKonversation · gefallen", () => {
  it("AUS : fil tombé → l'objet d'hier (pas de gefallen)", () => {
    for (const w of AUS_WERTE) { auf(w); _leseFehlerVergessen(); fall("chat:konv:b-banc-1"); const k = konv("b-banc-1"); expect("gefallen" in k, String(w)).toBe(false); expect(k.list).toEqual([]); }
  });
  it("AN : fil tombé (ou un de ses fragments) → gefallen ; fil lu ou fil d'un autre → rien", () => {
    auf("an");
    fall("chat:konv:b-banc-1"); expect(konv("b-banc-1").gefallen).toBe(true);
    _leseFehlerVergessen(); fall("chat:konv:b-banc-1~2"); expect(konv("b-banc-1").gefallen).toBe(true);
    _leseFehlerVergessen(); fall("chat:konv:autre"); expect("gefallen" in konv("b-banc-1")).toBe(false);
    _leseFehlerVergessen(); expect("gefallen" in konv("b-banc-1")).toBe(false);
  });
});

const dispo = () => text(r(h(DispoFaden, { me: { id: "ma-13", name: "MA-13" }, name: "MA-13", msgs: [], nurLesen: true })));
describe("② DispoFaden · state:msgs", () => {
  it("AUS : state:msgs tombé → « Noch keine Nachrichten mit der Disposition. » (hier)", () => {
    for (const w of AUS_WERTE) { auf(w); _leseFehlerVergessen(); fall("state:msgs"); expect(dispo(), String(w)).toContain("Noch keine Nachrichten mit der Disposition."); }
  });
  it("AN : tombé → « Nachrichten nicht gelesen. » ; lu → l'état d'hier", () => {
    auf("an"); fall("state:msgs");
    const t = dispo(); expect(t).toContain("Nachrichten nicht gelesen."); expect(t).not.toContain("Noch keine Nachrichten");
    _leseFehlerVergessen(); expect(dispo()).toContain("Noch keine Nachrichten mit der Disposition.");
  });
});

const antraege = () => text(r(h(QueryClientProvider, { client: qc() }, h(SonstigeAntraegeBereich, { drole: "einsatzleiter", toast: () => {}, mitarbeiter: [] }))));
describe("③ SonstigeAntraegeBereich · state:sonstige_antraege", () => {
  it("AUS : tombé → « 0 offen », « Keine offenen … », « (0) », « Noch keine Check-ins. » (hier)", () => {
    for (const w of AUS_WERTE) {
      auf(w); _leseFehlerVergessen(); fall("state:sonstige_antraege");
      const t = antraege();
      expect(t, String(w)).toContain("Noch keine Check-ins.");
      expect(t).toMatch(/\(0 offen/);
      expect(t).not.toContain("nicht gelesen");
    }
  });
  it("AN : tombé → « — offen », « Anträge nicht gelesen. », « Check-ins nicht gelesen. », jamais « Noch keine Check-ins » ni « 0 offen »", () => {
    auf("an"); fall("state:sonstige_antraege");
    const t = antraege();
    expect(t).toContain("Check-ins nicht gelesen.");
    expect(t).toContain("Anträge nicht gelesen.");
    expect(t).toMatch(/\(— offen/);
    expect(t).not.toContain("Noch keine Check-ins");
    expect(t).not.toMatch(/\(0 offen/);
    expect(t).not.toMatch(/Keine offenen/);
  });
  it("AN : lu → l'état d'hier", () => {
    auf("an");
    const t = antraege(); expect(t).toContain("Noch keine Check-ins."); expect(t).toMatch(/\(0 offen/);
  });
});

import { vorGewollt } from "../../../__tests__/c4-gardes-1223/_gewollt.js";   // C4-GARDES (23.12) : liste fermée des lignes voulues
const WURZEL = path.resolve(__dirname, "../../../..");
const BASIS = "b1eebe51f3";
const DATEIEN = ["src/modules/chat/hooks.js", "src/modules/chat/components/MaChatSchichten.jsx",
  "src/modules/maTeamB1/TeamFil.jsx", "src/modules/maTeamB1/DispoFaden.jsx", "src/modules/antraege/components/SonstigeAntraegeBereich.jsx"];
// MA-TELEFON 23.12 : « wartet auf Netz » dans la bulle (WartetAufNetz) et la clé du fil qu'elle lit (kvKey) — ces lignes seules
const MA_TELEFON = /WartetAufNetz|kvKey/;
// MA-TELEFON 23.12 (795fbb0921e) : le message tapé pendant l'envoi n'est plus effacé — ces deux lignes, mot pour mot
const MA_TELEFON_SENDEN = [
  "    if (!n || !setMsgs) return; if (sendet.current) return toast(tt(\"Die vorige Nachricht geht noch raus. Dein Text bleibt stehen, bitte gleich noch einmal senden.\"), \"warn\");",
  "      setTxt((jetzt) => brouillonNachSenden(n.text, jetzt)); setZitat((z) => (z === zitat ? null : z));   // MA-TELEFON 23.12 : ce qui a été tapé pendant l'envoi reste, il était effacé sans être parti"
];
// Changées APRÈS ce lot, sans lien avec lui (A5 et SRV1, 23.12.2026 : objet d'un fil neuf, cloches) : liste fermée, par le début exact de la ligne.
const SPAETER = [
  // 26.12 (Z4, echtzeit:tabellen_1226 ; AUS : tabRunde reste à 0) : un Status ou une Anfrage changés ailleurs relisent la liste
  "const tabRunde = useTabellenRunde(/^ma_checkin_status$/); useEffect(", "const tabRunde = useTabellenRunde(/^team_anforderung/); useEffect(", "}, [drole, tabRunde]);",
  'import { FolgenLohnTor } from "../../zwillingFolgen/FolgenTor.jsx"; import { bezug } from "../../gemeinsam/barrierefrei.js"; import { useEffect', 'import { abzugFaelligkeit,', 'details: vorschussFolge([', '].filter(Boolean).join("\\n"), { status, a, wer, drole }),',   // f7505651d5e, 32e50189a2c (25.12.) : die Folge vor dem Vorschuss, ihr Import steht jetzt in derselben Zeile
  // A1 25.12 (COORD) : un Vorschuss se refuse sans motif, le Tausch non (antraege/ohneGrund.js)
  'import { euro, clean } from "../../../lib/format.js"; import { ohneGrundOk', ': !clean(notiz) ? tt("Der Mitarbeiter wird benachrichtigt.', 'try { await sa.antragBearbeiten({ id: a.id, status, notiz: status === "abgelehnt" && ohneGrundOk(a.typ)', '<button className="btn-ghost sm" disabled={!dateiGeprueft || !(clean(notiz) || ohneGrundOk(a.typ))}', ': (!(clean(notiz) || ohneGrundOk(a.typ)) ? tt("Eine Ablehnung braucht einen Grund',
  'import DateiVorschau from "../../../components/DateiVorschau.jsx"; import { TauschGetanTor }', '{typ === "tausch" && <TauschGetanTor />}',   // 25.12 (zwilling:loest_alles_1224) : ce que « einsetzen » a fait, et son Rückgängig
  'onClick={() => wrap("genehmigt")} data-geste="antrag-genehmigen">', 'onClick={() => wrap("abgelehnt")} data-geste="antrag-ablehnen">', 'data-geste="antrag-tausch-eintragen" data-id={a.id} onClick={umsetzen}>',   // T2 lot 20, 24.12 : le bouton porte son nom de geste, rien d'autre
  "import WartetAufNetz from ", "<span className={\"kf-chip \" + st.farbe}>{tt(st.label)}</span><WartetAufNetz ",   // A5 24.12 : la carte tranchée porte « noch nicht beim Server »
  // CSS-BUERO 24.12 (huit écrans au téléphone) : le Check-in-Protokoll se ferme sur son titre et son nombre, le contenu est le même
  "import { bezug } from \"../../gemeinsam/barrierefrei.js\"; import { useEffect, useMemo, useState } from \"react\"; import { secIkone } from \"../../gemeinsam/SecIkone.jsx\"; import SecFalte",
  "<SecFalte", "</SecFalte>", "kopf={<><span className=\"sec-n\">{secIkone(\"🟢\")}</span>", "<span className=\"sec-t\">{tt(\"CHECK-IN-PROTOKOLL\")}",
  "ANTRAG_TYP, typInfo, statusInfo, zustaendigFuer, antraegeFuer, kannBea",   // MA-3 23.12 : « 9 Std. 9 Min. »
  "<span className={\"kf-chip \" + pi.farbe}>{tt(pi.label)}{c.minuten > 0 ?",   // MA-3 23.12 : « 9 Std. 9 Min. »
  // 23.12 (h97b, ui:tastatur_1223) : quatre boutons de MaChatSchichten.jsx ont un nom pour le lecteur d'écran, rien d'autre
  '<button aria-label={tt("Bearbeiten")} className="linkbtn" data-anker={"ma-chat.nachricht-bearbeiten."', '<button aria-label={tt("Löschen")} className="linkbtn" data-anker={"ma-chat.nachricht-zurueckziehen."',
  '<button aria-label={tt("Anträge & Belege")} className="linkbtn no-print" data-anker="ma-chat.antraege"', '<button aria-label={vollbild ? tt("Vollbild verlassen") : tt("Vollbild")} className="linkbtn no-print" data-anker="ma-chat.vollbild"',
  "import { UmfrageKarte, UmfrageErstellen } from \"./ChatUmfrage.jsx\"; im",
  "const statusVon = useFadenStatus(aktiv.konvId, { aus: !aktiv.konvId ||",
  "const [objekte, setObjekte] = useState(0);   // A5 (23.12) : +1 après ",
  "const um = useUmfragen(aktiv.konvId, { aus: !aktiv.konvId || !konv.lis",
  "const ter = useTermine(aktiv.konvId, { aus: !aktiv.konvId || !konv.lis",
  "// A5 (23.12) : dans une conversation neuve, la bulle d'abord — le ser",
  "const r = await mitFaden(aktiv.konvId, { anlegen: () => um.anlegen(id,",
  "sendeSchluessel: \"umfrage:\" + id }, { nurLesen }) });",
  "umfrageIdRef.current = null; setUmfrageNeu(false); setUmfrageFehlerTex",
  "const ablegen = async () => { try { await spracheRepository.ablegen(ak",
  "} };",
  "const r = await mitFaden(aktiv.konvId, { anlegen: ablegen, senden: () ",
  "sendeSchluessel: \"sprache:\" + id }, { nurLesen }) });",
  "const r = await mitFaden(aktiv.konvId, { anlegen: () => ter.anlegen(id",
  "sendeSchluessel: \"termin:\" + id }, { nurLesen }) });",
  "terminIdRef.current = null; setTerminNeu(false); setUmfrageFehlerText(",
  "//  DÉCIDÉ : CRÉER une Umfrage ou un Termin, Korrektur/Zurückziehen et",
  "// A5 (23.12) : la carte d'une Umfrage / d'un Termin se touche ICI — a",
  "// (il fallait deviner « Alle Funktionen »). Mêmes cartes, mêmes croch",
  "import { UmfrageKarte } from \"../chat/components/ChatUmfrage.jsx\"; imp",
  "import { TerminKarte } from \"../chat/components/ChatTermin.jsx\"; impor",
  "&& a.um === b.um && a.ter === b.ter && a.rk.aus === b.rk.aus && a.rk.g",
  "const TeamFilNachricht = memo(function TeamFilNachricht({ m, mine, zu,",
  "<span className=\"mx-txt\">{m.sprache && m.sprache.id ? <SpracheInhalt m",
  ": um ? <UmfrageKarte um={um} tt={tt} gesperrt={zu} onWaehlen={gesten.w",
  ": ter ? <TerminKarte termin={ter} tt={tt} gesperrt={zu} onZusagen={ges",
  "// A5 : lues seulement si le fil porte une Umfrage / un Termin (sinon ",
  "const objektFehler = (e) => setHinweis(\"fehler:\" + (e && e.code === \"4",
  "const um = useUmfragen(aktiv.konvId, { aus: !konv.list.some((m) => m.u",
  "const ter = useTermine(aktiv.konvId, { aus: !konv.list.some((m) => m.t",
  "const gesten = { waehlen: um.waehlen, schliessen: um.schliessen, zusag",
  "return <TeamFilNachricht key={m.id} m={m} mine={mine} zu={gesperrt || ",
  "um={m.umfrageId ? um.von(m.umfrageId) : null} ter={m.terminId ? ter.vo",
  "import { dispoNachricht, alsGelesen, themaAbteilung, quittungFaellig, ",
  "maNachrichtLaeuten(n);   // A5 : cloche à l'Einsatzleitung (glocke:ma_",
  "const absage = (absageZurueckAn() || erledigtSiebenAn()) && istAbsageN",
  "if (r.ok) { maNachrichtWeg([m]); problemGlockeWeg(m); }"
];
const MEHR = {};   // les lignes ajoutées par ces lots sont déjà ôtées par vorGewollt
describe("④ AUS à l'octet · forme des fichiers touchés (lot 2)", () => {
  it("même nombre de lignes qu'à b1eebe51f3 ; chaque ligne changée porte la clé", () => {
    try { execFileSync("git", ["cat-file", "-e", BASIS], { cwd: WURZEL, stdio: "ignore" }); } catch { return; }
    for (const d of DATEIEN) {
      const alt = execFileSync("git", ["show", `${BASIS}:${d}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 64 << 20 }).split("\n");
      const neu = ohneUngelesenAntraege(vorGewollt(d, vorDiktat(d, fs.readFileSync(path.join(WURZEL, d), "utf8")))).split("\n");
      expect(neu.length, d).toBe(alt.length + (MEHR[d] || 0));
      const anders = neu.filter((z) => !alt.includes(z) && !MA_TELEFON.test(z));   // 23.12 : une ligne déplacée n'est pas une ligne changée
      expect(anders.length, d).toBeGreaterThan(0);
      for (const z of anders) expect(/dossierAudit|dossier_audit|gefallen|Gefallen/.test(z) || SRV1_TEAM_ZEILEN.includes(z) || MA3_FADEN_ZEILEN.includes(z) || MA_TELEFON_SENDEN.includes(z) || SPAETER.some((x) => z.trim().startsWith(x)), `${d} : ${z.slice(0, 120)}`).toBe(true);
    }
  });
});
