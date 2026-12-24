// ============================================================
//  C24b (17.12.2026) — le lecteur du catalogue (_katalog-aus-den-migrationen.mjs) apprend UNE forme de plus,
//  celle de 20261217200600_tabellen_klassen_1217.sql (déjà posée en prod, donc pas modifiée) :
//
//    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung)
//    select t, k, b, null, 0 from (values ('…','…','…'), …) v(t, k, b)
//    where to_regclass('public.' || t) is not null
//    on conflict (tabelle) do nothing
//
//  Rend la même chose que le lecteur obtient d'un « insert … values » nu : [texte, colonnes, tuples réécrits].
//  Seule cette forme exacte est déballée. Tout le reste rend null, et le lecteur LÈVE comme avant (refus plutôt que silence).
//  Une expression de la liste « select » qui n'est ni un nom de l'alias, ni null, ni un nombre, ni une chaîne → lève aussi.
// ============================================================

const FORM = /^insert into public\.tabellen_klassen \(([^)]*)\) select (.+?) from \(values (.*)\) ([a-z_]+) ?\(([^)]*)\)(?: where to_regclass\('public\.' \|\| ([a-z_]+)\) is not null)?( on conflict \(tabelle\) do nothing)?$/i;   // B LOT 53 (18.12) : le « where to_regclass » devient facultatif — forme de 20261217202000/202100 (AUTO-MAX, posées en prod, non modifiables) et 202200, qui classent leurs propres tables, créées juste avant

/** Les éléments bruts d'un tuple (guillemets gardés), virgules dans les chaînes respectées. */
function roh(tuple) {
  const out = [];
  let cur = "", q = false;
  for (let i = 0; i < tuple.length; i++) {
    const c = tuple[i];
    if (q) { cur += c; if (c === "'") { if (tuple[i + 1] === "'") { cur += "'"; i++; } else q = false; } continue; }
    if (c === "'") { q = true; cur += c; continue; }
    if (c === ",") { out.push(cur.trim()); cur = ""; continue; }
    cur += c;
  }
  out.push(cur.trim());
  return out;
}

/** Les tuples d'une clause « values », parenthèses et chaînes respectées. */
function tupelRoh(body) {
  const out = [];
  let cur = "", depth = 0, q = false;
  for (let i = 0; i < body.length; i++) {
    const c = body[i];
    if (q) { cur += c; if (c === "'") { if (body[i + 1] === "'") { cur += "'"; i++; } else q = false; } continue; }
    if (c === "'") { q = true; cur += c; continue; }
    if (c === "(") { depth++; if (depth === 1) { cur = ""; continue; } }
    else if (c === ")") { depth--; if (depth === 0) { out.push(cur); cur = ""; continue; } }
    if (depth > 0) cur += c;
  }
  return out;
}

/** 20261224004200 : « from unnest(array['a', 'b']) t » dit la même chose que « from (values ('a'), ('b')) unnest(t) » ; seules des tables nommées passent. */
const UNNEST = / from unnest\(array\[((?:'[a-z0-9_]+'(?:, )?)+)\]\) ([a-z]+)(?= where | on conflict |$)/i;
export function auswahlWerte(roheForm) {
  const norm = roheForm.replace(UNNEST, (_, l, t) => ` from (values ${l.match(/'[a-z0-9_]+'/gi).map((x) => `(${x})`).join(", ")}) unnest(${t})`);
  const m = FORM.exec(norm);
  if (!m) return null;
  const [, cols, auswahl, values, , aliasCols, wo] = m;
  const namen = aliasCols.split(",").map((s) => s.trim().toLowerCase());
  const ausdruecke = roh(auswahl);
  if (wo && !namen.includes(wo.toLowerCase())) throw new Error(`tabellen_klassen : « to_regclass » porte sur « ${wo} », absent de l'alias (${namen.join(", ")}).`);
  if (ausdruecke.length !== cols.split(",").length) throw new Error("tabellen_klassen : la liste « select » n'a pas autant d'expressions que de colonnes.");
  for (const a of ausdruecke) {
    if (!namen.includes(a.toLowerCase()) && !/^(null|-?\d+|'(?:[^']|'')*')$/i.test(a)) {
      throw new Error(`tabellen_klassen : expression « ${a} » dans la liste « select », que le lecteur du banc ne sait pas lire.`);
    }
  }
  const zeilen = tupelRoh(values).map((t) => {
    const v = roh(t);
    if (v.length !== namen.length) throw new Error(`tabellen_klassen : un tuple de ${v.length} valeurs pour un alias de ${namen.length} colonnes.`);
    return `(${ausdruecke.map((a) => (namen.includes(a.toLowerCase()) ? v[namen.indexOf(a.toLowerCase())] : a)).join(", ")})`;
  });
  return [norm, cols, zeilen.join(", ")];
}
