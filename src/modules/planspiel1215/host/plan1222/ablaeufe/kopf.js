// ============================================================
//  PLANSPIEL · PLAN 1222 · ABLÄUFE — LA LIGNE DE TÊTE (concept §5 « La vue Abläufe ») : Läuft gerade · Wartet auf dich · Probleme ·
//  Der Zwilling macht gerade. PUR. Un compte non lu est null (« nicht gelesen »).
//  Le Zwilling : seulement des gestes RÉELS du moteur (aktionen du relevé, `simuliert` écarté) : fait par lui aujourd'hui, ou annoncé et
//  encore contestable (Einspruch). Ce qu'il propose à un humain n'est pas ce qu'il fait : compté à part.
// ============================================================
import { AKTION_TEXT, FUNKTION_TEXT } from "./worte.js";
import { modellVon } from "./zuordnung.js";
import { tagVon } from "./zeit.js";

const liste = (v) => (Array.isArray(v) ? v : []);
const TAT = Object.freeze({ starten: "Ablauf gestartet", weitergeben: "Schritt weitergegeben", erinnern: "Erinnert", schliessen: "Schritt abgeschlossen", vorbereiten: "Vorbereitet" });
const VOR = Object.freeze({ starten: "Startet gleich", weitergeben: "Gibt gleich weiter", erinnern: "Erinnert gleich", schliessen: "Schließt gleich ab", vorbereiten: "Bereitet vor" });

function zeile(a, art, modelle, namen) {
  const z = modellVon(a.ablauf_id, a.nr), m = z.ablauf ? modelle.je.get(z.ablauf) : null, s = m && z.nr ? m.schritte.find((x) => x.nr === z.nr) : null;
  return { id: String(a.id), art, aktion: a.aktion, ablauf: a.ablauf_id || null, modell: z.ablauf, nr: a.nr ?? null, name: (namen && namen.get(a.ablauf_id)) || (m && m.name) || "Ablauf",
    schritt: s ? s.titel : null, funktionName: s ? s.funktionName : FUNKTION_TEXT[a.funktion_id] || null, text: (art === "getan" ? TAT : VOR)[a.aktion] || AKTION_TEXT[a.aktion] || "Schritt des Netzes", am: (art === "getan" ? a.erledigt_am : a.faellig_ab) || null };
}

export function zwillingTut(verlauf, { heute, modelle, namen = null }) {
  if (!verlauf || !Array.isArray(verlauf.aktionen)) return { anzahl: null, jetzt: null, heute: null, vorschlaege: null };
  const echt = verlauf.aktionen.filter((a) => a && a.simuliert !== true);
  const jetzt = echt.filter((a) => a.zustand === "wartet").map((a) => zeile(a, "gleich", modelle, namen)).sort((a, b) => String(a.am || "").localeCompare(String(b.am || "")));
  const getan = echt.filter((a) => a.zustand === "ausgefuehrt" && a.durch_motor === true && tagVon(a.erledigt_am) === heute).map((a) => zeile(a, "getan", modelle, namen)).sort((a, b) => String(b.am).localeCompare(String(a.am)));
  return { anzahl: jetzt.length + getan.length, jetzt, heute: getan, vorschlaege: echt.filter((a) => a.zustand === "vorgeschlagen").length };
}

/** « Wartet auf dich » : la file du serveur (Mein Zwilling) quand elle est lue ; sinon les points dont l'étape est à mon profil. */
export function wartetAufDich(punkte, { profil = null, meinZwilling = null } = {}) {
  const r = meinZwilling;
  if (r && !r.fehler && r.schritte_gelesen !== false && Array.isArray(r.schritte)) {
    const je = new Map(liste(punkte).map((p) => [p.id, p]));
    const l = r.schritte.filter(Boolean).map((z) => ({ id: String(z.kette_id || ""), name: z.name || "", nr: z.nr ?? null, titel: z.titel || "", frist: z.frist || null, punkt: je.get(String(z.kette_id || "")) || null }));
    return { anzahl: l.length, liste: l, quelle: "Mein Überblick" };
  }
  if (!punkte || !profil) return { anzahl: null, liste: null, quelle: null };
  const l = punkte.filter((p) => p.duBistDran).map((p) => ({ id: p.id, name: p.name, nr: p.schritt.nr, titel: p.schritt.titel, frist: p.frist.tag, punkt: p }));
  return { anzahl: l.length, liste: l, quelle: "Laufende Abläufe" };
}

export function kopfBauen(punkte, { profil, meinZwilling, verlauf, heute, modelle }) {
  const namen = new Map(liste(punkte).filter((p) => p.ablauf).map((p) => [p.ablauf, p.name]));
  const probleme = punkte ? punkte.filter((p) => p.zustand !== "gruen") : null;
  const motive = {};
  for (const p of liste(probleme)) { const k = p.motive[0].key; motive[k] = (motive[k] || 0) + 1; }   // garde:null-ok compteur
  return { laeuft: { anzahl: punkte ? punkte.length : null, liste: punkte }, wartet: wartetAufDich(punkte, { profil, meinZwilling }),
    probleme: { anzahl: probleme ? probleme.length : null, liste: probleme, motive: probleme ? motive : null, alarm: probleme ? punkte.filter((p) => p.alarm) : null },
    zwilling: zwillingTut(verlauf, { heute, modelle, namen }) };
}
