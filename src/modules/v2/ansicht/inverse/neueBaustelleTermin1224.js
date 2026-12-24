// ============================================================
//  V2 · ÉCRANS · inverse/neueBaustelleTermin1224.js (JUMEAU-3, 24.12.2026) — « NEUE BAUSTELLE : AB WANN GEHT EIN GANZES TEAM ? »
//  Clé zwilling:neue_baustelle_termin_1224, livrée AUS (absente : `terminAn()` faux, la carte rend null, rien n'est calculé).
//  Le moteur `ziel/termin.js terminSuche` (concept 7.7, R40, R41) existait depuis le 16.12 et n'était appelé nulle part. Ici il
//  reçoit le plan réel déjà chargé : mêmes sources et même juge R-B (repos, absences, titres, plan tenu) que « Ziel suchen ».
//  · La Schicht posée à chaque date est celle que le plan porte le plus souvent (heures et postes) : rien d'inventé.
//  · Un jour dont la semaine n'est pas chargée n'est PAS essayé (« nicht gelesen ») : sans plan, tout le monde paraîtrait libre.
//  · Véhicule, lit, matériel du nouveau chantier : non jugés ici, l'écran le dit.
//  PUR : aucune horloge (`heute` est passé), aucune écriture ; `schreibt: false`. Aucun nom.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { realZustand } from "../../ziel/lesen/realZustand.js";
import { terminSuche } from "../../ziel/termin.js";
import { rbPruefer } from "../../ziel/rbPruefer.js";
import { mittelImHorizont, echtMitAllem } from "./alleQuellen1224.js";
import { echteQuellen } from "./kriseReserve1222.js";
import { plusTage, tageZwischen, berlinTeile, schichtSegment, isoWoche, istIsoTag, dauer, stundenText } from "../../kern/index.js";

export const TERMIN_SCHALTER = "zwilling:neue_baustelle_termin_1224";
export const terminAn = (an = schalterAn) => { try { return an(TERMIN_SCHALTER) === true; } catch { return false; } };
/** Deux semaines : l'horizon que l'app charge d'habitude autour d'aujourd'hui. */
export const TERMIN_TAGE = 14;
export const NICHT_GELADEN = "nicht gelesen: der Wochenplan ist in dieser Sitzung nicht geladen.";

const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (v) => (Array.isArray(v) ? v : []);
export const datumText = (iso) => { const [j, m, t] = String(iso).split("-"); return `${t}.${m}.${j}`; };
const montag = (iso) => isoWoche(iso).montag;
const haeufigste = (m) => [...m].sort((a, b) => b[1].n - a[1].n || (a[0] < b[0] ? -1 : 1))[0];

/** Le lundi (Berlin) de chaque semaine chargée — même lecture que reelWelt.js `wochenGelesen`. */
function geladeneMontage(weeks) {
  const out = new Set();
  for (const w of liste(weeks)) {
    const m = w && w.monday;
    let tag = null;
    if (typeof m === "string" && istIsoTag(m)) tag = m;
    else if (m) { const d = new Date(m); if (!Number.isNaN(d.getTime())) tag = berlinTeile(Math.floor(d.getTime() / 60000)).tag; }
    if (!tag) { const t = txt(w && w.tag).slice(0, 10); if (istIsoTag(t)) tag = t; }
    if (tag) out.add(montag(tag));
  }
  return out;
}

/** La Schicht la plus fréquente du plan : ses heures (Berlin), puis, parmi elles, l'équipe la plus fréquente. */
export function haeufigsteSchicht(engagements) {
  const zeiten = new Map();
  for (const e of liste(engagements)) {
    if (!e || !e.segment || !(dauer(e.segment) > 0)) continue;
    const posten = liste(e.posten).filter((p) => txt(p.funktion) && p.anzahl > 0).map((p) => ({ funktion: txt(p.funktion), anzahl: p.anzahl })).sort((a, b) => (a.funktion < b.funktion ? -1 : 1));
    if (!posten.length) continue;
    const k = `${berlinTeile(e.segment.von).uhr}-${berlinTeile(e.segment.bis).uhr}`;
    const z = zeiten.get(k) || { n: 0, teams: new Map() };
    z.n += 1;
    const tk = posten.map((p) => `${p.funktion}×${p.anzahl}`).join("+"), t = z.teams.get(tk) || { n: 0, posten };
    t.n += 1; z.teams.set(tk, t); zeiten.set(k, z);
  }
  if (!zeiten.size) return null;
  const [k, z] = haeufigste(zeiten), [von, bis] = k.split("-");
  return { von, bis, posten: haeufigste(z.teams)[1].posten, schichten: z.n };
}

export const teamText = (posten) => liste(posten).map((p) => `${p.anzahl} × ${p.funktion}`).join(", ");

