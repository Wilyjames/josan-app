import sys
M={
'L1':('src/modules/ln/logic.js','if (bh * 60 + bm <= vh * 60 + vm) ende.setDate(ende.getDate() + 1);','if (false) ende.setDate(ende.getDate() + 1);'),
'L2':('src/modules/ln/logic.js','  if (e.unbestaetigt) return "nicht_bestaetigt";\n',''),
'L3':('src/modules/ln/logic.js','return (!s.grund || !!rec) && lnSchichtFaellig','return lnSchichtFaellig'),
'L4':('src/modules/ln/hooks.js','if (eintrag && eintrag.grund && !eintrag.rec) throw','if (false) throw'),
'L5':('src/modules/ln/logic.js','.filter((s) => s.grund && !(lnRecMitInhalt(lnState[s.key]) || deckenderLn(lnState, s)))','.filter((s) => s.grund)'),
'L6':('src/modules/ln/logic.js','  if (/^Ausfallschicht/i.test(st)) return "ausfall";\n',''),
}
p,a,b=M[sys.argv[1]]; s=open(p).read(); assert s.count(a)==1,sys.argv[1]; open(p,'w').write(s.replace(a,b))
