import { start, S } from "./cap.mjs"; import { seedTeam } from "./seed.mjs";
const c = await start("k3", { path: "/ma/chat", vor: seedTeam, args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"], permissions: ["microphone"] }); const p = c.p;
p.on("filechooser", (fc) => fc.setFiles(S + "assets/Foto-Absperrung.jpg").catch(() => {}));
const row = (t) => p.locator("button.mx-trow", { hasText: t }).first();
await c.go();
c.say("Im *Team* laufen alle Nachrichten zusammen."); await c.wait(500); await c.ring(p.locator('[data-anker="ma-tab-chat"]'), 1500); await c.wait(1900);
c.say("Die grüne Zahl zeigt *ungelesene* Nachrichten."); await c.zoomAuf(row("BS-014 Nordring"), 1.22); await c.wait(700); await c.ring(row("BS-014 Nordring"), 1400, -2); await c.wait(1500);
await c.tap(row("BS-014 Nordring"), { nach: 500 }); c.zoomAus(); await c.wait(900);
c.say("Im *Baustellen-Chat* liest du, was dein Team schreibt."); c.ruhe(); await c.wait(2600);
// réagir
c.say("Lange drücken: mit einem *Emoji* reagieren.");
await c.lang(p.locator('[data-anker="ma-team-b1.nachricht.v-bs014-4"] .mx-bb'), 800); await c.wait(700);
await c.tap(p.locator(".rk-leiste button.rk-wahl").first(), { nach: 1300 });
// écrire
c.say("Unten schreibst du deine *Antwort* — und sendest."); const inp = p.getByPlaceholder("Nachricht");
await c.tap(inp, { nach: 300 }); await c.type(inp, "Ich bringe eins aus dem Fahrzeug mit."); await c.wait(300);
await c.tap(p.getByLabel("Senden"), { nach: 1500 });
// photo
c.say("Foto oder Datei? Tippe auf die *Büroklammer*."); await c.ring(p.getByLabel("Anhängen"), 1400); await c.wait(900);
await c.tap(p.getByLabel("Anhängen"), { nach: 1300 });
await c.tap(p.getByLabel("Senden"), { nach: 900 }); c.ruhe(); await c.wait(1500);
// retour, Abteilung
await c.tap(p.getByLabel("Zurück").first(), { nach: 900 });
c.say("Frage ans Büro? Schreib direkt an die *Abteilung*.");
const el = p.locator("button.mx-row", { hasText: "Einsatzleitung" }).first(); const yb = (await el.boundingBox()).y; await c.scroll(yb - 420, 1500); await c.ring(el, 1400, -2); await c.wait(900);
await c.tap(el, { nach: 1100 });
const inp2 = p.getByPlaceholder("Nachricht"); await c.tap(inp2, { nach: 250 }); await c.type(inp2, "Wo hole ich das Signalhorn ab?"); await c.tap(p.getByLabel("Senden"), { nach: 1100 });
// Sprachnachricht (même fil)
c.say("Keine Hand frei? Nimm eine *Sprachnachricht* auf.");
await c.tap(p.getByLabel("Alle Funktionen"), { nach: 1000 });
const mic = p.getByLabel("Sprachnachricht aufnehmen"); await c.ring(mic, 1200); await c.wait(700); await c.tap(mic, { nach: 500 });
for (let i = 1; i <= 3; i++) { await p.clock.setFixedTime(new Date(Date.parse("2026-11-09T07:30:00+01:00") + i * 1000)); await c.wait(850); }
c.say("Anhören — und mit dem Pfeil *senden*.");
await c.tap(p.getByLabel("Stopp und anhören"), { nach: 900 }); const sb = p.getByLabel("Sprachnachricht senden"); await c.ring(sb, 1700); const q = await sb.boundingBox(); await c.move(q.x + q.width / 2, q.y + q.height / 2); await c.wait(1900);
await c.tap(p.getByLabel("Verwerfen"), { nach: 500 });
// Gruppe
await c.tap(p.getByRole("button", { name: /Zurück/ }).first(), { nach: 800 });
if (await p.getByLabel("Zurück").count()) await c.tap(p.getByLabel("Zurück").first(), { nach: 800 });
c.say("In *Gruppen* bestätigst du: „Gelesen & verstanden“.");
const gr = row("Unterweisung Gleisbereich"); const yg = (await gr.boundingBox()).y; await c.scroll(yg - 380 - await p.evaluate(() => window.scrollY) + await p.evaluate(() => window.scrollY), 1000); await c.tap(gr, { nach: 1300 });
const gv = p.getByRole("button", { name: "Gelesen & verstanden" }).first(); await c.ring(gv, 1200); await c.wait(800); await c.tap(gv, { nach: 1500 }); c.ruhe(); await c.wait(500);
// Anträge (über Team)
await c.tap(p.getByLabel("Zurück").first(), { nach: 900 }); await c.scroll(-(await p.evaluate(() => window.scrollY)), 900);
const knopf = p.locator('[data-anker="ma-team-b1.antraege"]'); const blatt = (t) => p.locator(".mx-sheet.on button", { hasText: t }).first();
c.say("Oben im Team: *Antrag stellen* — Urlaub, krank, Belege."); await c.ring(knopf, 1500); await c.wait(1300); await c.tap(knopf, { nach: 1300 }); c.ruhe(); await c.wait(2300);
c.say("Antrag wählen, ausfüllen und *senden*."); await c.tap(blatt("Urlaub & Abwesenheit"), { nach: 1300 });
const ub = p.locator(".mx-q-ub"); const dat = ub.locator("input[type=date]");
const datum = async (loc, iso) => { await c.tap(loc, { klick: false, nach: 250 }); await loc.fill(iso); await loc.blur(); await c.wait(650); };
await datum(dat.nth(0), "2026-12-21"); await datum(dat.nth(1), "2026-12-23");
const sendenU = ub.getByRole("button", { name: "Urlaub beantragen" }); await c.ring(sendenU, 1200); await c.wait(900); await c.tap(sendenU, { nach: 1900 }); c.ruhe(); await c.wait(600);
await c.end();
