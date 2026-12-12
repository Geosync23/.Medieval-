/* game_ending.js: the last page. When the reckoning of day 31 is spoken (flag `ending`), the month closes on a full
 * screen: what the reign came to, then a choice to carry on in peace or to begin again. Loaded last. */
(function () {
  if (typeof Castle === 'undefined' || typeof GameUI === 'undefined' || typeof Game === 'undefined') return;
  let quiet = 0, shown = false;
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  function show() {
    shown = true; Castle.paused = true; const S = Game.S; try { if (window.Snd) Snd.music('title'); } catch (e) { }
    const won = [1, 2, 3, 4].filter(n => S.flags['battle' + n + '_won']).length, mood = ['adored', 'well loved', 'respected', 'grumbled at', 'endured'][Game.tier] || 'respected';
    const el = document.createElement('div'); el.id = 'theend';
    el.style.cssText = 'position:fixed;inset:0;z-index:60;background:#120e16;color:#efe4c8;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:26px 22px;text-align:center;font-family:monospace;opacity:0;transition:opacity 1.6s';
    el.innerHTML = '<div style="letter-spacing:3px;font-size:11px;color:#b9a36a">HARROWMARK · THE THIRTY-ONE DAYS</div>' +
      '<h1 style="font-size:26px;letter-spacing:2px;margin:14px 0 6px;color:#f4dc6a">THE SOLDIER KING</h1>' +
      '<div style="font-size:12px;color:#b9a36a;margin-bottom:18px">' + esc(Game.title ? Game.title() : 'King') + ' · ' + mood + ' by his people</div>' +
      '<p style="max-width:330px;line-height:1.55;font-size:13px;margin:0 0 10px">The month is told. ' + (won === 4 ? 'Four fields, and the wall still stands.' : 'The wall still stands.') + ' The gate of Harrow Keep is open, and the lamps of Underwall are lit by a boy who is learning the count.</p>' +
      '<p style="max-width:330px;line-height:1.55;font-size:13px;margin:0 0 22px;color:#d8c9a0">There is an empty chair at the council table. Nobody has moved it. Nobody will.</p>' +
      '<p style="max-width:330px;line-height:1.5;font-size:12px;margin:0 0 22px;font-style:italic;color:#b9a36a">In memory of Ambrose Thistlewood, the King\'s Chamberlain, who held the standard.</p>' +
      '<button id="endgo" style="font:bold 14px monospace;letter-spacing:1px;padding:13px 18px;width:260px;margin:5px;background:#d9a83a;color:#1b1520;border:2px solid #1b1520">CONTINUE THE REIGN</button>' +
      '<button id="endnew" style="font:bold 13px monospace;letter-spacing:1px;padding:11px 18px;width:260px;margin:5px;background:#3a2f45;color:#efe4c8;border:2px solid #1b1520">A NEW REIGN</button>' +
      '<div style="font-size:10px;color:#7d7060;margin-top:16px">Continuing keeps the castle and the town to walk in, at peace.</div>';
    document.body.appendChild(el); requestAnimationFrame(() => { el.style.opacity = 1; });
    el.querySelector('#endgo').onclick = () => { S.seen.ended = 1; Game.save(); el.remove(); Castle.paused = false; try { GameUI.music(); } catch (e) { } };
    const nw = el.querySelector('#endnew'); nw.onclick = () => { if (nw.dataset.sure) { Game.reset(); location.hash = ''; location.reload(); } else { nw.dataset.sure = 1; nw.textContent = 'ERASE THIS REIGN? TAP AGAIN'; } };
  }
  Castle.on('update', dt => { if (shown || !Game.flag('ending') || Game.S.seen.ended) return; try { if (typeof Phase !== 'undefined' && Phase.holdsEnding && Phase.holdsEnding()) return; } catch (e) { }      /* the row of phases shows it at the bedside on the last night (game_phase.js) */ if (GameUI.isOpen()) { quiet = 0; return; } quiet += dt; if (quiet > 1.2) show(); });
  window.GameEnding = { show };
})();
