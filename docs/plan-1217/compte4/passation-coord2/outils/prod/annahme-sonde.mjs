process.chdir('/tmp/claude-0/s/431028195639/scratchpad/final');
const { probe } = await import('/tmp/claude-0/s/431028195639/scratchpad/final/abnahme/lib.mjs');
await probe('sonde-05', process.argv[2], async (T) => {
  await T.tu('profil:gf'); await T.tu('fallId:abgesagt-offenbach'); await T.tu('modus:2'); await T.tu('sim:5'); await T.rechnet();
  await T.js(() => { const i = document.querySelector('[data-geld="bett"]'); i.value = '80'; i.dispatchEvent(new Event('change', { bubbles: true })); }); await T.p.waitForTimeout(500);
  const r = await T.js(() => { const t = document.getElementById('tafelR').innerText, b = (document.querySelector('#tafelR .anband') || { innerText: '(kein Band)' }).innerText; const i = t.indexOf('Annahme'); return { hat: /mit deiner Annahme/.test(t), stellen: [...t.matchAll(/Annahme/g)].map(m => t.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\n/g, ' | ')).slice(0, 12), band: b.slice(0, 400) }; });
  console.log(JSON.stringify(r, null, 1));
});
