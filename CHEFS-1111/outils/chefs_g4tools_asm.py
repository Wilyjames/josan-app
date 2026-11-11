# usage: asm.py "<ligne journal>"  — réécrit groupe-4.md EN ENTIER depuis tete.md + etats.md + heads.new + corps.md + journal.md
import sys,time,os
D=os.path.dirname(os.path.abspath(__file__))+"/"
now=time.strftime("%H:%M:%S",time.gmtime())
if len(sys.argv)>1 and sys.argv[1]:
    open(D+"journal.md","a").write("- %s : %s\n"%(now[:5],sys.argv[1]))
heads="| branche a/… | tête | heure UTC |\n|---|---|---|\n"+"".join("| %s | %s | %s |\n"%tuple((l.split()+["",""])[:3]) for l in open(D+"heads.new"))
out="# Groupe 4 (Audit/Revue 35–50 + Correctifs lib-sous-dossiers + verwaltung) — relevé %s UTC (11.11)\n"%now
out+=open(D+"tete.md").read().rstrip()+"\n\n## Fenêtres\n"+open(D+"etats.md").read().rstrip()+"\n\n## Têtes (git, lecture seule)\n"+heads+"\n"+open(D+"corps.md").read().rstrip()+"\n\n"+open(D+"journal.md").read()
open(D+"../groupe-4.md","w").write(out); print(now,len(out))
