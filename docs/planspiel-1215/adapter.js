// ============================================================
//  Planspiel 1215 · maquette — LE SEUL module d'adaptation des données.
//  Aujourd'hui il lit daten.json (monde factice fixe, calculé par les vrais moteurs : scripts/planspiel-1215/zahlen.mjs)
//  et element-motor.json (le registre « élément → moteur »). Demain, dans l'app, chaque fonction ci-dessous appelle le
//  moteur nommé dans le registre : les composants ne changent pas.
//  Règle : ce module ne CALCULE aucun chiffre métier. Il ne fait que lire, trier et mettre en mots.
// ============================================================
window.PlanspielAdapter = (() => {
  let D = null, R = null, ST = null, ZR = null;
  const zahl = (x) => (x == null ? null : Number(x).toLocaleString("de-DE", { maximumFractionDigits: 1 }));
  const std = (x) => (x == null ? "nicht gemessen" : `${zahl(x)} Std.`);

  async function laden() {
    const [d, r, st, zr] = await Promise.all([fetch("daten.json").then((x) => x.json()), fetch("element-motor.json").then((x) => x.json()), fetch("stadt.json").then((x) => x.json()).catch(() => null), fetch("zahlen-register.json").then((x) => x.json()).catch(() => null)]);
    D = d; R = r; ST = st; ZR = zr; return true;
  }
  const L = () => D.listen;

  // — Korrekturen : état des 15 corrections, tel que REPRISE-COORDINATION-1215 §5 le donne (base reprise/train-1215).
  const KORREKTUR = {
    1: "in Basis", 2: "in Basis", 3: "in Basis", 4: "in Prod", 5: "in Prod", 6: "in Prod",
    7: "offen", 8: "teilweise", 9: "teilweise", 10: "offen", 11: "in Arbeit", 12: "teilweise", 13: "offen", 14: "offen", 15: "offen",
  };
  const korrigiert = (n) => ["in Basis", "in Prod"].includes(KORREKTUR[n]);

  return {
    laden,
    welt: () => D.welt,
    stadt: () => ST,
    // Registre des chiffres (reprise/z-1215, docs/zahlen/REGISTER-1215.json) : valeur d'or si « richtig », sinon « wird korrigiert (Korrektur n) ».
    goldwert: (rid) => { const z = ZR && ZR.zeilen.find((x) => x.id === rid); if (!z) return null; const n = (z.wartet_auf && z.wartet_auf.korrektur) || (z.korrekturen || [])[0];
      return { id: z.id, schirm: z.schirm, komponente: z.komponente, motor: z.motor, periode: z.periode, welt: z.welt, richtig: z.stand === "richtig", ziel: z.gold.anzeige, korr: n, anzeige: z.stand === "richtig" ? z.gold.anzeige : `wird korrigiert (Korrektur ${n})` }; },
    std, zahl,
    korrektur: (n) => ({ n, stand: KORREKTUR[n], fertig: korrigiert(n), text: korrigiert(n) ? null : `wird korrigiert (Korrektur ${n})` }),
    motor: (id) => R.elemente[id] || null,
    registerListe: () => Object.entries(R.elemente),

    // Plan A — die Kette (stundenKette.js#ketteSumme, déjà calculée par zahlen.mjs)
    kette: () => D.kette,
    glied: (nr) => D.kette.glieder.find((g) => g.nr === nr),
    bedingungen: () => D.bedingungen,

    // Listen (extraire.mjs)
    zaehler: () => L().zaehler,
    profile: () => L().profile,
    funktionen: () => L().funktionen,
    ablaeufe: () => L().ablaeufe,
    signale: () => L().signale,
    starter: () => L().starter,
    module: () => L().module,
    ketten: () => L().ketten,
    katalog: () => L().katalog,
    schalter: () => L().schalter,
    rattachement: () => L().rattachement,
  };
})();
