// Dario : Ist-Zeit 07–09 nachtragen → der Punkt geht weg, Rest als Krank ; danach schließt der Monat
const ist=await G("state:ist");const T="16.11-22.11.26_";ist[T+"1_2_2"]={...(ist[T+"1_2_1"]||{}),von:"07:00",bis:"09:00",st:"ok"};await W("state:ist",ist);const t=await Z.monat();log((Z.kopf||"").replace(/\n/g," ")+"\n"+Z.nur(t));
