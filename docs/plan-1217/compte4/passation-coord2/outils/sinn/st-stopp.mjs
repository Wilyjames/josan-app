// STAGING: der echte Stopp eines Bereichs über die Funktionen des Servers, als Testkonto der Geschäftsführung, dann als Einsatzleitung (muss abgelehnt werden), dann wieder starten.
import { sql } from './st-oeffnen.mjs';

const konto = async (drole) => (await sql("select u.id from profiles p join auth.users u on u.id = p.id where p.drole = '" + drole + "' and u.email like '%.invalid' order by u.email limit 1"))[0].id;
async function als(id, frage) {
  const wer = JSON.stringify({ sub: id, role: 'authenticated' });
  try {
    const r = await sql("begin; select set_config('request.jwt.claims', '" + wer + "', true); set local role authenticated; " + frage + '; commit;');
    return (Array.isArray(r) ? r : []).map((x) => x.r).find((x) => x !== undefined);
  } catch (e) { return 'ABGELEHNT ' + String(e.message).replace(/\s+/g, ' ').slice(0, 220); }
}
const kurz = (x) => (typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 900);
const lage = async (t) => console.log(t, JSON.stringify(await sql('select count(*) zeilen from public.zwilling_bereich_stopp')), JSON.stringify(await sql("select id, art, ziel, vorher, nachher, grund, von_profil from public.zwilling_regler_verlauf order by id desc limit 2")).slice(0, 700));

const gf = await konto('chefin');
const el = await konto('einsatzleiter');
console.log('an?', JSON.stringify(await sql('select public.zwilling_bereich_stopp_an() an')));
console.log('lesen GF', kurz(await als(gf, 'select public.zwilling_bereich_stopp_lesen() r')));
await lage('vorher');
console.log('stopp notation GF', kurz(await als(gf, "select public.zwilling_bereich_stopp_setzen('notation', 'PROBE-GESTE-1223 Stopp zur Probe') r")));
await lage('nach Stopp');
console.log('lesen GF', kurz(await als(gf, 'select public.zwilling_bereich_stopp_lesen() r')));
console.log('stopp notation EL', kurz(await als(el, "select public.zwilling_bereich_stopp_setzen('notation', 'PROBE') r")));
console.log('stopp lohn GF', kurz(await als(gf, "select public.zwilling_bereich_stopp_setzen('lohn', 'PROBE') r")));
console.log('starten GF', kurz(await als(gf, "select public.zwilling_bereich_stopp_aufheben('notation', 'PROBE-GESTE-1223 wieder starten') r")));
await lage('nach Start');
console.log('lesen GF', kurz(await als(gf, 'select public.zwilling_bereich_stopp_lesen() r')));
