import sys
M={
'E1':('src/modules/antraege/logic.js','{ sonstige: "sonstiges", tausch: "schicht_tausch" }','{ sonstige: "sonstiges" }'),
'E2':('src/modules/antraege/logic.js','if (d.getUTCDay() % 6 !== 0) arbeitstage++;','if (d.getUTCDay() !== 0) arbeitstage++;'),
'E3':('src/legacy/App.jsx','tt(ANTRAG_SENDEN[typ]||"Senden")','tt("Senden")'),
'E4':('src/modules/chat/einreichen.js','if (hier.length && z) out.push','if (false) out.push'),
'E5':('src/modules/antraege/logic.js','return d ? (d.getUTCDay() + 6) % 7 : -1;','return d ? d.getUTCDay() : -1;'),
}
p,a,b=M[sys.argv[1]]; s=open(p).read(); assert s.count(a)==1,sys.argv[1]; open(p,'w').write(s.replace(a,b))
