// Z5-SERVER · 23.12.2026 — QUI PORTE UN ABLAUF, côté serveur : la même règle que zustaendig-bauen.mjs (Z1), écrite dans 20261223200000 entre les marques « traeger ».
// Pourquoi : un ordre porte l'id du code (« D4.phasec.lnBuero »), jumeau_katalog_1216 l'autre forme, avec 224 Abläufe absents : la jointure ne trouvait personne.
// Deux listes tirées de docs/ablaeufe-1217/KATALOG.json : { id: [métiers du bureau] } sans la paie, et les Abläufe de paie dont le nom ne le dit pas.
// Usage : node scripts/zwilling-neu-1223/traeger-sql.mjs [--pruefen]
import fs from "node:fs"; import { motorId } from "../../src/lib/zwilling/motorId1217.js";
const WEG = (p) => new URL("../../" + p, import.meta.url), ZIEL = WEG("supabase/migrations/20261223200000_zwilling_schirm_socle.sql"), VON = "-- traeger : généré par scripts/zwilling-neu-1223/traeger-sql.mjs, ne pas écrire à la main\n", BIS = "-- fin traeger\n";
export const katalog = () => JSON.parse(fs.readFileSync(WEG("docs/ablaeufe-1217/KATALOG.json"), "utf8")).ablaeufe;
/** L'id que jumeau_katalog_1216 donne au même Ablauf. */
export const serverId = (id) => motorId(id.replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase().replace(/[^a-z0-9]+/g, "_"));
export const traeger = (kat = katalog()) => Object.fromEntries(kat.filter((a) => !a.paie).map((a) => [a.id, [...new Set(a.schritte.map((s) => s.profil))].filter((p) => p && !["system", "jedes", "mitarbeiter"].includes(p)).sort()]).filter(([, p]) => p.length).sort(([a], [b]) => (a < b ? -1 : 1)));
export const paieOhneWort = (kat = katalog()) => kat.filter((a) => a.paie && !/(^|[._])lohn/i.test(a.id)).flatMap((a) => [a.id, serverId(a.id)]).sort();
export const sql = () => `${VON}create or replace function public.zwilling_schirm_lohn(p_ablauf text)
returns boolean language sql immutable security definer set search_path = '' as $$
  select coalesce(p_ablauf, '') ~* '(^|[._])lohn' or coalesce(p_ablauf, '') = any (array[
${paieOhneWort().map((x) => `    '${x}'`).join(",\n")}]);
$$;
create or replace function public.zwilling_schirm_traeger(p_ablaeufe text[])
returns table (ablauf text, profile jsonb) language plpgsql stable security definer set search_path = '' as $$
begin
  return query with k as materialized (select '{
${Object.entries(traeger()).map(([a, p]) => `"${a}":${JSON.stringify(p)}`).join(",\n")}
}'::jsonb k)
  select x.a, coalesce(k.k -> x.a, (select jsonb_agg(distinct j.profil order by j.profil) from public.jumeau_katalog_1216 j where j.ablauf_id = public.zwilling_schirm_ablauf_id(x.a) and j.profil not in ('system', 'jedes', 'mitarbeiter')))
    from (select distinct u.a from unnest(p_ablaeufe) u(a) where u.a is not null and not public.zwilling_schirm_lohn(u.a)) x, k;
end;
$$;
${BIS}`;
if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const alt = fs.readFileSync(ZIEL, "utf8"), a = alt.indexOf(VON), b = alt.indexOf(BIS, a); if (a < 0 || b < 0) throw new Error("marques absentes");
  const neu = alt.slice(0, a) + sql() + alt.slice(b + BIS.length);
  if (process.argv.includes("--pruefen")) { console.log(alt === neu ? "20261223200000 : à jour" : "20261223200000 : À REFAIRE"); process.exit(alt === neu ? 0 : 1); }
  fs.writeFileSync(ZIEL, neu); console.log("écrit", sql().length, "octets,", Object.keys(traeger()).length, "Abläufe,", paieOhneWort().length / 2, "de paie sans le mot");
}
