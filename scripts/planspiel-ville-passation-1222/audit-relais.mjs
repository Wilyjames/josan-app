// K5, audit du Chef : AU-10.C11 (titulaire parti, relais, retour), AU-5.16 (note, lecture, urgence, retour), AU-8.5 (double clic, coupure, nouvel
// essai). App MONTÉE, monde inventé, rien hors 127.0.0.1. Mouvement réduit : l'animation de la carte de h94 occupe sinon le navigateur du banc.
// Usage : node scripts/planspiel-ville-passation-1222/audit-relais.mjs <clés.tsv> <dossier des images>
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";

const [karte, aus = "."] = process.argv.slice(2), bank = await bankStarten({ karte, an: ["planspiel:ville_passation_1222"] });
const fehler = [], ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` — ${d}` : ""}`); if (!w) fehler.push(n); };
const eins = async (sql, ...a) => (await bank.db.query(sql, a)).rows[0], js = (v) => (typeof v === "string" ? JSON.parse(v) : v);
const koord = async () => js((await eins("select value from public.app_state where key = 'state:koordination'")).value);
const setzen = async (f) => { const v = await koord(); f(v); await bank.db.query("update public.app_state set value = $1, version = version + 1 where key = 'state:koordination'", [JSON.stringify(v)]); await bank.db.query("select public.kv_spiegel_angleichen('koordination', true)").catch(() => {}); };
const auf = async (drole, breite = 1440) => { const s = await bank.sitzung({ drole, breite, skala: 2 }); s.page.setDefaultTimeout(20000); await s.page.emulateMedia({ reducedMotion: "reduce" }); return s; };
const rein = async (s, id) => { const k = await s.klick(id); if (k !== true) await s.page.evaluate((i) => window.PL_SEITE.innen(i), id); await s.page.waitForSelector(".pli .vp-lift", { timeout: 40000 }); return k; };
const text = async (s, w = ".pli .vp-oben") => (await s.text(w)).replace(/\s+/g, " ");
const foto = async (s, n) => { const v = s.page.viewportSize(); await s.page.setViewportSize({ ...v, height: 3200 }); await s.page.waitForTimeout(400); const clip = await s.page.evaluate(() => { const e = document.querySelector(".pli .vp-oben"); e.scrollIntoView({ block: "start" }); let r = e.getBoundingClientRect(), o = r.top, u = r.bottom; for (let q = e.parentElement; q; q = q.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(q).overflowY)) { const z = q.getBoundingClientRect(); o = Math.max(o, z.top); u = Math.min(u, z.bottom); } return { x: r.left, y: Math.max(0, o), width: r.width, height: Math.max(50, Math.min(innerHeight, u) - Math.max(0, o)) }; }); await s.page.screenshot({ path: `${aus}/${n}.png`, clip }); await s.page.setViewportSize(v); await s.page.waitForTimeout(200); };
const etage = async (s, k) => { await s.page.locator(`.pli [data-vp-etage=${k}]`).click(); await s.page.waitForTimeout(300); };
try {
  // le dossier du titulaire absent (Fuhrpark, 21.12.→24.12.) : sa tâche est bloquée, et « kritisch »
  const f0 = (await koord()).todos.filter((t) => t.besitzerRolle === "fuhrpark" && /^kette:/.test(t.id) && !["erledigt", "geprueft", "storniert"].includes(t.status)), ID = f0[0] && f0[0].id;
  ok("le titulaire absent a un dossier ouvert", !!ID, `${f0.length} · ${ID} · ${f0[0] && f0[0].status}`);
  await setzen((v) => Object.assign(v.todos.find((t) => t.id === ID), { status: "blockiert", blockGrund: "Werkstatt antwortet nicht (Übung)", prioritaet: "kritisch" }));
  const tun = async () => (await koord()).todos.find((t) => t.id === ID), vor = await tun(), n0 = (vor.statusVerlauf || []).length;

  // 1. le titulaire écrit sa note
  let s = await auf("fuhrpark"), p = s.page; await rein(s, "prof.fuhrpark");
  await p.locator(".pli .vp-notiz textarea").first().fill("Bus 5 steht in der Werkstatt (Übung)."); await p.locator(".pli .vp-notiz [data-anker='tagesbericht.uebergabe.speichern']").first().click(); await p.waitForTimeout(3500);
  ok("AU-5.16 : note du titulaire écrite", (await eins("select count(*)::int n from public.tagesbericht_uebergaben")).n === 1); await s.zu();

  // 2. le relais : lit, reprend l'étape bloquée du titulaire (coupure d'abord, puis deux clics d'un coup), rend sa note
  s = await auf("material"); p = s.page; await rein(s, "prof.material");
  const q = p.locator(".pli .vp-notiz [data-anker='tagesbericht.uebergabe.quittieren']").first(); await q.waitFor(); await q.click(); await p.waitForTimeout(4000);
  ok("AU-5.16 : « Gelesen und übernommen » écrit par le relais", (await eins("select count(*)::int n from public.tagesbericht_uebergabe_quittungen")).n === 1); const g = await text(s); ok("la pièce « Gelesen » est faite", /Die Vertretung hat die Notiz gelesen/.test(g), g.slice(0, 420)); await foto(s, "audit-gelesen-material-1440");
  const r = p.locator(".pli .vp-notiz [data-anker='tagesbericht.rueckgabe.text']").first(); ok("la note de retour se propose au relais", (await r.count()) === 1);
  if (await r.count()) { await r.fill("Werkstatt erinnert, Termin fehlt noch (Übung)."); await p.locator(".pli .vp-notiz [data-anker='tagesbericht.rueckgabe.speichern']").first().click(); await p.waitForTimeout(4000); const t = await text(s); ok("AU-5.16 : note de retour écrite, la pièce le dit", /Rückgabe-Notiz geschrieben/.test(t), t.slice(0, 500)); }
  await p.locator(".pi-leiste .pi-knopf").first().click(); await p.waitForTimeout(600); await rein(s, "prof.fuhrpark"); const c = await text(s);
  ok("C11 : la fiche dit le porteur du moment, une seule remise", /Jetzt trägt es Material[^\s.]*\./.test(c) && /genau einmal/.test(c) && (await p.locator('.pli [data-vp-traeger="material"][data-wechsel="1"]').count()) === 1, c.slice(0, 200)); await foto(s, "audit-traeger-1440");
  await etage(s, "dossiers"); const tuer = p.locator(`.pli [data-vp-dossier="${ID.split(":folge_")[0].replace(/^kette:/, "")}"]`); if (await tuer.count()) await tuer.click(); await p.locator('.pli [data-ergebnis][data-stand="hakt"]').first().click(); await p.waitForTimeout(200);
  const wieder = p.locator(".pli .vp-zimmer .vp-ja"); ok("AU-5.16 : le relais a le droit de reprendre l'étape du titulaire", (await wieder.count()) === 1, (await text(s, ".pli .vp-zimmer")).slice(0, 400));
  const schreibt = () => s.schreiben.filter((x) => /koordination|todos/.test(x.pfad + x.body)).length;
  s.stoerung = (pfad, m) => m !== "GET" && !/_lesen/.test(pfad) && /\/rpc\/|app_state/.test(pfad); await wieder.click(); await p.waitForTimeout(200); await p.locator(".pli .vp-zimmer .vp-ja").click(); await p.waitForSelector(".pli .vp-zimmer [role=status]", { timeout: 30000 }).catch(() => {});
  const aus1 = await text(s, ".pli .vp-zimmer"), nach1 = await tun(); ok("AU-8.5 : coupure → rien d'écrit, et l'écran le dit", nach1.status === "blockiert" && /Nicht gespeichert|noch einmal/.test(aus1), `${nach1.status} · ${aus1.slice(-260)}`); await foto(s, "audit-coupure-1440");
  s.stoerung = null; const w0 = schreibt(); await wieder.first().click(); await p.waitForTimeout(200);
  await p.evaluate(() => { const b = document.querySelector(".pli .vp-zimmer .vp-ja"); b.click(); b.click(); }); await p.waitForTimeout(5000); const nach = await tun(), neu = (nach.statusVerlauf || []).slice(n0);
  ok("AU-8.5 : nouvel essai avec double clic → UNE seule étape au journal de la tâche", nach.status === "in_arbeit" && neu.length === 1, `${nach.status} · ${JSON.stringify(neu.map((x) => [x.von, x.nach, x.rolle]))} · ${schreibt() - w0} écriture(s)`);
  ok("C11 : la tâche garde son titulaire (une seule attribution)", nach.besitzerRolle === "fuhrpark" && (await koord()).todos.filter((t) => t.id === ID).length === 1, nach.besitzerRolle); await foto(s, "audit-relais-1440");
  ok("console du relais", !s.konsole.some((x) => /pageerror|React/i.test(x)), s.konsole.filter((x) => /pageerror|React/i.test(x)).join(" | ")); await s.zu();

  // 3. l'urgence critique va droit à la direction, une fois
  s = await auf("chefin"); p = s.page; await rein(s, "prof.fuhrpark"); const eil = p.locator(".pli .vp-eilt [data-vp-eil]").first(); ok("AU-5.16 : la porte « Eilt » est là", (await eil.count()) === 1, (await text(s)).slice(0, 300));
  const fuerChef = async () => (await koord()).todos.filter((t) => t.besitzerRolle === "chefin" && /^Eilt: /.test(t.titel)).length;
  await eil.click(); const ja = p.locator(".pli .vp-eilt [data-hand-ja]"); await ja.waitFor(); await foto(s, "audit-eilt-1440"); ok("rien n'est parti avant le Ja", (await fuerChef()) === 0); await ja.click(); await p.waitForTimeout(6000);
  ok("AU-5.16 : la direction a la tâche", (await fuerChef()) === 1, (await text(s, ".pli .vp-eilt")).slice(0, 300)); await eil.click(); await p.waitForTimeout(300); await eil.click(); await p.waitForTimeout(3000); const nochmal = await text(s, ".pli .vp-eilt");
  ok("une deuxième demande est refusée", /schon offen/.test(nochmal) && (await fuerChef()) === 1, nochmal.slice(0, 400)); await s.zu();

  // 3b. la suppléance finit pendant que la demande « Ja » du relais est ouverte : le serveur refuse ; ensuite, plus de bouton
  await setzen((v) => Object.assign(v.todos.find((t) => t.id === ID), { status: "blockiert", blockGrund: "Werkstatt antwortet nicht (Übung)" }));
  const hakt = async () => { await rein(s, "prof.fuhrpark"); await etage(s, "dossiers"); const w = p.locator(`.pli [data-vp-dossier="${ID.split(":folge_")[0].replace(/^kette:/, "")}"]`); if (await w.count()) await w.click(); await p.locator('.pli [data-ergebnis][data-stand="hakt"]').first().click(); await p.waitForTimeout(200); };
  s = await auf("material"); p = s.page; await hakt(); await p.locator(".pli .vp-zimmer .vp-ja").click(); await p.waitForTimeout(200);
  await bank.db.query("update public.tagesbericht_fenster set von = current_date - 4, bis = current_date - 1"); await p.locator(".pli .vp-zimmer .vp-ja").click(); await p.waitForSelector(".pli .vp-zimmer [role=status]", { timeout: 30000 }).catch(() => {}); const spaet = await text(s, ".pli .vp-zimmer");
  ok("AU-5.16 : suppléance finie entre-temps, le serveur refuse et rien n'est écrit", (await tun()).status === "blockiert" && /darf die Vertretung hier nicht/.test(spaet), `${(await tun()).status} · ${spaet.slice(-200)}`); await s.zu();
  s = await auf("material"); p = s.page; await hakt(); const danach = await text(s, ".pli .vp-zimmer"); ok("AU-5.16 : suppléance finie, plus de bouton, la raison est dite", (await p.locator(".pli .vp-zimmer .vp-ja").count()) === 0 && /nur das verantwortliche Profil/.test(danach), danach.slice(-200)); await s.zu();

  // 4. le retour : terminé et ouvert séparés
  await bank.db.query("update public.tagesbericht_fenster set von = current_date - 4, bis = current_date - 1");
  for (const breite of [1440, 390]) { s = await auf("chefin", breite); await rein(s, "prof.fuhrpark"); const t = await text(s);
    ok(`C11 ${breite} : au retour, l'ouvert revient, le terminé reste au relais`, /Zurück im Dienst/.test(t) && /Offenes trägt wieder Fuhrpark seit/.test(t) && /Was fertig ist, bleibt bei Material/.test(t), t.slice(0, 260)); await foto(s, `audit-retour-${breite}`); await s.zu(); }
  ok("C11 : après le retour, la tâche a toujours eu un seul titulaire", (await tun()).besitzerRolle === "fuhrpark");
} catch (e) { ok("déroulé complet", false, String(e && e.stack || e).slice(0, 600)); } finally { await bank.zu(); }
console.log(fehler.length ? `${fehler.length} ROT` : "TOUT OK"); process.exit(fehler.length ? 1 : 0);
