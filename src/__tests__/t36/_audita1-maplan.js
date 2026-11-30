// AUDIT A1 (30.11.2026) — LES 4 ENDROITS DE MaPlan.jsx : l'import (effet de bord) de lib/homonymRestMaId.js, qui
// branche la porte maId de l'ICS ; « Wecker laden » qui passe `{maId:me&&me.id}` à buildICSWecker (homonymes) ; et
// « Problem melden » (`sendProblem`) qui LIT le verdict de setMsgs (refusé : ni cloche, ni « Problem gemeldet »).
// Comme P18 / J1 / H1115 / … / ICS1122 : E1 ramène ces endroits, et SEULEMENT eux, à leur forme d'avant, puis juge le
// reste octet pour octet contre la fixture de la base — maplan-e1.json n'est PAS régénérée. Posés APRÈS ICS1122 : la
// liste se défait AVANT la sienne (ICS1122 retrouve alors son « neu »). Chacun doit se trouver exactement 1 fois.
export const AUDITA1_MAPLAN_TEXT = [
  { neu: " import \"../../lib/homonymRestMaId.js\";   /* AUDIT A1 : la porte maId de l'ICS */",
    alt: "", anzahl: 1 },
  { neu: "buildICSWecker(name,data,hinweise,{maId:me&&me.id})",
    alt: "buildICSWecker(name,data,hinweise)", anzahl: 1 },
  { neu: "const gespeichert=setMsgs(p=>[...(p||[]),m]);",
    alt: "setMsgs(p=>[...(p||[]),m]);", anzahl: 1 },
  { neu: "const merkProb=prob;setProb(null);setPtxt(\"\");let ok;try{if(await Promise.resolve(gespeichert).catch(()=>false)===false){setProb(merkProb);setPtxt(ptxt);toast(tt(\"Problem NICHT gemeldet — die Meldung wurde nicht gespeichert. Bitte erneut versuchen.\"),\"err\");return;}ok=await maMeldungSenden(notificationsRepository,\"problem\",{msgId:m.id,text:m.text});}finally{bstLaufend.current.delete(\"problem\");}   // AUDIT A1 (30.11) : le verdict de setMsgs est LU — refusé : ni cloche vers une Meldung absente, ni « gemeldet », la feuille et le texte restent",
    alt: "setProb(null);setPtxt(\"\");let ok;try{ok=await maMeldungSenden(notificationsRepository,\"problem\",{msgId:m.id,text:m.text});}finally{bstLaufend.current.delete(\"problem\");}", anzahl: 1 },
];
