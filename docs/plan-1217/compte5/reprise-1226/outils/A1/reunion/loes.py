import re
S='/tmp/claude-0/s/265598599156/scratchpad/wm/'
R=re.compile(r'<<<<<<< .*?\n(.*?)\|\|\|\|\|\|\| .*?\n(.*?)=======\n(.*?)>>>>>>> .*?\n',re.S)
d=lambda s:s.replace('\n','').replace('\x01','\n')
f='src/modules/assistent/voll1224/zweiAuftraege1225.js'; o=open(S+'zweiAuftraege1225.js.roh').read()
o=R.sub(lambda m:m[1],o,1); o=d(o).replace('"./leitungFrage1226.js"; import { GANZ_GELD } from "./mundFehlt1225.js"; import {','"./leitungFrage1226.js"; import {',1); open(f,'w').write(o)
f='src/modules/assistent/unterwegs.js'; o=open(S+'unterwegs.js.roh').read(); o=d(R.sub(lambda m:m[3],o,1)); open(f,'w').write(o)
