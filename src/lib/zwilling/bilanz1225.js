// JUMEAU-2 (25.12.2026) · V3 du dossier : tous les mêmes d'un coup, et ce qui reste. PUR.
const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v == null ? "" : v).replace(/\s+/gu, " ").trim();
/** La raison d'une porte, en deux mots, là où elle est connue ; sinon « offen ». L'ordre compte. */
const KURZ = [[/keine?n? (?:Person mit )?(?:Zugang|Konto)|ohne (?:Zugang|Konto)/iu, "ohne Konto"], [/schon (?:heute )?(?:erinnert|gefragt|angefordert)/iu, "schon gefragt"], [/schon (?:erledigt|da|zugesagt|geantwortet|geschlossen)|inzwischen (?:da|geregelt)|gibt es nicht mehr/iu, "nicht mehr offen"], [/Profil darf|kein Recht/iu, "nicht dein Recht"], [/nicht gelesen|Keine Verbindung|nicht geantwortet/iu, "nicht gelesen"]];
/**
 * V3 : ce qui a été fait et ce qui reste, en une ligne : « 17 erinnert, 2 ohne Konto ». `stand` : le résultat d'ausfuehren ({ getan, nicht, worte }).
 * → { satz, offen: [{ grund, wort, dinge: [id] }] } ; compte les choses, jamais les personnes.
 */
export function bilanz(stand) {
  const zaehl = new Map(), offen = new Map(), worte = (stand && stand.worte) || {};
  for (const id of L(stand && stand.getan)) { const w = txt(worte[id]).replace(/[.!]$/u, "") || "gemacht"; zaehl.set(w, (zaehl.get(w) || 0) + 1); }
  for (const [id, g] of L(stand && stand.nicht)) { const grund = txt(g) || "Nicht geändert.", o = offen.get(grund) || { grund, wort: (KURZ.find(([re]) => re.test(grund)) || [])[1] || "offen", dinge: [] }; o.dinge.push(id); offen.set(grund, o); }
  const rest = new Map(); for (const o of offen.values()) rest.set(o.wort, (rest.get(o.wort) || 0) + o.dinge.length);
  return { satz: [...zaehl, ...rest].map(([w, n]) => `${n.toLocaleString("de-DE")} ${w}`).join(", "), offen: [...offen.values()] };
}
