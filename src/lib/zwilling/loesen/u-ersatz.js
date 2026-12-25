// ============================================================
//  DER ZWILLING LÖST · EINE PERSON FEHLT (ZWILLING-SMART-2, 24.12.2026 ; Chef 23:08) — `person`, `absage`, `doppelt`. PUR : die Knöpfe ; die Türen in u-ersatz-tueren.js.
//  Der volle Knopf nennt die beste Lösung beim Namen (« Ida Fantasius einsetzen »), daneben zwei andere Personen. Die Namen kommen von der Tür `ersatzWissen` (sie liest und rechnet nur) :
//  bis sie da ist, heißt der Knopf « Beste Lösung übernehmen » und tut schon dasselbe. `wissen` : der Name dieser Tür, für empfang.js (ausfuehren.js#wissenLesen).
// ============================================================
import { ENTSCHEIDET } from "../planungNur1225.js";
export const ERSATZ_TUER = Object.freeze({ WISSEN: "ersatzWissen", EINSETZEN: "ersatzEinsetzen", ZURUECK: "ersatzZurueck" });
const L = (x) => (Array.isArray(x) ? x : []), WISSEN = new Map(), k = (ursache, id) => `${ursache}|${id}`;
/** Was die Tür gerechnet hat : { [ding.id]: { wege: [{ kennung, namen, folgen, rest, schichten, bleibt? }], grund? } } ; null : alles vergessen. */
export function ersatzWissenSetzen(ursache, je) { if (!je) return WISSEN.clear(); for (const [id, w] of Object.entries(je)) WISSEN.set(k(ursache, id), w); }
export const wegVon = (ursache, id, i = 0) => { const w = WISSEN.get(k(ursache, id)); return (w && w.wege && w.wege[i]) || null; };
/** Was hinter den Knöpfen stand, ganz : inzwischen.js vergleicht es mit dem neu gelesenen Plan. */
export const wissenVon = (ursache, id) => WISSEN.get(k(ursache, id)) || null;
const grundVon = (ursache, id) => { const w = WISSEN.get(k(ursache, id)); return (w && w.grund) || ""; };
/** Gerechnet, und kein Weg : der eine Grund für alle Dinge, vor dem Druck zu lesen (« Die Schicht … läuft schon seit 08:00 … », « Dafür ist gerade niemand frei. »). Verschiedene Gründe oder keiner : "". */
export function ersatzGrund(ursache, dinge) {
  const l = [...new Set((dinge || []).map((d) => grundVon(ursache, d.id)))], g = l.length === 1 ? l[0] : ""; if (/ läuft (?:schon )?seit | ist seit \d\d:\d\d vorbei|niemand frei/.test(g)) return g;
  return /fehlt niemand mehr/.test(g) && ["person", "absage"].includes(ursache) ? g : "";
}
/** Sonst zählt der Rest doppelt : die erste Person behält im Plan die ganze Schicht (COORD, 25.12.). */
export const ENDE_ERFASSEN = "Hat jemand die Schicht früher verlassen: bitte das wirkliche Ende dieser Person erfassen, sonst zählen die Stunden doppelt.";
/** Für die Aufgabe : die laufende Schicht mit dem, der jetzt frei ist (`rest`, ersatzLoesen.js) ; sonst "". */
export const ersatzRest = (ursache, dinge) => { const l = (dinge || []).map((d) => wissenVon(ursache, d.id)); return l.length && l.every((w) => w && w.rest === true) ? [...new Set(l.map((w) => w.grund)), ENDE_ERFASSEN].join("\n") : ""; };

