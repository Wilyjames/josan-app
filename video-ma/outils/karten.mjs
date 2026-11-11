// Services de carte simulés EN LOCAL (rien ne sort) : adresses fictives « Musterstadt ».
export async function kartenLokal(p) {
  const ctx = p.context(); const json = (r, o) => r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(o) });
  const pkt = (q) => (/depot/i.test(q) ? { lat: 49.905, lon: 8.36 } : { lat: 50.02, lon: 8.62 });
  await ctx.route(/nominatim\.openstreetmap\.org\/search/, (r) => { const q = decodeURIComponent(new URL(r.request().url()).searchParams.get("q") || ""); const k = pkt(q); json(r, [{ lat: String(k.lat), lon: String(k.lon), display_name: q }]); });
  await ctx.route(/photon\.komoot\.io\/api/, (r) => { const q = decodeURIComponent(new URL(r.request().url()).searchParams.get("q") || ""); const k = pkt(q);
    const m = q.match(/^(.*?)\s*(\d+)?,?\s*(\d{5})?\s*(.*)$/) || []; json(r, { features: [{ geometry: { coordinates: [k.lon, k.lat] }, properties: { countrycode: "DE", name: (m[1] || q).trim(), housenumber: m[2] || "", postcode: "12345", city: "Musterstadt" } }] }); });
  await ctx.route(/router\.project-osrm\.org/, (r) => json(r, { code: "Ok", routes: [{ distance: 41200, duration: 2400 }] }));
}
