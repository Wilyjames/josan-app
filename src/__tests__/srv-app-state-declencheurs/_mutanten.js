// Mutants SQL de 20261107100000 : chaque { von → nach } est une erreur plausible
// d'écriture de la migration. Le banc ④ exige qu'aucun ne survive à ① ou ②.
const W = (when, fn) => `when (${when})\n      execute function public.${fn}();`;
const STAMM = "new.key in ('app:stammdaten', 'demo:app:stammdaten')";
const G = "coalesce(current_setting('request.jwt.claims', true), '') <> ''\n            and coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '') <> 'service_role'";
const m = (name, when, fn, neu) => ({ name, von: W(when, fn), nach: W(neu, fn) });
const KEYS = [
  ["override", STAMM, "app_state_override_uebernehmen", "'app:stammdaten'"],
  ["schreibrechte", STAMM, "app_state_schreibrechte_garde", "'app:stammdaten'"],
  ["ma_tausch", "new.key in ('state:sonstige_antraege', 'demo:state:sonstige_antraege')", "app_state_ma_tausch_garde", "'state:sonstige_antraege'"],
  ["ist", "new.key in ('state:ist', 'demo:state:ist')", "app_state_ist_pruefung_garde", "'state:ist'"],
  ["material_code", "new.key in ('state:material', 'demo:state:material')", "app_state_material_code_garde", "'state:material'"],
];
export const MUTANTEN = [
  ...KEYS.flatMap(([n, w, fn, nurEcht]) => [
    m(`${n}: demo: oublié`, w, fn, `new.key = ${nurEcht}`),
    m(`${n}: seulement demo:`, w, fn, `new.key = 'demo:' || ${nurEcht}`),
    m(`${n}: WHEN fausse`, w, fn, "false"),
    m(`${n}: WHEN vraie`, w, fn, "true"),
    m(`${n}: like au lieu de in`, w, fn, `new.key like ${nurEcht.slice(0, -1)}%'`),
  ]),
  m("dokumentregel: avec demo:", "new.key = 'app:stammdaten'", "app_state_dokumentregel_wache", STAMM),
  m("dokumentregel: WHEN fausse", "new.key = 'app:stammdaten'", "app_state_dokumentregel_wache", "false"),
  m("dokumentregel: WHEN vraie", "new.key = 'app:stammdaten'", "app_state_dokumentregel_wache", "true"),
  m("dokumentregel: demo seul", "new.key = 'app:stammdaten'", "app_state_dokumentregel_wache", "new.key = 'demo:app:stammdaten'"),
  ...[["ma_eigene", "app_state_ma_eigene_garde"], ["teilrecht", "app_state_teilrecht_garde"], ["feldprojektion", "app_state_feldprojektion_garde"]].flatMap(([n, fn]) => [
    m(`${n}: service_role oublié`, G, fn, "coalesce(current_setting('request.jwt.claims', true), '') <> ''"),
    m(`${n}: sans JWT laissé passer`, G, fn, "coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '') <> 'service_role'"),
    m(`${n}: rôle authenticated exigé dans user_role`, G, fn, "coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'user_role', '') = 'authenticated'"),
    m(`${n}: WHEN fausse`, G, fn, "false"),
    m(`${n}: WHEN vraie`, G, fn, "true"),
  ]),
  ...(() => {
    const w = "strpos(coalesce(current_setting('request.headers', true), ''), 'x-schreib-intent') > 0";
    const fn = "schreib_quittung_setzen";
    return [
      m("quittung: WHEN fausse", w, fn, "false"),
      m("quittung: WHEN vraie", w, fn, "true"),
      m("quittung: >= 0", w, fn, w.replace("> 0", ">= 0")),
      m("quittung: autre en-tête", w, fn, w.replace("x-schreib-intent", "x-client-info")),
    ];
  })(),
  { name: "O1: registre inversé", von: "  if not exists (select 1 from public.app_state_listen_wache w where w.grundschluessel = v_gk) then return null; end if;\n  if tg_op",
    nach: "  if exists (select 1 from public.app_state_listen_wache w where w.grundschluessel = v_gk) then return null; end if;\n  if tg_op" },
  { name: "O1: comparaison inversée", von: "if tg_op = 'UPDATE' and new.value is not distinct from old.value then return null; end if;\n\n  begin",
    nach: "if tg_op = 'UPDATE' and new.value is distinct from old.value then return null; end if;\n\n  begin" },
  { name: "O1: to_regclass inversé", von: "if to_regclass('public.app_state_listen_wache') is null then return null; end if;",
    nach: "if to_regclass('public.app_state_listen_wache') is not null then return null; end if;" },
];
