// 24.12.2026 (Z3) — DIE ZITIERTEN ZEILEN WERDEN AM INHALT GEFUNDEN, NICHT AN DER NUMMER.
//  Ein Zitat : [Datei, Nummer am Tag der Setzung, Text]. Die Nummer ist nur noch der Name des Zitats ; jeder Zug verschob sie.
//  Ein Text, der genau einmal vorkommt, ist ein Anker. Ein allgemeiner Text (`<div className="hint">`) wird zwischen seinen beiden Ankern
//  gesucht, am nächsten an seinem alten Abstand. Fehlt der Text, steht er nicht mehr dazwischen oder ändert sich die Reihenfolge : Fehler.
export function heutigeZeilen(text, paare, rel = "") {
  const z = text.split("\n"), je = new Map();
  for (const [n, s] of paare) je.set(n, [...(je.get(n) || []), s]);
  const alle = [...je].sort((a, b) => a[0] - b[0]).map(([n, s]) => ({ n, s, da: z.map((l, i) => (s.every((x) => l.includes(x)) ? i + 1 : 0)).filter(Boolean) }));
  const fehlt = alle.find((x) => !x.da.length); if (fehlt) throw new Error(`${rel}:${fehlt.n} : « ${fehlt.s.join(" » + « ")} » steht nicht mehr da`);
  const aus = new Map(alle.filter((x) => x.da.length === 1).map((x) => [x.n, x.da[0]]));
  let vorher = 0; for (const x of alle) { const h = aus.get(x.n); if (h === undefined) continue; if (h <= vorher) throw new Error(`${rel}:${x.n} : die Reihenfolge der zitierten Zeilen hat sich geändert`); vorher = h; }
  let letzte = 0, versatz = 0;
  alle.forEach((x, i) => {
    if (!aus.has(x.n)) {
      const danach = alle.slice(i + 1).find((y) => y.da.length === 1), bis = danach ? danach.da[0] : Infinity;
      // der nähere Anker gibt den Versatz : vor dem nächsten Anker steht eine Zeile oft mit ihm zusammen
      const ziel = x.n + (danach && danach.n - x.n < x.n - (i ? alle[i - 1].n : 0) ? danach.da[0] - danach.n : versatz);
      const da = x.da.filter((h) => h > letzte && h < bis).sort((a, b) => Math.abs(a - ziel) - Math.abs(b - ziel))[0];
      if (!da) throw new Error(`${rel}:${x.n} : « ${x.s.join(" » + « ")} » steht nicht mehr zwischen seinen Nachbarn`);
      aus.set(x.n, da);
    }
    letzte = aus.get(x.n); versatz = letzte - x.n;
  });
  return aus;
}
/** `hier(rel, n)` : die heutige Zeile des Zitats n. `lies` : liest eine Datei. */
export function zitateLesen(liste, lies) {
  const je = new Map(), aus = new Map();
  for (const [rel, n, s] of liste) je.set(rel, [...(je.get(rel) || []), [n, s]]);
  return (rel, n) => {
    if (!aus.has(rel)) aus.set(rel, heutigeZeilen(lies(rel), je.get(rel) || [], rel));
    const h = aus.get(rel).get(n); if (!h) throw new Error(`${rel}:${n} : kein Zitat`);
    return h;
  };
}
