B='/tmp/claude-0/s/431028195639/scratchpad/sinn/bau-eins/'
def aend(f,paare):
    t=open(B+f,encoding='utf8').read()
    for a,b in paare:
        assert t.count(a)==1,(f,t.count(a),a[:110]); t=t.replace(a,b)
    open(B+f,'w',encoding='utf8').write(t)
aend('stau.js',[
 ("    nachweis: ['Nachweis fehlt oder ist abgelaufen', 'fehlt ein gültiger Nachweis', 'Den neuen Nachweis anfordern und in der Personalakte hinterlegen.'],",
  "    nachweis: ['Nachweis fehlt oder ist abgelaufen', 'fehlt ein gültiger Nachweis', 'Den neuen Nachweis anfordern und in der Personalakte hinterlegen.', 'wartet'],   // Chef, 23.12., 14:00: Ein alter oder fehlender Nachweis hält allein niemanden auf. Steht deswegen eine Schicht ohne Person da, zählt die Schicht für sich."),
])
aend('teile/b9-sim.js',[
 ("d.off ? '<p class=\"kleinp\">Für die offenen Stunden gibt es keinen Plan.</p>' : gen.length",
  "offJ ? '<p class=\"kleinp\">Für die offenen Stunden gibt es keinen Plan.</p>' : d.off ? '<p class=\"kleinp\">Was im Wochenplan noch offen steht, ist schon vorbei. Ab jetzt ist keine Stunde offen: Es gibt keinen Ersatz-Einsatz zu prüfen.</p>' : gen.length"),
])
