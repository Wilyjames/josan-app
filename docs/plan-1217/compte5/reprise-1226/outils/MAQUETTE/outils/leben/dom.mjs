import { mitD3, probe } from '/tmp/claude-0/s/752535486673/scratchpad/lebenbau/bau/seite/abnahme/lib.mjs';
await probe('dom', null, async T => { const { p, js } = T; mitD3.ruhe = true; mitD3.dossier1225 = true; mitD3.zeitfilm1225 = true; await p.reload(); await p.waitForTimeout(3000);
 console.log(await js(()=>{const a=(e,t)=>[...e.children].map(c=>'  '.repeat(t)+c.tagName+'#'+c.id+'.'+(c.className.baseVal??c.className)+' '+c.children.length+' '+getComputedStyle(c).display+(t<3&&c.children.length<30?'\n'+a(c,t+1):'')).join('\n');return a(document.getElementById('szene'),0)}));
 console.log(await js(()=>JSON.stringify(LEBENFILM.sicht().l)));
});
