// ============================================================
//  PROFILS-1111 · verw-l · LA SEMENCE DES LISTES LONGUES (11.11.2026).
//  Pour la sonde verw-l-sonde.mjs : N lignes INVENTÉES par liste, écrites dans
//  le monde PGlite du banc (jamais ailleurs). Formes recopiées des semences de
//  démonstration de la maison (seedeDemoMaterial, seedeDemoFuhrpark,
//  seedeDemoKraftstoff, seedeDemoDateien). Aucun nom de personne : « Bank Person NNN ».
//    state:material   : inventar N, bewegungen 3·N, audit 3·N
//    state:fuhrpark   : fahrzeuge N/4, zuordnungen N/4, ereignisse N, kfzKosten N
//    state:fuelreq    : anfragen N, transaktionen N/2, belege N/2
//    state:baustellenfotos : N photos sur un Baustellenkasten + N clés file:<id> (≈ 40 Ko chacune)
//  Les clés déjà là sont FUSIONNÉES (les lignes de démo restent).
//  jahre J (> 0) : « jeu gonflé » — les dates des lignes s'étalent sur J ans, et plan:index reçoit les semaines
//    d'archive manquantes jusqu'à 52·J semaines (copie de la plus ancienne, écrite aussi en tables par la vraie RPC).
// ============================================================
const iso = (tageZurueck, h = 8) => new Date(Date.UTC(2026, 10, 10, h) - Math.round(tageZurueck * SPANNE) * 86400000).toISOString();
const tag = (t) => iso(t).slice(0, 10);
const KAT = ["atws", "absperrung", "signalmittel", "werkzeug", "verbrauch"];
const BAU = ["Bank Baustelle Nord", "Bank Baustelle Süd", "Bank Baustelle Ost", "Bank Baustelle West", "Bank Strecke 5", "Bank Bahnhof 6"];
const person = (i) => `Bank Person ${String(i % 60).padStart(3, "0")}`;

async function lesen(db, key, leer) {
  const r = await db.query("select value from public.app_state where key = $1", [key]);
  if (!r.rows.length) return leer;
  const v = r.rows[0].value; try { return typeof v === "string" ? JSON.parse(v) : v; } catch { return leer; }
}
async function schreiben(db, key, wert) {
  await db.query(`insert into public.app_state (key, value, version) values ($1, $2, 9000)
    on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [key, JSON.stringify(wert)]);
  return JSON.stringify(wert).length;
}
/** Une « photo » inventée ≈ 40 Ko (SVG en data URL, bruit déterministe : ne se compresse pas à rien). */
function bild(i) {
  let s = ""; for (let j = 0; j < 700; j++) s += `<rect x="${(j * 37 + i * 11) % 800}" y="${(j * 53 + i * 7) % 600}" width="${5 + ((j * i) % 23)}" height="${3 + (j % 17)}" fill="#${((j * 2654435761 + i * 40503) >>> 8 & 0xffffff).toString(16).padStart(6, "0")}"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200" viewBox="0 0 800 600">${s}</svg>`;
  return "data:image/svg+xml;base64," + Buffer.from(svg).toString("base64");
}

const pad = (x) => String(x).padStart(2, "0");
function wochenTag(montag) { const so = new Date(montag.getTime() + 6 * 86400000);
  return `${pad(montag.getDate())}.${pad(montag.getMonth() + 1)}-${pad(so.getDate())}.${pad(so.getMonth() + 1)}.${String(so.getFullYear()).slice(2)}`; }

/** Semaines d'archive jusqu'à `ziel` semaines dans plan:index (KV + tables, comme welt.mjs). */
async function archivWochen(db, ziel, masterId) {
  const idx = await lesen(db, "plan:index", []);
  if (!idx.length || idx.length >= ziel) return 0;
  const erste = idx[0]; const vorlage = await lesen(db, "plan:week:" + erste, null);
  if (!vorlage) return 0;
  const [d, m] = erste.split("-")[0].split("."); const jahr = 2000 + Number(erste.slice(-2));
  const soMonat = Number(erste.split("-")[1].split(".")[1]);
  const montag = new Date(Number(m) > soMonat ? jahr - 1 : jahr, Number(m) - 1, Number(d));   // semaine à cheval sur l'an
  const neu = [];
  for (let i = 1; idx.length + neu.length < ziel; i++) neu.unshift(wochenTag(new Date(montag.getTime() - i * 7 * 86400000)));
  for (const tag of neu) await schreiben(db, "plan:week:" + tag, { ...JSON.parse(JSON.stringify(vorlage)), tag });
  await schreiben(db, "plan:index", [...neu, ...idx]);
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: masterId, role: "authenticated" })]);
  await db.exec("set role authenticated");
  let ok = 0;
  try { for (const tag of neu) { const p = await lesen(db, "plan:week:" + tag, null);
    try { const r = await db.query("select public.plan_woche_schreiben($1, $2::jsonb, null) as r", [tag, JSON.stringify(p)]); if (r.rows[0].r && r.rows[0].r.ok) ok++; } catch { /* semaine refusée : reste en KV */ } } }
  finally { await db.exec("reset role"); }
  return { neu: neu.length, tabellen: ok };
}

