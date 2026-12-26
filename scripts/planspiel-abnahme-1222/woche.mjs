// ============================================================
//  C2-PLAN-ABNAHME · 22.12.2026 — UNE SEMAINE COMPLÈTE, ENTIÈREMENT INVENTÉE, posée sur le monde de banc (welt.mjs).
//  Tout est placé par rapport à AUJOURD'HUI (Europe/Berlin). Aucun vrai nom, aucun montant réaliste (1 = une place tenue),
//  aucune donnée de paie. Les états sont écrits sous les clés que l'app lit (state:…, app:stammdaten, plan_woche_schreiben,
//  tagesbericht_*), puis les miroirs « kvs:<domaine> = tables » sont rattrapés.
//  Chaque Schicht dure 8 h, 30 min de Pause : 7,5 h. Les sommes attendues se vérifient donc de tête.
//  ERWARTET est calculé ICI, depuis nos propres listes, sans passer par les calculs de l'app : la recette compare l'écran à lui.
// ============================================================
import fs from "node:fs";
import { emptyBlock, packWeek, unpackWeek } from "../../src/lib/woche.js";
import { weekEinsaetze } from "../../src/lib/woche.js";
import { schnappschuss, fingerprint, sKey } from "../../src/lib/schichtKern.js";
import { leereZeile } from "../../src/modules/einsatzsteuerung/logic.js";
import { wKey } from "../../src/modules/bestaetigung/logic.js";
import { demoData } from "../../src/lib/demoData.js";

