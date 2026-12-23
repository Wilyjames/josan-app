// C2-PS-INNEN-W2 · 23.12.2026 — CONTRÔLE MAISON PAR MAISON, 2 : le nombre de la maison = le nombre de l'écran, au même instant.
//   KARTE=<clés>.tsv BANK_TMP=… node scripts/planspiel-innen-w2-1223/haus-schirm.mjs      (base inventée)
// Côté écran : les lectures et les règles que les écrans eux-mêmes appellent (dépôts et logic.js), jamais une règle réécrite ici.
import { bankNode } from "./bank-node.mjs";
process.on("unhandledRejection", (e) => console.log("nicht gefangen:", String((e && e.message) || e).slice(0, 160)));
const lies = async (db, k) => { const r = (await db.query("select value from app_state where key=$1", [k])).rows[0]; return r ? (typeof r.value === "string" ? JSON.parse(r.value) : r.value) : {}; };
const setz = (db, k, v) => db.query("update app_state set value=$2::jsonb where key=$1", [k, JSON.stringify(v)]);
const tag = (n) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(new Date(Date.now() + n * 86400000));
const saat = async (db) => {
  const f = await lies(db, "state:fuhrpark"), a = f.fahrzeuge || [];   // les cas que la semaine inventée n'a pas
  a.push({ id: "w2-still", kennzeichen: "TT-W2 1", name: "Prüfwagen", typ: "auto", status: "stillgelegt", tuevBis: tag(90) }, { id: "w2-heute", kennzeichen: "TT-W2 2", name: "Prüfwagen", typ: "auto", status: "verfuegbar", tuevBis: tag(0) }, { id: "w2-ohne", kennzeichen: "TT-W2 3", name: "Prüfbus", typ: "bus", status: "verfuegbar" }, { id: "w2-voll", kennzeichen: "TT-W2 4", name: "Prüfwagen", typ: "auto", status: "verfuegbar", tuevBis: tag(300) });
  f.fahrzeuge = a; await setz(db, "state:fuhrpark", f);
};
const B = await bankNode({ saat }), m = (p) => B.lade("/src/modules/" + p);
const [{ kontextNeu }, { laufen }, { teil: quellen }, { teil: sakra }] = await Promise.all(["kontext", "lauf", "teile/quellen", "teile/sakra"].map((x) => m(`planspielFassung/direkt/${x}.js`)));
const K = kontextNeu({ sb: B.sb }); const { bericht } = await laufen(K, [quellen, sakra]); for (const z of bericht) if (z.zustand !== "fertig") console.log(z);
const haus = async (d) => (await K.I.innenLesen({ domaene: d, ziel: null }, { profil: "chefin", heute: K.heute, q: K.Q, quellen: K.IQ })).modell.modell1222;
const zeilen = [], n = (H, f) => H.objekte.filter(f).length, soll = (h, was, a, b) => zeilen.push([a === b ? "gleich" : "ANDERS", h, was, `Haus ${a}`, `Schirm ${b}`]);
const jetzt = new Date(), in7 = (t) => !!t && t >= K.montag && t <= tag(0).slice(0, 0) + new Date(Date.parse(K.montag + "T12:00:00Z") + 6 * 86400000).toISOString().slice(0, 10);

