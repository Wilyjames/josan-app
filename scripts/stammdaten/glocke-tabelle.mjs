// ============================================================
//  29.10.2026 · K4-NOTIF-WERKZEUGE (Koordinator #43 6501224852) — DIE GLOCKE
//  EINES WERKZEUGS UNTER read_from["notifications:kv"] = "aus".
//
//  Mit dem Schalter « aus » schreibt die App `state:notifv2` nicht mehr : die
//  Kopie ist EINGEFROREN, die Glocken stehen in der Tabelle `notifications`.
//  Ein Werkzeug, das Glocken liest oder zurückzieht, geht dann durch DIESELBEN
//  Türen wie die App (modules/notifications/repository.js, tabelleMeldungen /
//  tabelleZurueckziehen) : glocke_meldungen und glocke_zurueckziehen, unter der
//  Identität eines Master-Profils (die RPCs verlangen auth.uid() ; Muster
//  scripts/dispo/plan-tabellen.mjs). Kein neues Recht, keine Migration.
//
//  Der Schalter wird GELESEN (app_config.read_from), nie angenommen ; dieselbe
//  Regel wie backendFlag.kvAus : nur unter notifications = "tables".
//
//  `sql(welt, text)` = die Tür des Werkzeugs (scripts/v10/balayage/sql-mondes.mjs),
//  eine Anweisung je Aufruf. Bank : src/__tests__/k4/fit-bereinigen-glocke-pglite.test.js.
// ============================================================

const lit = (s) => `'${String(s).replace(/'/g, "''")}'`;
const json = (v) => (typeof v === "string" ? JSON.parse(v) : v);
const textArray = (ids) => `array[${ids.map(lit).join(", ")}]::text[]`;

/** Réplique de backendFlag.kvAus("notifications"), sur la carte d'équipe lue. */
export function notifKvAusVon(karte) {
  const k = karte && typeof karte === "object" ? karte : {};
  return k.notifications === "tables" && k["notifications:kv"] === "aus";
}

/** Le Schalter, lu dans le monde. Une lecture illisible lève (refus de l'appelant). */
export async function notifKvAus(sql, welt) {
  const l = await sql(welt, "select value from public.app_config where key = 'read_from'");
  if (!Array.isArray(l)) throw new Error("lecture de app_config.read_from illisible");
  return notifKvAusVon(l.length ? json(l[0].value) : {});
}

async function akteur(sql, welt) {
  const l = await sql(welt, "select id from public.profiles where drole = 'master' and coalesce(aktiv, true) order by created_at nulls last, id limit 1");
  const id = Array.isArray(l) && l[0] && l[0].id;
  if (!id) throw new Error("aucun profil master actif : la table notifications ne se lit pas sans identité");
  return String(id);
}
const unter = (id) => `with c as materialized (select set_config('request.jwt.claims', ${lit(JSON.stringify({ sub: id, role: "authenticated" }))}, true) as x)`;

/** Les avis posés, un par quelle_id, non retirés — glocke_meldungen, rendus
 *  dans la forme de la cloche (comme zeileAlsMeldung : id = quelle_id). */
export async function glockeTabelleLesen(sql, welt) {
  const a = await akteur(sql, welt);
  //  L'argument dépend de `c` : la fonction ne part qu'après la pose de l'identité.
  const l = await sql(welt, `${unter(a)} select coalesce(jsonb_agg(to_jsonb(m)), '[]'::jsonb) as r
    from c cross join lateral public.glocke_meldungen(case when c.x is null then null::text[] end) m`);
  const zeilen = json((Array.isArray(l) && l[0] && l[0].r) || "[]") || [];
  return zeilen.map((z) => ({ ...(z.daten && typeof z.daten === "object" ? z.daten : {}),
    id: z.quelle_id, an: z.an || null, typ: z.typ, prioritaet: z.prioritaet, titel: z.titel, text: z.text || "",
    ziel: z.ziel || null, deadline: z.deadline || null, created_at: z.created_at }));
}

/** Retire ces avis chez tous leurs destinataires (glocke_zurueckziehen). Rend le nombre de lignes. */
export async function glockeTabelleZurueckziehen(sql, welt, ids) {
  const liste = (ids || []).filter(Boolean).map(String);
  if (!liste.length) return 0;
  const a = await akteur(sql, welt);
  const l = await sql(welt, `${unter(a)} select public.glocke_zurueckziehen(${textArray(liste)}) as n from c`);
  return Number(Array.isArray(l) && l[0] && l[0].n) || 0;
}

/** L'heure du monde (pour la photo : ce qui est retiré APRÈS elle revient au retour). */
export async function weltZeit(sql, welt) {
  const l = await sql(welt, "select now() as jetzt");
  const t = Array.isArray(l) && l[0] && l[0].jetzt;
  return t instanceof Date ? t.toISOString() : String(t);
}

/** Le RETOUR d'un retrait de l'outil : ces avis, retirés depuis `ab`, reviennent.
 *  Il n'y a pas de porte RPC pour cela (l'app ne « dé-retire » jamais) : la
 *  phrase est celle du serveur (rôle du monde, sans JWT ; trg_00_schutz laisse
 *  passer quand jwt_rolle() est nul). */
export async function glockeTabelleZurueckholen(sql, welt, ids, ab) {
  const liste = (ids || []).filter(Boolean).map(String);
  if (!liste.length || !ab) return 0;
  const l = await sql(welt, `update public.notifications set zurueckgezogen_am = null
     where quelle_id = any (${textArray(liste)}) and zurueckgezogen_am >= ${lit(ab)}::timestamptz returning quelle_id`);
  return Array.isArray(l) ? l.length : 0;
}
