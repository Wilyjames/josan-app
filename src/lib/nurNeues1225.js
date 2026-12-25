// ============================================================
//  Z1 · 25.12.2026 — UNE RÉPONSE IDENTIQUE NE VOYAGE PLUS. Clé read_from["lesen:nur_neues_1225"] = "an" (AUS : chaque lecture part telle quelle).
//  Les grandes lectures répétées d'une page ouverte passent par nur_neues_lesen_1225 (20261224017400) : le serveur fait LA MÊME lecture, avec les mêmes
//  droits, et ne renvoie le contenu que si son empreinte a changé ; sinon la dernière réponse sert, avec l'heure de lecture du serveur (« gelesen_am »).
//  L'écran n'est jamais moins frais : la question part à chaque fois. Le démarrage (RUHE_MS) garde ses propres chemins (paquet d'ouverture, partage), sauf :
//   · SOFORT : la file et « Mein Zwilling », relues deux à quatre fois dans les dix premières secondes, presque toujours mot pour mot (mesuré, 25.12.) ;
//   · GERAET : la carte des clés et la table des droits (31 Ko à chaque ouverture). La dernière réponse reste sur l'appareil, par compte, effacée à la sortie
//     (geraetTeile1224.js) ; elle ne sert que si le serveur vient de nommer la même empreinte. Rien d'une personne ni d'un chantier n'y est rangé.
//  Porte absente (base pas encore à jour) : la lecture d'origine, et la porte n'est plus demandée. Un refus est rendu tel quel. Mémoire de l'onglet.
//  Banc : src/__tests__/serveur-1225/nur-neues.test.js et nur-neues-pglite.test.js
// ============================================================
export const NUR_NEUES_SCHALTER = "lesen:nur_neues_1225", TUER = "nur_neues_lesen_1225";
export const RUHE_MS = 45 * 1000, MAX_ZEICHEN = 12 * 1024 * 1024;
export const SOFORT = new Set(["zwilling_fakten_lesen", "zwilling_schirm_mein_lesen"]), GERAET = new Set(["app_config", "role_permissions"]), GERAET_FRIST_MS = 250;
const FEST = { zwilling_schirm_mein_lesen: [], zwilling_fakten_lesen: [], planspiel_buendel_lesen_1223: ["p_rufe"], planspiel_buendel_teile_1224_lesen: ["p_rufe"], plan_wochen_lesen: ["p_tags"], tagesbericht_vertretungsplan: ["p_von", "p_bis"],
  zwilling_katalog_lesen: [], zwilling_autonomie_lesen: [], planspiel_fassung_fakten: [], planspiel_fassung_fakten_meine_1223: [], netz_profil_verteilung_lesen: [], planbar_medizinisch: ["p_fragen"], zwilling_auftraege_schluessel_lesen: ["p_schluessel"] };

/** Rein : { f, a } pour la porte, ou null (cette demande part telle quelle). */
export function rufDer(t) {
  let u; try { u = new URL(t.url, "http://x"); } catch { return null; }
  const m = /\/rest\/v1\/(.+)$/.exec(u.pathname); if (!m) return null; const q = u.searchParams, nur = (...n) => [...q.keys()].sort().join() === n.sort().join();
  if (t.methode === "POST") {
    const f = m[1].slice(4), felder = m[1].startsWith("rpc/") && Object.prototype.hasOwnProperty.call(FEST, f) ? FEST[f] : null; if (!felder || [...q.keys()].length) return null;
    let a; try { a = JSON.parse(t.body || "{}"); } catch { return null; }
    return a && typeof a === "object" && !Array.isArray(a) && Object.keys(a).sort().join() === [...felder].sort().join() ? { f, a } : null;
  }
  if (t.methode !== "GET") return null;
  if (m[1] === "app_config" && nur("select", "key") && q.get("select") === "key,value") { const l = /^in\.\(([a-z0-9_,]+)\)$/.exec(q.get("key")); return l ? { f: "app_config", a: { keys: l[1].split(",") } } : null; }
  if (m[1] === "role_permissions" && nur("select", "order", "offset", "limit") && q.get("select") === "rolle,permission" && q.get("order") === "rolle.asc,permission.asc" && /^\d+$/.test(q.get("offset")) && /^\d+$/.test(q.get("limit")) && +q.get("limit") <= 1000) return { f: "role_permissions", a: { von: +q.get("offset"), zahl: +q.get("limit") } };
  return null;
}

