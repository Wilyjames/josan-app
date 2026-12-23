// S5-LAGE (23.12.2026) — l'Absage, l'onglet « Fehlend », les mots de « ohne LN », « nicht alles geladen » : les paires exactes [aujourd'hui, avant] d'App.jsx, à défaire AVANT LAGE_APP_PLATZ. Clé josan:zwilling_eins_1223 AUS : l'écran d'hier.
export const LAGE_APP_WAHR = Object.freeze([
  Object.freeze(["bandVon, knopfVon, lnZielVon, spaeterFuer, zusatzVon } from \"../modules/smart/lageListe.js\"; import { absageLeser } from \"../modules/smart/absageHeute.js\"; import", "bandVon, knopfVon, spaeterFuer, zusatzVon } from \"../modules/smart/lageListe.js\"; import"]),
  Object.freeze(["/modules/ln/hooks.js\"; import { lnTageSatz } from \"../modules/ln/lnTage1223.js\"; import", "/modules/ln/hooks.js\"; import"]),
  Object.freeze([",c,ic,onOpen,zu}){", ",c,ic,onOpen}){"]),
  Object.freeze(["{tt(l)}{zu?` · ${zu}`:\"\"}</div></", "{tt(l)}</div></"]),
  Object.freeze(["includes(ziel.view),lnZiel1=lnZielVon(ziel,e,data&&data.weeks);if(da&&lnZiel1){oeffneZiel(lnZiel1);return;}if(da&&ziel", "includes(ziel.view);if(da&&ziel"]),
  Object.freeze([">:null;const absage=lageNeu?absageLeser({msgs:props.msgs,drole,erlaubt:allow,statusMap:ub.statusMap}):null;const lageGeh=(z)=>z.bi!=null||(lageNeu&&z.unteransicht)?oeffneZiel(z):go(z.view,z.anker?{anker:z.anker}:undefined);const lagePlan=()=>({absage,weeks:data&&data", ">:null;const lagePlan=()=>({weeks:data&&data"]),
  Object.freeze([",antraege:props.antraege,absage}):null} ", ",antraege:props.antraege}):null} "]),
  Object.freeze(["   onGehZu={lageGeh}", "   onGehZu={(z)=>z.bi!=null?oeffneZiel(z):go(z.view,z.anker?{anker:z.anker}:undefined)}"]),
  Object.freeze([")} onGehZu={lageGeh}/>} plan={", ")} onGehZu={(z)=>go(z.view,z.anker?{anker:z.anker}:undefined)}/>} plan={"]),
  Object.freeze([")});const ohneLnListe=BD.filter(x", ")});const ohneLnTage=BD.filter(x"]),
  Object.freeze([".tag)}));const ohneLnTage=ohneLnListe.length;   ", ".tag)})).length;   "]),
  Object.freeze([".amber:C.slate} zu={lnTageSatz(ohneLnListe,week,lnState)}/><Kpi ", ".amber:C.slate}/><Kpi "]),
]);
export const LAGE_JSX_WAHR = Object.freeze([
  Object.freeze(["import { zwillingEinsAn } from \"../../planspielFassung/josan/schalter.js\"; import { reiterFuer } from \"../../../lib/entscheidungen.js\"; import { leerSatz, zahlOderStrich } from \"../../../lib/planUngelesen.js\"; import { absageText } from \"../absageHeute.js\"; import { herkunftVon ", "import { herkunftVon "]),
  Object.freeze(["const reiterZu = (view, regel) => { const r = view === \"ln\" && zwillingEinsAn() ? reiterFuer(regel) : null; return r ? { unteransicht: r } : {}; };   /* S5 1223 (A2) : « LN fehlt » öffnet den Reiter « Fehlend » ; AUS : wie gestern */ const ZAHL_FMT = ", "const ZAHL_FMT = "]),
  Object.freeze(["leer\">{tt(leerSatz(\"Heute ist niemand eingeplant.\"))}</p>", "leer\">{tt(\"Heute ist niemand eingeplant.\")}</p>"]),
  Object.freeze(["     {b.absagen ? <span className=\"sx-pille sx-pille-gelb\" data-anker=\"start.heute.absage\" title={tt(\"Als Nachricht gemeldet, im Wochenplan steht die Person noch\")}><i aria-hidden=\"true\" />{tt(absageText(b.absagen))}{b.fehlt ? ` · ${b.fehlt} ${tt(b.fehlt === 1 ? \"Person fehlt\" : \"Personen fehlen\")}` : \"\"}{b.unbestaetigt ? ` · ${b.unbestaetigt} ${tt(\"unbestätigt\")}` : \"\"}</span> : b.fehlt ? ", "     {b.fehlt ? "]),
  Object.freeze([", anker: null, ...reiterZu(z.view, \"ln_fehlt\") })}>{", ", anker: null })}>{"]),
  Object.freeze([" () => onGehZu({ view: a.aktion.view, anker: a.aktion.anker || null, ...reiterZu(a.aktion.view, a.regel) }) : null;", " () => onGehZu({ view: a.aktion.view, anker: a.aktion.anker || null }) : null;"]),
  Object.freeze([" />{tt(leerSatz(MORGEN_ABEND_TEXT.NICHTS))}</p>", " />{tt(MORGEN_ABEND_TEXT.NICHTS)}</p>"]),
  Object.freeze(["<span>{tt(leerSatz(s.text))}</span>", "<span>{tt(s.text)}</span>"]),
  Object.freeze(["> <b>{zahlOderStrich(s.zahl)}</b><", "> <b>{s.zahl}</b><"]),
  Object.freeze(["(a) => onGehZu({ view: a.aktion.view, anker: a.aktion.anker || null, ...reiterZu(a.aktion.view, a.regel) }) : null;", "(a) => onGehZu({ view: a.aktion.view, anker: a.aktion.anker || null }) : null;"]),
  Object.freeze(["aufgaben.zahl\">{zahlOderStrich(offen)}</span> ", "aufgaben.zahl\">{offen}</span> "]),
  Object.freeze([" />{tt(leerSatz(\"Keine offenen Aufgaben.\"))}</p>}", " />{tt(\"Keine offenen Aufgaben.\")}</p>}"]),
  Object.freeze(["? (v, a, anker) => onGehZu({ view: v, anker: (zwillingEinsAn() ? anker : a) || null, ...reiterZu(v, a && a.regel) }) : ", "? (v, anker) => onGehZu({ view: v, anker: anker || null }) : "]),
]);
/** Les commits de h98 d'avant la réunion : la porte « Heute im Plan » (h99) n'y est pas encore. */
export const LAGE_APP_WAHR_VOR_PLAN = Object.freeze(LAGE_APP_WAHR.map((x) => Object.freeze(x.map((y) => y.replace("/>} plan={", "/>} messung")))));
