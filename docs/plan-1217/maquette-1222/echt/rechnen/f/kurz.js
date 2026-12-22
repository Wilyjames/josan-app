globalThis.kurz = (o, t = 0, tief = 4, breit = 2) => o == null ? o : o instanceof Map ? { __Map: o.size, bsp: kurz([...o.entries()].slice(0, 1), t + 1, tief, breit) } : o instanceof Set ? { __Set: o.size, bsp: [...o].slice(0, 2) } : Array.isArray(o) ? [...o.slice(0, breit).map((x) => kurz(x, t + 1, tief, breit)), ...(o.length > breit ? ["…" + o.length] : [])] : typeof o === "object" ? (t > tief ? "{…}" : Object.fromEntries(Object.entries(o).slice(0, 24).map(([k, v]) => [k, kurz(v, t + 1, tief, breit)]))) : typeof o === "function" ? "fn" : typeof o === "string" ? o.slice(0, 160) : o;
// Personennamen in Ausgaben ausblenden (nur Struktur zeigen)
const namen = [...new Set((ST.mitarbeiter || []).flatMap((m) => String(m.name || m.n || "").split(/[ ,]+/)).filter((x) => x.length > 3))]; globalThis.NAMEN = namen;
globalThis.leise = (o) => { let s = JSON.stringify(o); for (const n of NAMEN) s = s.split(n).join("•"); return JSON.parse(s); };
return { n: namen.length };
