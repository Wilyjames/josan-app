import re
p='src/modules/wilyTeam1224/WilyFaden.jsx';s=open(p).read()
bl=re.findall(r'<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> [0-9a-f]+\n',s,re.S);assert len(bl)==2
a=bl[0][1].replace('const spricht = useFadenMarken(wurzel), alles','const spricht = useFadenMarken(wurzel), [gewaehlt, setGewaehlt] = useState(null), alles')
hl=[l for l in bl[1][0].splitlines() if 'ChatWahl' in l][0]
b='\n'.join(hl if l.strip()=='{ausChat ? <ChatHerkunft q={ausChat} /> : null}' else l for l in bl[1][1].splitlines())+'\n'
it=iter([a,b]);s=re.sub(r'<<<<<<< HEAD\n.*?>>>>>>> [0-9a-f]+\n',lambda m:next(it),s,flags=re.S)
open(p,'w').write(s)
