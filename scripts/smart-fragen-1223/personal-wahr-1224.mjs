// A6 · 24.12.2026 (N5) — Verwaltung, Urlaub, Personal in der montierten App : der Wert in der Antwort ist der Wert aus der Datenbank der Bank. Alles erfunden.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> node scripts/smart-fragen-1223/personal-wahr-1224.mjs [sortie.json]   (ROLLE=chefin für ein anderes Profil) → Ausgang 1, wenn eine Antwort nicht stimmt
//  Danach drei Aufträge : die Karte, « Ja », und die Zeile steht in der Datenbank.
import fs from "node:fs";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const inT = (n) => { const d = new Date(Date.now() + n * 864e5); return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(d); }, de = (i) => i.split("-").reverse().join("."), heute = inT(0), jahr = +heute.slice(0, 4);
let DB, L; const S = {};
const hol = async (k, l) => { const x = (await DB.query("select value from public.app_state where key=$1", [k])).rows[0]; return x ? (typeof x.value === "string" ? JSON.parse(x.value) : x.value) : l; };
const setz = (k, v) => DB.query("insert into public.app_state (key,value,version) values ($1,$2,900001) on conflict (key) do update set value=excluded.value, version=public.app_state.version+1", [k, JSON.stringify(v)]);
const saat = async (db) => {
  DB = db; const sd = await hol("app:stammdaten", {}), v = await hol("state:verwaltung", {}); L = sd.mitarbeiter.filter((m) => m && m.aktiv !== false && !m.archiviert && !m.ausgetreten);
  const [a, b, c, d] = L; Object.assign(S, { a, b, c, d });
  L.forEach((m, i) => { m.eintritt = `${jahr - 3}-0${1 + (i % 9)}-01`; m.datevPersonalnr = String(5000 + i); m.vertrag = "vollzeit_168"; }); delete a.eintritt; delete b.datevPersonalnr;
  const typ = (id, name, kategorie) => ({ id, name, kategorie, voraussetzungFuerFunktionen: [], warnungTage: [30, 7] }), dok = (id, m, typId, ablaufAm, status = "geprueft") => ({ id, mitarbeiterId: m.id, typId, ausgestelltAm: inT(-400), ablaufAm, notiz: null, deletedAt: null, createdAt: `${inT(-3)}T08:00:00.000Z`, pruefung: { status, wer: "Verwaltung (Übung)", am: `${inT(-2)}T08:00:00.000Z`, notiz: null } });
  v.dokumentTypen.push(typ("w-vertrag", "Arbeitsvertrag", "vertrag"), typ("w-ausweis", "Personalausweis", "sonstiges"));
  v.maDokumente.push(dok("w1", a, "w-vertrag", inT(40)), dok("w2", b, "w-vertrag", null), dok("w3", c, "w-ausweis", inT(800)), dok("w4", d, "w-ausweis", inT(700), "ungueltig"));
  v.schulungen = [{ id: "ws1", mitarbeiterId: a.id, thema: "Brandschutz (Übung)", datum: inT(12), bisDatum: inT(13) }, { id: "ws2", mitarbeiterId: b.id, thema: "Unterweisung Gleis (Übung)", datum: inT(-380), ablaufAm: inT(-15) }];
  v.psaBestellungen = [{ id: "wp1", artikelName: "Warnweste (Übung)", menge: 20, betrag: 1, datum: `${jahr}-03-02`, status: "geliefert" }, { id: "wp2", artikelName: "Helm (Übung)", menge: 5, betrag: 1, datum: `${jahr}-11-02`, status: "bestellt" }];
  v.urlaubKonto = { ...(v.urlaubKonto || {}), [a.id]: { jahr, anspruch: 26, uebertrag: 0, genommen: 7 }, [b.id]: { jahr, anspruch: 26, uebertrag: 0, genommen: 5 } };
  await setz("app:stammdaten", sd); await setz("state:verwaltung", v); const q = await hol("state:qualis", []); q.push({ id: "wq1", maId: c.id, name: "Kettensägen-Schein (Übung)", ablauf: inT(9) }); await setz("state:qualis", q);
  await setz(`foto:${a.id}`, "data:image/png;base64,iVBORw0KGgo="); await setz(`foto:${b.id}`, "data:image/png;base64,iVBORw0KGgo=");
  await db.query("insert into public.psa_ausgaben (mitarbeiter_id, artikel_name, menge) values ($1,'Warnweste (Übung)',1),($2,'Helm (Übung)',1)", [a.id, b.id]);
  const an = await hol("state:antraege", []); an.push({ id: "wu1", typ: "urlaub", name: c.name, maId: c.id, von: inT(60), bis: inT(62), status: "abgelehnt", erstellt: `${inT(-9)}T08:00:00Z`, ablehnGrund: "GEHEIMER-GRUND" });
  const [,,,, e, f, g, h, i1, i2] = L; Object.assign(S, { e, f, g, h, i1, i2 }); for (const [id, m, von] of [["wo1", e, 100], ["wo2", f, 110], ["wo3", g, 120]]) an.push({ id, typ: "urlaub", name: m.name, maId: m.id, von: inT(von), bis: inT(von + 1), status: "eingereicht", erstellt: `${inT(-1)}T08:00:00Z` });
  an.push({ id: "wo0", typ: "urlaub", name: c.name, maId: c.id, von: inT(1), bis: inT(1), status: "eingereicht", erstellt: `${inT(-2)}T08:00:00Z` }); await setz("state:antraege", an);
  return "Personal-Welt gesetzt";
};
const bank = await bankStarten({ karte: process.env.KARTE, an: ["josan:zwilling_eins_1223", "psa:ausgabe_signatur_1130"], welt: saat }), aus = [];
const { a, b, c, d, e, f, g, h } = S, n = (m) => m.name, M = new Intl.DateTimeFormat("de-DE", { month: "long", timeZone: "Europe/Berlin" }).format(new Date(Date.now() + 12 * 864e5));
/** [Frage, was aus der Datenbank drinstehen muss, was nie drinsteht] */
const F = [
  [`Wie viel Urlaub hat ${n(a)} dieses Jahr genommen?`, ["7 Tage"]], [`Wie viele Urlaubstage hat ${n(b)} noch?`, ["21 Tage"]], ["Wie viele Tage Urlaub wurden dieses Jahr genommen?", [`${n(a)}: 7 Tage`, `${n(b)}: 5 Tage`]],
  [`Warum wurde der Urlaub von ${n(c)} abgelehnt?`, [de(inT(60)), de(inT(62))], ["GEHEIM", "Zusagen oder ablehnen"]],
  ["Welche Verträge laufen aus?", ["1 Vertrag hat ein Ende", `${n(a)}: bis ${de(inT(40))}`]], [`Bis wann läuft der Vertrag von ${n(b)}?`, ["unbefristet"]], [`Hat ${n(a)} einen Vertrag?`, ["Vollzeit"]],
  ["Wer hat kein Foto?", [`${L.length - 2} Personen`, `2 von ${L.length} haben eins`]], ["Wer hat keine Warnweste bekommen?", ["Warnweste: Bei", n(b)], [`${n(a)}\n`]], ["Welche PSA wurde bestellt?", ["2 Bestellungen für", "02.03.", `vom 02.11.${jahr}: noch nicht geliefert`]],
  [`Welche Schulungen sind im ${M}?`, ["Brandschutz (Übung)", de(inT(12))]], ["Wer braucht eine neue Unterweisung?", ["Unterweisung Gleis (Übung)", de(inT(-15))]], ["Welche Dokumente wurden abgelehnt?", ["1 Dokument ist", n(d)]],
  ["Wer hat keinen Ausweis abgegeben?", ["Personalausweis"], [`\n${n(c)}\n`]], ["Welche Personalakte ist unvollständig?", ["Bei 2 Personen", `${n(a)}: es fehlt der Eintritt`, `${n(b)}: es fehlt die DATEV-Personalnummer`]],
  ["Wer hat einen Kettensägen-Schein?", [n(c), de(inT(9))]], ["Welche Nachweise laufen bald ab?", ["Kettensägen-Schein (Übung)"]],
];
const freitag = (() => { const w = new Date(`${heute}T12:00:00Z`).getUTCDay(); return inT((5 - w + 7) % 7); })();
const J = [
  [`Trag ${n(d)} von heute bis Freitag krank ein`, async () => (await hol("state:antraege", [])).some((x) => x.typ === "krank" && x.maId === d.id && x.von === heute && x.bis === freitag), [n(d), de(freitag)]],
  [`Trag für ${n(c)} Urlaub ein vom ${de(inT(90))} bis ${de(inT(91))}`, async () => (await hol("state:antraege", [])).some((x) => x.typ === "urlaub" && x.maId === c.id && x.von === inT(90) && x.bis === inT(91)), [n(c), de(inT(90))]],
  [`Trag eine Krankmeldung für ${n(S.i1)} ein, vom ${de(inT(20))} bis ${de(inT(22))}`, async () => (await hol("state:antraege", [])).some((x) => x.typ === "krank" && x.maId === S.i1.id && x.von === inT(20) && x.bis === inT(22)), [n(S.i1), de(inT(22))]],
  [`Trag eine Krankmeldung für ${n(S.i2)} ein, vom ${de(inT(3)).slice(0, 6)} bis ${de(inT(5)).slice(0, 6)}`, async () => (await hol("state:antraege", [])).some((x) => x.typ === "krank" && x.maId === S.i2.id && x.von === inT(3) && x.bis === inT(5)), [n(S.i2), de(inT(5))]],
  [`Trag Urlaub für ${n(S.i1)} ein, vom ${de(inT(130))} bis ${de(inT(133))}`, async () => (await hol("state:antraege", [])).some((x) => x.typ === "urlaub" && x.maId === S.i1.id && x.von === inT(130) && x.bis === inT(133)), [n(S.i1), de(inT(133))]],
  [`Urlaub für ${n(S.i2)} vom ${de(inT(140))} bis ${de(inT(141))}`, async () => (await hol("state:antraege", [])).some((x) => x.typ === "urlaub" && x.maId === S.i2.id && x.von === inT(140) && x.bis === inT(141)), [n(S.i2), de(inT(141))]],
  ["Bereite die Genehmigung eines Urlaubs vor.", async () => (await hol("state:antraege", [])).find((x) => x.id === "wo0").status === "genehmigt", [n(c), de(inT(1))]],
  [`Genehmige den Urlaub von ${n(e)}`, async () => (await hol("state:antraege", [])).find((x) => x.id === "wo1").status === "genehmigt", [n(e), de(inT(100))]],
  [`Lehne den Urlaub von ${n(f)} ab: zu wenig Leute`, async () => (await hol("state:antraege", [])).find((x) => x.id === "wo2").status === "abgelehnt", [n(f), "Zu wenig Leute"]],
  [`Genehmige alle offenen Urlaubsanträge von ${n(g)}`, async () => (await hol("state:antraege", [])).find((x) => x.id === "wo3").status === "genehmigt", [n(g)]],
  [`Ändere die Telefonnummer von ${n(h)} auf 0170 2222222`, async () => /1702222222$/.test((await hol("app:stammdaten", {})).mitarbeiter.find((m) => m.id === h.id).tel || ""), [n(h), "491702222222"]],
];
let schlecht = 0; const s = await bank.sitzung({ drole: process.env.ROLLE || "verwaltung", breite: 1440, hoehe: 900, planspiel: false }); await s.geh("/assistent"); await s.ruhig(15000, 900);
/** Die ganze letzte Antwort : alles, was seit der Frage dazukam. */
const seite = () => s.page.evaluate(() => (document.querySelector(".shell .content") || document.body).innerText);
const frag = async (q) => { const feld = s.page.locator('[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])').first(); await feld.fill(q); await feld.press("Enter"); const t0 = Date.now(); let r = "", alt = null;
  for (;;) { await s.page.waitForTimeout(200); const g = await seite(), k = g.lastIndexOf(q); r = k >= 0 ? g.slice(k + q.length) : ""; if (Date.now() - t0 > 15000 || (r.trim().length > 30 && r === alt && !/wird gelesen|Ich schaue in|noch nicht gelesen\. Kommt/.test(r))) return { r, ms: Date.now() - t0 }; alt = r; } };
