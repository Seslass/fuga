import Cup from './Cup';
import Brand from './Brand';
import { Countdown } from './Extras';
export default function Intro({ settings }) {
  return <>
    <section className="hero" id="top">
      <div className="title par" data-d=".35"><Brand /></div>
      <div className="stage"><Cup src={settings.cup_url} /></div>
      {[[12, 70, 26, 0], [68, 44, 38, -9], [80, 30, 31, -20], [30, 52, 45, -30], [55, 90, 22, -4]].map(([top, size, time, delay]) =>
        <img key={top} className="swim" src="/assets/fish.webp" alt="" style={{ top: top + '%', width: size, animationDuration: time + 's', animationDelay: delay + 's' }} />)}
      <div className="lead"><p>Главная премия Фублерни. Выбираем тех, кто сделал этот год.</p><a className="btn" href="#vote">Голосовать</a></div>
    </section>
    <div className="marquee" aria-hidden="true"><div>{'Фуга Босс ✦ Мем года ✦ Проект года ✦ Завоз года ✦ '.repeat(6)}</div></div>
    <Countdown to={settings.ends_at} />
    <section id="about" className="about reveal"><h2>Свои выбирают своих</h2><p>Фублерня объединяет геев, фурри, творческих людей и всех, кому с ними хорошо. Один участник, один голос в каждой номинации.</p></section>
  </>;
}
