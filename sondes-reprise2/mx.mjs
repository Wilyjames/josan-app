const root = process.argv[2];
const { matrixAusDemCode } = await import(root + "/src/__tests__/bugs947/l15/_matrix-aus-dem-code.js");
const a = matrixAusDemCode(root);
console.log(JSON.stringify(a.paare.filter(([k]) => k.includes("dispomsgs"))));
for (const k of Object.keys(a)) if (k !== "paare") { const v = a[k]; const s = v instanceof Map ? [...v].filter(([x]) => String(x).includes("dispomsgs")).map(([x, y]) => [x, y instanceof Set ? [...y] : y]) : null; if (s && s.length) console.log(k, JSON.stringify(s)); }
