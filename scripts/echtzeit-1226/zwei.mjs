// ZWEI GERÄTE (Z4, 26.12.2026, Ordre des Chefs « Echtzeit für alle Profile ») — eines schreibt, eines oder mehrere schauen zu, ohne neu zu laden ; gemessen vom Ja des Servers bis zum Bild (Text)
// oder, wo der Schirm eine Liste neu rechnet, bis zur neuen Lesung seiner Tür. Mehr als 3 s oder nie : FEHLT.  Erfundene Welt, nichts verlässt die Maschine.
//  KARTE=… DIST=… BANK_TMP=… [BREITE=390] [SCHLUESSEL=aus] node scripts/echtzeit-1226/zwei.mjs <bericht.json> [name,name]
import fs from "node:fs"; import { weltMitEchtzeit, KONTEN } from "./geraete.mjs";
const [aus = "zwei.json", nur = ""] = process.argv.slice(2), B = Number(process.env.BREITE) || 1440, FRIST = 9000, L = {};
const w = await weltMitEchtzeit({ an: process.env.SCHLUESSEL !== "aus" }), un = (() => { let n = Date.now() % 1e6; return () => String(++n); })();
const G = new Map(), geraet = async (drole, weg, tu = null) => { let s = G.get(drole); if (!s) { s = await w.auf({ drole, breite: drole === "mitarbeiter" ? 390 : B }); G.set(drole, s); } if (weg) { await s.geh(weg); await s.ruhig(20000, 1500); } if (tu) await tu(s); return s; };
const zu = async (...d) => { for (const x of d.length ? d : [...G.keys()]) if (G.has(x)) { await G.get(x).ab(); G.delete(x); } };
const text = (s, t) => w.warte(() => s.page.evaluate((x) => document.body.innerText.includes(x), t), FRIST), ohne = (s, t) => w.warte(() => s.page.evaluate((x) => !document.body.innerText.includes(x), t), FRIST);
const tuer = (s, muster) => { const da = s.rufe.some((x) => muster.test(x[1])), n = s.rufe.length; return { da, neu: () => w.warte(() => s.rufe.slice(n).some((x) => muster.test(x[1])), FRIST) }; };
const klick = async (s, t) => { const l = s.page.getByText(t, { exact: false }).last(); if (await l.count()) { await l.click({ timeout: 5000 }).catch(() => {}); await s.ruhig(6000, 500); } };
const maTeam = async (s) => { await s.page.locator('[data-anker="ma-tab-chat"]').first().dispatchEvent("click"); await s.ruhig(8000, 700); }, chats = async (s) => { await klick(s, "Alle Chats zeigen"); };
const id = (d) => KONTEN.find((k) => k.drole === d).id;
/** ergebnis : { wer: ms|null } */
const zeile = async (name, f) => {
  if (nur && !nur.split(",").some((x) => name.startsWith(x))) return;
  let r; try { r = await f(); } catch (e) { r = { fehler: String(e && e.message).slice(0, 220) }; }
  L[name] = r; const v = Object.entries(r).filter(([k]) => k !== "fehler"), gut = !r.fehler && v.every(([, x]) => typeof x === "number" && x <= 3000); console.log(gut ? "ok   " : "FEHLT", name, JSON.stringify(r)); fs.writeFileSync(aus, JSON.stringify(L, null, 1));
};
const beide = async (o) => Object.fromEntries(await Promise.all(Object.entries(o).map(async ([k, p]) => [k, await p])));

