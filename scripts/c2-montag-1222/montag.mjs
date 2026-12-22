// ============================================================
//  C2-LUECKEN-A · 22.12.2026 — LE BANC « LUNDI 05:40 À 05:52 » (audit du Chef, § 10 : AU-10.1 à 10.6, C1, C2, C3, C8, C9)
//  L'app montée, la base d'essai PGlite, des personnes inventées, de vrais clics. Après chaque geste la BASE est relue.
//  Chaque motif d'échec de l'audit est une assertion ; un rouge est un vrai défaut, avec la fenêtre qui en répond. Jamais affaibli ici.
//    node scripts/c2-montag-1222/montag.mjs <CLES-PROD.tsv> --dist <app construite> [--aus <dossier>] [--fall haupt,C1,…] [--breite 1440] [--ohne clé,clé]
//  Sans --fall : tout. « anfang » pose les points de reprise (05:40 et 05:43), puis les cas partent chacun dans leur processus, deux à la fois.
//  Sortie : <aus>/<fall>.json, <aus>/ERGEBNIS.md, captures ; code 1 s'il reste un rouge.
// ============================================================
import fs from "node:fs"; import path from "node:path"; import { spawn } from "node:child_process"; import { fileURLToPath } from "node:url";
const [karte, ...rest] = process.argv.slice(2), opt = (n, d = null) => { const i = rest.indexOf("--" + n); return i < 0 ? d : rest[i + 1]; };
const AUS = path.resolve(opt("aus", "montag-ergebnis")), BREITE = Number(opt("breite", 1440)), FALL = opt("fall"), DIST = opt("dist"), OHNE = (opt("ohne") || "").split(",").filter(Boolean);
const NACH = ["haupt", "C1", "C2", "C3", "C8", "C9"], punkt = (n) => path.join(AUS, `punkt-${n}.tar`);
if (!karte) { console.error("montag.mjs <CLES-PROD.tsv> --dist <app>"); process.exit(2); }
fs.mkdirSync(AUS, { recursive: true });

if (!FALL || FALL.includes(",")) {   // chef d'orchestre : aucun navigateur ici
  const faelle = FALL ? FALL.split(",") : ["anfang", ...NACH], eins = (f) => new Promise((ok) => { const p = spawn(process.execPath, [fileURLToPath(import.meta.url), karte, ...rest.filter((x, i) => x !== "--fall" && rest[i - 1] !== "--fall"), "--fall", f], { stdio: ["ignore", fs.openSync(path.join(AUS, `${f}.log`), "w"), "inherit"] }); p.on("close", ok); });
  if (faelle.includes("anfang")) await eins("anfang");
  const offen = faelle.filter((f) => f !== "anfang"); await Promise.all([0, 1].map(async () => { while (offen.length) await eins(offen.shift()); }));
  const alle = faelle.flatMap((f) => { try { return JSON.parse(fs.readFileSync(path.join(AUS, `${f}.json`), "utf8")); } catch { return [{ fall: f, id: "—", was: "le cas a rendu son résultat", ok: false, fenster: "LUECKEN-A (banc)", erhalten: "aucun fichier de résultat" }]; } });
  const z = (x) => String(x ?? "").replace(/\|/g, "·").replace(/\n/g, " ").slice(0, 260), rot = alle.filter((a) => !a.ok);
  fs.writeFileSync(path.join(AUS, "ERGEBNIS.md"), [`# Lundi 05:40, largeur ${BREITE}`, "", `${alle.length} contrôles, ${alle.length - rot.length} verts, ${rot.length} rouges.`, "", "| Cas | Ligne | Attendu | Obtenu (relu) | Verdict | Fenêtre |", "|---|---|---|---|---|---|", ...alle.map((a) => `| ${a.fall} | ${a.id} | ${z(a.was)} | ${z(a.erhalten)} | ${a.ok ? "vert" : "**rouge**"} | ${a.ok ? "" : a.fenster} |`)].join("\n") + "\n");
  console.log(`${alle.length} contrôles, ${rot.length} rouges → ${path.join(AUS, "ERGEBNIS.md")}`); for (const r of rot) console.log(`ROUGE ${r.fall} ${r.id} [${r.fenster}] ${r.was} — ${z(r.erhalten)}`);
  process.exit(rot.length ? 1 : 0);
}

