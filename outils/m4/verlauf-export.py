#!/usr/bin/env python3
# Export NETTOYÉ de l'historique d'une session Claude Code (fichier .jsonl) vers un Markdown.
# Usage : python3 -I verlauf-export.py <session.jsonl> <sortie.md> <NOM-FENÊTRE> [mot-à-masquer …]
# Les mots à masquer (noms de personnes trouvés à la relecture) se donnent sur la ligne de commande, jamais dans un fichier du dépôt.
# Garde : les messages humains (propriétaire / coordinateur), les textes de l'assistant,
#         les résumés de compaction, et UNE ligne par appel d'outil (nom de l'outil + description).
# Retire : les sorties brutes des outils (elles peuvent montrer des données de prod), les
#          rappels système, les messages synthétiques, les adresses e-mail, les jetons, les clés.
# Ensuite, RELIRE la sortie : un nom de personne n'est pas détectable par machine.
import json, re, sys

src, out, nom = sys.argv[1], sys.argv[2], sys.argv[3]
# Bornes « pas [A-Za-z0-9] » et non \b : « _ » est un caractère de mot, un nom dans un slug (a_nom_b) échappait à \b (signalé par DIAG 17:39Z).
MASQUES = [re.compile(r"(?<![A-Za-z0-9])" + re.escape(w) + r"(?![A-Za-z0-9])", re.I) for w in sys.argv[4:]]

MAIL = re.compile(r"[A-Za-z0-9._%+-]+@(?!bus\b)[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
JETONS = [
    re.compile(r"sbp_[A-Za-z0-9]{20,}"),
    re.compile(r"eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}"),
    re.compile(r"(?i)(bearer\s+)[A-Za-z0-9._-]{20,}"),
    re.compile(r"(?i)((?:api[_-]?key|token|secret|password|passwort)\s*[=:]\s*)[^\s\"']{8,}"),
    re.compile(r"\bgh[pousr]_[A-Za-z0-9]{20,}"),
    re.compile(r"\bsk-[A-Za-z0-9_-]{20,}"),
]
SYS = re.compile(r"<system-reminder>.*?</system-reminder>", re.S)


def nettoie(t):
    t = SYS.sub("", t)
    t = MAIL.sub("<mail retiré>", t)
    for m in MASQUES:
        t = m.sub("<nom retiré>", t)
    for j in JETONS:
        t = j.sub(lambda m: (m.group(1) if m.groups() else "") + "<jeton retiré>", t)
    return t.strip()


def textes(content):
    if isinstance(content, str):
        return [("texte", content)]
    res = []
    for b in content or []:
        if not isinstance(b, dict):
            continue
        ty = b.get("type")
        if ty == "text":
            res.append(("texte", b.get("text", "")))
        elif ty == "tool_use":
            inp = b.get("input") or {}
            d = inp.get("description") or inp.get("subject") or inp.get("sujet") or ""
            cible = inp.get("session_id") or inp.get("trigger_id") or inp.get("file_path") or ""
            res.append(("outil", f"{b.get('name')} — {d} {cible}".strip()))
        elif ty == "tool_result":
            res.append(("resultat", ""))
    return res


lignes = [f"# Historique nettoyé — {nom}", "",
          "Export automatique (outils/m4/verlauf-export.py). Les sorties brutes des outils sont retirées, ainsi que les "
          "rappels système, les e-mails et les jetons. Les messages de l'humain et de l'assistant sont gardés tels quels. "
          "Les envois aux autres fenêtres (send_message) sont gardés EN ENTIER, parce que ce sont des ordres.", ""]
n = 0
for l in open(src, encoding="utf-8"):
    try:
        o = json.loads(l)
    except Exception:
        continue
    ty = o.get("type")
    if ty not in ("user", "assistant", "system"):
        continue
    if o.get("isSidechain"):
        continue
    msg = o.get("message") or {}
    ts = (o.get("timestamp") or "")[:19].replace("T", " ")
    if ty == "system":
        c = o.get("content") or ""
        if isinstance(c, str) and ("summary" in c.lower() or "résumé" in c.lower()) and len(c) > 200:
            lignes += [f"## {ts} · RÉSUMÉ DE COMPACTION", nettoie(c), ""]
        continue
    if ty == "user":
        if o.get("isMeta") or o.get("isCompactSummary"):
            c = msg.get("content")
            if o.get("isCompactSummary"):
                t = c if isinstance(c, str) else " ".join(x.get("text", "") for x in c if isinstance(x, dict))
                lignes += [f"## {ts} · RÉSUMÉ DE COMPACTION", nettoie(t), ""]
            continue
        parts = [t for k, t in textes(msg.get("content")) if k == "texte"]
        txt = nettoie("\n".join(parts))
        if not txt or "[SYSTEM NOTIFICATION" in txt[:200]:
            continue
        lignes += [f"## {ts} · HUMAIN", txt, ""]
        n += 1
    else:
        content = msg.get("content")
        blocs = []
        for b in content or []:
            if isinstance(b, dict) and b.get("type") == "tool_use" and b.get("name", "").endswith("send_message"):
                inp = b.get("input") or {}
                blocs.append(f"**→ ENVOI à {inp.get('session_id', '?')}** :\n{nettoie(inp.get('message', ''))}")
        for k, t in textes(content):
            if k == "texte" and t.strip():
                blocs.append(nettoie(t))
            elif k == "outil" and "send_message" not in t:
                blocs.append(f"_[outil] {nettoie(t)}_")
        if blocs:
            lignes += [f"## {ts} · ASSISTANT", "\n\n".join(blocs), ""]
            n += 1

open(out, "w", encoding="utf-8").write("\n".join(lignes))
print(f"{out} : {n} messages, {sum(len(x) for x in lignes)} caractères")
