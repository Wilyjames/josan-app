#!/usr/bin/env python3
# Tri de la boîte A du bus (messages non acquittés d'avant le 12.11 13:00Z).
# Lecture seule : aucun accusé, aucune écriture dans le bus.
import os, re, sys, json, glob, collections

S = sys.argv[1]
BUS = f"{S}/bus"
PROD = "coord/train-ecrans-5 @ed7fbec01e"
ids = [l.strip() for l in open(f"{S}/a-ids.txt") if l.strip()]
prod = [l.strip() for l in open(f"{S}/prod-commits.txt") if l.strip()]
prodset = set(prod)
fp = set(l.strip() for l in open(f"{S}/prod-fp.txt") if l.strip())
livre = [c for c in prod if c not in fp]   # dans la prod, hors ligne principale = têtes livrées puis fusionnées
prodpref = {}
for c in livre:
    for n in (7, 8, 9, 10, 12):
        prodpref.setdefault(c[:n], c)
branches = {}
for l in open(f"{S}/branches.txt"):
    n, h = l.split()
    branches[n.removeprefix("origin/")] = h


def lire(path):
    t = open(path, encoding="utf-8", errors="replace").read()
    m = re.match(r"---\n(.*?)\n---\n(.*)", t, re.S)
    if not m:
        return None
    h = {}
    for l in m.group(1).split("\n"):
        if ":" in l:
            k, v = l.split(":", 1)
            h[k.strip()] = v.strip()
    h["corps"] = m.group(2)
    h["chemin"] = path
    return h


# Tous les messages du bus (toutes les boîtes) pour retrouver les réponses.
tous = {}
for p in glob.glob(f"{BUS}/inbox/*/*.md"):
    h = lire(p)
    if h and h.get("id"):
        tous[h["id"]] = h
# Les accusés posés par une fenêtre A.* (acks/A.*/<id>.md) — sauf A lui-même (non acquittés par définition).
acks_a = collections.defaultdict(list)
for p in glob.glob(f"{BUS}/acks/A*/*.md"):
    who = p.split("/")[-2]
    if who == "A":
        continue
    acks_a[os.path.basename(p)[:-3]].append(who)

suffixe_index = collections.defaultdict(list)  # "…xxxx" ou "-xxxx" cité → ids qui citent
for i, h in tous.items():
    txt = h.get("sujet", "") + "\n" + h["corps"] + "\n" + h.get("refs", "") + "\n" + h.get("reponse-a", "")
    for s in set(re.findall(r"(?:…|\.\.\.)([a-z0-9]{4})\b", txt)):
        suffixe_index[s].append(i)
    ra = h.get("reponse-a", "")
    if ra and ra != "-":
        suffixe_index["ID:" + ra].append(i)

SHA = re.compile(r"(?<![0-9a-zA-Z])@?([0-9a-f]{7,40})(?![0-9a-zA-Z])")
BR = re.compile(r"\b((?:a|m1|m2|m3|m4|coord|k\d|d\d)/[A-Za-z0-9._-]+[A-Za-z0-9])")


def shas(h):
    txt = h.get("sujet", "") + " " + h.get("refs", "") + " " + h["corps"]
    out = []
    for s in SHA.findall(txt):
        if re.fullmatch(r"\d+", s):
            continue  # un nombre (migration, date), pas un sha
        if len(s) >= 7:
            out.append(s)
    return list(dict.fromkeys(out))


def dans_prod(s):
    return s in prodpref or (len(s) == 40 and s in prodset and s not in fp)


def porteur(h):
    t = (h.get("sujet", "") + " " + h["corps"]).lower()
    if h.get("de", "").startswith("A."):
        return h["de"] + " (sa propre suite)"
    if re.search(r"\bmigration\b.{0,60}(à relire|à poser|numéro|non pos)|\.sql\b|a\.mig", t):
        return "A.mig"
    if re.search(r"src/lib|a\.chef-lib|\bfaute\b.*lib", t):
        return "A.chef-lib"
    if re.search(r"app\.jsx|styles\.js|roles\.js|a\.chef-uniques", t):
        return "A.chef-uniques"
    if re.search(r"interrupteur|schalter|read_from|allumer", t):
        return "A (allumage, M2 sous accord permanent)"
    if re.search(r"wagon|train|rendu", t):
        return "A.chef-train"
    return "A"


