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
/** Die Tür ruht : 4 s keine Lesung mehr (sonst zählte eine späte erste Lesung als Antwort). */
const still = async (s, muster) => { for (let n = -1, i = 0; i < 12; i++) { const z = s.rufe.filter((x) => muster.test(x[1])).length; if (z === n) return; n = z; await new Promise((f) => setTimeout(f, 4000)); } };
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
  if (B < 700) await geraet("einsatzleiter", "/msgs", chats);   // am Telefon steht nach einem Faden nicht mehr die Liste da
  t = "Dispo intern " + un(); await zeile("Team · Nachricht im Büro-Chat", async () => { await a.tuer("dispo_gruppe_senden", { p_id: a.konto.id + "-d" + un(), p_inhalt: { text: t } }); return beide({ einsatzleiter: text(b, t) }); });
  await m.page.getByRole("button", { name: "Zurück" }).first().click({ timeout: 4000 }).catch(() => {}); await m.ruhig(4000, 500); await klick(m, "Für dich");
  const anf = "anf" + Date.now(), dok = "Meldeschein " + un(); await zeile("Team · Anfrage an die Person", async () => { await a.tuer("team_anforderung_stellen", { p_id: anf, p_typ: "dokument_anfordern", p_frist: new Date(Date.now() + 5 * 36e5).toISOString(), p_an: [m.konto.id], p_details: { dokument: dok } }); return beide({ mitarbeiter: text(m, dok) }); });
  await zeile("Team · Antwort der Person", async () => { const x = tuer(b, /team_anforderung|team_buendel/); await m.tuer("team_anforderung_antworten", { p_id: anf, p_antwort: { text: "liegt bei" } }); return beide({ einsatzleiter: x.neu(), mitarbeiter: ohne(m, dok) }); });
  await zu();
}
/** Ein Schirm schaut zu : das Bild wechselt (oder zeigt `zeigt`), ohne neu zu laden ; danach steht dort dasselbe wie nach einem frischen Öffnen, wenn `frisch`. */
const inhalt = (s) => s.page.evaluate(() => (document.querySelector(".content") || document.body).innerText.replace(/\s+/g, " "));
const enno = (await w.q("select id from public.profiles where mitarbeiter_id = 'enno-sandmark'"))[0].id, nr = un();
const S = [
  ["Zwilling · Stufe gestellt (Steuerung)", "/zwilling_regler", ["chefin", "einsatzleiter"], (a) => a.tuer("zwilling_selbststaendigkeit_setzen", { p_stufe: 2, p_domaene: null, p_grund: "Bank" }), /Planung \d+ Abl[^ ]+ als Vorschlag/, null, "master"],
  ["Relais · Frage an eine Abteilung", "/lage", ["einsatzleiter"], (a) => a.tuer("josan_relais_stellen", { p_id: "assistent-relais:" + nr, p_an_profil: "einsatzleiter", p_frage: `Passt Donnerstag ${nr}?`, p_von_label: "Geschäftsführung" }), `Passt Donnerstag ${nr}?`],
  ["Relais · Antwort zurück", "/lage", ["chefin"], async () => (await geraet("einsatzleiter", "/lage")).tuer("josan_relais_beantworten", { p_id: "assistent-relais:" + nr, p_antwort: `Ja, passt ${nr}` }), `Ja, passt ${nr}`],
  ["Durchführung · Status der Person", "/antr", ["einsatzleiter", "chefin"], () => w.q("insert into public.ma_checkin_status (profile_id, zuweisung_ref, mitarbeiter_id, baustelle, start_am, unterwegs_am, updated_at) values ($1, $2, 'enno-sandmark', 'Musterstadt Gbf', now(), now(), now())", [enno, `21.12-27.12.26:0:5:enno-${nr}`]), "STATUS DER MITARBEITER (1)"],
  ["Personal · PSA ausgegeben", "/psakleidung", ["verwaltung", "chefin"], () => w.q("insert into public.psa_ausgaben (mitarbeiter_id, artikel_name, menge, ausgegeben_am) values ('enno-sandmark', $1, 1, now())", ["Helm " + nr]), "Helm " + nr],
  ["Lohn · Arbeitsunfall im Verbandbuch", "/lohnauto", ["lohn", "chefin"], () => w.q("insert into public.arbeitsunfaelle (id, profil, ma_id, ma_name, unfall_am, baustelle, hergang, koerperteil, erste_hilfe, arbeitsunfaehig) values (gen_random_uuid(), $1, 'enno-sandmark', 'Enno Sandmark', now(), $2, 'Probe', 'Hand', true, false)", [enno, "Bau " + nr]), "Bau " + nr, (s) => klick(s, "Büro")],
  ["Protokoll · Bautagebuch der Baustelle", "/dokumentation", ["chefin", "einsatzleiter"], (a) => w.q("insert into public.bautagebuch_eintraege (id, baustelle, baustelle_schluessel, tag, week_tag, block, tag_index, leistung, verfasser_profil, verfasser_rolle) values (gen_random_uuid(), 'Musterstadt Gbf', 'musterstadt gbf', current_date, '21.12-27.12.26', 0, 5, $2, $1, 'buero')", [a.konto.id, "Leistung " + nr]), "Leistung " + nr],
  ["Tagesbericht · ein Tag geschrieben", "/tagesberichte_team", ["chefin", "master"], (a) => w.q("insert into public.tagesbericht_tage (profil_id, datum, status, geplant) select id, current_date - 2, 'buero', 'Bank' from public.profiles where drole = 'lohn' on conflict do nothing"), null],
  ["Lohn · Auszahlung bestätigt (Entscheidungen)", "/entscheidungen", ["master"], (a) => w.q("insert into public.lohn_auszahlungen (monat, person, bezahlt_am, bestaetigt_von, bestaetigt_name) values (to_char(current_date - interval '1 month', 'YYYY-MM'), 'enno-sandmark', current_date, $1, 'Bank')", [a.konto.id]), { tuer: /lohn_auszahlungen_lesen/ }],
  ["Lohn · Auszahlung bestätigt (Mein Zwilling)", "/mein_zwilling", ["lohn"], (a) => w.q("insert into public.lohn_auszahlungen (monat, person, bezahlt_am, bestaetigt_von, bestaetigt_name) values (to_char(current_date - interval '1 month', 'YYYY-MM'), 'bank-person', current_date, $1, 'Bank')", [a.konto.id]), { tuer: /lohn_auszahlungen_lesen/ }],
  ["Kraftstoff · Beleg wechselt den Stand", "/fuel", ["kraftstoff", "chefin"], () => w.q("insert into public.kraftstoff_lexoffice_belege (beleg_id, voucher_nummer, beleg_datum) values ($1, 'TB-' || substr(md5($1), 1, 12), current_date)", ["bank-" + nr]), { tuer: /kraftstoff_lexoffice_belege/ }],
  ["Tagesbericht · Ablauf umbenannt", "/tagesberichte_team", ["chefin", "master"], () => w.q("update public.tagesbericht_ablaeufe set name = $1 where id = (select id from public.tagesbericht_ablaeufe order by id limit 1)", ["Ablauf " + nr]), "Ablauf " + nr, async (s) => { await s.page.locator('[data-anker="zentrale.tagesbericht.ablauf"]').first().click(); await s.ruhig(20000, 3000); await klick(s, "Expertenansicht"); }],
];
for (const [name, weg, wer, geste, zeigt, auf, von] of S) await zeile(name, async () => {
  const schreibt = await geraet(von ? von : wer.includes("master") || !wer.includes("chefin") ? "chefin" : "master", "/lage"), r = {}, vor = {}, x = {};
  const schauen = wer.filter((d) => d !== schreibt.konto.drole); for (const d of schauen) { const s = await geraet(d, weg, auf); vor[d] = await inhalt(s); if (zeigt && zeigt.tuer) { await w.warte(() => s.rufe.some((y) => zeigt.tuer.test(y[1])), 30000); await still(s, zeigt.tuer); } else await s.ruhig(12000, 3000); vor[d] = await inhalt(s); if (zeigt && (zeigt instanceof RegExp ? zeigt.test(vor[d]) : typeof zeigt === "string" && vor[d].includes(zeigt))) throw new Error("stand schon da : " + d); }
  for (const d of schauen) if (zeigt && zeigt.tuer) x[d] = tuer(G.get(d), zeigt.tuer);
  await geste(schreibt); await Promise.all(schauen.map(async (d) => { const s = G.get(d); r[d] = x[d] ? (x[d].da ? await x[d].neu() : "liest es nicht") : await w.warte(async () => { const n = await inhalt(s); return zeigt ? (zeigt instanceof RegExp ? zeigt.test(n) : n.includes(zeigt)) : n !== vor[d]; }, FRIST); })); await zu(...schauen); return r;
});
const schlecht = Object.entries(L).filter(([, r]) => r.fehler || Object.values(r).some((x) => typeof x !== "number" || x > 3000)); console.log(schlecht.length ? `${schlecht.length} FEHLEN` : `alle ${Object.keys(L).length} Zeilen unter 3 s`);
await w.zu(); process.exit(schlecht.length ? 1 : 0);
