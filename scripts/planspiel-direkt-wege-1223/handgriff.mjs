// C4-ABNAHME-3 · 23.12.2026 — dans l'app montée : un Handgriff ouvre-t-il son écran, et retrouve-t-on sa place au retour ?
//   KARTE=<clés.tsv> [PROFIL=chefin] node …/handgriff.mjs <dist> <dossier> [maisons,séparées] [1440|390|820x1180]
// ALLE=1 : chaque sorte de Handgriff une fois (son nom + l'écran visé), avec la question : la chose choisie est-elle visible dans l'écran ouvert ? NUR="Muster" : seulement les gestes qui portent ce nom.
// Sinon une chose ouverte par maison, vrai clic. Rien n'est validé dans l'écran ouvert : on regarde, on revient.
import fs from "node:fs";
import path from "node:path";
import { appStarten, inDerApp, groesse, sichtbareStadt } from "./in-der-app.mjs";
const [dist, aus, nur, breite = "1440"] = process.argv.slice(2), PROFIL = process.env.PROFIL || "chefin", G = groesse(breite), w = G.w;
if (!dist || !aus) { console.error("Aufruf: handgriff.mjs <dist> <ordner> [maisons] [breite]"); process.exit(2); }
fs.mkdirSync(aus, { recursive: true });
const bank = await appStarten(dist, process.env.KARTE), A = await inDerApp(bank, w, PROFIL, G);
if (A.nein) { console.log(A.nein); await bank.zu(); process.exit(2); }
const p = A.s.page, E = async (fn, x) => (await sichtbareStadt(p)).evaluate(fn, x); let rot = 0;
await E(() => { S.spielt = false; });
const haeuser = nur ? nur.split(",") : await E(() => Object.keys(HAUS).filter((k) => !HAUS[k].modul && !/^(ma|bs)\.|^g\d$|^bed\.|^ort\.|^netz$|^kat$/.test(k) && k !== "lohn"));
// la liste de ce qu'on touche : [maison, pièce, chose, numéro du geste, nom, texte, adresse prévue, écran prévu, « à chercher soi-même »]
const alle = await E(([hs, alles, NUR]) => { const G = (typeof ZUSATZ !== "undefined" && ZUSATZ && ZUSATZ.gesten) || null, aus = [], da = new Set();
  for (const h of hs) { let eins = false; HAUS[h].r.forEach((r, i) => r[3].forEach((d, j) => OBJ[d].h.forEach((g, q) => { if (!alles && (eins || OBJ[d].z === "ok")) return; const zi = G && typeof GESTEN !== "undefined" ? GESTEN.ziel(d, q) : null, z = zi == null || !G.z ? null : G.z[zi], s = g + "|" + (z ? z[0].split("/")[1] : "?"); if (alles && da.has(s)) return; if (NUR && !new RegExp(NUR).test(g)) return; da.add(s); eins = true; aus.push({ k: h, i, j, q, d, n: OBJ[d].n, u: OBJ[d].u, g, pfad: z ? z[0] : "", schirm: z ? z[1] : "", suche: z ? !z[2] : false }); }))); if (!eins && !alles) aus.push({ k: h, leer: true }); } return aus; }, [haeuser, !!process.env.ALLE, process.env.NUR || ""]);
