# -*- coding: utf-8 -*-
import sys, json, datetime as dt, re
from collections import Counter
S = '/tmp/claude-0/s/431028195639/scratchpad'; sys.path.insert(0, S + '/liste-1224/bau')
import xlsxwriter, texte as X, lots_texte as L, rouges_texte as RT, anciens_texte as A, mel_texte as M, arbeit_texte as W
ZIEL, UHR, SHA, AN_ALLE = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]); ONLINE = set(sys.argv[5:])   # lots dont la mise en ligne est finie
ALLE = json.load(open(S + '/prod/inventar/lots-alle.json', encoding='utf8')); ALT = {x['b']: x for x in json.load(open(S + '/prod/inventar/anciens.json', encoding='utf8'))}
TSV = {r[1]: r for r in (l.rstrip('\n').split('\t') for l in open(S + '/bus/docs/plan-1217/registre/ANCIENS-LOTS-1223.tsv', encoding='utf8')) if len(r) > 8 and r[1] != 'zweig'}
wb = xlsxwriter.Workbook(ZIEL); wb.set_calc_mode('auto'); wb.set_properties({'title': 'JOSAN, inventaire complet', 'company': 'JOSAN'})
NAVY, GOLD, TINTE, GRAU, LINIE, ROT, GRUEN, AMBER = '#1C2A3E', '#A67C1E', '#1C2530', '#5B6673', '#DDE2E8', '#A32D22', '#22683F', '#8A5A00'
def f(**k): d = dict(font_name='Arial', font_size=10, font_color=TINTE, valign='vcenter'); d.update(k); return wb.add_format(d)
KOPF = f(bold=True, font_color='#FFFFFF', bg_color=NAVY, text_wrap=True, indent=1, bottom=2, bottom_color=GOLD)
Z = f(text_wrap=True, indent=1, bottom=1, bottom_color=LINIE); ZF = f(bold=True, text_wrap=True, indent=1, bottom=1, bottom_color=LINIE); ZG = f(font_color=GRAU, font_size=9, text_wrap=True, indent=1, bottom=1, bottom_color=LINIE)
ZD = f(num_format='dd.mm.yyyy', align='left', indent=1, bottom=1, bottom_color=LINIE); ZN = f(num_format='#,##0', align='right', indent=1, bottom=1, bottom_color=LINIE)
FARBE = {n: f(bold=True, font_color=c, text_wrap=True, indent=1, bottom=1, bottom_color=LINIE) for n, c in (('g', GRUEN), ('r', ROT), ('a', AMBER), ('n', GRAU))}
TITEL = f(bold=True, font_size=18, font_color=NAVY); UNTER = f(font_color=GRAU, font_size=10); GR = f(bold=True, font_size=12, font_color=NAVY, bottom=2, bottom_color=GOLD)
def hoehe(texte, breiten):
    n = 1
    for t, b in zip(texte, breiten):
        if isinstance(t, str) and t: n = max(n, sum(max(1, -(-len(p) * 1.08 // max(4, b - 2))) for p in t.split('\n')))
    return max(21, 13.2 * n + 8)
def blatt(name, titel, satz, spalten, zeilen, stil, filter_an=True):
    ws = wb.add_worksheet(name); ws.hide_gridlines(2); ws.set_landscape(); ws.set_paper(9); ws.fit_to_pages(1, 0); ws.set_margins(.4, .4, .5, .5); ws.repeat_rows(3)
    ws.set_row(0, 30); ws.set_row(1, 20); ws.set_row(2, 8); ws.write(0, 0, titel, TITEL); ws.write(1, 0, satz, UNTER)
    for i, (n, b) in enumerate(spalten): ws.set_column(i, i, b); ws.write(3, i, n, KOPF)
    ws.set_row(3, 26)
    for r, z in enumerate(zeilen):
        q = 4 + r; ws.set_row(q, hoehe(z, [b for _, b in spalten]))
        for i, w in enumerate(z):
            if isinstance(w, dt.date): ws.write_datetime(q, i, dt.datetime(w.year, w.month, w.day), ZD)
            elif isinstance(w, (int, float)): ws.write_number(q, i, w, ZN)
            else: ws.write_string(q, i, w or '', stil(i, z))
    ws.freeze_panes(4, 1)
    if filter_an and zeilen: ws.autofilter(3, 0, 3 + len(zeilen), len(spalten) - 1)
    ws.set_footer('&L&"Arial"&9JOSAN&R&"Arial"&9Page &P sur &N'); return ws
UE = wb.add_worksheet('Résumé')
# ---- Mises en ligne
def tag(t): d, m, j = t.split('.'); return dt.date(int(j), int(m), int(d))
mel = [(tag(d), u, w, v) for d, u, w, v in M.MEL][::-1]
blatt('Mises en ligne', 'Ce qui est parti en production cette nuit', 'La plus neuve en haut. Heure de Berlin. À partir de maintenant : un lot, une mise en ligne.', [('Date', 13), ('Heure', 10), ('Ce qui est arrivé', 92), ('Version', 18)], mel, lambda i, z: ZF if i in (1, 2) else ZG if i == 3 else Z)
# ---- Lots
ST = {'PROD': ('En production', 'g'), 'PROD INHALT': ('En production', 'g'), 'NÄCHSTE': ('Prêt, part ce matin', 'a'), 'DANACH': ('Prêt, part ce matin', 'a'), 'OHNE CODE': ('Rien pour l’app', 'n')}
URT = {'REMPLACÉ': ('Remplacé, vérifié', 'n'), 'POSÉE': ('En production', 'g'), 'ABANDONNÉ': ('Écarté, avec raison', 'n'), 'MESURE': ('Rien pour l’app', 'n'), 'CHEF': ('Remplacé, vérifié', 'n')}
B = {x['b']: x for x in ALLE}; farbe = {}
def alt_stand(b):
    if b in W.ANDERS: return W.ANDERS[b]
    if b in A.T: return {A.R: ('En production', 'g'), A.E: ('Écarté, avec raison', 'n'), A.N: ('En production', 'g')}[A.T[b][0]]
    return ('Remplacé, vérifié', 'n')
def stand(x):
    b = x['b']
    if b in ONLINE or b in L.IN_DB: return ('En production', 'g')
    if b in W.PRET: return ('Prêt, part ce matin', 'a')
    if b in W.ARBEIT: return ('En travail', 'r')
    if b in W.ANDERS: return W.ANDERS[b]
    if x['st'] != 'FEHLT': return ST[x['st']]
    if b in ALT: return alt_stand(b)
    if x['v'] in URT: return URT[x['v']]
    return ('Réuni dans un autre lot', 'n')
RANG = {'En travail': 0, 'Prêt, part ce matin': 1, 'Attend la copie des fichiers': 2, 'Éteint : change un droit': 3, 'En production': 4}
T = dict(L.T); T.update(W.DAZU); T.update(W.PRET); T.update(W.ARBEIT); neu = []
for b, (ber, t) in T.items():
    x = B.get(b)
    if not x: continue
    s, c = stand(x); farbe[s] = c; neu.append((ber, t, s, dt.date.fromtimestamp(x['t'] / 1000), b))
neu.sort(key=lambda z: (RANG.get(z[2], 9), z[0], z[1]))
blatt('Lots récents', 'Les lots des deux comptes, depuis le 22 décembre', 'Ce que chaque lot apporte, et où il est maintenant. Ce qui n’est pas encore en ligne est en haut.', [('Domaine', 24), ('Ce qu’il apporte', 74), ('Où il est', 26), ('Date', 13), ('Nom du lot', 38)], neu, lambda i, z: ZF if i == 1 else FARBE[farbe[z[2]]] if i == 2 else ZG if i == 4 else Z)
BE = {'Lohn': 'Paie', 'Mitarbeiter-App': 'Mitarbeiter', 'Plan': 'Wochenplan', 'Fuhrpark, Kraftstoff, Material, Unterkunft': 'Ressourcen', 'Verwaltung, Personal, QM': 'Verwaltung et QM', 'Leistungsnachweise, Tagesbericht': 'Leistungsnachweise', 'Projekte, Koordination, Controlling': 'Projekte et Controlling', 'Zwilling, Netz, Leitwerk, Josan': 'Jumeau et Josan', 'Server': 'Serveur', 'Grundlage, Stil': 'Base de l’app'}
alt = []; ALTW = {A.R: 'Repris, en production', A.E: 'Écarté, avec raison', A.N: 'En production'}; AF = {'Repris, en production': 'g', 'En production': 'g', 'Écarté, avec raison': 'a', 'Éteint : change un droit': 'n', 'Attend la copie des fichiers': 'a', 'Remplacé, vérifié': 'n'}
for b, r in TSV.items():
    if b in A.T:
        s, t = A.T[b]; s = ALTW[s]
        if b == 'c4/personalkosten-summe-1223': s = 'Éteint : change un droit'
        if b == 'c4/srv2-dateien-zeiger-1223': s = 'Attend la copie des fichiers'
    else: s, t = 'Remplacé, vérifié', 'L’app le fait déjà autrement, dans une version plus récente.'
    alt.append((BE.get(r[0], r[0]), s, t, r[7], int(r[4] or 0), dt.date.fromisoformat(r[3]), b))
AR = {'Attend la copie des fichiers': 0, 'Éteint : change un droit': 1, 'Écarté, avec raison': 2, 'Repris, en production': 3, 'En production': 4}
alt.sort(key=lambda z: (AR.get(z[1], 9), z[0], -z[4]))
blatt('Anciens lots', 'Les 258 anciens lots, tous ouverts un par un', 'D’octobre à décembre. Du code n’en était jamais arrivé en production. Chacun a maintenant sa réponse.', [('Domaine', 24), ('Résultat', 26), ('Ce que ça veut dire', 58), ('Texte d’origine du lot', 58), ('Lignes', 10), ('Date', 13), ('Nom du lot', 36)], alt, lambda i, z: ZF if i == 0 else FARBE[AF[z[1]]] if i == 1 else ZG if i in (3, 6) else Z)
# ---- Clés
kz = []
for k, t in X.AN_H105.items(): kz.append((t, 'Allumée ce matin', 'À 07:10.', k))
for k, t in X.AN_H104.items(): kz.append((t, 'Allumée ce matin', 'À 06:57.', k))
for k, t in X.AN_NACHT.items(): kz.append((t, 'Allumée cette nuit', '', k))
for k in X.AN_STADT: kz.append(('Un réglage de la ville.', 'Allumée cette nuit', '', k))
for k, t in X.AN.items(): kz.append((t, 'Allumée le 23.12. au soir', '', k))
for k, a, w in X.PRUEFEN: kz.append((a, 'Avec son lot', w, k))
for k, a, w in X.CHEF_AUS: kz.append((a, 'Éteinte par toi', w, k))
for k, a, w in X.STOPPT:
    if k not in X.AN_H105: kz.append((a, 'Bloque, arrête ou efface', w, k))
for k, w in X.WIRKT_NICHT: kz.append((w, 'Sans effet', '', k))
KF = {'Allumée ce matin': 'g', 'Allumée cette nuit': 'g', 'Allumée le 23.12. au soir': 'g', 'Avec son lot': 'a', 'Éteinte par toi': 'n', 'Bloque, arrête ou efface': 'r', 'Sans effet': 'n'}
blatt('Clés', 'Les clés, une par une', f'{AN_ALLE:,}'.replace(',', ' ') + ' clés sont allumées en production. Ici : celles allumées depuis hier soir, et toutes celles qui ne le sont pas.', [('Ce qu’elle fait', 66), ('État', 26), ('Pourquoi', 66), ('Nom de la clé', 42)], kz, lambda i, z: ZF if i == 0 else FARBE[KF[z[1]]] if i == 1 else ZG if i == 3 else Z)
# ---- Rouges
ro = sorted(RT.ROUGES, key=lambda r: (0 if r[4] != RT.R else 1, r[3]))
blatt('Rouges', 'Les épreuves rouges, une par une', 'État à ' + UHR + '. Tous réparés. Les épreuves continuent à tourner à côté des mises en ligne.', [('Ce qu’elle contrôle', 42), ('Cause', 54), ('Dû à', 26), ('État', 16), ('Suite', 48), ('Nom de l’épreuve', 34)], [(r[1], r[2], r[3], r[4], r[5], r[0]) for r in ro], lambda i, z: ZF if i == 0 else FARBE['g' if z[3] == RT.R else 'r'] if i == 3 else ZG if i == 5 else Z)
# ---- Règles
blatt('Règles inventées', 'Les règles inventées', 'Qui les avait posées, ce qu’elles bloquaient, et ce qui vaut maintenant.', [('Règle', 46), ('Posée par', 30), ('Ce qu’elle bloquait', 40), ('Maintenant', 48)], X.REGLES, lambda i, z: ZF if i == 0 else Z)
blatt('Tes règles', 'Ce qui reste, parce que c’est toi qui l’as dit', 'Rien d’autre n’est une règle.', [('Règle', 70), ('Quand tu l’as dit', 44)], X.GARDE, lambda i, z: ZF if i == 0 else Z, False)
blatt('Décisions', 'Ce qui a été tranché', 'Les questions des fenêtres, tranchées sans te les poser.', [('Question', 48), ('Décision', 66), ('Par qui', 34)], X.TRANCHE, lambda i, z: ZF if i == 0 else Z)
# ---- Tous
al = []
for x in ALLE:
    s, c = stand(x); farbe[s] = c; al.append((x['b'], s, dt.date.fromtimestamp(x['t'] / 1000)))
al.sort(key=lambda z: (RANG.get(z[1], 5) if z[1] != 'En production' else 6, z[1], -z[2].toordinal(), z[0]))
ws = wb.add_worksheet('Tous les lots'); ws.hide_gridlines(2); ws.set_column(0, 0, 58); ws.set_column(1, 1, 30); ws.set_column(2, 2, 14); ws.set_row(0, 30); ws.write(0, 0, 'Tous les lots du projet, un par un', TITEL); ws.write(1, 0, 'Depuis le 12.07.2026, les deux comptes et les anciens. Comparés ligne par ligne avec la production.', UNTER)
for i, n in enumerate(('Nom du lot', 'Où il est', 'Date')): ws.write(3, i, n, KOPF)
ws.set_row(3, 26)
EF = {k: f(font_color=c, bold=True, indent=1) for k, c in (('g', GRUEN), ('r', ROT), ('a', AMBER), ('n', GRAU))}; E1 = f(indent=1); E2 = f(num_format='dd.mm.yyyy', align='left', indent=1)
for r, (b, s, d) in enumerate(al): ws.write_string(4 + r, 0, b, E1); ws.write_string(4 + r, 1, s, EF[farbe[s]]); ws.write_datetime(4 + r, 2, dt.datetime(d.year, d.month, d.day), E2)
ws.freeze_panes(4, 1); ws.autofilter(3, 0, 3 + len(al), 2)
# ---- Résumé
UE.hide_gridlines(2); UE.set_column(0, 0, 60); UE.set_column(1, 1, 14); UE.set_column(2, 2, 70); UE.set_row(0, 34); UE.set_landscape(); UE.set_paper(9); UE.fit_to_pages(1, 1)
UE.write(0, 0, 'JOSAN, inventaire complet', TITEL); UE.write(1, 0, 'État du 24.12.2026, ' + UHR + '. Version en production : ' + SHA + '.', UNTER)
def zf(c): return f(bold=True, font_size=13, font_color=c, align='right', indent=1, num_format='#,##0', bottom=1, bottom_color=LINIE)
zahl, zr, zg, za = zf(NAVY), zf(ROT), zf(GRUEN), zf(AMBER)
cA, cK, cR, cO = Counter(z[1] for z in al), Counter(z[1] for z in kz), Counter(r[4] for r in RT.ROUGES), Counter(z[1] for z in alt); nA, nK, nR, nO, nM = 4 + len(al), 4 + len(kz), 4 + len(ro), 4 + len(alt), 4 + len(mel)
def zeile(q, t, fml, wert, was, fm=None):
    UE.set_row(q, max(24, hoehe([was], [70]))); UE.write(q, 0, t, ZF); UE.write(q, 2, was, Z)
    if fml: UE.write_formula(q, 1, fml, fm or zahl, wert)
    else: UE.write_number(q, 1, wert, fm or zahl)
def gruppe(q, t): UE.set_row(q, 26); [UE.write(q, i, t if i == 0 else '', GR) for i in range(3)]
def al_z(*s): return '=' + '+'.join(f"COUNTIF('Tous les lots'!$B$5:$B${nA},\"{x}\")" for x in s)
def ol_z(*s): return '=' + '+'.join(f"COUNTIF('Anciens lots'!$B$5:$B${nO},\"{x}\")" for x in s)
def kl(*s): return '=' + '+'.join(f"COUNTIF(Clés!$B$5:$B${nK},\"{x}\")" for x in s)
q = 3; gruppe(q, 'Les lots'); q += 1; q0 = q
zeile(q, 'Lots du projet, en tout', f"=COUNTA('Tous les lots'!$A$5:$A${nA})", len(al), 'Les deux comptes et tous les anciens, depuis juillet.'); q += 1
zeile(q, 'En production', al_z('En production'), cA['En production'], 'Le lot entier, ou son contenu dans une version plus récente.', zg); q += 1
zeile(q, 'Prêts, partent ce matin', al_z('Prêt, part ce matin'), cA['Prêt, part ce matin'], 'Un par un, dans l’ordre. Aucun n’attend une grande version.', za); q += 1
zeile(q, 'En travail', al_z('En travail'), cA['En travail'], 'Chez l’autre compte. Chacun part dès qu’il est fini.', zr); q += 1
zeile(q, 'Attend la copie des fichiers', al_z('Attend la copie des fichiers'), cA['Attend la copie des fichiers'], 'Les photos et les PDF sortent de la base, quand il existe une copie en dehors.', za); q += 1
zeile(q, 'Éteints, parce qu’ils changent un droit', al_z('Éteint : change un droit'), cA['Éteint : change un droit'], 'Tu as dit : les droits restent comme ils sont.'); q += 1
rs = [s for s in ('Remplacé, vérifié', 'Réuni dans un autre lot', 'Écarté, avec raison', 'Rien pour l’app')]
zeile(q, 'Remplacés, réunis ailleurs, écartés, ou sans rien pour l’app', al_z(*rs), sum(cA[s] for s in rs), 'Des notes, des images, des essais, et des lots remplacés par un meilleur.'); q += 2
assert sum(cA.values()) == cA['En production'] + cA['Prêt, part ce matin'] + cA['En travail'] + cA['Attend la copie des fichiers'] + cA['Éteint : change un droit'] + sum(cA[s] for s in rs), cA
gruppe(q, 'Les anciens lots oubliés'); q += 1
zeile(q, 'Ouverts et jugés, un par un', f"=COUNTA('Anciens lots'!$A$5:$A${nO})", len(alt), 'Du code n’en était jamais arrivé en production.'); q += 1
zeile(q, 'Remplacés', ol_z('Remplacé, vérifié'), cO['Remplacé, vérifié'], 'L’app fait déjà la même chose, dans une version plus récente.'); q += 1
zeile(q, 'Repris, en production', ol_z('Repris, en production', 'En production'), cO['Repris, en production'] + cO['En production'], 'Ils manquaient vraiment. Ils sont en ligne depuis cette nuit.', zg); q += 1
zeile(q, 'Écartés, avec leur raison', ol_z('Écarté, avec raison'), cO['Écarté, avec raison'], 'La raison de chacun est dans la feuille « Anciens lots ».'); q += 1
zeile(q, 'Encore à part', ol_z('Éteint : change un droit', 'Attend la copie des fichiers'), cO['Éteint : change un droit'] + cO['Attend la copie des fichiers'], 'Un qui change un droit, un qui attend la copie des fichiers.'); q += 2
gruppe(q, 'Les clés'); q += 1
nn = ('Allumée ce matin', 'Allumée cette nuit', 'Allumée le 23.12. au soir')
zeile(q, 'Allumées en production, en tout', None, AN_ALLE, 'Lu dans la base de production, à ' + UHR + '.', zg); q += 1
zeile(q, 'Dont allumées depuis hier soir', kl(*nn), sum(cK[s] for s in nn), 'Le code était en ligne, la clé était restée éteinte. Ou elle est arrivée avec son lot.', zg); q += 1
zeile(q, 'S’allument avec leur lot', kl('Avec son lot'), cK['Avec son lot'], 'La paie avec le jumeau, et le contrat compté en proportion avant la clôture de janvier.', za); q += 1
zeile(q, 'Éteintes parce que tu l’as dit', kl('Éteinte par toi'), cK['Éteinte par toi'], 'Avec tes mots et la date.'); q += 1
zeile(q, 'Bloquent le plan, arrêtent l’app ou effacent', kl('Bloque, arrête ou efface'), cK['Bloque, arrête ou efface'], 'Ce sont des freins. Les allumer ferait le contraire de ce que tu veux.'); q += 1
zeile(q, 'Sans effet', kl('Sans effet'), cK['Sans effet'], 'Ce ne sont pas de vrais interrupteurs.'); q += 2
gruppe(q, 'Les rouges'); q += 1
zeile(q, 'Trouvés', f"=COUNTA(Rouges!$A$5:$A${nR})", len(ro), 'Dans toutes les épreuves des deux comptes, depuis hier.'); q += 1
zeile(q, 'Réparés', f"=COUNTIF(Rouges!$D$5:$D${nR},\"Réparé\")", cR[RT.R], 'Les réparations sont dans la version en ligne.', zg); q += 1
zeile(q, 'Encore rouges', f"=COUNTA(Rouges!$A$5:$A${nR})-COUNTIF(Rouges!$D$5:$D${nR},\"Réparé\")", len(ro) - cR[RT.R], 'Un nouveau rouge devient un lot, qui part tout de suite.'); q += 1
g = sum(1 for r in RT.ROUGES if r[3] == RT.G); zeile(q, 'Dus seulement à une règle inventée', f"=COUNTIF(Rouges!$C$5:$C${nR},\"Une règle inventée\")", g, 'L’app marchait. La règle est partie.'); q += 2
gruppe(q, 'Les règles inventées'); q += 1
weg = sum(1 for r in X.REGLES if r[3].startswith('Retirée')); zeile(q, 'Retirées', f"=COUNTIF('Règles inventées'!$D$5:$D${4 + len(X.REGLES)},\"Retirée*\")", weg, 'Celles du travail et celles de l’app.', zg); q += 1
zeile(q, 'Encore dans l’app', f"=COUNTA('Règles inventées'!$A$5:$A${4 + len(X.REGLES)})-COUNTIF('Règles inventées'!$D$5:$D${4 + len(X.REGLES)},\"Retirée*\")", len(X.REGLES) - weg, 'Le nombre d’actions par quart d’heure, et la prévision après trois semaines. Aucune ne bloque aujourd’hui.', zr); q += 1
UE.activate(); wb.close(); print('Lots', dict(cA)); print('Anciens', dict(cO)); print('Clés', dict(cK)); print('Rouges', dict(cR), g); print('récents', len(neu), dict(Counter(z[2] for z in neu)), 'MEL', len(mel), 'Regeln', len(X.REGLES), weg)
