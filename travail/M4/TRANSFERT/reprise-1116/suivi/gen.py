# Génère travail/M4/plan/suivi/ETAPES.json — LA source unique du plan M4.
import json,sys
OUT=sys.argv[1]
E=[]
def st(id,phase,quoi,qui,ctrl,apres=(),etat='A_FAIRE',heure='',preuve='',prevu='',attendu='',type='etape',note=''):
    E.append(dict(id=id,phase=phase,quoi=quoi,qui=qui,controle=ctrl,apres=list(apres),etat=etat,heure=heure,preuve=preuve,prevu=prevu,attendu=attendu,type=type,note=note))
V='travail/M4/controle/VERROU-ALLUMAGE.md'
# --- A. Train 43 (FAIT)
st('A1','Train 43','Gel du 43 sur 4672bbf22b (0 migration)','ASM','CTRL CONFORME',etat='FAIT',heure='2026-11-16T08:5xZ',preuve=V)
st('A2','Train 43','Front du 43 au staging (index-CJ6DBRZy.js)','M4','err24 staging +2/+15 = 0',['A1'],'FAIT','2026-11-16T09:06:35Z',V,type='geste')
st('A3','Train 43','Front du 43 en production (version 46e06024)','M4','FEU M6 + err24 prod +2/+15 = 0',['A2'],'FAIT','2026-11-16T09:22:08Z',V,type='geste')
st('A4','Train 43','err24 prod +2 et +15 après le 43','M4','M6 relit',['A3'],'FAIT','2026-11-16T09:37:03Z',V)
# --- H. Hotfix Stunden
st('H1','Hotfix Stunden','CSS : le nom de Baustelle n\'est plus écrasé par le badge (stunden-zeile.css)','M4','CTRL CONFORME + bancs maDesign2 256/256',etat='FAIT',heure='2026-11-16T10:2xZ',preuve='branche m4/hotfix-stunden-1116 52ed64d87f')
st('H2','Hotfix Stunden','Fusion sur le gel : 8b2c35a640','ASM','CTRL CONFORME',['H1'],'FAIT','2026-11-16T10:3xZ','8b2c35a640')
st('H3','Hotfix Stunden','Staging (index-BEoAD5xm.js, version 2affe730)','M4','FEU M6 sm6v ; contrôle visuel CTRL 2j3z',['H2'],'FAIT','2026-11-16T10:34:41Z',V,type='geste')
st('H4','Hotfix Stunden','err24 staging +2 et +15 = 0','M4','M6 (yul1, o4lt)',['H3'],'FAIT','2026-11-16T10:49:22Z','travail/M4/pose/logs/hotfix-stunden/staging-p15-M6.txt')
st('H5','Hotfix Stunden','Production (version 22c22dae, index-BEoAD5xm.js)','M4','ligne VERROU avant ; curl du bundle',['H4'],'FAIT','2026-11-16T10:50:03Z',V,type='geste')
st('H6','Hotfix Stunden','err24 prod +2','M4','M6 m2cd (1 login refusé = utilisateur)',['H5'],'FAIT','2026-11-16T10:52:02Z','travail/M4/pose/logs/hotfix-stunden/prod-p2-M6.txt')
st('H7','Hotfix Stunden','err24 prod +15','M4','M6 relit',['H6'],prevu='2026-11-16T11:06Z')
st('H8','Hotfix Stunden','Contrôle à l\'écran après pose (staging, même bundle)','M6.nav37','CTRL',['H5'],prevu='2026-11-16T11:30Z')
# --- C. Contrôles des listes
st('C1','Contrôle des listes','Inventaire des clés v3 (0 non classée)','CTRL','2e méthode M4 (contre-m4, 53 trouvées)',etat='FAIT',heure='2026-11-16T09:5xZ',preuve='travail/M4/controle/INVENTAIRE-CLES-43.md')
st('C2','Contrôle des listes','Contrôle Fable 5.2 côté M6 (10 écarts)','M6','CTRL tranche (p77x)',['C1'],'FAIT','2026-11-16T10:41Z','travail/M6/T43/FABLE-CONTROLE-39-42.md')
st('C3','Contrôle des listes','Contrôle Fable 5.2 côté M4 (7 écarts en plus)','M4','CTRL tranche (gie4)',['C1'],'FAIT','2026-11-16T10:52Z','travail/M4/controle/FABLE-M4-RAPPORT.md')
st('C4','Contrôle des listes','Vagues corrigées + chaîne md5','CTRL','2e méthode M6 (5xp7) CONFORME',['C2','C3'],'FAIT','2026-11-16T11:00Z','travail/M4/controle/VAGUES-43.md')
st('C5','Contrôle des listes','BILAN 39-42 : 426 points (162/180/21/43/13/6/1)','CTRL','Fable M4 + Fable M6',['C2','C3'],'FAIT','2026-11-16T10:59Z','travail/M4/controle/BILAN-39-42.md')
# --- Vagues
MD={'V1':'801220a38c1e','V2':'0c3bc821d52a','V3':'aaab743c486c','V4':'6ec8b969c1db','V5':'eed6182cfd61','V6':'fc3611bb70a2'}
PREV={'V1':'5aa5ab24732f','V2':'801220a38c1e','V3':'0c3bc821d52a','V4':'aaab743c486c','V5':'6ec8b969c1db','V6':'046df640b08f'}
NB={'V1':26,'V2':8,'V3':37,'V4':33,'V5':165,'V6':13}
DESC={'V1':'groupe 1 + écrans sans paie (dont Projekte)','V2':'smart + Plansperre + profil Geschäftsführung','V3':'paie 1/2/4/5','V4':'paie D14 + n°54','V5':'écrans (165 clés)','V6':'paie fin (13 clés, bulletin_bis_heute en dernier)'}
HEURE={'V1':('11:45','12:40'),'V2':('12:40','13:30'),'V3':('13:30','15:00'),'V4':('15:00','16:30'),'V5':('16:30','17:15'),'V6':('18:30','19:30')}
prev_last='C4'
for v in ['V1','V2','V3','V4','V5','V6']:
    d,f=HEURE[v]; p=f'2026-11-16T{d}Z'
    pre=[prev_last]
    if v in ('V1','V2'):
        st(f'{v}.a',v,f'Contrôle visuel NAV37 au staging ({ "2 passes" if v=="V1" else "profil GF" }) avec la carte déclarée par son md5','M6.nav37','CTRL',pre+(['H8'] if v=='V1' else []),prevu=p,attendu=MD[v]); pre=[f'{v}.a']
    if v in ('V3','V4','V6'):
        st(f'{v}.t',v,'Mois témoins octobre 2026 (rouvert) et décembre 2026 au staging, AUS contre AN, calcul par l\'app ; chaque écart nommé dans ECARTS-PAIE-43','M5','paiea39-r relit ; écart non nommé = vague rouge',pre,prevu=p); pre=[f'{v}.t']
    if v=='V6':
        st('V6.r','V6','Revue paiea39-r de la V6 + nombre des Bußgelder confirmés compté par l\'app (preuve FZ-06)','M5','CTRL',pre,prevu=p); pre=['V6.r']
    st(f'{v}.b',v,f'Ligne VERROU + journal par clé (ancienne valeur, phrase du propriétaire 07:55:38Z) — {NB[v]} clés','M4','CTRL verrou d\'ensemble',pre,prevu=p)
    st(f'{v}.c',v,'FEU écrit de M6','M6','—',[f'{v}.b'],prevu=p)
    st(f'{v}.d',v,f'Pose STAGING des {NB[v]} clés ({DESC[v]}) par UPDATE read_from ; relire la carte','M4','diff de clés = liste de la vague (cible-43.cjs)',[f'{v}.c'],prevu=p,type='geste')
    st(f'{v}.e',v,'err24 staging +2 et +15 = 0','M4','M6 relit',[f'{v}.d'],prevu=p)
    st(f'{v}.f',v,'Contrôle à l\'écran au staging après pose','M6.nav37','CTRL',[f'{v}.d'],prevu=p)
    st(f'{v}.g',v,f'Pose PROD : md5 relu AVANT = {PREV[v]}, md5 relu APRÈS = {MD[v]} (sinon retour immédiat)','M4','M6 recalcule le md5 (2e méthode)',[f'{v}.e',f'{v}.f'],prevu=f'2026-11-16T{f}Z',attendu=MD[v],type='geste')
    st(f'{v}.h',v,'err24 prod +2 et +15 = 0','M4','M6 relit',[f'{v}.g'],prevu=f'2026-11-16T{f}Z')
    st(f'{v}.i',v,'Page Soll/Ist republiée, PASSATION, message au propriétaire','M4','—',[f'{v}.h'],prevu=f'2026-11-16T{f}Z')
    prev_last=f'{v}.i'
    if v=='V5':
        K=['anschlaege:nur_besetzte_rollen','rechte:verdienst_eigen_leer','koordination:loeschen_nur_poseur','auth:passwort_zehn','material:bestand_streng','unterkunft:schreibrechte','rechte:modul_kein_gemeinsam','rechte.je_konto','rechte:menue_erst_nach_tabelle','ma:schutz_kontoart','rollen:loehne_nur_saetze_lesen']
        M=['08c11f72e73f','075c0a0e1372','51faff9ff42b','14012418e3dd','d72dc80614a2','a3cb9c25b759','3a8bb45a73ff','763244b1d239','3f9aed1c1a0b','30adf54e6722','046df640b08f']
        st('V5b.s','V5b','Staging : les 11 clés de droits une par une + porte e18_01, err24 +2 entre chacune ; contrôle à l\'écran','M4','M6.nav37 + CTRL',['V5.i'],prevu='2026-11-16T17:15Z',type='geste')
        pr='V5b.s'
        for i,(k,m) in enumerate(zip(K,M),1):
            st(f'V5b.{i}','V5b',f'PROD : {k} ; err24 +2 = 0 avant la suivante','M4','md5 après = attendu (M6 recalcule)',[pr],prevu='2026-11-16T17:20Z',attendu=m,type='geste'); pr=f'V5b.{i}'
        st('V5b.12','V5b','PROD : porte C15 e18_01 scharf=true (UPDATE app_state_c15_schalter ; retour scharf=false) — la dernière des droits','M4','CTRL + M6',[pr],prevu='2026-11-16T18:25Z',attendu='046df640b08f',type='geste')
        st('V5b.i','V5b','err24 prod +15 après V5b.12 ; page, PASSATION, propriétaire','M4','M6',['V5b.12'],prevu='2026-11-16T18:30Z')
        prev_last='V5b.i'