console.log(`${alle.length} Handgriffe zu prüfen`);
for (const z of alle) { const k = z.k;
  if (z.leer) { console.log(`     ${k}: kein offenes Ding mit Handgriff`); continue; }
  await E(({ k }) => { act("haus:" + k); }, { k }); await p.waitForTimeout(800);
  const klick = async (sel) => { const q = await E((s) => { const e = document.querySelector(s); if (!e) return null; e.scrollIntoView({ block: "center", behavior: "instant" }); const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, sel); if (!q) return false; if (G.finger) await p.touchscreen.tap(q.x, q.y); else await p.mouse.click(q.x, q.y); return true; };
  await klick(`#raumtabs [data-raum="${z.i}"]`); await p.waitForTimeout(400);
  await klick(`#seite [data-ding="${z.i}:${z.j}"]`); await p.waitForTimeout(400);
  const vorher = await p.evaluate(() => location.pathname + location.search), t = Date.now();
  if (!(await klick(`#seite [data-do$=":${z.q}"][data-do^="geste:"]`))) { rot += 1; console.log(`ROT  ${k}: „${z.g}“ ist nicht zu treffen`); continue; }
  let weg = false; while (Date.now() - t < 6000 && !weg) { await p.waitForTimeout(100); weg = await p.evaluate((v) => !document.querySelector(".pfh") || location.pathname + location.search !== v, vorher); }
  if (!weg) { const m = await E(() => (document.getElementById("toast") || {}).innerText || ""); rot += 1; console.log(`ROT  ${k}: „${z.g}“ öffnet nichts. Die Seite sagt: „${m.replace(/\s+/g, " ")}“`); if (rot === 1) await p.screenshot({ path: path.join(aus, `${k}-${w}-nichts.png`) }); continue; }
  await A.s.ruhig(8000); await p.waitForTimeout(1800); await A.s.ruhig(5000); const da = await p.evaluate(() => ({ ort: location.pathname + location.search, rahmen: !!document.querySelector(".pfh"), sicht: (() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let s = "", e; while ((e = w.nextNode())) { const x = e.parentElement; if (!x || !e.data.trim() || /^(SCRIPT|STYLE)$/.test(x.tagName)) continue; const r = x.getBoundingClientRect(); if (r.width && r.bottom > 0 && r.top < innerHeight) s += " " + e.data; } for (const x of document.querySelectorAll("input,textarea")) { const r = x.getBoundingClientRect(); if (r.width && r.bottom > 0 && r.top < innerHeight) s += " " + x.value; } return s; })(), ganz: document.body.innerText + " " + [...document.querySelectorAll("input,textarea")].map((x) => x.value).join(" "), titel: (document.querySelector("main h1,main h2,h1,h2") || {}).innerText || "" })), ms = Date.now() - t;
  await p.screenshot({ path: path.join(aus, `${k}-${w}-${process.env.ALLE ? z.g.replace(/[^\wäöüß]+/gi, "_") : "offen"}.png`) });
  // les mots qui nomment CETTE chose : ni un genre (« Auto »), ni un jour, ni un mot du titre de l'écran
  const norm = (x) => x.replace(/\s+/g, " ").toLowerCase(), wort = [...new Set([z.n, z.u].flatMap((x) => String(x || "").split(/ · |, |: | \(|\)| – | von | nach /)).map((x) => norm(x).trim()).filter((x) => x.length > 3 && !/^(mo|di|mi|do|fr|sa|so|kw|auto|unterkunft|wohnung|zimmer|bett|material|heute|morgen|einsatz|fahrt|bus|pkw|abwesenheit|schichttausch|führerschein|vorschlag|fahrt|nachricht|bestätigung|rechnung|fahrzeug)\b\.?( ?\d.*)?$/.test(x) && !norm(da.titel).includes(x)))], bild = wort.filter((x) => norm(da.sicht).includes(x)), schirm = wort.filter((x) => !bild.includes(x) && norm(da.ganz).includes(x));
  const sache = !wort.length ? `„${z.n}“ hat keinen eigenen Namen` : `im Bild: ${bild.join(" + ") || "nichts"}${schirm.length ? ` ; weiter unten: ${schirm.join(" + ")}` : ""}${bild.length + schirm.length ? "" : ` ← „${z.n} · ${z.u}“ steht dort nicht`}${z.suche ? " (Seite sagt: selbst suchen)" : ""}`, richtig = !z.pfad || da.ort.split("/")[1] === z.pfad.split("/")[1];
  if (!richtig) { rot += 1; console.log(`ROT  ${k}: „${z.g}“ führt nach ${da.ort} statt ${z.pfad}`); }
  if (da.rahmen) { rot += 1; console.log(`ROT  ${k}: „${z.g}“ → ${da.ort}, aber das Planspiel liegt noch darüber`); }
  let retour = 0; for (; retour < 5; retour += 1) { if (retour && await p.evaluate(() => location.pathname.startsWith("/mein_zwilling"))) break; await p.evaluate(() => history.back()); await p.waitForTimeout(1200); }   // une case ouverte se ferme d'abord, puis l'écran
  let wieder = await p.$(".pfh"); const vonSelbst = !!wieder; if (!wieder) { const K = '[data-geste="planspiel-reiter-planspiel"]'; if (await p.waitForSelector(K, { timeout: 15000 }).then(() => true, () => false)) { await p.click(K); wieder = true; } }
  if (!wieder || !(await p.waitForSelector('.pfh[data-phase="seite"]', { timeout: 60000 }).then(() => true, () => false))) { rot += 1; const r = await p.evaluate(() => ({ ort: location.pathname + location.search, phase: (document.querySelector(".pfh") || { dataset: {} }).dataset.phase || "kein Rahmen", text: document.body.innerText.replace(/\s+/g, " ").slice(0, 200) })); await p.screenshot({ path: path.join(aus, `${k}-${w}-zurueck.png`) }); console.log(`ROT  ${k}: → ${da.ort} ; zurück: das Planspiel kommt nicht wieder (${r.ort}, ${r.phase}, von selbst: ${vonSelbst}) ${r.text}`); break; }
  await p.waitForTimeout(1200); const ort = await E(() => ({ h: S.haus || "", r: S.raum }));
  const gut = ort.h === k && ort.r === z.i; if (!gut) rot += 1;
  console.log(`${gut && !da.rahmen ? "ok  " : "ROT "} ${k}: „${z.g}“ → ${da.ort} (${da.titel.replace(/\s+/g, " ").slice(0, 50)}, ${ms} ms) ; ${sache} ; zurück mit ${retour} Schritt(en), ${vonSelbst ? "von selbst" : "über den Reiter"}: ${ort.h || "Stadt"}, Raum ${ort.r + 1}${gut ? "" : ` statt ${k}, Raum ${z.i + 1}`}`);
}
await A.s.zu(); await bank.zu(); console.log(rot ? `ROT: ${rot}` : "GRÜN"); process.exit(rot ? 1 : 0);
