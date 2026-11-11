F=S['fautes']; N=S['notes']; R=S['rows']
F['P091-1'][2]='fenêtre du correctif planMerge (coordinateur)'; F['P091-1'][3]='CORRIGÉE d868851dc4 (a/fix-planmerge-1111)'
N['tete']=[x for x in N['tete'] if not x.startswith('P091-1')]
for k in ('074','079','081','085','087'): R[k]['etape']='fautes routées ; ARCHIVÉE 00:22Z (avenant 12) — suivi des fautes ici'
N['divers'].append('Avenant 12 appliqué 00:22Z : parcours finis, poussés et routés archivés sans attendre les corrections (074, 079, 081, 085, 087) ; aucune « QUESTION AU GROUPE 7 » dans les relevés.')
