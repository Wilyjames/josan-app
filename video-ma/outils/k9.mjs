// Kapitel 09 — Konto & Handy (Konto-Menü, Profil · Anzeige, Benachrichtigungen, Wecker .ics, Kein Netz).
import { start } from "./cap.mjs";
const c = await start("k9", { path: "/ma/plan" }); const p = c.p;
const dl = []; p.on("download", (d) => dl.push(d.suggestedFilename()));
const tab = (t) => p.locator(`[data-anker="ma-tab-${t}"]`);
await c.go();
// 1 · Konto-Menü
c.say("Oben rechts öffnest du dein *Konto*."); await c.wait(500); const av = p.locator('[data-anker="ma-kopf-menu"]'); await c.ring(av, 1400); await c.wait(1300);
await c.tap(av, { nach: 1000 });
c.say("Hier: *Profil*, Tutorial, Suchen und Abmelden."); c.ruhe(); await c.wait(2500);
const pr = p.locator('[data-anker="ma-avatar"]'); await c.ring(pr, 1100, -2); await c.wait(600); await c.tap(pr, { nach: 500 });
// 2 · Profil → Anzeige
c.say("Im Profil pflegst du Foto, Daten und *Anzeige*."); c.ruhe(); await p.getByText("Foto ändern").first().waitFor({ timeout: 15000 }); await c.wait(2200);
const dk = p.getByRole("button", { name: "Dunkel", exact: true }); await c.scroll((await dk.boundingBox()).y - 330, 1900);
c.say("*Hell oder dunkel* — nur auf diesem Gerät."); await c.ring(dk, 1200); await c.wait(900); await c.tap(dk, { nach: 1700 });
await c.tap(p.getByRole("button", { name: "Hell", exact: true }), { nach: 1100 });
// 3 · Benachrichtigungen (Team)
await c.tap(tab("chat"), { nach: 1500 });
c.say("*Benachrichtigungen aus*? Tippe auf Einschalten."); const ein = p.getByRole("button", { name: "Einschalten" }).first(); await c.ring(ein, 1400); await c.wait(1100);
await c.tap(ein, { nach: 600 }); c.ruhe(); await c.wait(2000);
// 4 · Plan unten : Push, Wecker
await c.tap(tab("plan"), { nach: 1300 });
c.say("Unten im Plan steht jetzt: *Push ist aktiv*."); await c.scroll(await p.evaluate(() => document.documentElement.scrollHeight - innerHeight), 1900);
await c.ring(p.locator('[data-anker="ma-plan.push"]'), 1500, -2); c.ruhe(); await c.wait(1900);
c.say("*Wecker laden (.ics)*: Schichten in deinen Kalender."); const we = p.locator('[data-anker="ma-plan.wecker"]'); await c.ring(we, 1200, -2); await c.wait(800);
await c.tap(we, { nach: 700 }); c.ruhe(); await c.wait(1900);
// 5 · Kein Netz
await c.scroll(-(await p.evaluate(() => scrollY)), 1500);
await p.context().setOffline(true);
c.say("*Kein Netz*? Deine Eingaben werden gespeichert."); await p.getByText("Kein Netz").first().waitFor({ timeout: 8000 }); c.ruhe(); await c.wait(3000);
c.say("Du siehst die *zuletzt geladenen* Daten."); await c.wait(2700);
await p.context().setOffline(false); await c.wait(1300);
const r = await c.end(); console.log("download:", dl.join(", "));
