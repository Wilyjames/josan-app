const fs = require("fs");
const [, , src, tmpl, out] = process.argv;
const all = fs.readFileSync(src, "utf8");
const a = all.indexOf("-- @@ app_state_ma_datei(");
let d = all.slice(all.indexOf("\n", a) + 1).replace(/\s+$/, "\n").replace("CREATE OR REPLACE FUNCTION", "create or replace function");
for (const k of ["ln", "qualis", "antraege"]) {
  const alt = `    select s.value::jsonb into v_j from public.app_state s where s.key = 'state:${k}';\n`;
  if (d.split(alt).length !== 2) throw new Error("anker " + k);
  d = d.replace(alt, `    -- 421960 : der Blob wird nur entschlüsselt, wenn die Id darin als Wert vorkommen KANN\n`
    + `    if coalesce(public.app_state_datei_kommt_vor_wert('state:${k}', v_fid), true) then\n`
    + `      select s.value::jsonb into v_j from public.app_state s where s.key = 'state:${k}';\n`
    + `    else\n      v_j := null;\n    end if;\n`);
}
d = d.replace(/\$function\$\s*$/, "$function$;\n");
fs.writeFileSync(out, fs.readFileSync(tmpl, "utf8").replace("@@MADATEI@@", d));
