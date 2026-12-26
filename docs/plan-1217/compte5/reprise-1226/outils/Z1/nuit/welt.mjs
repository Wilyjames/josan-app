// monde inventé qui grossit : f = facteur (1 = 11 Baustellen x 3 personnes par jour)
export const HEUTE="2026-12-20", JETZT=Date.parse("2026-12-20T01:15:00Z");
const TAG="KW52-2026";
const kasten=(titel,uhr,leute,soll)=>({titles:Array(7).fill(titel),days:Array(7).fill(0).map(()=>({uhrzeit:uhr})),soll,pers:leute.map(([funktion,id])=>({perDay:Array(7).fill(0).map(()=>({gemeldet:`Person ${id}`,maId:id,funktion}))}))});
export function welt(bau, reserve=1.6){
  const team=bau*3, n=Math.round(team*(1+reserve)), ids=Array.from({length:n},(_,i)=>`m${String(i).padStart(4,"0")}`);
  const tage=Array.from({length:18},(_,i)=>new Date(Date.UTC(2026,11,14+i)).toISOString().slice(0,10));
  const blocks=Array.from({length:bau},(_,b)=>kasten(`Bau ${b}`,b%2?"06:00-14:00":"22:00-06:00",[["SIPO",ids[b*3]],["SIPO",ids[b*3+1]],["SAKRA",ids[b*3+2]]],[{funktion:"SIPO",anzahl:2},{funktion:"SAKRA",anzahl:1}]));
  const schein={nummer:"N",klassen:["B"],gueltigBis:"2030-01-01"};
  return {weeks:[{tag:TAG,monday:"2026-12-21T11:00:00.000Z",blocks}],week:null,
   sd:{mitarbeiter:ids.map((id,i)=>({id,name:`Person ${id}`,kuerzel:id,...(i%2?{}:{fuehrerschein:schein}),gesperrteFunktionen:i%3===2?[]:["150"]}))},
   verf:Object.fromEntries(ids.map(id=>[id,Object.fromEntries(tage.map(t=>[t,"ja"]))])),antraege:[],
   qualis:ids.flatMap((maId,i)=>[{maId,name:"Prüfungsschein SIPO",ablauf:"2027-12-31"},...(i%3===2?[{maId,name:"Prüfungsschein SAKRA",ablauf:"2027-12-31"}]:[])]),
   maDokumente:[],dokumentTypen:[],schulungen:[],
   fuhrpark:{fahrzeuge:Array.from({length:bau+Math.ceil(bau/3)},(_,i)=>({id:`F${i}`,kennzeichen:`XX-${i}`,status:"verfuegbar",sitze:5,tuevBis:"2027-12-31"})),zuordnungen:Array.from({length:bau},(_,b)=>({id:`z${b}`,fahrzeugId:`F${b}`,mitarbeiterId:ids[b*3+(b*3%2?1:0)],von:"2026-12-14",bis:"2026-12-31"}))},
   unterkuenfte:Array.from({length:Math.ceil(bau/3)},(_,h)=>({id:`H${h}`,name:`Haus ${h}`,baustelle:`Bau ${h}`,plaetze:4,status:"Aktiv",belegungen:[0,1,2].map(k=>({maId:ids[h*3+k],name:`Person ${ids[h*3+k]}`,von:"2026-12-14",bis:"2026-12-31"}))})),
   material:null};
}
