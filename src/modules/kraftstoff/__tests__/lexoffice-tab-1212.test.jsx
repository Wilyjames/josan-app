// ============================================================
//  M3 (12.12.2026) — kraftstoff:lexoffice_tab_1212 : l'onglet « Lexoffice » du Kraftstoff-Leitstand.
//   ① la clé : AN seulement si la carte dit « an » ET kraftstoff:lexoffice_status_1201 ; tout le reste = AUS ;
//   ② AUS = hier à l'octet : (a) les trois fichiers touchés redeviennent ceux d'hier (md5) quand on retire les paires
//      ajoutées, et chaque ajout est gardé par la clé ; (b) le rendu (Leitstand, Belege, pastille) est le même sans
//      carte, sous « aus » et sous « an » sans le suivi ; aucun attribut data-kf-lx, aucun onglet ;
//   ③ les compartiments : chaque état de suivi tombe dans le bon (bereit, versand, fehler, bereits, gesendet, abgelegt),
//      les nombres, l'ordre, les détails (date, numéro, id du voucher, motif), les renvois ;
//   ④ séparation : sous AN, les cartes Belege ne portent AUCUN geste Lexoffice (ni pastille, ni Freigabe, ni Abgleich,
//      ni clé API) — seulement le renvoi ; l'onglet porte les gestes d'hier, une unité par ligne ; les composants
//      Lexoffice ne sont montés que dans LeitstandBelege (gardés par !onLexoffice) et dans l'onglet ;
//   ⑤ la feuille : chaque sélecteur borné sous [data-kf-lx="1212"], aucun !important.
//  DONNÉES INVENTÉES (Testfahrer 01…).
// ============================================================
import { vorMa3Zeilen } from "../../../__tests__/_ma3-nicht-gelesen-1223.js"; import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ohneReiterEmoji } from "../../../__tests__/c2-reiter-emoji-1222/_komplemente.js";   // css:v2_reiter_ohne_emoji_1222 (P6b, choix (a) COORD2 22.12)

const karte = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));
let zeilen = [];
const rpc = vi.fn(async () => ({ data: { status: "wartet" }, error: null }));
vi.mock("../../../supabase.js", () => ({ supabase: {
  from: () => ({ select: () => ({ order: () => ({ limit: async () => ({ data: zeilen.map((z) => ({ ...z })), error: null }) }) }) }),
  rpc: (...x) => rpc(...x) } }));

const { schalterLeserSetzen } = await import("../../../lib/schalterKarte.js");
const L = await import("../lexofficeStatus.js");
const T = await import("../lexofficeTab1212.js");
const { default: LexofficeStatus } = await import("../components/LexofficeStatus.jsx");
const { default: LeitstandBelege } = await import("../components/LeitstandBelege.jsx");
const { default: LeitstandLexoffice } = await import("../components/LeitstandLexoffice.jsx");
const { default: LexofficeVerweis } = await import("../components/LexofficeVerweis.jsx");
const { default: KraftstoffLeitstand } = await import("../components/KraftstoffLeitstand.jsx");
schalterLeserSetzen(() => karte);   // après les imports : backendFlag.js pose son propre lecteur en se chargeant

const lies = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");
const md5 = (s) => createHash("md5").update(s).digest("hex");
const STATUS = "kraftstoff:lexoffice_status_1201";
const TAB = "kraftstoff:lexoffice_tab_1212";
const SCHON = "kraftstoff:lexoffice_schon_da_1208";
const SCHLUESSEL = "lexoffice:schluessel_app_1202";
const VID = "5f0c08a2-7d41-4c8e-9b1a-3e2d6c089f10";

const nr = (i) => String(i).padStart(2, "0");
const anfrage = (i, betrag = 50) => ({ id: "an-" + i, maId: "ma-" + i, name: "Testfahrer " + nr(i), status: "abgeschlossen", createdAt: "2026-12-04T06:00:00Z",
  betragVorschlag: 80, betragFreigegeben: 80, transaktion: { id: "tx-" + i, anfrageId: "an-" + i, betrag: 80, gesendetAm: "2026-12-04T06:30:00Z" },
  beleg: { id: "bl-" + i, transaktionId: "tx-" + i, status: "geprueft", betragGesendet: 80, belegBetrag: betrag, geprueftAm: "2026-12-04T09:00:00Z", dateien: ["d-" + i], verbuchtDifferenz: betrag - 80 } });
const ANFRAGEN = Array.from({ length: 12 }, (_, k) => anfrage(k + 1));
const z = (id, i, x) => ({ id, beleg_id: "bl-" + i, teil_id: null, betrag_gesendet: "50.00", betrag_aktuell: "50.00", beleg_datum: "2026-12-0" + (1 + (i % 8)), datei_ids: ["d-" + i], ...x });
const ZEILEN = [
  z(1, 1, { status: "wartet_freigabe", datei_ids: ["d-1", "d-1b"] }),
  z(2, 2, { status: "trocken", trocken_am: "2026-12-05T10:00:00Z" }),
  z(3, 3, { teil_id: "t-3a", status: "gesendet", voucher_nummer: "TB-3a01c4e2f9", lexoffice_voucher_id: VID, gesendet_am: "2026-12-04T10:05:00Z" }),
  z(4, 3, { teil_id: "t-3b", status: "wartet_freigabe", betrag_aktuell: "42.40" }),
  z(5, 4, { status: "wartet", freigegeben_am: "2026-12-12T09:58:00Z" }),
  z(6, 5, { status: "fehler", letzter_fehler: "voucher:503:upstream", versuche: 3 }),
  z(7, 6, { status: "aufgegeben", letzter_fehler: "voucher:422:validation failed", versuche: 8 }),
  z(8, 7, { status: "bereits_in_lexoffice", schon_da_nummer: "RE-2026-0815", schon_da_datum: "2026-12-07", schon_da_betrag: "52.40", schon_da_anzahl: 1 }),
  z(9, 8, { status: "gesendet", voucher_nummer: "TB-8c2e5a9d01", lexoffice_voucher_id: VID, gesendet_am: "2026-12-11T15:42:00Z" }),
  z(10, 9, { status: "bereits_in_lexoffice", schon_da_nummer: "2026-1187", erledigt_am: "2026-12-08T09:20:00Z" }),
  z(11, 10, { status: "wartet", trocken_am: "2026-12-05T10:00:00Z", zurueckgezogen_am: null }),
  z(12, 11, { status: "verworfen", zurueckgezogen_am: "2026-12-05T12:00:00Z" }),
  z(13, 12, { status: "wartet_freigabe", zurueckgezogen_am: "2026-12-05T12:00:00Z" }),
];
const karteVon = (liste) => { const k = new Map(); for (const x of liste) { if (!k.has(x.beleg_id)) k.set(x.beleg_id, []); k.get(x.beleg_id).push(x); } return k; };
const LT = { anfragen: ANFRAGEN, bewegungen: [], konten: {}, chats: [], belegverluste: [], rueckzahlungen: [],
  belegPruefen: () => {}, belegAblehnen: () => {}, pruefungWiederOeffnen: () => {}, chatSenden: () => {} };