// ── Team ──
if (!nur || /Team/.test(nur)) {
  const a = await geraet("chefin", "/msgs", chats), b = await geraet("einsatzleiter", "/msgs", chats), m = await geraet("mitarbeiter", null, maTeam); let t, mid, umf; const name = "Bankgruppe " + un();
  t = "Alle " + un(); await zeile("Team · Nachricht an alle", async () => { await a.tuer("team_alle_senden", { p_id: a.konto.id + "-" + un(), p_text: t }); return beide({ mitarbeiter: text(m, t) }); });
  let g; await zeile("Team · neue Gruppe", async () => { g = await a.tuer("team_gruppe_anlegen", { p_name: name, p_typ: "projekt", p_mitglieder: [b.konto.id, m.konto.id] }); return beide({ einsatzleiter: text(b, name), mitarbeiter: text(m, name) }); });
  await klick(b, name); await klick(m, name);
  t = "Gruppentext " + un(); mid = a.konto.id + "-" + Date.now(); await zeile("Team · Nachricht in der Gruppe", async () => { await a.tuer("team_gruppe_senden", { p_gruppe: g, p_id: mid, p_text: t }); return beide({ einsatzleiter: text(b, t), mitarbeiter: text(m, t) }); });
  const f = "Frage " + un() + "?"; umf = "umf" + Date.now(); await zeile("Team · Umfrage in der Gruppe", async () => { await a.tuer("dispo_chat_umfrage_anlegen", { p_faden: "team:gruppe:" + g, p_id: umf, p_frage: f, p_optionen: ["Ja klar", "Eher nicht"] }); return beide({ einsatzleiter: text(b, f), mitarbeiter: text(m, f) }); });
  await zeile("Team · Stimme vom Telefon", async () => { const x = tuer(b, /dispo_chat_umfragen_lesen/); await m.page.getByText("Ja klar").last().click({ timeout: 5000 }); return beide({ einsatzleiter: x.neu(), mitarbeiter: text(m, "1 Person hat abgestimmt") }); });
  if (process.env.BILD) for (const [k, s] of [["b", b], ["m", m]]) await s.page.screenshot({ path: `${process.env.BILD}/umfrage-${k}-${B}.png` });
  const n2 = "Umbenannt " + un(); await zeile("Team · Gruppe umbenannt", async () => { await a.tuer("team_gruppe_umbenennen", { p_gruppe: g, p_name: n2 }); return beide({ einsatzleiter: text(b, n2), mitarbeiter: text(m, n2) }); });
  await zeile("Team · Nachricht zurückgezogen", async () => { await a.tuer("team_gruppe_zurueckziehen", { p_id: mid }); return beide({ einsatzleiter: ohne(b, t), mitarbeiter: ohne(m, t) }); });
  t = "Dispo intern " + un(); await zeile("Team · Nachricht im Büro-Chat", async () => { await a.tuer("dispo_gruppe_senden", { p_id: a.konto.id + "-d" + un(), p_inhalt: { text: t } }); return beide({ einsatzleiter: text(b, t) }); });
  await m.page.getByRole("button", { name: "Zurück" }).first().click({ timeout: 4000 }).catch(() => {}); await m.ruhig(4000, 500); await klick(m, "Für dich");
  const anf = "anf" + Date.now(), dok = "Meldeschein " + un(); await zeile("Team · Anfrage an die Person", async () => { await a.tuer("team_anforderung_stellen", { p_id: anf, p_typ: "dokument_anfordern", p_frist: new Date(Date.now() + 5 * 36e5).toISOString(), p_an: [m.konto.id], p_details: { dokument: dok } }); return beide({ mitarbeiter: text(m, dok) }); });
  await zeile("Team · Antwort der Person", async () => { const x = tuer(b, /team_anforderung|team_buendel/); await m.tuer("team_anforderung_antworten", { p_id: anf, p_antwort: { text: "liegt bei" } }); return beide({ einsatzleiter: x.neu(), mitarbeiter: ohne(m, dok) }); });
  await zu();
}
/** Ein Schirm, eine Tür : [Name, Profile die zuschauen, Weg, Muster der Tür, Geste, (s) => Unterseite öffnen] */
const sql = (x, a) => () => w.q(x, a), heute = new Date().toISOString().slice(0, 10);
const TUEREN = [
  ["Zwilling · Selbstständigkeit gestellt", ["master", "chefin"], "/zwilling_regler", /zwilling_selbststaendigkeit|zwilling_schirm_steuerung|zwilling_regler_lesen|pult/, (a) => a.tuer("zwilling_selbststaendigkeit_setzen", { p_stufe: 2, p_domaene: "planung", p_grund: "Bank" })],
  ["Zwilling · Auftrag angelegt", ["master", "einsatzleiter"], "/mein_zwilling", /zwilling_(auftraege|schirm_mein|mein)|planspiel_buendel/, sql("insert into public.zwilling_auftraege select * from public.zwilling_auftraege where false") && null],
  ["Einstellung · Standardwert", ["master", "fuhrpark"], "/fzliste", /standardwerte_lesen/, (a) => a.tuer("standardwert_setzen", { p_schluessel: "kilometer", p_wert: 0.31 })],
  ["Lohn · Auszahlung bestätigt", ["lohn", "master"], "/lohnmonat", /lohn_auszahlungen_lesen/, sql("insert into public.lohn_auszahlungen select * from public.lohn_auszahlungen where false") && null],
  ["Durchführung · Status der Person", ["einsatzleiter", "teamleiter"], "/antr", /ma_checkin_status/, null],
].filter((x) => x[4]);
for (const [name, wer, weg, muster, geste] of TUEREN) await zeile(name, async () => { const a = await geraet("chefin", "/lage"), r = {}, x = {}; for (const d of wer) x[d] = tuer(d === "chefin" ? await geraet(d, weg) : await geraet(d, weg), muster); await geste(a); await Promise.all(wer.map(async (d) => { r[d] = x[d].da ? await x[d].neu() : "liest es nicht"; })); await zu(...wer); return r; });
const schlecht = Object.entries(L).filter(([, r]) => r.fehler || Object.values(r).some((x) => typeof x !== "number" || x > 3000)); console.log(schlecht.length ? `${schlecht.length} FEHLEN` : `alle ${Object.keys(L).length} Zeilen unter 3 s`);
await w.zu(); process.exit(schlecht.length ? 1 : 0);