const { montagStarten, P } = await import("./socle.mjs"); const G = await import("./gesten.mjs"); const { GRUND_PRIVAT } = await import("./welt.mjs");
const reihe = [], schreibe = () => fs.writeFileSync(path.join(AUS, `${FALL}.json`), JSON.stringify(reihe, null, 1));
const pruefe = (id, was, ok, erhalten, fenster) => { reihe.push({ fall: FALL, id, was, ok: !!ok, erhalten: typeof erhalten === "string" ? erhalten : JSON.stringify(erhalten), fenster }); console.log(`${ok ? "  ok  " : "ROUGE "} ${id} ${was} — ${String(typeof erhalten === "string" ? erhalten : JSON.stringify(erhalten)).slice(0, 300)}`); schreibe(); };
const start = (n, uhr) => montagStarten({ karte, dist: DIST, ohne: OHNE, ...(n ? { ab: punkt(n), abUhr: uhr } : {}) });
const bild = (s, n) => s.bild(path.join(AUS, `${FALL}-${n}-${s.page.viewportSize().width}.jpg`));
const montag = (z) => (z.find((x) => x.tag === 0) || {}).arbeitet, rest4 = (z) => z.filter((x) => x.tag > 0).map((x) => x.arbeitet);
const nurEnno = (z) => rest4(z).length === 4 && rest4(z).every((n) => n === P.weg.name);
const conf = async (M, wer) => { const c = (await M.kv("state:conf2")) || {}; const k = Object.keys(c).find((x) => x.startsWith("28.12-03.01.27_") && (x.endsWith(wer.id) || x.endsWith(wer.name.toLowerCase()))); return k ? ((c[k].schichten || {})["b0:t0:p0"] || {}).st || null : null; };
const planPost = async (M, wer) => ((await M.kv("state:msgs")) || []).filter((n) => n.maId === wer.id && n.from === "dispo" && /Einsatzplan KW 53/.test(n.text));   // ce que le téléphone reçoit vraiment
const chefin = async (M) => { const s = await M.sitzung({ drole: "chefin", breite: BREITE }); await G.woche53(s); return s; };
const nurKern = (t) => /Ersatz einsetzen|Plan senden/.test(t);

