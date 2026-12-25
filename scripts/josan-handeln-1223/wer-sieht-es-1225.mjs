// S5 25.12.2026 — KOMMT ES AN ? Eine Person schreibt über Wily, dann öffnet der EMPFÄNGER sein eigenes Gerät. Alles erfunden (PGlite), nichts geht hinaus.
//   BANK_TMP=<d> node scripts/josan-handeln-1223/wer-sieht-es-1225.mjs --karte <CLES.tsv> --dist <dist> --aus <datei.jsonl> [--bilder <dossier>]
import fs from "node:fs"; process.env.TZ = "Europe/Berlin";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, aus = arg("aus"), bilder = arg("bilder");
const { bankStarten, KONTEN } = await import("../planspiel-abnahme-1222/bank.mjs"); const { weltMa } = await import("./welt-ma-1225.mjs");
KONTEN.push({ id: "00000000-0000-4000-8000-0000000a1ba0", email: "p-alba@bank.test", rolle: "ma2", drole: "mitarbeiter", role: "mitarbeiter", person: "alba" });
const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), an: ["josan:zwilling_eins_1223", "notifications=tables", "notifications:kv=aus"], weltFertig: async (db) => {
  await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [KONTEN.at(-1).id, KONTEN.at(-1).email]);
  await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, aktiv) values ($1, $2, 'mitarbeiter', null, 'pa-ma-01', true) on conflict (id) do update set mitarbeiter_id = excluded.mitarbeiter_id, role = 'mitarbeiter', aktiv = true", [KONTEN.at(-1).id, KONTEN.at(-1).email]);
  console.error(await weltMa(db));
} }), db = bank.db; fs.writeFileSync(aus, "");
const raus = (x) => { fs.appendFileSync(aus, JSON.stringify(x) + "\n"); console.log(JSON.stringify(x).slice(0, 900)); };
const kiBank = (r) => (/assistent-ki$/.test(r.pfad) ? { status: 200, body: JSON.stringify({ art: "unklar" }) } : null);
const letzte = (p) => p.evaluate(() => { const l = document.querySelectorAll("[data-anker='assistent.faden'] .ja-wechsel"), e = l[l.length - 1]; return e ? { t: e.innerText.replace(/\s+/g, " ").trim(), ja: !!e.querySelector("[data-anker='assistent.befehl.ja']") } : { t: "" }; });
/** Ein Gerät öffnen, Wily jeden Satz sagen, « Ja » drücken, und lesen, welche Zeilen in der Datenbank dazukamen und wem sie gehören. */
async function schreiben({ wer, person, saetze }) {
  const ma = wer === "mitarbeiter", s = await bank.sitzung({ drole: wer, person, breite: ma ? 390 : 1440, planspiel: false, fremdRest: kiBank }), p = s.page; await s.ruhig(20000);
  if (ma) { await p.locator("[data-anker='ma-tab-heute']").first().click(); await s.ruhig(9000, 900); await p.locator("[data-anker='heute.josan']").first().click(); } else { await s.geh("/assistent"); await s.ruhig(15000, 1500); }
  for (const [id, satz] of saetze) {
    const seit = (await db.query("select now()::text n")).rows[0].n, konv0 = new Map((await db.query("select key, md5(value::text) h from public.app_state where key like 'chat:konv:%' or key in ('state:msgs')")).rows.map((x) => [x.key, x.h]));
    if (!ma && !/\/assistent/.test(new URL(p.url()).pathname)) await s.geh("/assistent"); await p.locator("[data-anker='assistent.frage'] input, [data-anker='assistent.eingabe']").last().fill(satz); await p.locator("[data-anker='assistent.fragen']").last().click(); await p.waitForTimeout(500); await s.ruhig(9000, 800);
    let y = await letzte(p); for (let i = 0; i < 20 && /wird geprüft|liest nach|werden gelesen/iu.test(y.t); i += 1) { await p.waitForTimeout(700); y = await letzte(p); } const x = { id, wer: person || wer, satz, karte: y.t.slice(0, 600), ja: y.ja };
    if (y.ja) { await p.locator("[data-anker='assistent.befehl.ja']").last().click(); await p.waitForTimeout(900); await s.ruhig(12000, 1200); x.nachher = (await letzte(p)).t.slice(-260); }
    x.glocken = (await db.query("select n.an, n.typ, n.titel, left(n.text, 90) as text, coalesce(p.drole, p.role) as rolle, p.mitarbeiter_id as ma, n.daten ->> 'umgeleitet_von' as umgeleitet from public.notifications n join public.profiles p on p.id = n.empfaenger_id where n.created_at >= $1::timestamptz and n.zurueckgezogen_am is null", [seit])).rows;
    x.faden = (await db.query("select key, md5(value::text) h from public.app_state where key like 'chat:konv:%' or key in ('state:msgs')")).rows.filter((k) => konv0.get(k.key) !== k.h).map((k) => k.key); x.http = s.http4.slice(-3); if (bilder) await p.screenshot({ path: `${bilder}/${id}-schreibt.png` }); raus(x);
  }
  await s.ctx.close();
}
/** Das Gerät des Empfängers : jede Stelle öffnen und die gesuchten Worte dort suchen. */
async function sehen({ wer, person, worte, wege }) {
  const s = await bank.sitzung({ drole: wer, person, breite: wer === "mitarbeiter" ? 390 : 1440, planspiel: false, fremdRest: kiBank }), p = s.page; await s.ruhig(20000); const gesehen = {};
  for (const [name, weg] of wege) { try { await weg(p, s); await s.ruhig(12000, 1200); await p.waitForTimeout(800); const t = await p.evaluate(() => document.body.innerText.replace(/\s+/g, " ")); gesehen[name] = Object.fromEntries(worte.map((w) => [w, t.includes(w)])); if (bilder) await p.screenshot({ path: `${bilder}/sieht-${person || wer}-${name}.png` }); } catch (e) { gesehen[name] = String(e.message).slice(0, 160); } }
  raus({ sieht: person || wer, gesehen, http: s.http4.slice(-4) }); await s.ctx.close();
}
const klick = (sel) => async (p) => { await p.locator(sel).first().click({ timeout: 8000 }); };
const TEXT = { team: "Treffpunkt ist heute am Tor 2", privat: "Bring bitte den Schlüssel mit", buero: "Bitte Warnweste mitnehmen", dispo: "Ich stehe im Stau", ln: "Mein Leistungsnachweis kommt morgen", tl: "Los gehts um halb sechs" };
await schreiben({ wer: "mitarbeiter", saetze: [["ma-team", `Schreib meinem Team: ${TEXT.team}`], ["ma-kollege", `Schreib Alba: ${TEXT.privat}`], ["ma-dispo", `Schreib der Disposition: ${TEXT.dispo}`], ["ma-ln", `Schreib dem LN-Management: ${TEXT.ln}`], ["ma-lohn", `Frag die Lohnbuchhaltung: Wann kommt mein Geld?`], ["ma-ohne-konto", `Schreib Falk: ${TEXT.privat}`]] });
await sehen({ wer: "mitarbeiter", person: "alba", worte: [TEXT.team, TEXT.privat, "Enno"], wege: [["team", klick("[data-anker='ma-tab-team'], [data-anker='ma-tab-chat']")], ["faden", klick("[data-anker^='ma-chat.fil.b_'], [data-anker^='ma-team.zeile'], [data-anker*='bau:']")]] });
await schreiben({ wer: "einsatzleiter", saetze: [["b-alba", `Schick Alba Testmann eine Nachricht: ${TEXT.buero}`], ["b-falk", `Schick Falk Demowski eine Nachricht: ${TEXT.buero}`], ["b-team", `Sag allen in Musterstadt Gbf Bescheid: ${TEXT.buero}`], ["b-ln", `Frag das LN-Management: Fehlt noch ein Nachweis für Musterstadt Gbf?`], ["b-lohn", `Schreib der Lohnbuchhaltung: Bitte Stunden von Enno prüfen`], ["b-ma-lnb", `Informiere das LN-Management: Der Nachweis ist unterwegs`]] });
await sehen({ wer: "mitarbeiter", person: "alba", worte: [TEXT.buero], wege: [["glocke", klick("[data-anker='ma-glocke'], [data-anker*='glocke'], [aria-label*='Benachrichtigung'], [aria-label*='Mitteilung']")]] });
await sehen({ wer: "lnb", worte: ["Fehlt noch ein Nachweis", "Der Nachweis ist unterwegs", TEXT.ln], wege: [["glocke", klick("[data-anker*='glocke'], [aria-label*='Benachrichtigung'], [aria-label*='Mitteilung']")], ["posteingang", async (p, s) => s.geh("/mitteilungen")]] });
const glocke = klick("[data-anker*='glocke'], [aria-label*='Benachrichtigung'], [aria-label*='Mitteilung']");
await sehen({ wer: "lohn", worte: ["Wann kommt mein Geld", "Bitte Stunden von Enno"], wege: [["glocke", glocke]] });
await sehen({ wer: "einsatzleiter", worte: [TEXT.dispo], wege: [["glocke", glocke], ["posteingang", async (p, s) => s.geh("/mitteilungen")]] });
await bank.zu(); process.exit(0);
