// Wily · eine Telefonnummer in einer Antwort lässt sich antippen (MA-3, 24.12.2026). Nur die Form einer deutschen Nummer (+49 … oder 0…, 7 bis 15 Ziffern) ;
// ein Datum, eine Uhrzeit, ein Betrag, eine Nummer mit führenden Nullen bleiben Text. Ohne Rückschau im Muster : ältere iPhones laden die App sonst nicht.
const NUMMER = /(^|[^\d.,:+])((?:\+49|0) ?[1-9](?:[ /-]?\d){5,13})(?!\d|[.,:]\d)/g;

/** Der Text, mit jeder Telefonnummer als Verweis `tel:`. Ohne Nummer : der Text selbst, unverändert. */
export function mitTelefon(text) {
  const s = typeof text === "string" ? text : ""; if (!s) return text;
  const teile = []; let ende = 0;
  for (const m of s.matchAll(NUMMER)) {
    const ab = m.index + m[1].length; if (ab > ende) teile.push(s.slice(ende, ab));
    teile.push(<a key={ab} href={`tel:${m[2].replace(/[^\d+]/g, "")}`} style={{ color: "inherit", textDecoration: "underline" }}>{m[2]}</a>); ende = ab + m[2].length;
  }
  if (!teile.length) return text;
  if (ende < s.length) teile.push(s.slice(ende));
  return teile;
}