beforeEach(() => {
  for (const k of Object.keys(karte)) delete karte[k];
  zeilen = ZEILEN.map((x) => ({ ...x })); rpc.mockClear();
  L.lexofficeCacheLeeren(); L.lexofficeVersandLeeren(); L.lexofficeFrischLeeren();
});
const belege = (x = {}) => renderToStaticMarkup(<LeitstandBelege lt={LT} drole="master" wer="Probe KM" toast={() => {}} {...x} />);
const leitstand = () => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  qc.setQueryData(["kraftstoff", "leitstand"], { anfragen: ANFRAGEN, bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [] });
  return renderToStaticMarkup(<QueryClientProvider client={qc}><KraftstoffLeitstand wer="Probe KM" drole="master" toast={() => {}} weeks={[]} /></QueryClientProvider>);
};

describe("① la clé", () => {
  it("AN seulement si la carte dit « an » ET le suivi Lexoffice est AN ; sinon AUS (aus, ein, absent, lecteur en échec)", () => {
    expect(T.LEXOFFICE_TAB_SCHALTER).toBe(TAB);
    expect(T.lexofficeTabAn()).toBe(false);
    karte[TAB] = "an"; expect(T.lexofficeTabAn()).toBe(false);   // sans kraftstoff:lexoffice_status_1201
    karte[STATUS] = "an"; expect(T.lexofficeTabAn()).toBe(true);
    karte[TAB] = "aus"; expect(T.lexofficeTabAn()).toBe(false);
    karte[TAB] = "ein"; expect(T.lexofficeTabAn()).toBe(false);
    schalterLeserSetzen(() => { throw new Error("x"); }); expect(T.lexofficeTabAn()).toBe(false);
    schalterLeserSetzen(() => karte);
  });
  it("les Bereiche sous AN : « lexoffice » rejoint Belege & Geld ; les tables d'hier restent intactes", async () => {
    const { KF_BEREICHE, KF_REITER_LABEL } = await import("../kfBereiche.js");
    expect(T.KF_BEREICHE_1212.find((b) => b.id === "belege").segs).toEqual(["belege", "zuordnung", "rueck", "lexoffice"]);
    expect(KF_BEREICHE.find((b) => b.id === "belege").segs).toEqual(["belege", "zuordnung", "rueck"]);
    expect(T.KF_REITER_LABEL_1212.lexoffice).toBe("Lexoffice");
    expect(KF_REITER_LABEL.lexoffice).toBeUndefined();
  });
});

