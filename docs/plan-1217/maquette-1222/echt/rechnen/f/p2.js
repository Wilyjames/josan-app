const M = await L("/src/modules/planspiel1215/host/plan1222/motor/befunde.js"); const ds = M.BEFUND_DOMAENEN; const an = await L("/src/modules/planspiel1215/host/plan1222/stunde/anschluss.js"); 
return { ds, da: ds.map((d) => [d, !!(BAU[d] && BAU[d].m), BAU["profil/" + d] ? 1 : 0]), bk: Object.keys(BAU).join(" ") };
