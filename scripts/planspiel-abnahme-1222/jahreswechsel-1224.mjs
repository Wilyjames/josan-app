// A6 · 24.12.2026 — « Jahreswechsel buchen » in der montierten App, Uhr auf dem 02.01.2027, mit der Karte der Produktion. Alle Personen und Zahlen erfunden.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> [BILD=<datei.png>] node scripts/planspiel-abnahme-1222/jahreswechsel-1224.mjs → Ausgang 1, wenn ein Konto nicht stimmt
//  Die erwarteten Zahlen sind von Hand gerechnet, nie mit dem Code der App. Danach : ein zweites Mal öffnen, nichts ändert sich.
import { bankStarten } from "./bank.mjs";
let DB, P; const UHR = new Date("2027-01-02T09:00:00+01:00");
const hol = async (k, l) => { const x = (await DB.query("select value from public.app_state where key=$1", [k])).rows[0]; return x ? (typeof x.value === "string" ? JSON.parse(x.value) : x.value) : l; };
const setz = (k, v) => DB.query("insert into public.app_state (key,value,version) values ($1,$2,900001) on conflict (key) do update set value=excluded.value, version=public.app_state.version+1", [k, JSON.stringify(v)]);
const buch = (id, tage, halb = false) => ({ [id]: { von: tage[0], bis: tage.at(-1), tage: tage.length * (halb ? 0.5 : 1), tageListe: tage, ...(halb ? { halb: true } : {}) } });
const K = (o) => ({ jahr: 2026, anspruch: "", genommen: 0, uebertrag: 0, ...o });
const NOV = ["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20"], FEB = ["2026-02-09", "2026-02-10", "2026-02-11"];
/** [Fall, Akte, Konto 2026, erwartet : Übertrag, genommen 2027, Rest am 02.01.2027] */
const FAELLE = [
  ["Halbe Tage: 28 − 10,5", { urlaubTage: 28 }, K({ anspruch: 28, genommen: 10.5, gebuchteAntraege: buch("h1", ["2026-11-04"], true) }), 17.5, 0, 45.5],
  ["Austritt 31.08.2026: Anteil 23 − 10, 2027 kein neuer Anspruch", { urlaubTage: 24, austritt: "2026-08-31" }, K({ genommen: 10 }), 13, 0, 13],
  ["Austritt 30.09.2026, 20 von Hand im Konto: 20 − 12, 2027 nichts mehr", { urlaubTage: 24, austritt: "2026-09-30" }, K({ anspruch: 20, genommen: 12 }), 8, 0, 8],
  ["Austritt 31.03.2027: 24 − 20, 2027 nur 6 Tage", { urlaubTage: 24, austritt: "2027-03-31" }, K({ genommen: 20 }), 4, 0, 10],
  ["Eintritt 01.07.2026: 12 − 4, 2027 wieder 24", { urlaubTage: 24, eintritt: "2026-07-01" }, K({ genommen: 4 }), 8, 0, 32],
  ["Eintritt 01.07.2026, 12 von Hand im Konto: 2027 wieder 24", { urlaubTage: 24, eintritt: "2026-07-01" }, K({ anspruch: 12, genommen: 4 }), 8, 0, 32],
  ["Alter Übertrag 5, davon 3 vor dem 01.04. genommen: 24 + 3 − 8", { urlaubTage: 24 }, K({ anspruch: 24, uebertrag: 5, genommen: 8, gebuchteAntraege: { ...buch("u1", FEB), ...buch("u2", NOV) } }), 19, 0, 43],
  ["Urlaub über den 31.12.: 14 in 2026, 5 in 2027", { urlaubTage: 28 }, K({ anspruch: 28, genommen: 14, genommenJahre: { 2027: 5 }, gebuchteAntraege: buch("s1", ["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-04", "2027-01-05", "2027-01-06", "2027-01-07", "2027-01-08"]) }), 14, 5, 37],
  ["Zwei Tage mehr genommen als da waren: Übertrag 0, nie darunter (Entscheid A3 vom 23.12.)", { urlaubTage: 24 }, K({ anspruch: 24, genommen: 26 }), 0, 0, 24],
  ["Krank mit AU an zwei Urlaubstagen: 24 − 5 + 2", { urlaubTage: 24 }, K({ anspruch: 24, genommen: 5, gebuchteAntraege: buch("k1", NOV) }), 21, 0, 45, { typ: "krank", von: "2026-11-17", bis: "2026-11-18" }],
  ["Ab 01.01.2027 Teilzeit statt Vollzeit, keine Zahl in der Akte: 24 − 6, 2027 dann 12", { urlaubTage: null, vertrag: "teilzeit_80", vertragVerlauf: [{ bis: "2026-12-31", vertrag: "vollzeit_168" }] }, K({ genommen: 6 }), 18, 0, 30],
  ["Schon auf 2027 gebucht: bleibt", { urlaubTage: 24 }, { jahr: 2027, anspruch: 24, genommen: 1, uebertrag: 3 }, 3, 1, 26],
];
const saat = async (db) => {
  DB = db; const sd = await hol("app:stammdaten", {}), v = await hol("state:verwaltung", {}), an = [];
  P = sd.mitarbeiter.filter((m) => m && m.aktiv !== false && !m.archiviert); while (P.length < FAELLE.length) { const m = { id: `jw-${P.length}`, name: `Probe Person ${P.length} (Übung)`, sprache: "de", setupOk: true }; sd.mitarbeiter.push(m); P.push(m); }
  v.urlaubKonto = {}; FAELLE.forEach(([, akte, konto,,,, krank], i) => { for (const f of ["austritt", "vertragVerlauf", "arbeitstage"]) delete P[i][f]; Object.assign(P[i], { eintritt: "2022-01-01", vertrag: "vollzeit_168" }, akte); v.urlaubKonto[P[i].id] = konto; if (krank) an.push({ id: `jw-a${i}`, name: P[i].name, maId: P[i].id, status: "genehmigt", erstellt: "2026-11-16T08:00:00Z", auVorhanden: true, auAm: "2026-11-18", ...krank }); });
  await setz("app:stammdaten", sd); await setz("state:verwaltung", v); await setz("state:antraege", an); await setz("state:buero", []); return `${FAELLE.length} Konten gesetzt`;
};
const bank = await bankStarten({ karte: process.env.KARTE, an: [], welt: saat });
const s = await bank.sitzung({ drole: process.env.ROLLE || "verwaltung", breite: +process.env.BREITE || 1440, hoehe: +process.env.HOEHE || 1000, planspiel: false, uhr: UHR }); await s.geh("/urlaubverw"); await s.ruhig(20000, 1200);
const reihe = (m) => s.page.locator(`[data-such-key="urlaub:${m.id}"]`).first(), rest = async (m) => ((await reihe(m).count()) ? (await reihe(m).innerText()).replace(/\s+/g, " ") : "(nicht in der Liste)");
const vorRest = []; for (const [i] of FAELLE.entries()) vorRest.push(await rest(P[i]));
const knopf = s.page.getByTestId("verwaltung-urlaub-jahreswechsel-alle"); if (!(await knopf.count())) { console.log("KEIN KNOPF", (await s.page.locator(".shell .content").innerText()).slice(0, 1500)); await bank.zu(); process.exit(1); }
await knopf.click(); const modal = s.page.locator(".frage-bg").last(); await modal.waitFor({ timeout: 8000 }); const vorschau = await modal.innerText(); if (process.env.BILD) await s.page.screenshot({ path: process.env.BILD.replace(".png", "-frage.png") });
await s.page.getByRole("button", { name: "Jahreswechsel buchen" }).last().click();
let konten = {}; for (let i = 0; i < 80; i++) { await s.page.waitForTimeout(500); konten = (await hol("state:verwaltung", {})).urlaubKonto; if (P.slice(0, FAELLE.length).every((m) => !konten[m.id] || +konten[m.id].jahr === 2027)) break; } await s.page.waitForTimeout(1500);
let schlecht = 0;
for (const [i, [titel, , , ueb, gen, soll]] of FAELLE.entries()) { const k = konten[P[i].id] || {}, z = await rest(P[i]), de = (x) => String(x).replace(".", ","), zahlen = z.match(/-?−?\d+(?:[.,]\d+)?/g) || [];
  const gut = +k.jahr === 2027 && +k.uebertrag === ueb && +k.genommen === gen && (soll == null || zahlen.some((x, j) => j > 2 && x.replace(",", ".").replace("−", "-") === String(soll))); if (!gut) schlecht++;
  const vor = vorschau.split("\n").find((x) => x.startsWith(P[i].name)) || "(nicht in der Vorschau)"; console.log(gut ? "RICHTIG" : "FALSCH ", `${titel} | soll Übertrag ${de(ueb)}, genommen ${de(gen)}, Rest ${soll == null ? "–" : de(soll)} | Konto ${k.jahr}: ${k.uebertrag}, ${k.genommen}, Anspruch « ${k.anspruch} »\n         vorher ${vorRest[i]}\n         Frage  ${vor}\n         Zeile  ${z}`); }