// Les paires ajoutées (texte d'aujourd'hui → texte d'hier) : les retirer rend le fichier d'hier, au md5 près.
const PAARE = {
  "../components/KraftstoffLeitstand.jsx": { md5: "23823be293ececa15f2c537c825edaf4", paare: [
    // 25.12 (ordre du Chef : la semaine du haut change chaque onglet) : la semaine passée aux onglets ; semaine en cours, rien ne change.
    ["import { kopfWocheVon, useWochenFilter, useWechsel } from \"../kopfWoche1225.js\"; ", ""], ["{ kopfWoche = null, wer,", "{ wer,"], ["{seg === \"einstellungen\" && kopf && kopf.andere && <p className=\"hint no-print\" role=\"status\" data-anker=\"kraftstoff.woche-ohne-datum\">{tt(\"Die Einstellungen gelten für alle Wochen.\")}</p>}", ""], ["  const kopf = kopfWocheVon(kopfWoche), wochenFilter = useWochenFilter(kopf); useWechsel(kopf ? kopf.key : \"\", () => { if (kopf) modulNav.setKw(kopf.key); });   // 25.12.2026 (Chef) : die Woche im Kopf gilt in jedem Reiter\n", ""], [" wochenFilter={wochenFilter}", ""], [" kopf={kopf}", ""],
    // 24.12 (kraftstoff:nicht_durchgefuehrt_lesen_1224) : une seule lecture du constat ; AUS = la lecture d'hier.
    [" import { nichtDurchgefuehrtAn, nichtDurchgefuehrtLeser } from \"../nichtDurchgefuehrt1224.js\";", ""], ["  // 24.12 (kraftstoff:nicht_durchgefuehrt_lesen_1224, AUS) : une seule lecture du constat, partagée avec les Fragen.\n  // AN et lecture tombée : ni chiffre ni « alles sauber », l'écran dit « nicht gelesen ».\n  const durchfuehrungNicht = nichtDurchgefuehrtLeser(durchQ.data);\n  const durchNichtGelesen = nichtDurchgefuehrtAn() && durchFehlt;\n\n", "  const durchfuehrungNicht = ({ tag, bi, d, pi, name }) => {\n    const wk = (durchQ.data || {})[`${tag}_${name}`];\n    const rec = wk && wk.schichten && wk.schichten[`b${bi}:t${d}:p${pi}`];\n    return !!(rec && rec.status === \"nicht_durchgefuehrt\");\n  };\n"], [" : durchNichtGelesen ? { satz: tt(DURCH_UNGELESEN), kennzahl: { wert: \"—\", label: \"offen\" } } : {})} />", " : {})} />"], ["belege: durchNichtGelesen ? null : zuPruefen", "belege: zuPruefen"], [" nichtGelesen={durchNichtGelesen}", ""],
    // 24.12 (kraftstoff:teil_rueckforderung_1224) : les cas passent par faelleHeute ; AUS = rueckzahlungsFaelle.
    [' import { faelleHeute } from "../teilRueckforderung1224.js";', ""], ["import { tankbelegeLeitstand, belegFehlt,", "import { tankbelegeLeitstand, rueckzahlungsFaelle, belegFehlt,"], ["= faelleHeute({", "= rueckzahlungsFaelle({"],
    // REPRISE 15.12 (hotfix:chiffres_ressourcen_1215, R3) : le chiffre du Reiter passé au Zwilling, retiré d'abord.
    [' lexofficeZahl={lxTab ? lxZahl : null} />', " />"],
    // N4 (13.12, fix:kein_falscher_null_1213) : paires ajoutées après le lot Lexoffice, retirées d'abord.
    ["import { keinFalscherNullAn } from \"../../../lib/keinFalscherNull.js\"; import NichtGelesenZustand from \"../../../components/NichtGelesenZustand.jsx\"; ", ""],
    [" const kfLeer = keinFalscherNullAn() && lt.gelesen === false;   // N4 (13.12, fix:kein_falscher_null_1213) : anfragen non lues ou en cours = aucun compte, l'écran le dit", ""],
    ["|| kfLeer ? null : kraftstoffAusgabeRueckgabe(lt.anfragen, { fahrzeuge })), [lt.laedt, kfLeer", "? null : kraftstoffAusgabeRueckgabe(lt.anfragen, { fahrzeuge })), [lt.laedt"],
    ["{...(kfLeer ? { satz: tt(lt.fehler ? \"Kraftstoff-Anfragen nicht gelesen\" : \"Wird geladen …\"), kennzahl: { wert: \"—\", label: \"offen\" } } : {})} /><ModulBereiche anker=\"kraftstoff\" bereiche={KF_BEREICHE} aktiv={bereichVonSeg(KF_BEREICHE, seg, \"eingang\")} zahlen={lt.gelesen === false ? {} : { eingang: offen, belege: zuPruefen + fehlt + offeneZuordnung + rueckOffen }} da={(x) => x !== \"zuordnung\" || kannZuordnen} onWahl={setSeg} reiterLabel={KF_REITER_LABEL} /></>}{kfLeer ? null : <>{lt.fehler && <LeseFehlerHinweis fehler onErneut={lt.erneut} />}<", "/><ModulBereiche anker=\"kraftstoff\" bereiche={KF_BEREICHE} aktiv={bereichVonSeg(KF_BEREICHE, seg, \"eingang\")} zahlen={lt.gelesen === false ? {} : { eingang: offen, belege: zuPruefen + fehlt + offeneZuordnung + rueckOffen }} da={(x) => x !== \"zuordnung\" || kannZuordnen} onWahl={setSeg} reiterLabel={KF_REITER_LABEL} /></>}{lt.fehler && <LeseFehlerHinweis fehler onErneut={lt.erneut} "],
    ["kfLeer && seg !== \"einstellungen\" ? <NichtGelesenZustand fehler={!!lt.fehler} ikone=\"⛽\" anker=\"kraftstoff.nicht-gelesen\" titel={tt(\"Kraftstoff-Anfragen nicht gelesen\")} grund={tt(\"Die Daten konnten nicht gelesen werden — offene Anfragen, fehlende Tankbelege und Rückzahlungen werden darum nicht gezählt.\")} ladeGrund={tt(\"Anfragen, Belege und Konten werden gelesen.\")} onErneut={lt.erneut} /> : <>{", ""],
    ["    </>}</", "    </"],
    // N4 (13.12, app-B MOYEN « Durchführung nicht gelesen ») : paires ajoutées après le lot Lexoffice, retirées d'abord.
    ["/durchfuehrung/logic.js\"; import { leseFehlerFuer } from \"../../../lib/leseFehler.js\"; import { LeseFehlerHinweis } from \"../../../components/LeseFehler.jsx\"; const DURCH_UNGELESEN = \"Durchführung nicht gelesen — Rückzahlungsfälle unvollständig\";   // N4 (13.12) : sGet ne jette pas — la Durchführung non lue se lit au Lesefehler-Stand", "/durchfuehrung/logic.js\";"],
    ["> sGet(DURCH_KEY, {}) }); const durchGelesen = !!durchQ.isSuccess && !leseFehlerFuer(DURCH_KEY), durchFehlt = !durchGelesen && (!!durchQ.isError || !!durchQ.isSuccess);   // N4 (13.12, app-B MOYEN) : lecture tombée = les cas « nicht durchgeführt » manquent — le compteur dit « — » et l'écran le dit ; en cours : aucun chiffre incomplet", "> sGet(DURCH_KEY, {}) });"],
    [">↩ {tt(\"Rückzahlungen\")}{durchFehlt ? <i className=\"seg-badge\" data-anker=\"kraftstoff.rueck-ungelesen\" title={tt(DURCH_UNGELESEN)} aria-label={tt(DURCH_UNGELESEN)}>—</i> : durchGelesen && ", ">↩ {tt(\"Rückzahlungen\")}{"],
    ["dnungListe} rueckFaelle={durchGelesen ? rueckFaelle : null", "dnungListe} rueckFaelle={rueckFaelle"],
    ["     {seg === \"rueck\" && durchFehlt && <div data-anker=\"kraftstoff.durchfuehrung-ungelesen\"><LeseFehlerHinweis fehler text={tt(DURCH_UNGELESEN)} onErneut={() => durchQ.refetch()} /></div>}{seg === \"rueck\" && ", "     {seg === \"rueck\" && "],
    // Z1 F5b (13.12) : le panneau Kraftstoff du Zwilling (clé zwilling:modul_verhalten_1213) n'est pas du lot lexoffice : ses deux ajouts sont retirés aussi.
    ['import KraftstoffZwillingPanel from "../../zwillingRegler/verhalten/KraftstoffZwilling.jsx"; /* Z1 F5b (13.12) : zwilling:modul_verhalten_1213, profil principal « kraftstoff » seul */ ', ""],
    ['<KraftstoffZwillingPanel drole={drole} anfragen={lt.anfragen} transaktionen={lt.transaktionen} fahrzeuge={fahrzeuge} weeks={weeks} mitarbeiter={mitarbeiter} preisEurL={preisEurL} zuLexoffice={lxTab ? () => setSeg("lexoffice") : null} />', ""],
    ['import { lexofficeTabAn, KF_BEREICHE_1212, KF_REITER_LABEL_1212 } from "../lexofficeTab1212.js"; import LeitstandLexoffice from "./LeitstandLexoffice.jsx"; import { useLexofficeTabZahl } from "../lexofficeTabKarte.js";   // M3 12.12 kraftstoff:lexoffice_tab_1212 (AUS : les tables d\'hier, rien de monté)\n', ""],
    ['import { KF_BEREICHE as KF_BEREICHE_BASIS, KF_REITER_LABEL as KF_REITER_LABEL_BASIS } from "../kfBereiche.js";', 'import { KF_BEREICHE, KF_REITER_LABEL } from "../kfBereiche.js";'],
    [`  // M3 12.12 kraftstoff:lexoffice_tab_1212 — AN : l'onglet « Lexoffice » (Bereich Belege & Geld) rassemble tout l'envoi vers
  // Lexoffice ; les cartes Belege n'en gardent qu'un renvoi. AUS : les tables d'hier (mêmes objets), aucun onglet, rien de lu.
  const lxTab = lexofficeTabAn(); const KF_BEREICHE = lxTab ? KF_BEREICHE_1212 : KF_BEREICHE_BASIS; const KF_REITER_LABEL = lxTab ? KF_REITER_LABEL_1212 : KF_REITER_LABEL_BASIS;
  const [lxFokus, setLxFokus] = useState(null); const lxZahl = useLexofficeTabZahl(lxTab, lt.anfragen);
`, ""],
    ['{lxTab && <button className={seg === "lexoffice" ? "on" : ""} data-gruppe="belege" role="tab" data-anker="kraftstoff.reiter-lexoffice" aria-selected={seg === "lexoffice"} onClick={() => { setLxFokus(null); setSeg("lexoffice"); }}>📤 {tt("Lexoffice")}{lxZahl > 0 && <i className="seg-badge">{lxZahl}</i>}</button>}', ""],
    [' onLexoffice={lxTab ? (id) => { setLxFokus(id); setSeg("lexoffice"); } : null}', ""],
    ['      {seg === "lexoffice" && lxTab && <LeitstandLexoffice lt={lt} drole={drole} schreibRechte={schreibRechte} toast={toast} mitarbeiter={mitarbeiter} fokus={lxFokus} />}\n', ""],
    // Z1 audit-fix 13.12 (audit B HAUT 1) : le Leitstand non lu dit « — » et LeseFehlerHinweis ; ces paires, et seulement elles, retirées ici.
    // (fusion Z1 13.12 : la paire d'import d'audit-fix n'existe plus — LeseFehlerHinweis vient de l'import de N4, retiré plus haut)
    ["satz={lt.gelesen === false ? \"—\" : leitstandKopfSatz(", "satz={leitstandKopfSatz("],
    ["kennzahl={{ wert: lt.gelesen === false ? \"—\" : offen", "kennzahl={{ wert: offen"],
    ["zahlen={lt.gelesen === false ? {} : { eingang: offen, belege: zuPruefen + fehlt + offeneZuordnung + rueckOffen }}", "zahlen={{ eingang: offen, belege: zuPruefen + fehlt + offeneZuordnung + rueckOffen }}"],
    ["{lt.fehler && <LeseFehlerHinweis fehler onErneut={lt.erneut} />}", ""],
  ] },
  "../components/LeitstandBelege.jsx": { md5: "cc338fa7a710e2f67ce7dffaf41b1e96", paare: [
    // 25.12 (ordre du Chef : la semaine du haut change chaque onglet) : la semaine passée aux onglets ; semaine en cours, rien ne change.
    ["import KopfWocheZeile from \"./KopfWocheZeile.jsx\"; ", ""], ["{ wochenFilter = null, lt,", "{ lt,"], ["  const gezeigt = wochenFilter ? wochenFilter.nur(lt.anfragen) : lt.anfragen, phasen = nachPhasen(gezeigt);", "  const phasen = nachPhasen(lt.anfragen);"], ["    <KopfWocheZeile filter={wochenFilter} n={(gezeigt || []).length} von={(lt.anfragen || []).length} />\n", ""],
    // A4 25.12 (l'ordre « les deux concepts à 100 % ») : la suite avant chaque geste, trois lignes nommées ; clé éteinte, elles ne dessinent rien.
    ["import FolgenTor from \"../../zwillingFolgen/FolgenTor.jsx\"; import { folgeFuer } from \"../../zwillingFolgen/folge.js\";   // A4 25.12 : die Folge vor jeder Geste\n", ""],
    ["      {darf && dateiGeprueft && !busy ? <FolgenTor geste=\"haus\" folge={folgeFuer(\"kf_beleg_ja\", { a, betrag: korrOffen && String(korrektur).trim() ? korrektur : b.belegBetrag })} onStatt={() => {}} /> : null}\n", ""],
    ["          <FolgenTor geste=\"haus\" folge={folgeFuer(\"kf_verloren\", { a })} />\n", ""],
    // A4 (23.12) : « Tatsächlicher Verbrauch » dit ses litres estimés, le prix et la période — quatre compléments nommés.
    ["import { euro, tsLabel } from \"../../../lib/format.js\"; import { zeitraumText } from \"../fehlendeBelege1223.js\";", "import { euro, tsLabel } from \"../../../lib/format.js\";"],
    ["{tt(\"Von einem Tankbeleg zum nächsten. Kilometer: der km-Stand, den der Mitarbeiter beim Tanken einträgt. Liter: geschätzt, Belegbetrag geteilt durch den eingestellten Literpreis.\")} {preisEurL > 0 ? `${tt(\"Literpreis heute\")}: ${euro(preisEurL)}.` : tt(\"Kein Literpreis eingestellt, darum keine Liter.\")} {tt(\"Sprünge über 2 500 km zählen nicht (dann fehlt ein Beleg).\")}", "{tt(\"Aus dem km-Stand, den der Mitarbeiter beim Tanken einträgt. Zwischen zwei Volltankungen: gefahrene Kilometer gegen getankte Liter. Genau so rechnet ein Fahrer mit dem Heft — nur automatisch. Sprünge über 2 500 km werden übersprungen (dann fehlt ein Beleg).\")}"],
    ["≈ {String(z.istVerbrauch).replace(\".\", \",\")} {tt(\"L/100 km\")}</b>}", "{String(z.istVerbrauch).replace(\".\", \",\")} {tt(\"L/100 km\")}</b>}"],
    ["<span className=\"kf-bew-d\">{z.messungen} {tt(z.messungen === 1 ? \"Messung\" : \"Messungen\")}{zeitraumText(z.strecken)}</span>", "<span className=\"kf-bew-d\">{z.messungen} {tt(z.messungen === 1 ? \"Messung\" : \"Messungen\")}</span>"],
    // A4 (23.12) : « 1 Anfrage wartet », « 2 Anfragen warten » au lieu de « Anfrage(n) warten » — seul mot changé.
    ['tt(liste.length === 1 ? "Anfrage wartet auf Freigabe — Reiter „Anfragen“." : "Anfragen warten auf Freigabe — Reiter „Anfragen“.")', 'tt("Anfrage(n) warten auf Freigabe — Reiter „Anfragen“.")'],
    ['import LexofficeVerweis from "./LexofficeVerweis.jsx";   // M3 12.12 kraftstoff:lexoffice_tab_1212 : sous AN, le renvoi vers l\'onglet Lexoffice (AUS : jamais monté)\n', ""],
    [", onLexoffice = null }) {   // mitarbeiter", " }) {   // mitarbeiter"],
    ['{lexofficeStatusAn() && phase !== "abgeschlossen" && a.beleg && onLexoffice && <LexofficeVerweis huelle belegId={a.beleg.id} onOeffnen={onLexoffice} />}', ""],
    ['phase !== "abgeschlossen" && a.beleg && !onLexoffice && <LexofficeStatus huelle', 'phase !== "abgeschlossen" && a.beleg && <LexofficeStatus huelle'],
    ["{lexofficeStatusAn() && onLexoffice && <LexofficeVerweis belegId={a.beleg.id} onOeffnen={onLexoffice} />}", ""],
    ["{lexofficeStatusAn() && !onLexoffice && <LexofficeStatus belegId", "{lexofficeStatusAn() && <LexofficeStatus belegId"],
    [", onLexoffice = null }) {   // onLexoffice : M3 12.12 kraftstoff:lexoffice_tab_1212 (AUS : jamais passé)", " }) {"],
    [" onLexoffice={onLexoffice} />", " />"],
    ["    {!onLexoffice && lexofficeSchluesselAn()", "    {lexofficeSchluesselAn()"],
    ["    {!onLexoffice && lexofficeStatusAn() && lexofficeSchonDaAn()", "    {lexofficeStatusAn() && lexofficeSchonDaAn()"],
  ] },
  "../components/LexofficeStatus.jsx": { md5: "d4882953315ff0bd0ea38d88dcc4056d", paare: [
    // A4 24.12 (20261224013600) : « Wieder bereit machen »
    ["erneutFreigebbar, wiederBereitMoeglich, lexofficeWiederBereit, vorgaben", "erneutFreigebbar, vorgaben"],
    ["  // 24.12 (20261224013600) : abandonné pendant le contrôle → de nouveau « Wartet auf Freigabe » ; rien ne part, la Freigabe reste un second clic\n  const bereitMachen = (z) => allein(async () => {\n    try {\n      await lexofficeWiederBereit(belegId, z.teil_id || null);\n      setKarte(lexofficeKarte());\n      if (frisch) lexofficeVeraltet().catch(() => {});\n      if (toast) toast(\"✓ \" + tt(\"Wieder bereit — nichts wurde gesendet\"));\n    } catch (e) {\n      if (toast) toast(tt(\"Nicht möglich\") + \" — \" + tt(String((e && e.message) || \"\")));\n    }\n  });\n", ""],
    ["      {darfRolle && wiederBereitMoeglich(z) && frage !== i && <>{\" \"}<button className=\"btn-ghost sm no-print\" data-anker=\"kraftstoff.lexoffice-wieder-bereit\" disabled={busy}\n        aria-label={vor ? vor + tt(\"Wieder bereit machen\") : undefined} onClick={() => bereitMachen(z)}>{tt(\"Wieder bereit machen\")}</button></>}\n", ""],
    // A4 24.12 (chemin complet rejoué) : un seul envoi à la fois, et le nom montré part toujours — retiré d'abord.
    ["import { Fragment, useEffect, useRef, useState } from \"react\";\nimport { tt } from \"../../../i18n.js\";", "import { Fragment, useEffect, useState } from \"react\";\nimport { tt } from \"../../../i18n.js\";"],
    ["  // 24.12 : un seul envoi à la fois. Le verrou tombe au premier clic, avant tout « await » : trois clics rapides demandaient trois fois au serveur\n  // (il n'en gardait qu'un) et le dernier disait « Schon an Lexoffice freigegeben » à la personne qui venait elle-même de libérer.\n  const laeuft = useRef(false);\n  const allein = async (fn) => {\n    if (laeuft.current) return;\n    laeuft.current = true; setBusy(true);\n    try { await fn(); } finally { laeuft.current = false; setBusy(false); }\n  };\n  const tun = (z, vs = null) => allein(() => tunRoh(z, vs));\n  const tunRoh = async (z, vs) => {\n    const w = vs ? vs.felder : felder || vorgaben(z, name);", "  const tun = async (z, vs = null) => {\n    const w = vs ? vs.felder : felder || vorgaben(z, name);"],
    ["      const aend = { ...(vs ? vs.aend : mitFeldern ? aenderungFuer(z, name, w) : { bezeichnung: null, betrag: null }) };\n      // 24.12 : « gesendet wird genau, was hier steht » — le nom proposé part aussi quand personne ne l'a touché. Hier le serveur le\n      // recherchait seul au moment de l'envoi ; sans réponse il abandonnait (« daten:name_fehlt »), avec une autre fiche il en prenait un autre.\n      if (mitFeldern && aend.bezeichnung == null && !z.bezeichnung && (z.status === \"wartet_freigabe\" || erneutFreigebbar(z))) aend.bezeichnung = String(w.bezeichnung).trim();\n      // M3 08.12 streng (AUS : rien) : AVANT la Freigabe, Lexoffice est interrogé ; trouvé ou injoignable → REFUS, rien ne part", "      const aend = vs ? vs.aend : mitFeldern ? aenderungFuer(z, name, w) : { bezeichnung: null, betrag: null };\n      // M3 08.12 streng (AUS : rien) : AVANT la Freigabe, Lexoffice est interrogé ; trouvé ou injoignable → REFUS, rien ne part"],
    ["  const erledigen = (z) => allein(async () => {\n    try {", "  const erledigen = async (z) => {\n    setBusy(true);\n    try {"],
    ["    }\n  });\n  const teile = zeilen.map((z, i) => {", "    } finally { setBusy(false); }\n  };\n  const teile = zeilen.map((z, i) => {"],
    // A4 24.12 : après un échec de la Freigabe, la ligne relue au serveur juge (réponse perdue, serveur muet, deuxième personne) — retiré d'abord.
    ["import { BelegZuschnittDialog, ZuschnittKnopf } from \"./BelegZuschnitt.jsx\"; import LexofficeVorschauBlatt from \"./LexofficeVorschauBlatt.jsx\"; import { lexofficeVorschauAn, lexofficeVorschauSenden, vorschauAuftrag } from \"../lexofficeVorschau1214.js\"; import { mitAntwortFrist, freigabeKlaeren } from \"../lexofficeFreigabeKlar1224.js\"; import { fehlerKlartext } from \"../../../lib/fehlerKlartext.js\";   // AUTO-GELD 14.12 HOTFIX hotfix:lexoffice_vorschau_1214 (AUS : rien)\n", "import { BelegZuschnittDialog, ZuschnittKnopf } from \"./BelegZuschnitt.jsx\"; import LexofficeVorschauBlatt from \"./LexofficeVorschauBlatt.jsx\"; import { lexofficeVorschauAn, lexofficeVorschauSenden, vorschauAuftrag } from \"../lexofficeVorschau1214.js\";   // AUTO-GELD 14.12 HOTFIX hotfix:lexoffice_vorschau_1214 (AUS : rien)\n"],
    ["      else if (z.status === \"wartet_freigabe\") await mitAntwortFrist(vs ? lexofficeVorschauSenden(belegId, z.teil_id || null, aend, vs.werte) : lexofficeFreigeben(belegId, z.teil_id || null, aend));\n      else if (erneutFreigebbar(z)) await mitAntwortFrist(lexofficeErneutFreigeben(belegId, z.teil_id || null, aend));\n", "      else if (z.status === \"wartet_freigabe\") await (vs ? lexofficeVorschauSenden(belegId, z.teil_id || null, aend, vs.werte) : lexofficeFreigeben(belegId, z.teil_id || null, aend));\n      else if (erneutFreigebbar(z)) await lexofficeErneutFreigeben(belegId, z.teil_id || null, aend);\n"],
    ["      const u = !doch && (z.status === \"wartet_freigabe\" || erneutFreigebbar(z)) ? await freigabeKlaeren(belegId, z.teil_id || null, e) : null;   // 24.12 : la ligne relue au serveur juge, plus « Nicht gesendet » à tort\n      if (u) lexofficeVeraltet().catch(() => {});\n      if (u && u.frei) { setAblehnung(null); setFrage(-1); setFelder(null); setBlatt(null); if (nachher) nachher(); if (toast) toast(\"✓ \" + tt(u.text)); return; }\n      if (toast) toast(u ? tt(u.text) + (u.grund ? \" \" + tt(u.grund) : \"\") : tt(\"Nicht möglich\") + \" — \" + String((e && e.message) || \"\"));\n      if (vs) setAblehnung({ teil: z.teil_id || null, text: u ? u.text : \"Nicht gesendet.\", grund: u ? u.grund : fehlerKlartext(String((e && e.message) || \"\")) });   // 24.12 : écrit dans la feuille\n", "      if (toast) toast(tt(\"Nicht möglich\") + \" — \" + String((e && e.message) || \"\"));\n      if (vs) setAblehnung({ teil: z.teil_id || null, text: \"Nicht gesendet.\", grund: String((e && e.message) || \"\") });   // 24.12 : écrit dans la feuille\n"],
    // A4 24.12 (COORD4) : le refus du serveur, avec sa raison, reste écrit dans la feuille d'envoi — cinq compléments nommés, le contrôle strict inchangé.
    ["strengGesperrt, STRENG_OHNE_GRUND, STRENG_NICHT_MOEGLICH }", "strengGesperrt }"],
    ["setBusy(true); if (vs) setAblehnung(null);   // 24.12 : le refus écrit dans la feuille tient jusqu'à cet essai-ci", "setBusy(true);"],
    [', grund: p.grund || (p.text === STRENG_NICHT_MOEGLICH ? STRENG_OHNE_GRUND : "") });', " });"],
    ['      if (vs) setAblehnung({ teil: z.teil_id || null, text: "Nicht gesendet.", grund: String((e && e.message) || "") });   // 24.12 : écrit dans la feuille\n', ""],
    [" abgelehnt={ablehnung && (ablehnung.teil || null) === (zeilen[blatt.i].teil_id || null) ? ablehnung : null}", ""],
    // 24.12 (le Chef : rogner jusqu'à l'envoi) : le bouton du rognage dans le formulaire et la feuille d'envoi, retiré d'abord.
    ['import { BelegZuschnittDialog, ZuschnittKnopf } from "./BelegZuschnitt.jsx";', 'import { BelegZuschnittDialog } from "./BelegZuschnitt.jsx";'],
    ["<LexofficeVorschauBlatt key={blatt.i} toast={toast}", "<LexofficeVorschauBlatt key={blatt.i}"],
    ["        {freigabe && belegZuschnittAn() && (Array.isArray(z.datei_ids) ? z.datei_ids : []).map((id, k) => <ZuschnittKnopf key={id} dateiId={id} nummer={k + 1} toast={toast} />)}\n", ""],
    [", nurTeil = undefined, knoepfe = false, nachher = null })", " })"],
    ["      if (nachher) nachher();   // M3 12.12 kraftstoff:lexoffice_tab_1212 : l'onglet Lexoffice relit (hier : jamais passé)\n", ""],
    ["      if (nachher) nachher();   // M3 12.12 kraftstoff:lexoffice_tab_1212 (hier : jamais passé)\n", ""],
    ["    if (nurTeil !== undefined && (z.teil_id || null) !== nurTeil) return null;   // M3 12.12 kraftstoff:lexoffice_tab_1212 : une seule unité (hier : jamais passé)\n", ""],
    ["(<>{!knoepfe && <>{/* M3 12.12 kraftstoff:lexoffice_tab_1212 : l'onglet ne prend que les gestes (hier : knoepfe faux, tout) */}\n", "(<>\n"],
    ["{vor + tt(a.abgleich)}</span></>}</>}\n", "{vor + tt(a.abgleich)}</span></>}\n"], [" : blatt && zeilen[blatt.i] ? <LexofficeVorschauBlatt key={blatt.i} zeile={zeilen[blatt.i]} name={name} person={name} busy={busy} onAbbrechen={() => setBlatt(null)} onSenden={(f, o) => { const a = vorschauAuftrag(f, o, name); tun(zeilen[blatt.i], { felder: { bezeichnung: f.lieferant, betrag: f.brutto }, aend: a.aend, werte: a.werte }); }} /> : null;", " : null;"], [" import LexofficeVorschauBlatt from \"./LexofficeVorschauBlatt.jsx\"; import { lexofficeVorschauAn, lexofficeVorschauSenden, vorschauAuftrag } from \"../lexofficeVorschau1214.js\";   // AUTO-GELD 14.12 HOTFIX hotfix:lexoffice_vorschau_1214 (AUS : rien)", ""], [" const [blatt, setBlatt] = useState(null);", ""], ["if (lexofficeVorschauAn() && zeilen[i] && zeilen[i].status === \"wartet_freigabe\" && bearbeitbar(zeilen[i])) { setBlatt({ i }); return; } ", ""], ["   /* AUTO-GELD 14.12 HOTFIX : AN, « An Lexoffice freigeben » ouvre « Vor dem Senden prüfen » (AUS : le formulaire d'hier) */", ""], ["const tun = async (z, vs = null) => {", "const tun = async (z) => {"], ["const w = vs ? vs.felder : felder", "const w = felder"], ["const aend = vs ? vs.aend : mitFeldern", "const aend = mitFeldern"], ["await (vs ? lexofficeVorschauSenden(belegId, z.teil_id || null, aend, vs.werte) : lexofficeFreigeben(belegId, z.teil_id || null, aend));", "await lexofficeFreigeben(belegId, z.teil_id || null, aend);"], ["setFelder(null); setBlatt(null);", "setFelder(null);"],
  ] },
};

