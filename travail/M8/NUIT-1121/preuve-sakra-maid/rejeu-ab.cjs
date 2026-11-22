// Rejeu (a)/(b) du renommage, au niveau des fonctions RÉELLES de la prod (umbenennenPlan, wocheUmbenennen, planNachServer),
// dans la page Vite, en mémoire. La « réponse du serveur » est SIMULÉE ({ nichts:false }) : la vraie exige la RPC mitarbeiter_umbenennen.
const { chromium } = require('playwright'); const fs = require('fs'); const OUT = process.argv[2] || '.';
(async () => { const b = await chromium.launch(); let fremd = 0;
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, locale: 'de-DE', timezoneId: 'Europe/Berlin' });
  await ctx.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.hostname === 'localhost') return r.continue(); fremd++; return r.abort(); });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 140)));
  await p.goto('http://localhost:5194/zz-sakra/index.html?fall=umben&sess=R&an=0', { waitUntil: 'load' }); await p.waitForTimeout(3000);
  const r = await p.evaluate(async () => {
    const { umbenennenPlan, wocheUmbenennen } = await import('/src/lib/bugs947/umbenennen.js');
    const { planNachServer, PLAN_BLEIBT_TEXT } = await import('/src/lib/bugs947/umbenennenPlanNachziehen.js');
    const { namensPatch } = await import('/src/modules/einsatzsteuerung/logic.js');
    const sd = { mitarbeiter: [{ id: 'ma-r', name: 'Testa Altname' }, { id: 'ma-k', name: 'Kollege Erfunden' }] };
    // La case posée par la Dispo : namensPatch (einsatzsteuerung/logic.js:203) — porte-t-elle le maId ?
    const patch = namensPatch(sd, 'gemeldet', 'Testa Altname');
    const zelle = (n) => ({ gemeldet: n, abgerechnet: '', funktion: '150 SA', ...namensPatch(sd, 'gemeldet', n) });
    const woche = (tag) => ({ tag, blocks: [{ pers: [{ perDay: [zelle('Testa Altname'), {}, {}, {}, {}, {}, {}] }] }] });
    const ALT = 'Testa Altname', NEU = 'Testa Neuname';
    // (a) session sans droit plan : réponse serveur simulée, darf = false
    const geladen = [woche('23.11-29.11.26')]; const toasts = []; const upd = [];
    const planA = umbenennenPlan({ mitarbeiter: sd.mitarbeiter, weeks: geladen, id: 'ma-r', alt: ALT, neu: NEU });
    const resA = planNachServer({ antwort: { nichts: false }, plan: planA, alt: ALT, neu: NEU, mid: 'ma-r', updateWeek: (t, f) => upd.push(t), wocheUmbenennen, toast: (t, k) => toasts.push([t, k]), an: true, darf: () => false });
    const a = { art: resA.art, wochen: resA.wochen, toast: toasts, updateWeekAufrufe: upd.length, zelleDanach: geladen[0].blocks[0].pers[0].perDay[0], toastIstPLAN_BLEIBT: toasts.length === 1 && toasts[0][0] === PLAN_BLEIBT_TEXT };
    // (b) droit plan, mais seule KW 47 est chargée ; KW 48 (au serveur) n'est pas dans `weeks`
    const kw47 = woche('16.11-22.11.26'), kw48Server = woche('23.11-29.11.26');
    const planB = umbenennenPlan({ mitarbeiter: sd.mitarbeiter, weeks: [kw47], id: 'ma-r', alt: ALT, neu: NEU });
    const resB = planNachServer({ antwort: { nichts: false }, plan: planB, alt: ALT, neu: NEU, mid: 'ma-r', updateWeek: (t, f) => { if (t === kw47.tag) f(kw47); }, wocheUmbenennen, an: true, darf: () => true });
    const bb = { art: resB.art, wochen: resB.wochen, kw47Zelle: kw47.blocks[0].pers[0].perDay[0], kw48ZelleBeimLesen: kw48Server.blocks[0].pers[0].perDay[0] };
    return { namensPatch: patch, a, b: bb };
  });
  const res = { fremd, pageerror: errs, ...r }; fs.writeFileSync(`${OUT}/rejeu-ab.json`, JSON.stringify(res, null, 1)); console.log(JSON.stringify(res, null, 1)); await b.close(); })();
