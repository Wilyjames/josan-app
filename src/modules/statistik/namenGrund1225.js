// ============================================================
//  25.12.2026 (COORD : « unbekannt, was für eine Person ist das ? ») — ein Name steht im Plan, hat Stunden, und weder das Personal noch die Ausgetretenen kennen ihn.
//   schreibweise : fast derselbe Name wie genau EINE bekannte Person (Vor- und Nachname vertauscht, ein Tippfehler, nur der Nachname) ;
//   geloescht    : die Zelle trägt die Nummer einer Person, die es nicht mehr gibt ; sie wurde ohne Austritt entfernt ;
//   firma        : eine Firma oder ein Subunternehmer ; ihre Kosten kommen mit der Rechnung, nicht aus dem Lohn ;
//   platzhalter  : « N.N. », « offen », « ? » : noch niemand ; unbekannt : nichts davon, nie im Personal angelegt.
//  Was sicher ist (andere Ordnung, unvollständig, genau eine Person), findet die Rechnung schon selbst (lib/namenAusPlan1225.js) ; hier bleibt, was ein Mensch sagen muss, mit seinem Knopf (zwilling/loesen/u-lohn-schritte.js). PUR.
// ============================================================
import { austritte } from "../../lib/stammdaten.js"; import { abstand } from "../material/namenZuordnung.js"; import { platt, namensTeile } from "../../lib/namenAusPlan1225.js";

export const NAMEN_GRUENDE = Object.freeze(["schreibweise", "geloescht", "firma", "platzhalter", "unbekannt"]);
const teile = namensTeile;
const FIRMA = /\b(?:gmbh|ug|kg|ag|ohg|gbr|ltd|firma|subunternehm\w*|nachunternehm\w*|fremdfirma|leiharbeit\w*|zeitarbeit\w*)\b|^sub(?: \d+)?$/, PLATZ = /^(?:n ?n|offen|frei|tbd|unbekannt|ersatz|person ?\d*|ma ?\d+|x+|\d+)?$/;

/** Dieselben Wörter in anderer Ordnung, ein Buchstabe je Wort (ab fünf Buchstaben), oder nur ein Teil des Namens (ab vier). */
export function namenNah(a, b) {
  if (!a.length || !b.length) return false;
  if (a.length === b.length) return a.every((x, i) => x === b[i] || (Math.min(x.length, b[i].length) >= 5 && abstand(x, b[i]) <= 1));
  const [k, g] = a.length < b.length ? [a, b] : [b, a]; return k.every((x) => x.length >= 4 && g.includes(x));
}

/** → { grund, wie } ; `wie` : der bekannte Name, nur bei « schreibweise ». `maId` : die Nummer in der Zelle des Plans. */
export function namenGrund(sd, name, maId = null) {
  const t = teile(name), wort = platt(name).replace(/[^a-z0-9]+/g, " ").trim(), leben = ((sd && sd.mitarbeiter) || []).filter((m) => m && m.name), weg = Object.entries(austritte(sd)).filter(([, e]) => e && e.name);
  if (FIRMA.test(wort)) return { grund: "firma", wie: null };
  const da = [...new Set([...leben.map((m) => m.name), ...weg.map(([, e]) => e.name)].filter((n) => namenNah(t, teile(n))))];
  if (da.length === 1) return { grund: "schreibweise", wie: da[0] };
  if (PLATZ.test(wort)) return { grund: "platzhalter", wie: null };
  if (maId && !leben.some((m) => m.id === maId) && !weg.some(([id]) => id === maId)) return { grund: "geloescht", wie: null };
  return { grund: "unbekannt", wie: null };
}
/** Der Satz in der Zeile der Statistik. */
export const namenGrundWort = ({ grund, wie }) => (grund === "schreibweise" ? `im Plan anders geschrieben als ${wie}` : grund === "geloescht" ? "ohne Austritt aus dem Personal gelöscht" : grund === "firma" ? "eine Firma, ihre Kosten kommen mit der Rechnung" : grund === "platzhalter" ? "ein Platzhalter im Plan, keine Person" : "nie im Personal angelegt");
