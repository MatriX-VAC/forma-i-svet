import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import { categories, imageUrl, objectTypes, packages, projects, rubles, steps } from './content'
import type { Project } from './content'

const navigation = [
  ['projects', 'Проекты'], ['services', 'Услуги'], ['process', 'Этапы'],
] as const

function Hero() {
  const image = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const media = matchMedia('(min-width: 900px) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    let frame = 0
    const refresh = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        image.current?.style.setProperty('--offset', media.matches ? `${Math.min(scrollY * 0.09, 36)}px` : '0px')
      })
    }
    window.addEventListener('scroll', refresh, { passive: true })
    media.addEventListener('change', refresh)
    refresh()
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', refresh)
      media.removeEventListener('change', refresh)
    }
  }, [])

  return <section className="hero frame" aria-labelledby="hero-title">
    <div className="hero-copy">
      <p className="eyebrow">Студия интерьерного дизайна</p>
      <h1 id="hero-title">Интерьеры,<br />в которых<br /><em>хочется жить</em></h1>
      <p className="hero-description">Проектируем квартиры, дома и коммерческие пространства. Начинаем с того, как вы хотите в них жить и работать.</p>
      <div className="actions">
        <a href="#projects" className="button primary">Смотреть проекты</a>
        <a href="#calculator" className="button outline">Рассчитать стоимость</a>
      </div>
    </div>
    <figure className="hero-figure">
      <div className="hero-media" ref={image}>
        <picture>
          <source media="(max-width: 700px)" srcSet={imageUrl('hero-small')} width="720" height="600" />
          <img src={imageUrl('hero')} width="1500" height="1000" alt="Солнечная гостиная с арочным окном, льняным диваном и деревянным столом" fetchPriority="high" />
        </picture>
      </div>
      <figcaption>Гостиная с арочным окном</figcaption>
    </figure>
  </section>
}

function Gallery({ project, onClose }: { project: Project; onClose: () => void }) {
  const modal = useRef<HTMLDialogElement>(null)
  const [slide, setSlide] = useState(0)
  const move = (step: number) => setSlide(current => (current + step + project.alts.length) % project.alts.length)

  useLayoutEffect(() => {
    const dialog = modal.current!
    const previousOverflow = document.body.style.overflow
    dialog.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.body.style.overflow = previousOverflow
    }
  }, [])

  function navigate(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      move(event.key === 'ArrowLeft' ? -1 : 1)
    }
  }

  return <dialog className="gallery" aria-labelledby="gallery-title" ref={modal} onKeyDown={navigate} onCancel={event => { event.preventDefault(); onClose() }} onClick={event => { if (event.target === event.currentTarget) onClose() }}>
    <div className="gallery-body">
      <div className="gallery-heading">
        <h2 id="gallery-title">{project.title}</h2>
        <button className="icon-button" autoFocus type="button" aria-label="Закрыть проект" onClick={onClose}>×</button>
      </div>
      <img className="gallery-image" src={imageUrl(`${project.id}-${slide + 1}`)} alt={project.alts[slide]} width="512" height="512" />
      <div className="gallery-controls">
        <button className="icon-button" type="button" aria-label="Предыдущий кадр" onClick={() => move(-1)}>←</button>
        <span aria-live="polite">Кадр {slide + 1} из {project.alts.length}</span>
        <button className="icon-button" type="button" aria-label="Следующий кадр" onClick={() => move(1)}>→</button>
      </div>
      <p className="project-meta">{project.area} м² · {project.style}</p>
      <p>{project.description}</p>
    </div>
  </dialog>
}

type Estimate = {
  object: string
  area: number
  packageName: string
  rate: number
  total: number
}

