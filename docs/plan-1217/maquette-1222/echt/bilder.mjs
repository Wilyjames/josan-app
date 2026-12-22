// node bilder.mjs <gruppe>: Aufnahmen fuer die Bildtafel
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const D = '/tmp/claude-0/s/431028195639/scratchpad/final/', g = process.argv[2], tel = g === 'tel';
const br = await chromium.launch(), p = await br.newPage({ viewport: tel ? { width: 390, height: 844 } : { width: 1440, height: 900 }, deviceScaleFactor: tel ? 1.6 : 1.35, isMobile: tel, hasTouch: tel }); const f = [];
p.on('pageerror', e => f.push(String(e).slice(0, 200))); await p.goto('file://' + D + 'JOSAN-Planspiel-echt.html'); await p.waitForFunction('window.FERTIG');
const bild = async (n, js, ms = 160) => { if (js) await p.evaluate(js); await p.waitForTimeout(ms); await p.screenshot({ path: `${D}ple/${n}.jpg`, type: 'jpeg', quality: 80 }); };
const AK = 'BS.map((b,i)=>i).filter(i=>BS[i].j)';
if (g === 'stadt') {
  await bild('ankunft', '', 2600); await bild('live', "act('live');S.live.i=941;S.live.ph=1;malen({alles:true})", 700); await bild('nah', "act('live');flug(O.bs,3.4)", 900); await bild('leute', "flug(O['prof.mitarbeiter'],5)", 900);
  await bild('legende', "act('mitte');act('legende')", 300); await bild('bahn', "act('zu');act('bahnhoefe')", 300); await bild('kreis', "act('zu');act('regelkreis')", 300); await bild('pruefen', "act('zu');act('liste')", 300); await bild('suche', "act('zu');act('suche')", 300); await p.evaluate("act('zu')");
  await bild('verlauf', "modus(1)", 1500); await bild('profile', "modus(0);act('profile')", 300); await p.evaluate("act('zu')");
}
if (g === 'motor') { for (let i = 0; i < 9; i++) await bild('motor' + (i + 1), `profil('gf');act('motor:${i}')`, 2100); await bild('wege', "profil('gf');S.sim=0;modus(2)", 2100); await bild('ja', "act('nehmen')", 300); await bild('danach', "act('ja')", 1500); await bild('einst', "oeffnen('einsatzleitung');act('einst:einsatzleitung');act('dreh:0:1')", 400); }
if (g === 'haus1' || g === 'haus2') { await p.evaluate('S.ruhig=true;S.modus=1;kopf()'); const l = await p.evaluate(() => Object.keys(HAUS).filter(h => !/^(bs\.|ma\.|mod\.|bed\.|g\d)/.test(h))); const h2 = Math.ceil(l.length / 2); for (const h of g === 'haus1' ? l.slice(0, h2) : l.slice(h2)) await bild('h-' + h, `oeffnen('${h}')`, 60); }
if (g === 'mehr') { await p.evaluate('S.ruhig=true;S.modus=1;kopf()'); for (const i of await p.evaluate(AK)) await bild('b-' + i, `oeffnen('bs.${i}')`, 60); await bild('raum', "{const i=BS.findIndex(b=>b.j&&b.sch>20);oeffnen('bs.'+i,2);act('nah')}", 100); await bild('person', "{const i=MA.findIndex(m=>m.h);oeffnen('ma.'+i);zumDing(HAUS['ma.'+i].r.flatMap(r=>r[3])[0])}", 100); for (let i = 1; i < 8; i++) await bild('g' + i, `oeffnen('g${i}')`, 60); for (const k of await p.evaluate(() => Object.keys(BRK))) await bild('br-' + k, `oeffnen('bed.${k}')`, 60); }
if (g === 'profil') { for (const k of await p.evaluate(() => PROFIL.map(x => x[0]))) await bild('p-' + k, `profil('${k}');S.ph=9`, 1500); }
if (tel) { await bild('t1', '', 2000); await bild('t2', "act('live')", 1400); await bild('t3', "act('live');oeffnen('fuhrpark')", 900); await bild('t4', "act('raus');act('legende')", 300); await bild('t5', "act('zu');modus(2)", 1500); }
const n = await p.evaluate(() => ({ haus: Object.keys(HAUS).length, ding: OBJ.length })); console.log(g, f.length ? f : 'ok', JSON.stringify(n)); await br.close();
