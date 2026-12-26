# Die Proben 07, 08 und 13 rechnen ihre Uhrzeiten vom Stand der Daten aus (DATUM, UM der Seite), statt „14:03“ fest zu schreiben. Dann gilt dieselbe Probe für jede Kopie.
import re
D='/tmp/claude-0/s/982755148180/scratchpad/final/abnahme/'
def ers(p, paare):
    t=open(D+p).read()
    for a,n,*z in paare:
        k=t.count(a); soll=z[0] if z else 1
        assert k==soll,(p,k,soll,a[:110]); t=t.replace(a,n)
    open(D+p,'w').write(t)
t=open(D+'lib.mjs').read()
if 'probeUhr' not in t:
    t=t.rstrip('\n')+'''
/** Die Uhr der Proben: Sie geht vom Stand der Daten aus (DATUM und UM der Seite). Keine Uhrzeit steht fest im Skript, also gilt dieselbe Probe für jede Kopie.
    zeit(Minuten seit Mitternacht am Tag der Kopie) → „14:30“, an einem anderen Tag „23.12.2026, 00:15“ (so schreibt es auch die Seite). rx() macht aus einem Text einen Ausdruck. */
export async function probeUhr(T) {
  const [datum, um] = await T.js(() => [DATUM, UM]), pad = n => String(n).padStart(2, '0'), min = u => +u.slice(0, 2) * 60 + +u.slice(3, 5), t0 = min(um);
  const tag = n => { const d = new Date(Date.UTC(+datum.slice(6), +datum.slice(3, 5) - 1, +datum.slice(0, 2) + n)); return pad(d.getUTCDate()) + '.' + pad(d.getUTCMonth() + 1) + '.' + d.getUTCFullYear(); };
  const zeit = m => { const t = Math.floor(m / 1440), r = m - t * 1440; return (t ? tag(t) + ', ' : '') + pad(Math.floor(r / 60)) + ':' + pad(r % 60); };
  const abs = z => { const m = /(\\d\\d:\\d\\d)$/.exec(z)[1]; return min(m) + (z.includes(',') ? 1440 : 0); }, rx = (s, f = '') => new RegExp(s.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&'), f);
  /* der Autopilot: erster Durchgang wie in der Kopie, danach alle 15 Minuten ; ab 60 Minuten gelten die Daten als veraltet */
  const plan = naechster => { const p1 = abs(naechster), um2 = n => p1 + 15 * (n - 1), alt = n => um2(n) - t0; let nv = 1; while (alt(nv) < 60) nv++; return { um: um2, alt, nv, frische: a => (a <= 5 ? 'frisch' : a < 60 ? 'alternd' : 'veraltet') }; };
  return { datum, um, t0, tag, zeit, min, abs, rx, plan };
}
'''
    open(D+'lib.mjs','w').write(t)
