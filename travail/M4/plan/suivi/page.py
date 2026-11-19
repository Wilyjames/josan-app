import json,sys,html,datetime
J=json.load(open(sys.argv[1],encoding='utf-8')); OUT=sys.argv[2]
E=J['etapes']; esc=html.escape
def berlin(t):
    if not t: return ''
    t=t.replace('Z','')
    try:
        h=t.split('T')[1]; hh,mm=h.split(':')[:2]
        if not hh.isdigit(): return h
        if not mm.isdigit(): return f'{int(hh)+1:02d}:{mm}'
        return f'{(int(hh)+1)%24:02d}:{mm}'
    except Exception: return t
by={e['id']:e for e in E}
pret=[e for e in E if e['etat']=='A_FAIRE' and all(by[p]['etat']=='FAIT' for p in e['apres'])]
n=lambda s:sum(1 for e in E if e['etat']==s)
now=datetime.datetime.utcnow()
LIB={'FAIT':'Fait','EN_COURS':'En cours','A_FAIRE':'À faire','BLOQUE':'Bloqué'}
phases=[]
for e in E:
    if not phases or phases[-1][0]!=e['phase']: phases.append((e['phase'],[]))
    phases[-1][1].append(e)
INTRO={'Train 43':'Le code du 43 est en production depuis 10:22.','Hotfix Stunden':'Le nom du chantier n\'est plus écrasé par le badge « zählt erst nach Prüfung ».','Contrôle des listes':'Deux contrôles Fable indépendants + 2e méthode de M6 avant toute vague.',
'V1':'26 clés : groupe 1 et écrans sans paie, dont le module Projekte.','V2':'8 clés : smart, Plansperre, profil Geschäftsführung.','V3':'37 clés de paie (1/2/4/5). Mois témoins avant la prod.','V4':'33 clés de paie (D14, n°54). Mois témoins avant la prod.','V5':'165 clés d\'écrans, d\'un bloc.','V5b':'11 clés de droits, une par une, puis la porte e18_01 en dernier.','V6':'13 clés de paie, le bulletin jusqu\'à aujourd\'hui en dernier.','Train 44':'Ce qui manque encore : 56 points du bilan et les reports.','Train 45':'Après le 44.'}
rows=[]
for ph,L in phases:
    f=sum(1 for e in L if e['etat']=='FAIT')
    st='done' if f==len(L) else ('live' if f or any(e in pret for e in L) else 'todo')
    items=[]
    for e in L:
        cls={'FAIT':'ok','EN_COURS':'run'}.get(e['etat'],'next' if e in pret else 'wait')
        quand=(berlin(e['heure'])+' ✓') if e['etat']=='FAIT' else (('vers '+berlin(e['prevu'])) if e['prevu'] else '')
        extra=[]
        if e['attendu']: extra.append(f'<span class="md5">md5 {esc(e["attendu"])}</span>')
        if e['apres']: extra.append('après '+', '.join(esc(x) for x in e['apres']))
        if e['preuve']: extra.append('preuve : <code>'+esc(e['preuve'])+'</code>')
        items.append(f'''<li class="s {cls}"><span class="dot" aria-hidden="true"></span><div class="sb"><div class="sh"><b class="sid">{esc(e['id'])}</b><span class="sq">{esc(e['quoi'])}</span></div>
<div class="sm"><span>fait par <b>{esc(e['qui'])}</b></span><span>contrôlé par <b>{esc(e['controle'])}</b></span>{('<span class="when">'+esc(quand)+'</span>') if quand else ''}</div>{('<div class="sx">'+' · '.join(extra)+'</div>') if extra else ''}</div><span class="pill {cls}">{'Prête' if cls=='next' else LIB.get(e['etat'],e['etat'])}</span></li>''')
    rows.append(f'''<section class="ph {st}" id="{esc(ph.replace(' ','-'))}"><header><h2>{esc(ph)}</h2><span class="cnt">{f}/{len(L)}</span></header><p class="intro">{esc(INTRO.get(ph,''))}</p><ol>{''.join(items)}</ol></section>''')
