(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const sections = all('main > section');
  const opening = $('.opening-strip');
  if (opening) {
    const recording=opening.querySelector('audio');
    const strip=[...opening.querySelectorAll('li')];
    const cues=[0,2.98,6.78,10.03,12.105];
    const follow=()=>{
      const active=recording.paused ? -1 : cues.filter(t=>recording.currentTime>=t).length-1;
      strip.forEach((row,i)=>row.classList.toggle('speaking',active===i));
    };
    for (const event of ['play','pause','seeked','timeupdate','ended']) recording.addEventListener(event,follow);
    opening.addEventListener('toggle',()=>{if(!opening.open)recording.pause()});
  }
  const lessons = all('.lesson');
  const filters = all('.filter');
  const search = $('#guide-search');
  const panels = all('[data-bonus-panel]');
  const homeViews = new Set(['home','explore']);
  const pageSize = 6;
  let category = 'All topics', page = 0;
  const normalized = value => value.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘]/g,"'");
  const searchText = new Map(lessons.map(lesson => [lesson,normalized(lesson.textContent+' '+(lesson.dataset.aliases || ''))]));
  function updateGuide() {
    const words = normalized(search.value).trim().split(/\s+/).filter(Boolean);
    const matches = lessons.filter(lesson => (category === 'All topics' || lesson.dataset.category === category) && words.every(word => searchText.get(lesson).includes(word)));
    const pages = Math.ceil(matches.length / pageSize);
    page = Math.max(0,Math.min(page,pages-1));
    const visible = new Set(matches.slice(page*pageSize,(page+1)*pageSize));
    for (const lesson of lessons) {
      lesson.hidden = !visible.has(lesson);
      if (lesson.hidden) lesson.open = false;
    }
    filters.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.category === category)));
    $('#no-results').hidden = matches.length !== 0;
    $('.guide-pages').hidden = pages <= 1;
    $('#prev-topics').disabled = page === 0;
    $('#next-topics').disabled = page+1 >= pages;
    $('#page-info').textContent = 'Page '+(page+1)+' of '+pages;
    $('#result-count').textContent = matches.length ? 'Showing '+(page*pageSize+1)+'–'+Math.min((page+1)*pageSize,matches.length)+' of '+matches.length+' topics' : 'No matching topics';
  }
  function chooseCategory(value) { category=value;page=0;search.value='';updateGuide(); }
  filters.forEach(button => button.addEventListener('click',()=>chooseCategory(button.dataset.category)));
  search.addEventListener('input',()=>{page=0;updateGuide();});
  $('#clear-search').addEventListener('click',()=>{chooseCategory('All topics');search.focus();});
  for(const [selector,step] of [['#prev-topics',-1],['#next-topics',1]]) {
    $(selector).addEventListener('click',()=>{page+=step;updateGuide();const first=lessons.find(l=>!l.hidden);first?.querySelector('summary').focus();});
  }
  const menu = $('.site-menu');
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) menu.open = false;
  });
  function route() {
    let id;
    try { id=decodeURIComponent(location.hash.slice(1)); } catch { id='home'; }
    // Links shared before the Quack Mail rename still open the same lesson.
    if(id==='deliver-story-relics') id='quack-mail';
    const modePicker = $('#practice-mode');
    const practiceMode = id.startsWith('practice-') && [...modePicker.options].find(option => option.value === id.slice(9));
    const target = document.getElementById(practiceMode ? 'puzzles' : id);
    if (practiceMode) {
      modePicker.value = practiceMode.value;
      modePicker.dispatchEvent(new Event('change'));
    }
    const section=target?.closest('main > section');
    const view=section?.id || 'home';
    const atHome=homeViews.has(view);
    for(const item of sections) item.hidden=atHome ? !homeViews.has(item.id) : item!==section;
    $('.trail-strip').hidden=!atHome;
    $('.back-hub').hidden=atHome;
    const destination = menu.querySelector('a[href="#' + view + '"]');
    $('.current-section').textContent = destination?.textContent || '';
    if (menu.open && menu.contains(document.activeElement)) menu.querySelector('summary').focus();
    menu.open = false;
    if (target?.matches('details.chapter-example')) target.open = true;
    for(const button of all('.header nav a')) {
      if(button.hash==='#'+view) button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');
    }
    if(view==='guide' && id==='shops') chooseCategory('Shops & rewards');
    if(view==='guide' && id==='worlds') chooseCategory('Worlds & quests');
    if(target?.classList.contains('lesson')) {
      category='All topics';search.value='';page=Math.floor(lessons.indexOf(target)/pageSize);
      updateGuide();target.open=true;
    }
    if(view==='bonus') {
      const current=panels.includes(target)?target:panels[0];
      for(const panel of panels) panel.hidden=panel!==current;
      for(const link of all('.bonus-choice')) {
        if(link.hash==='#'+current.id)link.setAttribute('aria-current','true');else link.removeAttribute('aria-current');
      }
    }
    for (const player of all('audio, video')) if (!player.paused && player.parentElement.closest('[hidden]')) player.pause();
    requestAnimationFrame(()=>{
      if(id==='comic-preview') { target.focus({preventScroll:true}); target.scrollIntoView({block:'start'}); }
      else if(target?.classList.contains('lesson') || id==='explore' || id==='whats-new' || target?.classList.contains('chapter-example') || target?.classList.contains('tour-stop')) target.scrollIntoView({block:'start'});
      else if(panels.includes(target)) target.scrollIntoView({block:'start'});
      else window.scrollTo({top:0,behavior:'instant'});
    });
  }
  document.addEventListener('click',event=>{
    const link=event.target.closest('a[href^="#"]');if(!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;
    if(link.dataset.pick)chooseCategory(link.dataset.pick);
    if(link.hash===location.hash){event.preventDefault();route();}
  });
  window.addEventListener('hashchange',route);
  $('.guide-tools').hidden=false;
  updateGuide();route();

  // StoryCast.face_region uses an 8 by 7 sheet. Pip comes after the 50 local guides.
  const faceSlots={'Pip':50,'Rowan':0,'Queen Amber':12};
  const faces=Object.keys(faceSlots);
  const pairs=$('.pairs-sample'), cards=pairs.querySelector('.pair-cards');
  let deck, first=null, matched, turns, timeout;
  function shuffle(items) {
    for(let i=items.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[items[i],items[j]]=[items[j],items[i]];}
    return items;
  }
  function drawCards(second=null) {
    [...cards.children].forEach((button,i)=>{
      const face=deck[i], shown=i===first || i===second || matched.has(i);
      button.classList.toggle('revealed',shown);
      button.querySelector('.pair-portrait').hidden=!shown;
      button.querySelector('span').hidden=!shown;
      button.setAttribute('aria-label','Card '+(i+1)+(shown?', '+face:', face down')+(matched.has(i)?', matched':''));
      button.disabled=matched.has(i);
    });
  }
  function startPairs() {
    clearTimeout(timeout);timeout=null;deck=shuffle([...faces,...faces]);first=null;matched=new Set();turns=0;
    cards.replaceChildren(...deck.map((face,i)=>{
      const b=document.createElement('button');b.type='button';
      const slot=faceSlots[face];
      const img=document.createElement('div');
      img.className='pair-portrait';
      img.setAttribute('aria-hidden','true');
      img.style.backgroundPosition=(slot%8*100/7)+'% '+(Math.floor(slot/8)*100/6)+'%';
      const label=document.createElement('span');label.textContent=face;b.append(img,label);
      b.addEventListener('click',()=>{
        if(timeout!==null || first===i || matched.has(i))return;
        if(first===null){first=i;drawCards();pairs.querySelector('[role=status]').textContent='Choose a second card.';return;}
        turns++;
        if(deck[first]===face){
          matched.add(first);matched.add(i);first=null;drawCards();
          pairs.querySelector('[role=status]').textContent=matched.size===6?'All three pairs in '+turns+' turns!':'A matching pair! Choose again.';
        }else{
          drawCards(i);pairs.querySelector('[role=status]').textContent='Two different friends. Remember their places.';
          timeout=setTimeout(()=>{first=null;timeout=null;drawCards();},900);
        }
      });return b;
    }));
    pairs.querySelector('[role=status]').textContent='Choose two cards.';drawCards();
  }
  pairs.querySelector('.pair-reset').addEventListener('click',startPairs);startPairs();pairs.hidden=false;
  // Both images share the same coordinates, in pixels of the original art.
  const discovery = $('.discovery-sample');
  const rows = discovery.querySelector('.discovery-rows');
  const status = discovery.querySelector('[role=status]');
  const hint = discovery.querySelector('.discovery-hint');
  const scenes = JSON.parse($('#spot-scenes').textContent);
  let sceneIndex = 0;
  function startDiscovery() {
    const scene = scenes[sceneIndex];
    const found = new Set();
    const boards = [];
    const progress = () => found.size + ' of ' + scene.points.length + ' found.';
    let highlighted = -1;
    let cursor = [scene.width / 2, scene.height / 2];
    const percent = (n, size) => (100 * n / size) + '%';
    function mark() {
      for (const board of boards) {
        board.style.setProperty('--cursor-x', percent(cursor[0], scene.width));
        board.style.setProperty('--cursor-y', percent(cursor[1], scene.height));
        board.querySelectorAll('.spot-ring').forEach(ring => ring.remove());
        scene.points.forEach(([x, y, r], i) => {
          if (!found.has(i) && i !== highlighted) return;
          const ring = document.createElement('span');
          ring.className = 'spot-ring ' + (found.has(i) ? 'solved' : 'clue');
          ring.style.left = percent(x, scene.width);
          ring.style.top = percent(y, scene.height);
          ring.style.width = percent(r * 2, scene.width);
          board.append(ring);
        });
      }
    }
    function choose(x, y) {
      if (found.size === scene.points.length) return;
      let best = -1, distance = Infinity;
      scene.points.forEach(([cx, cy, r], i) => {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r && d < distance) { best = i; distance = d; }
      });
      if (best < 0) status.textContent = progress() + ' No change there. Try another spot.';
      else if (found.has(best)) status.textContent = progress() + ' You already found that one.';
      else {
        found.add(best);
        if (best === highlighted) highlighted = -1;
        mark();
        hint.disabled = found.size === scene.points.length;
        status.textContent = progress() + ' ' + scene.reactions[best] + (hint.disabled ? ' ' + scene.ending : '');
      }
    }
    rows.replaceChildren();
    discovery.querySelector('h4').textContent = scene.title;
    for (let side = 0; side < 2; side++) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'discovery-painting';
      button.setAttribute('aria-label', (side ? 'Second' : 'First') + ' picture. ' + scene.title);
      button.setAttribute('aria-describedby', 'discovery-controls');
      const art = new Image(scene.width, scene.height);
      art.alt = '';
      art.draggable = false;
      art.loading = 'lazy';
      art.src = 'assets/practice/spot-' + scene.id + '-' + side + '.webp';
      button.append(art);
      button.addEventListener('keydown', event => {
        const direction = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]}[event.key];
        if (!direction) return;
        event.preventDefault();
        const step = scene.width * (event.shiftKey ? .01 : .04);
        cursor = cursor.map((value, i) => Math.min(i ? scene.height : scene.width, Math.max(0, value + direction[i] * step)));
        mark();
      });
      button.addEventListener('click', event => {
        if (event.detail) {
          const box = art.getBoundingClientRect();
          cursor = [(event.clientX - box.left) * scene.width / box.width, (event.clientY - box.top) * scene.height / box.height];
        }
        choose(...cursor);
      });
      boards.push(button);
      rows.append(button);
    }
    hint.disabled = false;
    hint.onclick = () => {
      highlighted = scene.points.findIndex((_, i) => !found.has(i));
      if (highlighted < 0) return;
      cursor = scene.points[highlighted].slice(0, 2);
      mark();
      status.textContent = progress() + ' Look inside the pink ring in either picture.';
    };
    status.textContent = progress();
    mark();
  }
  discovery.querySelector('.discovery-reset').addEventListener('click', () => {
    sceneIndex = (sceneIndex + 1) % scenes.length;
    startDiscovery();
  });
  startDiscovery();
  discovery.hidden = false;
})();

