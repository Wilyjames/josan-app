// ============================================================
//  S5-LAGE (23.12.2026, second lot du soir) — LA LISTE FERMÉE de ses changements après 276e4fe51b9 dans App.jsx et Lage.jsx : l'Absage annoncée,
//  l'onglet « Fehlend », les mots de la tuile « ohne LN », « nicht alles geladen » (josan:zwilling_eins_1223 AUS : l'écran d'hier ; la tuile et MA-3 sans clé).
//  Paires exactes [aujourd'hui, avant], chacune trouvée EXACTEMENT une fois, à défaire AVANT LAGE_APP. Écrite depuis le diff, aller-retour prouvé à l'octet.
// ============================================================
export const LAGE_APP_WAHR = Object.freeze([
  Object.freeze(["bandVon, knopfVon, lnZielVon, spaeterFuer, zusatzVon } from \"../modules/smart/lageListe.js\"; import { absageLeser } from \"../modules/smart/absageHeute.js\"; import", "bandVon, knopfVon, spaeterFuer, zusatzVon } from \"../modules/smart/lageListe.js\"; import"]),
  Object.freeze(["/modules/ln/hooks.js\"; import { lnTageSatz } from \"../modules/ln/lnTage1223.js\"; import", "/modules/ln/hooks.js\"; import"]),
  Object.freeze([",c,ic,onOpen,zu}){", ",c,ic,onOpen}){"]),
  Object.freeze(["{tt(l)}{zu?` · ${zu}`:\"\"}</div></", "{tt(l)}</div></"]),
  Object.freeze(["includes(ziel.view),lnZiel1=lnZielVon(ziel,e,data&&data.weeks);if(da&&lnZiel1){oeffneZiel(lnZiel1);return;}if(da&&ziel", "includes(ziel.view);if(da&&ziel"]),
  Object.freeze([">:null;const absage=lageNeu?absageLeser({msgs:props.msgs,drole,erlaubt:allow,statusMap:ub.statusMap}):null;const lageGeh=(z)=>z.bi!=null||(lageNeu&&z.unteransicht)?oeffneZiel(z):go(z.view,z.anker?{anker:z.anker}:undefined);const lagePlan=()=>({absage,weeks:data&&data", ">:null;const lagePlan=()=>({weeks:data&&data"]),
  Object.freeze([",antraege:props.antraege,absage}):null} ", ",antraege:props.antraege}):null} "]),
  Object.freeze(["   onGehZu={lageGeh}", "   onGehZu={(z)=>z.bi!=null?oeffneZiel(z):go(z.view,z.anker?{anker:z.anker}:undefined)}"]),
  Object.freeze([")} onGehZu={lageGeh}/>} plan", ")} onGehZu={(z)=>go(z.view,z.anker?{anker:z.anker}:undefined)}/>} plan"]),
  Object.freeze([")});const ohneLnListe=BD.filter(x", ")});const ohneLnTage=BD.filter(x"]),
  Object.freeze([".tag)}));const ohneLnTage=ohneLnListe.length;   ", ".tag)})).length;   "]),
  Object.freeze([".amber:C.slate} zu={lnTageSatz(ohneLnListe,week,lnState)}/><Kpi ", ".amber:C.slate}/><Kpi "]),
]);
export const LAGE_JSX_WAHR = Object.freeze([
  Object.freeze([" { lesbarAn, TUER_WORT, ungelesenMarkieren, ungelesenVon, ungelesenText, ", " { lesbarAn, ungelesenVon, ungelesenText, "]),
  Object.freeze(["/planspielFassung/josan/schalter.js\"; import { reiterFuer } from \"../../../lib/entscheidungen.js\"; import { leerSatz, nichtAllesGeladen, zahlOderStrich } from \"../../../lib/planUngelesen.js\"; import { usePlanUngelesen } from \"../../../lib/planUngelesenHook.js\"; import { absageText } from \"../absageHeute.js\"; import", "/planspielFassung/josan/schalter.js\"; import"]),
  Object.freeze(["/** S5 1223 (A2) : « LN fehlt » öffnet den Reiter « Fehlend », nicht « Zu prüfen » : der Reiter der Regel reist mit. AUS : wie gestern. */\nconst reiterZu = (view, regel) => { const r = view === \"ln\" && zwillingEinsAn() ? reiterFuer(regel) : null; return r ? { unteransicht: r } : {}; };\n\n", ""]),
  Object.freeze(["plan\">{tt(leerSatz(\"Für diese Woche ist noch kein Plan angelegt.\"))}</p>", "plan\">{tt(\"Für diese Woche ist noch kein Plan angelegt.\")}</p>"]),
  Object.freeze(["leer\">{tt(leerSatz(\"Heute ist niemand eingeplant.\"))}</p>", "leer\">{tt(\"Heute ist niemand eingeplant.\")}</p>"]),
  Object.freeze(["     {b.absagen ? <span className=\"sx-pille sx-pille-gelb\" data-anker=\"start.heute.absage\" title={tt(\"Als Nachricht gemeldet, im Wochenplan steht die Person noch\")}><i aria-hidden=\"true\" />{tt(absageText(b.absagen))}{b.fehlt ? ` · ${b.fehlt} ${tt(b.fehlt === 1 ? \"Person fehlt\" : \"Personen fehlen\")}` : \"\"}{b.unbestaetigt ? ` · ${b.unbestaetigt} ${tt(\"unbestätigt\")}` : \"\"}</span> : b.fehlt ? ", "     {b.fehlt ? "]),
  Object.freeze([", anker: null, ...reiterZu(z.view, \"ln_fehlt\") })}>{", ", anker: null })}>{"]),
  Object.freeze([" () => onGehZu({ view: a.aktion.view, anker: a.aktion.anker || null, ...reiterZu(a.aktion.view, a.regel) }) : null;", " () => onGehZu({ view: a.aktion.view, anker: a.aktion.anker || null }) : null;"]),
  Object.freeze([" />{tt(leerSatz(MORGEN_ABEND_TEXT.NICHTS))}</p>", " />{tt(MORGEN_ABEND_TEXT.NICHTS)}</p>"]),
  Object.freeze(["<span>{tt(leerSatz(s.text))}</span>", "<span>{tt(s.text)}</span>"]),
  Object.freeze(["> <b>{zahlOderStrich(s.zahl)}</b><", "> <b>{s.zahl}</b><"]),
  Object.freeze(["  usePlanUngelesen();   // MA-3 1223 : fällt eine Lesung oder kommt sie nach, zeichnet die Lage neu\n", ""]),
  Object.freeze(["anker || null, ...reiterZu(a.aktion.view, a.regel) }) : null;\n  // MA-3 1223 : solange etwas nicht geladen ist, sagt keine Zeile « Alle … » oder « Keine … »\n  const zeilen = !Array.isArray(erledigen) ? [] : nichtAllesGeladen() ? ungelesenMarkieren(erledigen.map((z) => (z.fertig ? { ...z, fertig: false, schwere: \"info\", verb: `${TUER_WORT[z.id === \"bestaetigung\" ? \"unbest\" : z.id] || z.verb}: nicht alles geladen`, zahl: \"–\", meter: null } : z)), ungelesenVon(erledigen)) : erledigen;", "anker || null }) : null;\n  const zeilen = Array.isArray(erledigen) ? erledigen : [];"]),
  Object.freeze(["aufgaben.zahl\">{zahlOderStrich(offen)}</span> ", "aufgaben.zahl\">{offen}</span> "]),
  Object.freeze([" />{tt(leerSatz(\"Keine offenen Aufgaben.\"))}</p>}", " />{tt(\"Keine offenen Aufgaben.\")}</p>}"]),
  Object.freeze(["? (v, a, anker) => onGehZu({ view: v, anker: (zwillingEinsAn() ? anker : a) || null, ...reiterZu(v, a && a.regel) }) : ", "? (v, anker) => onGehZu({ view: v, anker: anker || null }) : "]),
]);
/** Défait une liste ; une paire absente ou double : erreur. */
export const ohneWahr = (s, liste) => liste.reduce((t, [neu, alt]) => { const x = t.split(neu); if (x.length !== 2) throw new Error(`S5-LAGE : trouvé ${x.length - 1} fois : ${neu.slice(0, 60)}`); return x.join(alt); }, s);