reponses_a = lambda lst: [x for x in lst if tous.get(x, {}).get("de", "").startswith("A")]

lignes = []
for i in ids:
    h = tous.get(i)
    if not h:
        lignes.append((i, "?", "?", "?", "encore ouvert", "message introuvable dans inbox/A", "A"))
        continue
    typ = h.get("type", "")
    suf = i.rsplit("-", 1)[-1]
    citants = [x for x in set(suffixe_index.get(suf, []) + suffixe_index.get("ID:" + i, [])) if x != i and x > i]
    rep_a = sorted(reponses_a(citants))
    ack_a = acks_a.get(i, [])
    ss = shas(h)
    in_p = [s for s in ss if dans_prod(s)]
    brs = [b for b in dict.fromkeys(BR.findall(h.get("sujet", "") + " " + h["corps"])) if b in branches]
    br_p = [b for b in brs if branches[b] in prodset and branches[b] not in fp]
    # même expéditeur, même lot, RENDU plus récent
    remplace = sorted(x for x, y in tous.items() if x > i and y.get("de") == h.get("de") and y.get("lot") == h.get("lot")
                      and y.get("type") == "RENDU" and typ == "RENDU" and y.get("a", "").startswith("A"))
    verdict, preuve = None, None
    if typ in ("ACK", "VERDICT"):
        verdict, preuve = "déjà réglé", f"{typ} : rien à faire"
    elif (in_p or br_p) and typ in ("RENDU", "INFO") and not re.match(r"\s*(faute|bloqu|urgent|demande|patch)", h.get("sujet", "").lower()):
        p = []
        if in_p:
            p.append("dans la prod : " + ", ".join("@" + s[:10] for s in in_p[:3]))
        if br_p:
            p.append("branche dans la prod : " + ", ".join(br_p[:2]))
        reste = [s for s in ss if not dans_prod(s)]
        verdict = "déjà réglé"
        preuve = " ; ".join(p) + (f" (autres sha cités hors prod : {len(reste)})" if reste and typ == "RENDU" else "")
    elif rep_a or ack_a:
        verdict = "déjà réglé"
        pr = []
        if rep_a:
            pr.append("réponse " + ", ".join(f"{tous[x]['de']} {tous[x].get('type','')} …{x[-4:]}" for x in rep_a[-2:]))
        if ack_a:
            pr.append("accusé par " + ", ".join(ack_a[:2]))
        preuve = " ; ".join(pr)
    elif remplace:
        verdict, preuve = "déjà réglé", f"remplacé par un RENDU plus récent du même expéditeur (…{remplace[-1][-4:]}, même lot)"
    elif typ == "INFO" and not re.search(r"faute|patch|attend|demande|à trancher|go\b|\?|bloqu|urgent", (h.get("sujet", "")).lower()):
        verdict, preuve = "déjà réglé", "INFO : aucune action demandée"
    else:
        verdict = "encore ouvert"
        why = []
        if ss:
            why.append(f"{len(ss)} sha cités, aucun dans la prod")
        if not citants:
            why.append("aucune réponse sur le bus")
        else:
            why.append(f"cité {len(citants)} fois, mais aucune réponse d'A")
        preuve = " ; ".join(why)
    por = porteur(h) if verdict == "encore ouvert" else ""
    sujet = h.get("sujet", "").replace("|", "/")
    lignes.append((i, h.get("de", ""), typ, sujet, verdict, preuve, por))

json.dump(lignes, open(f"{S}/tri.json", "w"), ensure_ascii=False)
c = collections.Counter((l[4], l[2]) for l in lignes)
print(c.most_common())
print(collections.Counter(l[6] for l in lignes if l[4] == "encore ouvert").most_common())
