import fs from "fs"; const S = "/tmp/claude-0/s/431028195639/scratchpad"; const b = JSON.parse(fs.readFileSync(S + "/final/echt/app/bau.json")); const st = JSON.parse(fs.readFileSync(S + "/final/echt/app/stamm.json"));
const N = [...new Set(st.mitarbeiter.flatMap((m) => String(m.name).split(/[ ,]+/)).filter((x) => x.length > 3))]; const leise = (s) => { for (const n of N) s = s.split(n).join("•"); return s; };
const z = (o) => { const s = JSON.stringify(o); return leise(s).slice(0, 2600); };
const el = b["profil/einsatzleiter"].m; console.log("EL keys", Object.keys(el)); const rot = el.objekte.find((o) => o.art === "schicht" && o.zustand === "blockiert"); console.log(z(rot));
const sg = b.zwilling.m.objekte; const s1 = sg.find((o) => o.punkte && o.punkte.length); console.log(z(s1));
