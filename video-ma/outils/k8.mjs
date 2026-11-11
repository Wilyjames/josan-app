// Kapitel 08 — Problem & Notfall (Plan → Schicht → Problem melden / Kann nicht ; Notfall unten im Plan).
import { start } from "./cap.mjs";
const c = await start("k8", { path: "/ma/plan" }); const p = c.p;
// Standort : le navigateur de capture reçoit la permission et une position de démo (jamais affichée à l'écran).
await p.context().grantPermissions(["geolocation"]); await p.context().setGeolocation({ latitude: 52.52, longitude: 13.405 });
const karte = (t) => p.locator('[data-anker="ma-plan-karte"]', { hasText: t }).first();
const zu = () => p.locator(".mx-sheet.on .mx-x, .mx-x").filter({ visible: true }).first();
const blattEnde = async (ms) => { const d = await p.evaluate(() => { const e = document.querySelector(".mx-sd-in"); return e.scrollHeight - e.clientHeight - e.scrollTop; }); await c.scroll(d, ms, ".mx-sd-in"); };
await c.go();
// 1 · Problem melden
c.say("Etwas stimmt nicht? Öffne deine *Schicht*."); await c.wait(400); const mo = karte("heute"); await c.ring(mo, 1300, -2); await c.wait(1000);
await c.tap(mo, { nach: 1000 });
c.say("Ganz unten: *Problem auf dieser Baustelle melden*."); await blattEnde(1400);
const pb = p.getByRole("button", { name: /Problem auf dieser Baustelle melden/ }); await c.ring(pb, 1200, 2); await c.wait(700);
await c.tap(pb, { nach: 1100 });
c.say("Schreib kurz, was los ist — *Jetzt melden*."); const ta = p.locator(".mx-fld textarea").last();
await c.tap(ta, { nach: 250 }); await c.type(ta, "Zufahrt blockiert.", { cps: 22 }); await c.wait(300);
const jm = p.getByRole("button", { name: "Jetzt melden" }); await c.ring(jm, 800); await c.tap(jm, { nach: 500 });
c.say("Die *Einsatzleitung* ist sofort informiert."); c.ruhe(); await c.wait(2000);
await c.tap(zu(), { nach: 550 });
// 2 · Kann nicht
c.say("Du kannst nicht kommen? Öffne die *Schicht*."); const fr = p.locator('[data-anker="ma-plan-karte"]', { hasText: "Container am Tor 4" }).first();
await c.scroll((await fr.boundingBox()).y - 250, 1300); await c.tap(fr, { nach: 1000 });
await blattEnde(900);
c.say("Tippe auf *Kann nicht* — Einsatzleitung informieren."); const kn = p.locator(".ma-kann-nicht"); await c.ring(kn, 1300, 2); await c.wait(1000);
await c.tap(kn, { nach: 1100 });
c.say("Nenne den Grund — und tippe auf *Absagen*."); const gr = p.locator("textarea.frage-voll");
await c.tap(gr, { nach: 250 }); await c.type(gr, "Arzttermin", { cps: 22 }); await c.wait(300);
const ab = p.getByRole("button", { name: "Absagen", exact: true }); await c.ring(ab, 800); await c.tap(ab, { nach: 600 }); c.ruhe(); await c.wait(1500);
await c.tap(zu(), { nach: 550 });
// 3 · Notfall
c.say("*Notfall* steht ganz unten im Plan."); await c.scroll(await p.evaluate(() => document.documentElement.scrollHeight - innerHeight - scrollY), 1300);
const nf = p.locator(".mx-pl-foot button", { hasText: "Notfall" }); await c.ring(nf, 1200, -2); await c.wait(900); await c.tap(nf, { nach: 900 });
c.say("Im Zweifel immer zuerst *112*."); await c.ring(p.locator('[data-anker="mitarbeiter-notfall"] a[href="tel:112"]'), 1600); c.ruhe(); await c.wait(2600);
c.say("*Meinen Standort senden* hilft der Einsatzleitung."); const st = p.getByRole("button", { name: /Meinen Standort senden/ }); await c.ring(st, 1100); await c.wait(600);
await c.tap(st, { nach: 700 }); c.ruhe(); await c.wait(2200);
await c.end();
