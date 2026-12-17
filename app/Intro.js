export default function Intro() {
  return <>
<section className="hero" id="top">
 <img className="float" data-d="-.25" style={{left:'4%',top:'18%',width:'110px'}} src="/assets/coral.png" alt="" />
 <img className="float" data-d=".35" style={{left:'42%',top:'10%',width:'70px'}} src="/assets/spiral_shell.png" alt="" />
 <img className="float" data-d="-.4" style={{right:'5%',top:'70%',width:'120px'}} src="/assets/tropical_fish.png" alt="" />
 <img className="float px" data-d=".5" style={{left:'9%',top:'76%',width:'80px'}} src="/assets/fish.webp" alt="" />
 <div className="intro"><h1><img src="/assets/logo.webp" alt="ФУГА 2026" /></h1><p>Главная премия Фублерни. Сорок очень разных людей, один золотой иглобрюх и год, который есть что вспомнить.</p><a className="btn" href="#vote">Голосовать</a></div>
 <div className="cup"><img src="/assets/trophy.webp" alt="Статуэтка ФУГА 2026: золотой иглобрюх" /></div>
</section>
<section id="about" className="about"><h2>Свои выбирают своих</h2><p>Фублерня объединяет геев, фурри, творческих людей и всех, кому с ними хорошо. В конце года мы вспоминаем тех, кто делал его ярким. Премия шуточная и дружеская.</p>
<ol><li><b>Зарегистрируйся</b>Вход нужен, чтобы у каждого был один голос.</li><li><b>Выбери номинантов</b>По одному в каждой номинации, голос можно поменять.</li><li><b>Жди финал</b>Победителей объявим на церемонии.</li></ol></section>
  </>;
}