for (const audio of document.querySelectorAll('.tip-actions audio')) {
  const button = document.createElement('button');
  button.type = 'button';
  const update = () => {
    button.textContent = audio.paused ? '▶ Listen' : 'Ⅱ Pause';
    button.setAttribute('aria-label', (audio.paused ? 'Listen to ' : 'Pause ') + audio.closest('article').querySelector('h3').textContent);
  };
  update();
  button.addEventListener('click', async () => {
    if (!audio.paused) { audio.pause(); return; }
    try { await audio.play(); }
    catch (error) {
      if (error.name !== 'AbortError') { audio.hidden = false; button.hidden = true; }
    }
  });
  for (const event of ['play','pause','ended']) audio.addEventListener(event, update);
  audio.before(button);
  audio.hidden = true;
}

const castSearch = document.querySelector('#cast-search');
const castCards = [...document.querySelectorAll('.cast-entry')];
castSearch.addEventListener('input', () => {
  const query = castSearch.value.trim().toLocaleLowerCase();
  let count = 0;
  for (const card of castCards) {
    card.hidden = !(card.textContent + ' ' + (card.dataset.previous || '')).toLocaleLowerCase().includes(query);
    if (!card.hidden) count++;
  }
  document.querySelector('#cast-count').textContent = count === 1 ? '1 local guide' : count + ' local guides';
});


