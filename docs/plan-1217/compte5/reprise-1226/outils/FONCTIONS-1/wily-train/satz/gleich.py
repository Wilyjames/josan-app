import json,random; from tokenizers import Tokenizer
t=Tokenizer.from_file('lager8k/tokenizer.json'); random.seed(3); L=[e['s'] for e in json.load(open('../ml/pruef.json'))]; json.dump([[s,[*t.encode(s.lower(),add_special_tokens=False).ids][:62]] for s in L],open('gleich.json','w'))
