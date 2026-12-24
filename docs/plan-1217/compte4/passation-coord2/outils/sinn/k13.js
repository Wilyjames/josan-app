const f = F(); const aus = {};
const k = await f.$('[data-do="inapp"]'); await k.click({ timeout: 20000 });
aus.liste = await warte(async () => p.evaluate(() => { const l = [...document.querySelectorAll('dialog[open],[role=dialog],.pfg-dialog,.psd-blatt')].filter((d) => d.offsetParent || d.open).map((d) => d.innerText.replace(/\s+/g, ' ').trim()).filter((t) => t.length > 60); const t = l[0]; return t && !/wird gelesen|werden gelesen|Wird geprüft/.test(t) ? t.slice(0, 2600) : null; }), 40000);
await bild('zusage-liste');
aus.schreiben = schreiben.length; aus.fehler = fehler; return aus;