// Keep the journal in the same order as the cast atlas and the Android map.
// Only the selected district needs to download. The last stop loops to the first.
(() => {
  const byId = id => document.getElementById(id);
  const select = byId('region-index');
  const frame = document.querySelector('.region-frame');
  const art = byId('region-art');
  const map = byId('region-island');
  const swap = byId('region-swap');
  const pin = byId('region-marker');
  // WorldGeography.POINTS in the 1024 × 1536 illustration.
  const points = [
    [290,575],[380,280],[615,910],[445,120],[810,360],
    [270,805],[760,700],[540,430],[415,880],[620,170],
    [410,610],[815,1245],[350,360],[600,735],[635,1080],
    [275,1370],[245,465],[735,1125],[340,130],[770,585],
    [665,350],[325,690],[745,460],[885,1140],[470,525],
    [550,1260],[950,1430],[200,215],[845,215],[495,1000],
    [150,1270],[310,950],[540,820],[630,530],[560,290],
    [765,1010],[555,100],[635,640],[810,870],[650,1200],
    [825,130],[440,780],[270,290],[805,1330],[630,980],
    [690,255],[150,810],[885,470],[450,200],[485,690]
  ];
  function showMap(visible) {
    frame.hidden = visible;
    map.hidden = !visible;
    swap.textContent = visible ? 'See the artwork' : 'Show on map';
  }
  swap.addEventListener('click', () => showMap(map.hidden));
  const stops = castCards.map((card, index) => {
    const name = card.querySelector('h3').textContent;
    const place = card.querySelector('p').textContent;
    const gift = card.querySelector('details p').textContent;
    const picture = card.querySelector('.cast-art');
    select.add(new Option((index + 1) + '. ' + place, String(index)));
    const visit = document.createElement('a');
    visit.href = '#journal';
    visit.className = 'visit-region';
    visit.textContent = place;
    visit.setAttribute('aria-label','Visit ' + place + ' in Pip’s journal');
    visit.addEventListener('click', () => { showMap(false); showRegion(index); });
    card.querySelector('p').replaceChildren(visit);
    return {name, place, gift, picture};
  });

  function showRegion(index) {
    index = (index + stops.length) % stops.length;
    const {name, place, gift, picture} = stops[index];
    select.selectedIndex = index;
    const [x,y] = points[index];
    pin.style.left = x * 100 / 1024 + '%';
    pin.style.top = y * 100 / 1536 + '%';
    pin.textContent = index + 1;
    map.querySelector('img').alt = 'Stop ' + (index + 1) + ' · ' + place + ' on Pip’s island';
    const source = 'assets/districts/district-' + String(index).padStart(2,'0') + '.webp';
    art.src = source;
    art.alt = place;
    frame.href = source;
    frame.setAttribute('aria-label', 'Open the ' + place + ' illustration');
    byId('region-friend').replaceChildren(picture.cloneNode(false));
    byId('region-number').textContent = 'Stop ' + (index + 1) + ' of ' + stops.length;
    byId('region-name').textContent = place;
    byId('region-clue').textContent = name + ' has a gift for Pip. ' + gift + '!';
  }
  select.addEventListener('change', () => showRegion(select.selectedIndex));
  byId('region-prev').addEventListener('click', () => showRegion(select.selectedIndex - 1));
  byId('region-next').addEventListener('click', () => showRegion(select.selectedIndex + 1));
  showRegion(0);
})();

for (const choice of document.querySelectorAll('.quest-cards button')) {
  choice.addEventListener('click', () => {
    for (const card of choice.parentNode.children) card.setAttribute('aria-pressed', String(card === choice));
    document.querySelector('.quest-practice [role=status]').textContent = choice.dataset.spin === 'yes'
      ? 'You found it! Claim a card with the wheel symbol to earn a spin.'
      : 'That card gives coins. Look for the little wheel.';
  });
}
