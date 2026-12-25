// ============================================================
//  PLANSPIEL 1222 · MOTOR M.9 — l'Autopilot : ce qu'il a fait seul, pourquoi, avec quel résultat ; semaine par semaine ; ce que
//  l'historique lui permettrait de faire de plus (une PROPOSITION : le réglage reste le geste existant de la ville). PUR.
//  Sources déjà lues : netz_zwilling_verlauf (28 jours), zwilling_auftraege_lesen, zwilling_autonomie_lesen, autopilot_stufen_lesen.
//  Argent et Lohn : leur niveau est montré tel quel, jamais une montée proposée. Un `grund` libre (nom, montant possibles) n'est jamais montré.
// ============================================================
import { txt, obj, arr, zeitMs, zeitDe, datumDe, tagIso, tageZwischen, mehrzahl, istLohnAblauf, TAG, NICHT_GELESEN } from "./_form.js";
import { netzTitel, auftragTitel, bremse } from "./lauf.js";
import { STUFEN_WORT } from "./autonomie.js";

export const HISTORIE_TAGE = 28;
/** Pourquoi le moteur a fait ce geste (l'événement qui le déclenche, par sorte de geste). */
const WARUM = Object.freeze({ starten: "Der Auslöser dieses Ablaufs ist eingetreten.", erinnern: "Der Schritt war noch offen.", weitergeben: "Beim Zuständigen ging es nicht weiter.", schliessen: "Die App hat erkannt, dass der Schritt erledigt ist." });
export const BEREICHE = Object.freeze(["plan", "ln", "res", "terrain", "komm", "verw", "netz", "geld"]);
const FEST = /geld|lohn|finanz|rechnung|vorschuss/i;
const stufeWort = (n) => (STUFEN_WORT[n] ? STUFEN_WORT[n].name : null);
/** Niveau 2 ou 3 : une personne a dit Ja ; ce n'est pas « selbst gemacht ». */
const nachJa = (n) => n === 2 || n === 3;
const darfWort = (n) => (n >= 4 ? "Er durfte es selbst machen." : nachJa(n) ? "Jemand hat vorher Ja gesagt." : null);

