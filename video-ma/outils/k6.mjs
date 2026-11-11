// Kapitel 06 · Urlaub & Anträge — Team › « Antrag stellen » : Urlaub, Status unter « Für dich › Gesendet », Krankmeldung mit AU-Foto.
import { start, S } from "./cap.mjs";
const c = await start("k6", { path: "/ma/chat" }); const p = c.p;
p.on("filechooser", (fc) => fc.setFiles(S + "assets/AU-Muster.jpg").catch(() => {}));
// champ date natif : le sélecteur du système n'existe pas hors téléphone — le doigt touche le champ, la valeur est saisie dans le champ réel
const datum = async (loc, iso) => { await c.tap(loc, { klick: false, nach: 250 }); await loc.fill(iso); await loc.blur(); await c.wait(750); };
const knopf = p.locator('[data-anker="ma-team-b1.antraege"]');
const blatt = (t) => p.locator(".mx-sheet.on button", { hasText: t }).first();
await c.go();
c.say("Urlaub oder krank? Tippe auf *Antrag stellen*."); await c.wait(600); await c.ring(knopf, 1500); await c.wait(1500);
await c.tap(knopf, { nach: 1200 });
c.say("Hier wählst du *Urlaub & Abwesenheit*."); await c.ring(blatt("Urlaub & Abwesenheit"), 1300, -2); await c.wait(1500);
await c.tap(blatt("Urlaub & Abwesenheit"), { nach: 1300 });
// Urlaub
const ub = p.locator(".mx-q-ub"); const dat = ub.locator("input[type=date]");
c.say("Art *Urlaub* — dann Von und Bis eintragen."); await c.ring(ub.getByRole("button", { name: "Urlaub", exact: true }), 1200, -2); await c.wait(1300);
await datum(dat.nth(0), "2026-12-21"); await datum(dat.nth(1), "2026-12-23"); c.ruhe(); await c.wait(600);
c.say("Tage stimmen? Dann *Urlaub beantragen*."); const senden = ub.getByRole("button", { name: "Urlaub beantragen" }); await c.ring(senden, 1300); await c.wait(1300);
await c.tap(senden, { nach: 1700 });
// Status
c.say("Den Status siehst du unter *Für dich › Gesendet*.");
await c.tap(p.locator("button", { hasText: /^Für dich/ }), { nach: 1000 });
await c.tap(p.locator("button", { hasText: /^Gesendet/ }), { nach: 900 }); c.ruhe(); await c.wait(900);
c.say("Der Balken zeigt: Gesendet bis *Genehmigt*."); const eintr = p.locator("button.mx-sub");
await c.ring(eintr.nth(0).locator(".mx-steps2"), 1300, 6); await c.wait(1500); await c.ring(eintr.nth(1).locator(".mx-steps2"), 1400, 6); await c.wait(1700);
// Krankmeldung
c.say("Krank? Wieder *Antrag stellen* — Krankmeldung.");
await c.tap(knopf, { nach: 1100 }); await c.ring(blatt("Krankmeldung"), 1100, -2); await c.wait(1000);
await c.tap(blatt("Krankmeldung"), { nach: 1200 });
const kd = p.locator(".mx-sheet.on input[type=date]");
await datum(kd.nth(0), "2026-11-09"); await datum(kd.nth(1), "2026-11-11");
c.say("Foto vom Attest: tippe auf *AU fotografieren*."); const au = p.locator(".mx-sheet.on label.mx-file"); await c.ring(au, 1400, -2); await c.wait(1300);
await c.tap(au, { nach: 1300 });
c.say("*Krankmeldung senden* — gute Besserung!"); const ks = p.getByRole("button", { name: "Krankmeldung senden" }); await c.ring(ks, 1200); await c.wait(1100);
await c.tap(ks, { nach: 1500 });
const neu = p.locator("button.mx-sub", { hasText: "Krankmeldung" }).first(); const yn = (await neu.boundingBox()).y; await c.scroll(Math.round(yn - 330), 900); c.ruhe(); await c.ring(neu, 1300, -4); await c.wait(1600);
await c.end();
