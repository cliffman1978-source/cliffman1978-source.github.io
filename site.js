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
  const searchText = new Map(lessons.map(lesson => [lesson,normalized(lesson.textContent)]));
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
      else if(target?.classList.contains('lesson') || id==='explore' || target?.classList.contains('chapter-example') || target?.classList.contains('tour-stop')) target.scrollIntoView({block:'start'});
      else if(!panels.includes(target)) window.scrollTo({top:0,behavior:'instant'});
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

  const faces=['Pip','Rowan','Queen Amber'];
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
      const img=button.querySelector('img');
      if(face==='Pip')img.src='assets/realm-update/'+(matched.has(i)?'pip':'pair-pip')+'.webp';
      img.hidden=!shown;
      button.querySelector('span').hidden=!shown;
      button.setAttribute('aria-label','Card '+(i+1)+(shown?', '+face:', face down')+(matched.has(i)?', matched':''));
      button.disabled=matched.has(i);
    });
  }
  function startPairs() {
    clearTimeout(timeout);timeout=null;deck=shuffle([...faces,...faces]);first=null;matched=new Set();turns=0;
    cards.replaceChildren(...deck.map((face,i)=>{
      const b=document.createElement('button');b.type='button';
      const img=document.createElement('img');img.src='assets/realm-update/pair-'+({'Pip':'pip','Rowan':'rowan','Queen Amber':'amber'}[face])+'.webp';img.alt='';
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
  const discovery=$('.discovery-sample'), rows=discovery.querySelector('.discovery-rows');
  const scenes = [
    {target: 0, description: 'a mushroom bakery', detail: 'The bakery window is missing its crossbars.'},
    {target: 0, description: 'a honey cottage', detail: 'The upper honeycomb window has a different frame inside.'},
    {target: 0, description: 'a pumpkin observatory', detail: 'The upper window is missing its crossbars.'}
  ];
  const quadrants = ['upper left', 'upper right', 'lower left', 'lower right'];
  let previousScene = -1;
  function startDiscovery() {
    const choices = scenes.map((_, i) => i).filter(i => i !== previousScene);
    const sceneIndex = choices[Math.floor(Math.random() * choices.length)];
    previousScene = sceneIndex;
    const scene = scenes[sceneIndex];
    const status = discovery.querySelector('[role=status]');
    let won = false;
    rows.replaceChildren();
    for (let side = 0; side < 2; side++) {
      const panel = document.createElement('div');
      panel.className = 'discovery-painting';
      panel.setAttribute('role', 'group');
      const title = (side ? 'Second' : 'First') + ' picture of ' + scene.description;
      panel.setAttribute('aria-label', title);
      panel.style.backgroundImage = 'url("assets/practice/object-' + sceneIndex + '-' + side + '.webp")';
      quadrants.forEach((position, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-label', title + ', ' + position);
        button.addEventListener('click', () => {
          if (won) return;
          if (index !== scene.target) {
            status.textContent = 'Those details match. Try another part of either picture.';
            return;
          }
          won = true;
          for (const painting of rows.children) painting.children[index].classList.add('found');
          status.textContent = 'Found it! ' + scene.detail;
        });
        panel.append(button);
      });
      rows.append(panel);
    }
    status.textContent = 'This short practice has one difference; the game has eight. Compare the two pictures and tap the area that changed. You can choose the same area with the keyboard.';
  }
  discovery.querySelector('.discovery-reset').addEventListener('click',startDiscovery);startDiscovery();discovery.hidden=false;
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

