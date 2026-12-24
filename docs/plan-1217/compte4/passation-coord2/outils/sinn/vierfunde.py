import sys,re
W=sys.argv[1]; fehler=[]
def tausche(f,paare):
    p=W+'/'+f; t=open(p,encoding='utf-8').read(); o=t
    for alt,neu,n in paare:
        c=t.count(alt)
        if c!=n:
            if neu in t and c==0: print(f,'schon da:',alt[:50]); continue
            fehler.append((f,alt[:70],c,n)); continue
        t=t.replace(alt,neu)
    if t!=o: open(p,'w',encoding='utf-8').write(t); print('ok',f)
# 1 leeres Kästchen: .leer gehört dem Schild „leerer Raum“ (Rahmen, Mitte)
tausche('ueberblick.js',[("<i class=\"uebpl${st ? '' : ' leer'}\"></i>","<i class=\"uebpl${st ? '' : ' kurz'}\"></i>",1),
# 2 leerer Rahmen: uebS und uebW gehören der Übung (uebung.js) ; wer nicht simulieren darf, dem waren die Sprungknöpfe versteckt, und die Übung ging nicht auf
 ('data-do="uebS:','data-do="uebHin:',5),('data-do="uebW"','data-do="uebWahl"',1),(' uebS: (n, v) => UEBER.hin(v), uebW: () => UEBER.werAuf(),',' uebHin: (n, v) => UEBER.hin(v), uebWahl: () => UEBER.werAuf(),',1)])
tausche('stil-zz6-ueberblick.css',[('.uebpl.leer{width:28px}','.uebpl.kurz{width:28px}',1)])
# 3 und 4: was der Server diesem Profil nicht gibt, heißt „für dich nicht freigegeben“
tausche('motoren-vorn.js',[
 ("fehlt: C.soft }, WORT = { ruft: 'ruft dich', rechnet: 'rechnet', ruhig: 'ruhig' };","fehlt: C.soft, zu: C.soft }, WORT = { ruft: 'ruft dich', rechnet: 'rechnet', ruhig: 'ruhig', fehlt: 'fehlt', zu: 'geschlossen' };",1),
 ("  const ohneWoche = r =>","  /* Was der Server diesem Profil nicht gibt, fehlt nicht: Es ist geschlossen und trägt das Schloss. Der Grund kommt mit den Daten (REST.ng, ZUSATZ.ged.ng). */\n  const zuT = t => ({ s: 'zu', z: '', t, e: '' }), grundNg = k => ([...(REST.ng || []), ...((ZUSATZ.ged || {}).ng || [])].find(q => q[0] === k) || [])[1] || '', ngT = (k, was) => (/^nur für|nicht sichtbar|nicht freigegeben/.test(grundNg(k)) ? zuT(`${was} sind für dich nicht freigegeben.`) : fehlt(`${was} nicht gelesen`));\n  const ohneWoche = r =>",1),
 ("if (ngl('folgen')) return fehlt('Vorgänge nicht gelesen');","if (ngl('folgen')) return ngT('motor folgen', 'Vorgänge');",1),
 ("if (ngl('kommt')) return fehlt('Fristen nicht gelesen');","if (ngl('kommt')) return ngT('motor kommt', 'Fristen');",1),
 ("if (!o) return da('ruhig', KOSTEN.darf() ? '0' : '', w.lage.d.off ? 'Mehrkosten, kein Plan gefunden' : 'Mehrkosten, kein Plan nötig', KOSTEN.darf() ? '€' : '');","if (!o) return KOSTEN.darf() ? da('ruhig', '0', w.lage.d.off ? 'Keine Mehrkosten, kein Plan gefunden' : 'Keine Mehrkosten, kein Plan nötig', '€') : zuT('Kosten sind für dich nicht freigegeben.');",1),
 ("return fehlt('Aufträge nicht gelesen');","return ngT('zwilling', 'Aufträge');",1),
 ("w = q.s === 'fehlt' ? 'fehlt' : WORT[q.s];","w = WORT[q.s];",1),
 (": `<em>${w}${q.s === 'rechnet' ? ' …' : ''}</em>`}",": q.s === 'zu' ? `<em class=\"mvl\">${ico('lock')}</em>` : `<em>${w}${q.s === 'rechnet' ? ' …' : ''}</em>`}",1),
 ("MSATZ[id] = () => { const q = stand[i]; if (!q ||","MSATZ[id] = () => { const q = stand[i]; if (q && q.s === 'zu') return q.t; if (!q ||",1)])
p=W+'/stil-zz5-motoren.css'; t=open(p,encoding='utf-8').read(); z='#motoren .mvz em{font-style:normal;color:var(--txt3)}'
if '.mvl' not in t:
    if t.count(z)!=1: fehler.append(('stil-zz5',t.count(z)))
    else: open(p,'w',encoding='utf-8').write(t.replace(z,z+'#motoren .mvl{display:inline-flex;align-self:center}#motoren .mvl .ico{width:18px;height:18px}')); print('ok stil-zz5')
tausche('autopilot.js',[("NG = t => teil(`<h3>${t}</h3><p>Nicht gelesen.</p>`, 'eng');","ZUA = /^nur für|nicht sichtbar|nicht freigegeben/.test(((((typeof ZUSATZ !== 'undefined' && ZUSATZ && ZUSATZ.ged) || {}).ng || []).find(q => q[0] === 'zwilling') || [])[1] || ''), NG = t => teil(`<h3>${t}</h3><p>${ZUA ? 'Für dich nicht freigegeben.' : 'Nicht gelesen.'}</p>`, 'eng');",1)])
# 5 „ändert nichts“ neben offenen Stunden
tausche('spielen.js',[("    if (!z.sch) return `${rein(dinge(q, a))}: Keine Schicht dieser Woche ändert sich dadurch.`;","    if (!z.sch) { const mehr = z.rest - r0.rest, f = ARTW[a].w === 'f';   /* Die Person oder das Fahrzeug war im besten Plan der Ersatz für andere: Dann sagt der Satz auch das, sonst widerspricht ihm die Tabelle */\n      return `${rein(dinge(q, a))}: Keine Schicht dieser Woche ändert sich dadurch.${mehr > 0 ? ` Aber der beste Plan setzt ${f ? 'dieses Fahrzeug' : 'diese Person'} als Ersatz ein. Ohne ${f ? 'das Fahrzeug' : 'sie'} bleiben ${std(mehr)} mehr offen.` : ''}`; }",1)])
print('FEHLER' if fehler else 'alles gesetzt',fehler)