const FAELLE = {
  async anfang() {
    const M = await start(); await M.sichern(punkt("0540"));
    const ma = await M.sitzung({ drole: "mitarbeiter", breite: 390, planspiel: false }), ch = await chefin(M), v = await G.haus(ch);
    pruefe("AU-10.1", "avant l'annonce, Musterstadt est verte : toutes les Schichten confirmées", /alle Schichten bestätigt/.test(v.haus), v.haus, "PLAN-STUNDE");
    pruefe("AU-10.1", "à 05:40 rien n'est encore travaillé : « Durchgeführt » ne compte pas la semaine à venir", /^(0|nicht|noch)/.test(v.durchgefuehrt || ""), v.durchgefuehrt, "PLAN-STUNDE");
    await G.krankMelden(ma); const a = ((await M.kv("state:antraege")) || []).filter((x) => JSON.stringify(x).includes(GRUND_PRIVAT));
    pruefe("AU-10.1", "une seule annonce en base, pour le lundi seulement", a.length === 1 && a[0].von === "2026-12-28" && a[0].bis === "2026-12-28", a.map((x) => [x.typ, x.von, x.bis, x.st || x.status]), "LUECKEN-A");
    const el = await M.sitzung({ drole: "einsatzleiter", breite: 1440, planspiel: false }); await G.krankBestaetigen(el); await M.uhr("05:41");
    const [frei, h, sek] = await G.bis(() => G.haus(ch), (x) => x.haus && !/alle Schichten bestätigt/.test(x.haus), 60);
    pruefe("AU-10.2", "l'absence acceptée se voit dans la ville restée ouverte, sans rechargement", frei, `${sek} s · ${h.haus} · Stand ${h.stand}`, "PLAN-STUNDE, bestaetigung (D7)");
    pruefe("AU-10.2", "une seule perte de 7,5 Std., jamais la semaine", /7,5 Std\. verloren/.test(h.verloren || "") || /7,5 Std\. nicht bestätigt/.test(h.haus), `Bestätigt ${h.bestaetigt} · ${h.verloren}`, "PLAN-STUNDE");
    await el.geh("/plan"); await el.page.waitForTimeout(6000); await el.ruhig(); await bild(ch, "0541");
    const post = ((await M.kv("state:notifv2")) || []).filter((n) => /krank|Abwesen/i.test(n.titel || "") && n.an === "dispo:einsatzleiter" || (n.typ || "").includes("krank"));
    pruefe("AU-10.2", "une absence = une annonce par destinataire", new Set(post.map((n) => n.an)).size === post.length, post.map((n) => [n.an, n.titel]), "Kommunikation");
    await M.uhr("05:43"); await M.sichern(punkt("0543")); await M.zu();
  },

  async haupt() {
    const M = await start("0543", "05:43"), ch = await chefin(M);
    // 05:41 · trois possibilités
    const w = await G.wennJemand(ch, P.weg.name); await bild(ch, "0541-moeglich");
    pruefe("AU-10.2", "trois possibilités distinctes, chacune avec un nom", w.optionen.length === 3 && [P.gut, P.gut2, P.gut3].every((p) => w.optionen.some((o) => o.includes(p.name))), w.optionen, "WENN-EINS");
    pruefe("AU-10.2", "aucune personne exclue n'est proposée", ![P.ohneFahrerlaubnis, P.unbekannt, P.abgelaufen, P.krank, P.urlaub].some((p) => w.optionen.some((o) => o.includes(p.name))), w.optionen, "WENN-EINS");
    const tage = [...w.text.matchAll(/Musterstadt Gbf · (\w\w \d\d\.\d\d\.\d{4})/g)].map((x) => x[1]);
    pruefe("AU-10.2", "l'absence enregistrée est d'un jour : une seule Schicht touchée", new Set(tage).size === 1, tage, "WENN-EINS");
    pruefe("AU-10.2", "la Schicht sans Enno est « nicht möglich » avant la solution", /Musterstadt Gbf · Mo 28\.12\.2026[^|]*\| nicht möglich \| →/.test(w.text), (/Musterstadt Gbf · Mo 28\.12\.2026[^·]*→ \| [^|]*/.exec(w.text) || [])[0], "WENN-EINS");
    pruefe("AU-10.2", "case non lue ≠ « kein Ersatz »", !/kein Ersatz/i.test(w.text), (/.{0,60}kein Ersatz.{0,60}/i.exec(w.text) || ["non dit"])[0], "WENN-EINS, NICHT-GELESEN");
    pruefe("AU-10.6", "la simulation n'a rien écrit", montag(await M.zeile(0, 0)) === P.weg.name, await M.zeile(0, 0), "WENN-EINS");
    // 05:43 · choix
    const l = await G.listeAuf(ch, nurKern); await bild(ch, "0543-liste");
    pruefe("AU-10.3", "la liste ne remplace que le lundi", !l.alle.some((x) => !G.nurMontag(x)), l.alle.map((x) => x.slice(0, 110)), "WENN-EINS (il lit la semaine)");
    pruefe("AU-10.3", "la liste traite la voiture : Enno conduisait trois personnes", l.alle.some((x) => /Fahr(t|er|zeug|gemeinschaft)/i.test(x.replace(/Die weiteren Schritte[^|]*/, ""))), l.alle.map((x) => x.slice(0, 40)), "UEBERNEHMEN, WENN-EINS");
    const e = await G.ja(ch), z = await M.zeile(0, 0); await bild(ch, "0543-fertig");
    pruefe("AU-10.3", "le plan en base : Kira le lundi, Enno les quatre autres jours, l'origine gardée", montag(z) === P.gut.name && nurEnno(z) && z[0].gemeldet === P.weg.name, z, "UEBERNEHMEN");
    pruefe("AU-10.3", "la question d'envoi nomme les destinataires", (e.frage || "").includes(P.gut.name), e.frage, "UEBERNEHMEN");
    pruefe("AU-10.3", "le « Ja » se termine en moins de 30 s", e.sek < 30, `${e.sek} s`, "UEBERNEHMEN, VITESSE");
    pruefe("AU-10.3", "des pas écartés volontairement ne font pas « nur teilweise übernommen »", !/teilweise/.test(e.text), e.text.slice(0, 120), "UEBERNEHMEN");
    const post = await planPost(M, P.gut); pruefe("AU-10.3", "Kira reçoit le plan une seule fois", post.length === 1, post.map((n) => n.text.slice(0, 60)), "UEBERNEHMEN");
    const kette = ((await M.kv("state:ketten")) || []).filter((k) => k.kette === "abwesenheit"); pruefe("AU-10.3", "une seule chaîne pour l'Einsatzleitung", kette.length === 1 && kette[0].kontext.ersatz === P.gut.name, kette.map((k) => k.schritte.map((s) => `${s.code}:${s.stand}`)), "ketten");
    // 05:44 · trois rôles
    await M.uhr("05:44"); const [d1, h1, s1] = await G.bis(() => G.haus(ch), (x) => /1 Schicht nicht bestätigt/.test(x.haus), 45);
    pruefe("AU-10.4", "direction : une Schicht attend, pas de vert sans réponse", d1, `${s1} s · ${h1.haus}`, "PLAN-STUNDE");
    pruefe("AU-10.4", "la gare « Bestätigt » bouge avec le bâtiment", h1.bestaetigt !== null && !/^442,5/.test(h1.bestaetigt), `${h1.bestaetigt} · ${h1.verloren}`, "PLAN-STUNDE");
    const el = await M.sitzung({ drole: "einsatzleiter", breite: 1440, planspiel: false }); await el.geh("/heute"); await el.page.waitForTimeout(2500); await el.ruhig(); let t = await G.ganz(el); await bild(el, "0544-einsatzleitung");
    pruefe("AU-10.3", "la carte arrive à l'Einsatzleitung : son accueil dit les pas ouverts du remplacement", !/keine eigenen Schritte oder Aufträge offen/.test(t) && /Musterstadt/.test(t), (/Heute keine eigenen[^|]*/.exec(t) || [t.slice(700, 900)])[0], "ketten, Mein Zwilling (K8)");
    await el.geh("/plan"); await el.page.waitForTimeout(3000); await el.ruhig(); t = await G.ganz(el); pruefe("AU-10.4", "responsable : son Wochenplan montre Kira le lundi", t.includes(P.gut.name), t.includes(P.gut.name) ? "Kira lue" : "Kira absente", "Wochenplan");
    const ki = await G.telefon(M, "ersatz1"); t = await G.ganz(ki); await bild(ki, "0544-ersatz"); pruefe("AU-10.4", "terrain : Kira voit la mission, « offen »", /Musterstadt Gbf/.test(G.montagKarte(t)) && /offen/.test(G.montagKarte(t)), G.montagKarte(t), "Mitarbeiter-App");
    await ki.page.getByText("Heute", { exact: true }).first().click(); await ki.page.waitForTimeout(2000); t = await G.ganz(ki); pruefe("AU-10.4", "terrain : « Mein digitaler Zwilling » ne dit pas « Keine Schicht geplant » le jour où elle travaille", !/Keine Schicht geplant/.test(t), (/.{0,60}Keine Schicht geplant.{0,60}/.exec(t) || ["bon"])[0], "Mein Zwilling (K8)"); await ki.page.getByText("Plan", { exact: true }).first().click();
    const en = await G.telefon(M, "mitarbeiter"); t = await G.ganz(en); pruefe("AU-10.4", "terrain : Enno n'a plus de mission le lundi", !/Bestätigen|offen/.test(G.montagKarte(t)), G.montagKarte(t), "Mitarbeiter-App");
    for (const r of ["material", "fuhrpark", "unterkunft", "teamleiter", "ersatz1", "ersatz2"]) { const s = r === "ersatz1" ? ki : await M.sitzung({ drole: r, breite: r.startsWith("ersatz") ? 390 : 1440, planspiel: false }); const sieht = /4711|Übungsbefund/.test(await G.ganz(s)); const lese = await s.rest.alsKonto(s.konto.id, (tx) => tx.query("select count(*)::int n from public.app_state where value::text like '%4711%'")).then((x) => x.rows[0].n, (x) => "nicht gelesen: " + x.message.slice(0, 60));
      pruefe("AU-10.4", `le motif privé n'est ni montré ni lisible : ${r}`, !sieht && lese === 0, `écran ${sieht ? "OUI" : "non"} · lignes lisibles ${lese}`, "rechte"); if (r !== "ersatz1") await s.zu(); }
    pruefe("AU-10.4", "le motif privé n'est pas dans la ville de la direction", !/4711|Übungsbefund/.test(await G.stadt(ch)), "ville relue", "rechte");
    // 05:52 · sans réponse, pas de vert à l'heure ; puis la vraie réponse
    await M.uhr("05:52"); await ch.page.waitForTimeout(3000); const h2 = await G.haus(ch); pruefe("AU-10.5", "05:52 passe sans réponse : le vert ne vient jamais de l'horloge", !/alle Schichten bestätigt/.test(h2.haus), h2.haus, "PLAN-STUNDE");
    pruefe("AU-10.5", "une tâche écrite ne rend pas le poste vert", (await conf(M, P.gut)) !== "bestaetigt" && /1 Schicht nicht bestätigt/.test(h2.haus), `${await conf(M, P.gut)} · ${h2.haus}`, "PLAN-STUNDE");
    await G.zusagen(ki); pruefe("AU-10.5", "la réponse de Kira est en base", (await conf(M, P.gut)) === "bestaetigt", String(await conf(M, P.gut)), "bestaetigung");
    await ki.zu(); const [d4, h4, s4] = await G.bis(() => G.haus(ch), (x) => /alle Schichten bestätigt/.test(x.haus), 60); await bild(ch, "0552");
    pruefe("AU-10.5", "après la réponse, Musterstadt redevient verte", d4, `${s4} s · ${h4.haus} · Stand ${h4.stand}`, "PLAN-STUNDE, LUECKEN-A (klingel)");
    const k2 = ((await M.kv("state:ketten")) || []).find((k) => k.kette === "abwesenheit"); pruefe("AU-10.5", "la chaîne sait que la confirmation est là", k2 && k2.schritte.find((s) => s.code === "bestaetigung_anfordern").stand === "erledigt", k2 && k2.schritte.map((s) => `${s.code}:${s.stand}`), "ketten");
    pruefe("AU-10.4", "un seul Stand par écran", !h4.echt || h4.echt === h4.stand, `Live ${h4.stand} · Echte Daten ${h4.echt}`, "PLAN-STUNDE");
    // un écran coupé du serveur dit son retard : ni signal, ni lecture pendant dix minutes
    ch.stumm = true; ch.stoerung = () => true; await M.uhr("06:05"); await ch.page.waitForTimeout(4000); const h3 = await G.haus(ch); await bild(ch, "0605-ohne-netz");
    pruefe("AU-10.4", "un écran en retard dit son retard : l'heure de sa dernière lecture, ou « nicht gelesen »", (h3.stand && h3.stand <= "05:54") || /nicht (gelesen|aktuell)|veraltet|keine Verbindung/i.test(h3.text.slice(0, 200)), `à 06:05 : Live ${h3.stand} · Echte Daten ${h3.echt} · ${h3.text.slice(0, 90)}`, "PLAN-STUNDE"); ch.stumm = false; ch.stoerung = null;
    await M.sichern(punkt("0552")); await ch.zu(); await el.zu(); await en.zu();
    // après la vacation : heures, justificatif, accord
    await M.uhr("15:20"); const kb = await G.telefon(M, "ersatz1"); await kb.page.getByText("Heute", { exact: true }).first().click(); await kb.page.waitForTimeout(2000); { const x = await G.ganz(kb); pruefe("AU-10.6", "après sa mission, « Mein digitaler Zwilling » de Kira ne dit pas « Keine Schicht geplant » pour ce jour", !/Keine Schicht geplant/.test(x), (/.{0,50}Keine Schicht geplant.{0,50}/.exec(x) || ["bon"])[0], "Mein Zwilling (K8)"); } await kb.page.getByText("Plan", { exact: true }).first().click(); await kb.page.waitForTimeout(1500);
    await G.lnHochladen(kb, "ln-gut.pdf", "Leistungsnachweis Uebung 7,5 Std."); const ln = async () => (((await M.kv("state:ln")) || {})["28.12-03.01.27|0|0"]) || {};
    pruefe("AU-10.6", "le justificatif du lundi est en base, déposé par Kira", (await ln()).st === "hochgeladen" && (await ln()).wer === P.gut.name, await ln(), "LN");
    const lnb = await M.sitzung({ drole: "lnb", breite: 1440, planspiel: false }); await G.lnUrteil(lnb, "ln-gut.pdf"); const [d5, l5] = await G.bis(ln, (x) => x.st === "geprueft", 60); await bild(lnb, "1520-ln"); pruefe("AU-10.6", "accepté : l'état est en base", d5, l5, "LN");
    const [d6, t6] = await G.bis(() => G.ganz(kb), (x) => /LN: \| ?✓ geprüft|LN: ✓ geprüft/.test(x), 40); pruefe("AU-10.6", "Kira le voit accepté", d6, G.montagKarte(t6), "Mitarbeiter-App");
    const c2 = await chefin(M), h7 = await G.haus(c2); await bild(c2, "1520"); pruefe("AU-10.6", "la gare « Nachgewiesen » compte cet accord", !/Nachgewiesen \| noch nicht erfasst/.test(h7.text), (/Nachgewiesen \| [^|]*\| [^|]*/.exec(h7.text) || [])[0], "PLAN-STUNDE");
    pruefe("AU-10.6", "l'origine n'est jamais écrasée : Enno reste la personne prévue du lundi", (await M.zeile(0, 0))[0].gemeldet === P.weg.name && montag(await M.zeile(0, 0)) === P.gut.name, await M.zeile(0, 0), "Wochenplan"); await M.zu();
  },

  async C1() { const M = await start("0543", "05:43"), ch = await chefin(M); await G.wennJemand(ch, P.weg.name); await G.listeAuf(ch, nurKern); await G.ja(ch);
    await M.uhr("05:47"); const ki = await G.telefon(M, "ersatz1"); await G.ablehnen(ki); pruefe("AU-10.C1", "le refus de 05:47 est en base", (await conf(M, P.gut)) === "abgelehnt", String(await conf(M, P.gut)), "bestaetigung");
    const [ok, h, s] = await G.bis(() => G.haus(ch), (x) => /abgelehnt|abgesagt|abgelaufen|fehlt|nicht besetzt/i.test(x.haus), 45); await bild(ch, "refus");
    pruefe("AU-10.C1", "la ville de la direction dit le refus", ok, `${s} s · ${h.haus}`, "PLAN-DINGE, PLAN-MOTOR"); pruefe("AU-10.C1", "l'option de Kira expire et le repli est dit sans rien redemander", /Lasse Attrappe|Mila Modellmann/.test(h.text), "ville relue, repli nommé : " + /Lasse Attrappe|Mila Modellmann/.test(h.text), "PLAN-MOTOR, WENN-EINS");
    await ch.zu(); const c2 = await chefin(M), w = await G.wennJemand(c2, P.gut.name).catch((e) => ({ text: "nicht erreichbar: " + e.message.slice(0, 80), optionen: [] })); await bild(c2, "neu-gerechnet"); pruefe("AU-10.C1", "recalcul : celle qui a refusé n'est plus proposée, Lasse ou Mila l'est", w.optionen.length > 0 && !w.optionen.some((o) => o.includes(P.gut.name)) && w.optionen.some((o) => /Lasse|Mila/.test(o)), w.optionen.length ? w.optionen : w.text.slice(0, 300), "WENN-EINS");
    pruefe("AU-10.C1", "aucun vert", !/alle Schichten bestätigt/.test((await G.haus(c2)).haus), (await G.haus(c2)).haus, "PLAN-STUNDE"); await M.zu(); },

  async C2() { const M = await start("0543", "05:43"), ch = await chefin(M); await G.wennJemand(ch, P.weg.name); const l = await G.listeAuf(ch, nurKern);
    // entre l'aperçu et l'accord : le Fuhrpark retire la voiture de l'équipe, et un collègue prend Kira à la même heure
    const f = await M.kv("state:fuhrpark"); f.fahrzeuge.find((x) => x.id === "pa-fz-1").status = "werkstatt"; await M.sql("update public.app_state set value = $1, version = version + 1, updated_at = now() where key = 'state:fuhrpark'", [JSON.stringify(f)]); await M.verteilen(); await ch.page.waitForTimeout(3000);
    const vor = await G.blatt(ch), e = await G.ja(ch, { senden: false }); await bild(ch, "konflikt"); const t = vor + " " + e.text + " " + e.hinweis;
    pruefe("AU-10.C2", "la voiture prise entre l'aperçu et l'accord est dite avant d'écrire", /XX-UE 100|Kastenwagen|Fahrzeug/.test(t), t.slice(0, 400), "UEBERNEHMEN"); pruefe("AU-10.C2", "un nouvel accord est demandé, rien n'est écrit en attendant", montag(await M.zeile(0, 0)) === P.weg.name, await M.zeile(0, 0), "UEBERNEHMEN");
    pruefe("AU-10.C2", "la voiture figure parmi les pas de la liste", l.alle.some((x) => /XX-UE|Fahrzeug|Fahrt übernehmen/.test(x)), l.alle.map((x) => x.slice(0, 40)), "UEBERNEHMEN, WENN-EINS"); await M.zu(); },

  async C3() { const M = await start("0543", "05:43"), ch = await chefin(M); await G.wennJemand(ch, P.weg.name); await G.listeAuf(ch, (t) => /Ersatz einsetzen|Unterkunft zuordnen|Plan senden/.test(t));
    ch.stoerung = (pfad, m, body, url) => !["GET", "HEAD"].includes(m) && /state:unterkunft|unterkunft_/.test(`${pfad} ${body.slice(0, 200)} ${decodeURIComponent(url)}`) && !/_lesen/.test(pfad);
    const e = await G.ja(ch); await bild(ch, "teil"); const z = await M.zeile(0, 0), post1 = (await planPost(M, P.gut)).length; const belegt = async () => (await M.kv("state:unterkunft")).unterkuenfte.flatMap((u) => u.belegungen || []).filter((b) => b.maId === P.gut.id).length;
    pruefe("AU-10.C3", "l'étape 2 tombe : la liste dit laquelle, le reste n'est pas prétendu fait", /nicht|fehlgeschlagen|offen|wartet/.test((/Unterkunft zuordnen \| [^|]*/.exec(e.text) || [""])[0]) && (await belegt()) === 0, (/[^|]*teilweise[^|]*|Unterkunft zuordnen \| [^|]*/.exec(e.text) || [e.text.slice(0, 200)])[0] + ` · lits en base ${await belegt()}`, "UEBERNEHMEN");
    pruefe("AU-10.C3", "l'étape 1 est écrite une fois", montag(z) === P.gut.name, z, "UEBERNEHMEN"); ch.stoerung = null;
    const p = ch.page; await p.getByRole("button", { name: /Offene Schritte neu prüfen/ }).click(); await p.waitForTimeout(3000); await ch.ruhig(); await p.waitForSelector("[data-hand-pas]", { timeout: 60000 }).catch(() => {}); const l2 = await G.blatt(ch); const gp = p.getByRole("button", { name: "Liste geprüft", exact: true }); if (await gp.count()) await gp.click(); const kann = await p.waitForSelector("[data-hand-ja]", { timeout: 60000 }).then(() => true, () => false); const wieder = (await p.locator("[data-hand-pas]").allInnerTexts()).map(G.klar).filter((x) => /Person einplanen/.test(x)); pruefe("AU-10.C3", "les pas écartés par la direction ne reviennent pas dans la reprise", wieder.length === 0, wieder.map((x) => x.slice(0, 120)), "UEBERNEHMEN");
    for (let i = 0, n = await p.locator("[data-hand-pas]").count(); kann && i < n; i++) { const q = p.locator("[data-hand-pas]").nth(i); if (/Person einplanen/.test(await q.innerText())) await q.getByRole("button", { name: "Weglassen" }).click(); }
    const jaDa = kann && (await p.locator("[data-hand-ja]").count()) > 0 && (await p.locator("[data-hand-ja]").isEnabled()), e2 = jaDa ? await G.ja(ch) : { text: await G.blatt(ch), frage: null }; await bild(ch, "rest");
    pruefe("AU-10.C3", "la reprise ne propose que le reste", !/Ersatz einsetzen \| bereit/.test(l2), l2.slice(0, 400), "UEBERNEHMEN"); pruefe("AU-10.C3", "le reste est fait une seule fois", (await belegt()) === 1, `lits en base ${await belegt()} · ${e2.text.slice(0, 200)}`, "UEBERNEHMEN");
    const post2 = (await planPost(M, P.gut)).length; pruefe("AU-10.C3", "aucun second envoi à Kira", post2 === Math.max(1, post1) && post2 === 1, `${post1} puis ${post2} · question : ${e2.frage}`, "UEBERNEHMEN"); await M.zu(); },

  async C8() { const M = await start("0543", "05:43"), ch = await chefin(M); await G.wennJemand(ch, P.weg.name); await G.listeAuf(ch, nurKern); await G.ja(ch); await ch.zu(); let ki = await G.telefon(M, "ersatz1"); await G.zusagen(ki); await ki.zu();
    await M.uhr("15:20"); ki = await G.telefon(M, "ersatz1"); await G.lnHochladen(ki, "ln-schlecht.pdf", "unleserlich"); const alleLn = async () => Object.entries((await M.kv("state:ln")) || {}).filter(([k]) => k.startsWith("28.12-03.01.27|0|")), ln = async () => ((await alleLn())[0] || [])[1] || {};
    const ki2 = await G.telefon(M, "ersatz1");   // le même téléphone, une seconde fenêtre
    const lnb = await M.sitzung({ drole: "lnb", breite: 1440, planspiel: false }); await G.lnUrteil(lnb, "ln-schlecht.pdf", { ablehnen: true }); const [n1] = await G.bis(ln, (x) => x.st === "abgelehnt", 60); pruefe("AU-10.C8", "le refus est en base avec son motif", n1 && !!(await ln()).motiv, await ln(), "LN");
    const [n2, t2, s2] = await G.bis(() => G.ganz(ki), (x) => /LN: ?\|? ?abgelehnt/.test(x), 60); pruefe("AU-10.C8", "Kira lit le refus et son motif sans recharger", n2 && /Unleserlich/.test(t2), `${s2} s · ${G.montagKarte(t2)}`, "Mitarbeiter-App");
    ki2.stumm = true;   // la seconde fenêtre reste en arrière ; la correction part pendant que le bureau finit son refus
    await G.lnHochladen(ki, "ln-gut.pdf", "lesbar 7,5 Std."); const [n3] = await G.bis(ln, (x) => x.fname === "ln-gut.pdf", 30); pruefe("AU-10.C8", "la correction est en base", n3, await ln(), "LN");
    await G.lnHochladen(ki2, "ln-gut.pdf", "lesbar 7,5 Std.").catch(() => {}); await new Promise((r) => setTimeout(r, 40000)); await bild(lnb, "nach-korrektur");
    pruefe("AU-10.C8", "quarante secondes plus tard, la correction y est encore (l'écran du bureau ne réécrit pas le refus)", (await ln()).fname === "ln-gut.pdf" && (await ln()).st === "hochgeladen", await ln(), "LUECKEN-A (LN)"); pruefe("AU-10.C8", "jointe deux fois : un seul dossier, un refus compté", (await alleLn()).length === 1 && ((await ln()).anzahlAblehnungen || 1) === 1, await alleLn(), "LN");
    const korr = ((await M.kv("state:notifv2")) || []).filter((n) => n.typ === "ln_korrigiert"); pruefe("AU-10.C8", "le bureau reçoit une seule annonce de correction", korr.length === 1, korr.map((n) => n.titel), "LN");
    await lnb.zu(); const b = await M.sitzung({ drole: "lnb", breite: 1440, planspiel: false }); await G.lnUrteil(b, "ln-gut.pdf").catch((e) => console.log("Urteil", e.message.slice(0, 200))); const [n5] = await G.bis(ln, (x) => x.st === "geprueft", 40); pruefe("AU-10.C8", "la bonne pièce est acceptée dans le même dossier", n5 && (await alleLn()).length === 1, await ln(), "LN"); await M.zu(); },

  async C9() { const M = await start("0543", "05:43"), ch = await chefin(M); await G.wennJemand(ch, P.weg.name); await G.listeAuf(ch, nurKern); const vorher = JSON.stringify(await M.zeile(0, 0)), n0 = ((await M.kv("state:notifv2")) || []).length, k0 = JSON.stringify(await M.kv("state:ketten"));
    await M.sql("update public.profiles set drole = 'material' where id = $1", [ch.konto.id]); await M.verteilen(); const e = await G.ja(ch, { max: 120 }); await bild(ch, "ohne-recht"); const jetzt = JSON.stringify(await M.zeile(0, 0));
    pruefe("AU-10.C9", "droit perdu avant l'accord : rien n'est écrit au plan", jetzt === vorher, jetzt, "UEBERNEHMEN, Schreibschutz"); pruefe("AU-10.C9", "ni chaîne, ni message", JSON.stringify(await M.kv("state:ketten")) === k0 && !((await M.kv("state:notifv2")) || []).some((n) => n.an === "ma:" + P.gut.id && /plan/i.test(n.titel)), `messages ${n0} → ${((await M.kv("state:notifv2")) || []).length}`, "UEBERNEHMEN");
    pruefe("AU-10.C9", "le refus est dit proprement, sans « erledigt »", !/\| erledigt \|/.test(e.text) && /Recht|Berechtigung|darfst|nicht erlaubt|Rolle/i.test(e.text + e.hinweis), (e.text.slice(0, 300) + " / " + e.hinweis.slice(0, 200)), "UEBERNEHMEN"); await M.zu(); },
};
try { await FAELLE[FALL](); } catch (e) { pruefe("—", `le cas ${FALL} va jusqu'au bout`, false, String(e.stack || e).slice(0, 500), "LUECKEN-A (banc)"); }
schreibe(); process.exit(0);
