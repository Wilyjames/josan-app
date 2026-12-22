return leise({ voraus: MOTM.stoerungen.voraus.map((x) => [x.titel || x.name || x.text, x.ort, x.frist]).slice(0, 18), alarm: kurz(MOTM.alarm, 0, 2, 3), st: kurz(MOTM.stoerungen, 0, 1, 2) });