/**
 * @param stand       appStand() ou null
 * @param o.heute     « AAAA-MM-JJ » (Berlin) : premier jour essayé
 * @param o.tage      nombre de jours essayés (défaut 14)
 * @param o.posten    [{ funktion, anzahl }] : l'équipe demandée (défaut : celle de la Schicht la plus fréquente)
 * @param o.naechte   nombre de Schichten de suite, une par jour (défaut 1) ; chaque jour doit porter une équipe entière
 * @param o.suche     injecté pour les essais (défaut : terminSuche)
 */
export function terminEcht(stand, { heute, tage = TERMIN_TAGE, posten = null, naechte = 1, suche = terminSuche } = {}) {
  if (!stand || !Array.isArray(stand.weeks) || !stand.weeks.length) return Object.freeze({ gelesen: false, grund: NICHT_GELADEN, schreibt: false });
  const bis = plusTage(heute, tage);
  const mittel = mittelImHorizont(stand, heute, bis), voll = echtMitAllem(stand, echteQuellen(stand), mittel);
  const rz = realZustand({ wochen: stand.weeks, stammdaten: stand.sd || null, verf: stand.verf || null, von: heute, bis, mitRichter: false, echt: voll.echt, mittelQuellen: voll.mittelQuellen });
  const muster = haeufigsteSchicht(rz.zustand.engagements);
  const funktionen = [...new Set(rz.zustand.engagements.flatMap((e) => liste(e.posten).map((p) => txt(p.funktion))))].filter(Boolean).sort();
  if (!muster) return Object.freeze({ gelesen: true, schreibt: false, kopie: true, funktionen, team: [], zeilen: [], moeglichAb: [], nichtGelesen: [], satz: "nicht gelesen: keine Schicht im geladenen Plan" });
  const team = (posten ? liste(posten).map((p) => ({ funktion: txt(p.funktion), anzahl: Math.trunc(p.anzahl) })) : muster.posten).filter((p) => p.funktion && p.anzahl > 0);
  const n = Math.max(1, Math.trunc(naechte) || 1);
  const da = geladeneMontage(stand.weeks), alle = tageZwischen(heute, bis);
  const starts = alle.filter((d) => da.has(montag(d)));
  const nichtGelesen = [...new Set(alle.filter((d) => !da.has(montag(d))).map(montag))].sort();
  const je = new Map(starts.map((iso) => [iso, { engagementId: `neu:${iso}`, baustelle: "Neue Baustelle", segment: schichtSegment(iso, muster.von, muster.bis), posten: team.map((p) => ({ ...p, pflicht: true })) }]));
  const gesucht = new Set(team.map((p) => p.funktion));
  const personen = rz.zustand.ressourcen.filter((r) => r && r.typ === "person" && !txt(r.id).startsWith("extern:") && r.eigenschaften && r.eigenschaften.funktionen
    && !Array.isArray(r.eigenschaften.funktionen) && Object.keys(r.eigenschaften.funktionen).some((f) => gesucht.has(f)));
  const pruefer = team.length && starts.length ? rbPruefer({ engagements: [...je.values()], ressourcen: personen, zuteilungen: rz.zustand.bestehend, quellen: rz.zustand.quellen, regeln: rz.zustand.regeln }) : null;
  const t = team.length ? suche({ starts, engagementFuer: (iso) => je.get(iso), ressourcen: personen, pruefer }) : { tage: [] };
  const ok = new Set(t.tage.filter((x) => x.moeglich).map((x) => x.datum));
  const folge = (iso) => { for (let i = 0; i < n; i += 1) if (!ok.has(plusTage(iso, i))) return false; return true; };
  const zeilen = t.tage.map((x) => ({ tag: x.datum, datum: datumText(x.datum), team: x.moeglich, ab: folge(x.datum), besetzbar: x.besetzbar }));
  const moeglichAb = zeilen.filter((z) => z.ab).map((z) => z.tag);
  const was = `${teamText(team)}${n > 1 ? `, ${n} Schichten hintereinander` : ""}`;
  const satz = !team.length ? "Kein Posten gewählt: wähle mindestens eine Person."
    : !starts.length ? "nicht gelesen: für diese Tage ist kein Wochenplan geladen"
      : moeglichAb.length ? `Frühester Beginn: ${datumText(moeglichAb[0])}. Ein ganzes Team (${was}) ist an ${moeglichAb.length} von ${starts.length} Tagen möglich, wenn bestätigt.`
        : `An keinem der ${starts.length} Tage ist ein ganzes Team (${was}) frei.`;
  return Object.freeze({ gelesen: true, schreibt: false, kopie: true, planUnveraendert: true, funktionen, team, naechte: n,
    schicht: { von: muster.von, bis: muster.bis, schichten: muster.schichten, text: `${muster.von}–${muster.bis} Uhr (${stundenText(dauer(schichtSegment(heute, muster.von, muster.bis)))})` },
    zeilen, moeglichAb, tageGeprueft: starts.length, nichtGelesen, satz,
    grenzen: ["Fahrzeug, Unterkunft und Material der neuen Baustelle sind hier nicht geprüft.", "Der Wochenplan bleibt unverändert."] });
}
