S=/tmp/claude-0/s/431028195639/scratchpad; cd $S/prod/handy; source $S/prod/umgebung-pose.sh
L=lage,todos,todosall,ziele,entscheidungen,koord,tagesberichte_team,mein_zwilling,zwilling_regler,plan,quartal,bilanz,durchfuehrung,unbest,antr,abwesenheiten,postfach,fuel,fzliste,fzzuord,fzprotokoll,fzpostfach,fzfuehrerschein,fzadac,fzwartung,fzereignis,fzfahrten,fzversicherung,fzkosten,unterkunft,fahrgemeinschaft,material,matverfolgung,showroom,msgs,wa,projekte,projektierung,ln,rentab,statzuord,statkosten,defizit,monat,finanzen,ueberwachung,gfcockpit,qmcockpit,abweichungen,auditmappe,notation,cockpit,protokoll,verlauf,berichte,stamm,dokumente,schulungen,urlaubverw,psakleidung,medizinisch,lohnauto,loehne,assistent,konto,speicher,diagnose
timeout 1500 node prod-tour.mjs $S/prod/handy/tour 1440 900 $L 2>&1 | grep -v "^TEXT" > $S/prod/tour-1440.txt
timeout 1500 node prod-tour.mjs $S/prod/handy/tour 360 780 $L 2>&1 | grep -v "^TEXT" > $S/prod/tour-360.txt
echo fertig >> $S/prod/tour-360.txt