function CostAndBrief() {
  const [objectId, setObjectId] = useState<string>('apartment')
  const [packageId, setPackageId] = useState<string>('design')
  const [areaInput, setAreaInput] = useState('80')
  const [brief, setBrief] = useState<Estimate | null>(null)
  const [notes, setNotes] = useState('')
  const briefHeading = useRef<HTMLHeadingElement>(null)
  const object = objectTypes.find(option => option.id === objectId)!
  const plan = packages.find(option => option.id === packageId)!
  const area = Number(areaInput)
  const rate = Math.round(plan.rate * object.multiplier)
  const total = Math.round(rate * area)
  const valid = areaInput.trim() !== '' && Number.isFinite(total) && area > 0 && Number.isSafeInteger(total) && total > 0

  const briefText = brief ? [
    'Бриф на дизайн интерьера · Форма и свет',
    '',
    `Объект: ${brief.object}`,
    `Площадь: ${brief.area.toLocaleString('ru-RU')} м²`,
    `Пакет: ${brief.packageName}`,
    `Ставка: ${rubles.format(brief.rate)} / м²`,
    `Ориентировочная стоимость: ${rubles.format(brief.total)}`,
    '',
    notes.trim() ? `Пожелания\n${notes.trim()}` : 'Пожелания не указаны.',
  ].join('\n') : ''

  function transfer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!valid) return
    setBrief({ object: object.label, area, packageName: plan.label, rate, total })
    briefHeading.current?.focus()
    briefHeading.current?.scrollIntoView({ block: 'start' })
  }

  function download() {
    if (!briefText) return
    const url = URL.createObjectURL(new Blob(['\uFEFF', briefText], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'forma-i-svet-brief.txt'
    document.body.append(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return <>
    <section id="calculator" className="calculator">
      <div className="frame split">
        <div><p className="eyebrow">Бюджет проекта</p><h2>Рассчитать<br />стоимость</h2><p>Выберите объект и пакет. Смета уточняется после знакомства с объектом и задачей.</p></div>
        <form className="estimate" onSubmit={transfer}>
          <label>Тип объекта<select value={objectId} onChange={event => setObjectId(event.target.value)}>{objectTypes.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
          <label>Площадь, м²<input type="number" inputMode="decimal" step="any" required value={areaInput} aria-invalid={!valid} aria-describedby="area-hint" onChange={event => setAreaInput(event.target.value)} /></label>
          <p id="area-hint" className={valid ? 'field-hint' : 'field-hint error'}>{areaInput === '' ? 'Укажите площадь объекта.' : valid ? 'Укажите общую площадь объекта.' : area <= 0 ? 'Площадь должна быть больше нуля.' : 'Для этой площади не удалось рассчитать стоимость.'}</p>
          <label>Пакет услуг<select value={packageId} onChange={event => setPackageId(event.target.value)}>{packages.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
          <div className="estimate-result">
            <div>Ориентировочная стоимость<small>Ставка {rubles.format(rate)} / м²</small></div>
            <output aria-live="polite">{valid ? rubles.format(total) : '—'}</output>
          </div>
          <button className="button primary" disabled={!valid}>Перенести в бриф</button>
        </form>
      </div>
    </section>
    <section id="brief" className="section frame split">
      <div><p className="eyebrow">Подготовка к проекту</p><h2 tabIndex={-1} ref={briefHeading}>Бриф на дизайн</h2><p>Сохраните параметры и пожелания в текстовый файл. Заполненный бриф остаётся в вашем браузере до скачивания.</p></div>
      <div className="brief-fields">
        <label>Пожелания<textarea rows={4} maxLength={5000} value={notes} onChange={event => setNotes(event.target.value)} placeholder="Например, нужна кухня-гостиная и место для работы" /></label>
        <h3>Предпросмотр брифа</h3>
        {brief ? <pre>{briefText}</pre> : <p className="brief-empty">Перенесите параметры из <a href="#calculator">калькулятора</a>, чтобы собрать бриф.</p>}
        <button className="button primary" type="button" disabled={!brief} onClick={download}>Скачать бриф</button>
      </div>
    </section>
  </>
}

export default function App() {
  const [navOpen, setNavOpen] = useState(false)
  const [filter, setFilter] = useState<typeof categories[number]['id']>('all')
  const [activeProject, setActiveProject] = useState<Project | null>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const openingCard = useRef<HTMLButtonElement>(null)
  const filtered = projects.filter(project => filter === 'all' || project.type === filter)

  useEffect(() => {
    if (!navOpen) return
    const closeMenu = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setNavOpen(false)
      menuButton.current?.focus()
    }
    window.addEventListener('keydown', closeMenu)
    return () => window.removeEventListener('keydown', closeMenu)
  }, [navOpen])

  function closeGallery() {
    setActiveProject(null)
    requestAnimationFrame(() => openingCard.current?.focus({ preventScroll: true }))
  }

  return <>
    <a className="skip" href="#main">Перейти к содержанию</a>
    <header className="header">
      <div className="frame header-inner">
        <a href="#top" className="wordmark" onClick={() => setNavOpen(false)}><img src={`${import.meta.env.BASE_URL}icon.svg`} width="33" height="33" alt="" />Форма и свет</a>
        <button ref={menuButton} type="button" className="menu-toggle" aria-expanded={navOpen} aria-controls="navigation" onClick={() => setNavOpen(!navOpen)}>{navOpen ? 'Закрыть' : 'Меню'}</button>
        <nav id="navigation" className={navOpen ? 'nav open' : 'nav'} aria-label="Основное меню">
          {navigation.map(([id, name]) => <a key={id} href={`#${id}`} onClick={() => setNavOpen(false)}>{name}</a>)}
          <a className="mobile-cost" href="#calculator" onClick={() => setNavOpen(false)}>Рассчитать стоимость</a>
        </nav>
        <a className="header-cost" href="#calculator">Рассчитать стоимость</a>
      </div>
    </header>
    <main id="main">
      <div id="top"><Hero /></div>
      <section id="projects" className="section frame">
        <div className="section-head">
          <div><p className="eyebrow">Портфолио студии</p><h2>Избранные проекты</h2></div>
          <div className="filters" role="group" aria-label="Тип проекта">
            {categories.map(category => <button key={category.id} type="button" aria-pressed={filter === category.id} onClick={() => setFilter(category.id)}>{category.label}</button>)}
          </div>
        </div>
        <p className="sr-only" aria-live="polite">Проектов в подборке: {filtered.length}</p>
        <div className="project-grid" key={filter}>
          {filtered.map(project => <article key={project.id}>
            <button type="button" className="project-card" aria-haspopup="dialog" onClick={event => { openingCard.current = event.currentTarget; setActiveProject(project) }}>
              <div className="card-image"><img loading="lazy" decoding="async" src={imageUrl(`${project.id}-1`)} width="512" height="512" alt={project.alts[0]} /></div>
              <div className="card-caption"><div><h3>{project.title}</h3><p>{objectTypes.find(item => item.id === project.type)?.label} · {project.area} м²</p></div><span aria-hidden="true" className="card-plus">+</span></div>
            </button>
          </article>)}
        </div>
      </section>
      <section id="services" className="services">
        <div className="frame section">
          <p className="eyebrow">Услуги</p><h2>Пакеты услуг</h2>
          <div className="service-grid">{packages.map(item => <article key={item.id}>
            <h3>{item.label}</h3><p>{item.description}</p><span>От {rubles.format(item.rate)} / м²</span>
          </article>)}</div>
        </div>
      </section>
      <section id="process" className="section frame split">
        <div><p className="eyebrow">Как мы работаем</p><h2>От идеи<br />до ремонта</h2><p>Учитываем привычки, дневной свет и материалы, которые будут уместны каждый день.</p></div>
        <ol className="steps">{steps.map(step => <li key={step.title}><div><h3>{step.title}</h3><p>{step.description}</p></div></li>)}</ol>
      </section>
      <CostAndBrief />
    </main>
    <footer className="footer">
      <div className="frame footer-inner"><a className="wordmark" href="#top">Форма и свет</a><p>Студия вымышленная. Сайт создан для портфолио MatriX-VAC.</p></div>
    </footer>
    {activeProject && <Gallery project={activeProject} onClose={closeGallery} />}
  </>
}
