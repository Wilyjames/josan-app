// ============================================================
//  24.12.2026 · T5 (ORDRE DU CHEF, 15:47 ; SMART-ZWILLING-TIEF-1224) — « Das hat der Zwilling heute allein erledigt. »
//  PUR. Aucun second compte : les traces sont celles de la ville (plan1222/ville-autopilot/spuren.js, spurenVon), donc le
//  moteur du Netz ET les ordres des sept domaines, en une seule forme. Ici on ne garde que le jour de Berlin de `jetzt`.
//   · allein     : exécuté sans « Ja » d'un humain (Netz : par le moteur ; ordre : niveau 4) ;
//   · nachJa     : exécuté après un « Ja » ;
//   · angekuendigt : annoncé, l'Einspruch est encore possible (quel que soit le jour de l'annonce) ;
//   · zurueck    : repris par un humain aujourd'hui ;  · fehler : pas réussi aujourd'hui (rien n'est compté comme fait).
//  Lohn : jamais nommé (spurenVon le compte à part). Une source non lue est dite, jamais comptée 0.
// ============================================================
import { spurenVon, amTag } from "../planspiel1215/host/plan1222/ville-autopilot/spuren.js";
import { tagIso, uhrDe } from "../planspiel1215/host/plan1222/motor/_form.js";
import { NICHT_GESCHRIEBEN_TEXTE } from "../zwillingNacht/ersatzTun.js";

export const BERICHT_VERTRAG = "zwilling-bericht-1224/1";
const n = (k, eins, viele) => `${k} ${k === 1 ? eins : viele}`;

/** T5 lot 6 : un ordre pas réussi peut porter une phrase FIXE, sans nom (« Nichts geschrieben: … »). Elle seule est répétée ; tout autre texte d'un ordre reste non lu. */
function festeSaetze(q) {
  const m = new Map();
  for (const a of Array.isArray(q && q.auftraege) ? q.auftraege : []) { const t = a && a.status === "fehler" && a.ergebnis && typeof a.ergebnis === "object" ? a.ergebnis.text : null; if (typeof t === "string" && NICHT_GESCHRIEBEN_TEXTE.includes(t)) m.set(`auftrag:${a.id}`, t); }
  return m;
}
/** « bis » : l'heure ; un autre jour que `tag` : la date devant (« Einspruch bis 21:15 Uhr » à 21:15 voulait dire demain). */
const bisText = (ms, tag) => { const t = tagIso(ms); return `${t === tag ? "" : `${t.slice(8, 10)}.${t.slice(5, 7)}., `}${uhrDe(ms)} Uhr`; };
function zeile(s, name, tag) {
  const titel = (s.name && name(s.name)) || "Ablauf ohne Namen";
  return { id: s.id, von: s.von, um: s.zeit == null ? "" : `${uhrDe(s.zeit)} Uhr`, name: titel, was: [s.was === "Auftrag" ? "" : s.was, s.schritt].filter(Boolean).map((x) => name(x)).filter((x, i, l) => x !== titel && l.indexOf(x) === i).join(" · "),   // « Auftrag » seul ne dit rien
    art: s.art === "getan" ? (s.nachJa ? "nachJa" : "allein") : s.art === "wartet" ? "angekuendigt" : s.art === "korrigiert" ? "zurueck" : "fehler",
    ergebnis: s.art === "getan" && s.ergebnis ? s.ergebnis.wort : s.grund || "", geprueft: !!(s.ergebnis && s.ergebnis.geprueft), bis: s.art === "wartet" && s.bis != null ? bisText(s.bis, tag) : "" };
}

