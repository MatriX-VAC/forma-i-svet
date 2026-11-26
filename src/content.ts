export const categories = [
  { id: 'all', label: 'Все' },
  { id: 'apartment', label: 'Квартиры' },
  { id: 'house', label: 'Дома' },
  { id: 'commercial', label: 'Коммерческие' },
] as const

export const objectTypes = [
  { id: 'apartment', label: 'Квартира', multiplier: 1 },
  { id: 'house', label: 'Дом', multiplier: 1.12 },
  { id: 'commercial', label: 'Коммерческое пространство', multiplier: 1.2 },
] as const

export const packages = [
  { id: 'layout', label: 'Планировка', rate: 1200, description: 'Обмерный план, варианты зонирования и схема расстановки мебели.' },
  { id: 'design', label: 'Дизайн-проект', rate: 3500, description: 'Планировка, концепция, визуализации, рабочие чертежи и подбор материалов.' },
  { id: 'support', label: 'Проект с сопровождением', rate: 4900, description: 'Полный дизайн-проект, консультации для подрядчиков и выезды на объект.' },
] as const

export const steps = [
  { title: 'Знакомимся', description: 'Обсуждаем привычки, задачи, бюджет и сроки.' },
  { title: 'Проектируем', description: 'Ищем планировку, собираем материалы и световые сценарии.' },
  { title: 'Готовим к ремонту', description: 'Уточняем детали, передаём чертежи и спецификации.' },
  { title: 'Сопровождаем', description: 'На этапе ремонта помогаем сверять решения с проектом.' },
]

export type Project = {
  id: string
  title: string
  type: typeof objectTypes[number]['id']
  area: number
  style: string
  description: string
  alts: readonly [string, string]
}

export const projects: Project[] = [
  { id: 'quiet', title: 'Тихая квартира', type: 'apartment', area: 82, style: 'Мягкий минимализм', description: 'Пространство для неспешных утр. В гостиной свет проходит через полупрозрачные шторы, а оливковая обивка выделяется на фоне молочных стен.', alts: ['Светлая гостиная с оливковым креслом у окна', 'Оливковая обивка и светлый лён крупным планом'] },
  { id: 'garden', title: 'Дом у сада', type: 'house', area: 164, style: 'Природный модернизм', description: 'Кухня и столовая обращены в сад. Дуб объединяет рабочую зону и семейный стол, а большое остекление открывает вид на зелень.', alts: ['Дубовая кухня загородного дома с видом в сад', 'Деревянный кухонный остров у окна'] },
  { id: 'clay', title: 'Глина и кофе', type: 'commercial', area: 68, style: 'Тёплый современный', description: 'Кофейня с терракотовой палитрой. Выразительная стойка видна со входа, а свет над ней подчёркивает фактуру керамики.', alts: ['Терракотовая кофейня с подвесными светильниками', 'Чашки эспрессо на керамической стойке'] },
  { id: 'blue', title: 'Синий час', type: 'apartment', area: 57, style: 'Современная классика', description: 'Обволакивающий синий смягчён светлым ясенем и рассеянным светом. У кровати предусмотрено локальное освещение для чтения.', alts: ['Сине-серая спальня со светлым деревянным изголовьем', 'Небольшое бра над деревянной прикроватной тумбой'] },
  { id: 'stone', title: 'Дом из камня', type: 'house', area: 206, style: 'Рустикальный минимализм', description: 'Камин собирает вокруг себя гостиную. Шероховатый камень, приглушённые оттенки земли и натуральный текстиль задают характер дому.', alts: ['Загородная гостиная с каменным камином', 'Крупный план кладки и очага'] },
  { id: 'shelf', title: 'Полка', type: 'commercial', area: 46, style: 'Галерейный минимализм', description: 'Камерный шоурум керамики. Открытые полки в шалфейном цвете и штукатурные подиумы оставляют изделиям достаточно пространства.', alts: ['Шоурум керамики с шалфейными стеллажами', 'Авторская керамика на открытой полке'] },
]

export const imageUrl = (name: string) => `${import.meta.env.BASE_URL}images/${name}.webp`
export const rubles = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
})