const W = (t) => t.replace(/[\s.,:;]+/g, " ").trim();   // der Schirm setzt den Satz in Zeilen, ohne Komma
const melde = (q, gut, r, ms) => { if (!gut) schlecht++; aus.push({ q, gut, ms, r }); console.log(gut ? "WAHR " : "FALSCH", `${ms} ms`, q, gut ? "" : `\n      ${r.replace(/\s+/g, " ").slice(0, 700)}`); };
for (const [q, soll, nie = []] of F) { const { r, ms } = await frag(q); melde(q, soll.every((t) => W(r).includes(W(t))) && !nie.some((t) => r.includes(t)) && !/nicht gelesen/.test(r), r, ms); }
for (const [q, da, soll] of J) { const vor = await da(), feld = s.page.locator('[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])').first(); await feld.fill(q); await feld.press("Enter"); const t0 = Date.now(), karte = s.page.locator('[data-anker="assistent.befehl"]').last(), ja = karte.locator('[data-anker="assistent.befehl.ja"]');
  const kam = await ja.waitFor({ timeout: 15000 }).then(() => true, () => false), ms = Date.now() - t0, r = kam ? await karte.innerText() : (await seite()).slice(-1200); if (kam && process.env.BILD) await karte.screenshot({ path: process.env.BILD.replace(".png", `-${J.findIndex((x) => x[0] === q)}.png`) });
  if (kam) await ja.click(); let nach = false; for (let i = 0; i < 40 && !nach; i++) { await s.page.waitForTimeout(250); nach = await da(); } await s.page.waitForTimeout(600);
  melde(`${q} → Ja`, kam && !vor && nach && soll.every((t) => W(r).includes(W(t))), `Karte: ${r} | vorher ${vor}, nachher ${nach}`, ms); }
// Danach gefragt : die Antwort ist schon der neue Stand, ohne den Schirm neu zu laden
await s.page.waitForTimeout(3500); for (const [q, soll, nie] of [[`Wie ist die Telefonnummer von ${n(h)}?`, ["491702222222"], []], ["Wer fehlt heute?", [n(d)], []]]) { const { r, ms } = await frag(q); melde(`${q} (nach dem Auftrag)`, soll.every((t) => W(r).includes(W(t))) && !nie.some((t) => r.includes(t)), r, ms); }
if (process.env.BILD) await s.page.screenshot({ path: process.env.BILD });
console.log(`${aus.filter((x) => x.gut).length} von ${aus.length} wahr ; http ≥ 400: ${s.http4.length}`, s.http4.slice(0, 5)); if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(aus, null, 1)); await s.zu(); await bank.zu(); process.exit(schlecht ? 1 : 0);
