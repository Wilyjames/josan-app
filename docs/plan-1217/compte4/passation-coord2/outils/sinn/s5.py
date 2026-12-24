import re
f='/tmp/claude-0/s/431028195639/scratchpad/sinn/bau-eins/abnahme/test-10-einst.mjs'
t=open(f,encoding='utf8').read()
a="  await T.zeig('#tafelR'); await T.bild('stufen');\n  await T.tu(`eWahl:${G.gi}:${G.go.indexOf(3)}`, 500);\n"
assert t.count(a)==1
neu="""  await T.zeig('#tafelR'); await T.bild('stufen');
  /* Die Stufen stellt in der App nur die Geschäftsführung ein. Ist die Lesung die eines anderen Kontos (Administrator), sagt jede Zeile das, statt Knöpfe zu zeigen, die nichts tun. */
  const stellt = await T.js(() => !!EINST.rid('selbst.global')[15]);
  if (!stellt) {
    await T.tu('eAuf:r' + G.gi, 400);
    const Ns = await T.js(() => { const z = document.querySelector('.ez.auf'); return { t: z ? z.innerText : '', k: z ? z.querySelectorAll('[data-do^="eWahl:"],[data-do^="eDreh:"]').length : -1, abl: EINST.Z.r.filter(r => r[1] === 'ablauf' && r[15]).length }; });
    T.pruefe('Dieses Konto stellt keine Stufen ein: Die Zeile sagt, wer es darf, und zeigt keinen Knopf ohne Wirkung', Ns.t.includes('Hier nicht einstellbar: Das stellt nur die Geschäftsführung ein') && Ns.k === 0 && Ns.abl === 0, Ns.k + ' Knöpfe, ' + Ns.abl + ' Abläufe einstellbar');
    await T.tu(`eWahl:${G.gi}:${G.go.indexOf(1)}`, 400);
    T.pruefe('Auch ein Aufruf ohne Recht ändert nichts', await T.js((b) => JSON.stringify(EINST.bild().z) === b && !Object.keys(EINST.P.w).length, b0));
    await T.tu('eAuf:r' + G.gi, 200);
  }
  if (stellt) {
  await T.tu(`eWahl:${G.gi}:${G.go.indexOf(3)}`, 500);
"""
t=t.replace(a,neu)
b="  const W = await T.js(() => { const P = EINST.Z.pult; act('eFam:2');"
assert t.count(b)==1
t=t.replace(b,"  }\n"+b)
c="  // ein Ablauf mit Obergrenze: mehr als die Obergrenze lässt sich nicht einstellen\n"
assert t.count(c)==1
t=t.replace(c,c+"  if (stellt) {\n")
d="  // Projekte\n"
assert t.count(d)==1
t=t.replace(d,"  }\n"+d)
open(f,'w',encoding='utf8').write(t)
