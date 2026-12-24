p="scripts/planspiel-abnahme-1222/woche.mjs";t=open(p).read()
for a,b in [('name: "Musterstadt Gbf", adr: "Güterbahnhof Musterstadt", kunde: "Kunde Eins", anr: "A-9001", pnr: "P-9001"','name: "Mühlberg", adr: "Übungsweg 1", kunde: "Infrago", anr: "", pnr: "G011513010"'),
('name: "Beispielhausen Bf", adr: "Bahnhof Beispielhausen", kunde: "Kunde Eins", anr: "A-9002", pnr: "P-9001"','name: "Kaiserlei", adr: "Übungsweg 2", kunde: "Infrago", anr: "", pnr: "G011513011"'),
('name: "Probeheim Strecke", adr: "Strecke 0000 Probeheim", kunde: "Kunde Zwei", anr: "A-9003", pnr: "P-9002"','name: "Ledermuseum", adr: "Übungsweg 3", kunde: "Infrago", anr: "", pnr: ""'),
('name: "Testdorf BÜ", adr: "Bahnübergang Testdorf", kunde: "Kunde Zwei", anr: "A-9004", pnr: "P-9002"','name: "Marktplatz", adr: "Übungsweg 4", kunde: "Infrago", anr: "", pnr: ""')]:
  assert t.count(a)==1; t=t.replace(a,b)
open(p,"w").write(t)
t=open(p).read()
for a,b in [('u: "07:00-15:00", tage: [0, 1, 2, 3, 4], team: [["150 SA", 0, 1], ["100 SI", 5], ["100 SI", 6]]','u: "00:00-10:00", tage: [0, 1], team: [["150 SA", 0, 1], ["100 SI", 5]]'),
('u: "07:00-15:00", tage: [0, 1, 2, 3, 4], team: [["150 SA", 1, 1], ["100 SI", 7], ["200 ARB", 8]]','u: "00:00-08:00", tage: [0, 1], team: [["150 SA", 1, 1], ["100 SI", 7], ["100 SI", 15]]'),
('u: "22:00-06:00", tage: [0, 1, 2, 3], team: [["300 SAS", 2, 1], ["100 SI", 9], ["100 SI", 10]]','u: "00:00-08:00", tage: [0, 1], team: [["150 SA", 2, 1], ["100 SI", 9]]')]:
  assert t.count(a)==1,a; t=t.replace(a,b)
open(p,"w").write(t)
