// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT : LA DERNIÈRE LECTURE, GARDÉE (C2-VITESSE-SERVEUR, 23.12.2026).
//  `letzteLesung` : ce que la page montre à l'ouverture, avec l'heure de cette lecture. `ablegen` : ranger un passage COMPLET.
//  Table planspiel_fassung ; écriture par la seule fonction planspiel_fassung_ablegen (tout compte actif du bureau, à sa propre place : 20261223149000). La place est « fassung.compte.droits » (20261223120000) :
//  la base ne rend que celle du compte connecté, sous ses droits d'aujourd'hui. Jamais la ligne sans point : c'est la lecture de quelqu'un d'autre.
//  Un échec ici ne gêne jamais la page : il est rendu, pas lancé. Un passage troué n'est jamais rangé (il cacherait un « nicht gelesen »).
// ============================================================
export const ABLAGE_ABSTAND_MS = 5 * 60_000   // un passage direct toutes les quelques secondes ne doit pas réécrire la base à chaque fois

/** → { teile: { d1: …, … }, gelesen: ms } ; { teile: null, grund } si rien n'est rangé, si c'est refusé ou illisible. */
export async function letzteLesung(sb, fassung, namen = null) {
  try {
    let q = sb.from("planspiel_fassung").select("teil,inhalt,hinterlegt_am").like("fassung", `${fassung}.*`)
    if (namen) q = q.in("teil", namen)
    const { data, error } = await q
    if (error) return { teile: null, grund: error.code === "42501" ? "für dein Profil nicht sichtbar" : "nicht gelesen" }
    const z = data || []
    if (!z.length || (namen && namen.some((n) => !z.some((x) => x.teil === n)))) return { teile: null, grund: "noch keine Lesung hinterlegt" }
    // l'heure la plus ANCIENNE des parties : jamais plus frais que le contenu
    return { teile: Object.fromEntries(z.map((x) => [x.teil, x.inhalt])), gelesen: Math.min(...z.map((x) => Date.parse(x.hinterlegt_am))) }
  } catch { return { teile: null, grund: "nicht gelesen" } }
}

/** Le rangement d'une page ouverte : retient l'heure du dernier envoi. */
export function ablageNeu(sb, fassung, { abstand = ABLAGE_ABSTAND_MS } = {}) {
  let zuletzt = -Infinity, laeuft = false, zu = false   // zu : la base refuse à ce compte de ranger ; on ne redemande pas
  /** @param {{ gelesen: number, teile: object, bericht?: Array<{ zustand: string }> }} lauf */
  return async function ablegen({ gelesen, teile, bericht = [] }) {
    if (bericht.some((b) => b.zustand === "fehler" || b.zustand === "ausgelassen")) return { ok: false, grund: "unvollstaendig" }
    if (zu) return { ok: false, grund: "42501" }
    if (laeuft || gelesen - zuletzt < abstand) return { ok: false, grund: "zu_frisch" }
    laeuft = true
    try {
      const { data, error } = await sb.rpc("planspiel_fassung_ablegen", { p_fassung: fassung, p_gelesen: new Date(gelesen).toISOString(), p_teile: teile })
      if (error) { zu = error.code === "42501"; return { ok: false, grund: error.code || "fehler" } }
      if (data && data.ok) zuletzt = gelesen
      return data || { ok: false, grund: "fehler" }
    } catch { return { ok: false, grund: "netz" } } finally { laeuft = false }
  }
}
