const fs = require("fs");
const [, , src, tmpl, out] = process.argv;
const all = fs.readFileSync(src, "utf8");
const teil = (name) => { const a = all.indexOf("-- @@ " + name); const b = all.indexOf("\n-- @@ ", a + 5); return all.slice(all.indexOf("\n", a) + 1, b < 0 ? undefined : b).replace(/\s+$/, "\n"); };
const flick = (def, keys) => {
  let d = def.replace("CREATE OR REPLACE FUNCTION", "create or replace function");
  for (const k of keys) {
    const alt = `  select a.value into v_text from public.app_state a where a.key = v_vor || 'state:${k}';\n`;
    if (d.split(alt).length !== 2) throw new Error("anker " + k);
    d = d.replace(alt, `  -- 421910 : der Blob wird nur gelesen, wenn die Id darin vorkommen KANN (sonst wäre strpos = 0)\n`
      + `  if coalesce(public.app_state_datei_kommt_vor(v_vor || 'state:${k}', v_id), true) then\n`
      + `    select a.value into v_text from public.app_state a where a.key = v_vor || 'state:${k}';\n`
      + `  else\n    v_text := null;\n  end if;\n`);
  }
  return d.replace(/\$function\$\s*$/, "$function$;\n");
};
const g = flick(teil("app_state_datei_gesundheit(text)"), ["antraege", "personalakte"]);
const u = flick(teil("app_state_datei_urteil(text)"), ["lohn", "dokumentationen"]);
fs.writeFileSync(out, fs.readFileSync(tmpl, "utf8").replace("@@GESUNDHEIT@@", g).replace("@@URTEIL@@", u));
