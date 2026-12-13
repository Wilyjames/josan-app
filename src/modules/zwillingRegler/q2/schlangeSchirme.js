// ============================================================
//  Z1 · Q2 ligne 144 (13.12.2026, clé zwilling:q2_konzept_1213, avec zwilling:ein_zustand_1213) — « Mein Zwilling » et le
//  Netz-Cockpit lisent les FAITS dans la file unique (zwilling_fakten_lesen) ; ils gardent leur propre lecture pour ce que
//  la file ne porte pas (Aufträge, Signale, Vertretung, propositions du Netz, validations du moteur). Aucun geste retiré.
//   · Mein Zwilling — une étape que la file porte (fait `netz:<kette>#<nr>`, objet `kette:<kette>:folge_<nr>`) prend le
//     titre, la Frist et l'ordre de la file ; le geste reste celui de l'objet (aufgabe_id inchangé). Une étape que ma
//     lecture sert sans que la file la porte (Vertretung par fonction, chaîne hors file) reste, avec son geste, après.
//     Les étapes de la file qui ne sont pas à ma fonction ne sont pas ajoutées : la Lage les montre (même file).
//   · Netz-Cockpit — « Laufende Abläufe » : l'étape « Jetzt » d'un Ablauf que la file porte est celle de la file (la plus
//     petite étape ouverte) ; un Ablauf hors file garde la lecture d'hier.
//  File non lue, ou profil hors du compte : rien ne change (la lecture propre, d'hier).
//  Pur : ni React ni réseau.
// ============================================================

const liste = (v) => (Array.isArray(v) ? v : []);
const ISO = /^\d{4}-\d{2}-\d{2}/;
const NETZ_FOLGE = /^netz:(funktion_folge:.+)#([1-8])$/;

/** Le fait du Netz → { kette, nr, aufgabe } (minuscules : le serveur range les ids en minuscules) ; sinon null. */
export function netzSchritt(f) {
  if (!f || f.quelle !== "netz") return null;
  const m = NETZ_FOLGE.exec(String(f.id || "").toLowerCase());
  if (!m) return null;
  return { kette: m[1], nr: Number(m[2]), aufgabe: `kette:${m[1]}:folge_${m[2]}` };
}

/** La file est-elle lue pour ce compte ? (STAND posé et au moins un profil servi) */
export const schlangeGelesen = (stand) => !!(stand && Array.isArray(stand.fakten) && Array.isArray(stand.ich) && stand.ich.length);

/** Les étapes de « Mein Zwilling », lues dans la file. `daten` : la réponse de tagesberichtRepository.meinZwillingLesen. */
export function meinZwillingAusSchlange(daten, stand) {
  if (!daten || daten.fehler || daten.schritte_gelesen === false || !Array.isArray(daten.schritte) || !schlangeGelesen(stand)) return daten;
  const proAufgabe = new Map();
  stand.fakten.forEach((f, i) => { const s = netzSchritt(f); if (s && !proAufgabe.has(s.aufgabe)) proAufgabe.set(s.aufgabe, { f, i }); });
  const inSchlange = [];
  const ausserhalb = [];
  for (const z of daten.schritte) {
    const t = z && proAufgabe.get(String(z.aufgabe_id || "").toLowerCase());
    if (!t) { ausserhalb.push(z); continue; }
    const frist = t.f.frist && ISO.test(String(t.f.frist)) ? String(t.f.frist).slice(0, 10) : z.frist || null;
    inSchlange.push({ i: t.i, z: { ...z, titel: String(t.f.titel || z.titel || ""), frist, ausSchlange: true } });
  }
  if (!inSchlange.length) return daten;
  inSchlange.sort((a, b) => a.i - b.i);
  return { ...daten, schritte: [...inSchlange.map((x) => x.z), ...ausserhalb] };
}

/** La vue du Netz-Cockpit (cockpitSicht), l'étape « Jetzt » des Abläufe en cours lue dans la file. */
export function cockpitAusSchlange(sicht, stand) {
  if (!sicht || !Array.isArray(sicht.laufen) || !sicht.laufen.length || !schlangeGelesen(stand)) return sicht;
  const jetzt = new Map();
  for (const f of stand.fakten) {
    const s = netzSchritt(f);
    if (!s) continue;
    const da = jetzt.get(s.kette);
    if (!da || s.nr < da.nr) jetzt.set(s.kette, { nr: s.nr, titel: String(f.titel || "") });
  }
  let geaendert = false;
  const laufen = liste(sicht.laufen).map((l) => {
    const t = l && jetzt.get(String(l.ketteId || "").toLowerCase());
    if (!t || !t.titel) return l;
    geaendert = true;
    return Object.freeze({ ...l, schritt: t.titel, ausSchlange: true });
  });
  return geaendert ? Object.freeze({ ...sicht, laufen }) : sicht;
}
