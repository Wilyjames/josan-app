// ============================================================
//  26.12.2026 · CSS-BUERO (ordre du Chef, 07:37 : « on doit mieux voir que c'est un Vorschlag ») — tant que personne n'a dit Ja, rien ne se dit comme déjà fait.
//  Les moteurs gardent leurs mots (« 1 Person springt ein »), d'autres les relisent ; seule la page qui propose passe par ici. PUR.
//  « 5 Personen springen ein, 1 Fahrzeug wechselt » → « 5 Personen könnten einspringen, 1 Fahrzeug würde wechseln ».
//  Sans « lookbehind » : un vieux iPhone ne lit pas le fichier entier s'il y en a un.
// ============================================================
const FEST = [
  [/(^|· )Übernimmt die Schicht(?!\p{L})/gu, "$1Würde die Schicht übernehmen"], [/keine andere Schicht wird verschoben/gu, "keine andere Schicht würde verschoben"],   // der Server beschreibt jede Person so (« Ersatz nach Wirkung »)
  [/(^|[^\p{L}])kommt ((?:die beste Person )?in den Wochenplan) und bekommt den Plan/gu, "$1käme $2 und bekäme den Plan"], [/(^|[^\p{L}])kommen in den Wochenplan und bekommen den Plan/gu, "$1kämen in den Wochenplan und bekämen den Plan"],
  [/(^|[^\p{L}])dazukommt, bekommt den Plan/gu, "$1dazukommt, bekäme den Plan"], [/Danach fehlt dort noch jemand/gu, "Danach würde dort noch jemand fehlen"], [/(^|\. )Im Wochenplan kommt dafür/gu, "$1Im Wochenplan käme dafür"],
  [/(\d+) Person spring(?:t|en) ein(?!\p{L})/gu, "$1 Person könnte einspringen"],
  [/(\d+) Personen spring(?:t|en) ein(?!\p{L})/gu, "$1 Personen könnten einspringen"],
  [/(\d+) Fahrzeug wechselt(?!\p{L})/gu, "$1 Fahrzeug würde wechseln"],
  [/(\d+) Fahrzeuge wechseln(?!\p{L})/gu, "$1 Fahrzeuge würden wechseln"],
  [/(^|[^\p{L}])springt( dort außerdem)? ein als ([^·;]+?)(?=$| ·|;)/gu, (_, v, d, als) => `${v}könnte${d || ""} als ${als} einspringen`],
  [/(^|[^\p{L}])springt( dort außerdem)? ein(?!\p{L})/gu, (_, v, d) => `${v}könnte${d || ""} einspringen`],
  [/(^|[^\p{L}])springen ein(?!\p{L})/gu, "$1könnten einspringen"],
  [/(^|[^\p{L}])kommt dazu(?!\p{L})/gu, "$1käme dazu"], [/(^|[^\p{L}])kommen dazu(?!\p{L})/gu, "$1kämen dazu"],
  [/^(.+?) übernimmt (.+?)(\.?)$/u, "$1 könnte $2 übernehmen$3"], [/^(?!.*Würde)(.+?) übernehmen (.+?)(\.?)$/u, "$1 könnten $2 übernehmen$3"],
  [/(^| )fährt bei ([^,.·]+?) mit(?!\p{L})/gu, "$1könnte bei $2 mitfahren"],
  [/^fährt (.+)$/u, "könnte $1 fahren"], [/ fährt$/u, " könnte fahren"],
  [/deckt alles(?!\p{L})/gu, "würde alles decken"], [/rettet einen Teil(?!\p{L})/gu, "würde einen Teil retten"],
  [/(^|[^\p{L}])ist alles besetzt/gu, "$1wäre alles besetzt"],
  [/(^|[^\p{L}])bleibt(?!\p{L})/gu, "$1bliebe"], [/(^|[^\p{L}])bleiben(?!\p{L})/gu, "$1blieben"],
];
export const alsVorschlag = (t) => FEST.reduce((s, [r, w]) => s.replace(r, w), t == null ? "" : String(t).trim());

export const PLAN_UNVERAENDERT = "Im Plan ist noch nichts geändert.";
/** Une absence est peut-être déjà inscrite : c'est l'Ersatz qui ne l'est pas. */
export const NICHTS_GETAN = "Es ist noch nichts gemacht.";
export const NICHT_EINGETRAGEN = "Es ist noch nichts eingetragen.";
