# wortschatz.py <saetze.tsv> <V> <ziel-dossier> : garde V morceaux de mots du petit modèle libre (e5-small, MIT) : tous les signes seuls, puis les plus utiles de nos phrases ; écrit tokenizer.json, ids.json (ancien numéro de chaque morceau) et stuecke.json (pour l'app)
import sys,json,collections,re,os
from tokenizers import Tokenizer
Q,V,Z=sys.argv[1],int(sys.argv[2]),sys.argv[3]; os.makedirs(Z,exist_ok=True); T=json.load(open('../hf/e5s/tokenizer.json')); voc=T['model']['vocab']; t=Tokenizer.from_file('../hf/e5s/tokenizer.json')
L=[l.rstrip('\n').split('\t')[2].lower() for l in open(Q)]; c=collections.Counter(i for e in t.encode_batch(L,add_special_tokens=False) for i in e.ids)
zeichen={x for s in L for x in s if ord(x)<0x250}|set("abcdefghijklmnopqrstuvwxyzäöüß0123456789?!.,:;-/€%()„“\"'")
auch=[i for i,(p,_) in enumerate(voc) if len(p.lstrip('▁'))==1 and p.lstrip('▁') in zeichen or p=='▁']; fest=[0,1,2,3]; rest=[i for i,_ in c.most_common() if i not in set(auch)|set(fest)]
ids=fest+sorted(set(auch)-set(fest)); ids+=rest[:V-len(ids)]
T['model']['vocab']=[voc[i] for i in ids]; T['added_tokens']=[a for a in T['added_tokens'] if a['id']<4]; T['model']['unk_id']=ids.index(3); json.dump(T,open(Z+'/tokenizer.json','w'),ensure_ascii=False); json.dump(ids,open(Z+'/ids.json','w'))
json.dump({'p':[voc[i][0] for i in ids],'s':[round(voc[i][1],3) for i in ids]},open(Z+'/stuecke.json','w'),ensure_ascii=False,separators=(',',':'))
k=Tokenizer.from_file(Z+'/tokenizer.json'); E=k.encode_batch(L,add_special_tokens=False); print(len(ids),'morceaux ; longueur',round(sum(len(e.ids) for e in E)/len(E),2),'avant',round(sum(c.values())/len(L),2),'; inconnus',sum(e.ids.count(3) for e in E)); print(T['normalizer'],T['pre_tokenizer'])