if (process.env.BILD) await s.page.screenshot({ path: process.env.BILD });
const vi = FAELLE.findIndex((f) => f[0].startsWith("Zwei Tage mehr")), V = P[vi], band = s.page.getByTestId("urlaub-zu-viel"), ueb = async () => +(await hol("state:verwaltung", {})).urlaubKonto[V.id].uebertrag, warte = async (z) => { for (let i = 0; i < 40 && (await ueb()) !== z; i++) await s.page.waitForTimeout(250); await s.page.waitForTimeout(1200); return (await ueb()) === z; };
const prüf = (w, gut, mehr = "") => { if (!gut) schlecht++; console.log(gut ? "RICHTIG" : "FALSCH ", w, gut ? "" : mehr); };
prüf("die Frage nennt die Person und die 2 Tage", vorschau.includes(`1 Person hat 2026 mehr Urlaub genommen, als ihr zustand. ${V.name}: 2 Tage`), vorschau); prüf("der Hinweis nennt nur sie", (await band.getByTestId("urlaub-zu-viel-zeile").count()) === 1 && (await band.innerText()).includes(V.name), await band.innerText().catch(() => "fehlt"));
await band.scrollIntoViewIfNeeded(); if (process.env.BILD) await s.page.screenshot({ path: process.env.BILD.replace(".png", "-band.png") });
await band.getByRole("button", { name: "Von 2027 abziehen" }).click(); prüf("« Von 2027 abziehen » : Übertrag −2, Rest 22", (await warte(-2)) && /\b22\b/.test(await rest(V)), await rest(V)); if (process.env.BILD) await s.page.screenshot({ path: process.env.BILD.replace(".png", "-ab.png") });
await band.getByRole("button", { name: "Rückgängig" }).click(); prüf("« Rückgängig » : Übertrag 0, Rest 24", (await warte(0)) && /\b24\b/.test(await rest(V)), await rest(V));
const danach = JSON.stringify((await hol("state:verwaltung", {})).urlaubKonto); await s.page.reload(); await s.ruhig(20000, 1500); const wieder = await knopf.count(), gleich = JSON.stringify((await hol("state:verwaltung", {})).urlaubKonto) === danach; if (wieder || !gleich) schlecht++;
console.log(`zweites Mal: Knopf ${wieder ? "noch da" : "weg"}, Konten ${gleich ? "gleich" : "GEÄNDERT"} ; http ≥ 400: ${s.http4.length}`, s.http4.slice(0, 5)); console.log(schlecht ? `${schlecht} falsch` : `alle ${FAELLE.length} Konten und das Abziehen richtig`); await s.zu(); await bank.zu(); process.exit(schlecht ? 1 : 0);
