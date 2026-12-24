// ============================================================
//  REVUE bestaetigung · 11.11.2026 — un « moteur de rendu » minimal pour
//  jouer les hooks du module SANS jsdom : il garde les emplacements d'un
//  rendu à l'autre (useState/useRef/useMemo/useEffect) comme React le fait,
//  et compare les dépendances avec Object.is. Il sert à prouver ce que les
//  dépendances d'un useMemo FONT (recalcul ou pas), pas ce qu'elles disent.
// ============================================================
export function moteur() {
  const H = { slots: [], i: 0, effekte: [], gestartet: false };
  const reactMock = (R) => ({
    ...R,
    useState: (init) => {
      const i = H.i++;
      if (!(i in H.slots)) H.slots[i] = { v: typeof init === "function" ? init() : init };
      const s = H.slots[i];
      return [s.v, (v) => { s.v = typeof v === "function" ? v(s.v) : v; }];
    },
    // 24.12 : usePersonenLage lit un magasin externe ; un rendu lit sa valeur du moment, comme React.
    useSyncExternalStore: (abonnieren, lesen) => lesen(),
    useRef: (v) => { const i = H.i++; if (!(i in H.slots)) H.slots[i] = { current: v }; return H.slots[i]; },
    useEffect: (f, deps) => { const i = H.i++; const alt = H.slots[i];
      if (!alt || !deps || alt.deps.length !== deps.length || alt.deps.some((d, k) => !Object.is(d, deps[k]))) {
        H.slots[i] = { deps: deps || [] }; H.effekte.push(f); } },
    useSyncExternalStore: (_abonnieren, lesen) => lesen(),   // Z4 24.12 : useUnbestaetigt liest die Lage der Personen
    useMemo: (f, deps) => {
      const i = H.i++; const alt = H.slots[i];
      if (alt && deps && alt.deps.length === deps.length && alt.deps.every((d, k) => Object.is(d, deps[k]))) return alt.v;
      const v = f(); H.slots[i] = { v, deps: deps || [] }; return v;
    },
  });
  const rendern = (hook) => {
    H.i = 0; H.effekte = [];
    const r = hook();
    for (const f of H.effekte) f();
    return r;
  };
  return { H, reactMock, rendern };
}
