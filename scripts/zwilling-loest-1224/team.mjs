// LOTS-VILLE (25.12.2026, TEAM-IM-ZWILLING-1225.md) — L'APPUI « TEAM » DE LA VILLE, dans l'app montée : une maison, un problème, une lettre ouvrent le vrai chat à côté de la ville ; clé éteinte, aucun bouton.
//   BANK_TMP=<dossier> node scripts/zwilling-loest-1224/team.mjs --karte <CLES.tsv> --dist <d> [--breiten 1440,390] [--bilder <dossier>] [--drole einsatzleiter]
import fs from "node:fs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }; process.env.TZ = "Europe/Berlin";
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"), { stadtFinden } = await import("../planspiel-direkt-abnahme-1223/stadt.mjs"), { weltFaelle } = await import("../planspiel-abnahme-1222/welt-faelle.mjs");
const warte = (ms) => new Promise((r) => setTimeout(r, ms)), B = arg("bilder"); if (B) fs.mkdirSync(B, { recursive: true }); let gut = 0, rot = 0; const ja = (was, ok, dazu = "") => { ok ? gut++ : rot++; console.log(`${ok ? "gut   " : "ROT   "} ${was}${dazu === "" ? "" : " · " + dazu}`); };
for (const [an, breiten] of [[true, arg("breiten", "1440,390").split(",").map(Number)], [false, [1440]]]) {
  const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), bauen: false, welt: weltFaelle({}), an: ["planspiel:fassung_1223", "planspiel:fassung_alle_profile_1223", "zwilling:loest_alles_1224", ...(an ? ["zwilling:team_1225", "zwilling:zeitfilm_1225"] : [])], ...(an ? {} : { ohne: ["zwilling:team_1225"] }) });
  for (const breite of breiten) {
    const s = await bank.sitzung({ drole: arg("drole", "einsatzleiter"), breite, planspiel: false }), p = s.page; await p.setViewportSize({ width: breite, height: breite < 700 ? 844 : 900 });
    await s.geh("/mein_zwilling"); const K = ':is([data-anker="zentrale.zwilling.mein_zwilling.stadt"], [data-geste="planspiel-reiter-planspiel"]):visible'; await p.waitForSelector(K, { timeout: 90000 }); await s.ruhig(6000); await p.click(K);
    let f = await stadtFinden(p, 240000); const js = async (g, a) => { for (let i = 0; i < 40; i++) { try { f = await stadtFinden(p, 30000); return await f.evaluate(g, a); } catch (e) { if (i > 25) throw e; await warte(250); } } }, bild = async (n) => { if (B) await p.screenshot({ path: `${B}/team-${breite}-${n}.png` }); };
    for (let i = 0; i < 90 && !(await js(() => !REST.wird)); i++) await warte(1000); await warte(3000); const w = `${breite}${an ? "" : " aus"}`;
    if (!an) { await js(() => act("haus:fuhrpark")); await warte(900); ja(`${w}: kein Knopf`, await js(() => !document.querySelector("[data-team]") && !TEAMS.da() && !document.querySelector('.teamk'))); await s.zu?.(); continue; }
    ja(`${w}: der Schalter ist in der Seite`, await js(() => TEAMS.da()));
    const auf = async (name, klick) => {
      const da = await klick(); if (!da) return ja(`${w}: ${name}: der Knopf steht da`, false); await warte(700); await bild(name + "-knopf"); let k = null, el = null; for (let i = 0; i < 20 && !k; i++) { el = (await stadtFinden(p, 30000)).cadre().locator(da).first(); k = await el.boundingBox({ timeout: 2000 }).catch(() => null); if (!k) await warte(300); } if (!k) return ja(`${w}: ${name}: der Knopf ist zu sehen`, false); /* die Tafel zeichnet sich in den ersten zwei Sekunden noch nach : der Knopf wird beim Drücken neu gesucht */ ja(`${w}: ${name}: groß genug`, k.height >= (breite < 700 ? 40 : 32), `${Math.round(k.width)}×${Math.round(k.height)}`);
      for (let i = 0; i < 5; i++) { try { await el.click({ timeout: 15000 }); break; } catch (e) { if (i > 3 || !/detached|closed/.test(e.message)) throw e; await warte(600); el = (await stadtFinden(p, 30000)).cadre().locator(da).first(); } }   /* neue Daten ersetzen den Rahmen : dann im neuen drücken */ await p.waitForSelector('[data-anker="team-stadt"]', { timeout: 10000 }).catch(() => 0); await p.waitForFunction(() => { const e = document.querySelector('[data-anker="team-stadt"]'); return e && !/wird geladen/.test(e.innerText); }, null, { timeout: 25000 }).catch(() => 0); await warte(1200);
      const t = await p.evaluate(() => { const e = document.querySelector('[data-anker="team-stadt"]'); return e && { name: e.getAttribute("aria-label"), text: e.innerText.replace(/\s+/g, " ").slice(0, 160), feld: !!e.querySelector("textarea,[contenteditable=true]"), wahl: e.querySelectorAll(".ts-wahl button").length, satz: (e.querySelector(".ts-satz") || {}).innerText || "" }; });
      ja(`${w}: ${name}: der Chat ist offen`, !!t && (t.feld || t.wahl > 0 || !!t.satz), JSON.stringify(t)) ; await bild(name + "-chat"); 
      const z = p.locator('[data-geste="team-stadt-zu"]'); if (await z.count()) await z.click(); await warte(900); ja(`${w}: ${name}: wieder zu, die Stadt steht noch`, (await p.locator('[data-anker="team-stadt"]').count()) === 0 && (await js(() => !!document.getElementById("szene"))));
    };
    await auf("dienst", async () => { await js(() => { act("haus:fuhrpark"); }); await warte(900); return "#seite .teamr .teamk"; });
    await auf("baustelle", async () => { await js(() => { act("haus:" + Object.keys(HAUS).find((h) => h.startsWith("bs.") && (HAUS[h].r || []).some((r) => r[3].length))); }); await warte(900); return "#seite .teamr .teamk"; });
    await auf("problem", async () => { await js(() => { act("raus"); }); await warte(600); const d = await js(() => { const d = OBJ.findIndex((o, i) => o.a === "schicht" && /^[xw]$/.test(o.z) && STAU.von(i) && LOESEN.dinge(i).length); if (d < 0) return -1; act("dingX:" + d); return d; }); await warte(2500); return d >= 0 && (await js(() => !!document.querySelector("#seite .teamp"))) ? "#seite .teamp" : ""; });
    await s.zu?.();
  }
  await bank.zu?.();
}
console.log(`${gut} gut, ${rot} rot`); process.exit(rot ? 1 : 0);