const KOPF = /^\{"h":"([0-9a-f]{32})","d":/;
/** Rein : la réponse de la porte → { h, text } (neuf), { h, am, gleich } ou null (illisible). */
export function antwortLesen(roh) {
  const m = KOPF.exec(roh); if (m && roh.endsWith("}")) return { h: m[1], text: roh.slice(m[0].length, -1) };
  let x; try { x = JSON.parse(roh); } catch { return null; } return x && typeof x.h === "string" && !("d" in x) ? { h: x.h, am: typeof x.am === "string" ? x.am : null, gleich: true } : null;
}
export const mitZeit = (text, am) => (am ? text.replace(/("gelesen_am"\s*:\s*)"[^"]*"/g, (_, vor) => vor + JSON.stringify(am)) : text);

/** Rein : le compte d'une demande (« sub » de son jeton), ou null. */
export function kontoDer(headers) { try { const h = new Headers(headers || {}).get("authorization") || "", x = JSON.parse(atob(h.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))); return typeof x.sub === "string" && x.sub ? x.sub : null; } catch { return null; } }

/** `geraet` : geraetTeile1224.js, ou null. */
export function nurNeues({ an, geraet = null, uhr = () => Date.now(), start = Date.now(), antwort = (text) => new Response(text, { status: 200, headers: { "content-type": "application/json; charset=utf-8" } }) }) {
  const lager = new Map(); let zeichen = 0, fehlt = false, stand = 0;
  const weg = (n) => { const e = lager.get(n); if (e) { zeichen -= e.text.length; lager.delete(n); } };
  return {
    leeren() { stand += 1; lager.clear(); zeichen = 0; }, zahl: () => lager.size,
    /** La réponse (promesse), ou null : cette demande part telle quelle. `f` : le fetch d'en dessous. */
    lesen(t, f, u, o) {
      if (fehlt || !an()) return null;
      const r = rufDer(t), liegt = !!r && !!geraet && GERAET.has(r.f); if (!r || (uhr() - start < RUHE_MS && !liegt && !SOFORT.has(r.f))) return null;
      const name = r.f + "|" + JSON.stringify(r.a), konto = liegt ? kontoDer(t.headers) : null;
      return liegt && konto && !lager.has(name) ? vomGeraet(name, konto).then(() => fragen(r, name, konto, t, f, u, o)) : fragen(r, name, konto, t, f, u, o);
    },
  };
  /** La copie de l'appareil entre en mémoire ; magasin absent, lent ou illisible : sans elle, la réponse vient entière. */
  function vomGeraet(name, konto) {
    const gen = stand; let uhrId;
    return Promise.race([Promise.resolve().then(() => geraet.laden(konto, "nur_neues:" + name)), new Promise((ok) => { uhrId = setTimeout(ok, GERAET_FRIST_MS, null); })]).then((m) => {
      const e = m && [...m][0]; if (!e || gen !== stand || lager.has(name) || !/^[0-9a-f]{32}$/.test(e[0]) || typeof e[1] !== "string") return; lager.set(name, { h: e[0], text: e[1] }); zeichen += e[1].length;
    }).catch(() => {}).finally(() => clearTimeout(uhrId));
  }
  function fragen(r, name, konto, t, f, u, o) {
    const alt = lager.get(name), gerGen = konto ? geraet.generation() : 0, gen = stand, basis = t.url.slice(0, t.url.indexOf("/rest/v1/") + 9);
    const kopf = new Headers(t.headers || {}); for (const x of ["accept-profile", "range", "range-unit", "prefer"]) kopf.delete(x); kopf.set("content-type", "application/json"); kopf.set("accept", "application/json");
    return Promise.resolve(f(basis + "rpc/" + TUER, { method: "POST", headers: kopf, body: JSON.stringify({ p_f: r.f, p_a: r.a, p_h: alt ? alt.h : null }), signal: (o && o.signal) || undefined })).then(async (res) => {
      if (!res) return res; if (res.status === 404) { fehlt = true; return f(u, o); }
      if (res.status >= 500 && GERAET.has(r.f)) return f(u, o);   // sans la carte des clés, rien ne démarre bien : la lecture d'origine
      if (res.status !== 200) return res;
      const x = antwortLesen(await res.text()); if (!x) return f(u, o);
      if (x.gleich) { if (!alt || alt.h !== x.h) return f(u, o); return antwort(mitZeit(alt.text, x.am)); }
      if (gen === stand) { weg(name); lager.set(name, x); zeichen += x.text.length; while (zeichen > MAX_ZEICHEN && lager.size > 1) weg(lager.keys().next().value); if (konto) Promise.resolve(geraet.merken(konto, "nur_neues:" + name, [[x.h, x.text]], gerGen)).catch(() => {}); }
      return antwort(x.text);
    });
  }
}
