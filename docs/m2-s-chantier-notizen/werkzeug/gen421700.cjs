const fs=require("fs");
const all=fs.readFileSync(process.env.S+"/funcs.sql","utf8");
const def=(n)=>{const a=all.indexOf("CREATE OR REPLACE FUNCTION public."+n+"(");return all.slice(a, all.indexOf("\n-- ######", a)).trimEnd();};
const KONF="    if (v_ist is null) is distinct from (a -> 'alt' is null or jsonb_typeof(a -> 'alt') = 'null')";
const SKIP="    -- S-CHANTIER-09 : steht der Eintrag schon GENAU so da (Wiederholung einer Geste, deren Antwort\n    -- verloren ging) : erledigt, nichts zu schreiben — statt « konflikt ».\n    if v_ist is not null and v_ist::jsonb = v_nj then continue; end if;\n";
function flick(n, dom){let d=def(n);
 if(d.split(KONF).length!==2) throw new Error(n+" KONF");
 d=d.replace(KONF, SKIP+KONF);
 const i=d.indexOf("  end loop;\n"); if(i<0) throw new Error(n+" end loop");
 const ins="  end loop;\n  -- S-CHANTIER-09 : alles stand schon so da — nichts geschrieben, die Version bleibt (wie kv_zeilen_setzen « schon »)\n  if cardinality(v_ids) = 0 then\n    return jsonb_build_object('ok', true, 'version', v_db, 'domaene', '"+dom+"', 'zeilen', '[]'::jsonb, 'schon', true);\n  end if;\n";
 d=d.slice(0,i)+ins+d.slice(i+"  end loop;\n".length);
 return d+";\n";}
const head=fs.readFileSync(process.env.S+"/head421700.sql","utf8");
fs.writeFileSync("supabase/migrations/20261111421700_s_chantier_zeilen_setzen_wiederholung_schon.sql", head+flick("akten_zeilen_setzen","akten")+"\n"+flick("dossiers_zeilen_setzen","dossiers"));
