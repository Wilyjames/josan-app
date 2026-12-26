// 26.12.2026 (Z3, `netz:nicht_warten_1226`, STANDARD AUS) — DIE GLOCKE LIEGT AUF DEM GERÄT, BEVOR SIE LOSGEHT, UND DER GESTE WARTET NICHT AUF SIE.
// Gemessen (Tunnel, dann App geschlossen) : die « Abweichung » war gerettet, die Glocke an die Qualitätsstelle nicht. Die Warteschlange (warteschlange.js) merkte sich
// eine Glocke erst, wenn das Senden GESCHEITERT war ; im Funkloch dauert das 30 s (schon die Frage nach den Empfängern), und so lange blieb auch der Dialog offen.
// Jetzt : merken, senden, vergessen. Nach WARTE_MS hat der Geste seine Hand zurück, das Senden läuft weiter. Scheitert es am Netz, bleibt die vorgemerkte liegen, so wie
// der Geste sie schrieb : beim Nachspielen fragt sie neu nach den Empfängern (gemessen, Panne ohne Netz : nur der Fuhrpark läutete, die zweite Person nicht). Eine
// Abweisung des Servers wird nie wiederholt. Ohne eigene Kennung bekommt sie hier eine : glocke_senden ist über sie idempotent.
// Banc : __tests__/vorab-depot-1226.test.js
export const WARTE_MS = 800;
/** Reist mit jeder Kopie der Glocke ({ ...n }), aber nie in den Speicher oder ins Netz : « sie liegt schon in der Warteschlange ». */
export const VORGEMERKT = Symbol("vorgemerkt");
export const ERFUNDENE_ID = /^nx-\d+-/;
export function vorabAnbringen(repo, { an, uid, merken, weg, kennung, nachher = () => {}, gehen = () => () => {}, warteMs = WARTE_MS }) {
  const roh = { sende: repo.sende, sendeAlle: repo.sendeAlle };
  const huelle = (name, alsListe, zurueck) => {
    repo[name] = function (...a) {   // AUS : der Aufruf von gestern, ohne eine Runde mehr
      const lot = an() ? alsListe(a[0]).filter(Boolean) : [];
      return lot.length && lot.every((n) => n.an) ? vorab.call(this, lot, a) : roh[name].apply(this, a);
    };
    async function vorab(lot, a) {
      const ms = lot.map((n) => ({ ...(n.id ? n : kennung(n)), [VORGEMERKT]: true }));
      let marke = null; try { marke = merken(await uid(), ms); } catch { marke = null; }
      if (!marke) return roh[name].apply(this, a);
      const lauf = Promise.resolve(roh[name].call(this, zurueck(ms))).then((r) => { weg(marke); return r; },
        (e) => { const bleibt = !!(e && (e.vorlaeufig || e.pausiert)); weg(marke, bleibt); if (bleibt) nachher(); throw e; });
      if (lot.some((n) => n.prioritaet === "kritisch")) return lauf;   // Notfall : der Aufrufer braucht die Antwort (wer wurde erreicht)
      let uhr = null, ab = null; const frei = new Promise((ok) => { const los = () => ok(zurueck(ms)); uhr = setTimeout(los, warteMs); ab = gehen(los); });
      try { return await Promise.race([lauf, frei]); } finally { clearTimeout(uhr); ab(); lauf.catch((e) => console.warn("[notifications] Glocke", e && e.message)); }
    }
  };
  huelle("sende", (n) => [n], (l) => l[0]); huelle("sendeAlle", (l) => (Array.isArray(l) ? l : []), (l) => l);
  return roh;
}
