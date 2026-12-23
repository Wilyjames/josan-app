// ============================================================
//  23.12.2026 · A5-MITTEILUNGEN — CE QUI EST POSÉ ENSEMBLE PART ENSEMBLE.
//
//  Réglages lus (chemin normal, « tables ») : une vue qui appelle `sende` cent
//  fois de suite faisait cent questions et cent envois. Les cloches posées dans
//  le même tour partent maintenant par la porte du lot (`sendeAlle`), au plus
//  cent à la fois ; chaque appelant reçoit la réponse de SA cloche.
//   · une seule cloche : le chemin d'hier, sans détour ;
//   · la même cloche deux fois : une fois à l'identique, sinon l'une APRÈS
//     l'autre, dans l'ordre des appels (la dernière gagne) ;
//   · une panne (réseau, 5xx) : le lot est déjà gardé sur l'appareil par la
//     porte ; chaque appelant l'apprend, rien n'est redemandé ici ;
//   · un refus ne fait pas tomber les autres : le lot est coupé en deux,
//     jusqu'à la cloche refusée, huit refus au plus, puis une par une.
//  Module sans import. `lot(liste)` et `einzeln(n)` jettent ; `spaeter(e)` : « pas maintenant ».
// ============================================================
export const BUENDEL_MAX = 100;
export const BUENDEL_REFUS = 8;

export function buendler({ einzeln, lot, spaeter = () => false, gleich = (a, b) => a === b, vorHalbieren = () => () => {} }) {
  let offen = null;
  const allein = (e) => Promise.resolve().then(() => einzeln(e.n)).then(e.ok, e.nein);

  async function stueck(teil, rest) {
    if (teil.length === 1) return allein(teil[0]);
    if (rest.n <= 0) { for (const e of teil) await allein(e); return undefined; }
    const zurueck = vorHalbieren(teil.map((e) => e.n));
    let r;
    try { r = await lot(teil.map((e) => e.n)); }
    catch (err) {
      if (spaeter(err)) { for (const e of teil) e.nein(err); return undefined; }
      zurueck(); rest.n -= 1;
      const m = Math.ceil(teil.length / 2);
      await stueck(teil.slice(0, m), rest); return stueck(teil.slice(m), rest);
    }
    teil.forEach((e, i) => e.ok(r[i]));
    return undefined;
  }

  async function verteilen(alle) {
    let dran = alle;
    while (dran.length) {
      const jetzt = [], danach = [], je = new Map();
      for (const e of dran) {
        const id = e.n && e.n.id ? String(e.n.id) : "", da = id && je.get(id);
        if (!da) { if (id) je.set(id, e); jetzt.push(e); }
        else if (!danach.some((d) => String(d.n.id) === id) && gleich(da.n, e.n)) { const { ok, nein } = da; da.ok = (v) => { ok(v); e.ok(v); }; da.nein = (f) => { nein(f); e.nein(f); }; }
        else danach.push(e);
      }
      for (let i = 0; i < jetzt.length; i += BUENDEL_MAX) await stueck(jetzt.slice(i, i + BUENDEL_MAX), { n: BUENDEL_REFUS });
      dran = danach;
    }
  }

  return (n) => new Promise((ok, nein) => {
    if (!offen) { offen = []; queueMicrotask(() => { const alle = offen; offen = null; verteilen(alle); }); }
    offen.push({ n, ok, nein });
  });
}
