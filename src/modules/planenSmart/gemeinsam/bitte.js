// ============================================================
//  S6-PLANEN — « JOSAN FRAGT NACH » : une demande par personne, avec SES Schichten et rien d'autre. PUR (l'heure est passée).
//  Rien ne part d'ici : l'écran montre le texte, une personne clique, et la porte existante des Anforderungen envoie
//  (modules/anforderungen : délai obligatoire, réponse suivie, relances ; le serveur juge le droit).
//  Type du serveur « erinnerung » : il ne coche rien à la place de la personne, elle répond dans son écran habituel.
//  La même demande, le même jour, a la même id : un double clic ne demande pas deux fois.
// ============================================================
import { antwortFehlt, mitZweiterFrage } from "../../../lib/assistent/antwortFehlt.js";
import { kurzHash } from "../../zwillingZustand/kurzHash.js";
import { schichtSegment, berlinTeile, berlinMinuten, plusTage } from "../../v2/kern/zeit.js";

export const BITTE = Object.freeze({
  ist: { kurz: "ist", titel: "Ist-Zeiten anfordern", text: "Bitte trage deine Arbeitszeiten ein:" },
  bestaetigung: { kurz: "bst", titel: "An Bestätigung erinnern", text: "Bitte bestätige diese Schichten:", ohne: "Bitte bestätige deine offenen Schichten im Plan." },
  abweichung: { kurz: "abw", titel: "Nach den Zeiten fragen", text: "Deine Arbeitszeit ist hier anders als geplant. Bitte prüf sie und sag Bescheid, wenn etwas nicht stimmt:" },
  beleg: { kurz: "tank", titel: "Belege anfordern", text: "Bitte schick den fehlenden Tankbeleg.", typ: "tankbeleg_anfordern" },
  nachweis: { kurz: "nw", titel: "Nachweis anfordern", typ: "dokument_anfordern", kopf: "Wily fragt jede Person einzeln, nur nach ihren eigenen Nachweisen. Frist" },
  einspringen: { kurz: "ein", titel: "Fragen, wer einspringen kann", typ: "verfuegbarkeit_abfragen", kopf: "Wily fragt nur, ob jemand kann. Eingeteilt wird dadurch niemand. Antwort bis" },
});
export const datumDe = (iso) => { const [y, m, d] = String(iso || "").slice(0, 10).split("-"); return d ? `${d}.${m}.${y}` : ""; };
const rein = (s) => String(s == null ? "" : s).trim();

/** « heute + 1, 18:00 Uhr » de Berlin, en ISO : le délai proposé, dit à l'écran. */
export function fristVorschlag(jetztMs) {
  const morgen = plusTage(berlinTeile(Math.floor(jetztMs / 60000)).tag, 1);
  return { iso: new Date(berlinMinuten(morgen, "18:00") * 60000).toISOString(), text: `${datumDe(morgen)}, 18:00 Uhr` };
}

/** Ein Nachweis : sein Name, soweit er genannt werden darf ; ein medizinischer heißt nur « Nachweis ». Mehrere : ihre Zahl vorn, die Namen darunter. */
function nachweisDetails(p) {
  const n = (p.sachen || []).map(rein).filter(Boolean), mehr = p.mehr || 0, alle = n.length + mehr, zeilen = [...n, ...(mehr ? [mehr === 1 ? "1 Nachweis, den du in deinem Profil siehst" : `${mehr} Nachweise, die du in deinem Profil siehst`] : [])];
  return { kennung: kurzHash(zeilen.join("|")).slice(0, 8), details: { dokument: (alle > 1 ? `${alle} Nachweise` : n[0] || "Nachweis").slice(0, 120),
    text: alle > 1 ? `Bitte schick diese Nachweise. Unter „Profil“ kannst du sie hochladen.\n${zeilen.join("\n")}` : `Bitte schick diesen Nachweis. Unter „Profil“ ${n.length ? "kannst du ihn hochladen" : "siehst du, welcher fehlt, und kannst ihn hochladen"}.` } };
}

