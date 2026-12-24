const [baum, karte, name, fall] = process.argv.slice(2), S = process.env.BILD;
const { bankStarten } = await import(baum + "/scripts/planspiel-abnahme-1222/bank.mjs");
const { MONTAG } = await import(baum + "/scripts/planspiel-abnahme-1222/woche.mjs");
const { LNW_VORLAGE_ID } = await import(baum + "/src/lib/lnwVordruck.js");
const { PROJEKTE, projektEintrag, BAUSTELLEN: BST } = await import(baum + "/scripts/daten/offenbach-projekte-anlegen.mjs");
const plus = (i, n) => { const d = new Date(i + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const t2 = (i) => i.slice(8, 10) + "." + i.slice(5, 7), tag = (m) => `${t2(m)}-${t2(plus(m, 6))}.${plus(m, 6).slice(2, 4)}`;
let db0; const welt = async (db) => { db0 = db;
  const holen = async (k) => { const r = (await db.query("select value from public.app_state where key=$1", [k])).rows[0]; let v = r && r.value; if (typeof v === "string") v = JSON.parse(v); return v; };
  const setz = (k, w) => db.query("insert into public.app_state(key,value,version) values($1,$2,900001) on conflict(key) do update set value=excluded.value, version=public.app_state.version+1", [k, JSON.stringify(w)]);
  const B = ["F", "K", "L", "M"], P = ((await holen("state:projekte")) || []).filter((p) => !(p.baustellen || []).some((x) => /Musterstadt|Beispielhausen|Probeheim|Testdorf/.test(x)));
  await setz("state:projekte", [...P, ...PROJEKTE.map((p, i) => ({ ...projektEintrag(p, { jetzt: "2026-12-04T10:00:00.000Z" }), baustellen: [...BST[p.pnr]], ln_buchstabe: B[i], nachtragModell: true }))]);
  const D = ((await holen("state:dokumente")) || []).filter((d) => !/\|[0-3]$/.test(d.baustelle || ""));
  PROJEKTE.forEach((p, i) => { const m = plus(MONTAG, [0, -7, -14, 0][i]); const bi = fall === "verwaist" ? i + 20 : i;
    D.push({ id: `dok-off-${i}`, wurzel: `dok-off-${i}`, version: 1, vorlage: LNW_VORLAGE_ID("InfraGO"), baustelle: `${tag(m)}|${bi}`, zeitraum: { von: m, bis: plus(m, 6) }, zustand: "zu ergänzen", kunde: "Infrago",
      felder: { baustelle: { wert: p.name }, auftraggeber: { wert: "Infrago" }, projektNr: { wert: p.pnr } }, zuErgaenzen: [{ feld: "sakra", label: "Sakra", pflicht: true, grund: "kein Sakra im Plan" }], unterschriften: [], entscheidungen: [], erstelltAm: m + "T08:00:00.000Z", von: "Wochenplan (automatisch)", ...(fall === "mit" ? { lnProjekt: `offenbach-${p.pnr.toLowerCase()}`, lnNummer: `${B[i]}-2026-000${i + 1}` } : {}) }); });
  const G = JSON.parse((await import('node:fs')).readFileSync('/tmp/claude-0/s/648722311948/scratchpad/geburt.json','utf8')); const mv = plus(MONTAG, -7);
  PROJEKTE.forEach((p, i) => { const g = JSON.parse(JSON.stringify(G).replaceAll("Kaiserlei", p.name)); const zu = g.zuErgaenzen.filter((z) => i === 3 || z.feld !== "sakra");
    const L = [["Alba Testmann","Enno Sandmark"],["Cleo Musterfeld","Linus Tannreich"],["Arvid Brachfeld","Elif Übungsberg"],["P-Arbeiter Muster","P-Sakra Muster"]][i]; for (const z of g.tabellen.blatt1) if (z.name) { z.name = L[/Arbeiter/.test(z.name) ? 0 : 1]; if (i < 3) Object.assign(z, { von: "00:00", bis: "08:00", pause: "30", svs: "7,5" }); }
    if (i < 3) { const z0 = g.tabellen.blatt1[0]; z0.von = null; z0.bis = null; z0.pause = null; z0.svs = null; zu.push({ feld: "zeit_s-0", label: `Arbeitszeit — ${L[0]}, 14.12.2026`, pflicht: true, grund: "Im Wochenplan ist für diese Schicht keine Uhrzeit eingetragen." }); }
    if (i === 0) zu.push({ feld: "funktion_275", label: "Funktionscode 275 → infrago", pflicht: true, grund: "Keine anerkannte Zuordnung." });
    D[D.findIndex((d) => d.id === "dok-off-" + i)] = { ...g, zuErgaenzen: zu, id: "dok-off-" + i, wurzel: "dok-off-" + i, baustelle: tag(mv) + "|" + i, lnProjekt: "offenbach-" + p.pnr.toLowerCase(), lnNummer: B[i] + "-2026-000" + (i + 1) }; });
  await setz("state:dokumente", D); return `4 projets Offenbach (${fall}), ${D.length} documents`;
};
const bank = await bankStarten({ karte, welt, dist: process.env.DIST });
const aus = {};
for (const breite of (process.env.BREITEN || "1440,390").split(",").map(Number)) {
  const s = await bank.sitzung({ drole: process.env.DROLE || "chefin", breite, planspiel: false }), p = s.page, id = `off-${name}-${fall}-${breite}`;
  const warte = async (t = 900) => { await p.waitForTimeout(t); await s.ruhig(9000, 700); };
  const schau = async (ort) => {
    const r = await p.evaluate(() => { const main = document.querySelector("main") || document.body; const Z = main.innerText.split("\n").map((x) => x.trim()).filter(Boolean); const o = {};
      for (const [k, re] of [["Mühlberg", /Mühlberg|G011513010|F-2026-0001/], ["Kaiserlei", /Kaiserlei|G011513011|K-2026-0002/], ["Ledermuseum", /Ledermuseum|G011513012|L-2026-0003/], ["Marktplatz", /Marktplatz|G011513013|M-2026-0004/]]) { const t = Z.map((z, i) => [z, i]).filter(([z]) => re.test(z)); if (t.length) o[k] = [t.length, Z.slice(Math.max(0, t[0][1] - 1), t[0][1] + 5).join(" ¦ ").slice(0, 170)]; }
      return { namen: o, vorb: Z.filter((z) => /orbereitet|zu ergänzen|Zu ergänzen/.test(z)).slice(0, 6).map((z) => z.slice(0, 90)) }; });
    (aus[id] ||= {})[ort] = r; await p.screenshot({ path: `${S}/${id}-${ort.replace(/[^a-zA-Z0-9]+/g, "_")}.jpg`, type: "jpeg", quality: 55, fullPage: true }).catch(() => p.screenshot({ path: `${S}/${id}-${ort.replace(/[^a-zA-Z0-9]+/g, "_")}.jpg`, type: "jpeg", quality: 55 }));
    console.log(id, "·", ort, "·", Object.entries(r.namen).map(([k, v]) => k + ":" + v[0]).join(" ") || "—", "·", r.vorb.join(" / "));
  };
  const zone = (z) => p.evaluate((t) => { const v = (x) => x.getBoundingClientRect().width > 0; const b = [...document.querySelectorAll("main button, button")].filter((x) => !x.closest(".seg2") && !x.closest("nav.menu,aside") && x.innerText.trim().replace(/^\d+\s*/, "").startsWith(t) && v(x) && !/Archiviert|Protokoll/.test(x.innerText))[0]; if (b) b.click(); return !!b; }, z);
  const wege = process.env.WEGE.split(",");
  for (const weg of wege) { const [z, g] = weg.split("/");
    await s.geh("/start"); await s.geh("/ln"); await warte(1500); await zone(z); await warte();
    await p.evaluate((x) => { const b = [...document.querySelectorAll('[data-ln-seg="' + x + '"]')].find((y) => y.getBoundingClientRect().width > 0); if (b) b.click(); }, g); await warte(1500);
    if (g === "postfach") { await p.evaluate(() => document.querySelector('[data-testid="ln-postfach.sicht-projekte"]').click()); await warte(); }
    await p.screenshot({ path: S + "/geste-" + name + "-" + g + "-0.jpg", type: "jpeg", quality: 70 });

    const karte = () => p.evaluate(() => { const e = document.querySelector('[data-anker="ln-projekte-vorbereitet"]'); return e ? e.innerText.replace(/\n+/g, " ¦ ") : null; });
    for (let n = 0; n < 25 && !(await p.locator('[data-anker="ln-plan-zeit"]').count()); n++) await p.waitForTimeout(500);
    console.log("KARTE0", await karte()); await p.locator('[data-anker="ln-projekte-vorbereitet"]').scrollIntoViewIfNeeded(); const bild = (n) => p.screenshot({ path: S + "/plan-" + name + "-" + breite + "-" + n + ".jpg", type: "jpeg", quality: 75 }); await bild(1);
    const lies = async (i) => { const r = (await db0.query("select value from public.app_state where key='state:dokumente'")).rows[0].value; return (typeof r === "string" ? JSON.parse(r) : r).filter((d) => d.wurzel === "dok-off-" + i).map((d) => ({ v: d.version, z: d.zustand, zeilen: d.tabellen.blatt1.map((r) => (r.leer ? "—" : r.name.split(" ")[0] + " " + r.datumLang + (r.von || "?") + "-" + (r.bis || "?") + "/" + r.pause + "/" + r.svs)).join(" "), zu: d.zuErgaenzen.filter((x) => x.pflicht).map((x) => x.feld) })); };
    console.log("DOK0", JSON.stringify(await lies(1)));
    const K = p.locator('[data-dokument="dok-off-1"]'); await K.locator('[data-anker="ln-plan-zeit-nehmen"]').first().click(); await warte(3000); console.log("KARTE nach Übernehmen", await K.innerText()); console.log("DOK1", JSON.stringify(await lies(1))); await bild(2);
    await K.locator('[data-anker="ln-plan-zurueck"]').first().click(); await warte(3000); console.log("DOK zurück", JSON.stringify(await lies(1))); await K.locator('[data-anker="ln-plan-zeit-nehmen"]').first().click(); await warte(3000);
    await K.locator('[data-anker="ln-plan-zeile-nehmen"]').first().click(); await warte(3000); console.log("DOK Zeile", JSON.stringify(await lies(1))); console.log("KARTE nach Zeile", await K.innerText());
    await p.locator('[data-dokument="dok-off-0"] [data-anker="ln-projekt-oeffnen"]').click(); await warte(4000); for (let n = 0; n < 25 && !(await p.locator('[data-anker="dokument.offen"] [data-anker="ln-plan-zeit"]').count()); n++) await p.waitForTimeout(500);
    const O = p.locator('[data-anker="dokument.offen"]'); await O.scrollIntoViewIfNeeded(); console.log("LN", (await O.innerText()).replace(/\n+/g, " ¦ ")); await bild(3);
    await O.locator('[data-anker="ln-plan-zeit-nehmen"]').first().click(); await warte(3500); console.log("LN nach", (await O.innerText()).replace(/\n+/g, " ¦ ")); console.log("DOK Mühlberg", JSON.stringify(await lies(0))); await bild(4);
    const kl = async (re) => { const l = p.getByRole("button", { name: re }); for (let n = 0; n < await l.count(); n++) if (await l.nth(n).isVisible() && await l.nth(n).isEnabled()) { await l.nth(n).click({ timeout: 5000 }).catch((e) => console.log("KO", String(e).slice(0, 200))); await warte(1500); return true; } return false; };
    await p.keyboard.press("Escape"); await warte(1500); await K.locator('[data-anker="ln-projekt-oeffnen"]').click(); await warte(4000); for (let n = 0; n < 20 && !(await p.getByRole("button", { name: "In der App unterschreiben" }).count()); n++) await p.waitForTimeout(1000);
    console.log("unterschreiben", await kl(/^In der App unterschreiben$/)); const c = p.locator("canvas:visible").last(); if (await c.count()) { await c.scrollIntoViewIfNeeded(); const b = await c.boundingBox(); await p.mouse.move(b.x + 30, b.y + 40); await p.mouse.down(); for (let n = 0; n < 12; n++) await p.mouse.move(b.x + 30 + n * 14, b.y + 40 + (n % 2) * 30); await p.mouse.up(); await warte(600); }
    console.log("speichern", await kl(/^Unterschrift speichern$/)); await warte(2500); console.log("senden", await kl(/^Zur Unterschrift senden$/)); await warte(1500); console.log("freigeben", await kl(/^Jetzt freigeben$/)); await warte(3000); await bild(5);
    console.log("PLAN-GESTEN nach Freigabe", await p.locator('[data-dokument="dok-off-1"] [data-anker^="ln-plan"]').count());
    const r1 = (await db0.query("select value from public.app_state where key='state:dokumente'")).rows[0].value; console.log("ENDE", JSON.stringify((typeof r1 === "string" ? JSON.parse(r1) : r1).filter((d) => d.wurzel === "dok-off-1").map((d) => ({ v: d.version, z: d.zustand, u: d.unterschriften.map((u) => u.zone), e: d.entscheidungen.map((x) => x.art) }))));
    console.log("schreiben", s.schreiben.slice(-4).map((x) => x.pfad)); break;
  }
   await s.zu();
}
(await import("node:fs")).writeFileSync(`${S}/off-${name}-${fall}.json`, JSON.stringify(aus, null, 1)); await bank.zu(); process.exit(0);
