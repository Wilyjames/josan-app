const f = F();
return await f.evaluate(() => FALL.map((x) => [x.id.replace(/-[0-9a-f]{6,}.*/, ''), x.z, x.f && x.f.opt ? x.f.opt.length : null, x.f && x.f.sorte]));
