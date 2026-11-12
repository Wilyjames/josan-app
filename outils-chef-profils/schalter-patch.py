# Patch LOCAL (jamais committé) du monde de banc : pose les clés de $SCHALTER_AN à "an" dans app_config.read_from.
import sys,re
p=sys.argv[1]; s=open(p).read()
anker='  const n = (await db.query("select count(*)::int n, sum(octet_length(value))::bigint b from public.app_state")).rows[0];'
if 'SCHALTER_AN' in s: sys.exit(0)
assert anker in s, "anker"
neu='''  if (process.env.SCHALTER_AN) { const an = {}; for (const k of process.env.SCHALTER_AN.split(",").map((x) => x.trim()).filter(Boolean)) an[k] = "an";
    await db.query("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(an)]); log("SCHALTER_AN: " + Object.keys(an).length + " Schlüssel an"); }
'''
s=s.replace(anker, neu+anker); open(p,'w').write(s)
