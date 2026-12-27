/* 404: the house is unplugged. The zero is a wall socket; dragging the plug into it brings the lights back. */
const Lost = (() => {
  const box = $('lost'), plug = $('plugg'), sock = $('sock'), cord = $('cord'), svg = $('cable'); let pos = [0, 0], home = [0, 0], goal = null, on = false, raf = 0, held = null, open = false;
  const mid = e => { const r = e.getBoundingClientRect(), b = box.getBoundingClientRect(); return [r.left + r.width / 2 - b.left, r.top + r.height / 2 - b.top, r.width]; };
  const draw = () => {
    plug.style.left = pos[0] + 'px'; plug.style.top = pos[1] + 'px';
    /* the cable ends at the home hub on the kitchen table */
    const h = plug.offsetWidth, S = $('stage').getBoundingClientRect(), b = box.getBoundingClientRect(), q = House.scr && House.size()[0] ? House.scr(.75, .86, -2) : [S.width * .5, S.height * .3], e = [S.left - b.left + q[0], S.top - b.top + q[1]], a = on ? [pos[0], pos[1] + h * .3] : [pos[0], pos[1] + h * .62], d = Math.max(70, Math.abs(e[1] - a[1]) * .6);
    const p = `M${a}C${a[0]} ${a[1] + d} ${e[0]} ${e[1] - d * .3} ${e}`; svg.querySelectorAll('path').forEach(x => x.setAttribute('d', p));
  };
  const place = () => { if (!open) return; const s = mid(sock), w = box.clientWidth; home = [Math.min(w - 70, s[0] + Math.max(s[2] * .6, 104)), s[1] + s[2] * .74]; if (!held && !goal) { pos = on ? [s[0], s[1]] : [...home]; } draw(); };
  const slide = () => { cancelAnimationFrame(raf); const f = () => { if (!goal) return; const k = RM ? 1 : .2; pos = pos.map((v, i) => v + (goal[i] - v) * k); if (Math.hypot(pos[0] - goal[0], pos[1] - goal[1]) < .6) { pos = goal; goal = null; } draw(); if (goal) raf = requestAnimationFrame(f); }; f(); };
  const words = () => { $('lh').textContent = say(on ? 'Elektrik geldi' : 'Bu sayfanın fişi çekilmiş'); $('lp4').textContent = say(on ? 'Aradığın sayfa burada yok ama evin geri kalanı açık.' : 'Aradığın sayfa taşınmış ya da hiç olmamış olabilir. Fişi sıfırın içindeki prize tak, ev aydınlansın.'); $('lb').textContent = say(on ? 'Menüyü aç' : 'Fişi tak'); };
  const connect = () => { if (on) return; const s = mid(sock); goal = [s[0], s[1]]; on = true; box.classList.add('on'); slide(); setTimeout(() => { sound('plug'); set('power', 1); words(); translate(box); }, RM ? 0 : 260); };
  plug.addEventListener('pointerdown', e => { if (on) return; e.preventDefault(); audio(); plug.setPointerCapture(e.pointerId); goal = null; held = [e.clientX - pos[0], e.clientY - pos[1]]; });
  plug.addEventListener('pointermove', e => { if (!held) return; pos = [e.clientX - held[0], e.clientY - held[1]]; const s = mid(sock); draw(); if (Math.hypot(pos[0] - s[0], pos[1] - s[1]) < s[2] * .34) { held = null; connect(); } });
  ['pointerup', 'pointercancel'].forEach(k => plug.addEventListener(k, () => { if (!held) return; held = null; goal = [...home]; slide(); }));
  plug.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); connect(); } });
  $('lb').onclick = () => on ? menu(true) : connect();
  new ResizeObserver(place).observe(box); onLang.push(words);
  return { redraw() { if (open && !held && !goal) place(); }, open() { open = true; on = false; goal = held = null; box.classList.remove('on'); set('power', 0); words(); place(); requestAnimationFrame(place); }, close() { if (!open) return; open = false; set('power', 1); } };
})();
