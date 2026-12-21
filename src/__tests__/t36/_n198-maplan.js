// M8.planung · nuit 21.11.2026 · lot n°198 (le refus GARDÉ écrit sa ligne de chat « ✕ ABGELEHNT ») — LES 2 ENDROITS DE
// MaPlan.jsx : `antwortGehalten, gehaltenChatzeileAn` ajoutés à l'import du n°97, et le `catch` du geste `antworte`.
// Joué AVANT les deltas du n°97 et du n°72 (il ramène d'abord ces lignes à leur forme du n°97 / n°72). maplan-e1.json n'est PAS régénérée.
export const N198_MAPLAN_TEXT = [
  { neu: " import { antwortFehlerMeldung, wocheFehlerMeldung, antwortGehalten, gehaltenChatzeileAn } from \"../bestaetigung/kollisionGehalten.js\";",
    alt: " import { antwortFehlerMeldung, wocheFehlerMeldung } from \"../bestaetigung/kollisionGehalten.js\";", anzahl: 1 },
  { neu: "catch(err){if(status===\"abgelehnt\"&&gehaltenChatzeileAn()&&antwortGehalten(err,week,e2,status)){const dd2=dayDate(week.monday,e2.tag);setMsgs(p=>[...(p||[]),{id:uid(),maId:me?.id,name,from:\"ma\",topic:\"allgemein\",text:`✕ ABGELEHNT · ${e2.baustelle} · ${tt(DAYS[e2.tag])}${dd2?\" \"+dateLabel(dd2):\"\"}${grund?\": \"+grund:\"\"}`,ts:new Date().toISOString(),rd:false,rm:true}]);}toast(...antwortFehlerMeldung(err,week,e2,status));return false;}   /* n°72 (21.11) : réponse GARDÉE en file (Kollision veraltet) → la phrase d attente, pas un échec ; toute autre erreur : toast(err.message,\"err\") comme avant · n°198 (bestaetigung:gehalten_chatzeile_1121, AUS) : refus GARDÉ → la même ligne de chat que dans le try */",
    alt: "catch(err){toast(...antwortFehlerMeldung(err,week,e2,status));return false;}   /* n°72 (21.11) : réponse GARDÉE en file (Kollision veraltet) → la phrase d attente, pas un échec ; toute autre erreur : toast(err.message,\"err\") comme avant */", anzahl: 1 },
];
