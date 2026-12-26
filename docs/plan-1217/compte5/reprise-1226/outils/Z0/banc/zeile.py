import sys
f,neu=sys.argv[1],open(sys.argv[2]).read().rstrip("\n")
t=open(f).read(); i=t.index("\n## En cours de pose"); t=t[:i].rstrip("\n")+"\n"+neu+"\n"+t[i:]; open(f,"w").write(t)