const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const minutenVon = (iso) => berlinMinuten(String(iso).slice(0, 10), String(iso).slice(11, 16));
/** Die Antwort muss vor der Schicht da sein : zwei Stunden vorher, spätestens morgen 18 Uhr ; wird es knapp, die halbe Zeit bis zum Beginn. Schon begonnen : null. */
export function fristEinspringen(beginn, jetztMs) {
  const jetzt = jetztMs / 60000, start = minutenVon(beginn); if (!(start - jetzt >= 30)) return null;
  const bis = Math.floor(Math.min(Date.parse(fristVorschlag(jetztMs).iso) / 60000, start - jetzt > 180 ? start - 120 : jetzt + (start - jetzt) / 2)), t = berlinTeile(bis);
  return { iso: new Date(bis * 60000).toISOString(), text: `${datumDe(t.tag)}, ${t.uhr} Uhr` };
}
const einspringenText = (x) => { const tag = String(x.beginn).slice(0, 10); return `Kannst du am ${WT[new Date(`${tag}T12:00:00Z`).getUTCDay()]} ${datumDe(tag)} ab ${String(x.beginn).slice(11, 16)} Uhr in ${rein(x.baustelle)}${x.funktion ? ` als ${rein(x.funktion)}` : ""} einspringen?\nDas ist nur eine Frage. Eingeteilt bist du erst, wenn die Schicht in deinem Plan steht.`; };

/** personen : [{ maId, name, schichten: [{ datum, baustelle }] }] (Nachweis : { maId, name, sachen, mehr }) → une demande par personne ; sans maId : à part, jamais perdue. */
export function bittenBauen({ art, personen = [], jetztMs }) {
  const B = BITTE[art], schicht = art === "einspringen" ? (personen.find((p) => p && p.schicht) || {}).schicht : null, frist = schicht ? fristEinspringen(schicht.beginn, jetztMs) : fristVorschlag(jetztMs), heute = berlinTeile(Math.floor(jetztMs / 60000)).tag.replaceAll("-", "");
  if (!frist) return { bitten: [], ohneAkte: [], frist: null };
  const ohneAkte = personen.filter((p) => p && !rein(p.maId)).map((p) => rein(p.name));
  const bitten = personen.filter((p) => p && rein(p.maId)).map((p) => {
    const l = [...(p.schichten || [])].sort((a, b) => String(a.datum).localeCompare(String(b.datum))), zeilen = [...new Set(l.map((s) => [datumDe(s.datum), rein(s.baustelle)].filter(Boolean).join(" · ")))];
    const nw = art === "nachweis" ? nachweisDetails(p) : null, erste = nw ? nw.kennung : schicht ? kurzHash(schicht.key).slice(0, 8) : l[0] ? String(l[0].datum).slice(0, 10).replaceAll("-", "") : "0";
    return { name: rein(p.name), id: `josan-${B.kurz}-${heute}-${erste}-${rein(p.maId).replace(/[^A-Za-z0-9._:-]/g, "")}`.slice(0, 80), typ: B.typ || "erinnerung", frist: frist.iso, an: [`ma:${rein(p.maId)}`],
      details: nw ? nw.details : schicht ? { text: einspringenText(schicht), bezug: { schicht: schicht.key, baustelle: rein(schicht.baustelle), datum: String(schicht.beginn).slice(0, 10) } } : { text: zeilen.length ? `${B.text}\n${zeilen.join("\n")}` : B.ohne || B.text } };
  });
  return { bitten, ohneAkte, frist };
}

/** Envoie l'une après l'autre ; ce qui échoue est nommé. → { gesendet:[name], schon:[name], ohneKonto:[name], fehler:[{name, text}], unklar:[name] : keine Antwort vom Server } */
export async function bittenSenden(bitten, stellen) {
  const r = { gesendet: [], schon: [], ohneKonto: [], fehler: [], unklar: [] };
  for (const { name, ...a } of bitten) {
    try {
      const x = await mitZweiterFrage(() => stellen(a));   // même id : le serveur ne demande pas deux fois
      if (x && Array.isArray(x.ohne_konto) && x.ohne_konto.length) r.ohneKonto.push(name);
      else (x && x.neu === false ? r.schon : r.gesendet).push(name);
    } catch (e) { const t = rein(e && e.message); if (antwortFehlt(e)) r.unklar.push(name); else if (/Kein Empfänger mit Konto/.test(t)) r.ohneKonto.push(name); else r.fehler.push({ name, text: t || "Nicht gesendet" }); }
  }
  return r;
}

/** La Schicht est-elle finie ? null quand son heure ne se lit pas : ni « offen », ni « gelaufen ». */
export function schichtVorbei(datum, von, bis, jetztMs) {
  try { return schichtSegment(datum, von, bis).bis * 60000 <= jetztMs; } catch { return null; }
}
