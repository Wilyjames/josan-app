import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import puppeteer from "puppeteer-core";
import { css, FS_SKALA } from "../src/styles.js";

// Isolated layout regression: actual application CSS and the observed field markup.
// This does not authenticate, fetch business data, or replace live application checks.
const output = path.resolve("tmp/responsive-fields");
await mkdir(output, { recursive: true });
const browser = await puppeteer.launch({
  executablePath: process.env.BROWSER_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
  userDataDir: path.join(output, "browser-profile"),
  args: ["--disable-background-networking", "--disable-extensions", "--no-first-run"],
});
const date = (extra = "", value = "") => `<span class="datum-feld inp ${extra} ${value ? "" : "leer"}"><input type="date" value="${value}"><span class="datum-anzeige" aria-hidden="true">${value ? "Mo., 07.09.2026" : "Datum wahlen"}</span><span class="datum-icon" aria-hidden="true">&#128197;</span></span>`;
const fields = ["Name", "Startpunkt", "Telefon", "Geburtstag", "E-Mail", "Sprache", "Urlaub/J.", "Konto", ""];
const row = `<tr data-ma="layout-fixture">${fields.map((label, i) => `<td ${label ? `data-lbl="${label}"` : ""}>${i === 3 ? date("cell") : i === 5 ? '<select class="inp cell w-menge"><option>DE</option></select>' : i === 7 ? '<span class="konto-st">Aktiv <button class="linkbtn">Reset</button><button class="linkbtn">Loschen</button></span>' : i === 8 ? '<button class="edp-del">x</button>' : `<input class="inp cell ${i === 6 ? "w-menge" : ""}" ${i === 6 ? 'type="number"' : ""} value="${i === 0 ? "Mitarbeiter mit einem langen Namen" : i === 4 ? "mitarbeiter.beispiel@example.invalid" : ""}">`}</td>`).join("")}</tr>`;
try {
  const page = await browser.newPage();
  await page.setRequestInterception(true);
  page.on("request", request => request.url().startsWith("http") ? request.abort() : request.continue());
  const results = [];
  for (const width of [320, 375, 390, 620, 768, 1024, 1440]) {
    for (const scale of [1, 1.25]) {
      for (const theme of ["light", "dark"]) {
        await page.setViewport({ width, height: 900 });
        const fontScale = Object.entries(FS_SKALA).map(([k, v]) => `${k}:${v * scale}px`).join(";");
        await page.setContent(`<!doctype html><html data-theme="${theme}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n:root{${fontScale}}</style></head><body><div class="app-bg"><div class="shell"><aside class="side"></aside><main class="main"><div class="content"><section class="sec"><div class="sec-b"><div class="msgs-list"><input class="inp msearch" placeholder="Mitarbeiter suchen"></div><div class="fgrid"><label class="lbl">Name<input class="inp" value="Formular"></label><label class="lbl">Vertrag von${date()}</label><label class="lbl">Bis${date("", "2026-09-07")}</label></div><div class="table-scroll ts-karten"><table class="tbl tbl-karten stamm-mitarbeiter"><thead><tr>${fields.map(f => `<th>${f}</th>`).join("")}</tr></thead><tbody>${row.repeat(66)}</tbody></table></div></div></section></div></main></div></div></body></html>`);
        await page.click(".fgrid .datum-feld input");
        assert.equal(await page.evaluate(() => document.activeElement?.type), "date", "Native date control remains interactive");
        await page.keyboard.press("Escape");
        await page.focus(".msearch");
        const measured = await page.evaluate(() => {
          const rect = e => e.getBoundingClientRect();
          const search = document.querySelector(".msearch");
          const table = document.querySelector(".stamm-mitarbeiter");
          const dateFrames = [...document.querySelectorAll(".datum-feld")];
          return {
            pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            searchRightGap: rect(search.parentElement).right - rect(search).right,
            dates: dateFrames.map(frame => {
              const input = frame.querySelector("input");
              const style = getComputedStyle(input);
              return { frameHeight: rect(frame).height, inputHeight: rect(input).height,
                fontSize: parseFloat(style.fontSize), rightOverflow: rect(input).right - rect(frame).right };
            }),
            mobileFieldOverflows: [...table.querySelectorAll("td>.inp")].filter(e => rect(e).right > rect(e.parentElement).right + 1).length,
            rows: table.querySelectorAll("tbody tr").length,
            nameWidth: rect(table.querySelector("tbody td:first-child input")).width,
            emailWidth: rect(table.querySelector("tbody td:nth-child(5) input")).width,
          };
        });
        const context = `${width}px / ${scale} / ${theme}`;
        assert.equal(measured.pageOverflow, 0, `${context}: page overflow`);
        assert.ok(measured.searchRightGap >= 5, `${context}: search outside its frame`);
        assert.equal(measured.rows, 66);
        assert.equal(measured.mobileFieldOverflows, 0, `${context}: field outside its cell`);
        for (const d of measured.dates) {
          assert.ok(d.inputHeight >= d.fontSize + 4, `${context}: native date text clipped`);
          assert.ok(d.inputHeight >= d.frameHeight - 3, `${context}: native date does not fill frame`);
          assert.ok(d.rightOverflow <= 1, `${context}: date overflow`);
          if (width <= 820) assert.ok(d.frameHeight >= 44, `${context}: date target too short`);
        }
        if (width > 620) {
          assert.ok(measured.nameWidth >= 170, `${context}: employee name squeezed`);
          assert.ok(measured.emailWidth >= 180, `${context}: employee email squeezed`);
        }
        results.push({ width, scale, theme, searchGap: measured.searchRightGap, dateHeight: measured.dates[0].frameHeight, nameWidth: measured.nameWidth });
        if (scale === 1 && theme === "light" && [390, 1440].includes(width)) {
          await page.evaluate(() => Promise.all(document.getAnimations().filter(a => Number.isFinite(a.effect.getComputedTiming().iterations)).map(a => a.finished.catch(() => {}))));
          await page.screenshot({ path: path.join(output, `fields-${width}.png`) });
        }
      }
    }
  }
  console.log(JSON.stringify({ passed: results.length, rowsPerCase: 66, results }, null, 2));
} finally {
  await browser.close();
}
