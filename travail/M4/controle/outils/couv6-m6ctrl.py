#!/usr/bin/env python3
"""couv.py — couverture des registres TRAIN-40/41/42 (lecture seule).

Rejouable : python3 -I couv.py   (écrit couv.json et TABLEAU.md à côté du script)
Rien n'est écrit dans les dépôts. Seul `git fetch` (refs m3/m4/m5) est fait si FETCH=1.

Preuves (par commande) :
  A. message de commit de BASE..candidat qui cite l'item (forme forte « P# ID », ou ID seul résolu, voir resoudre())
  B. commit d'une branche porteuse (nom de branche tNN-<id>) ancêtre du candidat
  C. commit hors candidat dont le patch-id (--stable) = celui d'un commit du candidat (cerise)
  C'. commit hors candidat dont le sha (10 car.) est cité dans un message du candidat (cerise déclarée)
États : DANS-CAND / DANS-GEL39 / LIVRÉ NON POSÉ / EN COURS (seulement cité au bus/SUIVI) / ABSENT
"""
import re, subprocess, json, os, glob, sys, datetime, collections

APP = '/home/user/josan-app'
BUS = '/home/user/bus'
REG = BUS + '/travail/M4/plan/registre'
CTRL = BUS + '/travail/M4/controle'
CAND = {'40': os.environ.get('C40', '8d89d9d126'), '41': os.environ.get('C41', 'b581e09414'),
        '42': os.environ.get('C42', 'c3ee45843a')}
GEL = 'fe28c08b14'
BASE = 'e0744362ca'
REFS = ['origin/m3', 'origin/m4', 'origin/m5']
OUT = os.path.dirname(os.path.abspath(__file__))
JOUR = '20261114'
BASE_ISO = '2026-11-14T10:22:13Z'


def git(*a, inp=None):
    return subprocess.run(['git', '-C', APP] + list(a), input=inp, capture_output=True,
                          text=True, check=True).stdout


