// PLANSPIEL 1222 · K7 — AU-6.9 et AU-4.2l DANS L'APP MONTÉE (vrais clics, base inventée) : deux erreurs mesurées → le serveur suspend →
// l'écran le dit → « Wieder selbst machen lassen » ; « Übernehmen » puis « Rückgängig » rend « wie der Bereich » ; un refus n'est pas une correction ;
// « Vorschläge » (Der Zwilling) et l'Autopilot disent le même nombre.
//   node scripts/planspiel-ville-autopilot-1222/aussetzen.mjs --karte <CLES….tsv> [--dist <build>] [--aus <captures>]
import { bank, KEY, BILD, AUS, q, soll, kat, hinein, uuid, rot, rotPlus } from "./saat.mjs";
const AUSSETZEN = "zwilling:aussetzen_1222", INNEN = "planspiel:innen_modell_1222";
const eigen = async (id) => { const r = await q("select stufe from public.zwilling_autonomie where katalog_id = $1", [id]); return r.length ? r[0].stufe : "wie der Bereich"; }, stufe = async (id) => (await q("select public.zwilling_autonomie_stufe($1) s", [id]))[0].s;
try {
  await bank.kartePosen([KEY, BILD, AUSSETZEN, INNEN], ["planspiel:fassung_1223"]);
  const frei = (await q("select k.id, k.eintrag e from public.zwilling_katalog k where k.art = 'aktion' and k.domaene = 'ablaeufe' and k.modul <> 'lohn' and public.zwilling_autonomie_stufe(k.id) = 4 and not exists (select 1 from public.zwilling_autonomie a where a.katalog_id = k.id) order by k.id limit 4"));
  const messen = async (id, e, n) => { for (let i = 0; i < n; i += 1) await q("select public.zwilling_autonomie_messen($1, $2)", [id, e]); };
  // des propositions : trois vieilles de 40 jours, deux de paie (jamais dites)
  const [a0] = await q("select ablauf_id from public.netz_motor_aktionen where zustand = 'vorgeschlagen' limit 1"), lohn = (await q("select id from public.tagesbericht_ablaeufe where id ~ 'lohn' limit 1"))[0];
  for (let i = 0; i < 5; i += 1) await q("insert into public.netz_motor_aktionen (id, schluessel, aktion, ablauf_id, nr, anlass, stufe, gewollt, schutz, zustand, erstellt_am) values ($1,$2,'starten',$3,1,'probe:k7',1,3,$4,'vorgeschlagen', now() - $5::interval)", [uuid(300 + i), `probe:alt:${i}`, i < 3 ? a0.ablauf_id : lohn ? lohn.id : a0.ablauf_id, i < 3 ? "kunde" : "paie", i < 3 ? "40 days" : "1 day"]);
  for (const [i, breite] of [1440, 390].entries()) {
    const A = frei[i * 2], B = frei[i * 2 + 1];
    await messen(A.id, "fehler", 1); soll(`${breite} : une erreur ne suspend pas`, (await stufe(A.id)) === 4); await messen(A.id, "fehler", 1); soll(`${breite} : la deuxième de suite suspend, au serveur`, (await stufe(A.id)) === 2, await stufe(A.id));
    await messen(B.id, "ausgefuehrt", 6); await messen(B.id, "korrigiert", 3); await messen(B.id, "ausgefuehrt", 1);   // trop corrigée : « Stufe 3 ratsam », sans erreurs de suite
    const s = await bank.sitzung({ drole: "chefin", breite, skala: breite === 390 ? 2 : 1 }), p = s.page; await hinein(s, "org.haende"); await p.waitForSelector('[data-haus="ap.netz"]', { timeout: 20000 }); await s.ruhig(8000); await p.click('[data-haus="ap.netz"]'); await p.waitForTimeout(500);
    const karte = `.vw-karte[data-art="ausgesetzt"]:has(b:text("${A.e}: ausgesetzt"))`, t = await p.textContent(karte, { timeout: 8000 }).catch(() => ""); soll(`${breite} : suspendu, dit et expliqué`, /ausgesetzt.*Zweimal hintereinander nicht gelungen.*schlägt er nur noch vor.*Vorher: Stufe 4, wie der Bereich/.test(t), t);
    if (AUS) { await p.evaluate(() => document.querySelector('.vw-karte[data-art="ausgesetzt"]').scrollIntoView({ block: "center" })); await s.bild(`${AUS}/app-ausgesetzt-${breite}.png`); }
    await p.click(`${karte} [data-geste="autopilot-weiter"]`); await p.waitForSelector(".va-meldung"); await p.waitForFunction((x) => ![...document.querySelectorAll('.vw-karte[data-art="ausgesetzt"] b')].some((b) => b.textContent.startsWith(x)), A.e, { timeout: 10000 }).catch(() => {});
    soll(`${breite} : repris à la main, comme le Bereich`, (await eigen(A.id)) === "wie der Bereich" && (await stufe(A.id)) === 4 && !(await p.$(karte)), await p.textContent(".va-meldung"));
    const auf = (id) => p.evaluate((x) => document.querySelector(`[data-oid="${x}"]`)?.click(), `stufe:${id}`); await auf(B.id); await p.waitForSelector('[data-geste="autopilot-stufe"]', { timeout: 8000 }); soll(`${breite} : une action trop corrigée : « Stufe 3 » conseillée`, /Übernehmen: Stufe 3/.test(await p.textContent('[data-geste="autopilot-stufe"]')), await p.textContent('[data-geste="autopilot-stufe"]'));
    await p.click('[data-geste="autopilot-stufe"]'); await p.waitForSelector('[data-geste="autopilot-zurueck"]'); soll(`${breite} : « Übernehmen » écrit 3`, (await eigen(B.id)) === 3); await p.waitForTimeout(2500);
    soll(`${breite} : aucune « Stufe 2 » sans mesure nouvelle`, !(await p.$(`[data-oid="stufe:${B.id}"]`)) && /neu eingestellt/.test(await p.textContent(".va")));
    await p.click('[data-geste="autopilot-zurueck"]'); await p.waitForFunction(() => /folgt wieder dem Bereich/.test(document.querySelector(".va-meldung")?.textContent || ""), null, { timeout: 10000 }).catch(() => {}); soll(`${breite} : « Rückgängig » rend l'état d'avant`, (await eigen(B.id)) === "wie der Bereich", `${await p.textContent(".va-meldung")} · ${await eigen(B.id)}`);
    const quer = await p.evaluate(() => [...document.querySelectorAll(".va > *")].filter((x) => x.getBoundingClientRect().right > innerWidth + 1).map((x) => x.className)); soll(`${breite} : rien ne déborde`, !quer.length, quer); soll(`${breite} : console sans erreur du morceau`, !s.konsole.some((x) => /ville-autopilot|pageerror/.test(x)), s.konsole.slice(0, 3)); await s.zu();
  }
  { // AU-4.2l : le bâtiment « Der Zwilling », pièce « Vorschläge », et l'Autopilot juste dessous
    const s = await bank.sitzung({ drole: "chefin", breite: 1440 }), p = s.page; await hinein(s, "zw.tuerme"); await p.waitForSelector(".va .gb-raum", { timeout: 20000 }); await s.ruhig(8000);
    const r = await p.evaluate(() => { const t = (w, n) => [...document.querySelectorAll(".gb-raum")].filter((x) => !!x.closest(".va") === w && new RegExp(`^\\d${n}(?=\\d|\\D)`).test(x.textContent)).map((x) => x.textContent.slice(0, 80)); return { zwilling: t(false, "Vorschläge"), autopilot: t(true, "Vorschlag"), zahl: document.querySelector('[data-zahl="wartet"] strong')?.textContent }; });
    const n = (x) => Number((String(x[0]).match(/(\d+) Abl/) || [])[1]); soll("1440 : « Vorschläge » et l'Autopilot : le même nombre (au moins les quatre semées ; le soir, l'heure en ajoute)", n(r.zwilling) >= 4 && n(r.zwilling) === n(r.autopilot), r); if (AUS) await s.bild(`${AUS}/app-vorschlaege-1440.png`); await s.zu();
  }
} catch (e) { rotPlus(); console.log("ROT", e); }
console.log(rot ? `${rot} rouge(s)` : "tout vert"); await bank.zu(); process.exit(rot ? 1 : 0);