{ // Fuhrpark
  const H = await haus("fuhrpark"), L = await m("fuhrpark/logic.js"), u = await (await m("fuhrpark/repository.js")).fuhrparkRepository.uebersicht(), F = u.fahrzeuge, fz = (o) => /^fahrzeug:/.test(o.id), h = new Map(H.objekte.filter(fz).map((o) => [o.id.slice(9), o]));
  soll("fuhrpark", "Fahrzeuge", h.size, F.length); soll("fuhrpark", "stillgelegt", n(H, (o) => fz(o) && o.stufe === "stillgelegt"), F.filter((f) => f.status === "stillgelegt").length);
  const bed = (o, id) => (o.bedingungen.find((b) => b.id === id) || {}).zustand;
  soll("fuhrpark", "TÜV abgelaufen", [...h.values()].filter((o) => bed(o, "tuev") === "blockiert").length, F.filter((f) => f.tuevBis && (L.tuevInfo(f.tuevBis, jetzt) || {}).stufe === "abgelaufen").length);
  soll("fuhrpark", "TÜV bald", [...h.values()].filter((o) => bed(o, "tuev") === "offen").length, F.filter((f) => f.tuevBis && ["bald", "dringend"].includes((L.tuevInfo(f.tuevBis, jetzt) || {}).stufe)).length);
  soll("fuhrpark", "in der Werkstatt", [...h.values()].filter((o) => o.bedingungen.some((b) => b.name === "In der Werkstatt")).length, F.filter((f) => f.status === "werkstatt").length);
  soll("fuhrpark", "offene Pannen", n(H, (o) => /^panne:/.test(o.id) && o.zustand !== "ok"), (u.ereignisse || []).filter((e) => e.typ === "panne" && e.panneStatus !== "erledigt").length);
  soll("fuhrpark", "offene Anfragen", n(H, (o) => /^anfrage:/.test(o.id) && o.zustand !== "ok"), (u.fahrzeugAnfragen || []).filter((a) => a.status === "offen").length);
  const P = await m("fuhrpark/planBedarf.js"), frei = F.filter((f) => !["werkstatt", "stillgelegt"].includes(f.status) && !L.fahrzeugNutzungssperre(f, jetzt) && P.fahrzeugFrei({ fahrzeug: f, zuordnungen: u.zuordnungen, von: K.heute, bis: K.heute }));
  soll("fuhrpark", "heute frei und fahrbereit", [...h.values()].filter((o) => o.bedingungen.some((b) => b.name === "Kein Fahrer") && bed(o, "tuev") !== "blockiert" && bed(o, "bereit") === "ok").length, frei.length);
}
{ // Fahrgemeinschaft
  const H = await haus("fahrgemeinschaft"), R = await m("fahrgemeinschaft/repository.js"), woche = (l) => l.filter((x) => in7(String(x.datum || "").slice(0, 10)));
  const fg = woche(await R.fahrgemeinschaftenRepository.liste()), vs = woche(await R.fgVorschlagRepository.liste()), pr = await R.fgProblemRepository.liste(), ft = woche(await R.fahrgemeinschaftRepository.liste());
  soll("fahrgemeinschaft", "Fahrgemeinschaften der Woche", n(H, (o) => /^fahrgemeinschaft:/.test(o.id)), fg.length); soll("fahrgemeinschaft", "Vorschläge der Woche", n(H, (o) => /^vorschlag:/.test(o.id)), vs.length);
  soll("fahrgemeinschaft", "offene Probleme", n(H, (o) => /^problem:/.test(o.id) && o.zustand === "offen"), pr.filter((p) => p.status === "offen").length); const wer = (f) => { const p = f.fahrer || { maId: f.fahrerId, name: f.fahrerName }; return p.maId || p.name; }, k = (f) => `${f.datum}|${f.baustelle}|${wer(f)}`, da = new Set(fg.map(k));
  soll("fahrgemeinschaft", "von Hand eingetragene Fahrten, die keine Fahrgemeinschaft sind", n(H, (o) => /^fahrt:/.test(o.id)), ft.filter((f) => !da.has(k(f))).length);
  const { allEinsaetze } = await B.lade("/src/lib/woche.js"), { dayDate, isoDay } = await B.lade("/src/lib/dates.js"), auto = allEinsaetze({ weeks: K.Q.leitstand.weeks }).filter((e) => e.auto).map((e) => isoDay(dayDate(e.monday, e.tag))).filter((t) => t >= K.heute && in7(t)).length;
  const dabei = new Set(H.objekte.filter((o) => /^selbstfahrt:/.test(o.id)).flatMap((o) => o.bedingungen.map((b) => o.id + b.id))).size;
  zeilen.push(["Zahl", "fahrgemeinschaft", "„mit Auto“ ab heute", `Haus ${dabei} fahren selbst`, `Schirm ${auto} Kreuze (auch die mit eingetragener Fahrt)`]); soll("fahrgemeinschaft", "Führerscheine und Auto gelesen", (H.nichtGelesen || []).filter((x) => /Führer|Auto|Zuordnung/.test(JSON.stringify(x))).length, 0);
}
{ // Kraftstoff
  const H = await haus("kraftstoff"), L = await m("kraftstoff/logic.js"), a = (await (await m("kraftstoff/repository.js")).kraftstoffRepository.leitstand()).anfragen, an = (s) => (o) => /^anfrage:/.test(o.id) && o.stufe === s;
  soll("kraftstoff", "offene Anfragen", n(H, an("angefragt")), a.filter((x) => x.status === "eingereicht").length); soll("kraftstoff", "Belege zu prüfen", n(H, an("pruefung")), a.filter((x) => x.beleg && x.beleg.status === "eingereicht").length); soll("kraftstoff", "Beleg fehlt", n(H, an("beleg")), a.filter((x) => L.belegFehlt(x, jetzt)).length);
}
{ // Unterkunft
  const H = K.SAKRA.unterkunft, L = await m("unterkunft/logic.js"), R = await m("unterkunft/repository.js"), u = await R.unterkunftRepository.liste(), z = await R.unterkunftZuordnungRepository.liste();
  const kap = L.kapazitaetGesamt(u, z, K.heute), nacht = H.objekte.filter((o) => /^bett:/.test(o.id)).flatMap((o) => o.naechte.filter((x) => x.tag === K.heute && /belegt|doppelt/.test(x.zustand))).length + n(H, (o) => /^belegung:/.test(o.id) && o.naechte.some((x) => x.tag === K.heute && x.zustand === "belegt"));
  soll("unterkunft", "Häuser", n(H, (o) => /^haus:/.test(o.id)), u.length); soll("unterkunft", "heute belegt", nacht, kap.tatsaechlich); console.log("  ", H.antwort, "|", H.hinweise.join(" "));
}
{ // Sakra
  const H = K.SAKRA.sakra, w = K.Q.leitstand.weeks.find((x) => { const d = new Date(x.monday); return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(d) === K.montag; }), { sakraOf } = await B.lade("/src/lib/woche.js"), { niemandVorOrt } = await B.lade("/src/lib/woche.js"); let ohne = 0;
  (w.blocks || []).forEach((b, bi) => { for (let d = 0; d < 7; d++) { if (!(b.titles[d] || "").trim() || niemandVorOrt((b.days[d] || {}).status || "")) continue; const t = new Date(Date.parse(K.montag + "T12:00:00Z") + d * 86400000).toISOString().slice(0, 10); if (t < K.heute) continue; if (!sakraOf(w, bi, d)) ohne++; } });
  soll("sakra", "kommende Schichten ohne Sakra", n(H, (o) => o.stufe === "ohne_sakra"), ohne);
}
for (const z of zeilen) console.log(z.join(" · ")); console.log("HTTP", B.http4); await B.zu(); process.exit(zeilen.some((z) => z[0] === "ANDERS") ? 1 : 0);
