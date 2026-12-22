// ============================================================
//  C2-NICHT-GELESEN (22.12.2026, compte 2) — COMPLÉMENT DU MONDE DE BANC (scripts/r33/boot-bank/welt.mjs).
//  Le monde de banc ne porte ni state:fuhrpark, ni state:material, ni state:unterkunft, ni state:verwaltung : sur l'app
//  montée, ces sources restaient « nicht gelesen » parce que le MONDE était vide, pas parce que l'app ne les lisait pas.
//  Ici : des valeurs INVENTÉES (aucun vrai nom, aucun montant : coûts à 0), dans la forme des modules, puis la porte de
//  lecture des tables comme en prod (read_from["kvs:<d>"] = "tables" pour chaque domaine que la carte de prod met sur
//  « tables », miroir rattrapé) — même code que welt.mjs (lesetuer), appelé APRÈS le complément pour que les miroirs le portent.
// ============================================================
import { wocheEntpacken } from "../../src/modules/v2/ziel/lesen/wocheEntpacken.js";
import { dwKey } from "../../src/modules/durchfuehrung/logic.js";
const iso = (d) => d.toISOString().slice(0, 10);
const plus = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };

export async function weltErgaenzen(db, { log = () => {}, planGesendet = false, spaeteKorrektur = false } = {}) {
  const sd = JSON.parse((await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0].value);
  const ma = (sd.mitarbeiter || []).map((m) => m.id).filter(Boolean);
  const v = Number((await db.query("select coalesce(max(version), 0)::int n from public.app_state")).rows[0].n) + 1;
  let n = v;
  const kv = (key, wert) => db.query(`insert into public.app_state (key, value, version) values ($1, $2, $3)
    on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, JSON.stringify(wert), n++]);

  const fahrzeuge = Array.from({ length: 6 }, (_, i) => ({ id: `fz-bank-${i + 1}`, kennzeichen: `XX-BK ${101 + i}`, typ: i < 4 ? "Transporter" : "PKW",
    marke: "Erfunden", modell: `Modell ${i + 1}`, sitze: i < 4 ? 9 : 5, status: "verfuegbar", tuevBis: plus(200 + i * 30), naechsteWartung: plus(90 + i * 10), kmStand: 10000 + i * 1000 }));
  const zuordnungen = fahrzeuge.slice(0, 4).map((f, i) => ({ id: `zo-bank-${i + 1}`, fahrzeugId: f.id, mitarbeiterId: ma[i] || null, von: plus(-30), bis: "" }));
  const fuehrerscheine = Object.fromEntries(ma.slice(0, 8).map((id, i) => [id, { nummer: `B${100000 + i}`, klasse: "B", gueltigBis: plus(800 + i), geprueftAm: plus(-40), geprueftVon: "bank" }]));
  await kv("state:fuhrpark", { fahrzeuge, zuordnungen, fuehrerscheine, einstellungen: {}, ereignisse: [], kfzKosten: [], versicherungen: [] });

  const inventar = ["Absperrbake", "Leitkegel", "Warnleuchte", "Schutzhelm", "Warnweste", "Funkgerät"].map((name, i) => ({ id: `mat-bank-${i + 1}`, name, kategorie: i < 3 ? "Sicherung" : "PSA", einheit: "Stk", bestand: 20 + i * 5, mindestbestand: 5 }));
  const bewegungen = inventar.slice(0, 4).map((a, i) => ({ id: `bw-bank-${i + 1}`, artikelId: a.id, menge: 2 + i, art: "ausgabe", datum: plus(-3 - i), dateIso: plus(-3 - i), baustelle: "", wer: "bank" }));
  await kv("state:material", { inventar, bewegungen, rueckgaben: [], verbrauch: [], nichtErhalten: [], vorschlagEntscheidungen: {}, qrEinzelKategorien: {}, audit: [], geloeschteStammdaten: [] });

  const unterkuenfte = ["Haus Ahorn", "Pension Birke", "Haus Linde"].map((name, i) => ({ id: `uk-bank-${i + 1}`, name, adresse: `Musterstraße ${i + 1}, Musterstadt`, baustelle: "", entfernungKm: 5 + i,
    plaetze: 4 + i, kostenMonat: 0, vertragsBeginn: plus(-60), vertragsEnde: plus(300), kontakt: "", eigentuemer: "", notiz: "", dateien: [], typ: "Pension", telefon: "", email: "",
    verfuegbarVon: plus(-60), verfuegbarBis: plus(300), status: "Aktiv", betten: [], belegungen: [], zahlungen: [], ts: new Date().toISOString() }));
  await kv("state:unterkunft", { unterkuenfte });

  const dokumentTypen = [{ id: "typ-fuehrerschein", name: "Führerschein", pflicht: false }, { id: "typ-unterweisung", name: "Unterweisung", pflicht: true }];
  const schulungen = ma.slice(0, 5).map((id, i) => ({ id: `sch-bank-${i + 1}`, mitarbeiterId: id, titel: "Sicherungsunterweisung", datum: plus(-100), gueltigBis: plus(265) }));
  await kv("state:verwaltung", { dokumentTypen, maDokumente: [], schulungen, kostenPositionen: [] });
  // P6 : --plan-gesendet — « Plan senden » INVENTÉ : chaque Mitarbeiter du monde a reçu les semaines autour d'aujourd'hui, dans une heure
  // (donc après toute modification du monde) ; sans l'option, le monde n'a aucun envoi.
  if (planGesendet) {
    const tags = JSON.parse((await db.query("select value from public.app_state where key = 'plan:index'")).rows[0].value);
    const am = new Date(Date.now() + 3600000).toISOString(), wa = {};
    for (const t of tags) for (const m of sd.mitarbeiter || []) if (m && m.name) wa[`${t}_${String(m.name).trim().toLowerCase()}`] = am;
    await kv("state:wa", wa); await kv("state:wa_ohne", {});
    log(`plan envoyé : ${tags.length} semaines, ${(sd.mitarbeiter || []).length} personnes`);
  }
  // P12 : --spaete-korrektur — un fait INVENTÉ corrigé tard : la première Schicht passée du monde est dite « nicht durchgeführt » le jour même,
  // puis « durchgeführt » maintenant ; state:durchfuehrung et le journal (event_log) comme l'app les écrit.
  if (spaeteKorrektur) {
    const heute = iso(new Date()), tagIso = (m, d) => { const x = new Date(m); return iso(new Date(Date.UTC(x.getFullYear(), x.getMonth(), x.getDate() + d))); };
    const da = {}; let n1 = 0;
    for (const t of JSON.parse((await db.query("select value from public.app_state where key = 'plan:index'")).rows[0].value)) {
      const w = wocheEntpacken(JSON.parse((await db.query("select value from public.app_state where key = $1", ["plan:week:" + t])).rows[0].value));
      for (const [bi, b] of (w.blocks || []).entries()) for (const [pi, r] of (b.pers || []).entries()) for (const [d, p] of (r.perDay || []).entries()) {
        const datum = tagIso(w.monday, d), name = p && (p.abgerechnet || p.gemeldet); if (!name || datum >= heute || datum < plus(-10)) continue;
        const k = dwKey(t, name), sk = `b${bi}:t${d}:p${pi}`, z = [`${datum}T17:00:00.000Z`, new Date().toISOString()], ref = { tag: t, name, schichtKey: sk, schichtDatum: datum };
        (da[k] = da[k] || { ts: z[1], schichten: {} }).schichten[sk] = { st: "durchgefuehrt", ts: z[1], akteur: "bank", grundId: "", notiz: "" };
        for (const [i, [alt, neu]] of [["offen", "nicht_durchgefuehrt"], ["nicht_durchgefuehrt", "durchgefuehrt"]].entries()) {
          const ev = { id: `ev-bank-${n1}-${i}`, details: { baustelle: null } };
          await db.query(`insert into public.event_log (am, typ, domaene, aktion, akteur_name, ref_text, vorher, nachher, payload, demo, idempotenz_key, quelle_key)
            values ($1, $2, 'durchfuehrung', $3, 'bank', $4, $5, $6, $7::jsonb, false, $8, 'verlauf')`, [z[i], `durchfuehrung.durchfuehrung_${neu}`, `durchfuehrung_${neu}`, JSON.stringify(ref), alt, neu, JSON.stringify(ev), `verlauf:${ev.id}`]);
        }
        n1 += 1;
      }
    }
    await kv("state:durchfuehrung", da); log(`corrections tardives inventées : ${n1}`);
  }
  log(`complément : ${fahrzeuge.length} véhicules, ${zuordnungen.length} attributions, ${Object.keys(fuehrerscheine).length} permis, ${inventar.length} articles, ${bewegungen.length} mouvements, ${unterkuenfte.length} logements, ${schulungen.length} formations (inventés)`);
}

/** La porte de lecture de la prod : chaque domaine `kvs:<d>` que la carte met sur « tables » (copie du bloc lesetuer de welt.mjs). */
export async function lesetuerWieProd(db, domaenen, { log = () => {} } = {}) {
  const rf = (await db.query("select value from public.app_config where key = 'read_from'")).rows[0];
  const neu = { ...((rf && rf.value) || {}) };
  const spiegel = new Set(); const fehlt = [];
  for (const dom of domaenen) {
    const q = (await db.query("select spiegel from public.kv_lese_quellen where domaene = $1", [dom])).rows[0];
    if (!q) { fehlt.push(dom); continue; }
    neu["kvs:" + dom] = "tables"; spiegel.add(q.spiegel);
  }
  await db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(neu)]);
  const ks = (await db.query("select value from public.app_config where key = 'kv_spiegel'")).rows[0];
  const an = { ...((ks && ks.value) || {}) };
  for (const sp of spiegel) an[sp] = "an";
  await db.query("insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(an)]);
  const fehler = [];
  for (const sp of spiegel) { try { await db.query("select public.kv_spiegel_angleichen($1, true)", [sp]); } catch (e) { fehler.push(sp + ": " + String(e.message).slice(0, 60)); } }
  log(`porte de lecture : ${domaenen.length - fehlt.length} domaines sur tables, ${spiegel.size} miroirs${fehlt.length ? " ; hors kv_lese_quellen : " + fehlt.join(" ") : ""}${fehler.length ? " — erreurs : " + fehler.join(" | ") : ""}`);
  return { neu, fehlt, fehler };
}
