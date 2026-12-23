// ============================================================
//  23.12.2026 · K11 — LE RENOUVELLEMENT DE SESSION QUI RESTE SUSPENDU A UNE ÉCHÉANCE.
//  read_from["fix:sitzung_haengt_1223"] === "an" (AUS par défaut ; fiche docs/schalter/fix-sitzung-haengt-1223.md), lu dans la mémoire
//  de l'appareil (v2:schalter_gemerkt) : la session se renouvelle avant toute carte.
//
//  auth-js partage UN renouvellement entre tous ses appelants (`refreshingDeferred`) et ne lui donne aucune échéance : une requête que le
//  réseau ne tranche jamais tient toute l'app, « Erneut versuchen » compris ; seul un rechargement en sortait (mesuré à 1440 et 390).
//
//  Sous AN, la requête suspendue est COUPÉE, puis renvoyée. auth-js ne voit qu'une seule demande, plus longue : pour lui rien n'a échoué,
//  donc rien n'est effacé et personne n'est déconnecté.
//   · Un jeton ne sert qu'une fois. Un seul envoi à la fois, tous onglets compris : verrou du navigateur (navigator.locks), tenu jusqu'à ce
//     que le nouveau jeton soit ENREGISTRÉ. Avant chaque envoi on relit le jeton enregistré : renouvelé par un autre onglet, on le prend
//     et rien ne part. Renvoyer le même jeton après une réponse perdue est prévu par le serveur (il rend le jeton actif).
//   · Un onglet gelé ne garde pas le verrou pour toujours : au bout de SPERRE_MS on le lui prend, et sa requête est coupée.
//   · Une réponse du serveur, même un refus, et une connexion qui casse passent telles quelles, comme hier.
//   · Page cachée ou hors ligne : pas de nouvel envoi. Navigateur sans verrou : le chemin d'hier, sans échéance.
// ============================================================
export const SITZUNG_HAENGT_SCHALTER = "fix:sitzung_haengt_1223";
export const SPERRE_NAME = "josan:sitzung-erneuern", SPERRE_MS = 75_000, GESPEICHERT_MS = 3_000;
/** L'échéance de l'envoi n° `n` : elle grandit, un serveur lent finit par répondre. */
export const fristVor = (n) => [20_000, 30_000, 45_000][n] || 60_000;

export function sitzungHaengtAn() {
  try { return typeof localStorage !== "undefined" && JSON.parse(localStorage.getItem("v2:schalter_gemerkt") || "{}")[SITZUNG_HAENGT_SCHALTER] === "an"; } catch { return false; }
}
const istErneuerung = (u) => /\/auth\/v1\/token\?(?:.*&)?grant_type=refresh_token(?:&|$)/.test(String(u && u.url ? u.url : u));
/** Une autre session enregistrée ? L'échéance aussi : un serveur sans rotation rend le même jeton. */
const andere = (a, b) => a.refresh_token !== b.refresh_token || a.access_token !== b.access_token || a.expires_at !== b.expires_at;
const schlafen = (ms) => new Promise((ok) => { setTimeout(ok, ms); });
const standardSperre = () => { try { return typeof navigator !== "undefined" && navigator.locks && typeof navigator.locks.request === "function" ? navigator.locks : null; } catch { return null; } };
const standardKann = () => !(typeof document !== "undefined" && document.hidden) && !(typeof navigator !== "undefined" && navigator.onLine === false);

/** Enveloppe le `fetch` du client Supabase. @param gespeichert () => la session enregistrée sur l'appareil, ou null */
export function sitzungErneuernFetch(weiter, { gespeichert, an = sitzungHaengtAn, sperre = standardSperre, kann = standardKann, zufall = Math.random }) {
  const lesen = () => { try { return gespeichert() || null; } catch { return null; } };
  return (u, o) => {
    if (!istErneuerung(u) || !o || !an()) return weiter(u, o);
    let mein = null; try { mein = JSON.parse(o.body).refresh_token; } catch { /* corps inconnu : le chemin d'hier */ }
    const s = sperre(); return mein && s ? erneuern(u, o, mein, s) : weiter(u, o);
  };

  async function erneuern(u, o, mein, s) {
    const start = lesen();
    for (let n = 0; ; n++) {
      const r = await einmal(u, o, mein, s, fristVor(n), start);
      if (r) return r;
      do await schlafen(2000 + Math.round(zufall() * 3000)); while (!kann());
    }
  }
  /** Un envoi sous le verrou. Rend la réponse, ou null s'il a été coupé (échéance, verrou repris) ; jette ce que le réseau jette. */
  function einmal(u, o, mein, s, frist, start) {
    return new Promise((ok, nein) => {
      const schnitt = new AbortController(); let geschnitten = false; const schneiden = () => { geschnitten = true; schnitt.abort(); ok(null); };
      const drin = async () => {
        if (geschnitten) return;
        const da = lesen();
        if (!da && start) { nein(new TypeError("Sitzung nicht mehr da")); return; }   // quitté entre-temps, ici ou dans un autre onglet : ce jeton ne repart pas
        let body = o.body;
        if (da && da.refresh_token && (da.refresh_token !== mein || (start && andere(da, start)))) {
          if (da.access_token && da.expires_at * 1000 - Date.now() > 90_000) { ok(new Response(JSON.stringify(da), { status: 200, headers: { "Content-Type": "application/json" } })); return; }   // un autre onglet l'a fait
          body = JSON.stringify({ ...JSON.parse(o.body), refresh_token: da.refresh_token });   // renouvelé ailleurs, puis expiré aussi : l'ancien ne sert plus
        }
        const wecker = setTimeout(schneiden, frist);
        try {
          const a = await weiter(u, { ...o, body, signal: schnitt.signal }), text = await a.text(); clearTimeout(wecker);   // le corps aussi peut rester suspendu
          if (geschnitten) return;
          ok(new Response(text || null, { status: a.status, statusText: a.statusText, headers: a.headers }));
          if (a.ok) for (const bis = Date.now() + GESPEICHERT_MS; Date.now() < bis; await schlafen(50)) { const j = lesen(); if (!j || (da && andere(j, da))) break; }
        } catch (e) { clearTimeout(wecker); if (!geschnitten) nein(e); }
      };
      const warten = new AbortController(); let dran = false; const uhr = setTimeout(() => warten.abort(), SPERRE_MS);
      const eintritt = () => { dran = true; clearTimeout(uhr); return drin(); };
      s.request(SPERRE_NAME, { signal: warten.signal }, eintritt)
        .catch((e) => { if (dran || !warten.signal.aborted) throw e; return s.request(SPERRE_NAME, { steal: true }, eintritt); })
        .catch(schneiden);   // le verrou nous a été repris : notre envoi s'arrête, et on se remet dans la file
    });
  }
}
