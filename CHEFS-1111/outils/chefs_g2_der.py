import sys
exec(open('last.py').read().split('# usage')[0])
tx=last(D+'mcp-claude-code-remote-list_events-%s.txt'%sys.argv[1])
ts,x=tx[-1]
A=int(sys.argv[2]) if len(sys.argv)>2 else 400; B=int(sys.argv[3]) if len(sys.argv)>3 else 1500
print('@',ts,len(x)); print(x if len(x)<=A+B else x[:A]+'\n[...]\n'+x[-B:])
