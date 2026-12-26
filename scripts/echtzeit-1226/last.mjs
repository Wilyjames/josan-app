// WIE VIEL LIEST EIN OFFENES BÜRO ? (Z4, 26.12.2026, Frage von COORD) — Lesungen je Minute, in Ruhe und während andere arbeiten (eine Schreibung alle 5 Sekunden, reihum in sechs Tabellen).
//  Erfundene Welt. KARTE=… DIST=… BANK_TMP=… [SCHLUESSEL=aus] [MIN=2] node scripts/echtzeit-1226/last.mjs <bericht.json>
import fs from "node:fs"; import { weltMitEchtzeit } from "./geraete.mjs";
const an = process.env.SCHLUESSEL !== "aus", MIN = Number(process.env.MIN) || 2, w = await weltMitEchtzeit({ an }), pause = (ms) => new Promise((r) => setTimeout(r, ms));
const enno = (await w.q("select id from public.profiles where mitarbeiter_id = 'enno-sandmark'"))[0].id, chefin = (await w.q("select id from public.profiles where drole = 'chefin' limit 1"))[0].id;
const S = [
  (n) => w.q("insert into public.ma_checkin_status (profile_id, zuweisung_ref, mitarbeiter_id, baustelle, start_am, unterwegs_am, updated_at) values ($1, $2, 'enno-sandmark', 'Musterstadt Gbf', now(), now(), now())", [enno, `21.12-27.12.26:0:5:last-${n}`]),
  (n) => w.q("insert into public.psa_ausgaben (mitarbeiter_id, artikel_name, menge, ausgegeben_am) values ('enno-sandmark', $1, 1, now())", ["Helm " + n]),
  (n) => w.q("insert into public.bautagebuch_eintraege (id, baustelle, baustelle_schluessel, tag, week_tag, block, tag_index, leistung, verfasser_profil, verfasser_rolle) values (gen_random_uuid(), $2, lower($2), current_date, '21.12-27.12.26', 0, 5, 'Probe', $1, 'buero')", [chefin, "Bau " + n]),
  (n) => w.q("insert into public.kraftstoff_lexoffice_belege (beleg_id, voucher_nummer, beleg_datum) values ($1, 'TB-' || substr(md5($1), 1, 12), current_date)", ["last-" + n]),
  () => w.q("update public.tagesbericht_ablaeufe set name = name || '.' where id = (select id from public.tagesbericht_ablaeufe order by id limit 1)"),
  (n) => w.q("insert into public.arbeitsunfaelle (id, profil, ma_id, ma_name, unfall_am, baustelle, hergang, koerperteil, erste_hilfe, arbeitsunfaehig) values (gen_random_uuid(), $1, 'enno-sandmark', 'Enno Sandmark', now(), $2, 'Probe', 'Hand', true, false)", [enno, "Bau " + n]),
];
const kurz = (u) => String(u).split("?")[0].split("/").pop(), aus = {}; let nr = 0;
for (const weg of ["/lage", "/plan", "/zwilling_regler"]) {
  const s = await w.auf({ drole: "chefin", breite: 1440 }); await s.geh(weg); await s.ruhig(20000, 2000); await pause(60000);
  const messen = async (tun) => { const a = s.rufe.length, sig = w.gesendet.length, ende = Date.now() + MIN * 60000; let f = 0; while (Date.now() < ende) { if (tun) await S[nr++ % S.length](nr).catch((e) => { f++; console.error(e.message); }); await pause(5000); }
    const r = s.rufe.slice(a), m = {}; for (const x of r) m[kurz(x[1])] = (m[kurz(x[1])] || 0) + 1; return { jeMinute: Math.round(r.length / MIN), signale: w.gesendet.length - sig, fehler: f, meist: Object.entries(m).sort((x, y) => y[1] - x[1]).slice(0, 8) }; };
  aus[weg] = { ruhe: await messen(false), arbeit: await messen(true) }; console.log(an ? "AN " : "AUS", weg, "Ruhe", aus[weg].ruhe.jeMinute, "/min · Arbeit", aus[weg].arbeit.jeMinute, "/min", JSON.stringify(aus[weg])); await s.ab(); if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(aus, null, 1));
}
await w.zu(); process.exit(0);
