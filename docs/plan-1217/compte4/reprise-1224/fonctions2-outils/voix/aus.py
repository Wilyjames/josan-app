import json,sys
from norm import bericht
d=json.load(open(sys.argv[1])); bericht(d["name"],[tuple(p) for p in d["P"]],d["sek"])