/** → { gelesen, tag, allein, nachJa, angekuendigt, zurueck, fehler (listes de lignes), lohn, gekuerzt, nichtGelesen } */
/* `name` : le titre du catalogue (celui du code) → la phrase du bureau, donnée par lesen.js, chargée à la lecture seulement (87 Ko de titres hors de l'ouverture) */
export function berichtVon(q = {}, { jetzt, name = (t) => t } = {}) {
  const r = spurenVon(q, { jetzt }), tag = tagIso(jetzt);
  if (!r.spuren) return { vertrag: BERICHT_VERTRAG, gelesen: false, tag, nichtGelesen: r.nichtGelesen.map((x) => x.name) };
  const fest = festeSaetze(q), mitSatz = (s) => { const z = zeile(s, name, tag), t = z.art === "fehler" ? fest.get(s.id) : null; return t ? { ...z, ergebnis: t } : z; };
  const heute = r.spuren.filter((s) => amTag(s, tag)), von = (f) => heute.filter(f).map(mitSatz);
  return { vertrag: BERICHT_VERTRAG, gelesen: true, tag,
    allein: von((s) => s.art === "getan" && !s.nachJa), nachJa: von((s) => s.art === "getan" && s.nachJa),
    angekuendigt: r.spuren.filter((s) => s.art === "wartet" && !s.vorbei).map((s) => zeile(s, name, tag)),
    zurueck: von((s) => s.art === "korrigiert"), fehler: von((s) => s.art === "fehler" || s.art === "steckt"),
    lohn: r.lohn > 0, gekuerzt: r.gekuerzt, netzRecht: q.netzRecht === true, nichtGelesen: r.nichtGelesen.map((x) => x.name) };
}

/** La phrase de la Lage. Rien lu : null (la ligne ne se montre pas). */
export function berichtSatz(b) {
  if (!b || !b.gelesen) return null;
  const a = b.allein.length, t = [a ? `Wily hat heute ${n(a, "Schritt", "Schritte")} allein erledigt.` : "Wily hat heute noch nichts allein erledigt."];
  if (b.nachJa.length) t.push(`${n(b.nachJa.length, "weiterer", "weitere")} nach einem Ja.`);
  if (b.angekuendigt.length) t.push(`${b.angekuendigt.length === 1 ? "1 ist angekündigt" : `${b.angekuendigt.length} sind angekündigt`}, Einspruch ist noch möglich.`);
  if (b.zurueck.length) t.push(`${b.zurueck.length === 1 ? "1 wurde" : `${b.zurueck.length} wurden`} zurückgenommen.`);
  if (b.fehler.length) t.push(`${b.fehler.length === 1 ? "1 ist" : `${b.fehler.length} sind`} nicht gelungen.`);
  return t.join(" ");
}

const GRUPPEN = [["angekuendigt", "Angekündigt"], ["fehler", "Nicht gelungen"], ["allein", "Allein erledigt"], ["nachJa", "Nach einem Ja erledigt"], ["zurueck", "Zurückgenommen"]];
/** Les lignes que l'œil ne peut pas distinguer n'en font qu'une, avec leur nombre (`mal`). La phrase et les nombres comptent toujours chaque pas. */
function gleicheZusammen(l) {
  const m = new Map();
  for (const z of l) { const k = [z.name, z.was, z.ergebnis, z.um, z.bis].join("|"), da = m.get(k); if (da) da.mal += 1; else m.set(k, { ...z, mal: 1 }); }
  return [...m.values()];
}
/** Ce que l'écran montre : la phrase, les groupes non vides, le pied (ce qui n'est pas lu, ce qui n'est pas listé). */
export function berichtSicht(b) {
  const satz = berichtSatz(b);
  if (!satz) return null;
  const gruppen = GRUPPEN.map(([k, titel]) => ({ k, titel, zeilen: gleicheZusammen(b[k]) })).filter((g) => g.zeilen.length);
  const fuss = [];
  // MA-TELEFON, 24.12. : « Verlauf des Netzes (liest nur die Leitung) » ne se comprenait pas → ce qui manque, et qui peut le lire
  const nurLeitung = b.nichtGelesen.filter((x) => /^Verlauf des Netzes/.test(x)), rest = b.nichtGelesen.filter((x) => !nurLeitung.includes(x));
  if (nurLeitung.length) fuss.push(`Die Schritte in den Abläufen fehlen hier: ${b.netzRecht ? "Sie waren gerade nicht lesbar." : "Dafür braucht man den Vollzugriff."}`);
  if (rest.length) fuss.push(`Nicht gelesen: ${rest.join(", ")}.`);
  if (b.gekuerzt) fuss.push("Die ältesten Aufträge sind nicht gelesen.");
  if (b.lohn) fuss.push("Schritte der Lohnabrechnung sind hier nicht aufgeführt.");
  return { satz, tag: b.tag, gruppen, fuss: fuss.join(" "), zahl: { allein: b.allein.length, nachJa: b.nachJa.length, angekuendigt: b.angekuendigt.length, zurueck: b.zurueck.length, fehler: b.fehler.length } };
}
