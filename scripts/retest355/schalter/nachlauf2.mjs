#!/usr/bin/env node
// RETEST 3.5.5 · R7 Nachlauf 2 (Koordinator #19 6486966121 / 6487365337): Büro-MA mit Lohnfeldern anlegen, bis zu 120 s warten,
// Zeitleiste der schreibenden Requests (t+ms ab dem Klick, Methode, Pfad/RPC-Name, Status, NUR Schlüsselname, keine Werte/Köpfe),
// genauer Wortlaut jeder Meldung, danach Fiche + Stundenlohn « gilt ab » nach Neuladen. Rolle: RETEST355_ROLLE=master|lohn. Nichts gelöscht.
process.env.RETEST354_BELEG ||= "/tmp/retest355-nachlauf2";
process.env.RETEST354_ZIEL ||= "staging";
const ROLLE = process.env.RETEST355_ROLLE || "master";
const { sitzung, ende, knopf, meldungen, geh } = await import("../../retest354/tuer.mjs");
const B = await import("../../retest354/buero.mjs");
const uhr = new Date().toISOString().slice(11, 16).replace(":", "");
const NAME = process.env.RETEST355_NAME || `RETEST 3.5.5 ${ROLLE === "lohn" ? "Lohn" : "Master"}-${uhr}`;
const WARTE_MS = Number(process.env.RETEST355_WARTE_MS || 120000);
const s = await sitzung(ROLLE); const { page } = s;
const zeit = []; const offen = new Map(); let t0 = null;
const schluessel = (u, body) => { try { const url = new URL(u); const k = url.searchParams.get("key"); if (k) return k.replace(/^eq\./, ""); if (/\/rpc\//.test(url.pathname)) return null; if (body) { const j = JSON.parse(body); const e = Array.isArray(j) ? j[0] : j; if (e && typeof e.key === "string") return e.key; } } catch { /* kein Schlüssel lesbar */ } return null; };
const bezeichnung = (q) => { const u = new URL(q.url()); const rpc = u.pathname.match(/\/rpc\/(.+)$/); return `${q.method()} ${rpc ? "rpc:" + rpc[1] : u.pathname.replace("/rest/v1/", "")}${schluessel(q.url(), q.postData()) ? " key=" + schluessel(q.url(), q.postData()) : ""}`; };
page.on("request", (q) => { if (t0 !== null && q.method() !== "GET" && /\/rest\/v1\//.test(q.url())) offen.set(q, Date.now() - t0); });
page.on("response", (r) => { const q = r.request(); if (offen.has(q)) { zeit.push({ start: offen.get(q), ende: Date.now() - t0, was: bezeichnung(q), status: r.status() }); offen.delete(q); } });
const konsole = []; page.on("console", (m) => { if (["error", "warning"].includes(m.type())) konsole.push(`${m.type()}: ${m.text().replace(/eyJ[\w-]+\.[\w-]+\.[\w-]+/g, "<token>").slice(0, 220)}`); });
const zeilen = async () => (await B.zeilen(page)).filter((x) => x.name === NAME);
try {
  if (ROLLE === "lohn") await B.bueroOeffnen(page);
  else { if (!(await geh(page, "stamm"))) throw new Error("Stammdaten fehlt"); await page.waitForSelector(B.BP, { timeout: 30000 }); await page.waitForTimeout(1500); }
  console.log("Rolle:", ROLLE, "· Name:", NAME);
  if (!(await knopf(page, "+ Büro-Mitarbeiter", B.BP))) throw new Error("Knopf « + Büro-Mitarbeiter » fehlt oder gesperrt");
  await page.waitForSelector(B.FORM, { timeout: 10000 });
  await B.fuellen(page, /^Name/, NAME); await B.fuellen(page, "Funktion im Büro", "Test"); await B.fuellen(page, /^Eintritt/, "01.10.2026").catch(async () => B.fuellen(page, /^Eintritt/, "2026-10-01"));
  const gesperrt = []; const modus = page.locator(`${B.FORM} label`, { hasText: "Modus" }).first().locator(".jw-knopf");
  if (await modus.isEnabled().catch(() => false)) await B.modusWaehlen(page, "stunden"); else gesperrt.push("Modus");
  for (const [l, w] of [["Stundenlohn (€/h)", "20"], ["Soll Tag (h)", "8"]]) { const i = page.locator(`${B.FORM} label`, { hasText: l }).locator("input").first(); if (await i.isEnabled().catch(() => false)) await i.fill(w); else gesperrt.push(l); }
  console.log("gesperrte Felder:", gesperrt.join(",") || "keine");
  t0 = Date.now();
  const geklickt = await knopf(page, "Anlegen", B.FORM); console.log("Anlegen geklickt:", geklickt);
  const meldungenWortlaut = new Set(); const hang = []; const formVerlauf = []; let letzterFormText = null; let geschlossen = null, naechste20 = 20000; let speichertErst = null, speichertLetzt = null;
  while (Date.now() - t0 < WARTE_MS) {
    await page.waitForTimeout(500);
    const jetzt = Date.now() - t0;
    const m = await meldungen(page, "body", 300).catch(() => null);
    if (m) for (const t of [...(m.toasts || []), ...(m.toastFehler || []), ...(m.alarm || [])]) meldungenWortlaut.add(String(t).replace(/\s+/g, " ").trim());
    const formText = await page.evaluate((f) => { const e = document.querySelector(f); return e ? (e.innerText || "").replace(/\s+/g, " ") : null; }, B.FORM);
    if (formText && /Speichert/.test(formText)) { if (speichertErst === null) speichertErst = jetzt; speichertLetzt = jetzt; }
    if (formText !== letzterFormText) { letzterFormText = formText; formVerlauf.push({ t: jetzt, text: formText === null ? "(Formular zu)" : formText.replace(/^Neuer Büro-Mitarbeiter.*?MODUS/, "…MODUS").slice(-260) }); }
    if (jetzt >= naechste20) { naechste20 += 20000; hang.push({ t: jetzt, offeneRequests: [...offen.entries()].map(([q, st]) => `${bezeichnung(q)} (seit +${st} ms)`), formularText: formText && formText.replace(/^Neuer Büro-Mitarbeiter.*?(Anlegen Abbrechen)$/, "…$1").slice(-200) }); }
    if (formText === null) { geschlossen = jetzt; break; }
  }
  console.log("Formular geschlossen nach:", geschlossen === null ? `nie (${WARTE_MS} ms)` : geschlossen + " ms");
  console.log("« Speichert … » im Formular gesehen:", speichertErst === null ? "nein" : `ja, +${speichertErst} bis +${speichertLetzt} ms`);
  console.log("Wortlaut der Meldungen:", JSON.stringify([...meldungenWortlaut]));
  console.log("Formulartext-Verlauf (jede Änderung, t+ms):", JSON.stringify(formVerlauf, null, 1));
  console.log("Alle 20 s (hängende Requests / Formulartext):", JSON.stringify(hang, null, 1));
  console.log("ZEITLEISTE (t+ms ab Klick: Start–Ende, Methode, Pfad/RPC, Schlüssel, Status):");
  for (const z of zeit.sort((a, b) => a.start - b.start)) console.log(`  +${z.start}–${z.ende} ms  ${z.was}  → ${z.status}`);
  console.log("Offen am Ende:", JSON.stringify([...offen.entries()].map(([q, st]) => `${bezeichnung(q)} (seit +${st} ms)`)));
  console.log("Konsole:", JSON.stringify(konsole.slice(0, 12)));
  if (await page.$(B.FORM)) await knopf(page, "Abbrechen", B.FORM).catch(() => {});
  await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForTimeout(3000);
  if (ROLLE === "lohn") await B.bueroOeffnen(page); else { await geh(page, "stamm"); await page.waitForSelector(B.BP, { timeout: 30000 }); await page.waitForTimeout(1500); }
  const z = await zeilen(); console.log("nach Neuladen: Zeilen mit Namen =", z.length);
  if (z.length && await B.zeileKnopf(page, z[0].key, "Bearbeiten")) {
    await page.waitForSelector(B.FORM, { timeout: 10000 }); await page.waitForTimeout(800);
    console.log("Lohn nach Neuladen:", JSON.stringify(await page.evaluate((f) => { const e = document.querySelector(f); const t = e ? (e.innerText || "").replace(/\s+/g, " ") : ""; return { felder: [...e.querySelectorAll("label")].map((l) => [(l.innerText || "").split("\n")[0].trim(), (l.querySelector("input") || {}).value]).filter((x) => /stundenlohn|soll tag|eintritt|gilt ab/i.test(x[0])), giltAbText: (t.match(/gilt ab[^A-Z]{0,30}/i) || [null])[0] }; }, B.FORM)));
    await knopf(page, "Abbrechen", B.FORM).catch(() => {});
  }
  const zeileText = z.length ? z[0].text : null; console.log("Zeilentext:", zeileText && zeileText.replace(/\s+/g, " ").slice(0, 300));
} catch (e) { console.log("Fehler:", String(e.message).slice(0, 300)); } finally { await s.schliessen(); await ende(); }