describe("② AUS = hier, à l'octet", () => {
  it("(a) retirer les paires ajoutées rend les fichiers d'hier (md5) — rien d'autre n'a bougé", () => {
    for (const [datei, { md5: soll, paare }] of Object.entries(PAARE)) {
      let s = ohneReiterEmoji(vorMa3Zeilen(datei, lies(datei)), fileURLToPath(new URL(datei, import.meta.url)));   // css:v2_reiter_ohne_emoji_1222 : ses compléments nommés défaits d'abord (liste fermée)
      for (const [neu, alt] of paare) {
        const n = s.split(neu).length - 1;
        expect(n, datei + " : " + neu.slice(0, 60)).toBeGreaterThan(0);
        s = s.split(neu).join(alt);
      }
      expect(md5(s), datei).toBe(soll);
    }
  });
  it("(a') chaque ajout est gardé : l'onglet, le renvoi, les gestes de l'onglet ne viennent que sous lxTab / onLexoffice / les props neuves", () => {
    const ls = lies("../components/KraftstoffLeitstand.jsx");
    expect(ls).toMatch(/\{lxTab && <button className=\{seg === "lexoffice"/);
    expect(ls).toMatch(/\{seg === "lexoffice" && lxTab && <LeitstandLexoffice/);
    expect(ls).toMatch(/onLexoffice=\{lxTab \? .* : null\}/);
    const lb = lies("../components/LeitstandBelege.jsx");
    expect(lb.match(/<LexofficeVerweis/g).length).toBe(2);
    expect(lb.match(/onLexoffice && <LexofficeVerweis/g).length).toBe(2);
  });
  it("(b) le rendu : Leitstand, Belege, pastille — identiques sans carte, sous « aus », sous « an » sans le suivi", async () => {
    const bilder = () => ({ ls: leitstand(), lb: belege(), p: renderToStaticMarkup(<LexofficeStatus belegId="bl-1" drole="master" />) });
    const ohne = bilder();
    karte[TAB] = "aus"; expect(bilder()).toEqual(ohne);
    karte[TAB] = "an"; expect(bilder()).toEqual(ohne);   // sans kraftstoff:lexoffice_status_1201 : AUS
    for (const h of [ohne.ls, ohne.lb]) { expect(h).not.toContain("data-kf-lx"); expect(h).not.toContain("reiter-lexoffice"); expect(h).not.toContain("lexoffice-verweis"); }
    // avec le suivi AN et des lignes lues : la clé AUS garde les pastilles et la Freigabe d'hier dans Belege
    delete karte[TAB]; karte[STATUS] = "an"; karte[SCHON] = "an"; karte[SCHLUESSEL] = "an";
    await L.lexofficeZeilenLaden();
    const mitSuivi = { ls: leitstand(), lb: belege() };
    karte[TAB] = "aus"; expect({ ls: leitstand(), lb: belege() }).toEqual(mitSuivi);
    expect(mitSuivi.lb).toContain('data-anker="kraftstoff.lexoffice-status"');
    expect(mitSuivi.lb).toContain('data-anker="kraftstoff.lexoffice-freigeben"');
    expect(mitSuivi.lb).toContain('data-anker="kraftstoff.lexoffice-abgleich-block"');
    expect(mitSuivi.lb).not.toContain("lexoffice-verweis");
    expect(mitSuivi.ls).not.toContain("reiter-lexoffice");
  });
});

describe("③ les compartiments", () => {
  it("chaque état de suivi tombe dans le bon compartiment", () => {
    const f = (x) => T.lxFach(x);
    expect(f({ status: "wartet_freigabe" })).toBe("bereit");
    expect(f({ status: "trocken" })).toBe("bereit");
    expect(f({ status: "wartet_freigabe", zurueckgezogen_am: "x" })).toBe("abgelegt");
    expect(f({ status: "wartet" })).toBe("versand");
    expect(f({ status: "fehler" })).toBe("fehler");
    expect(f({ status: "aufgegeben", lexoffice_voucher_id: VID })).toBe("fehler");   // l'erreur d'abord, même avec un voucher
    expect(f({ status: "bereits_in_lexoffice" })).toBe("bereits");
    expect(f({ status: "bereits_in_lexoffice", erledigt_am: "x" })).toBe("gesendet");
    expect(f({ status: "gesendet" })).toBe("gesendet");
    expect(f({ status: "verworfen", post_versucht: true })).toBe("abgelegt");
    expect(f({ status: "neu_unbekannt" })).toBe(null);
    expect(f(null)).toBe(null);
  });
  it("lexofficeTabDaten : nombres, noms (fiche de l'Anfrage), Teile, ordre, badge", () => {
    const d = T.lexofficeTabDaten(karteVon(ZEILEN), ANFRAGEN, { jetzt: Date.parse("2026-12-12T10:00:00Z") });
    expect(d.laedt).toBe(false);
    expect(d.zahlen).toEqual({ bereit: 3, versand: 2, fehler: 2, bereits: 1, gesendet: 3, abgelegt: 2 });
    expect(d.gesamt).toBe(13); expect(d.handlung).toBe(6);
    const n = (id) => d.faecher[id].map((e) => e.name + (e.teilNr ? " · Teil " + e.teilNr : ""));
    expect(n("bereit")).toEqual(["Testfahrer 03 · Teil 2", "Testfahrer 02", "Testfahrer 01"]);   // Belegdatum le plus récent d'abord
    expect(n("gesendet")).toEqual(["Testfahrer 08", "Testfahrer 09", "Testfahrer 03 · Teil 1"]);   // gesendet_am / erledigt_am le plus récent d'abord
    expect(n("fehler").sort()).toEqual(["Testfahrer 05", "Testfahrer 06"]);
    expect(n("abgelegt").sort()).toEqual(["Testfahrer 11", "Testfahrer 12"]);
    expect(d.faecher.bereit[0].betragText).toBe("42,40 €");
    expect(d.faecher.bereit.find((e) => e.name === "Testfahrer 01").anhaenge).toBe(2);
    expect(T.lexofficeTabDaten(null, ANFRAGEN)).toMatchObject({ laedt: true, gesamt: 0, handlung: 0 });
    // un Beleg sans Anfrage connue : la Bezeichnung, sinon « Tankbeleg »
    const ohne = T.lexofficeTabDaten(karteVon([z(99, 99, { status: "gesendet", bezeichnung: "Tankbeleg Werkstatt" }), z(98, 98, { status: "gesendet" })]), []);
    expect(ohne.faecher.gesendet.map((e) => e.name).sort()).toEqual(["Tankbeleg", "Tankbeleg Werkstatt"]);
  });
  it("les détails : date (Berlin), numéro et id du voucher ; motif en clair ; Treffer", () => {
    const g = T.lxDetails(ZEILEN[8], "gesendet");
    expect(g).toEqual([{ k: "Gesendet am", v: "11.12.2026, 16:42" }, { k: "Belegnummer", v: "TB-8c2e5a9d01", art: "mono" }, { k: "Kennung in Lexoffice", v: VID, art: "mono" }]);
    const f = T.lxDetails(ZEILEN[6], "fehler");
    expect(f[0]).toEqual({ k: "Grund", v: "Lexoffice lehnt den Beleg ab. Bitte die Angaben prüfen", art: "grund", code: "voucher:422:validation failed" });
    expect(f.map((x) => x.k)).toEqual(["Grund", "Nächster Versuch", "Versuche"]);
    // 24.12 : « erneut freigeben » n'est promis que si le bouton existe
    expect(f[1].v).toBe("keiner mehr — bitte erneut freigeben");
    expect(T.lxDetails({ status: "aufgegeben", letzter_fehler: "suche:mehrdeutig" }, "fehler")[1].v).toBe("keiner mehr — bitte in Lexoffice prüfen");
    expect(T.lxDetails({ status: "aufgegeben" }, "fehler")[0].v).toBe("Unbekannt — bitte in Lexoffice prüfen");
    karte[SCHON] = "an";
    expect(T.lxDetails(ZEILEN[7], "bereits")[0]).toEqual({ k: "In Lexoffice", v: "Bereits in Lexoffice (Nr RE-2026-0815 · 07.12.2026 · 52,40 €) — nicht erneut gesendet" });
    expect(T.zeitpunktBerlin("2026-07-01T22:30:00Z")).toBe("02.07.2026, 00:30");
    expect(T.zeitpunktBerlin("abc")).toBe(null);
  });
  it("le renvoi d'une carte : le compartiment le plus pressant", () => {
    expect(T.lxVerweis([])).toBe(null);
    expect(T.lxVerweis([ZEILEN[0]])).toEqual({ fach: "bereit", ton: "gold", text: "Wartet auf Freigabe" });
    expect(T.lxVerweis([ZEILEN[2], ZEILEN[3]])).toEqual({ fach: "bereit", ton: "gold", text: "Bereit · 1/2 Teile" });
    expect(T.lxVerweis([ZEILEN[2], { ...ZEILEN[3], status: "aufgegeben" }]).fach).toBe("fehler");
    expect(T.lxVerweis([ZEILEN[8]])).toEqual({ fach: "gesendet", ton: "gruen", text: "Gesendet" });
  });
});

describe("④ séparation", () => {
  const GESTEN = ["lexoffice-status", "lexoffice-freigeben", "lexoffice-erledigt", "lexoffice-doch-senden", "lexoffice-abgleich-block", "lexoffice-schluessel", "lexoffice-zeile"];
  it("AN : les cartes Belege ne portent que le renvoi ; l'onglet porte les gestes d'hier, une unité par ligne", async () => {
    karte[STATUS] = "an"; karte[TAB] = "an"; karte[SCHON] = "an"; karte[SCHLUESSEL] = "an";
    await L.lexofficeZeilenLaden();
    const lb = belege({ onLexoffice: () => {} });
    for (const g of GESTEN) expect(lb, g).not.toContain(`data-anker="kraftstoff.${g}"`);
    expect(lb.match(/data-anker="kraftstoff\.lexoffice-verweis"/g).length).toBe(12);
    const tab = renderToStaticMarkup(<LeitstandLexoffice lt={LT} drole="master" startKarte={L.lexofficeKarte()} />);
    expect(tab).toContain('data-kf-lx="1212"');
    // les gestes d'hier, dans l'onglet : Freigabe / Erneut (3 bereit), Angaben korrigieren (fehler sans voucher), Erneut (aufgegeben 422), « Als erledigt »
    expect(tab.match(/data-anker="kraftstoff\.lexoffice-freigeben"/g).length).toBe(5);
    expect(tab.match(/data-anker="kraftstoff\.lexoffice-erledigt"/g).length).toBe(1);
    // aucune pastille d'hier dans l'onglet (le badge de l'onglet la remplace)
    expect(tab).not.toContain('data-anker="kraftstoff.lexoffice-status"');
    // les outils d'hier, en pied de l'onglet
    expect(tab).toContain('data-anker="kraftstoff.lexoffice-abgleich-block"');
    expect(tab).toContain('data-anker="kraftstoff.lexoffice-schluessel"');
    // le Leitstand : l'onglet dans le Bereich Belege, le badge = ce qui demande un geste
    const ls = leitstand();
    expect(ls).toMatch(/data-gruppe="belege" role="tab" data-anker="kraftstoff\.reiter-lexoffice"/);
  });
  it("Kraftstoff-Manager : gestes ; Lohnbuchhaltung (lecture seule) : l'onglet sans aucun bouton", async () => {
    karte[STATUS] = "an"; karte[TAB] = "an"; karte[SCHON] = "an";
    await L.lexofficeZeilenLaden();
    const km = renderToStaticMarkup(<LeitstandLexoffice lt={LT} drole="kraftstoff" startKarte={L.lexofficeKarte()} />);
    expect(km).toContain('data-anker="kraftstoff.lexoffice-freigeben"');
    expect(km).not.toContain('data-anker="kraftstoff.lexoffice-schluessel"');   // la clé API reste GF / Admin
    const lohn = renderToStaticMarkup(<LeitstandLexoffice lt={LT} drole="lohn" startKarte={L.lexofficeKarte()} />);
    expect(lohn).not.toMatch(/class="(btn-ghost sm no-print|bst-ok)"/);
    expect(lohn).not.toContain('data-anker="kraftstoff.lexoffice-freigeben"');
    expect(lohn).not.toContain('data-anker="kraftstoff.lexoffice-tab-werkzeuge"');
  });
  it("chargement et vide : états propres, sans chiffre inventé", () => {
    karte[STATUS] = "an"; karte[TAB] = "an";
    const laedt = renderToStaticMarkup(<LeitstandLexoffice lt={LT} drole="master" />);
    expect(laedt).toContain('data-anker="kraftstoff.lexoffice-tab-laedt"');
    expect(laedt).toContain('aria-busy="true"');
    expect(laedt).not.toContain('data-anker="kraftstoff.lexoffice-tab-leer"');
    const leer = renderToStaticMarkup(<LeitstandLexoffice lt={LT} drole="master" startKarte={new Map()} />);
    expect(leer).toContain("Noch nichts für Lexoffice");
    expect(renderToStaticMarkup(<LexofficeVerweis belegId="bl-1" startKarte={new Map()} />)).toBe("");
  });
  it("source : les composants Lexoffice à gestes ne sont montés que dans LeitstandBelege (gardés) et dans l'onglet", () => {
    const dir = fileURLToPath(new URL("../components/", import.meta.url));
    const orte = {};
    for (const f of readdirSync(dir).filter((x) => x.endsWith(".jsx"))) {
      const s = readFileSync(dir + f, "utf8");
      for (const k of ["LexofficeStatus", "LexofficeAbgleich", "LexofficeSchluessel"]) if (new RegExp("<" + k + "[\\s>]").test(s)) (orte[k] = orte[k] || []).push(f);
    }
    expect(orte).toEqual({ LexofficeStatus: ["LeitstandBelege.jsx", "LeitstandLexoffice.jsx"], LexofficeAbgleich: ["LeitstandBelege.jsx", "LeitstandLexoffice.jsx"],
      LexofficeSchluessel: ["LeitstandBelege.jsx", "LeitstandLexoffice.jsx"] });
    const lb = lies("../components/LeitstandBelege.jsx");
    const zeilenMit = lb.split("\n").filter((l) => /<Lexoffice(Status|Abgleich|Schluessel) /.test(l));
    expect(zeilenMit.length).toBe(4);
    for (const l of zeilenMit) for (const teil of l.split(/(?=\{lexoffice|\{!onLexoffice)/).filter((t) => /<Lexoffice(Status|Abgleich|Schluessel) /.test(t))) expect(teil, teil.slice(0, 120)).toMatch(/!onLexoffice/);
  });
});

describe("⑤ la feuille", () => {
  it("chaque sélecteur borné sous [data-kf-lx=\"1212\"], aucun !important, aucune largeur en px", () => {
    const css = lies("../kf-lexoffice-1212.css").replace(/\/\*[\s\S]*?\*\//g, "");
    const plat = css.replace(/@media[^{]*\{/g, "").replace(/@keyframes[^{]*\{[^{}]*\{[^{}]*\}[^{}]*\{[^{}]*\}\s*\}/g, "");
    const teile = (t) => { const r = []; let tiefe = 0, a = ""; for (const c of t) { if (c === "(") tiefe++; if (c === ")") tiefe--; if (c === "," && !tiefe) { r.push(a); a = ""; } else a += c; } r.push(a); return r; };
    const sel = []; const re = /([^{}]+)\{[^{}]*\}/g; let m;
    while ((m = re.exec(plat))) for (const s of teile(m[1])) if (s.trim()) sel.push(s.trim());
    expect(sel.length).toBeGreaterThan(60);
    for (const s of sel) expect(s, s).toMatch(/^\[data-kf-lx="1212"\](\.[a-z-]+|\[data-ton="[a-z]+"\])?:not\(#kfl\)/);
    expect(css).not.toMatch(/!important/);
    expect(css).not.toMatch(/(^|[;{])\s*width:\s*\d{3,}px/);
    // la feuille n'est importée que par l'onglet et le renvoi (montés seulement sous la clé)
    expect(lies("../components/LeitstandLexoffice.jsx")).toContain('import "../kf-lexoffice-1212.css";');
    expect(lies("../components/LexofficeVerweis.jsx")).toContain('import "../kf-lexoffice-1212.css";');
  });
});
