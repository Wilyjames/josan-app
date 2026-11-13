import sys, subprocess, re, difflib
def kom(l):
    m = re.search(r'(^|[\s;,{}()])//\s(.*)$', l)
    if not m: return l
    head = l[:m.start(2)-3] if False else l[:m.start()+len(m.group(1))]
    body = m.group(2).replace("*/", "* /")
    return head + "/* " + body + " */"
for f in sys.argv[1:]:
    alt = subprocess.run(["git","show","ee18deeb2c:"+f],capture_output=True,text=True).stdout.split("\n")
    neu = open(f).read().split("\n")
    sm = difflib.SequenceMatcher(None, alt, neu, autojunk=False)
    out = []
    pending = []  # inserted lines to prepend to next line
    for tag,i1,i2,j1,j2 in sm.get_opcodes():
        seg = neu[j1:j2]
        if tag == "equal":
            if pending and seg:
                seg = [" ".join(kom(x).strip() for x in pending) + " " + seg[0]] + seg[1:]; pending = []
            out += seg
        elif tag == "insert":
            pending += seg
        elif tag == "delete":
            pass  # lines removed: keep count by leaving blank lines
            out += [""]*(i2-i1)
        else:  # replace
            if pending: seg = [" ".join(kom(x).strip() for x in pending) + " " + seg[0]] + seg[1:]; pending = []
            k = i2-i1
            if len(seg) > k:
                ex = len(seg)-k
                head = " ".join(kom(x).strip() if n < ex else x.strip() for n,x in enumerate(seg[:ex+1]))
                lead = re.match(r'\s*', seg[0]).group(0)
                seg = [lead+head] + seg[ex+1:]
            elif len(seg) < k:
                seg = seg + [""]*(k-len(seg))
            out += seg
    if pending:
        out[-1:] = [" ".join(kom(x).strip() for x in pending) + " " + (out[-1] if out else "")]
    open(f,"w").write("\n".join(out))
    print(f, len(alt), "->", len(out))
