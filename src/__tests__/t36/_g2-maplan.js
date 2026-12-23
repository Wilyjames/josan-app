// VAGUE 4 · G2 (30.11.2026) — LES 2 ENDROITS DE MaPlan.jsx : « Problem melden » (`sendProblem`) qui ne dit plus le refus
// une seconde fois (App.jsx l.1965, couche G2MSGS, l'a dit et a retiré l'entrée ; seule une promesse REJETÉE se dit ici),
// et « Meinen Standort senden » qui lit le verdict de setMsgs comme maDesign2 (planGesten.js `standortSenden`).
// Comme AUDITA1 / ICS1122 / … : E1 ramène ces endroits, et SEULEMENT eux, à leur forme d'avant G2, puis la liste AUDITA1
// les ramène à la sienne ; maplan-e1.json n'est PAS régénérée. Posée EN TÊTE (G2 est la dernière couche sur ces
// lignes : elle se défait la première). Chacun doit se trouver exactement 1 fois.
export const G2_MAPLAN_TEXT = [
  // A5 lot 13 (23.12, clé glocke:info_standard_1223) : les trois cloches disent en plus DE QUI elles viennent (`von: name`,
  // lu seulement sous la clé). Défait ici le premier ; couches suivantes et empreinte inchangées.
  { neu: ",text:m.text, von: name});", alt: ",text:m.text});", anzahl: 3 },
  { neu: "try{const urteil=await Promise.resolve(gespeichert).then(x=>x,()=>\"fehler\");if(urteil===false||urteil===\"fehler\"){setProb(merkProb);setPtxt(ptxt);if(urteil===\"fehler\")toast(",
    alt: "try{if(await Promise.resolve(gespeichert).catch(()=>false)===false){setProb(merkProb);setPtxt(ptxt);toast(", anzahl: 1 },
  { neu: "la feuille et le texte restent · G2 (vague 4) : refusé (false), App.jsx l.1965 a dit le refus et retiré l'entrée (couche G2MSGS) → aucun second toast ici ; promesse rejetée (rien de dit) → le toast d'ici",
    alt: "la feuille et le texte restent", anzahl: 1 },
  { neu: "let urteil;try{urteil=await setMsgs(p=>[...(p||[]),m]);}catch{urteil=false;}if(urteil===false)return toast(tt(\"Standort NICHT gespeichert — bitte erneut senden oder 112 anrufen\"),\"err\");const ok=await maMeldungSenden(notificationsRepository,\"notfall\",{msgId:m.id,text:m.text});   // G2 (vague 4) : comme maDesign2 (planGesten.js standortSenden, PR-ma-c-04) — le verdict de setMsgs décide de la cloche",
    alt: "setMsgs(p=>[...(p||[]),m]);const ok=await maMeldungSenden(notificationsRepository,\"notfall\",{msgId:m.id,text:m.text});", anzahl: 1 },
];