def utc(iso):
    d = datetime.datetime.fromisoformat(iso.replace('Z', '+00:00'))
    return d.astimezone(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')


if os.environ.get('FETCH') == '1':
    for p in ('m3', 'm4', 'm5'):
        subprocess.run(['git', '-C', APP, 'fetch', '-q', 'origin',
                        f'+refs/heads/{p}/*:refs/remotes/origin/{p}/*'])

MAINTENANT = datetime.datetime.now(datetime.timezone.utc)

# ---------------------------------------------------------------- registres
ID_RE = r'(?:P\d{2,3}[a-e]?|[A-Z]{2}-\d{2}|[A-L]\d{1,2})'
items, tous = [], []
for t in ('39', '40', '41', '42', '43'):
    for n, l in enumerate(open(f'{REG}/TRAIN-{t}.txt', encoding='utf-8'), 1):
        m = re.match(r'^(P[1-4]) (\S+) \|(.*)$', l.rstrip('\n'))
        if not m:
            continue
        cols = [c.strip() for c in m.group(3).split('|')]
        it = dict(fichier=t, l=n, plan=m.group(1), id=m.group(2), ref=f'{m.group(1)} {m.group(2)}',
                  texte=cols[0], train_col=cols[1] if len(cols) > 1 else '',
                  porteur_reg=cols[2] if len(cols) > 2 else '', inter=cols[3] if len(cols) > 3 else '')
        if 'DÉPLACÉ' in it['train_col']:
            continue
        tous.append(it)
        if t in CAND:
            items.append(it)

par_id = collections.defaultdict(list)  # id -> items (tous registres)
for it in tous:
    if not any(o['plan'] == it['plan'] for o in par_id[it['id']]):
        par_id[it['id']].append(it)


def mot_porteur(p):
    p = (p or '').strip()
    if not p or p.startswith('—'):
        return None
    w = re.split(r'[\s(+]', p)[0]
    return w if len(w) >= 2 else None


NOMS_LOTS = set()
for it in tous:
    w = mot_porteur(it['porteur_reg'])
    if w and re.fullmatch(r'[A-Z]\d{1,2}', w):
        NOMS_LOTS.add(w)
NOMS_LOTS |= {'K1', 'K2', 'K3', 'K4', 'K7', 'K9', 'K12', 'K13', 'E1', 'A19', 'A20', 'A21', 'A22'}
for i in range(1, 14):
    NOMS_LOTS.add(f'C{i}')

STRONG = re.compile(r'\b(P[1-4])[  ·:_/-]{0,3}(' + ID_RE + r')(?:\s*[–-]\s*(P?\d{2,3}))?(?![\w])')
BARE = re.compile(r'(?<![\w./@-])(' + ID_RE + r')(?![\w@]|-\d)')
TRAIN_RE = re.compile(r'(?:^|[\s(])(?:[tT]|train\s?|T)(39|4[0-3])\b|^(39|4[0-3])\s*/')


def premier_train(txt):
    m = TRAIN_RE.search(txt[:200])
    return (m.group(1) or m.group(2)) if m else None


def refs_dans(txt, mode):
    """Rend {(plan,id): genre}. mode 'commit' : P2 seul accepté juste après le train en tête ;
    mode 'bus' : P2 seul jamais accepté."""
    out = {}
    pos = []
    for m in STRONG.finditer(txt):
        plan, i, fin = m.group(1), m.group(2), m.group(3)
        ids = [i]
        if fin and i.startswith('P') and fin.lstrip('P').isdigit():
            a, b = int(i[1:4].rstrip('abcde')), int(fin.lstrip('P'))
            if 0 < b - a <= 40:
                ids = [f'P{k:02d}' for k in range(a, b + 1)]
        for j in ids:
            if any(o['plan'] == plan for o in par_id.get(j, [])):
                out[(plan, j)] = 'fort'
        pos.append(m.span())
    masque = list(txt)
    for a, b in pos:
        for k in range(a, b):
            masque[k] = ' '
    reste = ''.join(masque)
    tr = premier_train(txt)
    tete = re.match(r'^\s*(?:[tT]?(?:39|4[0-3])\s*/?\s*){1,2}(?:correctif\s+)?(' + ID_RE + r')\b', txt)
    for m in BARE.finditer(reste):
        j = m.group(1)
        cands = par_id.get(j, [])
        if not cands:
            continue
        if len(cands) == 1:
            c = cands[0]
            if c['plan'] == 'P2':
                if mode != 'commit' or not tete or tete.group(1) != j:
                    continue
                if j in NOMS_LOTS:
                    continue
                g = 'seul-tete'
            elif c['plan'] == 'P4' and c['id'].startswith('MT-') and mode == 'bus':
                continue
            else:
                g = 'seul-unique'
            out.setdefault((c['plan'], j), g)
            continue
        # homonymes (P1/P3 Pnn) : porteur cité puis train en tête
        choix = [c for c in cands if (w := mot_porteur(c['porteur_reg'])) and re.search(r'\b' + re.escape(w) + r'\b', txt)]
        if len(choix) == 1:
            out.setdefault((choix[0]['plan'], j), 'seul-porteur')
            continue
        if tr:
            choix = [c for c in cands if c['fichier'] == tr]
            if len(choix) == 1:
                out.setdefault((choix[0]['plan'], j), 'seul-train')
                continue
        out.setdefault(('?', j), 'ambigu')
    return out

# ---------------------------------------------------------------- git
dans = {k: set(git('rev-list', f'{BASE}..{v}').split()) for k, v in CAND.items()}
dans_gel = set(git('rev-list', f'{BASE}..{GEL}').split())
SEP = '\x1e'
FMT = '%H%x1f%cI%x1f%P%x1f%B%x1e'


def log(*a):
    res = []
    for bloc in git('log', '--format=' + FMT, *a).split(SEP):
        bloc = bloc.strip('\n')
        if not bloc:
            continue
        h, d, p, b = bloc.split('\x1f', 3)
        res.append(dict(sha=h, date=utc(d), parents=p.split(), msg=b.strip()))
    return res


commits_cand = log(f'{BASE}..{CAND["42"]}')
commits_avant = log(BASE, '--since=2026-11-12T00:00Z')  # ancêtres du gel, avant la base
branches = [r for r in git('for-each-ref', '--format=%(refname:short)', *[f'refs/remotes/{x}' for x in REFS]).split()]
commits_hors = log('--remotes=origin/m[345]/*', f'^{CAND["42"]}', f'^{BASE}')
contenu_br = {}  # branche -> liste sha (BASE..branche)
tete_br = {}
for b in branches:
    contenu_br[b] = git('rev-list', b, f'^{BASE}').split()
    tete_br[b] = git('rev-parse', '--short=10', b).strip()
# tronc : candidats (toutes versions) ; leurs commits de 1er parent ne sont pas « propres » aux branches
TRONC = [b for b in branches if re.search(r'/train\d\d-cand', b)]
FP = set(dans_gel)
for r in TRONC + list(CAND.values()) + [GEL]:
    FP |= set(git('rev-list', r, f'^{BASE}').split())  # tout ce qui est dans un candidat (toute version) : pas « propre »
for b in branches:
    contenu_br[b] = [s for s in contenu_br[b] if s not in FP] if b not in TRONC else []
br_de = collections.defaultdict(list)
for b, shas in contenu_br.items():
    for s in shas:
        br_de[s].append(b)
AVANT = {c['sha'] for c in commits_avant}
date_de = {c['sha']: c['date'] for c in commits_cand + commits_hors + commits_avant}

# sha cités dans le candidat (cerises déclarées)
cites = {}
for c in commits_cand:
    for h in re.findall(r'\b([0-9a-f]{10,40})\b', c['msg']):
        cites.setdefault(h[:10], c['sha'])
# un sha cité couvre aussi ses ancêtres propres (branche reprise jusqu'à ce sha)
for h, csha in list(cites.items()):
    try:
        anc = git('rev-list', h, f'^{BASE}').split()
    except subprocess.CalledProcessError:
        continue
    for a in anc:
        if a not in FP:
            cites.setdefault(a[:10], csha)

# index des références
idx = collections.defaultdict(list)  # (plan,id) -> [(sha, genre)]
for c in commits_cand + commits_avant + commits_hors:
    for k, g in refs_dans(c['msg'], 'commit').items():
        idx[k].append((c['sha'], g))

# branches porteuses par nom
def ids_branche(b):
    nom = b.split('/', 2)[-1]
    m = re.match(r't(4[0-3])[a-z]?-(.*)$', nom)
    if not m:
        return None, []
    tr, reste = m.group(1), m.group(2)
    segs = reste.split('-')
    toks = set()
    for i, s in enumerate(segs):
        S = s.upper()
        if re.fullmatch(r'P\d{2,3}', S) or re.fullmatch(r'[A-L]\d{1,2}', S):
            toks.add(S)
        mm = re.fullmatch(r'([A-Z]{2})(\d{2})', S)
        if mm:
            toks.add(f'{mm.group(1)}-{mm.group(2)}')
        if re.fullmatch(r'[A-Z]{2}', S) and i + 1 < len(segs) and re.fullmatch(r'\d{2}', segs[i + 1]):
            toks.add(f'{S}-{segs[i + 1]}')
    res = []
    for t in toks:
        cs = [c for c in par_id.get(t, []) if c['fichier'] == tr]
        if len(cs) != 1:
            continue
        c = cs[0]
        if c['plan'] == 'P2' and t in NOMS_LOTS:
            continue
        res.append((c['plan'], t))
    return tr, res


br_porteuse = collections.defaultdict(list)
for b in branches:
    tr, res = ids_branche(b)
    for k in res:
        br_porteuse[k].append(b)

# patch-id : candidat et commits hors candidat qui portent un item ou sont sur une branche porteuse
def patch_ids(shas):
    if not shas:
        return {}
    out = {}
    shas = list(shas)
    for i in range(0, len(shas), 200):
        txt = git('show', '--no-color', '--format=commit %H', '-p', *shas[i:i + 200])
        for l in subprocess.run(['git', '-C', APP, 'patch-id', '--stable'], input=txt,
                                capture_output=True, text=True, check=True).stdout.split('\n'):
            if l.strip():
                pid, sha = l.split()
                out[sha] = pid
    return out


hors_set = {c['sha'] for c in commits_hors}
utiles = {s for k, v in idx.items() for s, g in v if s in hors_set}
for k, bs in br_porteuse.items():
    for b in bs:
        utiles |= {s for s in contenu_br[b] if s in hors_set}
pid_cand = patch_ids([c['sha'] for c in commits_cand if len(c['parents']) == 1])
cand_par_pid = collections.defaultdict(list)
for s, p in pid_cand.items():
    cand_par_pid[p].append(s)
pid_hors = patch_ids([s for s in utiles if s in date_de])


def pose_dans(sha, train):
    """Le commit sha (hors ancêtres directs) est-il posé dans le candidat du train ? -> (bool, preuve)"""
    if sha in dans[train]:
        return True, f'ancêtre {sha[:10]}'
    p = pid_hors.get(sha)
    if p:
        for s in cand_par_pid.get(p, []):
            if s in dans[train]:
                return True, f'patch-id {sha[:10]}={s[:10]}'
    if sha[:10] in cites and cites[sha[:10]] in dans[train]:
        return True, f'sha cité par {cites[sha[:10]][:10]}'
    return False, ''

# ---------------------------------------------------------------- plans : source @sha (col. 3) et migrations (col. 7)
PLANF = {'P1': 'PLAN-1-PAIE.md', 'P2': 'PLAN-2-DROITS-SERVEUR.md', 'P3': 'PLAN-3-PLAN-MA-LN.md',
         'P4': 'PLAN-4-GF-SMART-PROJEKT-METIER.md'}
plan_row = {}
for pl, fn in PLANF.items():
    for l in open(f'{BUS}/travail/M4/plan/{fn}', encoding='utf-8'):
        m = re.match(r'^\| ?(' + ID_RE + r') \|', l)
        if m and (pl, m.group(1)) not in plan_row:
            plan_row[(pl, m.group(1))] = [c.strip() for c in l.strip().strip('|').split('|')]
arbre = {k: set(git('ls-tree', '--name-only', v, 'supabase/migrations/').split()) for k, v in CAND.items()}
arbre['gel'] = set(git('ls-tree', '--name-only', GEL, 'supabase/migrations/').split())
src_propres = {}
for k, row in plan_row.items():
    for h in re.findall(r'@([0-9a-f]{10})', row[2] if len(row) > 2 else ''):
        if h in src_propres:
            continue
        try:
            full = git('rev-parse', '--verify', '-q', h + '^{commit}').strip()
        except subprocess.CalledProcessError:
            src_propres[h] = None
            continue
        own = git('rev-list', '--no-merges', '--max-count=60', full, f'^{BASE}').split()
        src_propres[h] = (full, own)
pid_src = patch_ids(sorted({s for v in src_propres.values() if v for s in v[1]}))


def preuve_plan(k, tr):
    row = plan_row.get(k)
    if not row:
        return [], [], []
    cand_p, gel_p, notes = [], [], []
    for h in re.findall(r'@([0-9a-f]{10})', row[2] if len(row) > 2 else ''):
        v = src_propres.get(h)
        if not v:
            notes.append(f'source {h} introuvable')
            continue
        full, own = v
        if git_anc(full, GEL):
            gel_p.append(f'source {h} ancêtre du gel')
            continue
        if git_anc(full, CAND[tr]):
            cand_p.append(f'source {h} ancêtre')
            continue
        if not own:
            continue
        ok = [s for s in own if any(c in dans[tr] for c in cand_par_pid.get(pid_src.get(s, '-'), []))]
        if len(ok) == len(own):
            cand_p.append(f'source {h} cerises {len(ok)}/{len(own)} (patch-id)')
        elif ok:
            notes.append(f'source {h} cerises {len(ok)}/{len(own)} (patch-id, partiel)')
    mig = row[6] if len(row) > 6 else ''
    nums = sorted(set(re.findall(r'\b(4[23]\d{4})\b', mig)))
    if nums and mig.lower().startswith('oui'):
        f_c = [n for n in nums if any(n + '_' in x for x in arbre[tr])]
        f_g = [n for n in nums if any(n + '_' in x for x in arbre['gel'])]
        if len(f_g) == len(nums):
            gel_p.append('migrations ' + ','.join(nums) + ' au gel')
        elif len(f_c) == len(nums):
            cand_p.append('migrations ' + ','.join(nums) + ' dans le candidat')
        else:
            notes.append(f'migrations du plan {len(f_c)}/{len(nums)} au candidat (' + ','.join(n for n in nums if n not in f_c) + ' absentes)')
    return cand_p, gel_p, notes


_anc = {}
def git_anc(a, b):
    if (a, b) not in _anc:
        _anc[(a, b)] = subprocess.run(['git', '-C', APP, 'merge-base', '--is-ancestor', a, b]).returncode == 0
    return _anc[(a, b)]

# ---------------------------------------------------------------- bus + SUIVI
bus_idx = collections.defaultdict(list)  # (plan,id) -> [(iso, id_msg, de, lot, type)]
vus = set()
for f in sorted(glob.glob(f'{BUS}/inbox/*/{JOUR}T*.md')):
    nom = os.path.basename(f)
    if nom in vus:
        continue
    vus.add(nom)
    m = re.match(r'(\d{8})T(\d{2})(\d{2})(\d{2})Z', nom)
    iso = f'{m.group(1)[:4]}-{m.group(1)[4:6]}-{m.group(1)[6:]}T{m.group(2)}:{m.group(3)}:{m.group(4)}Z'
    try:
        txt = open(f, encoding='utf-8', errors='replace').read()
    except OSError:
        continue
    h = dict(re.findall(r'^(de|lot|type):\s*(.*)$', txt[:800], re.M))
    for k, g in refs_dans(txt, 'bus').items():
        bus_idx[k].append((iso, nom[:-3], h.get('de', ''), h.get('lot', ''), h.get('type', '')))

suivi_fen = {}
suivi_act = collections.defaultdict(list)
heure = None
for l in open(f'{CTRL}/SUIVI.md', encoding='utf-8'):
    mh = re.match(r'^## (\d{2}):(\d{2})(?::(\d{2}))?Z', l)
    if mh:
        heure = f'2026-11-14T{mh.group(1)}:{mh.group(2)}:{mh.group(3) or "00"}Z'
        continue
    mt = re.match(r'^\| (P[1-4]) (\S+) \|([^|]*)\|([^|]*)\|([^|]*)\|', l)
    if mt and not heure:
        fen = mt.group(5).strip()
        if fen and fen != '?':
            suivi_fen[(mt.group(1), mt.group(2))] = fen
        continue
    if heure:
        for k in refs_dans(l, 'bus'):
            suivi_act[k].append(heure)

# PORTEURS
porteurs_md = {}
cols_porteur = None
for l in open(f'{CTRL}/PORTEURS-40-43.md', encoding='utf-8'):
    if not l.startswith('|'):
        cols_porteur = None
        continue
    cells = [c.strip() for c in l.strip().strip('|').split('|')]
    if all(re.fullmatch(r'-+', c) for c in cells if c):
        continue
    low = [c.lower() for c in cells]
    if 'porteur' in low and ('item' in low or 'items' in low):
        cols_porteur = (low.index('item') if 'item' in low else low.index('items'), low.index('porteur'))
        continue
    if cols_porteur:
        ci, cp = cols_porteur
        if len(cells) <= max(ci, cp):
            continue
        src, por = cells[ci], cells[cp]
    elif len(cells) >= 4 and re.fullmatch(r'4[0-3]', cells[0]) and cells[1].startswith('l.'):
        src, por = cells[2], cells[3]
    else:
        continue
    if not por or por.startswith('NON FAITE'):
        continue
    plan = None
    for tok in re.findall(r'(P[1-4])?\s*(' + ID_RE + r')(?:\s*[–-]\s*(P\d{2,3}))?', src):
        if tok[0]:
            plan = tok[0]
        ids = [tok[1]]
        if tok[2]:
            a, b = int(tok[1][1:]), int(tok[2][1:])
            ids = [f'P{k:02d}' for k in range(a, b + 1)]
        if plan is None:
            m0 = re.match(r'(M3|M5)\b', src)
            plan = 'P3' if m0 and tok[1].startswith('P') else ('P4' if '-' in tok[1] else None)
        for j in ids:
            if plan:
                porteurs_md[(plan, j)] = por

# passe 3 de M3 (lecture par contenu, candidats plus anciens) : comparaison seulement, jamais une preuve ici
passe3 = {}
for fn, tr in (('plan-a', '41'), ('app37', '41'), ('lnp3', '42')):
    try:
        for l in open(f'{BUS}/travail/M3/couverture/{fn}.md', encoding='utf-8'):
            m = re.match(r'^\| (\d+) \| (P[1-4]) (\S+)[^|]*\| (.*)$', l.rstrip())
            if m:
                txt = re.sub(r'[*`]', '', m.group(4)).strip().rstrip('|').strip()
                passe3[(tr, f'{m.group(2)} {m.group(3)}')] = f'{fn} : ' + txt[:110]
    except OSError:
        pass

# ---------------------------------------------------------------- calcul
lignes = []
for it in items:
    k = (it['plan'], it['id'])
    tr = it['fichier']
    # porteur
    src_p = None
    if mot_porteur(it['porteur_reg']):
        porteur, src_p = it['porteur_reg'], 'registre'
    elif k in porteurs_md:
        porteur, src_p = porteurs_md[k], 'PORTEURS'
    elif k in suivi_fen:
        porteur, src_p = suivi_fen[k], 'SUIVI'
    elif br_porteuse.get(k):
        porteur, src_p = ', '.join(sorted(br_porteuse[k])), 'branche'
    else:
        rendus = [b for b in bus_idx.get(k, []) if b[4] in ('RENDU', 'JETON')]
        if rendus:
            r = max(rendus)
            porteur, src_p = f'{r[3] or r[2]} (bus {r[1]})', 'bus'
        else:
            porteur = None
    # preuves
    shas = [(s, g) for s, g in idx.get(k, []) if g != 'ambigu']
    preuves_cand, preuves_gel, autres_trains, hors = [], [], [], []
    for s, g in shas:
        if s in AVANT or s in dans_gel:
            preuves_gel.append(f'msg {s[:10]} ({g})')
            continue
        if s in dans[tr]:
            preuves_cand.append(f'msg {s[:10]} ({g})')
            continue
        ok, pr = pose_dans(s, tr)
        if ok:
            preuves_cand.append(f'cerise {pr} ({g})')
            continue
        ail = [t2 for t2 in CAND if t2 != tr and (s in dans[t2] or pose_dans(s, t2)[0])]
        if ail:
            autres_trains.append(f'{s[:10]} au {"/".join(ail)}')
            continue
        hors.append((s, g))
    for b in br_porteuse.get(k, []):
        for s in contenu_br[b]:
            if s in dans[tr]:
                (preuves_gel if s in dans_gel else preuves_cand).append(f'branche {b} {s[:10]}')
            else:
                ok, pr = pose_dans(s, tr)
                if ok:
                    preuves_cand.append(f'branche {b} cerise {pr}')
                elif s in hors_set:
                    hors.append((s, 'branche'))
    pc, pg, notes_plan = preuve_plan(k, tr)
    preuves_cand += pc
    preuves_gel += pg
    # gel : pour les commits avant base, ancêtres de la base => gel
    hors_br = []
    for s, g in hors:
        for b in br_de.get(s, []) or ['(sans branche m3/m4/m5)']:
            hors_br.append((date_de.get(s, ''), b, s, g))
    hors_br = sorted(set(hors_br), reverse=True)
    if preuves_cand:
        etat = 'DANS-CAND'
    elif preuves_gel:
        etat = 'DANS-GEL39'
    elif hors_br:
        etat = 'LIVRÉ NON POSÉ'
    elif bus_idx.get(k) or suivi_act.get(k):
        etat = 'EN COURS'
    else:
        etat = 'ABSENT'
    # activité
    dates = [date_de[s] for s, g in shas if s in date_de]
    dates += [d for d, b, s, g in hors_br if d]
    dates += [b[0] for b in bus_idx.get(k, [])]
    dates += suivi_act.get(k, [])
    der = max(dates) if dates else None
    alertes = []
    if not porteur:
        alertes.append('SANS PORTEUR')
    if etat in ('EN COURS', 'ABSENT'):
        alertes.append('SANS ÉTAT PROUVÉ')
    if etat not in ('DANS-CAND', 'DANS-GEL39'):
        if not der or (MAINTENANT - datetime.datetime.fromisoformat(der.replace('Z', '+00:00'))).total_seconds() > 3600:
            alertes.append('SANS ACTIVITÉ 60 min')
    ambig = [s[:10] for s, g in idx.get(('?', it['id']), [])]
    faibles = all(('(fort)' not in p and 'branche' not in p and 'source' not in p and 'migrations' not in p) for p in preuves_cand) and bool(preuves_cand)
    lignes.append(dict(train=tr, l=it['l'], ref=it['ref'], texte=it['texte'][:90], train_col=it['train_col'],
                       porteur=porteur, porteur_source=src_p, etat=etat,
                       preuves_cand=sorted(set(preuves_cand))[:8], preuves_gel=sorted(set(preuves_gel))[:5],
                       autres_trains=sorted(set(autres_trains))[:5],
                       livre_non_pose=[f'{b}@{s[:10]} ({d}, {g})' for d, b, s, g in hors_br][:8],
                       tetes=sorted({f'{b}@{tete_br.get(b, "?")}' for d, b, s, g in hors_br if b in tete_br}),
                       preuve_faible=faibles, notes_plan=notes_plan, passe3_m3=passe3.get((tr, it['ref'])), homonyme_non_resolu=ambig[:5],
                       bus=len(bus_idx.get(k, [])), derniere_activite=der, alertes=alertes))

# ---------------------------------------------------------------- sorties
res = dict(genere=MAINTENANT.strftime('%Y-%m-%dT%H:%M:%SZ'), candidats=CAND, gel=GEL, base=BASE,
           tetes_candidats={k: git('rev-parse', '--short=10', v).strip() for k, v in CAND.items()},
           nb_branches=len(branches), nb_commits_cand=len(commits_cand), nb_commits_hors=len(commits_hors),
           nb_messages_bus=len(vus), lignes=lignes)
cpt = collections.Counter()
for x in lignes:
    cpt[(x['train'], x['etat'])] += 1
    for a in x['alertes']:
        cpt[('alerte', a)] += 1
res['chiffres'] = {f'{a}|{b}': v for (a, b), v in sorted(cpt.items())}
json.dump(res, open(f'{OUT}/couv.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

def cell(s):
    return (s or '—').replace('|', '/').replace('\n', ' ')

with open(f'{OUT}/TABLEAU.md', 'w', encoding='utf-8') as f:
    f.write(f'# COUVERTURE 40-42 — couv.py, {res["genere"]} (date -u)\n\n')
    f.write(f'Candidats : 40 = {CAND["40"]}, 41 = {CAND["41"]}, 42 = {CAND["42"]} ; gel 39 = {GEL} ; base {BASE}. '
            f'{len(branches)} branches m3/m4/m5, {len(commits_cand)} commits base..42, {len(commits_hors)} commits hors candidat, {len(vus)} messages bus du 14.11.\n\n')
    f.write('## Chiffres\n\n')
    for kk, v in res['chiffres'].items():
        f.write(f'- {kk} : {v}\n')
    f.write('\n## Tableau\n\n| Train | l. | Ligne | Porteur | État | Dernière activité | Alerte |\n|---|---|---|---|---|---|---|\n')
    for x in lignes:
        etat = x['etat']
        if etat == 'DANS-CAND':
            etat += ' : ' + '; '.join(x['preuves_cand'][:2]) + (' (preuve faible : ID seul)' if x['preuve_faible'] else '')
        elif etat == 'DANS-GEL39':
            etat += ' : ' + '; '.join(x['preuves_gel'][:2])
        elif etat == 'LIVRÉ NON POSÉ':
            etat += ' : ' + '; '.join(x['livre_non_pose'][:3])
        if x['autres_trains']:
            etat += ' ; posé ailleurs : ' + ', '.join(x['autres_trains'][:2])
        if x['notes_plan']:
            etat += ' ; plan : ' + ', '.join(x['notes_plan'][:2])
        if etat.startswith('DANS') and x['livre_non_pose']:
            etat += ' ; reste hors candidat : ' + ', '.join(x['livre_non_pose'][:2])
        por = cell(x['porteur']) + (f' [{x["porteur_source"]}]' if x['porteur_source'] and x['porteur_source'] != 'registre' else '')
        f.write(f'| {x["train"]} | {x["l"]} | {cell(x["ref"])} {cell(x["texte"][:60])} | {por} | {cell(etat)} | {x["derniere_activite"] or "—"} | {", ".join(x["alertes"]) or "—"} |\n')
print(json.dumps(res['chiffres'], ensure_ascii=False, indent=0))