# --- 44
L44=[('T44.1','56 points du BILAN (43 MANQUANT + 13 PARTIEL), un lot par point, CONFORME CTRL','M5/M6 lots','CTRL'),
('T44.2','P17 zeit:zf_mineurs + lohn_nachweis_festsatz_zeile (décision du propriétaire tracée)','M5','CTRL'),
('T44.3','kv_spiegel azk (geste) → schreib_zeile/lies_zeile.azkeinstellungen','M4','M5'),
('T44.4','lohn:teamleiter_lesen : un seul geste, 3 droits par l\'écran des droits, SANS rejouer 433690','M4 (par l\'écran)','M5'),
('T44.5','lohn:urlaub_kuerzung_entscheidung (par l\'écran)','M4','M5'),
('T44.6','NOMS-1, NOMS-2a, NOMS-3b (b10add90a6 CONFORME), NOMS-3b\', NOMS-3c ; les 2 sources de noms sortent du dépôt','M5 / M1.liaison-m3','CTRL'),
('T44.7','APPCONFIG-SANS-SESSION : plus de GET app_config sans session (401)','lot 44','CTRL'),
('T44.8','Scanner v4 : lit aussi supabase/functions/ et les interrupteurs hors read_from (VITE_*, waechter_uhr, kollision_spur…)','CTRL','M6 2e méthode'),
('T44.9','Écran mort MQ_PROFIL : chercher toutes les zones jamais affichées ; refaire P60, P64, FZ-08, FZ-09, P57 A, I5 dans le vrai écran','DIAG','CTRL'),
('T44.10','12 portes C15 encore scharf=false : inventaire et décision','M4','CTRL'),
('T44.11','~30 clés livrées encore éteintes après V6 (liste A.3) + kv.spiegel_fehler_alarm, planung:archivierte_woche_gesperrt, ln:sakra_aendern (+ écran P94)','CTRL','M6'),
('T44.12','L3 waechter, part ménage P74, P12 lohnabrechnungen','lot 44','CTRL'),
('T44.13','Liste des 21 gestes pour le propriétaire (qui, quoi, comment, retour)','M4','CTRL')]
for i,(id,q,qui,c) in enumerate(L44):
    st(id,'Train 44',q,qui,c,['V6.i'] if id=='T44.11' else [])
st('T45.1','Train 45','SAUVEGARDE-PERF (plus de sauvegarde qui ralentit l\'app)','lot 45','CTRL')
json.dump(dict(version=1,regles=[
 'R1 Une seule source : ce fichier. Tout le reste (page, SUIVI) en est tiré.',
 'R2 FAIT exige : heure (date -u), preuve qui existe, contrôle (2e méthode par un autre que celui qui fait).',
 'R3 Aucune étape ne commence avant que toutes ses étapes « après » soient FAIT.',
 'R4 Pose prod : md5 de la carte relue AVANT = md5 attendu de la vague d\'avant ; APRÈS = md5 de la vague. Sinon retour immédiat.',
 'R5 Les md5 attendus doivent être ceux de VAGUES-43 (contrôlé par la machine).',
 'R6 Étape en retard de plus de 30 min = signalée à chaque synchro.',
 'R7 Toute liste de CTRL a une 2e méthode avant usage ; chaque erreur CTRL est comptée.',
 'R8 La synchro de 30 min lance le contrôleur ; rouge = message URGENT à M6 et CTRL, la vague s\'arrête.'],
 etapes=E),open(OUT,'w'),ensure_ascii=False,indent=1)
print(len(E))
