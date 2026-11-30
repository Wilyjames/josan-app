// MOBIL-B (30.11.2026) — l'appareil du banc : un téléphone (pointeur grossier, partage de fichiers) ou un poste de
// bureau, sans DOM (ce dépôt n'a ni jsdom ni testing-library). Les globaux sont posés par vi.stubGlobal et rendus
// par vi.unstubAllGlobals ; URL.createObjectURL est remplacé puis rendu.
import { vi } from "vitest";

export function geraet({ mobil = false, teilen = false, share = null, open = null } = {}) {
  const spur = { klicks: [], blobs: [], geteilt: [], geoeffnet: [], gesehen: [] };
  const alt = { c: URL.createObjectURL, r: URL.revokeObjectURL };
  URL.createObjectURL = (b) => { spur.blobs.push(b); return "blob:banc/" + spur.blobs.length; };
  URL.revokeObjectURL = () => {};
  const a = () => { const el = { tag: "a", click() { spur.klicks.push({ href: el.href, download: el.download }); }, remove() {} }; return el; };
  vi.stubGlobal("document", { createElement: a, body: { appendChild() {} }, documentElement: { appendChild() {} } });
  vi.stubGlobal("window", {
    matchMedia: (q) => ({ matches: mobil && /pointer:\s*coarse/.test(q) }),
    open: (url, ziel) => { spur.geoeffnet.push({ url, ziel }); return open ? open(url) : null; },
    location: { assign: (u) => spur.geoeffnet.push({ url: u, ziel: "assign" }) },
    innerWidth: 390, innerHeight: 844,
  });
  vi.stubGlobal("navigator", {
    userAgent: mobil ? "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 Version/17.5 Mobile/15E148 Safari/604.1" : "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0 Safari/537.36",
    maxTouchPoints: mobil ? 5 : 0,
    standalone: mobil ? true : undefined,
    canShare: (d) => !!teilen && !!(d && d.files && d.files.length),
    share: async (d) => { spur.geteilt.push(d); if (share) return share(d); },
  });
  spur.zurueck = () => { URL.createObjectURL = alt.c; URL.revokeObjectURL = alt.r; vi.unstubAllGlobals(); };
  return spur;
}

export const fehler = (name) => Object.assign(new Error(name), { name });

export async function sha256(blob) {
  const { createHash } = await import("node:crypto");
  return createHash("sha256").update(Buffer.from(await blob.arrayBuffer())).digest("hex");
}