regles=''.join(f'<li>{esc(r[3:])}</li>' for r in J['regles'])
pr=', '.join(esc(e['id']) for e in pret[:8])
H=f'''<title>Plan M4 josan-app</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&family=Archivo:wght@600;800&display=swap">
<style>
/* Layout : colonne unique de lecture, phases en piste verticale, chaque étape = une ligne d'atelier */
:root{{--bg:#f5f6f3;--card:#ffffff;--fg:#1d211c;--mut:#5d6559;--line:#d9ddd3;--acc:#2f6b4f;--ok:#2f7d4a;--run:#b8730b;--next:#1f5fa8;--wait:#8a9086;
--f-d:"Archivo",system-ui,sans-serif;--f-b:"IBM Plex Sans",system-ui,sans-serif;--f-m:"IBM Plex Mono",ui-monospace,monospace}}
@media (prefers-color-scheme:dark){{:root:not([data-theme="light"]){{--bg:#141713;--card:#1c201b;--fg:#e6e9e1;--mut:#9aa293;--line:#2f352d;--acc:#7cc39b;--ok:#6cc58b;--run:#e5a54a;--next:#7fb1ec;--wait:#7a8275;color-scheme:dark}}}}
:root[data-theme="dark"]{{--bg:#141713;--card:#1c201b;--fg:#e6e9e1;--mut:#9aa293;--line:#2f352d;--acc:#7cc39b;--ok:#6cc58b;--run:#e5a54a;--next:#7fb1ec;--wait:#7a8275;color-scheme:dark}}
body{{background:var(--bg);color:var(--fg);font:15px/1.5 var(--f-b);padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));padding-block:24px 64px}}
.w{{max-width:860px;margin:0 auto;display:grid;gap:28px}}
h1{{font:800 clamp(26px,5vw,38px)/1.1 var(--f-d);margin:0;text-wrap:balance;letter-spacing:-.01em}}
h2{{font:600 19px/1.2 var(--f-d);margin:0}}
.kick{{font:500 12px var(--f-m);letter-spacing:.08em;text-transform:uppercase;color:var(--acc)}}
.lead{{color:var(--mut);max-width:62ch;margin:6px 0 0}}
.kpi{{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px}}
.k{{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:12px 14px}}
.k b{{display:block;font:600 26px var(--f-d);font-variant-numeric:tabular-nums}}.k span{{color:var(--mut);font-size:13px}}
.box{{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:16px 18px}}
.box h2{{margin-bottom:8px}} .box ol{{margin:0;padding-left:20px;display:grid;gap:6px}}
.ph header{{display:flex;align-items:baseline;justify-content:space-between;gap:12px;border-bottom:2px solid var(--line);padding-bottom:6px}}
.ph.done header{{border-color:var(--ok)}} .ph.live header{{border-color:var(--next)}}
.cnt{{font:500 13px var(--f-m);color:var(--mut);font-variant-numeric:tabular-nums}}
.intro{{color:var(--mut);margin:8px 0 6px}}
ol.s,.ph ol{{list-style:none;margin:0;padding:0;display:grid}}
.s{{display:grid;grid-template-columns:14px minmax(0,1fr) auto;gap:10px;align-items:start;padding:10px 0;border-bottom:1px solid var(--line)}}
.dot{{width:10px;height:10px;border-radius:50%;margin-top:6px;border:2px solid var(--wait)}}
.s.ok .dot{{background:var(--ok);border-color:var(--ok)}} .s.run .dot{{background:var(--run);border-color:var(--run)}} .s.next .dot{{border-color:var(--next);background:transparent;box-shadow:0 0 0 3px color-mix(in srgb,var(--next) 25%,transparent)}}
.sh{{display:flex;gap:8px;flex-wrap:wrap}} .sid{{font:500 13px var(--f-m);color:var(--acc);white-space:nowrap}} .sq{{min-width:0}}
.sm{{display:flex;flex-wrap:wrap;gap:4px 14px;color:var(--mut);font-size:13px;margin-top:2px}} .sm b{{color:var(--fg);font-weight:500}}
.when{{font-family:var(--f-m);font-variant-numeric:tabular-nums}}
.sx{{font-size:12px;color:var(--mut);margin-top:3px;overflow-wrap:anywhere}} code,.md5{{font:12px var(--f-m)}}
.pill{{font:500 11px var(--f-m);text-transform:uppercase;letter-spacing:.05em;padding:3px 7px;border-radius:4px;border:1px solid var(--line);color:var(--mut);white-space:nowrap}}
.pill.ok{{color:var(--ok);border-color:var(--ok)}} .pill.next{{color:var(--next);border-color:var(--next)}} .pill.run{{color:var(--run);border-color:var(--run)}}
.nav{{display:flex;flex-wrap:wrap;gap:6px}} .nav a{{font:500 12px var(--f-m);color:var(--fg);text-decoration:none;border:1px solid var(--line);border-radius:4px;padding:4px 8px;background:var(--card)}} .nav a:focus-visible{{outline:2px solid var(--next)}}
.foot{{color:var(--mut);font-size:13px}}
@media (max-width:520px){{.s{{grid-template-columns:12px minmax(0,1fr)}} .pill{{grid-column:2;justify-self:start}}}}
</style>
<div class="w">
<header><div class="kick">Modérateur M4 · plan complet · heure de Berlin</div><h1>Plan M4 josan-app</h1>
<p class="lead">Toutes les étapes du train 43 jusqu'au 45, dans l'ordre. Chaque étape dit qui la fait, qui la contrôle, quand, et avec quelle preuve. Une machine relit ce plan toutes les 30 minutes et arrête tout dès qu'une règle est cassée.</p></header>
<div class="kpi"><div class="k"><b>{n('FAIT')}</b><span>étapes faites</span></div><div class="k"><b>{len(pret)}</b><span>prêtes à partir</span></div><div class="k"><b>{n('A_FAIRE')}</b><span>à faire</span></div><div class="k"><b>{len(E)}</b><span>étapes au total</span></div></div>
<div class="box"><h2>Les règles qui empêchent les erreurs</h2><ol>{regles}</ol></div>
<div class="box"><h2>Où on en est</h2><p style="margin:0">Prod : TRAIN 44 EN PRODUCTION depuis 04:14 Berlin (t44-cand2 75a4d8874e, index-CHjzlCE-.js, testé au staging sur tous les écrans à 390 et 1280 px), carte 990 clés (d0a9050cf187), 0 erreur d'app. Train 45 : ses 2 migrations sont en prod depuis 04:05 (Bürotage du MA, motif de refus par jour pour le carburant), interrupteurs éteints ; le code arrive avec t45-cand3. Fuite Zeitbefunde fermée à 03:32 (58 411 octets au lieu de 442 694, 70 ms). Paie : preuve rendue que « case par le plan » ne change aucun montant aujourd'hui (0 décompte) ; clés 1, 2, 7 et 8 de M3 déjà allumées ; VW-15 et Durchführung en test. Cette nuit : 29 interrupteurs allumés, chacun testé ; Smart tout allumé ; Lf Abschnitt 1 + vœux variés en prod. Restent éteints exprès : vos refus, l'arrêt d'urgence de l'IA, la mise en page « responsive » retirée le 17.11, le journal coupé le 15.11, la sauvegarde rapide du Wochenplan (correctif en cours), les 3 « geld_sicht » qui retirent des droits. Ensuite : 1re clé du 44 (ui:ze_team_desktop) après le contrôle +5, puis t45-cand3.</p></div>
<nav class="nav" aria-label="Phases">{''.join(f'<a href="#{esc(p.replace(" ","-"))}">{esc(p)}</a>' for p,_ in phases)}</nav>
{''.join(rows)}
<p class="foot">Source unique : <code>travail/M4/plan/suivi/ETAPES.json</code> sur le bus. Contrôleur : <code>outils/m4/suivi.mjs</code>. Le détail des 426 points du plan 39-42 est sur la page Soll/Ist. Mis à jour {now:%d.%m %H:%M} UTC.</p>
</div>'''
open(OUT,'w',encoding='utf-8').write(H)
