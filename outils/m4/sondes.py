# usage : python3 sondes.py <fichier-sondes.sql> <sortie.json> ; découpe un fichier de sondes A.mig en requêtes (une par élément du JSON)
import re, json, sys
t = open(sys.argv[1]).read()
parts = [p.strip() for p in re.split(r';\s*\n', t) if p.strip()]
out = ['\n'.join(l for l in p.split('\n') if not l.strip().startswith('--')).strip() for p in parts]
out = [o for o in out if o]; json.dump(out, open(sys.argv[2], 'w')); print(len(out), [ (re.search(r"'(\w+)'", o) or [None, '?'])[1] for o in out])
