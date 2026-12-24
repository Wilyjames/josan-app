// S1-FRAGEN · le monde inventé du System : l'état de la Diagnose, les comptes (admin-accounts « list »), les marques de divergence.
const k = (id, mehr) => ({ id, email: `${id}@geheim.invalid`.replace("geheim", "GEHEIM"), role: "disposition", drole: "chefin", droles: [], aktiv: true, name: "", mitarbeiter_id: null, last_sign_in_at: null, ...mehr });
export const quellen = () => ({
  sysStand: { stufe: "warn", fehler: { fehler: 0, warnungen: 2, letzterTs: "2026-12-16T07:00:00Z" }, schlange: { wartend: 1, verworfen: 0 }, sync: { kanalLabel: "verbunden" }, server: [{ n: 3 }, { n: 1 }] },
  sysKonten: [
    k("k1", { name: "Muster Chefin", last_sign_in_at: "2026-12-16T06:30:00Z" }),
    k("k2", { role: "mitarbeiter", drole: null, mitarbeiter_id: "m1", last_sign_in_at: "2026-12-16T05:00:00Z" }),
    k("k3", { role: "mitarbeiter", drole: null, mitarbeiter_id: "m1", last_sign_in_at: "2026-12-15T05:00:00Z" }),
    k("k4", { name: "Muster Planerin", drole: "gibtsnicht", last_sign_in_at: "2026-12-10T05:00:00Z" }),
  ],
  zwillingStufen: { darf: true, bereiche: [{ id: "plan", name: "Planung", satz: "Er fragt dich vorher" }], verlauf: [] },
  sysDivergenz: [{ id: "x", gesetzt_am: "2026-12-10T08:00:00Z", geste: "werksreset", wer: "Muster Chefin", grund: "", aufgehoben_am: null }],
});
