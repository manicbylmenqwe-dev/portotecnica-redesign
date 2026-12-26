import type { Category } from '../types';

export const CATEGORIES: Category[] = [
  {
    id: 'avd',
    sourceId: 110,
    name: 'Мойки высокого давления',
    shortName: 'АВД и мойки',
    description:
      'Профессиональные аппараты без нагрева и с нагревом воды, стационарные моноблоки на раме, бензиновые АВД и генераторы горячей воды.',
    subcategories: [
      'Мойки без нагрева воды',
      'Мойки с нагревом воды',
      'Профессиональные стационарные мойки',
      'Автономные бензиновые мойки',
      'Генераторы горячей воды',
    ],
    featuredImage: `${import.meta.env.BASE_URL}images/products/p1314.jpg`,
    productCountLabel: '12 моделей в подборке',
    iconName: 'droplets',
    hasLocalProducts: true,
  },
  {
    id: 'vacuums',
    sourceId: 193,
    name: 'Пылесосы и водососы',
    shortName: 'Пылесосы',
    description:
      'Одно-, двух- и трёхтурбинные пылеводососы Soteco и Zero с баками из нержавеющей стали, экстракторы для химчистки и аппараты для МСО.',
    subcategories: [
      '1-турбинные',
      '2-турбинные',
      '3-турбинные',
      'Моющие пылесосы химчистки',
    ],
    featuredImage: `${import.meta.env.BASE_URL}images/products/p1419.jpg`,
    productCountLabel: '6 моделей в подборке',
    iconName: 'wind',
    hasLocalProducts: true,
  },
  {
    id: 'scrubbers',
    sourceId: 178,
    name: 'Поломоечные машины',
    shortName: 'Поломоечные',
    description:
      'Кабельные и аккумуляторные поломоечные машины IPC Gansow, Portotecnica и Velargos с гелевыми и литиевыми АКБ для коммерческих площадей.',
    subcategories: [
      'Поломоечные машины IPC Portotecnica',
      'Поломоечные машины Velargos',
    ],
    featuredImage: `${import.meta.env.BASE_URL}images/products/p3754.jpg`,
    productCountLabel: '4 модели в подборке',
    iconName: 'sparkles',
    hasLocalProducts: true,
  },
  {
    id: 'sweepers',
    sourceId: 278,
    name: 'Подметальные машины',
    shortName: 'Подметальные',
    description:
      'Механические и литиевые аккумуляторные подметальные машины TOR и Velargos для складов, паркингов, тротуаров и производственных цехов.',
    subcategories: [
      'Аккумуляторные подметальные',
      'Механические с фильтром',
      'Компактные уличные',
    ],
    featuredImage: `${import.meta.env.BASE_URL}images/products/p3912.jpg`,
    productCountLabel: '3 модели в подборке',
    iconName: 'brush',
    hasLocalProducts: true,
  },
  {
    id: 'steam',
    sourceId: 127,
    name: 'Парогенераторы',
    shortName: 'Парогенераторы',
    description:
      'Электрические пароочистители и аппараты 3-в-1 (пар, пылесос, экстрактор) Comet и GV для санитарной обработки и детейлинга салонов.',
    subcategories: [
      'Профессиональные парогенераторы',
      'Парогенераторы с пылесосом',
      'Аппараты для детейлинга',
    ],
    featuredImage: `${import.meta.env.BASE_URL}images/products/p4037.jpg`,
    productCountLabel: '3 модели в подборке',
    iconName: 'flame',
    hasLocalProducts: true,
  },
  {
    id: 'foam',
    sourceId: 261,
    name: 'Бесконтактная мойка и пеногенераторы',
    shortName: 'Пеногенераторы',
    description:
      'Пневматические баки из нержавеющей стали AISI 304 объёмом 40 и 100 л, ручные помповые пенораспылители, дозатроны и пенопистолеты.',
    subcategories: [
      'Пеногенераторы',
      'Ручные пенораспылители',
    ],
    featuredImage: `${import.meta.env.BASE_URL}images/products/p4083.jpg`,
    productCountLabel: '3 модели в подборке',
    iconName: 'waves',
    hasLocalProducts: true,
  },
  {
    id: 'parts',
    sourceId: 255,
    name: 'Помпы, шланги и запчасти',
    shortName: 'Запчасти и шланги',
    description:
      'Плунжерные насосы высокого давления, двухоплёточные рукава ВД 2SC-08, электродвигатели, регуляторы давления, пистолеты и ремкомплекты.',
    subcategories: [
      'Помпы высокого давления',
      'Шланги высокого давления',
    ],
    featuredImage: `${import.meta.env.BASE_URL}images/products/p2928.jpg`,
    productCountLabel: '2 позиции в подборке',
    iconName: 'wrench',
    hasLocalProducts: true,
  },
  {
    id: 'chemicals',
    sourceId: 198,
    name: 'Химические средства',
    shortName: 'Автохимия',
    description:
      'Концентраты для бесконтактной мойки Daerg Rus, жидкий воск Cid Lines, составы для салона, двигателя, дисков и моющих пылесосов.',
    subcategories: [
      'Автохимия различного назначения',
      'Жидкий воск для ухода за кузовом',
    ],
    featuredImage: `${import.meta.env.BASE_URL}images/products/p3869.jpg`,
    productCountLabel: '2 позиции в подборке',
    iconName: 'flask',
    hasLocalProducts: true,
  },
  {
    id: 'food',
    sourceId: 279,
    name: 'Пищевое производство',
    shortName: 'Пищепром',
    description:
      'АВД с корпусом и рукавами для пищевой промышленности, пенные станции и моющие пистолеты по санитарным нормам цехов.',
    subcategories: [
      'Пенные станции',
      'Моющие пистолеты',
      'АВД для пищевых цехов',
      'Шланги среднего давления',
    ],
    featuredImage: `${import.meta.env.BASE_URL}images/products/p2126.jpg`,
    productCountLabel: 'Поставка под проект',
    iconName: 'shield',
    hasLocalProducts: false,
  },
  {
    id: 'recycling',
    sourceId: 115,
    name: 'Очистные сооружения УКО',
    shortName: 'Очистные УКО',
    description:
      'Собственное производство ООО «Порто Техника»: замкнутый цикл водооборота для автомоек, отстойники, фильтрующие модули и комплектующие.',
    subcategories: [
      'Очистные сооружения УКО',
      'Отстойники для автомоек',
      'Комплектующие для очистных систем',
    ],
    featuredImage: `${import.meta.env.BASE_URL}images/service-bay.jpg`,
    productCountLabel: 'Собственное производство',
    iconName: 'recycle',
    hasLocalProducts: false,
  },
  {
    id: 'turnkey',
    sourceId: 217,
    name: 'Автомойки под ключ и АЗС',
    shortName: 'Проекты под ключ',
    description:
      'Проектирование и комплектация постов самообслуживания, автомоечных комплексов, осушителей, консолей, барабанов и постов подкачки шин для АЗС.',
    subcategories: [
      'Мойка самообслуживания',
      'Готовый автомоечный комплекс АК',
      'Посты подкачки шин',
      'Оборудование для АЗС',
    ],
    featuredImage: `${import.meta.env.BASE_URL}images/hero-ipc.jpg`,
    productCountLabel: 'Инженерный расчёт',
    iconName: 'building',
    hasLocalProducts: false,
  },
];

export const HOME_PRIMARY_CATEGORIES = CATEGORIES.slice(0, 8);
