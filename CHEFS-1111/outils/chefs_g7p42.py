R=S['rows']; N=S['notes']
for k,r in R.items():
    if k=='090':
        r['etape']='rapport poussé NON (aucune branche sur origin) ; peut encore pousser : NON tant qu’elle n’a pas joué de tour (relance 01:12Z, passation 01:17Z restées sans effet connu) ; prochaine étape : un message « Reprends ta mission 090 ; écris aussi RAPPORT-a-parcours-090-1111.md à la racine de ta branche » (avenant 16), puis lire, router, archiver ; à défaut, zone 090 NON JOUÉE'
    else:
        base=r['etape'].split(' — rapport poussé')[0]
        r['etape']=base+f" — rapport poussé OUI (docs/PARCOURS-1111/{k}.md @{r['tete']}) ; peut encore pousser : NON (archivée, rien de local à sauver ; unarchive_session pour la rouvrir) ; bloquant : aucun"
N['divers'].append('Avenant 16 : aucun parcours vivant sauf 090 (sans tour) ; les 29 autres sont archivés avec rapport et bancs poussés — leur ligne du tableau vaut rapport. Les RAPPORT-<branche>.md des fenêtres propriétaires relèvent de leurs chefs (groupes 1 à 4).')
