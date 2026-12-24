B='/tmp/claude-0/s/431028195639/scratchpad/sinn/bau-jetzt/'
def ers(f,a,b,n=1):
    p=B+f; t=open(p,encoding='utf-8').read(); c=t.count(a)
    assert c==n,(f,a[:70],c)
    open(p,'w',encoding='utf-8').write(t.replace(a,b))
ers('teile/b4-meldung.js',"const werMuss = f => { const g = KLAR.griff(FALLE(S.fall) || { f }), h = HAUS[HORT(f.g || '')] || HAUS[f.g] || null; return g && h ? `${h.n}: ${g[1]}` : ''; };","const werMuss = f => { const g = f && KLAR.griff(f), h = f && HAUS[f.haus]; return g && h ? `${h.n}: ${g[1]}` : ''; };")
ers('teile/b4-meldung.js',"werMuss(F().f) || KLAR.titel(F())","werMuss(F()) || KLAR.titel(F())")
ers('bezug.js',"Blasse Schilder","Ruhige Schilder")
open(B+'stil-w9-eins.css','w',encoding='utf-8').write('''/* ---- Was alle vier Ansichten teilen (lädt nach stil-w0 bis stil-w3) ---- */
@media(max-width:740px){
/* Knöpfe am Telefon: Der wichtigste (.haupt) bleibt unten stehen, damit man ihn immer sieht ; die anderen folgen an ihrem Platz in der Tafel */
#tafelR .tun,#tafelR .tun.vtun,#tafelR .tun.simtun,#tafelR .tun.simend{display:contents}
#tafelR .tun>*{position:static;width:auto;min-height:48px;margin:8px 14px 0;box-shadow:none}
#tafelR .tun>p{min-height:0;margin:14px 14px 0}
#tafelR .tun>.paar{margin:8px 14px 0}
#tafelR .tun>.haupt{position:sticky;bottom:10px;z-index:7;width:calc(100% - 24px);margin:10px 12px 6px;box-shadow:0 0 0 11px #0b1927,0 -20px 18px 2px #0b1927}
#tafelR .tun>:last-child:not(:first-child){margin-bottom:22px}
#tafelR .t-tun>*{order:3}
#rahmen.voll #tafelR .tun>.haupt{bottom:0}
}
''')
print('ok')
