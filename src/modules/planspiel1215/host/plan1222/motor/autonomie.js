// ============================================================
//  PLANSPIEL 1222 · MOTOR ② — le niveau 1 à 5 de CHAQUE action, avec son historique mesuré de 28 jours : exécutions,
//  corrections humaines, erreurs (zwilling_autonomie_lesen : { zeilen: [{ id, d, m, b, e, art, stufe, grenze, gesetzt, verlauf }] }).
//  Contrôle : la somme des cinq niveaux = le nombre de lignes lues. PUR ; aucun réglage ici (geste « autonomie » existant).
// ============================================================
import { obj, arr, txt, ganz, mehrzahl, titelRein } from "./_form.js";

export const STUFEN_WORT = Object.freeze({
  1: { name: "Er meldet", rolle: "Der Zwilling meldet. Du handelst." },
  2: { name: "Er schlägt vor", rolle: "Der Zwilling zeigt Möglichkeiten. Du wählst." },
  3: { name: "Er fragt dich", rolle: "Der Zwilling führt aus, sobald du Ja sagst." },
  4: { name: "Er macht es, du kannst widersprechen", rolle: "Der Zwilling führt selbst aus. Du kannst Einspruch erheben." },
  5: { name: "Er macht es und lernt dazu", rolle: "Der Zwilling führt selbst aus und passt seine eigenen Grenzen an." },
});
const istLohn = (z) => z.m === "lohn" || z.d === "lohn";

function verlaufVon(v) {
  if (!obj(v)) return null;
  const a = ganz(v.ausgefuehrt), k = ganz(v.korrigiert), f = ganz(v.fehler);
  return a == null || k == null || f == null ? null : { ausgefuehrt: a, korrigiert: k, fehler: f, erlaubt: ganz(v.erlaubt), gesamt: a + k + f };
}
/** Ce que l'historique permet de dire d'une ligne. */
function urteil(z, v) {
  if (istLohn(z)) return { art: "lohn", text: "Lohn bleibt immer bei dir." };
  if (!v) return { art: "ungelesen", text: "Verlauf nicht gelesen." };
  if (v.fehler > 0) return { art: "fehler", text: `${mehrzahl(v.fehler, "Fehler", "Fehler")} in 28 Tagen: erst klären, dann höher stellen.` };
  if (!v.gesamt) return { art: "leer", text: "In 28 Tagen nicht ausgeführt." };
  const ziel = Math.min(v.erlaubt ?? 0, z.grenze ?? 5);   // garde:null-ok sans « erlaubt » lu, aucune montée n'est annoncée
  if (z.stufe != null && ziel > z.stufe) return { art: "reif", text: `Der Verlauf erlaubt mehr: „${STUFEN_WORT[ziel].name}“ (Stufe ${ziel}).`, ziel };
  if (v.korrigiert > 0) return { art: "korrigiert", text: `${mehrzahl(v.korrigiert, "Mal", "Mal")} von Menschen korrigiert.` };
  return { art: "ruhig", text: "Läuft ohne Korrektur." };
}
const RANG = { fehler: 0, reif: 1, korrigiert: 2, ruhig: 3, leer: 4, ungelesen: 5, lohn: 6 };

export function autonomieModell(lesung) {
  const roh = obj(lesung) && !lesung.fehler ? arr(lesung.zeilen) : null;
  if (!roh) return { gelesen: false, zeilen: null, jeStufe: null, summe: null, darf: null, satz: "Was der Zwilling darf: nicht gelesen.", nichtGelesen: [{ id: "autonomie", text: "Stufen der Aktionen" }] };
  const zeilen = roh.filter((z) => obj(z) && txt(z.id)).map((z) => {
    const s = Number.isInteger(z.stufe) && z.stufe >= 1 && z.stufe <= 5 ? z.stufe : null, lohn = istLohn(z), v = verlaufVon(z.verlauf);
    const n = { m: z.m, d: z.d, stufe: s, grenze: ganz(z.grenze) };
    return { id: z.id, titel: titelRein(z.e) || "Aktion ohne Namen", art: txt(z.art) || null, modul: txt(z.m) || null, bereich: txt(z.d) || null, ort: txt(z.b) || null, stufe: s, grenze: n.grenze, gesetzt: z.gesetzt === true, lohn, verlauf: lohn ? null : v, urteil: urteil(n, v) };
  }).sort((a, b) => RANG[a.urteil.art] - RANG[b.urteil.art] || ((b.verlauf && b.verlauf.gesamt) || 0) - ((a.verlauf && a.verlauf.gesamt) || 0) || a.titel.localeCompare(b.titel, "de") || a.id.localeCompare(b.id));   // garde:null-ok tri seulement
  const jeStufe = [1, 2, 3, 4, 5].map((n) => ({ n, ...STUFEN_WORT[n], anzahl: zeilen.filter((z) => z.stufe === n).length }));
  const ohneStufe = zeilen.filter((z) => z.stufe == null).length;
  const mit = zeilen.filter((z) => z.verlauf);
  const sum = (k) => mit.reduce((s, z) => s + z.verlauf[k], 0);
  const summe = mit.length ? { ausgefuehrt: sum("ausgefuehrt"), korrigiert: sum("korrigiert"), fehler: sum("fehler"), tage: 28 } : null;
  const selbst = jeStufe[3].anzahl + jeStufe[4].anzahl;
  return { gelesen: true, zeilen, jeStufe, ohneStufe, summe, reif: zeilen.filter((z) => z.urteil.art === "reif").length, darf: lesung.darf_autonomie === true, nichtGelesen: [],
    satz: `${mehrzahl(selbst, "Aktion", "Aktionen")} von ${zeilen.length} macht der Zwilling selbst. Du kannst immer widersprechen.` };
}
/** Le filtre de la liste (un niveau, un mot) ; l'ordre reste celui du modèle. */
export function autonomieFiltern(zeilen, { stufe = null, suche = "" } = {}) {
  const s = txt(suche).toLowerCase();
  return (arr(zeilen) || []).filter((z) => (stufe == null || z.stufe === stufe) && (!s || `${z.titel} ${z.ort || ""} ${z.modul || ""}`.toLowerCase().includes(s)));
}
