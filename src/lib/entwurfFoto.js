// ============================================================
//  MA-TELEFON · 24.12.2026 — LA PHOTO D'UNE SAISIE COMMENCÉE, gardée sur le téléphone (lib/entwurfTelefon.js, même clé, AUS).
//  Une photo ne tient pas dans localStorage : base `josan-entwurf` (IndexedDB), par la porte de dateiWarteIdb.js. Rien ne part au serveur.
//  Une entrée = un champ de photo d'une feuille : { konto, t, dateien: [{ name, type, buf }] }. Les octets, pas l'objet du navigateur :
//  celui d'un appareil photo ne se relit pas toujours après la fermeture de l'app.
//  Les gestes passent l'un après l'autre : un « effacer » qui suit un « garder » efface toujours.
// ============================================================
import { dateiWarteIdb } from "./dateiWarteIdb.js";

export const HOECHSTENS = 12, HOECHST_BYTES = 40 * 1048576;
const TREN = "\u0001", lesen = (f) => new Response(f).arrayBuffer();

export function fotoLager({ konto, haltbar, jetzt = Date.now, tor = dateiWarteIdb(undefined, "josan-entwurf") }) {
  let kette = Promise.resolve(); if (!tor) return null;
  const reihe = (fn) => { const r = kette.then(fn); kette = r.catch(() => {}); return r.catch(() => null); };   // plein ou bloqué : l'app marche comme avant
  const gilt = (e) => !!e && !!e.konto && e.konto === konto() && jetzt() - e.t < haltbar;
  const alle = async (f, fn) => { for (const k of await tor.keys()) if (String(k).startsWith(f + TREN)) await fn(k); };
  return {
    /** `dazu` : le champ prend plusieurs photos, elles s'ajoutent ; sinon la nouvelle remplace. */
    legen: (form, feld, dateien, dazu) => reihe(async () => {
      const k = konto(); if (!k) return; const key = form + TREN + feld, alt = dazu ? await tor.get(key) : null, d = gilt(alt) ? alt.dateien : [];
      for (const f of dateien) d.push({ name: f.name, type: f.type, buf: await lesen(f) });
      if (d.length > HOECHSTENS || d.reduce((s, x) => s + x.buf.byteLength, 0) > HOECHST_BYTES) await tor.del(key); else await tor.set(key, { konto: k, t: jetzt(), dateien: d });
    }),
    holen: (form, feld) => reihe(async () => { const e = await tor.get(form + TREN + feld); return gilt(e) ? e.dateien.map((x) => new File([x.buf], x.name, { type: x.type })) : []; }),
    /** Une photo retirée à la main ne revient pas : la place touchée si les comptes tombent juste, sinon tout le champ s'oublie. */
    ohne: (form, feld, platz, anzahl) => reihe(async () => { const key = form + TREN + feld, e = await tor.get(key); if (!e) return;
      if (e.dateien.length !== anzahl || anzahl < 2) await tor.del(key); else await tor.set(key, { ...e, dateien: e.dateien.filter((_, i) => i !== platz) }); }),
    weg: (form, feld) => reihe(() => (feld === undefined ? alle(form, tor.del) : tor.del(form + TREN + feld))),
    /** Le ménage : trop vieux, d'un autre compte que `k` (vide : personne n'est connecté, rien n'est à un autre), ou plus nommé par le brouillon. */
    kehren: (k, genannt) => reihe(async () => { for (const key of await tor.keys()) { const e = await tor.get(key); if (!e || jetzt() - e.t >= haltbar || (k && e.konto !== k) || !genannt(...String(key).split(TREN))) await tor.del(key); } }),
    /** « Abmelden » : tout part, après ce qui était encore en train de s'écrire. */
    alles: () => reihe(async () => { for (const key of await tor.keys()) await tor.del(key); }),
  };
}