const namen = (l) => (l.length < 2 ? l[0] || "" : l.length === 2 ? `${l[0]} und ${l[1]}` : `${l[0]} und ${l.length - 1} weitere`);
const satz = (w) => [w.bleibt ? "" : `${w.namen.length > 2 ? w.namen.join(", ") : namen(w.namen)} ${w.namen.length === 1 ? "kommt" : "kommen"} in den Wochenplan und ${w.namen.length === 1 ? "bekommt" : "bekommen"} den Plan.`, w.folgen.map((f) => `${f.replace(/\.$/, "")}.`).join(" "), w.bleibt ? "Wer neu dazukommt, bekommt den Plan." : "", w.rest ? (w.rest === 1 ? "Eine Schicht bleibt noch offen." : `${w.rest} Schichten bleiben noch offen.`) : ""].filter(Boolean).join(" ");
/** Wer nicht planen darf, liest den Vorschlag trotzdem : die Namen, und wer entscheidet. Nichts gerechnet, oder ein Weg fehlt : "". */
export function ersatzVorschlag(ursache, dinge) {
  const l = (dinge || []).map((d) => wissenVon(ursache, d.id)); if (!l.length || !l.every((w) => w && L(w.wege).length)) return "";
  const n = l.length === 1 ? [...new Set(l[0].wege.slice(0, 2).map((w) => w.namen.join(" und ")))].join(" oder ") : [...new Set(l.flatMap((w) => w.wege[0].namen))].join(", ");
  return `Vorschlag: ${n}. ${ENTSCHEIDET}`;
}
/** Steht die erste Schicht des Vorschlags schon heute an ? Dann gilt die Aufgabe heute. */
export const vorschlagTag = (ursache, dinge) => (dinge || []).flatMap((d) => L((wissenVon(ursache, d.id) || {}).wege).slice(0, 1).flatMap((w) => Object.values(w.tage || {}))).filter(Boolean).sort()[0] || "";
/** Meint eine Meldung (« offen », « Vor der Frist » …) eine leere Stelle im Plan ? Dann gehört sie der Einsatzleitung. */
export const planSache = (ursache, dinge) => ["person", "absage", "doppelt"].includes(ursache) || (MELDUNG.includes(ursache) && (dinge || []).length > 0 && dinge.every((d) => gemeint(ursache, d) && !!wegVon(ursache, d.id)));
const RECHT = ["plan"];
/** Eine Meldung oder eine Frist, hinter der eine leere Stelle im Plan steht : dieselben Knöpfe, jetzt schon, nicht erst zur Frist. */
const MELDUNG = Object.freeze(["termin", "offen", "spaet", "anders"]), POSTEN = /Posten ohne Person|für die niemand eingeteilt|Absage gemeldet|ohne Ersatz/i;
// « Anderer Grund » : dort liegen « … ist abwesend » und « Absage gemeldet » an einer Schicht, einer Person, einer Baustelle ; ob dort wirklich jemand fehlt, sagt erst die Rechnung (`grund` : dann kein Knopf)
const gemeint = (ursache, d) => !MELDUNG.includes(ursache) || POSTEN.test(d.name || "") || /:posten:|schirm:schicht:/.test(d.id) || (ursache === "anders" && /^(schicht|mitarbeiter|baustelle):/.test(d.id));
/** Mehrere Zeilen meinen oft dieselbe Schicht (die Schicht, ihre Baustelle, die Person) : gezählt werden die Schichten, sobald sie bekannt sind. */
const schichtenZahl = (ursache, dinge) => { const da = dinge.map((d) => wegVon(ursache, d.id)); return da.every(Boolean) ? new Set(da.flatMap((w) => w.schichten || [])).size : 0; };
/** Dossier (25.12., V1) : für mehrere Dinge zugleich die i-te Lösung des Motors ; `nr` sagt, welche Wege zusammen gerechnet sind, so ist niemand zweimal versprochen. Ein Ding, das dort nichts Eigenes hat, behält seine beste. */
const wegIn = (ursache, dinge, id, i) => { if (dinge.length === 1 || !i) return wegVon(ursache, id, i); const w = WISSEN.get(k(ursache, id)); return ((w && w.wege) || []).find((x) => (x.nr || []).includes(i)) || null; };
const gruppe = (ursache, dinge, i) => dinge.map((d) => wegIn(ursache, dinge, d.id, i)), alleNamen = (l) => [...new Set(l.filter(Boolean).flatMap((w) => w.namen))], sorte = (l) => l.map((w) => (w ? w.kennung : "")).join("~");
/** Mehrere Schichten : der Knopf nennt nur, wer anders ist als bei der besten Lösung (« Lieber Ida statt Hanno »), nicht noch einmal alle. */
const unterschied = (ursache, dinge, i) => { const b = alleNamen(gruppe(ursache, dinge, 0)), l = alleNamen(gruppe(ursache, dinge, i)), neu = l.filter((n) => !b.includes(n)), weg = b.filter((n) => !l.includes(n)); if (neu.length) return neu.length === 1 && weg.length === 1 ? `${neu[0]} statt ${weg[0]}` : namen(neu);
  // dieselben Leute, nur anders verteilt : die erste Schicht, die sich unterscheidet, mit ihrem Tag
  const x = gruppe(ursache, dinge, 0), y = gruppe(ursache, dinge, i), n = y.findIndex((w, j) => w && x[j] && w.kennung !== x[j].kennung), tag = n >= 0 && Object.values(y[n].tage || {})[0]; return n < 0 ? namen(l) : `${namen(y[n].namen)} statt ${namen(x[n].namen)}${tag ? ` am ${tag.slice(8, 10)}.${tag.slice(5, 7)}.` : ""}`; };
/** Die Alternative gilt nur, wenn sie für jedes lösbare Ding gerechnet ist und wirklich etwas anders verteilt. */
const gruppeGeht = (ursache, dinge, i) => { const best = gruppe(ursache, dinge, 0), l = gruppe(ursache, dinge, i); if (!l.some(Boolean) || best.some((w, n) => w && !l[n])) return false; const s = sorte(l); for (let n = 0; n < i; n += 1) if (sorte(gruppe(ursache, dinge, n)) === s) return false; return true; };
/** Die Wege hinter einem Knopf (für Wirkung und Frist im Dossier) ; keiner : []. */
export const wegeHinter = (ursache, loesung, dinge) => { const m = /-(?:beste-loesung|loesung-(\d))$/.exec(loesung); return m ? gruppe(ursache, dinge, m[1] ? Number(m[1]) - 1 : 0).filter(Boolean) : []; };
/** Combien de Schichten sont ouvertes en tout, aussi celles où personne n'est libre ; 0 : pas calculé. */
export const offenGesamt = (ursache, dinge) => new Set(dinge.flatMap((d) => (WISSEN.get(k(ursache, d.id)) || {}).ids || [])).size;
const args = (ursache, i = 0) => (dinge) => ({ ursache, dinge: dinge.map((d) => ({ id: d.id, ...(d.name ? { name: d.name } : {}), ...(d.tag ? { tag: d.tag } : {}), ...(wegIn(ursache, dinge, d.id, i) ? { kennung: wegIn(ursache, dinge, d.id, i).kennung } : {}) })) });

