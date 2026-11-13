S=/tmp/claude-0/-home-user-josan-app/5d3abf5c-f5f0-5073-8e1f-e61e87fe8ce6/scratchpad; cd $S
until [ -f out/gelUI/rc ]; do sleep 10; done; echo "$(date -u +%H:%M) fin gelUI $(cat out/gelUI/rc)" >> file.log
pose() { D=/home/user/wt/$1/src/__tests__/rendu-vorwarnung; mkdir -p $D; cp $S/blick-rendu-a.mjs $D/blick-rendu.mjs; cp $S/blick-v-browser.test.js $D/; }
ote() { D=/home/user/wt/$1/src/__tests__/rendu-vorwarnung; rm -f "$D/blick-rendu.mjs" "$D/blick-v-browser.test.js"; rmdir "$D" 2>/dev/null; }
cap() { W=$1; E=$2; shift 2; rm -rf "${S:?}/out/$E" "${S:?}/out/$E-b"; mkdir -p out/$E-b; echo "$(date -u +%H:%M) début $E @$W" >> file.log
  env "$@" MW=1 BLICK_DIST=/tmp/dist-$W BLICK_BILDER=$S/out/$E-b bash $S/jouer.sh /home/user/wt/$W $S/blickv.txt $E >> file.log 2>&1; echo "$(date -u +%H:%M) fin $E $(cat out/$E/rc)" >> file.log; }
pose gel75be
cap gel75be glkC BLICK_VIEWS=@Disposition BLICK_ROLLE=chefin BLICK_SCHRITTE='[data-anker="schale-glocke-knopf"]'
cap gel75be wpAUSc BLICK_VIEWS=@Disposition BLICK_ROLLE=chefin BLICK_SCHRITTE='text=Wochenplan'
cap gel75be wpEINc BLICK_VIEWS=@Disposition BLICK_ROLLE=chefin BLICK_SCHRITTE='text=Wochenplan' BLICK_EXTRA='{"planung:archivierte_woche_gesperrt":"an","uebernahme:rueckgabe_gesperrt":"an","planung:arbzg_streng":"aus"}'
cap gel75be wpEINm BLICK_VIEWS=@Disposition BLICK_ROLLE=master BLICK_SCHRITTE='text=Wochenplan' BLICK_EXTRA='{"planung:arbzg_streng":"aus"}'
ote gel75be
bash $S/wt.sh prod46b5 46b5f01613 >> file.log 2>&1; pose prod46b5
cap prod46b5 pa46b5 BLICK_AUS=1 BLICK_ROLLE=einsatzleiter BLICK_VIEWS=@Disposition BLICK_SCHRITTE='text=Wochenplan|[data-anker="planung.tiroir-oeffnen"]' BLICK_WURZEL='[data-anker="planung.panel"]' BLICK_COMBOS=390-light,390-dark,1000-light
ote prod46b5
echo "$(date -u +%H:%M) début a2ma19 @83b62c0d26" >> file.log; bash $S/wt.sh a2ma19 83b62c0d26 >> file.log 2>&1; rm -rf "${S:?}/out/a2ma19"
bash $S/jouer.sh /home/user/wt/a2ma19 $S/l-a2ma19.txt a2ma19 >> file.log 2>&1; echo "$(date -u +%H:%M) fin a2ma19 $(cat out/a2ma19/rc)" >> file.log
echo "$(date -u +%H:%M) chaine10 vide" >> file.log
