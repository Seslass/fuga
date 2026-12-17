const CATS=[
[1,'Фуга Босс','crown','Самый влиятельный, яркий и выдающийся человек года. Главный титул премии.'],
[2,'Фуга Герл','gem_stone','Главная девушка Фублерни.'],
[3,'Старый года','old','Самый старый ворчун, который не выглядит на свой возраст.'],
[4,'Главный фанат Пятёрки','glowing_star','Самый преданный фанат 5opka.'],
[5,'Фембой года','red_heart','Главный фембой Фублерни.'],
[6,'Фурри года','paw_prints','Самый выдающийся фурри.'],
[7,'Гей года','rainbow','Главный представитель номинации.'],
[8,'Главный главарь','fire','Самый влиятельный человек в движухах Фублерни.'],
[9,'Захар года','broken_heart','Специальная номинация, посвящённая Захару и его обиженности.'],
[10,'Проект года','rocket','Лучший проект участников Фублерни.'],
[11,'Программист года','laptop','Самый выдающийся программист.'],
[12,'Мем года','framed_picture','Самая смешная картинка года.'],
[13,'Человек-мем года','clown_face','Главный источник мемов.'],
[14,'Завоз года','party_popper','Главный прикол этого года.'],
[15,'Душа Фублерни','sparkles','Тот, с кем всем тепло и весело.']];
const $=s=>document.querySelector(s),cfg=window.FUGA||{};
const db=cfg.url&&window.supabase?supabase.createClient(cfg.url,cfg.key):null;
// Демо-номинанты, пока Supabase не подключён
const demo=c=>['A','B','C'].map((l,i)=>({id:c*10+i,name:'Номинант '+l}));
let user=null,votes={},current;
const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e.t);e.t=setTimeout(()=>e.classList.remove('on'),3000)};

async function load(){
  votes={};
  if(!db){try{votes=JSON.parse(localStorage.fuga||'{}')}catch{}}
  else if(user){const{data,error}=await db.from('votes').select('category_id,nominee_id');if(error)toast('Не удалось загрузить голоса. Обнови страницу.');data?.forEach(v=>votes[v.category_id]=v.nominee_id)}
  render();
}
function render(){
  $('#grid').innerHTML=CATS.map(([id,n,i,d])=>`<button class="card ${id==1?'boss':''}" data-id="${id}"><img src="assets/${i}.png" alt=""><span><b>${n}</b>${d}<em>${votes[id]?'✓ Голос принят':'Выбрать номинанта'}</em></span></button>`).join('');
  $('#progress').textContent=`Ты проголосовал в ${Object.keys(votes).length} из ${CATS.length} номинаций`+(db?'':' (демо-режим)');
}
async function openBallot(id){
  if(db&&!user)return $('#auth').showModal();
  current=CATS.find(c=>c[0]==id);
  let list=demo(id);
  if(db){const{data,error}=await db.from('nominees').select('id,name').eq('category_id',id).order('name');if(error)return toast('Номинанты не загрузились. Попробуй ещё раз.');list=data}
  $('#bName').textContent=current[1];$('#bDesc').textContent=current[3];$('#bIcon').src=`assets/${current[2]}.png`;
  const box=$('#nominees');box.textContent=list.length?'':'Номинантов скоро добавим.';
  list.forEach(n=>{const b=document.createElement('button');b.textContent=n.name;b.setAttribute('aria-pressed',votes[id]==n.id);b.onclick=e=>vote(n.id,e);box.append(b)});
  $('#ballot').showModal();
}
async function vote(nominee,e){
  const c=current[0],{clientX:x,clientY:y}=e;
  if(db){const{error}=await db.from('votes').upsert({user_id:user.id,category_id:c,nominee_id:nominee});if(error)return toast('Голос не принят. Проверь, есть ли твоя почта в списке участников.')}
  votes[c]=nominee;if(!db)try{localStorage.fuga=JSON.stringify(votes)}catch{}
  $('#ballot').close();render();toast('Голос принят');burst(x,y);
}
function burst(x,y){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  for(let i=0;i<18;i++){const f=new Image();f.src='assets/'+['fish.webp','sparkles.png','bubbles.png'][i%3];f.className='burst';f.style.left=x+'px';f.style.top=y+'px';document.body.append(f);
  f.animate([{transform:'scale(.3)',opacity:1},{transform:`translate(${Math.random()*400-200}px,${Math.random()*-300}px) rotate(${Math.random()*360}deg)`,opacity:0}],{duration:1100,easing:'cubic-bezier(.2,.7,.3,1)'}).onfinish=()=>f.remove()}
}
$('#grid').onclick=e=>{const c=e.target.closest('.card');if(c)openBallot(c.dataset.id)};
document.querySelectorAll('.x').forEach(b=>b.onclick=()=>b.parentElement.close());
$('#authBtn').onclick=()=>{if(user)return db.auth.signOut();if(!db)return toast('Вход заработает после подключения Supabase');$('#auth').showModal()};
$('form').onsubmit=async e=>{e.preventDefault();if(!db)return;
  const d=Object.fromEntries(new FormData(e.target)),up=e.submitter?.value=='up';
  const{error}=await db.auth[up?'signUp':'signInWithPassword'](d);
  $('#msg').textContent=error?'Не получилось: '+error.message:up?'Проверь почту и подтверди регистрацию.':'';
  if(!error&&!up)$('#auth').close()};
db?.auth.onAuthStateChange((_,s)=>{user=s?.user||null;$('#authBtn').textContent=user?'Выйти':'Войти';setTimeout(load)});
load();

// Параллакс и наклон
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(!still){
addEventListener('scroll',()=>document.querySelectorAll('.float').forEach(f=>f.style.setProperty('--y',scrollY*f.dataset.d+'px')),{passive:true});
addEventListener('pointermove',e=>{const c=$('.cup img');c.style.setProperty('--ry',(e.clientX/innerWidth-.5)*24+'deg');c.style.setProperty('--rx',(.5-e.clientY/innerHeight)*12+'deg');
 document.querySelectorAll('.card').forEach(k=>{const r=k.getBoundingClientRect(),on=k.contains(e.target),m=k.classList.contains('boss')?3:10;k.style.setProperty('--ry',on?((e.clientX-r.left)/r.width-.5)*m+'deg':'0deg');k.style.setProperty('--rx',on?(.5-(e.clientY-r.top)/r.height)*m+'deg':'0deg')})});
// Пузыри
const cv=$('#sea'),g=cv.getContext('2d'),img=new Image();img.src='assets/bubbles.png';
const size=()=>{cv.width=innerWidth;cv.height=innerHeight};size();addEventListener('resize',size);
const B=Array.from({length:18},()=>({x:Math.random(),y:Math.random(),s:12+Math.random()*34,v:.0004+Math.random()*.001}));
(function tick(t=0){g.clearRect(0,0,cv.width,cv.height);g.globalAlpha=.55;B.forEach(b=>{b.y-=b.v;if(b.y<-.1){b.y=1.1;b.x=Math.random()}g.drawImage(img,b.x*cv.width+Math.sin(t/900+b.s)*14,b.y*cv.height,b.s,b.s)});requestAnimationFrame(tick)})();
}
