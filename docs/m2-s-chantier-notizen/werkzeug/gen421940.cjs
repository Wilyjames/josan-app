const fs = require("fs");
const [, , src, tmpl, out] = process.argv;
let d = fs.readFileSync(src, "utf8").replace(/\s+$/, "\n").replace("CREATE OR REPLACE FUNCTION", "create or replace function");
for (const k of ["antraege", "personalakte"]) {
  const alt = `    select a.value::jsonb into v_j from public.app_state a where a.key = v_vor || 'state:${k}';\n`;
  if (d.split(alt).length !== 2) throw new Error("anker " + k);
  d = d.replace(alt, `    -- 421940 : der Blob wird nur entschlüsselt, wenn die Id darin als Wert vorkommen KANN\n`
    + `    if coalesce(public.app_state_datei_kommt_vor_wert(v_vor || 'state:${k}', v_id), true) then\n`
    + `      select a.value::jsonb into v_j from public.app_state a where a.key = v_vor || 'state:${k}';\n`
    + `    else\n      v_j := null;\n    end if;\n`);
}
d = d.replace(/\$function\$\s*$/, "$function$;\n");
fs.writeFileSync(out, fs.readFileSync(tmpl, "utf8").replace("@@MALESE@@", d));
