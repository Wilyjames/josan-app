// ============================================================
//  ZWILLING · LE VOLUME DU BANC « Simulieren » AU TÉLÉPHONE (M10 04.12, revue M3 R2 du lot R). DONNÉES INVENTÉES, aucune personne.
//  Un verlauf (format 2) de la taille du réseau réel mesuré au banc pglite ⑤ (_netz-volumen.js : 48 Abläufe, ≈ 3 800 étapes,
//  5 000 gestes, ≈ 3 000 propositions, 1 200 dossiers), DÉTERMINISTE (graine fixe) ; l'Ablauf « urlaubsantrag » de la scène est
//  le plus chargé (le pire clic « Simulieren »). Les formes recopient celles de netz_zwilling_verlauf.
// ============================================================
const H = 3_600_000;
function zufall(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
const uid = (n) => `00000000-0000-4000-9000-${String(n).padStart(12, "0")}`;
const iso = (t) => new Date(t).toISOString();

/** basis : le verlauf de la scène (ablaeufe, funktionen, schutz…) ; → un verlauf au volume, « urlaubsantrag » le plus chargé. */
export function regelVolumen(basis, { seed = 1203 } = {}) {
  const r = zufall(seed);
  const fids = basis.funktionen.map((f) => f.id).filter((f) => f !== "lohn_buchhaltung");
  const extra = Array.from({ length: 48 - basis.ablaeufe.length }, (_, i) => ({ id: `vol_${String(i + 1).padStart(2, "0")}`,
    schritte: Array.from({ length: 2 + (i % 3) }, (_, k) => ({ nr: k + 1, funktion_id: fids[(i + k) % fids.length], frist_werktage: 1 + ((i + k) % 3) })) }));
  const ablaeufe = [...basis.ablaeufe, ...extra];
  const schutz = { ...basis.schutz };
  for (const a of extra) { schutz[`ablauf:${a.id}`] = null; for (const s of a.schritte) schutz[`schritt:${a.id}#${s.nr}`] = null; }
  const start = Date.parse(`${basis.von}T00:00:00Z`) - 5 * 24 * H;
  const ende = Date.parse(`${basis.stichtag}T16:00:00Z`);
  const vorgaenge = []; const aktionen = []; const vorschlaege = []; const dossiers = [];
  let n = 1;
  for (const a of ablaeufe) {
    const dz = a.id === "urlaubsantrag" ? 75 : 36;
    for (let d = 0; d < dz; d += 1) {
      const anlass = `v${String(n).padStart(6, "0")}`;
      let t = start + r() * (ende - start - 24 * H);
      const ds = [];
      for (const s of a.schritte) {
        if (t > ende) break;
        const id = uid(n++);
        const zu = r() < 0.72 ? t + (2 + r() * 120) * H : null;
        const geschlossen = zu !== null && zu < ende;
        vorgaenge.push({ id, nr: s.nr, frist: iso(t + (s.frist_werktage + 1) * 24 * H).slice(0, 10), grund: geschlossen ? "erledigt" : null,
          stand: geschlossen ? "geschlossen" : "offen", anlass, signal: null, herkunft: s.nr === 1 ? "dossier" : "motor", ablauf_id: a.id,
          traeger_da: true, durch_motor: geschlossen && r() < 0.6, funktion_id: s.funktion_id, traeger_art: "haupt", eroeffnet_am: iso(t),
          vorschlag_id: null, geschlossen_am: geschlossen ? iso(zu) : null });
        if (geschlossen) {
          aktionen.push({ id: uid(n++), nr: s.nr, grund: "erledigt", stufe: 2, aktion: "schliessen", palier: null, schutz: null, signal: null, gewollt: null,
            zustand: "ausgefuehrt", ablauf_id: a.id, simuliert: false, faellig_ab: null, schluessel: `schliessen:vorgang:${id}`, vorgang_id: id,
            durch_motor: true, erledigt_am: iso(zu), erstellt_am: iso(zu - 60_000), durch_mensch: false, empfaenger_n: 0, vorschlag_id: null });
        } else if (r() < 0.8) {
          const te = Math.min(ende - H, t + (24 + r() * 96) * H);
          aktionen.push({ id: uid(n++), nr: s.nr, grund: null, stufe: 2, aktion: "erinnern", palier: 1, schutz: null, signal: null, gewollt: null,
            zustand: "ausgefuehrt", ablauf_id: a.id, simuliert: false, faellig_ab: null, schluessel: `erinnern:${id}:1`, vorgang_id: id,
            durch_motor: true, erledigt_am: iso(te), erstellt_am: iso(te - 60_000), durch_mensch: false, empfaenger_n: 1, vorschlag_id: null });
        }
        if (geschlossen && s.nr < a.schritte.length) {
          aktionen.push({ id: uid(n++), nr: s.nr + 1, grund: null, stufe: 2, aktion: "weitergeben", palier: null, schutz: null, signal: null, gewollt: null,
            zustand: "ausgefuehrt", ablauf_id: a.id, simuliert: false, faellig_ab: null, schluessel: `weitergeben:${id}`, vorgang_id: null,
            durch_motor: true, erledigt_am: iso(zu + 60_000), erstellt_am: iso(zu), durch_mensch: false, empfaenger_n: 1, vorschlag_id: null });
        }
        ds.push({ nr: s.nr, stand: geschlossen ? "erledigt" : "offen" });
        if (!geschlossen) break;
        t = zu;
      }
      dossiers.push({ anlass, modell: a.id, schritte: ds, abgebrochen: false });
    }
    const vz = a.id === "urlaubsantrag" ? 160 : 60;
    for (let i = 0; i < vz; i += 1) {
      const t = start + r() * (ende - start);
      const x = r();
      const stand = x < 0.5 ? "angenommen" : x < 0.8 ? "abgelehnt" : "offen";
      vorschlaege.push({ id: uid(n++), nr: null, tun: "starten", stand, anlass: `glocke_typ_${i % 7}:o${n}`, quelle: `glocke:glocke_typ_${i % 7}`, ablauf_id: a.id,
        erstellt_am: iso(t), entschieden_am: stand === "offen" ? null : iso(t + 2 * H) });
    }
  }
  return { ...basis, ablaeufe, schutz, vorgaenge, aktionen: aktionen.slice(0, 5000), vorschlaege: vorschlaege.slice(0, 5000), dossiers };
}
