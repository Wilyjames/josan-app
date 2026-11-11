import sys,re
exec(open('last.py').read().split('# usage')[0])
tx=last(D+'mcp-claude-code-remote-list_events-%s.txt'%sys.argv[1])
x=max([t for _,t in tx[-3:]],key=len)
A=int(sys.argv[2]) if len(sys.argv)>2 else 500; B=int(sys.argv[3]) if len(sys.argv)>3 else 2200
print(tx[-1][0],len(x)); print(x if len(x)<=A+B else x[:A]+'\n[...]\n'+x[-B:])
