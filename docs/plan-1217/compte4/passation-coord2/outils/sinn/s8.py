f='/tmp/claude-0/s/431028195639/scratchpad/sinn/bau-eins/abnahme/test-23-stadt.mjs'
t=open(f,encoding='utf8').read()
a="    const rest = await T.js(() => { const f = F(); if (!f.j) return { vor: false };"
assert t.count(a)==1
t=t.replace(a,"""    const ueb = await T.js(async () => { const o = { n: 0, w: 0, l: [] }, f0 = S.fall; for (const f of faelle()) { fallSetzen(f.id, null, false); malen({ alles: true }); await T23.warte(20); const l = [...document.querySelectorAll('#schilder .wl,#schilder button.s')].map(e => [e.classList.contains('wl') ? e.innerText.trim() : '', e.getBoundingClientRect()]).filter(q => q[1].width); o.n++; for (let i = 0; i < l.length; i++) { if (!l[i][0]) continue; o.w++; for (let j = 0; j < l.length; j++) { if (i === j || (l[j][0] && j < i)) continue; const a = l[i][1], b = l[j][1]; if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) o.l.push(`Fall ${o.n}: „${l[i][0]}“ auf ${l[j][0] ? '„' + l[j][0] + '“' : 'einem Schild'}`); } } } fallSetzen(f0, null, false); malen({ alles: true }); return o; });
    T.pruefe('C6 In keinem Fall liegt ein Wort am Weg auf einem anderen Wort oder auf einem Schild', ueb.w > ueb.n && !ueb.l.length, `${ueb.n} Fälle, ${ueb.w} Wörter${ueb.l.length ? ' ; ' + ueb.l.length + ': ' + ueb.l.slice(0, 4).join(' | ') : ''}`);
"""+a)
open(f,'w',encoding='utf8').write(t)
