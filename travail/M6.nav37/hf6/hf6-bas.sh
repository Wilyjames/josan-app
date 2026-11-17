set -u
S=/tmp/claude-0/-home-user-josan-app/817925a2-9bec-505a-ae49-4b667858ee23/scratchpad
W=/home/user/wt/hf6
D=$W/src/__tests__/allumage-37-rendu
node --check $S/harnais/rendu-38-v6.mjs || { echo "HARNAIS CASSE"; exit 2; }
cp $S/harnais/rendu-38-v6.mjs $D/
export R38_CARTE=./carte-prod-829.json
export R38_PROD_MD5=5cfa759c6af9
export R38_CIBLE_NEUF=1
export R38_DEVSERVER=1
export R38_ANKUNFT=9000
export R38_SUCHE='welt=komm'
export R38_HF6_K=outbox
export R38_HF6_CLE=ui:teamdispo_premium_anforderung
export R38_CIBLE_DATEI=./carte-ein-hf6w-anforderung.json
export R38_CIBLE_MD5=6424a52abaed
export R38_NUR=hf6w-outbox
export R38_HF6_PLUS='scroll:4000:.rq-row'
mkdir -p $S/hf6-bas2/outbox
cd $W && env TZ=Europe/Berlin node $D/rendu-38-v6.mjs \
  --dist $W/dist-dev --bilder $S/hf6-bas2/outbox --saetze hf6w \
  --breiten 1400 --schemen light > $S/hf6-bas2/outbox.json 2> $S/hf6-bas2/outbox.log
