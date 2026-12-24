const l = await p.evaluate(() => { const d = [...document.querySelectorAll('dialog[open],[role=dialog]')].find((x) => /Das macht die App nach deinem Ja/.test(x.innerText)); const pas = [...d.querySelectorAll('li, .psd-karte, [data-schritt]')].map((x) => x.innerText.replace(/\s+/g, ' ').trim()).filter((t) => /Betroffen:/.test(t)); return { pas, tun: [...d.querySelectorAll('button')].map((b) => b.innerText.trim()) }; });
const namen = (t) => (/Betroffen: (.*?)(?: Rückgängig| Nicht rückgängig| Weglassen|$)/.exec(t) || [])[1]?.split(', ').map((x) => x.trim()) || [];
const ein = l.pas.filter((t) => /^Person einplanen/.test(t)), senden = l.pas.find((t) => /^Plan senden/.test(t));
const gew = [...new Set(ein.map((t) => (/bereit (.*?) arbeitet statt/.exec(t) || [])[1]))], raus = [...new Set(ein.map((t) => (/arbeitet statt (.*?) am /.exec(t) || [])[1]))], an = senden ? namen(senden) : [];
const alle = [...new Set([...gew, ...raus, ...an])].filter(Boolean);
const q = await sql("select p.name n, (u.email like '%.invalid') t from public.profiles p join auth.users u on u.id = p.id").catch((e) => String(e.message).slice(0, 200));
const konto = Array.isArray(q) ? alle.map((n) => { const z = q.filter((x) => x.n === n); return { konten: z.length, alleTest: z.every((x) => x.t) }; }) : q;
return { karten: l.pas.length, knoepfe: l.tun, gewaehlt: gew.length, herausgenommen: raus.length, sendenAn: an.length, gewaehlteStehtInSenden: gew.every((g) => an.includes(g)), herausgenommeneStehenInSenden: raus.filter((g) => an.includes(g)).length, konto };
