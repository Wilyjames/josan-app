const { chromium } = require("playwright");
(async () => {
  const br = await chromium.launch();
  const p = await br.newPage({ viewport: { width: 1440, height: 900 } });
  p.on("pageerror", (e) => console.log("ERR", e.message.slice(0, 200)));
  await p.goto("http://localhost:5231/?dev=dispo&welt=komm");
  await p.waitForTimeout(8000);
  await p.getByText("Geschäftsführung", { exact: true }).first().click();
  await p.waitForTimeout(6000);
  await p.evaluate(() => document.querySelector('.side [data-view="showroom"]').click());
  await p.waitForTimeout(4000);
  const ouvert = await p.evaluate(() => { const r = [...document.querySelectorAll('#clist .row')].find((x) => /Ganzes Team|Dispo/.test(x.textContent)); if (!r) return null; r.click(); return r.textContent.trim().slice(0, 30); });
  console.log("fil ouvert :", ouvert);
  await p.waitForTimeout(2500);
  await p.evaluate(() => document.querySelector('#chead [data-anker="team.kopf.menue"]').click());
  await p.waitForTimeout(800);
  console.log("menu :", await p.evaluate(() => [...document.querySelectorAll('[role=menu] button, .menu button')].map((b) => b.textContent.trim()).join(" | ")));
  const clic = await p.evaluate(() => { const b = [...document.querySelectorAll('[role=menu] button, .menu button')].find((x) => /Gruppenbild|Name/.test(x.textContent)); if (!b) return false; b.click(); return true; });
  console.log("entrée cliquée :", clic);
  await p.waitForTimeout(1500);
  console.log("fenêtre :", await p.evaluate(() => { const f = document.querySelector('[data-anker="team.dispogruppe.fenster"]'); return f ? f.getAttribute("aria-label") + " · champs " + f.querySelectorAll("input").length : "ABSENTE"; }));
  await p.screenshot({ path: "/tmp/claude-0/-home-user-josan-app/594d0747-c264-5e3f-adaf-a98ada93a842/scratchpad/shots/gruppe-fenster.png" });
  // renommer
  await p.fill('#dg-name', "Ganzes Team Josan");
  await p.fill('#dg-text', "Alle Dispo-Konten");
  await p.evaluate(() => document.querySelector('[data-anker="team.dispogruppe.speichern"]').click());
  await p.waitForTimeout(2500);
  console.log("titre du fil :", await p.evaluate(() => document.querySelector('#chead .km-min0 b')?.textContent));
  console.log("ligne de la liste :", await p.evaluate(() => [...document.querySelectorAll('#clist .row .nm')].map((e) => e.textContent.trim()).slice(0, 6).join(" | ")));
  // la PHOTO : on repasse par la fenêtre et on charge un vrai PNG
  await p.evaluate(() => document.querySelector('#chead [data-anker="team.kopf.menue"]').click());
  await p.waitForTimeout(700);
  await p.evaluate(() => { const b = [...document.querySelectorAll('[role=menu] button, .menu button')].find((x) => /Gruppenbild/.test(x.textContent)); b && b.click(); });
  await p.waitForTimeout(1200);
  await p.setInputFiles('[data-anker="team.dispogruppe.bild"]', { name: "logo.png", mimeType: "image/png",
    buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAJklEQVR42mNkYPhfz0AEYBxVSF+FjAxkKmQcVUhfhYwMZCpkHFUIAHWgC/mn2U8sAAAAAElFTkSuQmCC", "base64") });
  await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelector('[data-anker="team.dispogruppe.speichern"]').click());
  await p.waitForTimeout(2500);
  console.log("photo dans l'en-tête :", await p.evaluate(() => { const a = document.querySelector('#chead .who .av'); return a ? (a.className + " | " + (getComputedStyle(a).backgroundImage || "").slice(0, 28)) : "ABSENT"; }));
  console.log("photo dans la liste :", await p.evaluate(() => { const r = [...document.querySelectorAll('#clist .row')].find((x) => /Ganzes Team Josan/.test(x.textContent)); const a = r && r.querySelector('.av'); return a ? (a.className + " | " + (getComputedStyle(a).backgroundImage || "").slice(0, 28)) : "ABSENT"; }));
  await p.screenshot({ path: "/tmp/claude-0/-home-user-josan-app/594d0747-c264-5e3f-adaf-a98ada93a842/scratchpad/shots/gruppe-apres.png" });
  await br.close();
})();
