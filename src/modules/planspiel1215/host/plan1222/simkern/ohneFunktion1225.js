// JUMEAU-1 (25.12.2026, trouvé par SMART-2) — WER WEDER DIE FUNKTION NOCH EINEN TITEL DAFÜR HAT, WIRD NIE ALS ERSATZ VORGESCHLAGEN.
//  Dieselbe Regel wie in der App (verwaltung/sperreFrage1223.js#ohneFunktionUndTitel, zwillingFolgen/ersatzLoesen.js), unter demselben Schlüssel :
//  Stadt und App nennen dieselbe Person. Ein abgelaufener oder fehlender Schein allein schließt niemanden aus ; wer schon im Plan steht, bleibt stehen.
//  Die App markiert beim Lesen der Welt (sie kennt Stammdaten und Zuordnung der Verwaltung), der Rechenkern auf der Seite liest nur die Marke. PUR, ohne Lohn.
import { funktionsCode, mitStandardFunktion } from "../../../../../lib/funktionen.js";
import { schalterAn } from "../../../../../lib/schalterKarte.js";
import { mitSipo425 } from "../../../../verwaltung/sipo425.js";

const L = (x) => (Array.isArray(x) ? x : []), an = () => { try { return schalterAn("zwilling:dossier_1225") === true; } catch { return false; } };
/** Die Funktionen einer Person wie verwaltung/logic.js#funktionenWirksam : Zuordnung der Verwaltung, sonst die Karte ; nichts eingetragen : Helfer. */
const traegt = (ma, je) => new Set(mitStandardFunktion(mitSipo425((je || {})[ma.id] || ma.funktionen || [])).map(funktionsCode).filter(Boolean));

/** Setzt `ohneFunktion: [Zeiten]` an jede Funktion, für die diese Person weder die Funktion noch einen Titel hat. Schlüssel aus : die Welt bleibt dasselbe Objekt. */
export function ohneFunktionMarken(welt, stand) {
  if (!an() || !welt || !welt.personal) return welt;
  const leute = new Map(L(stand && stand.sd && stand.sd.mitarbeiter).filter((m) => m && m.id != null).map((m) => [String(m.id), m])); let neu = false;
  const ressourcen = L(welt.personal.ressourcen).map((r) => {
    const f = r && r.eigenschaften && r.eigenschaften.funktionen, ma = f && leute.get(String(r.id)); if (!ma || !Object.values(f).some((q) => L(q && q.ohneTitel).length)) return r;
    const hat = traegt(ma, stand.maFunktionen), weg = Object.entries(f).filter(([c, q]) => L(q && q.ohneTitel).length && !hat.has(funktionsCode(c))); if (!weg.length) return r;
    neu = true; return { ...r, eigenschaften: { ...r.eigenschaften, funktionen: { ...f, ...Object.fromEntries(weg.map(([c, q]) => [c, { ...q, ohneFunktion: q.ohneTitel }])) } } };
  });
  return neu ? { ...welt, personal: { ...welt.personal, ressourcen } } : welt;
}

const CODE = "FUNKTION_FEHLT", TEXT = "hat die Funktion nicht und keinen Nachweis dafür";
/** Im Rechenkern : (Schicht, Funktion, Kandidaten) → Kandidaten ; wer markiert ist, ist nicht zulässig, mit seinem Grund. */
export function ohneFunktionFiltern(ressourcen, engagements) {
  const je = new Map(); for (const r of L(ressourcen)) for (const [c, q] of Object.entries((r && r.eigenschaften && r.eigenschaften.funktionen) || {})) if (L(q && q.ohneFunktion).length) je.set(`${r.id}|${c}`, q.ohneFunktion);
  if (!je.size) return (_id, _f, l) => l;
  const von = new Map(L(engagements).map((e) => [e.engagementId, e.segment.von]));
  return (id, f, l) => L(l).map((k) => (k.zulaessig && L(je.get(`${k.ressourceId}|${f}`)).some((s) => s.von <= von.get(id) && von.get(id) < s.bis) ? { ...k, zulaessig: false, sicher: false, gruende: [CODE], text: TEXT } : k));
}
