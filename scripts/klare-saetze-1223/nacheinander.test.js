import { it } from 'vitest'
import fs from 'node:fs'
import { verlaufForm } from '../teile/verlauf.js'
import { zusammen } from '../klareSaetze.js'
import { sachenAus } from '../verlaufWorte.js'
import { aktionWort, berlinZeit } from '../../../planspiel1215/lesen/fil.js'
import { kwVon } from '../kontext.js'
const AUS=[],A=(t)=>AUS.push(t);const W='21.12-27.12.26', N=['Ada Alt','Bela Neu','Cem Alt','Dora Neu','Emil Dritter'], MA=N.map((name)=>({id:name.split(' ')[0].toLowerCase(),name})), ID=Object.fromEntries(MA.map(m=>[m.name,m.id]))
const welt={wochen:[{tag:W,blocks:[{titles:['Musterstadt Gbf']},{titles:['Testdorf']}]}],mitarbeiter:MA,montag:'2026-12-21',heute:'2026-12-22'},mod={aktionWort,berlinZeit,kwVon}
const Z=(sek,domaene,aktion,x)=>({ts:new Date(Date.UTC(2026,11,22,16,54)+sek*1000).toISOString(),domaene,aktion,rolle:'einsatzleiter',akteur:'Max Muster',ref:W,vorher:null,nachher:null,details:{},...x})
const o=(tag,f,b=0)=>({woche:W,block:b,tag,baustelle:b?'Testdorf':'Musterstadt Gbf',...(f?{funktion:f}:{})})
const weg=(s,n,t,f,b,x)=>Z(s,'plan','schicht_entfernt',{vorher:n,details:{...o(t,f,b),maId:ID[n]},...x}),da=(s,n,t,f,b,x)=>Z(s,'plan','schicht_zugewiesen',{nachher:n,details:{...o(t,f,b),maId:ID[n]},...x})
const doppelt=(s,n,t,b=0)=>Z(s,'planung','aus_schicht_entfernt',{ref:{weekTag:W,block:b,tag:t,baustelle:b?'Testdorf':'Musterstadt Gbf'},nachher:n,details:{wirkung:{bestaetigungenZurueck:1,betroffene:[n]},maId:ID[n]}})
const zeig=(name,l,x)=>{const e=verlaufForm(l,{...welt,...x},mod).ereignisse;A('## '+name);for(const q of e)A('   '+q.t.slice(11,19)+' ['+(q.wer||'—')+'] '+q.text+(q.folge?'  ⇒ '+q.folge:''));const z=zusammen(e.filter(q=>q.was),{jahr:'2026'});if(z.some(q=>q.mehr))A('   klein: '+z.map(q=>q.text+(q.mehr?' {'+q.mehr.join(' ; ')+'}':'')).join(' | '))}
it('abnahme',()=>{

 const K=(s,wer,kasten)=>Z(s,'plan','plan_kasten_uebernommen',{akteur:wer,details:{tag:W,kasten}}),F=(s,wer)=>Z(s,'plan','plan_kasten_freigegeben',{akteur:wer,details:{tag:W}})
 zeig('zwei Planer: Max nimmt Testdorf, Eva nahm nichts Gelesenes und gibt ab',[K(0,'Max Muster','Testdorf'),F(100,'Eva Andere')])
 zeig('Eva nahm Musterstadt (vor dem gelesenen Fenster), Max Testdorf; Eva löscht eine Zeile in Block 0',[K(0,'Max Muster','Testdorf'),Z(60,'plan','personenzeile_geloescht',{akteur:'Eva Andere',vorher:'Ada Alt',details:{bi:0,pi:1}})])
 zeig('Max nimmt Testdorf, dann Konflikt gelöst, Woche kopiert, Bestätigungen verschoben',[K(0,'Max Muster','Testdorf'),Z(30,'plan','plan_konflikt_geloest',{akteur:'Eva Andere',details:{tag:W,pfad:'blocks.0.pers',wahl:'server'}}),Z(40,'plan','woche_kopiert',{akteur:'Eva Andere',vorher:'14.12-20.12.26',nachher:W}),Z(50,'plan','plan_zusammengefuehrt',{akteur:'Eva Andere',details:{tag:W}}),Z(60,'plan','plan_halb_gespeichert',{akteur:'Eva Andere',details:{tag:W}})])
 zeig('Tag und Person einer Zeile wandern in die nächste derselben Woche',[Z(0,'plan','schicht_nachweis_geaendert',{details:{woche:W,block:1,tag:2,maId:'ada',baustelle:'Testdorf'}}),Z(500,'plan','plan_halb_gespeichert',{akteur:'Eva Andere',details:{tag:W}})])
 zeig('Lohnfeld und Name',[Z(0,'stammdaten','mitarbeiter_geaendert',{ref:'ada',details:{feld:'telefon'}}),Z(100,'stammdaten','mitarbeiter_geaendert',{ref:'ada',details:{feld:'stundenlohn'}})])
 zeig('Lohnfeld allein',[Z(100,'stammdaten','mitarbeiter_geaendert',{ref:'ada',details:{feld:'stundenlohn'}})])
 zeig('Abweichung',[Z(0,'qm','nichtkonformitaet_erfasst',{ref:'nk1',vorher:null,nachher:'Absperrung unvollständig (Übung)'}),Z(5,'qm','nichtkonformitaet_bewertet',{ref:'nk1',vorher:null,nachher:'mittel'}),Z(6,'qm','nichtkonformitaet_ursache',{ref:'nk1',nachher:'Zu wenig Personal'})])
 zeig('zwei Kasten in einer Woche, gleiche Person',[K(0,'Max Muster','Testdorf'),K(100,'Max Muster','Musterstadt Gbf'),F(200,'Max Muster'),F(300,'Max Muster')])
fs.writeFileSync(''+(process.env.AUS||'satz.txt')+'',AUS.join('\n'))})
