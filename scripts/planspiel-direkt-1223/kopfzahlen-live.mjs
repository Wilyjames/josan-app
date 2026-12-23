// C2-ANTWORTEN · G11 · les nombres de la tête (D2.kz) dans l'app montée, base inventée, recomptés depuis les Schichten que la page montre (OBJ), sans le code qui les calcule.
//   BANK_TMP=<d> node scripts/planspiel-direkt-1223/kopfzahlen-live.mjs --dist <dist avec la page bâtie> --karte <CLES.tsv> [--droles chefin,teamleiter] (le premier est la mesure des suivants) [--aus d.json]     rc 0 = tout vert
//   --gleich 1 : tous les profils lisent tout (planspiel:alles_lesen_1223, migrations de C2-PROFILE13) : les quatre nombres sont les mêmes pour tous et aucun ne dit « mindestens ». --an cle,cle : clés de plus.
import fs from "node:fs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }; process.env.TZ = "Europe/Berlin";
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"), warte = (ms) => new Promise((r) => setTimeout(r, ms)); let rot = 0; const ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` · ${String(d).slice(0, 500)}` : ""}`); if (!w) rot++; };
const bis = async (f, max = 90000) => { const t = Date.now(); while (Date.now() - t < max) { const x = await f().catch(() => null); if (x) return x; await warte(200); } return null; }, r1 = (n) => Math.round(n * 10) / 10, std = (l) => r1(l.reduce((n, x) => n + x.std, 0)), einmal = (l) => new Set(l.map((x) => x.d)).size === l.length && l.every((x) => x.d >= 0);
try {
  const bank = await bankStarten({ karte: arg("karte"), an: ["planspiel:fassung_1223", "planspiel:fassung_alle_profile_1223", ...arg("an", "").split(",").filter(Boolean)], dist: arg("dist") });
  let mass = null, vier = null;
  for (const drole of arg("droles", "chefin").split(",")) {
    const s = await bank.sitzung({ drole, breite: 1440, planspiel: false, skala: 1 }), p = s.page, K = '[data-geste="planspiel-reiter-planspiel"]', N = drole + " · ";
    await p.reload({ waitUntil: "domcontentloaded" }); await p.waitForSelector("nav", { timeout: 90000 }); await s.ruhig(15000); await s.geh("/mein_zwilling"); await p.waitForSelector(K, { timeout: 60000 }); await s.ruhig(6000); await p.click(K);
    const D = await bis(async () => { for (const f of p.frames()) if (/\/stadt(\.html)?(\?|$)/.test(f.url())) { const x = await f.evaluate(() => (window.FERTIG === 1 && window.frameElement.className === "" && !RE.wird && RE.kz ? { kz: RE.kz, f: RE.f && RE.f.map((q) => [q.id, q.bis]), o: OBJ.map((o, d) => ({ d, a: o.a, u: o.u, w: o.w, q: o.q && o.q[0], s: o.s })), el: [...new Set((HAUS.einsatzleitung ? HAUS.einsatzleitung.r : []).flatMap((r) => r[3]))] } : null)).catch(() => null); if (x) return x; } return null; }, 45000);
    if (!D) { const w = []; for (const f of p.frames()) w.push(f.url().replace(/^.*?\/\/[^/]+/, "") + " " + JSON.stringify(await f.evaluate(() => ({ fertig: window.FERTIG, re: typeof RE !== "undefined" && { wird: RE.wird, kz: !!RE.kz, sh: !!RE.sh, ng: RE.ng } })).catch((e) => String(e).slice(0, 80)))); ok(N + "D2.kz ist da", false, w.join(" | ")); await s.zu(); continue; }
    if (arg("aus")) fs.writeFileSync(arg("aus").replace(/(\.json)?$/, `-${drole}.json`), JSON.stringify(D));
    const { kz } = D, [heute, uhr] = kz.stand, L = kz.luecke; ok(N + "D2.kz ist da", true, `offen ${L.offen}, möglich ${L.moeglich}, netto ${L.netto}, nicht gerechnet ${JSON.stringify(L.nichtGerechnet)}, dringend ${kz.dringend && kz.dringend.n}, ${kz.blockaden.map((b) => `${b.grund} ${b.frei}/${b.betroffen}`)}, plan ${kz.planIst.plan} ist ${kz.planIst.ist} aus ${kz.planIst.ausgefallen} unbek ${kz.planIst.unbekannt}`);
    ok(N + "jede Zahl ist die Summe ihrer Liste", L.kommt.std === std(L.kommt.l) && L.vorbei.std === std(L.vorbei.l) && r1(L.kommt.std + L.vorbei.std) === L.offen && kz.blockaden.every((b) => b.betroffen === std(b.l) && b.frei === std(b.l.filter((x) => x.allein))) && kz.planIst.plan === std(kz.planIst.l) && (!kz.dringend || kz.dringend.n === kz.dringend.l.length));
    ok(N + "keine Schicht zweimal, jede hat ihren Platz", einmal([...L.kommt.l, ...L.vorbei.l]) && einmal(kz.planIst.l) && (!kz.dringend || einmal(kz.dringend.l.flatMap((x) => x.schichten))));
    ok(N + "geplant geht auf, ganz und je Baustelle", [kz.planIst, ...kz.planIst.je].every((x) => Math.abs(x.plan - x.ist - x.ausgefallen - x.unbekannt) < 0.11) && Math.abs(r1(kz.planIst.je.reduce((n, x) => n + x.plan, 0)) - kz.planIst.plan) < 0.6);
    // recompté depuis ce que la page montre : jour, heure, étapes
    const min = (t, h) => Date.parse(`${t}T${h}:00Z`) / 6e4, jetzt = min(heute, uhr), seite = D.o.filter((o) => o.a === "schicht" && (D.el.length ? D.el.includes(o.d) : /^\S+tag|^Mittwoch/.test(o.u || "")) && /^\w+, \d\d\.\d\d\.\d{4}/.test(o.u || "") && o.w && o.w.length === 7 && !/storniert|entfällt/i.test(o.w[0][1])).map((o) => { const t = /(\d\d)\.(\d\d)\.(\d{4})/.exec(o.u), h = /^(\d\d:\d\d)–(\d\d:\d\d) Uhr/.exec(o.q || ""), tag = `${t[3]}-${t[2]}-${t[1]}`; return { ...o, tag, vorbei: h ? min(tag, h[2]) + (h[2] <= h[1] ? 1440 : 0) <= jetzt : tag < heute }; });
    if (drole === "chefin" || D.el.length) {
      ok(N + "so viele Schichten wie im Haus der Einsatzleitung", seite.length === L.schichten, `${seite.length} · ${L.schichten}`);
      const nie = seite.filter((o) => o.w[1][2] === "x"), im = (l) => new Set(l.map((x) => x.d)); ok(N + "„Niemand eingeteilt“ ist dieselbe Liste wie im Haus", nie.every((o) => (o.vorbei ? im(L.vorbei.l) : im(L.kommt.l)).has(o.d)) && [...L.kommt.l, ...L.vorbei.l].filter((x) => x.grund === "niemand").length === nie.length, nie.length);
      ok(N + "„vorbei“ stimmt mit den Uhrzeiten des Hauses", seite.filter((o) => o.vorbei).length === kz.planIst.schichten, `${seite.filter((o) => o.vorbei).length} · ${kz.planIst.schichten}`);
      const zus = seite.filter((o) => !o.vorbei && o.w[1][2] !== "x" && /^\d+ von \d+ zugesagt/.test(o.w[2][1])), b = kz.blockaden.find((x) => x.grund === "zusage"); ok(N + "„Zusage fehlt“ ist dieselbe Liste wie im Haus", zus.length === (b ? b.schichten : 0), `${zus.length} · ${b && b.schichten}`);
    }
    // un autre profil lit moins : son nombre est le même, ou il dit « mindestens » et nomme ce qui manque
    const ueb = await bis(async () => { for (const f of p.frames()) if (/\/stadt\.html/.test(f.url())) { const t = await f.evaluate(() => (window.frameElement.className === "" ? (document.querySelector('[data-do="uebK:luecke:0"]') || {}).innerText || "" : null)); if (t != null) return { t: t.replace(/\s+/g, " ") }; } return null; }, 5000), ng = (L.ng || []).map((x) => x.name);
    if (mass == null) mass = L.kommt.std; else ok(N + "gleiche Lücke wie die Leitung, oder „mindestens“ mit Namen", L.kommt.std === mass || (L.kommt.std < mass && ng.length > 0 && (!ueb || !ueb.t || (/mindestens/.test(ueb.t) && ng.every((n) => ueb.t.includes(n))))), `${L.kommt.std} von ${mass} · ${ng} · ${ueb && ueb.t}`);
    // les quatre nombres de la tête : la Lücke (offen, netto), la plus grande cause, Dringendes, geplant gegen gearbeitet
    const V = { offen: L.kommt.std, netto: L.netto, ursache: kz.blockaden[kz.blockade] ? [kz.blockaden[kz.blockade].grund, kz.blockaden[kz.blockade].frei] : null, dringend: kz.dringend && kz.dringend.n, planIst: [kz.planIst.plan, kz.planIst.ist, kz.planIst.ausgefallen, kz.planIst.unbekannt] }, fehlt = (L.ng || []).map((x) => x.name || x); vier = vier || V;
    const anders = Object.keys(V).filter((k) => JSON.stringify(V[k]) !== JSON.stringify(vier[k])).map((k) => `${k}: ${JSON.stringify(V[k])} statt ${JSON.stringify(vier[k])}`);
    if (arg("gleich") === "1") ok(N + "dieselben vier Zahlen wie die Leitung, ohne „mindestens“", !anders.length && !fehlt.length, [...anders, fehlt.length ? "nicht gelesen: " + fehlt.join(", ") : ""].filter(Boolean).join(" · ") || "gleich");
    else ok(N + "eine andere Zahl nennt, was nicht gelesen ist", !anders.length || fehlt.length > 0, [...anders, fehlt.join(", ")].join(" · "));
    await s.zu();
  }
  await bank.zu();
} catch (e) { ok("Ablauf ganz", false, String((e && e.stack) || e).slice(0, 1500)); }
console.log(rot ? `ROT: ${rot}` : "ALLES GRÜN"); process.exit(rot ? 1 : 0);
