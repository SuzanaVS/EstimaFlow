import { NavLink } from 'react-router-dom'
import Typewriter from '../components/Typewriter.jsx'
import { useI18n } from '../i18n/I18nContext.jsx'

export default function Home(){
  const { t } = useI18n()

  return (
    <>
      {/* HERO */}
      <header className="hero" style={{ paddingTop: 120, textAlign: 'center' }}>
        <div className="container">
          <h1 style={{ fontFamily: 'Dramaturgo', fontSize: 'clamp(36px,4.4vw,56px)' }}>
            <Typewriter text={t('hero.welcome')} />
          </h1>
          <p style={{ marginTop: 12 }}>{t('hero.subtitle')}</p>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 18 }}>
            <NavLink className="btn btn-primary" to="/login">
              {t('hero.ctaStart')}
            </NavLink>
            <a className="btn btn-outline" href="#sobre">
              {t('hero.ctaMore')}
            </a>
          </div>

          {/* preview flip cards */}
          <div className="cards" style={{ marginTop: 24 }}>
            <Flip title={t('preview.card1.title')} desc={t('preview.card1.desc')} />
            <Flip title={t('preview.card2.title')} desc={t('preview.card2.desc')} />
            <Flip title={t('preview.card3.title')} desc={t('preview.card3.desc')} />
          </div>
        </div>
      </header>

      <main style={{ textAlign: 'center' }}>
        {/* === O QUE É O ESTIMAFLOW === */}
        <section id="sobre" className="section">
          <div className="container">
            <h2>{t('about.title')}</h2>
            <p>{t('about.text')}</p>

            <div className="showcase">
              <ShowcaseTile
                title={t('showcase.estimation.title')}
                desc={t('showcase.estimation.desc')}
                img="/user_story.png"
                variant="float"
              />
              <ShowcaseTile
                title={t('showcase.cards.title')}
                desc={t('showcase.cards.desc')}
                img="/estima_desenho.png"
                variant="bob"
              />
              <ShowcaseTile
                title={t('showcase.meet.title')}
                desc={t('showcase.meet.desc')}
                img="/reuniao.png"
                variant="float"
              />
            </div>
          </div>
        </section>

        {/* === POR QUE É DIFERENTE === */}
        <section id="diferenciais" className="section">
          <div className="container">
            <h2>{t('features.title')}</h2>
            <div className="cards wobble">
              <div className="card">
                <h3>{t('features.c1')}</h3>
                <p>{t('features.c1d')}</p>
              </div>
              <div className="card">
                <h3>{t('features.c2')}</h3>
                <p>{t('features.c2d')}</p>
              </div>
              <div className="card">
                <h3>{t('features.c3')}</h3>
                <p>{t('features.c3d')}</p>
              </div>
            </div>
          </div>
        </section>

        {/* === DESENVOLVEDORA === */}
        <section id="dev" className="section">
          <div className="container">
            <h2>{t('dev.title')}</h2>
            <DeveloperCarousel images={[
              '/Suzana.jpg',
              '/Suzana_apresentando.jpg',
              '/Suzana_apresentando2.jpg',
              '/Suzana_dev.jpg',
              '/Suzana_falando.jpg',
              '/Suzana_if.jpg'
            ]} />
            <p style={{ marginTop: 12 }}>{t('dev.text')}</p>
          </div>
        </section>
      </main>
    </>
  )
}

/* ====== COMPONENTES INTERNOS ====== */
function Flip({ title, desc }){
  return (
    <div className="flip">
      <div className="flip-inner">
        <div className="flip-front center">
          <h3>{title}</h3>
        </div>
        <div className="flip-back center">
          <p style={{ margin: 0 }}>{desc}</p>
        </div>
      </div>
    </div>
  )
}

function ShowcaseTile({ title, desc, img, variant = 'float' }) {
  const safeSrc = (img || '').replace(/^\/public\//, '/')
  const fallback =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(`
      <svg xmlns='http://www.w3.org/2000/svg' width='600' height='360'>
        <defs>
          <linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
            <stop offset='0%' stop-color='#E9D7FA'/>
            <stop offset='100%' stop-color='#CFD2FF'/>
          </linearGradient>
        </defs>
        <rect width='100%' height='100%' fill='url(#g)'/>
        <text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle'
              fill='#3A2C5C' font-size='20' font-family='Arial'>
          imagem não encontrada
        </text>
      </svg>`)
  return (
    <article className={`tile ${variant}`}>
      <figure className="tile-media">
        <img src={safeSrc} alt={title} onError={(e) => { e.currentTarget.src = fallback }} />
      </figure>
      <h3>{title}</h3>
      <p>{desc}</p>
    </article>
  )
}

function DeveloperCarousel({ images = [] }){
  const loop = [...images, ...images]
  return (
    <div className="carousel">
      <div className="carousel-track">
        {loop.map((src, i) => (
          <img key={i} src={src} alt={`Suzana ${i + 1}`} />
        ))}
      </div>
    </div>
  )
}