let SPANNE = 1;   // facteur d'étalement des dates (1 = semence d'origine ≈ 300 jours)
export async function saeen(db, n, { jahre = 0, masterId = null } = {}) {
  const aus = {};
  if (jahre > 0) { SPANNE = Math.max(1, (365 * jahre) / 300); aus.archiv = await archivWochen(db, Math.round(52 * jahre), masterId); aus.jahre = jahre; }
  // --- state:dokumente du monde du banc : le poids était dans `positionen` (remplissage), que la TÊTE d'un document
  //     garde (dokument_kopf_aus ne retire que `tabellen` et les gros `felder`, 20261030350100). Les têtes pesaient
  //     donc 8 Mo : un artefact du monde, pas de l'app. Ici le poids passe dans `tabellen`, comme un vrai document.
  const dok = await lesen(db, "state:dokumente", []);
  if (Array.isArray(dok) && dok.some((d) => d && d.positionen)) {
    aus.dokumente_bytes = await schreiben(db, "state:dokumente", dok.map((d) => { if (!d || !d.positionen) return d; const { positionen, ...rest } = d; return { ...rest, tabellen: { positionen } }; }));
    aus.dokumente = dok.length;
  }
  // --- Material ---
  const mat = await lesen(db, "state:material", {});
  const inventar = Array.from({ length: n }, (_, i) => ({ id: `bank-inv-${i}`, name: `Bank Artikel ${String(i).padStart(4, "0")}`, kategorie: KAT[i % KAT.length], einheit: i % 7 ? "Stück" : "Rolle",
    bestand: 5 + (i * 7) % 60, mindest: 3 + (i * 3) % 30, preis: 5 + (i * 13) % 900, standort: `Lager Regal ${"ABCD"[i % 4]}${1 + (i % 6)}`, notiz: null, createdAt: iso(300) }));
  const bewegungen = Array.from({ length: 3 * n }, (_, i) => ({ id: `bank-mat-${i}`, artikelId: `bank-inv-${i % n}`, typ: i % 3 === 2 ? "rueckgabe" : "ausgabe", menge: 1 + (i % 4), baustelle: BAU[i % BAU.length],
    wer: i % 3 === 2 ? person(i) : "Bank Lager", empfaenger: i % 3 === 2 ? null : person(i), empfaengerGeplant: null, abweichungGrund: null, einheitNr: null, fotoId: null, fotoName: null, geplantFuer: null,
    uebergabeArt: "direkt", zustand: "einsatzbereit", notiz: null, ts: iso(1 + (i % 200), 6 + (i % 10)) }));
  const audit = bewegungen.map((b) => ({ id: "bank-aud-" + b.id, aktion: b.typ === "rueckgabe" ? "rueckgabe_gebucht" : "ausgabe_gebucht", zielId: b.id, artikelId: b.artikelId, baustelle: b.baustelle, menge: b.menge, wer: b.wer, empfaenger: b.empfaenger, zustand: b.zustand, notiz: null, fotoId: null, fotoName: null, ts: b.ts, daten: { ...b } }));
  aus.material_bytes = await schreiben(db, "state:material", { ...mat, inventar: [...(mat.inventar || []), ...inventar], bewegungen: [...(mat.bewegungen || []), ...bewegungen], audit: [...(mat.audit || []), ...audit] });
  aus.inventar = inventar.length; aus.bewegungen = bewegungen.length;
  // --- Fuhrpark ---
  const fpRoh = await lesen(db, "state:fuhrpark", {}); const fp = Array.isArray(fpRoh) ? { fahrzeuge: fpRoh } : fpRoh;
  const nf = Math.max(4, Math.round(n / 4));
  const fahrzeuge = Array.from({ length: nf }, (_, i) => ({ id: `bank-fz-${i}`, kennzeichen: `BK-JS ${1000 + i}`, name: i % 3 ? "Bank Kombi" : "Bank Bus", typ: i % 3 ? "auto" : "bus", verbrauch: i % 3 ? 6.5 + (i % 5) / 2 : null,
    tuevBis: tag(-30 - (i * 5) % 600), status: i % 11 ? "verfuegbar" : "werkstatt", mitarbeiterId: i % 2 ? `bank-ma-${10 + (i % 50)}` : null, notiz: null, createdAt: iso(400) }));
  const zuordnungen = fahrzeuge.filter((f) => f.mitarbeiterId).map((f, i) => ({ id: `bank-fzz-${i}`, fahrzeugId: f.id, mitarbeiterId: f.mitarbeiterId, mitarbeiterName: person(i), von: iso(90), bis: null }));
  const ereignisse = Array.from({ length: n }, (_, i) => ({ id: `bank-fpe-${i}`, fahrzeugId: `bank-fz-${i % nf}`, typ: ["wartung", "panne", "unfall", "tuev"][i % 4], datum: tag(1 + (i % 300)), beschreibung: `Bank Ereignis ${i} — Werkstatttermin, Teil bestellt, Rückmeldung offen`, kosten: (i * 37) % 2500, dateiId: null, fname: null, createdAt: iso(1 + (i % 300)) }));
  const kfzKosten = Array.from({ length: n }, (_, i) => ({ id: `bank-kk-${i}`, fahrzeugId: `bank-fz-${i % nf}`, art: ["versicherung", "steuer", "leasing", "reparatur"][i % 4], betrag: 40 + (i * 17) % 900, datum: tag(1 + (i % 300)), notiz: null, createdAt: iso(1 + (i % 300)) }));
  aus.fuhrpark_bytes = await schreiben(db, "state:fuhrpark", { ...fp, fahrzeuge: [...(fp.fahrzeuge || []), ...fahrzeuge], zuordnungen: [...(fp.zuordnungen || []), ...zuordnungen], ereignisse: [...(fp.ereignisse || []), ...ereignisse], kfzKosten: [...(fp.kfzKosten || []), ...kfzKosten] });
  aus.fahrzeuge = fahrzeuge.length; aus.ereignisse = n; aus.kfzKosten = n;
  // --- Kraftstoff ---
  const fr = await lesen(db, "state:fuelreq", {});
  const anfragen = Array.from({ length: n }, (_, i) => ({ id: `bank-kfa-${i}`, maId: `bank-ma-${10 + (i % 50)}`, name: person(i), schichtId: null, schichtInfo: null, besonderheit: true, motiv: "sonstiges", besonderheitGrund: "Bank Fahrt",
    fahrzeugId: `bank-fz-${i % nf}`, fahrzeugTyp: "auto", startAdresse: "Bankweg 1, Bankstadt", zielAdresse: BAU[i % BAU.length], hinRueck: true, umwege: [], kmEinfach: 30 + (i % 80), kmBerechnet: 60 + 2 * (i % 80),
    betragVorschlag: 10 + (i % 40), betragFreigegeben: i % 2 ? 10 + (i % 40) : null, status: i % 2 ? "angenommen" : i % 5 ? "eingereicht" : "abgelehnt", createdAt: iso(i % 120, 5 + (i % 12)), clientRequestId: `bank-kf-${i}` }));
  const transaktionen = anfragen.filter((a) => a.status === "angenommen").map((a, i) => ({ id: `bank-kft-${i}`, anfrageId: a.id, betrag: a.betragFreigegeben, gesendetAm: a.createdAt }));
  const belege = transaktionen.map((t, i) => ({ id: `bank-kfb-${i}`, transaktionId: t.id, dateiId: null, belegBetrag: i % 3 ? t.betrag : null, betragGesendet: t.betrag, ocrBetrag: null, ocrStatus: null, status: i % 3 ? "eingereicht" : "fehlt", erinnerungsStufe: i % 3 ? 0 : 1, createdAt: t.gesendetAm, verbuchtDifferenz: 0 }));
  aus.fuelreq_bytes = await schreiben(db, "state:fuelreq", { ...fr, anfragen: [...(fr.anfragen || []), ...anfragen], transaktionen: [...(fr.transaktionen || []), ...transaktionen], belege: [...(fr.belege || []), ...belege], konten: fr.konten || {} });
  aus.anfragen = n; aus.belege = belege.length;
  // --- Dateien : photos de chantier ---
  const idx = await lesen(db, "plan:index", []);
  const key = `${idx[Math.max(0, idx.length - 10)] || "bank"}|0`;   // même semaine que sans archive (15 sur 25)
  const fotos = await lesen(db, "state:baustellenfotos", {});
  const liste = Array.from({ length: n }, (_, i) => ({ id: `bank-foto-${i}`, fileId: `bank-foto-${i}`, name: `Bank Foto ${i}`, note: "Bank", von: person(i), ts: iso(i % 60, 6 + (i % 12)) }));
  let fb = 0;
  for (let i = 0; i < n; i++) fb += await schreiben(db, `file:bank-foto-${i}`, { name: `Bank_Foto_${i}.svg`, type: "image/svg+xml", data: bild(i) });
  await schreiben(db, "state:baustellenfotos", { ...fotos, [key]: [...(fotos[key] || []), ...liste] });
  aus.fotos = n; aus.fotos_schluessel = key; aus.fotos_bytes = fb;
  return aus;
}
