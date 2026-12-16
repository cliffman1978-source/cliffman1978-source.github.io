(() => {
  'use strict';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const pick = count => Math.floor(Math.random() * count);
  const stickers = ['hammer','shuffle','rainbow','time','bomb','lightning','hint','life','coins','wheel','discovery','pairs'];
  const sticker = name => {
    const tile = document.createElement('span');
    tile.className = 'reward-sticker';
    tile.setAttribute('aria-hidden', 'true');
    const n = stickers.indexOf(name);
    tile.style.backgroundPosition = (n % 4 * 100 / 3) + '% ' + (Math.floor(n / 4) * 50) + '%';
    return tile;
  };
  const image = name => {
    if (stickers.includes(name)) return sticker(name);
    const icon = new Image();
    icon.src = name.includes('/') ? 'assets/' + name + '.webp' : 'assets/icons/' + name + '.webp?v=realm-art-2';
    icon.alt = '';
    return icon;
  };

  function enableSpin(panel, play) {
    const button = panel.querySelector('button');
    const status = panel.querySelector('[role="status"]');
    const controls = panel.querySelectorAll('button, fieldset, select');
    button.addEventListener('click', async () => {
      if (button.disabled) return;
      controls.forEach(control => { control.disabled = true; });
      status.textContent = 'Spinning…';
      try {
        status.textContent = await play();
      } finally {
        controls.forEach(control => { control.disabled = false; });
      }
    });
    panel.querySelector('.spin-stage').addEventListener('click', () => button.click());
    panel.hidden = false;
  }

  const wheel = document.querySelector('.wheel-practice');
  const face = wheel.querySelector('.wheel-face');
  const prizes = [
    ['quack',0], ['coins',100], ['hint',1], ['coins',50], ['hammer',1], ['coins',25],
    ['splat',0], ['bomb',1], ['coins',75], ['rainbow',1], ['coins',250], ['lightning',1]
  ];
  // New turns share the same odds for both spin sources.
  const ducks = {
    0: { label: 'QUACK!', art:'quack', joke:'Waffles honked. The prize flew south.' },
    6: { label: 'SPLAT!', art:'splat', joke:'He ducked. The pie ducked too.' }
  };
  const questSpin = () => wheel.querySelector('input:checked').value === 'quest';
  let angle = 0;
  function drawWheel() {
    const quest = questSpin();
    face.replaceChildren();
    angle = 0;
    face.style.transform = 'rotate(0deg)';
    face.style.setProperty('--rest-angle', '0deg');
    prizes.forEach(([name, amount], i) => {
      const spoke = document.createElement('div');
      spoke.className = 'wheel-spoke';
      spoke.style.setProperty('--spoke-angle', (i * 30) + 'deg');
      const quantity = document.createElement('span');
      quantity.className = 'wheel-amount';
      if (ducks[i]) {
        const duck = document.createElement('span');
        duck.className = 'wheel-duck ' + ducks[i].art;
        spoke.classList.add('is-blank');
        const nameTag = document.createElement('span');
        nameTag.className = 'wheel-gag';
        nameTag.textContent = ducks[i].label;
        quantity.append(nameTag);
        spoke.append(quantity, duck);
      } else {
        quantity.textContent = name === 'coins' ? String(amount) : '×' + amount;
        spoke.append(quantity, image(name));
      }
      face.append(spoke);
    });
    wheel.querySelector('button').textContent = quest ? 'Try a quest spin' : 'Try a token spin';
    wheel.querySelector('[role="status"]').textContent =
      'Five coin spots, five boosters. QUACK! and SPLAT! give no prize on either type of spin.';
  }
  wheel.querySelector('fieldset').addEventListener('change',drawWheel);
  drawWheel();
  enableSpin(wheel, async () => {
    const index = pick(prizes.length);
    const end = (360 - index * 30) % 360;
    const next = angle + 1080 + (end - angle + 360) % 360;
    const rotate = degrees => 'rotate(' + degrees + 'deg)';
    if (!reducedMotion.matches) {
      await face.animate([{transform: rotate(angle)}, {transform: rotate(next)}],
        {duration: 1550, easing: 'cubic-bezier(.16,.7,.17,1)'}).finished;
    }
    angle = end;
    face.style.transform = rotate(angle);
    face.style.setProperty('--rest-angle', angle + 'deg');
    const duck = ducks[index];
    const [name, amount] = prizes[index];
    if (duck) return duck.label + ' ' + duck.joke + ' No prize or free respin.';
    return name === 'coins' ? 'You landed on ' + amount + ' coins.' : 'You landed on a ' + name + ' booster.';
  });

  const slots = document.querySelector('.slots-practice');
  const reels = slots.querySelector('.practice-reels');
  const guides = [...document.querySelectorAll('.cast-entry')];
  const picker = slots.querySelector('#practice-guide');
  const stakePicker = slots.querySelector('.demo-controls select');
  const nameAt = index => guides[index].querySelector('h3').textContent;
  guides.forEach((guide,index) => {
    picker.add(new Option(nameAt(index) + ' · ' + guide.querySelector('p').textContent, index));
  });
  // A sample of ordinary symbols. Index and line payouts mirror SideQuests.gd.
  // The game divides a single stake over five paylines, rounding each down.
  const symbols = {
    Pip:[126,630,2100,31500], guide:[105,525,1680,5250], guest:[84,420,1260,4200],
    hammer:[84,420,1260,3780], hint:[42,210,840,2940], lightning:[105,525,1890,5880],
    coins:[252,1260,4200,12600], compass:[210,1050,3780,9450]
  };
  const names = Object.keys(symbols);
  const lines = [[0,0,0,0,0],[1,1,1,1,1],[2,2,2,2,2],[0,1,2,1,0],[2,1,0,1,2]];
  const cells = Array.from({length: 15}, () => {
    const cell = document.createElement('span');
    cell.className = 'reel-cell';
    cell.setAttribute('role','img');
    reels.append(cell);
    return cell;
  });
  function guest() { return nameAt(+picker.value) === 'Mara' ? 'Rowan' : 'Mara'; }
  function setCell(cell, symbol) {
    const local = +picker.value;
    let label = symbol;
    let art;
    if (symbol === 'guide') {
      label = nameAt(local);
      art = guides[local].querySelector('.cast-art').cloneNode();
    } else if (symbol === 'guest') {
      label = guest();
      art = image('realm-update/pair-' + label.toLowerCase());
    } else {
      art = image(symbol === 'Pip' ? 'realm-update/pair-pip' : symbol);
    }
    cell.setAttribute('aria-label',label);
    cell.replaceChildren(art);
    cell.classList.remove('paying');
  }
  function showCast() {
    const sample = ['guide','coins','Pip','lightning','guest','hammer','Pip','guest','guide','coins','Pip','guest','compass','coins','guide'];
    cells.forEach((cell,i) => setCell(cell,sample[i]));
    slots.querySelector('[role="status"]').textContent = 'Pip, ' + nameAt(+picker.value) + ' and ' + guest() + ' are on the reels. Match from either end of a payline.';
  }
  showCast();
  picker.addEventListener('change',showCast);
  enableSpin(slots, async () => {
    const grid = cells.map(() => names[pick(names.length)]);
    const stake = Number(stakePicker.value);
    cells.forEach(cell => cell.classList.remove('paying'));
    await Promise.all(cells.map(async (cell, i) => {
      if (!reducedMotion.matches) {
        const duration = 130 + i % 5 * 55;
        await cell.animate([{transform:'translateY(-22%)',opacity:.2},{transform:'none',opacity:1}],
          {duration, iterations:3}).finished;
      }
      setCell(cell,grid[i]);
    }));
    let total = 0, wins = 0;
    for (const line of lines) {
      const positions = line.map((row, col) => row * 5 + col);
      let best = 0, matches = [];
      for (const edge of [positions, [...positions].reverse()]) {
        const name = grid[edge[0]];
        let count = 1;
        while (count < 5 && grid[edge[count]] === name) count++;
        if (count < 2) continue;
        const coins = Math.floor(stake * symbols[name][count - 2] / 500);
        if (coins > best) { best = coins; matches = edge.slice(0, count); }
      }
      if (best) { wins++; total += best; matches.forEach(i => cells[i].classList.add('paying')); }
    }
    return wins ? 'You matched ' + wins + (wins === 1 ? ' payline' : ' paylines') + ' for ' + total + ' practice coins.' : 'No matching payline this spin. Try again.';
  });
})();
