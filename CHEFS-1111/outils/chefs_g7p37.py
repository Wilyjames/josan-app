F=S['fautes']; N=S['notes']; R=S['rows']; H='ENVOYÉE 01:03Z'
def a(k,par,dom,dest,desc,e=H): F[k]=['parcours '+par,dom,dest,e,desc]
a('P080-1','080','verlauf VerlaufView.jsx:321, repository.js:152','Revue 47 verlauf','MAJEUR : « richtigstellen » offert au QM sur chaque ligne, refus après la saisie')
a('P080-2','080 (= P100-05)','verlauf VerlaufView.jsx:60-67','Revue 47 verlauf','mineur : filtre Bereich en clés brutes','déjà corrigée 2af3435417 — banc 080 à reprendre, demandé 01:03Z')
a('P080-3','080 (= P100-02)','lib kontenFehler.js:116, 137','Revue 50 lib','mineur : « Edge Function returned a non-2xx status code »')
a('P080-4','080 (= P083-F6)','components FaulerBildschirm.jsx:115-125','Revue 49 components','MAJEUR : hors ligne, « Neue Version verfügbar » à tort','CORRIGÉE c1b1312db7 (rev-components 12/22) ; précache FAUL_ZIELE : TRANCHÉ inchangé (borne 140)')
a('P080-5','080','navigation (Link kopieren)','—','le lien copié mène à la Lage','DÉCISION n° 31 (05.11) — INCHANGÉ')
a('P080-6','080','App.jsx:17774-17776','Lot C','mineur : Mein Zugang enregistre date future, téléphone « abc », nom vide')
a('P080-7','080 (= P075-4)','smart startTag.js:111, 131 + App.jsx:5683','Lot C (rev-smart bc87344edb)','mineur : Lage « Anträge entscheiden » en lecture seule','CORRIGÉE bc87344edb (rev-smart) + 9ac12b3fd2 (lot C) — banc 080 à reprendre')
a('P080-8','080 (= P075-5)','antraege checkinStatus.js:67-71','Correctifs antraege','mineur : 403 ma_status_lesen à chaque ouverture')
a('P094-01','094','lib kollisionsText.js:213-219','Revue 50 lib','MAJEUR : saisie garée annoncée « jemand anderes hat gespeichert » (phrase TRANCHÉE selon le rapport)')
a('P094-02','094','App.jsx:15849, 15851, 15860','Lot C','MAJEUR : Bestand « 5,5 » enregistré 55')
a('P094-03','094','material MaterialVerfolgung.jsx:245, 947','Correctifs G3','MAJEUR : Transfer « 2,5 » → 25')
a('P094-04','094','material repository.js:792, 3078','Correctifs G3','MAJEUR : article supprimé qui revient depuis un second onglet')
a('P094-05','094','material MaterialBaustellen.jsx:327, 217, 329, 334','Correctifs G3','MAJEUR : Rückgabe « 2,5 » → 25')
a('P094-06','094','material BaustellenQr.jsx:145, MaterialMaBereich.jsx:259','Correctifs G3','MAJEUR (lu au code) : même défaut sur l’écran du Mitarbeiter')
for k,t,r in (('080','ab15bb7969','8 points QM (Verlauf, hors ligne, Mein Zugang) dont 4 doublons déjà corrigés'),('094','c5eacc2ff4','6 majeures Material (virgule avalée : « 2,5 » → 25 ; article supprimé qui revient)')):
    R[k].update(etat='FINI',tete=t,res=r+f' ; rapport docs/PARCOURS-1111/{k}.md',etape='routées 01:03Z ; ARCHIVÉE 01:03Z (avenant 12)')
N['divers'][3]='Sans machine (relanceur unique) : 090 seule (aucun tour, pas de branche). Encore au travail : 098.'
