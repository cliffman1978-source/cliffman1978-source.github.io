/* Browser adaptations of PuzzleLesson.gd, ItemLesson.gd, TeachingMotion.gd and
   DifficultyBadge.gd. Examples never affect game progress or award prizes. */
(()=>{'use strict';
const TAU=Math.PI*2;
const discoveryExample=JSON.parse(document.querySelector('#spot-scenes').textContent)[0];
const bonusScenery={FIREFLY:'districts/district-06.webp',FLIGHT:'districts/district-06.webp'};
const images=new Map(), reduced=matchMedia('(prefers-reduced-motion: reduce)');
function asset(key){const path=key.includes('/')||key.endsWith('.webp')?key:'icons/'+key.toLowerCase()+'.webp';if(!images.has(path)){const i=new Image();i.src='assets/'+path+(path.startsWith('icons/')?'?v=picnic-2':'');images.set(path,i);}return images.get(path);}
const clamp=v=>Math.max(0,Math.min(1,v)), smooth=(a,b,t)=>{const v=clamp((t-a)/(b-a));return v*v*(3-2*v);}, lerp=(a,b,t)=>a+(b-a)*t;
function render(canvas,kind,time){const c=canvas.getContext('2d');c.setTransform(3,0,0,3,0,0);c.clearRect(0,0,300,160);const t=time%5,a=smooth(1,2.5,t);
function text(s,x,y,size=12,color='#203954'){c.fillStyle=color;c.font='800 '+size+'px RealmNunito,system-ui,sans-serif';c.textAlign='center';c.fillText(s,x,y,Math.max(1,2*Math.min(x,300-x)-4));}
function line(x,y,X,Y,color='#b38e44',w=2){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=w;c.stroke();}
function circle(x,y,r,fill,stroke){c.beginPath();c.arc(x,y,Math.max(.01,r),0,TAU);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}}
function box(x,y,w,h,color='#fff7df',stroke='#c8b47c'){c.beginPath();c.roundRect(x,y,w,h,6);c.fillStyle=color;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke();}}
function icon(key,x,y,r=25){const i=asset(key);if(i.complete&&i.naturalWidth){const s=2*r/Math.max(i.naturalWidth,i.naturalHeight);c.drawImage(i,x-i.naturalWidth*s/2,y-i.naturalHeight*s/2,i.naturalWidth*s,i.naturalHeight*s);}}
function arrow(points){c.lineJoin='round';c.lineCap='round';for(const [color,w] of [['#334e49',5],['#ffe49a',2]]){c.strokeStyle=color;c.lineWidth=w;c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke();const b=points.at(-1),a=points.at(-2),ang=Math.atan2(b[1]-a[1],b[0]-a[0]);for(const k of [-1,1])line(b[0],b[1],b[0]-9*Math.cos(ang+k*.55),b[1]-9*Math.sin(ang+k*.55),color,w);}}
function pointer(x,y){circle(x,y,5,'#fff8d4','#b68026');circle(x,y,8+(time%1)*4,null,'#d5ad57');}
// The same five sculpted gems used on the practice board.
function gem(x,y,color,r=13){
 const sheet=asset('workshop/keepsake-gems.webp');
 if(r<.2||!sheet.complete||!sheet.naturalWidth)return;
 const side=sheet.naturalWidth/5;
 c.drawImage(sheet,(color%5)*side,0,side,sheet.naturalHeight,x-r,y-r,2*r,2*r);
}
// The phone and the panel use the same illustrations as the Android chapter.
function scene(name,tile){
 const trail=name==='map'||name==='trail';
 const atlas=asset(trail?'districts/district-00.webp':'comics/picnic.webp'),phone=asset('comics/'+name+'.webp');
 const x=37,y=6,w=178,h=119;
 box(x-2,y-2,w+4,h+4,'#203954','#203954');
 if(trail){
   if(atlas.complete&&atlas.naturalWidth)c.drawImage(atlas,0,0,atlas.naturalWidth,atlas.naturalHeight*.67,x,y,w,h);
   const path=[[60,92],[105,69],[153,83],[188,37]];
   c.lineCap='round';
   for(const [colour,width] of [['#553049',14],['#fff1ab',10],['#f8b23a',5]]){
     path.slice(1).forEach(([px,py],i)=>line(...path[i],px,py,colour,width));
   }
   path.forEach(([px,py],i)=>badge(i-1,px,py+Math.sin(time*3+i)*2,18));
   if(name==='trail')burst(188,37,24);
   else icon('guests/guest-7.webp',145,32,24);
 }else if(atlas.complete&&atlas.naturalWidth){
   const sw=atlas.naturalWidth/4,sh=atlas.naturalHeight/4;
   c.drawImage(atlas,(tile%4)*sw+4,Math.floor(tile/4)*sh+4,sw-8,sh-8,x,y,w,h);
 }
 const offset=Math.sin(time*2.5)*1.5;
 box(220,4+offset,59,123,'#fff6de','#203954');
 if(phone.complete&&phone.naturalWidth)c.drawImage(phone,222,6+offset,55,119);
}
function burst(x,y,r){for(let i=0;i<10;i++){const k=i*TAU/10+time;circle(x+Math.cos(k)*r,y+Math.sin(k)*r,2,'#dca937');}}
function puzzle(mode){let grid=[[0,3,0],[3,0,2],[2,4,1]],start=[1,1],end=[1,0],group=[];
if(mode==='diagonal_swap'){grid=[[0,0,3],[3,0,2],[2,4,1]];end=[2,0];}
if(mode==='row_shift'){grid=[[0,3,2],[3,0,3],[0,4,1]];start=[2,1];end=[1,1];}
if(mode==='column_shift'){grid=[[0,3,0],[3,0,2],[2,3,1]];start=[1,2];end=[1,1];}
if(mode==='star_hop'){grid=[[0,3,0,1],[3,2,3,0],[2,4,1,2]];start=[3,1];end=[1,0];}
if(mode==='tap_groups'){grid=[[3,2,0],[0,2,3],[2,4,1]];group=[[1,0],[1,1]];}
if(mode==='cross_gather'){grid=[[2,2,0],[2,2,2],[3,4,1]];group=[[1,0],[0,1],[2,1],[1,1]];}
if(mode==='diagonal_groups'){grid=[[2,3,0],[0,2,3],[3,4,1]];group=[[0,0],[1,1]];}
if(mode==='bloom_groups'){grid=[[2,2,0],[0,2,3],[3,4,1]];group=[[0,0],[1,0],[1,1]];}
const cols=grid[0].length,s=36,ox=150-cols*s/2,oy=14,move=smooth(.7,1.8,t),clear=smooth(2.5,3.1,t),same=(p,q)=>p[0]===q[0]&&p[1]===q[1],pos=p=>[ox+(p[0]+.5)*s,oy+(p[1]+.5)*s];
for(let y=0;y<3;y++)for(let x=0;x<cols;x++)box(ox+x*s+1,oy+y*s+1,s-2,s-2,'#d3e5df','#b0c9c2');
for(let y=0;y<3;y++)for(let x=0;x<cols;x++){let target=[x,y],at=[x,y];if(!group.length){if(mode==='row_shift'&&y===1){target=[(x+cols-1)%cols,y];at=[((x-move+.5+cols)%cols)-.5,y];}else if(mode==='column_shift'&&x===1){target=[x,(y+2)%3];at=[x,((y-move+3.5)%3)-.5];}else if(same([x,y],start)||same([x,y],end)){target=same([x,y],start)?end:start;at=mode==='star_hop'?(move<2/3?[lerp(x,target[0],move*1.5),y]:[target[0],lerp(y,target[1],(move-2/3)*3)]):[lerp(x,target[0],move),lerp(y,target[1],move)];}}
const match=group.length?group.some(p=>same(p,target)):(mode==='row_shift'?target[0]===0:target[1]===0&&target[0]<3);if(mode==='rising_tides'&&!match)at[1]-=smooth(3.1,3.8,t);const p=pos(at);gem(...p,grid[y][x],13*(match?1-clear:1));if(match&&move===1&&clear<1)circle(...p,15,null,'#c8982d');}
if(mode==='rising_tides'&&t>3.1){const rise=smooth(3.1,3.8,t);c.save();c.beginPath();c.rect(ox,oy,cols*s,3*s);c.clip();for(let x=0;x<cols;x++)gem(...pos([x,3-rise]),[1,3,4][x],13);c.restore();}
if(mode==='star_hop'&&move===0)circle(...pos(end),16,null,'#c8982d');
if(t<2.5){let finger=group.length?group.at(-1):[lerp(start[0],end[0],move),lerp(start[1],end[1],move)];if(mode==='star_hop')finger=move<2/3?[lerp(start[0],end[0],move*1.5),start[1]]:[end[0],lerp(start[1],end[1],(move-2/3)*3)];if(!group.length&&move<.2){const points=mode==='star_hop'?[pos(start),pos([end[0],start[1]]),pos(end)]:[pos(start),pos(end)];arrow(points);}pointer(...pos(finger));}
text(t<1.8?(group.length?(mode==='cross_gather'?'TAP THE CENTRE':'TAP THE GROUP'):mode==='row_shift'?'SHIFT LEFT ONE SPACE':mode==='column_shift'?'SHIFT UP ONE SPACE':mode==='star_hop'?'SWAP THE L ENDPOINTS':mode==='diagonal_swap'?'SWAP DIAGONALLY':'WATCH THE MOVE'):t<2.5?'MATCH!':t<3.1?'GEMS CLEAR':mode==='rising_tides'&&t<3.8?'GEMS RISE':'WATCH AGAIN',150,146,11);}
function badge(rank,x=150,y=69,r=43){
 const sheet=asset('workshop/trail-markers.webp');
 if(!sheet.complete||!sheet.naturalWidth)return;
 const tile=sheet.naturalWidth/3,index=rank+1;
 // Follow the sticker silhouette. Keep the eyes inside even the diamond and star.
 c.save();c.translate(x,y);c.scale(r/52,r/52);
 const stamp=()=>c.drawImage(sheet,(index%3)*tile,Math.floor(index/3)*tile,tile,tile,-52,-52,104,104);
 for(const [colour,offset] of [['#553049',6],['#fff8de',3]]){
   c.shadowColor=colour;
   for(let i=0;i<8;i++){
     c.shadowOffsetX=Math.cos(i*TAU/8)*offset*r/52*3;
     c.shadowOffsetY=Math.sin(i*TAU/8)*offset*r/52*3;
     stamp();
   }
 }
 c.shadowColor='transparent';stamp();
 c.translate(0,Math.sin(time*1.75+index)*1.3);
 const ink='#39203e';
 function smile(px,py,width,depth){
   c.beginPath();c.moveTo(px-width,py);c.quadraticCurveTo(px,py+depth,px+width,py);
   c.lineWidth=4;c.strokeStyle=ink;c.lineCap='round';c.stroke();
 }
 for(const side of [-1,1]){
   const eye=side*14,gaze=eye+2*Math.sin(time*.84+index);
   line(eye,6,eye+side*7,6,'#ff7095',5);
   if(index%4===1 || (side===1 && (time+index*.63)%4.8<.26))smile(eye,-3,6,-12);
   else{
     circle(eye,-6,10,'white');circle(gaze,-7,8.5,ink);circle(gaze-2.5,-10,3,'white');
   }
 }
 if(index%4===2){circle(4,12,6,ink);circle(4,12,4.2,'#fc6b82');}
 smile(0,4,8,11);
 c.restore();
}
box(1,1,298,158,'#fff5dd','#dcc591');
if(bonusScenery[kind]){
 const scene=asset(bonusScenery[kind]);
 if(scene.complete&&scene.naturalWidth){
  const width=scene.naturalWidth,height=Math.min(scene.naturalHeight,width*160/300);
  c.drawImage(scene,0,(scene.naturalHeight-height)*.18,width,height,1,1,298,158);
  c.fillStyle='rgba(25,58,49,.22)';c.fillRect(1,1,298,158);
 }
 box(0,132,300,28,'#fff7deed','#d5b770');
 if(kind==='FIREFLY'||kind==='FLIGHT'){box(83,6,134,23,'#fff7deeb');box(75,110,150,21,'#fff7deeb');}
}
if(kind.startsWith('MODE:')){puzzle(kind.slice(5));return;}
if(kind==='MATCH'){puzzle('swap');return;}
if(['HAMMER','BOMB','LIGHTNING','RAINBOW','SHUFFLE','HINT'].includes(kind)){
icon(kind,38,72-Math.sin(a*Math.PI)*8,26);for(let y=0;y<5;y++)for(let x=0;x<5;x++){let col=(x+y*2)%5,px=105+x*24,py=23+y*24;if(kind==='HINT'){if(y===1&&[1,3].includes(x))col=0;if(x===2&&y===1)col=3;if(x===2&&y===2)col=0;}if(kind==='SHUFFLE'){px+=Math.sin(a*TAU+x)*8*Math.sin(a*Math.PI);py+=Math.sin(a*TAU+y)*8*Math.sin(a*Math.PI);if(a===1)col=(col+2)%5;}const hit=kind==='HAMMER'?x===2&&y===2:kind==='BOMB'?Math.abs(x-2)<=1&&Math.abs(y-2)<=1:kind==='LIGHTNING'?x===2||y===2:kind==='RAINBOW'?(x+y*2)%5===1:false;gem(px,py,col,10*(hit?1-a*(1-smooth(3.5,4.4,t)):1));if(kind==='HINT'&&x===2&&[1,2].includes(y))circle(px,py,12,null,'#bd8b23');}if(kind==='HINT')arrow([[153,71],[153,47]]);text(kind==='HINT'?'SWAP UP TO MAKE THREE':kind==='SHUFFLE'?'MIX GEMS · KEEP YOUR GOALS':kind==='HAMMER'?'ONE SELECTED TILE':kind==='BOMB'?'3 × 3 AREA':kind==='LIGHTNING'?'ONE ROW + ONE COLUMN':'EVERY GEM OF ONE COLOUR',150,146,10);
}else if(kind==='FIREFLY'||kind==='FLIGHT'){const hit=t>=3,rescued=t>=1.5;let x=t<1.5?lerp(35,105,smooth(0,1.5,t)):lerp(105,185,smooth(1.8,3,t));for(let i=0;i<3;i++)if(i||!rescued){circle(105+i*35,64+Math.sin(i)*18,9,'#ffe59c');circle(105+i*35,64+Math.sin(i)*18,3,'#dca72a');}for(let i=0;i<3;i++){c.beginPath();c.arc(213,75,10+i*5,time+i,time+i+Math.PI*1.5);c.strokeStyle='#976bc4';c.lineWidth=2;c.stroke();}icon(hit?'pip-sad.webp':'realm-update/pip.webp',x-(hit?14:0),70+(hit?8:0),26);text('HEALTH: '+(hit?'75%':'100%'),150,23,13);text(hit?'GUST HIT: −25%':'STEER TO RESCUE',150,126,12);text(rescued?'EARNED: 1 / 15 OF THE COIN PRIZE':'EARNED: 0 COINS',150,146,10);
}else if(kind.startsWith('OBSTACLE:')){const n=+kind.split(':')[1],ice=n===6;for(let i=0;i<3;i++)gem(85+i*36,ice?76:112,0,13);if(a<.85||n===13){if(ice)box(125,51,49,49,'#bdeaff88','#70b9db');if(n===7){box(125,45,49,49,'#b98951','#81562e');line(130,49,169,89,'#e7c185',5);line(169,49,130,89,'#e7c185',5);}if(n===12){for(let i=0;i<5;i++){c.beginPath();c.ellipse(135+i*8,65+Math.sin(i)*12,8,4,i,0,TAU);c.fillStyle='#438760';c.fill();}line(126,90,173,49,'#438760',4);}if(n===13){box(125,45,49,49,'#9aa9ad','#687d81');if(a>.85){line(148,48,142,68,'#354e55',3);line(142,68,162,89,'#354e55',3);}}}else burst(150,70,28);pointer(121,ice?76:112);text(ice?'MATCH ON ICE':'MATCH NEXT TO THE OBSTACLE',150,23,11);text(n===13?'REPEAT TO CRACK STONE':a>.85?'LAYER CLEARED':'MAKE A MATCH',150,148,10);
}else if(kind.startsWith('POWER:')){const power=kind.split(':')[1],gather=Math.floor(time/5)%2===1,count=gather?(power==='RAINBOW'?9:power==='ROW'?5:7):(power==='ROW'?4:5);for(let i=0;i<count;i++){let p=[27+i*22,72];if(gather)p=[38+(i%3)*25,43+Math.floor(i/3)*25];else if(power==='BOMB')p=i<3?[35+i*25,47]:[60,47+(i-2)*25];gem(...p,0,10*(1-a*.18));}arrow([[146,72],[186,72]]);if(t>1.5)icon(power==='ROW'?'LIGHTNING':power,235,72,24+a*6);text(gather?'GATHER: '+count+' CONNECTED GEMS':power==='BOMB'?'SWAP: 5 IN A T OR L':'SWAP: '+count+' IN A LINE',150,146,11);
}else if(kind==='FIRE_POWER'){for(let y=0;y<3;y++)for(let x=0;x<5;x++){if(x===2&&y===1){if(t<2.2)icon('LIGHTNING',150,73,17);}else gem(74+x*38,37+y*36,(x+y)%5,14*(y===1?1-a:1));}if(t<2)pointer(150,73);else line(55,73,245,73,'#efbb37',4);text('GATHER / SHIFT: TAP A ROW POWER',150,146,10);
}else if(kind==='BEACONS'){for(let i=0;i<3;i++){circle(65+i*85,75,24,Math.floor(t)>i?'#ffe09a':'#aac4cd');text(String(i+1),65+i*85,82,22);if(Math.floor(t)===i)pointer(65+i*85,110);}text('LIGHT 1 → THEN 2 → THEN 3',150,146,11);
}else if(kind==='COMBINE'){icon('BOMB',lerp(65,140,a),73,25);icon('LIGHTNING',lerp(230,160,a),73,25);if(a>.9)burst(150,73,50);text('SWAP TWO POWERS TOGETHER',150,146,11);
}else if(kind==='GOALS' && canvas.closest('#quest-skills,#navigation-sidequests')){
 icon('guests/guest-4.webp',56,62+Math.sin(time*2)*3,47);
 box(111,17,170,96,'#fff9e7','#553049');
 text(t<2?'FINISH THE QUEST':'CLAIM REWARD',196,42,14);
 box(126,52,140,11,'#efe5f6','#553049');
 box(126,52,24+116*smooth(0,2,t),11,'#64dfba','#553049');
 icon('WHEEL',196,88,20);
 if(t>2.5)burst(196,88,23);
 text('LOOK FOR THE SPIN SYMBOL',150,147,12);
}else if(kind==='GOALS'){['MOVE','LANTERN','GOALS'].forEach((k,i)=>{icon(k,65+i*85,64,25);text(t>i+1?'✓':String(3-i),65+i*85,113,22);});text('COMPLETE EVERY GOAL',150,146,11);
}else if(kind==='RATING'){for(let i=0;i<3;i++){text('★',80+i*70,80,42,t>i+.5?'#d9a12d':'#abbeb7');}icon('BUILD_COIN',150,116,15);text('IMPROVE YOUR BEST → BUILD STARS',150,149,10);
}else if(kind==='PENALTY'){icon('BONUS_MOVES',62,70,29);text('NO MATCH',195,58,17);text(t>2?'10 → 9 MOVES':'HARD OR HIGHER',195,90,13);text('AN INVALID MOVE COSTS A TURN',150,146,10);
}else if(kind==='RELIC_DIRECTIONS'){
 const duck=asset('practice/waffles.webp'),delivered=t>=2.5;
 if(duck.complete&&duck.naturalWidth)c.drawImage(duck,0,delivered?320:0,320,308,114,42,72,69);
 for(const rising of [false,true]){
  const x=rising?226:54,from=rising?112:53,to=rising?53:112;
  text(rising?'RISING TIDES':'NORMAL',x+12,25,13);
  arrow([[x+30,from],[x+30,to]]);
  line(x-22,to+(rising?-20:20),x+22,to+(rising?-20:20),'#bd8e2e',3);
  icon('LANTERN',x,lerp(from,to,a),19);
 }
 text(delivered?'DELIVERED!':'QUACK MAIL!',150,147,14);
 }else if(kind==='TIME'){
 icon('BONUS_MOVES',70,46,22);text('MOVES   4 → '+(4+Math.round(5*a)),185,52,16);
 icon('TIME',70,110,22);text('TIME   20 → '+(20+Math.round(30*a))+' s',185,116,16);

}else if(kind==='LIFE'){for(let i=0;i<3;i++){circle(90+i*60,75,24,'#c6d8d2');if(i<2||a>.5)icon('LIFE',90+i*60,75,23);}if(a>.5)burst(210,75,30);text('CLAIM A SAVED LIFE',150,146,11);
}else if(kind.startsWith('DIFFICULTY:')){const rank=kind.endsWith('ALL')?Math.floor(time/1.5)%6-1:+kind.split(':')[1];badge(rank);text(['VERY EASY · FLOWER','EASY · CIRCLE','MEDIUM · CLIPPED SQUARE','HARD · DIAMOND','EXTREME · HEXAGON','LEGENDARY · STAR'][rank+1],150,139,11);
}else if(kind==='MAP'){
 scene(a<.6?'map':'trail',a<.6?0:8);
 text(a<.6?'OPEN MY MAP':'TAP A PARCEL OR OPEN THE TRAIL',150,149,11);
}else if(kind==='FORK'){
 scene(t<2.5?'address':'choices',t<2.5?0:1);
 text(t<2.5?'PICK A PATH FOR FIVE PUZZLES':'CHECK THE GOLD AND PICK AN ENDING',150,146,11);
}else if(kind==='DETAIL'){
 scene('build',t<2.3?4:10);
 text(t<2.3?'CHOOSE A LANDMARK DESIGN':'FOLLOW THE PLACEMENT PROMPT',150,149,11);
}else if(kind==='SHOP'){icon('guests/guest-6.webp',52,68,42);icon('HAMMER',250,68,27);box(103,48,94,38,'#f8d879');text('BUY',150,73,16);pointer(177,77);text('CHECK PRICE → CONFIRM → INVENTORY',150,141,10);
}else if(kind==='PAIRS'){
 const turned=[smooth(.4,1,t),smooth(1.3,2,t)];
 turned.forEach((flip,i)=>{
  const x=103+i*94,y=64,scale=Math.max(.06,Math.abs(Math.cos(flip*Math.PI)));
  c.save();c.translate(x,y);c.scale(scale,1);
  if(flip<.5){
   box(-40,-40,80,80,'#fff8de','#553049');
   for(let k=-30;k<=30;k+=10){
     const edge=k%20?'#369ac7':'#fc6b82';
     for(const s of [-1,1]){
       line(k-2,39*s,k+2,34*s,edge,4);
       line(39*s,k-2,34*s,k+2,edge,4);
     }
   }
   icon('practice/waffles-card.webp',0,0,35);
  }
  else {
   box(-39,-40,78,80,t>2?'#c9f6e8':'#fff4d7','#203954');
   const sheet=asset('workshop/puzzle-faces.webp');
   if(sheet.complete&&sheet.naturalWidth)c.drawImage(sheet,4*128,128,128,128,-30,-37,60,60);
  }
  c.restore();
  if(flip>.92)text('Queen Amber',x,y+33,10);
 });
 if(t>2.2&&t<3)burst(150,67,44);
 text(t<2?'TURN OVER TWO CARDS':'A MATCH: TWO QUEEN AMBER CARDS',150,146,11);
}else if(kind==='DISCOVERY'){
 const scene=discoveryExample;
 const [cx,cy,r]=scene.points[0];
 for(let side=0;side<2;side++){
  const image=asset('practice/spot-'+scene.id+'-'+side+'.webp');
  if(!image.complete||!image.naturalWidth)continue;
  const x=4+side*148,w=144,scale=w/scene.width,h=scale*scene.height,y=(134-h)/2;
  c.drawImage(image,x,y,w,h);
  if(t>2.1){
   const radius=r*scale+1+Math.sin(t*3);
   circle(x+cx*scale,y+cy*scale,radius+1,null,'#fff');
   circle(x+cx*scale,y+cy*scale,radius,null,'#f52179');
  }
 }
 text(t<2.1?'CAN YOU SPOT A CHANGE?':'TAP THE CHANGE IN EITHER PICTURE',150,146,11);
}else if(kind==='SLOTS'){
 const cabinet=asset('practice/firefly-cabinet.webp');
 if(cabinet.complete&&cabinet.naturalWidth)c.drawImage(cabinet,2,0,296,135);
 const pip='realm-update/pair-pip.webp';
 const types=[pip,'realm-update/pair-rowan.webp','COINS','realm-update/pair-mara.webp','HAMMER'];
 for(let row=0;row<3;row++)for(let col=0;col<5;col++){
  const x=46+col*52,y=29+row*38;
  const stopped=t>1.3+col*.17,paid=stopped&&row===1;
  box(x-25,y-18,50,36,paid?'#ffe88c':'#fff3d9',paid?'#af6110':'#683e50');
  const symbol=paid?pip:types[(col+2*row+(stopped?0:Math.floor(t*14)))%5];
  icon(symbol,x,y,17);
 }
 text(t<2.3?'SPIN THE FIVE REELS':'FIVE PIPS ON THE MIDDLE PAYLINE',150,151,12);
}else if(kind==='WHEEL'){
 // Show each Waffles wedge twice, first as a quest spin and then a token spin.
 const turn=Math.floor(time/5)%4,token=turn%2===1,lower=turn>=2;
 const cx=77,cy=81,radius=69,rotation=(1-Math.pow(1-a,3))*(lower?2.5:2)*TAU;
 const prizes=['QUACK!','COINS','HINT','COINS','HAMMER','COINS','SPLAT!','BOMB','COINS','RAINBOW','COINS','LIGHTNING'];
 circle(cx,cy,radius,'#ffbc32','#271235');
 prizes.forEach((prize,i)=>{
  const theta=rotation-Math.PI/2+i*TAU/12;
  c.beginPath();c.moveTo(cx,cy);c.arc(cx,cy,radius-4,theta-TAU/24,theta+TAU/24);c.closePath();
  c.fillStyle=i===0?'#ff4682':i===6?'#a37aff':prize==='COINS'?'#ffd440':'#48e0f5';
  c.fill();c.lineWidth=1.4;c.strokeStyle='#271235';c.stroke();
 });
 function duck(x,y,size,splat){
  const sprite=asset('practice/wheel-comic.webp');
  if(sprite.complete&&sprite.naturalWidth)c.drawImage(sprite,splat?384:0,0,384,384,x-size/2,y-size/2,size,size);
 }
 prizes.forEach((prize,i)=>{
  const angle=rotation-Math.PI/2+i*TAU/12,dx=Math.cos(angle),dy=Math.sin(angle);
  if(i===0||i===6){
   const x=cx+dx*56,y=cy+dy*56;
   duck(cx+dx*30,cy+dy*30,19,i===6);
   box(x-14,y-5,28,10,'#7b1144',null);
   text(i===6?'SPLAT!':'QUACK!',x,y+2,6.5,'#fff');
  }else{
   const n=['HAMMER','SHUFFLE','RAINBOW','TIME','BOMB','LIGHTNING','HINT','LIFE','COINS'].indexOf(prize);
   const sheet=asset('practice/shop-comic-items.webp');
   if(sheet.complete&&sheet.naturalWidth)c.drawImage(sheet,n%4*256,Math.floor(n/4)*256,256,256,cx+dx*45-10,cy+dy*45-10,20,20);
  }
 });
 circle(cx,cy,15,'#f0c170','#b58542');icon('realm-update/pair-pip.webp',cx,cy,15);
 c.fillStyle='#203954';c.beginPath();c.moveTo(cx-9,2);c.lineTo(cx+9,2);c.lineTo(cx,16);c.closePath();c.fill();
 box(154,9,138,28,token?'#acebde':'#ffda7a','#203954');
 text(token?'TOKEN SPIN':'QUEST SPIN',223,28,14);
 duck(223,67,56,lower);
 text(lower?'SPLAT!':'QUACK!',223,110,17,'#a32353');
 text('NO PRIZE',223,129,14,'#a32353');
 text('2 OF 12 GIVE NO PRIZE',223,147,11);
}else if(kind==='TOKEN'){icon('WHEEL',51,70,26);arrow([[89,70],[124,70]]);icon('INVENTORY',161,70,29);arrow([[199,70],[222,70]]);icon('WHEEL',253,70,24);text('SAVED TOKEN → INVENTORY → REPLAY',150,143,10);
}else if(kind==='BUILD'){
 scene(a<.6?'map':'build',a<.6?8:13);
 const stage=Math.min(2,Math.floor(a*2.99));
 text(['FOUNDATION · 4 BUILD STARS','FRAMEWORK · 6 BUILD STARS','FINISH · 10 BUILD STARS'][stage],150,149,11);
}else if(kind==='INVENTORY'){['HAMMER','RAINBOW','LIFE','WHEEL','DISCOVERY','PAIRS'].forEach((k,i)=>{const x=77+(i%3)*73,y=45+Math.floor(i/3)*65;box(x-28,y-26,56,54);icon(k,x,y,23);});text('BOOSTERS & LIVES · TOKENS',150,151,10);
}else if(kind==='SETTINGS'){icon('SETTINGS',48,77,28);for(let i=0;i<2;i++){const y=52+i*53;text(i?'EFFECTS':'MUSIC',176,y-12,11);line(105,y+4,256,y+4,'#a5bcb0',6);circle(lerp(130,220,i?1-a:a),y+4,8,'#dbac4d','#9f7d38');}}
else if(kind==='JOURNAL'){scene(t<2.5?'address':'choices',t<2.5?0:10);text(t<2.5?'OPEN CHOOSE YOUR OWN ADVENTURE':'REVISIT YOUR CHAPTER NOTES',150,148,11);
}else if(kind==='DAILY'){icon('GIFT',95,74,32);arrow([[140,74],[182,74]]);icon('COINS',230,74,24+a*5);if(a>.9)burst(230,74,35);text('CLAIM TODAY’S FREE GIFT',150,148,11);
}else if(kind==='GIFT'){icon('WATCH',65,70,31);arrow([[110,70],[185,70]]);icon('GIFT',235,70,28+a*5);text('COMPLETE THE REQUIRED ADS → CLAIM',150,145,10);
}else{icon('guests/guest-5.webp',54,65,42);box(105,38,170,60);text('TAP TO OPEN',190,70,15);pointer(200,86);text('BACK RETURNS YOU SAFELY',150,144,11);}
}
const examples=[...document.querySelectorAll('.guide-demo')].map(fig=>{const item={fig,canvas:fig.querySelector('canvas'),lesson:fig.closest('details')||fig.closest('[data-bonus-panel]'),kind:fig.dataset.demo,time:0,playing:!reduced.matches,visible:false};const toggle=fig.querySelector('.demo-toggle');function label(){toggle.textContent=item.playing?'Pause animation':'Play animation';toggle.setAttribute('aria-label',(item.playing?'Pause':'Play')+' animation: '+(item.lesson.dataset.title||item.lesson.querySelector('summary').innerText.replace('+','').trim()));}toggle.onclick=()=>{item.playing=!item.playing;label();};fig.querySelector('.demo-replay').onclick=()=>{item.time=0;item.playing=true;label();};label();item.lesson.addEventListener('toggle',()=>{if(item.lesson.open){render(item.canvas,item.kind,item.time);}});return item;});
for(const item of examples){
 if(item.lesson.hasAttribute('data-bonus-panel') && ['WHEEL','SLOTS','FIREFLY'].includes(item.kind)){
  const replay=item.fig.querySelector('.demo-replay');
  item.canvas.addEventListener('click',()=>replay.click());
  item.canvas.style.cursor='pointer';
 }
}
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{const item=examples.find(i=>i.fig===e.target);item.visible=e.isIntersecting;}));examples.forEach(i=>observer.observe(i.fig));
let last=0;function frame(now){const dt=Math.min(.1,(now-last)/1000);last=now;if(!document.hidden)for(const i of examples)if(i.visible&&(i.lesson.open||i.lesson.hasAttribute('data-bonus-panel'))&&!i.lesson.hidden){if(i.playing)i.time+=dt;render(i.canvas,i.kind,i.time);}requestAnimationFrame(frame);}requestAnimationFrame(frame);
reduced.addEventListener('change',()=>{for(const i of examples){i.playing=!reduced.matches;const b=i.fig.querySelector('.demo-toggle');b.textContent=i.playing?'Pause animation':'Play animation';b.setAttribute('aria-label',b.textContent+': '+i.lesson.id);}});
})();