export function autopilotModell(q = {}, { jetzt, autonomie } = {}) {
  const V = obj(q.netzVerlauf) && !q.netzVerlauf.fehler ? arr(q.netzVerlauf.aktionen) : null, A = arr(q.auftraege), nichtGelesen = [];
  const heute = tagIso(jetzt), jeTag = new Map(), alter = (z) => { const t = tagIso(z); if (!jeTag.has(t)) jeTag.set(t, tageZwischen(t, heute)); return jeTag.get(t); }, drin = (z) => z != null && z <= jetzt && jetzt - z <= (HISTORIE_TAGE + 1) * TAG && alter(z) < HISTORIE_TAGE, taten = [];   // des jours de Berlin entiers : la semaine écrite est celle qui est comptée, aussi la nuit du changement d'heure
  for (const a of V || []) { const z = obj(a) ? zeitMs(a.erledigt_am) : null; if (!obj(a) || a.zustand !== "ausgefuehrt" || a.durch_motor !== true || a.simuliert || !drin(z) || istLohnAblauf(a.ablauf_id)) continue;
    taten.push({ id: `netz:${a.ref || a.id}`, titel: netzTitel(a, q), zeit: z, warum: [WARUM[a.aktion], darfWort(a.stufe)].filter(Boolean).join(" ") || "Grund nicht gelesen.", nachJa: nachJa(a.stufe), ergebnis: "gut", ergebnisText: "Ausgeführt." }); }
  for (const a of A || []) { const z = obj(a) ? zeitMs(a.ausgefuehrt_am) : null; if (!obj(a) || !["ausgefuehrt", "fehler", "rueckgaengig"].includes(a.status) || !drin(z) || istLohnAblauf(a.ablauf)) continue;
    taten.push({ id: `auftrag:${a.id}`, titel: auftragTitel(a, q), zeit: z, warum: darfWort(a.stufe) || "Grund nicht gelesen.", nachJa: nachJa(a.stufe), ergebnis: { fehler: "fehler", rueckgaengig: "zurueck" }[a.status] || "gut", ergebnisText: { fehler: "Nicht gelungen. Bitte selbst erledigen.", rueckgaengig: "Ausgeführt, dann zurückgenommen." }[a.status] || "Ausgeführt." }); }
  taten.sort((a, b) => b.zeit - a.zeit || a.id.localeCompare(b.id));
  const gelesen = !!(V || A); if (!V) nichtGelesen.push({ id: "netzVerlauf", text: "Verlauf des Motors" });
  // regroupé par geste : les proben (simulé), les rappels partis, ceux qui n'ont trouvé personne
  const gruppe = (passt, zeit, mehr = () => ({})) => { if (!V) return null; const je = new Map();
    for (const a of V) { const z = obj(a) ? zeitMs(zeit(a)) : null; if (!obj(a) || istLohnAblauf(a.ablauf_id) || !passt(a) || !drin(z)) continue; const titel = netzTitel(a, q), g = je.get(titel) || { id: titel, titel, n: 0, zeit: 0, ...mehr(a) }; g.n += 1; g.zeit = Math.max(g.zeit, z); je.set(titel, g); }
    return [...je.values()].map((g) => ({ ...g, zeitText: zeitDe(g.zeit) })).sort((a, b) => b.zeit - a.zeit || a.id.localeCompare(b.id)); };
  const proben = gruppe((a) => a.simuliert === true, (a) => a.erstellt_am), gesendet = gruppe((a) => a.simuliert !== true && a.aktion === "erinnern" && a.zustand === "ausgefuehrt", (a) => a.erledigt_am);
  const nichtAngekommen = gruppe((a) => a.simuliert !== true && a.zustand === "kein_empfaenger", (a) => a.erstellt_am, (a) => ({ warum: (bremse({ ...a, schutz: null }) || {}).text || "Nicht zugestellt." }));
  // quatre semaines glissantes, la plus récente d'abord
  const wochen = [0, 1, 2, 3].map((i) => { const l = taten.filter((t) => Math.floor(alter(t.zeit) / 7) === i), tag = (n) => new Date(Date.parse(`${heute}T12:00:00Z`) - n * TAG).toISOString().slice(0, 10); return { id: `w${i}`, text: `${datumDe(tag(i * 7 + 6))} bis ${datumDe(tag(i * 7))}`, anzahl: l.length, fehler: l.filter((t) => t.ergebnis === "fehler").length }; });
  const reif = autonomie && autonomie.gelesen ? autonomie.zeilen.filter((z) => z.urteil.art === "reif" && !z.lohn && !FEST.test(`${z.modul || ""} ${z.bereich || ""}`)) : null;
  const S = obj(q.autopilotStufen) && !q.autopilotStufen.fehler ? q.autopilotStufen : null;
  const bereiche = S ? BEREICHE.map((b) => { const n = Number.isInteger(S[b]) && S[b] >= 1 && S[b] <= 5 ? S[b] : null, e = obj(q.elemente) ? q.elemente[`ap.${b}`] : null; return { id: `ap.${b}`, name: txt(e && e.name).replace(/^Autopilot · /, "") || b, stufe: n, wort: stufeWort(n) || NICHT_GELESEN, fest: b === "geld" }; }) : null;
  const zahl = (f) => taten.filter(f).length, fehler = zahl((t) => t.ergebnis === "fehler"), zurueck = zahl((t) => t.ergebnis === "zurueck"), ja = zahl((t) => t.nachJa), selbst = taten.length - ja;
  return { gelesen, proben, gesendet, nichtAngekommen, taten: gelesen ? taten.map((t) => ({ ...t, zeitText: zeitDe(t.zeit) })) : null, wochen: gelesen ? wochen : null, bereiche, nichtGelesen,
    vorschlaege: reif ? reif.map((z) => ({ id: z.id, titel: z.titel, heute: stufeWort(z.stufe), dann: stufeWort(z.urteil.ziel), beleg: `In ${HISTORIE_TAGE} Tagen ${z.verlauf.ausgefuehrt} Mal ausgeführt, ${mehrzahl(z.verlauf.korrigiert, "Mal", "Mal")} korrigiert, ${z.verlauf.fehler} Fehler.` })) : null,
    satz: !gelesen ? "Was der Zwilling selbst gemacht hat: nicht gelesen." : taten.length ? `In ${HISTORIE_TAGE} Tagen hat der Zwilling ${selbst ? mehrzahl(selbst, "Schritt", "Schritte") : "nichts"} selbst gemacht${ja ? `, ${selbst ? ja : mehrzahl(ja, "Schritt", "Schritte")} nach einem Ja` : ""}${fehler ? `, ${fehler} davon nicht gelungen` : ""}${zurueck ? `, ${zurueck} zurückgenommen` : ""}.` : `In den letzten ${HISTORIE_TAGE} Tagen hat der Zwilling nichts selbst gemacht.` };
}