const berlin = (d) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(d);
const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const tag2 = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}`;
const wochenTag = (mo) => `${tag2(mo)}-${tag2(plus(mo, 6))}.${plus(mo, 6).slice(2, 4)}`;
/** Lundi 00:00 à Berlin, été comme hiver (ISO UTC). */
const mitternacht = (iso) => { const a = new Date(`${iso}T00:00:00+01:00`), b = new Date(`${iso}T00:00:00+02:00`); return (berlin(new Date(a.getTime() - 1)) < iso ? a : b).toISOString(); };
const werktag = (iso) => { const w = new Date(`${iso}T12:00:00Z`).getUTCDay(); return w >= 1 && w <= 5; };
const werktagePlus = (iso, n) => { let d = iso, r = Math.abs(n); const s = n < 0 ? -1 : 1; while (r > 0) { d = plus(d, s); if (werktag(d)) r--; } return d; };

export const HEUTE = berlin(new Date());
const WT = (new Date(`${HEUTE}T12:00:00Z`).getUTCDay() + 6) % 7;   // 0 = lundi
export const MONTAG = plus(HEUTE, -WT);
const STUNDEN = 7.5;   // 8 h moins 30 min de Pause

// ---- les personnes : 5 du monde de démo (gardées) + 19, noms visiblement inventés ----
const VOR = ["Alba", "Bruno", "Cleo", "Dario", "Elif", "Falk", "Gesa", "Hanno", "Ida", "Jaro", "Kira", "Lasse", "Mila", "Nico", "Oda", "Piet", "Quinn", "Romy", "Silas"];
const NACH = ["Testmann", "Probst-Probe", "Musterfeld", "Beispiel", "Übungsberg", "Demowski", "Platzhalter", "Scheinbar", "Fantasius", "Erfunden", "Vorlage", "Attrappe", "Modellmann", "Versuch", "Skizze", "Entwurf", "Schablone", "Kulisse", "Szenario"];
const LANG = process.env.BANK_WELT === "lang";   // le même monde, avec de longs noms de personnes et de chantiers (CSS-MESSUNG --voll)
const NAECHSTE = process.env.BANK_WELT === "naechste";
export const NEUE = VOR.map((v, i) => ({ id: `pa-ma-${String(i + 1).padStart(2, "0")}`, name: LANG ? `${v}-Maximiliane ${NACH[i]}-Beispielhausen` : `${v} ${NACH[i]}`, start: `Erfundene Straße ${i + 1}, Musterstadt`, tel: "", pin: "0000", setupOk: true, sprache: "de" }));
const ALT = [{ id: "enno-sandmark", name: "Enno Sandmark" }, { id: "linus-tannreich", name: "Linus Tannreich" }, { id: "arvid-brachfeld", name: "Arvid Brachfeld" }, { id: "sverre-morgental", name: "Sverre Morgental" }, { id: "joris-fernbach", name: "Joris Fernbach" }];
const P = [...ALT, ...NEUE];   // 24
const n = (i) => P[i].name;

// ---- les Baustellen (6) : équipes fixes ; [jours], heures, [fonction, personne, conduit] ----
export const BAUSTELLEN = [
  { id: "A", name: "Musterstadt Gbf", adr: "Güterbahnhof Musterstadt", kunde: "Kunde Eins", anr: "A-9001", pnr: "P-9001", u: "07:00-15:00", tage: [0, 1, 2, 3, 4], team: [["150 SA", 0, 1], ["100 SI", 5], ["100 SI", 6]] },
  { id: "B", name: "Beispielhausen Bf", adr: "Bahnhof Beispielhausen", kunde: "Kunde Eins", anr: "A-9002", pnr: "P-9001", u: "07:00-15:00", tage: [0, 1, 2, 3, 4], team: [["150 SA", 1, 1], ["100 SI", 7], ["200 ARB", 8]] },
  { id: "C", name: "Probeheim Strecke", adr: "Strecke 0000 Probeheim", kunde: "Kunde Zwei", anr: "A-9003", pnr: "P-9002", u: "22:00-06:00", tage: [0, 1, 2, 3], team: [["300 SAS", 2, 1], ["100 SI", 9], ["100 SI", 10]] },
  { id: "D", name: "Testdorf BÜ", adr: "Bahnübergang Testdorf", kunde: "Kunde Zwei", anr: "A-9004", pnr: "P-9002", u: "06:00-14:00", tage: [1, 2, 3, 4], team: [["325 BÜP", 4, 1], ["100 SI", 11]] },
  { id: "E", name: "Modellingen Hbf", adr: "Hauptbahnhof Modellingen", kunde: "Kunde Drei", anr: "A-9005", pnr: "P-9003", u: "08:00-16:00", tage: [0, 1, 2], team: [["150 SA", 3, 1], ["200 ARB", 12]] },
  { id: "F", name: "Übungstal Tunnel", adr: "Tunnel Übungstal", kunde: "Kunde Drei", anr: "A-9006", pnr: "P-9003", u: "06:00-14:00", tage: [5, 6], team: [["150 SA", 13, 1], ["100 SI", 14]] },
]; if (process.env.BANK_WELT === "klammer") BAUSTELLEN[2].name = "Probeheim Strecke (km 104,3 links)";   // ein Name mit Klammern macht keinen Leser stumm (S5)
if (LANG) for (const b of BAUSTELLEN) b.name += " – Hinterwalden, Streckenabschnitt km 104,350 bis 112,800 links";
// Libres (remplaçants possibles) : 15, 16, 17, 20, 21, 22, 23 ; en Urlaub : 18, 19.
const URLAUB = [18, 19];

/** Une semaine du plan. `art` : alt | vor | jetzt | kommt. */
function wocheMachen(montag, art) {
  const w = { tag: wochenTag(montag), monday: mitternacht(montag), blocks: [] };
  const zeilen = [];
  BAUSTELLEN.forEach((b, bi) => {
    const k = emptyBlock(); k.addr = b.adr; k.pers = [];
    b.team.forEach(([fn, i, auto], pi) => {
      const z = leereZeile();
      for (const d of b.tage) {
        z.perDay[d] = { ...z.perDay[d], funktion: fn, gemeldet: P[i].name, maId: P[i].id, abgerechnet: "", auto: auto ? "X" : "" };
        zeilen.push({ bi, d, pi, i, iso: plus(montag, d), baustelle: b.name, storno: art === "jetzt" && b.id === "E" && d === 2 });
      }
      k.pers.push(z);
    });
    // BANK_WELT=naechste : la semaine d'après a une place vide le lundi à 07:00, et l'équipe de F travaille le dimanche d'avant jusqu'à 22:00 (9 heures de repos)
    if (NAECHSTE && b.id === "A" && art === "kommt") { const z = leereZeile(); z.perDay[0] = { ...z.perDay[0], funktion: "100 SI", gemeldet: "" }; k.pers.push(z); }
    // un besoin sans personne : le dernier jour de D, un Sicherungsposten manque (semaine en cours)
    if (b.id === "D" && art === "jetzt") { const z = leereZeile(); z.perDay[4] = { ...z.perDay[4], funktion: "100 SI", gemeldet: "" }; k.pers.push(z); }
    for (const d of b.tage) {
      k.titles[d] = b.name;
      const vorbei = plus(montag, d) < HEUTE;
      Object.assign(k.days[d], { uhrzeit: NAECHSTE && b.id === "F" && art === "jetzt" ? "14:00-22:00" : b.u, kunde: b.kunde, anr: b.anr, pnr: b.pnr, sid: `pa-${montag.replace(/-/g, "")}-${b.id}${d}`, tp: `Treffpunkt ${b.name}`, ap: "Erfundene Bauleitung", status: art === "jetzt" && b.id === "E" && d === 2 ? "Storniert" : vorbei ? "Erfolgreich" : "" });
    }
    const m = (d, name, menge, status, ort) => { if (b.tage.includes(d)) k.mat.push({ tag: d, name, menge, status, standort: ort }); };
    if (b.id === "A") { m(0, "Absperrgitter (Übung)", "10", "auf Baustelle", b.name); m(1, "Warnleuchte (Übung)", "6", "auf Baustelle", b.name); }
    if (b.id === "C") { m(1, "Rottenwarngerät (Übung)", "2", "auf Baustelle", b.name); m(3, "Handlampe (Übung)", "4", "nicht im Bestand", ""); }
    if (b.id === "D") m(4, "Absperrbake (Übung)", "8", "nicht im Bestand", "");
    w.blocks.push(k);
  });
  return { w, zeilen };
}

export const ERWARTET = { heute: HEUTE, montag: MONTAG, stundenJeSchicht: STUNDEN };

export async function wocheBauen(db, { tags = [], konten = [] } = {}) {
  const bericht = [];
  const jetzt = new Date(), vor = (h) => new Date(jetzt.getTime() - h * 3600000).toISOString(), inT = (t) => plus(HEUTE, t);
  const konto = (drole) => konten.find((k) => k.drole === drole) || null;
  const master = konto("master");
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const holen = async (key, leer) => { const r = await q("select value from public.app_state where key = $1", [key]); if (!r.length) return leer; const v = r[0].value; try { return typeof v === "string" ? JSON.parse(v) : v; } catch { return leer; } };
  // Le semis se fait hors session (aucun JWT), comme une migration : la garde des listes ne juge que les sessions de l'app.
  const sitzungAls = (k) => db.query("select set_config('request.jwt.claims', $1, false)", [k ? JSON.stringify({ sub: k.id, role: "authenticated" }) : ""]);
  await sitzungAls(null);
  const kv = (key, wert) => q(`insert into public.app_state (key, value, version) values ($1, $2, 900001)
    on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [key, JSON.stringify(wert)]);

  // ---- ① les personnes ----
  const d0 = demoData();
  const stamm = await holen("app:stammdaten", d0.stammdaten);
  stamm.mitarbeiter = [...stamm.mitarbeiter.filter((m) => !NEUE.some((x) => x.id === m.id)), ...NEUE];
  stamm.baustellenAdr = Object.fromEntries(BAUSTELLEN.map((b) => [b.name, b.adr]));
  await kv("app:stammdaten", stamm);

  // ---- ② les semaines : toutes celles du monde de banc, avec nos chantiers ----
  const wochen = new Map();
  for (let i = -26; i <= 6; i++) { const mo = plus(MONTAG, 7 * i); if (i === 0 || i === 1 || i === -1 || tags.includes(wochenTag(mo))) wochen.set(wochenTag(mo), { mo, art: i === 0 ? "jetzt" : i === -1 ? "vor" : i < 0 ? "alt" : "kommt", ...wocheMachen(mo, i === 0 ? "jetzt" : i === -1 ? "vor" : i < 0 ? "alt" : "kommt") }); }
  const fehler = []; let ok = 0;
  await q("delete from public.plan_wochen");   // les semaines du monde de démo partent : la porte refuse de changer la structure d'une semaine existante
  for (const [tag, x] of wochen) {
    const roh = packWeek(x.w); await kv("plan:week:" + tag, roh);
    await sitzungAls(master); await db.exec("set role authenticated");
    try {
      const r = (await q("select public.plan_woche_schreiben($1, $2::jsonb, null) as r", [tag, JSON.stringify(roh)]))[0].r;
      if (r && r.ok) ok++; else fehler.push(`${tag}: ${JSON.stringify(r).slice(0, 120)}`);
    } catch (e) { fehler.push(`${tag}: ${String(e.message).slice(0, 140)}`); }
    await db.exec("reset role"); await sitzungAls(null);
  }
  await kv("plan:index", [...new Set([...tags, ...wochen.keys()])]);
  bericht.push(`Wochen: ${ok}/${wochen.size} in den Tabellen${fehler.length ? " — " + fehler.slice(0, 3).join(" | ") : ""}`);

  // ---- ③ Bestätigungen, Plan gesendet, Durchführung, Ist, Anwesenheit ----
  const conf2 = {}, conf = {}, wa = {}, durch = {}, ist = {}, anwesen = {}, psaq = {};
  const jeWoche = {}, ohneBesetzung = [];
  // le malade d'aujourd'hui : la première personne (hors Sakra) qui a une Schicht aujourd'hui
  const heuteZ = [...wochen.values()].flatMap((x) => x.zeilen).filter((z) => z.iso === HEUTE && !z.storno);
  const krankHeute = (heuteZ.find((z) => z.pi === 1) || heuteZ[0] || { i: 5 }).i;
  const krankLang = krankHeute === 8 ? 9 : 8;   // malade depuis hier, pour 5 jours
  for (const [tag, x] of wochen) {
    const E = weekEinsaetze(unpackWeek(packWeek(x.w)));
    const st = { schichten: 0, storniert: 0, beauftragt: 0, geplant: 0, bestaetigt: 0, bestaetigtBisHeute: 0, durchgefuehrt: 0, jeTag: {} };
    for (const z of x.zeilen) {
      const e = E.find((y) => y.block === z.bi && y.tag === z.d && y.pi === z.pi); if (!e) { fehler.push(`Einsatz fehlt ${tag} ${z.bi}/${z.d}/${z.pi}`); continue; }
      const wk = wKey(tag, P[z.i].name);
      const jt = (st.jeTag[z.iso] ||= { beauftragt: 0, geplant: 0, bestaetigt: 0, durchgefuehrt: 0 });
      st.schichten++; st.beauftragt += STUNDEN; jt.beauftragt += STUNDEN;
      if (z.storno) { st.storniert++; continue; }
      st.geplant += STUNDEN; jt.geplant += STUNDEN;
      // en attente : D personne 12 (index 11) semaine en cours ; toute l'équipe C et D la semaine prochaine ; une Schicht de la semaine passée
      const vorbei = z.iso < HEUTE;
      const offen = (x.art === "jetzt" && z.i === 11) || (x.art === "kommt" && [2, 3].includes(z.bi)) || (x.art === "vor" && z.bi === 4 && z.d === 2 && z.pi === 1);
      const nein = x.art === "jetzt" && z.i === 12 && z.d === 1;
      if (x.art !== "kommt" || z.bi < 3) wa[wk] = vor(24 * 4);
      if (!offen) {
        const snap = schnappschuss(e, x.w.monday), w = (conf2[wk] ||= { ts: vor(72), schichten: {} });
        w.schichten[sKey(e)] = nein ? { st: "abgelehnt", ts: vor(20), quelle: "app", grund: "Termin (erfunden)" } : { st: "bestaetigt", ts: vor(72), quelle: "app", v: fingerprint(snap), snap };
      }
      // une Krankmeldung ANGENOMMEN couvre toute la période : la Zusage ne compte plus (la Schicht est « ohne Besetzung »)
      if (z.i === krankLang && z.iso >= plus(HEUTE, -1) && z.iso <= plus(HEUTE, 3)) { ohneBesetzung.push({ iso: z.iso, name: P[z.i].name, baustelle: z.baustelle }); continue; }
      if (offen || nein) continue;
      st.jeTag[z.iso].bestaetigt += STUNDEN; st.bestaetigt += STUNDEN; if (z.iso <= HEUTE) st.bestaetigtBisHeute += STUNDEN;
      const id = `${tag}_${z.bi}_${z.d}_${z.pi}`;
      const [von, bis] = BAUSTELLEN[z.bi].u.split("-");
      if (vorbei) {
        const ohneKonstat = (x.art === "vor" && z.bi === 3 && z.d === 4) || (x.art === "jetzt" && z.bi === 1 && z.pi === 2);
        if (!ohneKonstat) { const w = (durch[wk] ||= { schichten: {} }); w.schichten[sKey(e)] = { st: "durchgefuehrt", ts: vor(12), wer: "Einsatzleitung (Übung)", quelle: "dispo" }; st.durchgefuehrt += STUNDEN; jt.durchgefuehrt += STUNDEN;
          ist[id] = { von, bis, st: x.art === "jetzt" && z.pi === 1 ? "offen" : "ok", ts: vor(10), plan: 450 }; }
        anwesen[id] = { st: "vorort", ts: `${z.iso}T${von}:00.000Z`, name: P[z.i].name };
      } else if (z.iso === HEUTE && z.i !== krankHeute && z.i !== krankLang && z.bi < 3) anwesen[id] = { st: "vorort", ts: vor(1), name: P[z.i].name };
    }
    jeWoche[tag] = st;
  }
  for (const [k, w] of [["conf2", conf2], ["conf", conf], ["wa", wa], ["durchfuehrung", durch], ["ist", ist], ["anwesen", anwesen], ["psaq", psaq]]) await kv("state:" + k, w);
  await kv("state:warueck", []); await kv("state:planungsfaelle", []); await kv("state:erinner", {});

  // ---- ④ Krankmeldungen (3) et Urlaube (2) ----
  const krank = [
    { i: krankHeute, von: HEUTE, bis: inT(2), am: vor(3), st: "eingereicht" },
    { i: krankLang, von: inT(-1), bis: inT(3), am: vor(27), st: "genehmigt" },
    { i: 20, von: inT(-3), bis: inT(1), am: vor(75), st: "genehmigt" },
  ];
  const antraege = [
    ...krank.map((k, j) => ({ id: `pa-krank-${j + 1}`, typ: "krank", maId: P[k.i].id, name: n(k.i), status: k.st, erstellt: k.am, von: k.von, bis: k.bis, detail: "Krank (Übung)" })),
    ...URLAUB.map((i, j) => ({ id: `pa-urlaub-${j + 1}`, typ: "urlaub", art: "Urlaub", maId: P[i].id, name: n(i), status: j ? "eingereicht" : "genehmigt", erstellt: vor(200), von: inT(j ? 7 : -2), bis: inT(j ? 11 : 4), detail: "Urlaub (Übung)" })),
  ];
  await kv("state:antraege", antraege);

  // ---- ⑤ LN : Vorwoche und laufende Woche, je Baustelle und Tag ----
  const ln = {}, lnZahl = { geprueft: 0, digital: 0, hochgeladen: 0, abgelehnt: 0, fehlt: 0 };
  for (const x of wochen.values()) if (x.art !== "kommt") BAUSTELLEN.forEach((b, bi) => b.tage.forEach((d) => {
    const iso = plus(x.mo, d); if (iso >= HEUTE) return; if (x.art === "jetzt" && b.id === "E" && d === 2) return;
    const st = x.art === "alt" ? "geprueft" : b.id === "A" ? "geprueft" : b.id === "B" ? ["geprueft", "digital", "hochgeladen", "hochgeladen", "fehlt"][d] : b.id === "C" ? (d === 1 ? "abgelehnt" : "geprueft") : b.id === "D" ? "fehlt" : "hochgeladen";
    if (x.art !== "alt") lnZahl[st]++;
    if (st === "fehlt") return;
    ln[`${x.w.tag}|${bi}|${d}`] = { st, wer: n(b.team[0][1]), ts: `${plus(iso, 1)}T08:00:00.000Z`, ...(st === "digital" ? {} : { fileId: `pa-ln-${iso}-${b.id}`, fname: `ln_uebung_${b.id}_${iso}.pdf` }),
      ...(st === "abgelehnt" ? { motiv: "Unterschrift fehlt (Übung)", grund: "Unterschrift fehlt (Übung)", abgelehntAm: vor(20), abgelehntVon: "LN-Management (Übung)" } : {}), ...(st === "geprueft" ? { geprueftAm: `${plus(iso, 2)}T08:00:00.000Z`, geprueftVon: "LN-Management (Übung)" } : {}) };
  }));
  await kv("state:ln", ln);

  // ---- ⑥ Fuhrpark : 8 véhicules ----
  const FZ = [["Kastenwagen 1", "auto", 200, "verfuegbar", 0], ["Kastenwagen 2", "auto", -6, "verfuegbar", 1], ["Kombi 3", "auto", 7, "verfuegbar", 2], ["Kombi 4", "auto", 320, "verfuegbar", 4],
    ["Bus 5", "bus", 150, "werkstatt", null], ["Bus 6", "bus", 90, "verfuegbar", 3], ["Kleinwagen 7", "auto", 400, "verfuegbar", 13], ["Kleinwagen 8", "auto", 260, "verfuegbar", null]];
  const fahrzeuge = FZ.map(([name, typ, tuev, status, i], j) => ({ id: `pa-fz-${j + 1}`, kennzeichen: `XX-UE ${100 + j}`, name: `${name} (Übung)`, typ, verbrauch: 7, tuevBis: inT(tuev), status, mitarbeiterId: i == null ? null : P[i].id, notiz: status === "werkstatt" ? "Panne (Übung) — in der Werkstatt" : null, createdAt: vor(9000) }));
  await kv("state:fuhrpark", { fahrzeuge,
    zuordnungen: FZ.map(([, , , , i], j) => (i == null ? null : { id: `pa-fzz-${j + 1}`, fahrzeugId: `pa-fz-${j + 1}`, mitarbeiterId: P[i].id, mitarbeiterName: P[i].name, von: vor(24 * 40), bis: null })).filter(Boolean),
    einstellungen: { verbrauchAuto: null, verbrauchBus: 12 },
    ereignisse: [{ id: "pa-fpe-1", fahrzeugId: "pa-fz-5", typ: "panne", datum: inT(-1), beschreibung: "Panne (Übung): Fahrzeug steht", kosten: 0, dateiId: null, fname: null, createdAt: vor(26) }], kfzKosten: [],
    // l'app lit { [maId]: Akte } avec nummer + gueltigBis (fuhrpark/logic.js#fuehrerscheinStatus) ; une liste = « kein Fahrer » partout
    fuehrerscheine: Object.fromEntries([0, 1, 2, 3, 4, 13].map((i, j) => [P[i].id, { id: `pa-fs-${j}`, maId: P[i].id, nummer: `UEB-${1000 + j}`, klassen: "B", gueltigBis: inT(j === 4 ? 12 : 900), geprueftAm: vor(24 * (j === 5 ? 190 : 30)), createdAt: vor(3000) }])) });

  // ---- ⑦ Unterkunft : 3 logements ; l'équipe C (3 personnes) n'a que 2 lits près du chantier ----
  const uk = (id, name, bst, plaetze, bel) => ({ id, name, adresse: `Erfundene Allee ${plaetze}, Musterstadt`, baustelle: bst, entfernungKm: 3, plaetze, betten: Array.from({ length: plaetze }, (_, i) => `Bett ${i + 1}`), kostenMonat: 120 * plaetze,   /* erfundene Miete (S1, 24.12.) : damit Wily eine Summe sagen kann */
    vertragsBeginn: inT(-90), vertragsEnde: id === "pa-uk-2" ? inT(6) : inT(200),
    kontakt: "Erfundener Kontakt", eigentuemer: "Erfunden", notiz: "", dateien: [], belegungen: bel.map(([i, von, bis], j) => ({ id: `${id}-b${j + 1}`, maId: P[i].id, name: P[i].name, von: inT(von), bis: bis == null ? "" : inT(bis), bett: `Bett ${j + 1}` })), zahlungen: [], ts: vor(48) });
  const haeuser = [uk("pa-uk-1", "Haus Übungsblick", BAUSTELLEN[0].name, 4, [[5, -9, null], [6, -9, 3]]), uk("pa-uk-2", "Pension Probe", BAUSTELLEN[2].name, 2, [[2, -9, 5], [9, -9, 5]]), uk("pa-uk-3", "Wohnung Modell", BAUSTELLEN[1].name, 3, [[7, -4, null], [8, -4, 3], [1, -4, 3]])];
  await kv("state:unterkunft", { unterkuenfte: haeuser });

  // ---- ⑧ Dokumente und Nachweise ----
  const typ = (id, name, fn, kat = "schein") => ({ id, name, kategorie: kat, voraussetzungFuerFunktionen: fn, warnungTage: [30, 7] });
  const dok = (id, i, typId, ablauf) => ({ id, mitarbeiterId: P[i].id, typId, ausgestelltAm: inT(-700), ablaufAm: inT(ablauf), notiz: null, deletedAt: null, createdAt: vor(9000), pruefung: { status: "geprueft", wer: "Verwaltung (Übung)", am: vor(700), notiz: null } });
  const FN = { 0: ["150 SA", "100 SI"], 1: ["150 SA", "100 SI"], 2: ["300 SAS", "100 SI"], 3: ["150 SA", "200 ARB"], 4: ["325 BÜP", "100 SI"], 13: ["150 SA", "100 SI"] };
  const verw = await holen("state:verwaltung", {});
  await kv("state:verwaltung", { ...verw, dokumentTypen: [typ("dt-si", "SiPo-Schein (Übung)", ["100 SI"]), typ("dt-sa", "Aufsicht-Schein (Übung)", ["150 SA", "300 SAS"]), typ("dt-buep", "BÜP-Schein (Übung)", ["325 BÜP"]), typ("dt-eh", "Erste Hilfe (Übung)", [], "pruefung")],
    maFunktionen: Object.fromEntries(P.map((p, i) => [p.id, FN[i] || ["100 SI", "200 ARB"]])),
    maDokumente: [...P.map((_, i) => (i === 10 ? dok(`pa-md-si-${i}`, i, "dt-si", -5) : i === 6 ? dok(`pa-md-si-${i}`, i, "dt-si", 9) : dok(`pa-md-si-${i}`, i, "dt-si", 300 + i))), ...[0, 1, 2, 3, 13].map((i) => dok(`pa-md-sa-${i}`, i, "dt-sa", 250)), dok("pa-md-buep-4", 4, "dt-buep", 80), dok("pa-md-eh-7", 7, "dt-eh", -20)],
    schulungen: verw.schulungen || [], kostenPositionen: [], urlaubKonto: verw.urlaubKonto || {}, medizinischZugriffe: [], psaArtikel: verw.psaArtikel || [], psaBestellungen: [] });
  await kv("state:qualis", [{ id: "pa-q1", maId: P[10].id, name: "SiPo-Schein (Übung)", ablauf: inT(-5) }, { id: "pa-q2", maId: P[7].id, name: "Erste Hilfe (Übung)", ablauf: inT(-20) }, { id: "pa-q3", maId: P[6].id, name: "SiPo-Schein (Übung)", ablauf: inT(9) }, { id: "pa-q4", maId: P[0].id, name: "Aufsicht-Schein (Übung)", ablauf: inT(250) }]);

  // ---- ⑨ Material ----
  const art = (id, name, bestand, mindest, einheit = "Stück") => ({ id, name: `${name} (Übung)`, kategorie: "absperrung", einheit, bestand, mindest, preis: 1, standort: "Übungslager", notiz: null, createdAt: vor(5000) });
  await kv("state:material", { inventar: [art("pa-m1", "Absperrgitter", 30, 10), art("pa-m2", "Warnleuchte", 12, 8), art("pa-m3", "Rottenwarngerät", 3, 2), art("pa-m4", "Handlampe", 1, 6), art("pa-m5", "Absperrbake", 0, 8)],
    bewegungen: [{ id: "pa-mb1", artikelId: "pa-m1", typ: "ausgabe", menge: 10, baustelle: BAUSTELLEN[0].name, wer: "Lager (Übung)", empfaenger: n(0), ts: vor(60) }, { id: "pa-mb2", artikelId: "pa-m3", typ: "ausgabe", menge: 2, baustelle: BAUSTELLEN[2].name, wer: "Lager (Übung)", empfaenger: n(2), ts: vor(40) }, { id: "pa-mb3", artikelId: "pa-m2", typ: "ausgabe", menge: 4, baustelle: BAUSTELLEN[1].name, wer: "Lager (Übung)", empfaenger: n(1), ts: vor(24 * 12) }],
    rueckgaben: [{ id: "pa-mr1", artikelId: "pa-m2", baustelle: BAUSTELLEN[1].name, menge: 2, maId: P[1].id, maName: n(1), fotoId: null, notiz: "Übung", status: "pruefung", createdAt: vor(16) }], vorschlagEntscheidungen: {},
    miete: [["pa-mm1", "Bauzaun (Übung)", 20, 0, "tag", 2.5, -14], ["pa-mm2", "Lichtmast (Übung)", 1, 1, "woche", 90, -21]].map(([id, bezeichnung, menge, b, preisArt, preis, seit]) => ({ id, bezeichnung, menge, vermieter: { name: "Erfundener Verleih", kontakt: null }, baustelle: BAUSTELLEN[b].name, beginn: inT(seit), rueckgabeGeplant: inT(10), preisArt, preis, nebenkosten: [], vertragNr: null, status: "", notiz: null, ts: vor(24 * -seit) })),   // erfundene Mieten (S1, 24.12.)
    bestellungen: [{ id: "pa-mo1", artikelId: "pa-m5", name: "Absperrbake (Übung)", menge: 12, status: "bestellt", bestelltAm: vor(30), lieferungBis: inT(2) }] });

  // ---- ⑩ Kraftstoff : Anfragen, deux Belege manquants ----
  const anf = (j, i, status, h, extra = {}) => ({ id: `pa-kf-${j}`, maId: P[i].id, name: P[i].name, schichtId: null, schichtInfo: null, besonderheit: true, motiv: "materialabholung", besonderheitGrund: "Übungsfahrt", fahrzeugId: `pa-fz-${j}`, fahrzeugTyp: "auto", startAdresse: P[i].start || "Musterstadt", zielAdresse: BAUSTELLEN[0].adr, hinRueck: true, umwege: [], kmEinfach: 20, kmBerechnet: 40, betragVorschlag: 1, betragFreigegeben: status === "eingereicht" ? null : 1, status, createdAt: vor(h), clientRequestId: `pa-kf-${j}`, ...extra });
  const tx = (j, h) => ({ id: `pa-kt-${j}`, anfrageId: `pa-kf-${j}`, betrag: 1, gesendetAm: vor(h) });
  const beleg = (j, st, h) => ({ id: `pa-kb-${j}`, transaktionId: `pa-kt-${j}`, dateiId: null, belegBetrag: st === "fehlt" ? null : 1, betragGesendet: 1, ocrBetrag: null, ocrStatus: null, status: st, erinnerungsStufe: 1, createdAt: vor(h), verbuchtDifferenz: 0 });
  await kv("state:fuelreq", { anfragen: [anf(1, 0, "eingereicht", 3), anf(2, 1, "eingereicht", 20), anf(3, 2, "angenommen", 24 * 6), anf(4, 4, "angenommen", 24 * 4), anf(6, 3, "abgeschlossen", 24 * 5)], transaktionen: [tx(3, 24 * 6), tx(4, 24 * 4), tx(6, 24 * 5)], belege: [beleg(3, "fehlt", 24 * 6), beleg(4, "fehlt", 24 * 4), beleg(6, "geprueft", 24 * 5)], bewegungen: [], konten: {}, chats: [] });

  // ---- ⑪ Fahrgemeinschaft : une par Baustelle et par jour de la semaine en cours (chauffeur + équipe) ----
  const jetztW = [...wochen.values()].find((x) => x.art === "jetzt"), fg = [];
  BAUSTELLEN.forEach((b) => b.tage.forEach((d) => { if (b.id === "D" || (b.id === "E" && d === 2)) return; const iso = plus(MONTAG, d), f = b.team[0][1];
    fg.push({ id: `pa-fg-${b.id}${d}`, datum: iso, baustelle: b.name, status: "Bestätigt", ...(iso < HEUTE ? { durchgefuehrt: true } : {}), abfahrtOrt: "Lager Musterstadt", abfahrtZeit: b.u.slice(0, 5), treffpunkt: "Lager Musterstadt", zielOrt: b.adr, fahrzeugId: `pa-fz-${FZ.findIndex((x) => x[4] === f) + 1}`, fahrer: { maId: P[f].id, name: P[f].name }, plaetze: 5, mitfahrer: b.team.slice(1).map(([, i]) => ({ maId: P[i].id, name: P[i].name })), ts: vor(50) }); }));
  await kv("state:fahrgemeinschaften", { fahrgemeinschaften: fg });
  await kv("state:fahrgemeinschaft", { fahrten: fg.filter((x) => x.datum >= HEUTE).map((x) => ({ ...x, fahrerId: x.fahrer.maId, fahrerName: x.fahrer.name, mehrfahrzeugGrund: null })) });
  await kv("state:fahrgemeinschaft_vorschlaege", { vorschlaege: [{ id: "pa-fgv-1", datum: inT(1), baustelle: BAUSTELLEN[3].name, fahrer: { maId: P[4].id, name: n(4) }, mitfahrer: [{ maId: P[11].id, name: n(11) }], plaetze: 5, km: 40, erstellt: vor(5) }], staende: {} });
  await kv("state:fahrgemeinschaft_probleme", { probleme: [{ id: "pa-fgp-1", typ: "fahrzeug_problem", fahrgemeinschaftId: "pa-fg-E1", datum: HEUTE, baustelle: BAUSTELLEN[4].name, text: "Bus 5 steht (Übung)", status: "offen", createdAt: vor(20) }] });

  // ---- ⑫ Projekte : 3, enveloppe LV en heures ----
  const proj = (nr, titel, kunde, bst, von, bis, h) => ({ id: `pa-pj-${nr}`, titel, kunde, pnr: `P-900${nr}`, shareId: "", sap: "", anrs: BAUSTELLEN.filter((b) => bst.includes(b.id)).map((b) => b.anr), baustellen: BAUSTELLEN.filter((b) => bst.includes(b.id)).map((b) => b.name), zeitraum: { von: inT(von), bis: inT(bis) }, budget: { gesamt: 0 }, preise: {}, sollStunden: { 100: h * 0.7, 150: h * 0.3 }, sollMaterial: [], sollPersonal: "", anforderungen: "", angelegt: vor(4000), von_wem: "Übung",
    lose: [{ id: `pa-los-${nr}`, projektNr: `P-900${nr}`, titel: `Los ${nr}`, zeitraum: { von: inT(von), bis: inT(bis) }, positionen: [{ nr: "01.01.0010", kurztext: "[h] Sicherungsposten (Übung)", preis: 1, mengeLV: h * 0.7, mengeNT: 0 }, { nr: "01.01.0020", kurztext: "[h] Aufsicht (Übung)", preis: 1, mengeLV: h * 0.3, mengeNT: 0 }],
      abrufe: [{ id: `pa-abruf-${nr}`, ln: `LN Übung ${nr}`, rechnungNr: `UE-${nr}`, mengen: { "01.01.0010": nr === 2 ? h * 0.6 : h * 0.2 } }], rechnungsSchluessel: [] }] });
  await kv("state:projekte", [proj(1, "Projekt Übung Eins", "Kunde Eins", ["A", "B"], -60, 60, 3600), proj(2, "Projekt Übung Zwei", "Kunde Zwei", ["C", "D"], -70, 14, 1800), proj(3, "Projekt Übung Drei", "Kunde Drei", ["E", "F"], -20, 100, 1400)]);
  await kv("state:nachtraege", [{ id: "pa-nt-1", projektId: "pa-pj-2", titel: "Mehr Posten an der Strecke (Übung)", status: "entwurf", stunden: 40, angelegt: vor(50) }]);
  const reg = [1, 2, 3].map((k) => ({ nr: `UE-${k}`, anr: `P-900${k}`, von: null, bis: null, netto: 1, brutto: 1, eingB: 0, eingNetto: 0, offen: 1, status: "offen", kunde: "Kunde", baustelle: BAUSTELLEN[(k - 1) * 2].name, datum: vor(300), faellig: `${inT(k === 1 ? -4 : 20)}T00:00:00.000Z`, jahr: Number(HEUTE.slice(0, 4)), blatt: "Übung" }));
  await kv("state:rechnreg", { stand: vor(5), rows: reg });
  await kv("state:rechnungzuordnung", Object.fromEntries(reg.map((r, i) => [`pa-rz-${i}`, { nr: r.nr, bestaetigt: true, ts: vor(100) }])));

  // ---- ⑬ Funktionen, Träger, Modelle, Abläufe en cours ----
  const F = [["einsatzleitung", "Einsatzleitung", "einsatzleiter", "teamleiter"], ["sicherung", "Sicherung", "einsatzleiter", "teamleiter"], ["ln_ausgang", "LN-Ausgang", "lnb", "einsatzleiter"], ["tank_ln", "Tank und LN", "lnb", "kraftstoff"], ["rechnung_unterkunft", "Rechnung und Unterkunft", "unterkunft", "lnb"],
    ["verwaltung", "Verwaltung", "verwaltung", "teamleiter"], ["steuer", "Steuer", "verwaltung", null], ["bilanz_eingang", "Bilanz-Eingang", "verwaltung", "master"], ["qm", "QM", "qm", "verwaltung"], ["rechnungswesen", "Rechnungswesen", "projektmanager", "lnb"], ["buchhaltung", "Buchhaltung", "master", "verwaltung"], ["personal_lohn", "Personal und Lohn", "lohn", "verwaltung"],
    ["lager_fuhrpark", "Lager und Fuhrpark", "material", "fuhrpark"], ["fuhrpark_uebergabe", "Fuhrpark-Übergabe", "fuhrpark", "material"], ["material_logistik", "Material und Logistik", null, null], ["projekt_altlasten_steuer", "Projekt, Altlasten, Steuer", "projektmanager", null], ["ausschreibung_qm", "Ausschreibung und QM", "projektmanager", "qm"]];
  const uuid = (g, i) => `00000000-0000-4000-8000-0000${g}${String(i).padStart(4, "0")}`;
  let zu = 0;
  for (const [i, [id, name, haupt, vertr]] of F.entries()) {
    await q("insert into public.tagesbericht_funktionen (id, name, position) values ($1, $2, $3) on conflict (id) do update set name = excluded.name", [id, name, i * 10]);
    for (const [art_, dr] of [["haupt", haupt], ["vertretung", vertr]]) { const k = dr && konto(dr); if (k) await q("insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab) values ($1, $2, $3, $4, $5) on conflict do nothing", [uuid("abf0", ++zu), k.id, id, art_, inT(-60)]); }
  }
  // le titulaire du Fuhrpark est absent aujourd'hui : sa Vertretung (Material) porte la fonction
  await q("insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) values ($1, $2, $3, $4, 'leitung') on conflict do nothing", [uuid("abfe", 1), konto("fuhrpark").id, inT(-1) < "2026-01-01" ? "2026-01-01" : inT(-1), inT(2)]).catch((e) => bericht.push("fenster: " + e.message.slice(0, 120)));
  // la Vertretung par profil (qui reçoit les lignes d'un profil absent)
  for (const [p, v] of [["fuhrpark", "material"], ["material", "fuhrpark"], ["einsatzleiter", "teamleiter"], ["teamleiter", "einsatzleiter"], ["lnb", "projektmanager"], ["projektmanager", "lnb"], ["verwaltung", "qm"], ["qm", "verwaltung"], ["unterkunft", "fahrgemeinschaft"], ["fahrgemeinschaft", "unterkunft"], ["kraftstoff", "fuhrpark"], ["chefin", "master"]])
    await q("insert into public.zwilling_vertretung (profil, vertretung) values ($1, $2) on conflict (profil) do update set vertretung = excluded.vertretung", [p, v]);
  const modelle = JSON.parse(fs.readFileSync("src/modules/tagesbericht/__tests__/fixtures/ablaeufe-prod-20261207-nach-v1.json", "utf8")).ablaeufe;
  let mOk = 0;
  for (const m of modelle) await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict (id) do nothing", [m.id, String(m.name).slice(0, 80), JSON.stringify(m.schritte)]).then(() => { mOk++; }, (e) => bericht.push(`Modell ${m.id}: ${e.message.slice(0, 100)}`));

  const fName = new Map(F.map((x) => [x[0], x[1]])), ketten = [], todos = [], ablaeufe = [];
  /** Un dossier : `bei` = l'étape en cours ; `lage` : offen | wartet (relais fait, personne n'a pris) ; `frist` en jours ouvrés. */
  const dossier = (modellId, anlass, bei, frist, lage, stand, seitTagen) => {
    const m = modelle.find((x) => x.id === modellId); if (!m) { bericht.push("Modell fehlt: " + modellId); return; }
    const an = anlass.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40).replace(/_+$/, "");
    const id = `funktion_folge:${m.id}:${an}`, am = vor(24 * seitTagen);
    const schritte = m.schritte.map((s, i) => ({ nr: i + 1, funktion_id: s.funktion_id, funktion_name: fName.get(s.funktion_id) || s.funktion_id, titel: s.titel, frist_werktage: s.frist_werktage, ...(s.profil ? { profil: s.profil } : {}), ...(s.teile ? { teile: s.teile } : {}) }));
    ketten.push({ id, kette: "funktion_folge", kontext: { folge: { modell: { id: m.id, version: 1, name: m.name }, schritte }, anlass }, basis: null,
      schritte: schritte.map((s) => { const da = s.nr < bei || (s.nr === bei && lage === "offen"); return { code: `folge_${s.nr}`, stand: da ? "erledigt" : "offen", rang: da ? s.nr : 0, freigabe: da ? { von: "Leitung (Übung)", am, rang: s.nr } : null, ergebnis: da ? { ref: `kette:${id}:folge_${s.nr}`, am } : null, refus: null, versuche: da ? 1 : 0 }; }),
      abgebrochen: null, eroeffnetAm: am, eroeffnetVon: "Leitung (Übung)", eroeffnetRolle: "chefin", geaendertAm: am });
    for (const s of schritte) {
      if (s.nr > bei || (s.nr === bei && lage === "wartet")) break;
      const fertig = s.nr < bei, teile = s.teile || [null];
      teile.forEach((t, k) => { const pr = t ? t.profil : s.profil; const f = F.find((x) => x[0] === s.funktion_id), kto = !pr && f && f[2] ? konto(f[2]) : null;
        todos.push({ id: `kette:${id}:folge_${s.nr}${t ? `:teil_${k + 1}` : ""}`, titel: t ? t.titel : s.titel, besitzerId: pr ? null : kto ? kto.id : null, besitzerRolle: pr || (kto ? null : "chefin"), prioritaet: "wichtig", status: fertig ? "erledigt" : "zugewiesen", quelle: "zugewiesen", gesetztVon: "Leitung (Übung)", zugewiesenVon: "chefin",
          refTabelle: "ketten", refId: id, deadline: fertig ? werktagePlus(HEUTE, -2) : frist === 0 ? HEUTE : werktagePlus(HEUTE, frist), abhaengigVon: s.nr > 1 ? `kette:${id}:folge_${s.nr - 1}` : null, beschreibung: `${m.name} · ${s.nr}/${schritte.length}`, organisationStatus: null, organisationDeadline: null, erledigtAm: fertig ? vor(24 * Math.max(0.2, seitTagen - s.nr)) : null, createdAt: am, updatedAt: am }); });
    }
    ablaeufe.push({ id, modell: m.id, name: m.name, schritt: bei, von: schritte.length, funktion: schritte[bei - 1].funktion_id, stand });
  };
  dossier("abwesenheit_ersatz", `Krankmeldung ${tag2(HEUTE)}`, 2, 1, "offen", "läuft", 0.1);
  dossier("fahrzeug_schaden", "Bus 5 Panne", 2, 0, "offen", "wartet auf einen Menschen", 1);
  dossier("ln_anforderung", "Testdorf LN Vorwoche", 2, -2, "offen", "überfällig", 6);
  dossier("nachweis_ablauf", "SiPo-Schein abgelaufen", 2, 1, "offen", "läuft", 3);
  dossier("materialbestellung", "Absperrbaken fehlen", 2, 1, "offen", "läuft", 2);
  dossier("unterkunft_problem", "Bett fehlt Probeheim", 1, 1, "offen", "läuft", 1);
  dossier("neue_baustelle", "Neuer Auftrag Musterwald", 3, 2, "offen", "läuft", 4);
  // bloqué : l'étape attend une fonction que personne ne porte (material_logistik) ; sans ce modèle, une étape non reprise
  const ohne = modelle.find((m) => m.schritte.some((s, i) => i > 0 && s.funktion_id === "material_logistik"));
  if (ohne) dossier(ohne.id, "Übung ohne Träger", ohne.schritte.findIndex((s, i) => i > 0 && s.funktion_id === "material_logistik") + 1, 0, "wartet", "blockiert: niemand trägt die Funktion", 5);
  await kv("state:ketten", ketten);

  // ---- ⑭ Koordination : les tâches des dossiers + des tâches et objectifs simples ----
  const todo = (id, rolle, titel, t, status = "offen") => ({ id, besitzerRolle: rolle, besitzerId: null, titel, beschreibung: "Übung", prioritaet: "wichtig", deadline: `${inT(t)}T12:00:00.000Z`, status, quelle: "zugewiesen", zugewiesenVon: "chefin", organisationStatus: null, organisationDeadline: null, refTabelle: null, refId: null, erledigtAm: null, createdAt: vor(30), updatedAt: vor(10) });
  await kv("state:koordination", { todos: [...todos, todo("pa-td-1", "einsatzleiter", "Posten für Testdorf finden", 1), todo("pa-td-2", "fuhrpark", "Ersatz für Bus 5 stellen", 0, "in_arbeit"), todo("pa-td-3", "qm", "Einweisung Tunnel vorbereiten", 3), todo("pa-td-4", "lnb", "LN Beispielhausen nachfordern", -1)],
    ziele: [{ id: "pa-z1", periode: "woche", datum: HEUTE, titel: "Alle Schichten bis Mittwoch bestätigt", beschreibung: null, rolle: "einsatzleiter", status: "offen", createdAt: vor(40) }, { id: "pa-z2", periode: "tag", datum: inT(-1), titel: "LN vom Vortag da", beschreibung: null, rolle: "lnb", status: "verfehlt", createdAt: vor(40) }], berichte: [] });

  // ---- ⑮ Nachrichten (en-têtes sans rien de réel), Anträge divers, Nichtkonformität ----
  await kv("state:msgs", [[0, "Plan gesehen, passt."], [5, "Ich melde mich wegen morgen."], [11, "Wo ist der Treffpunkt?"]].map(([i, text], j) => ({ id: `pa-msg-${j}`, maId: P[i].id, name: P[i].name, from: "ma", topic: "allgemein", text, ts: vor(2 + j * 5), rd: false, rm: false })));
  await kv("state:nichtkonformitaeten", [{ id: "pa-nk-1", titel: "Absperrung unvollständig (Übung)", beschreibung: "Übung", baustelle: BAUSTELLEN[2].name, ziel: { art: "baustelle", id: BAUSTELLEN[2].name, bezeichnung: BAUSTELLEN[2].name }, erfasstAm: vor(60), status: "offen", schwere: "mittel", frist: inT(4), createdAt: vor(60) }]);   // Z0 24.12. : `ziel` est la forme de l'app (sans lui, aucun filtre par chantier ne trouve la ligne)

  // ---- ⑯ Soll de la Leitung ----
  for (const [ziel, wert] of [["gesamt", 0.95], ["glied:3", 0.98], ["glied:4", 0.97], ["glied:5", 0.9]]) await q(`insert into public.zwilling_soll (ziel, wert, einheit, art, geaendert_von) values ($1, $2, 'anteil', 'bestaetigt', $3) on conflict (ziel) do update set wert = excluded.wert, geaendert_am = now()`, [ziel, wert, konto("chefin") ? konto("chefin").id : null]);

  // ---- ⑰ les miroirs : la porte de lecture (kvs:<domaine> = tables) lit les tables ----
  const spiegel = (await q("select value from public.app_config where key = 'kv_spiegel'"))[0], spFehler = [];
  for (const sp of Object.keys((spiegel && spiegel.value) || {})) await q("select public.kv_spiegel_angleichen($1, true)", [sp]).catch((e) => spFehler.push(`${sp}: ${String(e.message).slice(0, 80)}`));
  bericht.push(`Spiegel: ${Object.keys((spiegel && spiegel.value) || {}).length}${spFehler.length ? " — Fehler: " + spFehler.join(" | ") : ""}`);

  // ---- ce qui a été posé ----
  const tagW = wochenTag(MONTAG), jeTag = {};
  for (const z of jetztW.zeilen) if (!z.storno) jeTag[z.iso] = (jeTag[z.iso] || 0) + 1;
  Object.assign(ERWARTET, { wocheTag: tagW, vorwocheTag: wochenTag(plus(MONTAG, -7)), naechsteTag: wochenTag(plus(MONTAG, 7)), schichtenJeTag: jeTag, wochen: { vorwoche: jeWoche[wochenTag(plus(MONTAG, -7))], jetzt: jeWoche[tagW], naechste: jeWoche[wochenTag(plus(MONTAG, 7))] },
    offenerBedarf: 1, ohneBesetzung, mitarbeiter: P.length, baustellen: BAUSTELLEN.map((b) => b.name), krank: krank.map((k) => ({ name: n(k.i), von: k.von, bis: k.bis })), krankHeute: n(krankHeute), urlaub: URLAUB.map(n),
    fahrzeuge: { gesamt: 8, werkstatt: 1, tuevAbgelaufen: 1, tuevIn7Tagen: 1, zugeordnet: FZ.filter((x) => x[4] != null).length }, betten: { haeuser: 3, plaetze: 9, belegt: 7, fehlt: 1, fehltFuer: n(10) }, ln: lnZahl,
    material: { artikel: 5, unterMindest: 2, bestellt: 1 }, kraftstoff: { anfragenOffen: 2, belegeFehlen: 2 }, fahrten: fg.length, nachweise: { abgelaufen: 2, bald: 1 }, projekte: 3, funktionen: F.length, funktionenOhneTraeger: F.filter((x) => !x[2]).map((x) => x[0]), abwesenderTraeger: "fuhrpark", modelle: mOk, ablaeufe,
    soll: { gesamt: 0.95, "glied:3": 0.98, "glied:4": 0.97, "glied:5": 0.9 } });
  await q("insert into public.app_config (key, value) values ('abnahme_erwartet', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(ERWARTET)]).catch((e) => bericht.push("erwartet: " + e.message.slice(0, 100)));
  const s = ERWARTET.wochen.jetzt;
  bericht.push(`Woche ${tagW}: ${s.schichten} Schichten, ${s.geplant} Std. geplant, ${s.bestaetigt} bestätigt, ${s.durchgefuehrt} durchgeführt ; ${mOk} Modelle, ${ablaeufe.length} Abläufe, ${zu} Zuordnungen${fehler.length ? " — " + [...new Set(fehler)].slice(0, 4).join(" | ") : ""}`);
  return bericht;
}
