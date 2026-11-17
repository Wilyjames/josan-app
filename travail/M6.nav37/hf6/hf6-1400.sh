set -u
S=/tmp/claude-0/-home-user-josan-app/817925a2-9bec-505a-ae49-4b667858ee23/scratchpad
W=/home/user/wt/hf6
D=$W/src/__tests__/allumage-37-rendu
# HF6 — les 6 menus restants, 1400 clair (format demande par M6 le 17.11 06:17Z).
# Monde komm par la porte `welt=komm` SEULE : session reelle, carte read_from
# REELLEMENT posee — la capture traverse tout le chemin cle -> schalterAn -> attribut.
# Base : carte prod 829 5cfa759c6af9 (basis + postfach deja allumees en prod).
# Chaque course n ajoute QU UNE cle.  Build local ; rien de pose nulle part.
node --check $S/harnais/rendu-38-v6.mjs || { echo "HARNAIS CASSE"; exit 2; }
cp $S/harnais/rendu-38-v6.mjs $D/
export R38_CARTE=./carte-prod-829.json
export R38_PROD_MD5=5cfa759c6af9
export R38_CIBLE_NEUF=1
export R38_DEVSERVER=1
export R38_ANKUNFT=9000
export R38_SUCHE='welt=komm'
mkdir -p $S/hf6-1400
# rubrique | cle read_from | md5 de la carte cible (apparies fichier par fichier)
for paire in \
  "chats|chats|9371cbf7027f" \
  "bell|meldungen|3f5167d81d46" \
  "aufg|aufgaben|9157e21dbe69" \
  "antr|antraege|a9101fb29538" \
  "outbox|anforderung|6424a52abaed" \
  "anfr|anforderung|6424a52abaed" ; do
  IFS='|' read -r K CLE MD5 <<< "$paire"
  export R38_HF6_K=$K
  export R38_HF6_CLE="ui:teamdispo_premium_$CLE"
  export R38_CIBLE_DATEI=./carte-ein-hf6w-$CLE.json
  export R38_CIBLE_MD5=$MD5
  export R38_NUR=hf6w-$K
  # Aufgaben : le filtre par defaut « Fuer mich » est VIDE alors que la rubrique
  # porte 4 taches ; on passe sur « Alle » pour montrer une liste peuplee.
  if [ "$K" = aufg ]; then export R38_HF6_PLUS='tab:Alle · 4'; else unset R38_HF6_PLUS 2>/dev/null || true; fi
  cd $W && env TZ=Europe/Berlin node $D/rendu-38-v6.mjs \
    --dist $W/dist-dev --bilder $S/hf6-1400/$K --saetze hf6w \
    --breiten 1400 --schemen light > $S/hf6-1400/$K.json 2> $S/hf6-1400/$K.log
  echo "--- $K (cle $CLE) ---"
  python3 -c "
import json
t=open('$S/hf6-1400/$K.json',encoding='utf8').read()
d=json.loads(t[t.index('{'):])
for s in d['saetze']:
  for l in s['laeufe']:
    if 'fehler' in l: print('   ',l['tag'],'ERREUR',l['fehler'][:90]); continue
    m=l.get('mess') or {}
    print('   ',l['tag'],'tp=',m.get('tp'),'courant=',m.get('courant'),'lignes=',m.get('nLignes'),'masque=',l.get('maske'),'octets=',l.get('bildOktett'))
" 2>&1 | tail -4
done