# ---- 07
ers('test-07.mjs', [
 ("import { probe, HIER } from './lib.mjs';","import { probe, HIER, probeUhr } from './lib.mjs';"),
 ("  const j = await lage();\n","  const j = await lage(), U = await probeUhr(T), KOP = `Kopie vom ${U.datum}, ${U.um} Uhr`, BEST = `Bestätigter Stand ${U.um} Uhr`;\n"),
 ("/Kopie vom 22\\.12\\.2026, 14:03 Uhr/.test(j.band)","j.band.includes(KOP)"),
 ("'Jetzt: Über den Zahlen steht „Bestätigter Stand · 14:03 Uhr“', j.zstK === 'best' && /Bestätigter Stand 14:03 Uhr/.test(j.zst)","`Jetzt: Über den Zahlen steht „Bestätigter Stand · ${U.um} Uhr“`, j.zstK === 'best' && j.zst.includes(BEST)"),
 ("'Die Tafel sagt: nicht verbunden, Kopie vom 22.12.2026, 14:03 Uhr'","`Die Tafel sagt: nicht verbunden, ${KOP}`"),
 ("/Kopie vom 22\\.12\\.2026, 14:03 Uhr/.test(wt.tafel)","wt.tafel.includes(KOP)"),
 ("'Beenden: wieder „Bestätigter Stand · 14:03 Uhr“'","`Beenden: wieder „Bestätigter Stand · ${U.um} Uhr“`"),
 ("/Bestätigter Stand 14:03 Uhr/.test(e0.zst)","e0.zst.includes(BEST)"),
 ("'Vorschau: Die Ansicht heißt „Vorhersage“, die Zahlen oben links bleiben „Bestätigter Stand · 14:03 Uhr“'","`Vorschau: Die Ansicht heißt „Vorhersage“, die Zahlen oben links bleiben „Bestätigter Stand · ${U.um} Uhr“`"),
 ("/Bestätigter Stand 14:03 Uhr/.test(v0.zst)","v0.zst.includes(BEST)"),
 ("vk.stand === 'Stand 14:03'","vk.stand === 'Stand ' + U.um"),
 ("z.ab === '14:03') || z.ab > '14:03'","z.ab === U.um) || z.ab > U.um"),
 ("/Ein Ersatz beginnt frühestens zum Stand der Kopie: 14:03 Uhr\\./.test(rg)","rg.includes(`Ein Ersatz beginnt frühestens zum Stand der Kopie: ${U.um} Uhr.`)"),
])
# ---- 08
ers('test-08.mjs', [
 ("import { probe } from './lib.mjs';","import { probe, probeUhr } from './lib.mjs';"),
 ("  let s = await st();\n  T.pruefe('D1 Am Anfang","  let s = await st();\n  const U = await probeUhr(T), PL = U.plan(s.naechster), NV = PL.nv, UM_ = n => U.zeit(PL.um(n)), ALT = PL.alt, AUFTR = await T.js(() => ({ n: ZUSATZ.ged.auto.auftraege.n, e: (ZUSATZ.ged.auto.auftraege.einspruch || []).map((q) => q[4]) }));\n  T.pruefe('D1 Am Anfang"),
 ("s.letzter === null && s.naechster === '14:30'","s.letzter === null && ALT(1) > 0 && ALT(1) <= 60"),
 ("/In dieser Probe: noch kein Durchgang, der nächste um 14:30 Uhr\\./.test(t0.replace(/\\n/g, ' '))","t0.replace(/\\n/g, ' ').includes(`In dieser Probe: noch kein Durchgang, der nächste um ${UM_(1)} Uhr.`)"),
 ("'D4 Erster Durchgang (Probe-Uhr 14:30): Er führt aus, was er sofort darf', s.uhr === '14:30' && s.letzter === '14:30' && s.naechster === '14:45' && s.alter === 27 && s.frische === 'alternd'","`D4 Erster Durchgang (Probe-Uhr ${UM_(1)}): Er führt aus, was er sofort darf`, s.uhr === UM_(1) && s.letzter === UM_(1) && s.naechster === UM_(2) && s.alter === ALT(1) && s.frische === PL.frische(ALT(1))"),
 ("s.aktionen[k].bis === '23.12.2026, 14:30'), frist.length + ' verzögert bis 23.12.2026, 14:30 Uhr'","s.aktionen[k].bis === U.zeit(PL.um(1) + 1440)), frist.length + ` verzögert bis ${U.zeit(PL.um(1) + 1440)} Uhr`"),
 ("/Einspruch möglich bis 23\\.12\\.2026, 14:30 Uhr \\(24 Std\\.\\)/.test(t0)","t0.includes(`Einspruch möglich bis ${U.zeit(PL.um(1) + 1440)} Uhr (24 Std.)`)"),
 ("'D7 Der echte Auftrag in der Einspruchsfrist steht mit seinem echten Datum da', /Einspruch möglich bis 23\\.12\\.2026, 00:47 Uhr/.test(t0) && /Echte Aufträge von heute \\(328\\)/.test(t0)","'D7 Die echten Aufträge von heute: ihre Zahl, und ein Auftrag in der Einspruchsfrist mit seinem echten Datum', t0.includes(`Echte Aufträge von heute (${AUFTR.n})`) && (!AUFTR.e.length || (/^\\d\\d\\.\\d\\d\\.\\d{4}, \\d\\d:\\d\\d$/.test(AUFTR.e[0]) && t0.includes(`Einspruch möglich bis ${AUFTR.e[0]} Uhr`))), `${AUFTR.n} Aufträge, ${AUFTR.e.length} in der Einspruchsfrist`"),
 ("await T.tu('apT:0'); await T.tu('apLauf'); await T.tu('apLauf'); s = await st();\n  T.pruefe('D8 Nach drei Durchgängen (15:00): Daten 57 Min. alt, er führt noch aus', s.uhr === '15:00' && s.alter === 57 && s.frische === 'alternd' && s.z === 1);","await T.tu('apT:0'); for (let i = 2; i < NV; i++) await T.tu('apLauf'); s = await st();\n  T.pruefe(`D8 Nach ${NV - 1} Durchgängen (${UM_(NV - 1)}): Daten ${ALT(NV - 1)} Min. alt, er führt noch aus`, NV > 1 && s.uhr === UM_(NV - 1) && s.alter === ALT(NV - 1) && s.frische === PL.frische(ALT(NV - 1)) && s.z === 1);"),
 ("'D10 Vierter Durchgang (15:15): Daten 72 Min. alt, er unterbricht sich selbst', s.uhr === '15:15' && s.alter === 72 &&","`D10 ${NV}. Durchgang (${UM_(NV)}): Daten ${ALT(NV)} Min. alt, er unterbricht sich selbst`, s.uhr === UM_(NV) && s.alter === ALT(NV) && ALT(NV) >= 60 &&"),
 ("/Die Daten sind 72 Min\\. alt\\. Erlaubt sind weniger als 60 Min\\./.test(t0) && /Unterbrochen vom Autopiloten selbst um 15:15 Uhr/.test(t0)","t0.includes(`Die Daten sind ${ALT(NV)} Min. alt. Erlaubt sind weniger als 60 Min.`) && t0.includes(`Unterbrochen vom Autopiloten selbst um ${UM_(NV)} Uhr`)"),
 ("'D13 Auch im nächsten Durchgang (15:30): nichts ausgeführt, solange er unterbrochen ist'","`D13 Auch im nächsten Durchgang (${UM_(NV + 1)}): nichts ausgeführt, solange er unterbrochen ist`"),
 ("/Noch nicht: Die Kopie 1 von 14:03 Uhr ist 87 Min\\. alt\\. Erlaubt sind weniger als 60 Min\\. Erst muss eine neuere Kopie ankommen\\./.test(t0)","t0.includes(`Noch nicht: Die Kopie 1 von ${U.um} Uhr ist ${ALT(NV + 1)} Min. alt. Erlaubt sind weniger als 60 Min. Erst muss eine neuere Kopie ankommen.`)"),
 ("/Übernommen von Geschäftsführung um 15:30 Uhr/.test(t0)","t0.includes(`Übernommen von Geschäftsführung um ${UM_(NV + 1)} Uhr`)"),
 ("'D16 Neu gelesen: Es ist dieselbe Kopie, ihr Alter bleibt (87 Min.), er bleibt unterbrochen', s.alter === 87 &&","`D16 Neu gelesen: Es ist dieselbe Kopie, ihr Alter bleibt (${ALT(NV + 1)} Min.), er bleibt unterbrochen`, s.alter === ALT(NV + 1) &&"),
 ("s.kopie === '14:03' && !s.kopieProbe && s.zuletzt === '15:30' && s.lesN === 1 && /Es ist dieselbe Kopie von 14:03 Uhr: Das Alter bleibt \\(87 Min\\.\\)\\. Der Autopilot bleibt unterbrochen\\./.test(t0)","s.kopie === U.um && !s.kopieProbe && s.zuletzt === UM_(NV + 1) && s.lesN === 1 && t0.includes(`Es ist dieselbe Kopie von ${U.um} Uhr: Das Alter bleibt (${ALT(NV + 1)} Min.). Der Autopilot bleibt unterbrochen.`)"),
 ("s.freigaben.length === 0 && s.alter === 87)","s.freigaben.length === 0 && s.alter === ALT(NV + 1))"),
 ("s.kopieNr === 2 && s.kopie === '15:30' && s.kopieProbe","s.kopieNr === 2 && s.kopie === UM_(NV + 1) && s.kopieProbe"),
 ("f.um === '15:30' && f.kopieNr === 2 && f.kopie === '15:30'","f.um === UM_(NV + 1) && f.kopieNr === 2 && f.kopie === UM_(NV + 1)"),
 ("'D18 Nach der Freigabe (15:45) wird die Aktion mit dem Ja ausgeführt', s.uhr === '15:45'","`D18 Nach der Freigabe (${UM_(NV + 2)}) wird die Aktion mit dem Ja ausgeführt`, s.uhr === UM_(NV + 2)"),
 ("/Die Daten sind 72 Min\\. alt/.test(e.text)","e.text.includes(`Die Daten sind ${ALT(NV)} Min. alt`)"),
 ("/Unterbrochen: Die Daten sind 72 Min\\. alt/.test(t0)","t0.includes(`Unterbrochen: Die Daten sind ${ALT(NV)} Min. alt`)"),
 ("/^23\\.12\\.2026, \\d\\d:\\d\\d$/.test(bis2)","(bis2.startsWith(U.tag(1) + ', ') || bis2.startsWith(U.tag(2) + ', ')) && /, \\d\\d:\\d\\d$/.test(bis2)"),
])
# ---- 13
ers('test-13-zeit.mjs', [
 ("'D3 Am Anfang: führt aus, Kopie 1 von 14:03 Uhr, 0 Min. alt', s.z === 1 && s.alter === 0 && s.kopieNr === 1 && s.kopie === '14:03'","`D3 Am Anfang: führt aus, Kopie 1 von ${U.um} Uhr, 0 Min. alt`, s.z === 1 && s.alter === 0 && s.kopieNr === 1 && s.kopie === U.um"),
 ("  let s = await st(), t0 = flach(await tafel());\n","  let s = await st(), t0 = flach(await tafel());\n  const U = await probeUhr(T), PL = U.plan(s.naechster), NV = PL.nv, UM_ = n => U.zeit(PL.um(n)), ALT = PL.alt;\n"),
 ("for (let i = 0; i < 4; i++) await T.tu('apLauf', 250);","for (let i = 0; i < NV; i++) await T.tu('apLauf', 250);"),
 ("'D4 Nach vier Durchgängen ist die Kopie 72 Min. alt: Er unterbricht sich selbst und sagt, was fehlt', s.z === 2 && s.selbst === 'veraltet' && s.alter === 72","`D4 Nach ${NV} Durchgängen ist die Kopie ${ALT(NV)} Min. alt: Er unterbricht sich selbst und sagt, was fehlt`, s.z === 2 && s.selbst === 'veraltet' && s.alter === ALT(NV)"),
 ("'D5 Neu lesen: Es ist dieselbe Kopie, ihr Alter bleibt (72 Min.), er bleibt unterbrochen, nichts wird ausgeführt', s.z === 2 && s.alter === 72","`D5 Neu lesen: Es ist dieselbe Kopie, ihr Alter bleibt (${ALT(NV)} Min.), er bleibt unterbrochen, nichts wird ausgeführt`, s.z === 2 && s.alter === ALT(NV)"),
 ("s.kopie === '14:03' && s.lesN === 1 && s.zuletzt === '15:15'","s.kopie === U.um && s.lesN === 1 && s.zuletzt === UM_(NV)"),
 ("/Es ist dieselbe Kopie von 14:03 Uhr: Das Alter bleibt \\(72 Min\\.\\)\\. Der Autopilot bleibt unterbrochen\\./.test(t0) && AL.alter === '72 Min.' && AL.um === '14:03' && /Zuletzt neu gelesen um 15:15 Uhr: dieselbe Kopie, das Alter bleibt/.test(AL.les)","t0.includes(`Es ist dieselbe Kopie von ${U.um} Uhr: Das Alter bleibt (${ALT(NV)} Min.). Der Autopilot bleibt unterbrochen.`) && AL.alter === ALT(NV) + ' Min.' && AL.um === U.um && AL.les.includes(`Zuletzt neu gelesen um ${UM_(NV)} Uhr: dieselbe Kopie, das Alter bleibt`)"),
 ("/Noch nicht: Die Kopie 1 von 14:03 Uhr ist 72 Min\\. alt\\. Erlaubt sind weniger als 60 Min\\. Erst muss eine neuere Kopie ankommen\\./.test(t0) && (await T.js(() => PROT.l.some((e) => e.titel === 'Freigabe abgelehnt' && e.daten && e.daten.kopieNr === 1 && e.daten.alter === 72)))","t0.includes(`Noch nicht: Die Kopie 1 von ${U.um} Uhr ist ${ALT(NV)} Min. alt. Erlaubt sind weniger als 60 Min. Erst muss eine neuere Kopie ankommen.`) && (await T.js((a) => PROT.l.some((e) => e.titel === 'Freigabe abgelehnt' && e.daten && e.daten.kopieNr === 1 && e.daten.alter === a), ALT(NV)))"),
 ("'D7 Nächster Durchgang (87 Min.): weiter unterbrochen, nichts ausgeführt', s.z === 2 && s.alter === 87","`D7 Nächster Durchgang (${ALT(NV + 1)} Min.): weiter unterbrochen, nichts ausgeführt`, s.z === 2 && s.alter === ALT(NV + 1)"),
 ("s.kopieNr === 2 && s.kopie === '15:30' && s.kopieProbe === true && s.freigaben.length === 0","s.kopieNr === 2 && s.kopie === UM_(NV + 1) && s.kopieProbe === true && s.freigaben.length === 0"),
 ("F0.um === '15:45' && F0.kopieNr === 2 && F0.kopie === '15:30'","F0.um === UM_(NV + 2) && F0.kopieNr === 2 && F0.kopie === UM_(NV + 1)"),
 ("/Freigegeben von Einsatzleitung um 15:45 Uhr\\. Grundlage: Kopie 2 von 15:30 Uhr \\(Probe\\), 15 Min\\. alt/.test(PF.grund)","PF.grund.includes(`Freigegeben von Einsatzleitung um ${UM_(NV + 2)} Uhr. Grundlage: Kopie 2 von ${UM_(NV + 1)} Uhr (Probe), 15 Min. alt`)"),
 ("PF.daten.kopie === '15:30'","PF.daten.kopie === UM_(NV + 1)"),
 ("/Einsatzleitung · 15:45 Uhr/.test(t0)","t0.includes(`Einsatzleitung · ${UM_(NV + 2)} Uhr`)"),
 ("SPUR.u.alter === 72 && SPUR.u.kopie === '14:03'","SPUR.u.alter === ALT(NV) && SPUR.u.kopie === U.um"),
 ("/Kopie 2 von 15:30 Uhr \\(Probe\\), 15 Min\\. alt/.test(t0)","t0.includes(`Kopie 2 von ${UM_(NV + 1)} Uhr (Probe), 15 Min. alt`)"),
])
t=open(D+'test-13-zeit.mjs').read(); m=re.search(r"import \{ ([^}]*) \} from './lib.mjs'",t); assert m; 
if 'probeUhr' not in m.group(1): t=t.replace(m.group(0), "import { "+m.group(1)+", probeUhr } from './lib.mjs'",1); open(D+'test-13-zeit.mjs','w').write(t)
print('gut')