const beste = (ursache) => ({ id: `${ursache}-beste-loesung`, ursache, lernwort: "die beste Lösung", haupt: true, einzeln: true, recht: RECHT, wissen: ERSATZ_TUER.WISSEN, porte: ERSATZ_TUER.EINSETZEN, args: args(ursache),
  kurz: (n, dinge) => { const w = n === 1 && wegVon(ursache, dinge[0].id); return w ? (w.namen.length === 1 ? `${w.namen[0].split(" ")[0]} einsetzen` : `${w.namen.length} einsetzen`) : "Ersatz holen"; },
  // die Tür hat gerechnet und niemanden gefunden : kein Knopf, der nichts tun kann ; « Aufgabe an … » bleibt
  passt: (d) => gemeint(ursache, d) && !grundVon(ursache, d.id),
  knopf: (n, dinge) => { const z = schichtenZahl(ursache, dinge); if (n > 1 && z !== 1) return !z ? "Beste Lösungen übernehmen" : z !== n || dinge.some((d) => wegVon(ursache, d.id).rest) ? `Beste Lösung für ${z.toLocaleString("de-DE")} Schichten übernehmen` : `Beste Lösung für alle ${n.toLocaleString("de-DE")} übernehmen`;   // « alle 6 » erst, wenn es gerechnet ist (JUMEAU-1, 25.12. : versprochen 6, gesetzt 1)
    const w = wegVon(ursache, dinge[0].id); return w ? `${namen(w.namen)} einsetzen` : "Beste Lösung übernehmen"; },
  wirkung: (n, dinge) => { const da = dinge.map((d) => wegVon(ursache, d.id)).filter(Boolean); if (n === 1 && da.length) return satz(da[0]);
    const wer = [...new Set(da.flatMap((w) => w.namen))]; return da.length === n && wer.length ? `${namen(wer.length > 3 ? wer : [wer.slice(0, -1).join(", "), wer.at(-1)].filter(Boolean))} ${wer.length === 1 ? "kommt" : "kommen"} in den Wochenplan und ${wer.length === 1 ? "bekommt" : "bekommen"} den Plan.${[...new Set(da.flatMap((w) => w.folgen))].filter((f) => !/^Fahrzeug /.test(f)).map((f) => ` ${f.replace(/\.$/, "")}.`).join("")}${da.some((w) => w.rest) ? " Danach fehlt dort noch jemand." : ""}` : n === 1 ? "Die beste freie Person kommt in den Wochenplan und bekommt den Plan." : "Wo jemand frei ist, kommt die beste Person in den Wochenplan und bekommt den Plan. Was offen bleibt, steht danach hier."; } });
const andere = (ursache, i) => ({ id: `${ursache}-loesung-${i + 1}`, ursache, lernwort: `die ${i === 1 ? "zweite" : "dritte"} Lösung`, haupt: false, einzeln: true, kurz: (n, dinge) => { const w = n === 1 && wegVon(ursache, dinge[0].id, i); return w && w.namen.length === 1 ? `Lieber ${w.namen[0].split(" ")[0]}`.slice(0, 22) : "Andere Lösung"; }, recht: RECHT, porte: ERSATZ_TUER.EINSETZEN, args: args(ursache, i),
  passt: (d, wer, dinge = [d]) => gemeint(ursache, d) && !!wegIn(ursache, dinge, d.id, i) && (dinge.length === 1 || gruppeGeht(ursache, dinge.filter((x) => gemeint(ursache, x)), i)),
  knopf: (n, dinge) => `Lieber ${n === 1 ? namen(wegVon(ursache, dinge[0].id, i).namen) : unterschied(ursache, dinge, i)}`,
  wirkung: (n, dinge) => { if (n === 1) return satz(wegVon(ursache, dinge[0].id, i)); const l = gruppe(ursache, dinge, i).filter(Boolean), wer = alleNamen(l); return `${wer.join(", ")} ${wer.length === 1 ? "kommt" : "kommen"} in den Wochenplan und ${wer.length === 1 ? "bekommt" : "bekommen"} den Plan.${l.some((w) => w.rest) ? " Danach fehlt dort noch jemand." : ""}`; } });

export const LOESUNGEN = Object.freeze(["person", "absage", ...MELDUNG].flatMap((u) => [beste(u), andere(u, 1), andere(u, 2)]).concat([beste("doppelt")]).map(Object.freeze));
