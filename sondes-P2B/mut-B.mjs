import fs from "node:fs"; import {execSync} from "node:child_process";
const W=process.argv[2]; const P="src/modules/notifications/components/PushEinladung.jsx", R="src/modules/notifications/einladungRhythmus.js", U="docs/AUTOPILOT/VT2609/LAUF-4/RAPPELS-PUSH/PushEinladung.union.jsx.txt";
const T="src/__tests__/rappels-push/einladung-rhythmus.test.jsx src/__tests__/rappels-push/push-aufs-handy.test.jsx src/__tests__/hotfix-0311/push-einladung.test.jsx src/__tests__/rappels-push/push-einladung-fusion.test.js src/__tests__/rappels-push/push-einladung-team-m1.test.js";
const M=[
 ["U1 union sichtbar sans !ruheTage",P,'const sichtbar = !(ruheTage > 0) && (ios || art === "einladung");','const sichtbar = ios || art === "einladung";'],
 ["B1 n5 bloqué compte un pas",P,'const sichtbar = !(ruheTage > 0) && (ios || art === "einladung");','const sichtbar = !(ruheTage > 0) && (ios || !!art);'],
 ["B2 deux pas le même jour",R,'if (t > 0 && tagVon(t) === tagVon(jetzt)) return;',''],
 ["B3 E3 bereit=true",P,'const bereit = mobil || abdeckung !== undefined;','const bereit = true;'],
 ["B4 E7 sans verweigertMerken",P,'useEffect(() => { if (art === "verweigert") verweigertMerken(); }, [art]);',''],
 ["B5 n8 android/ios inversés",P,'if (installiert && android) return','if (installiert && ios && android) return'],
 ["B6 P6 ancienne marque = 0",R,'|| (t > 0 ? 1 : 0)','|| 0'],
 ["B7 E9 iPhone ignore frei",P,'if (!bereit || !frei) return { ios: false, art: null };\n  const qr = qrHatVorrang(mobil, abdeckung);\n  if (!qr && installHinweisZeigen','if (!bereit) return { ios: false, art: null };\n  const qr = qrHatVorrang(mobil, abdeckung);\n  if (!qr && installHinweisZeigen'],
 ["B8 pause 6→7",R,'if (n >= 6) return 30;','if (n >= 7) return 30;'],
];
for (const [nom,f,a,b] of M){ const orig=fs.readFileSync(`${W}/${f}`,"utf8"); if(!orig.includes(a)){console.log(nom,"NON APPLIQUÉ");continue;}
 fs.writeFileSync(`${W}/${f}`,orig.replace(a,b));
 let r; try{execSync(`npx vitest run ${T}`,{cwd:W,stdio:"pipe",env:{...process.env,TZ:"Europe/Berlin"}}); r="SURVIT";}catch(e){const o=String(e.stdout); r="TUÉ ("+(o.match(/Tests\s+(\d+ failed)/)||[])[1]+")";}
 fs.writeFileSync(`${W}/${f}`,orig); console.log(nom,"→",r);}
