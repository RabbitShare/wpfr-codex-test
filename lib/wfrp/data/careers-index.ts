import type {
  CareerClassData,
  CareerClassId,
  CareerId,
  CareerIndexData,
  SpeciesId,
} from "@/lib/wfrp/types"

export const CAREER_CLASSES: Record<CareerClassId, CareerClassData> = {
  burghers: {
    id: "burghers",
    label: "Бюргеры",
    description:
      "Законопослушные городские жители, ремесленники, торговцы и служащие Империи.",
  },
  warriors: {
    id: "warriors",
    label: "Воины",
    description:
      "Профессиональные бойцы, солдаты, храмовые воители и те, кто выживает силой оружия.",
  },
  academics: {
    id: "academics",
    label: "Книгочеи",
    description:
      "Ум, образование и знания позволяют этим героям зарабатывать на жизнь и влиять на мир.",
  },
  peasants: {
    id: "peasants",
    label: "Крестьяне",
    description:
      "Трудяги с деревенских дорог, из лесов, шахт и приграничных земель.",
  },
  courtiers: {
    id: "courtiers",
    label: "Придворные",
    description:
      "Дворяне, советники, художники и прочие участники политической игры.",
  },
  riverfolk: {
    id: "riverfolk",
    label: "Речники",
    description:
      "Люди воды и берегов: лодочники, контрабандисты и стража на великих реках.",
  },
  rangers: {
    id: "rangers",
    label: "Странники",
    description:
      "Те, кто привык жить в дороге, в пыли трактов, караванов и охотничьих троп.",
  },
  rogues: {
    id: "rogues",
    label: "Шельмы",
    description:
      "Мошенники, воры, ведьмы и прочие обитатели тёмной стороны городских улиц.",
  },
}

function career(
  id: CareerId,
  classId: CareerClassId,
  label: string,
  availableTo: SpeciesId[],
  description: string
): CareerIndexData {
  return { id, classId, label, availableTo, description }
}

export const CAREERS: Record<CareerId, CareerIndexData> = {
  agitator: career(
    "agitator",
    "burghers",
    "Агитатор",
    ["human", "dwarf", "halfling"],
    "Глашатай волнений, памфлетист и подстрекатель толпы."
  ),
  "city-watch": career(
    "city-watch",
    "burghers",
    "Городской стражник",
    ["human", "dwarf", "halfling", "high-elf"],
    "Служитель порядка на улицах и у ворот городов Империи."
  ),
  townsman: career(
    "townsman",
    "burghers",
    "Горожанин",
    ["human", "dwarf", "halfling", "high-elf"],
    "Обычный житель города, знающий его уклад, слухи и законы."
  ),
  "rat-catcher": career(
    "rat-catcher",
    "burghers",
    "Крысолов",
    ["human", "dwarf", "halfling"],
    "Борец с крысами, тварями из подземелий и прочими городскими бедами."
  ),
  merchant: career(
    "merchant",
    "burghers",
    "Купец",
    ["human", "dwarf", "halfling", "high-elf"],
    "Торговец, умеющий считать прибыль и находить выгоду почти в любой сделке."
  ),
  beggar: career(
    "beggar",
    "burghers",
    "Попрошайка",
    ["human", "dwarf", "halfling"],
    "Нищий, для которого улица давно стала и домом, и ремеслом."
  ),
  artisan: career(
    "artisan",
    "burghers",
    "Ремесленник",
    ["human", "dwarf", "halfling", "high-elf", "wood-elf"],
    "Мастер ручного труда, ценящий качество, инструменты и славу своего дела."
  ),
  investigator: career(
    "investigator",
    "burghers",
    "Следователь",
    ["human", "dwarf", "halfling", "high-elf"],
    "Человек, привыкший искать улики, свидетелей и неудобные истины."
  ),
  gladiator: career(
    "gladiator",
    "warriors",
    "Гладиатор",
    ["human", "dwarf", "halfling", "high-elf", "wood-elf"],
    "Боец арены, живущий за счёт зрелища, крови и собственной свирепости."
  ),
  "warrior-priest": career(
    "warrior-priest",
    "warriors",
    "Жрец-воин",
    ["human"],
    "Фанатичный служитель божества, несущий веру огнём и сталью."
  ),
  cavalryman: career(
    "cavalryman",
    "warriors",
    "Кавалерист",
    ["human", "high-elf", "wood-elf"],
    "Всадник, привыкший решать исход боя скоростью и натиском."
  ),
  "pit-fighter": career(
    "pit-fighter",
    "warriors",
    "Негодяй",
    ["human", "dwarf", "high-elf"],
    "Грубый боец подворотен и бойцовых ям, умеющий ломать кости ради выгоды."
  ),
  guard: career(
    "guard",
    "warriors",
    "Охранник",
    ["human", "dwarf", "halfling", "high-elf", "wood-elf"],
    "Телохранитель, караульный и тот, кому доверяют безопасность людей и мест."
  ),
  knight: career(
    "knight",
    "warriors",
    "Рыцарь",
    ["human", "high-elf", "wood-elf"],
    "Благородный воин в доспехах, связанный честью, клятвами и положением."
  ),
  soldier: career(
    "soldier",
    "warriors",
    "Солдат",
    ["human", "dwarf", "halfling", "high-elf", "wood-elf"],
    "Рядовой воин, обученный строю, лагерной жизни и суровой дисциплине."
  ),
  "monster-hunter": career(
    "monster-hunter",
    "warriors",
    "Убийца чудовищ",
    ["dwarf"],
    "Одержимый охотой на порождений тьмы специалист по страшной добыче."
  ),
  apothecary: career(
    "apothecary",
    "academics",
    "Аптекарь",
    ["human", "dwarf", "halfling", "high-elf"],
    "Знаток снадобий, лекарств и ядов, торгующий химией и чудесами в бутылочках."
  ),
  physician: career(
    "physician",
    "academics",
    "Врач",
    ["human", "dwarf", "halfling", "high-elf"],
    "Учёный целитель, привыкший резать, вправлять и лечить."
  ),
  priest: career(
    "priest",
    "academics",
    "Жрец",
    ["human"],
    "Служитель культа, для которого слово божества важнее мирской выгоды."
  ),
  lawyer: career(
    "lawyer",
    "academics",
    "Законник",
    ["human", "dwarf", "halfling", "high-elf"],
    "Человек закона, прецедентов, бумаг и судебных манёвров."
  ),
  engineer: career(
    "engineer",
    "academics",
    "Инженер",
    ["human", "dwarf", "halfling"],
    "Создатель механизмов, конструкций и опасно гениальных устройств."
  ),
  wizard: career(
    "wizard",
    "academics",
    "Маг",
    ["human", "high-elf", "wood-elf"],
    "Практик таинственных искусств, рискующий собой ради власти над ветрами магии."
  ),
  monk: career(
    "monk",
    "academics",
    "Монах",
    ["human"],
    "Скромный служитель веры и учения, чья сила кроется в дисциплине и послушании."
  ),
  scholar: career(
    "scholar",
    "academics",
    "Учёный",
    ["human", "dwarf", "halfling", "high-elf", "wood-elf"],
    "Любопытный исследователь фактов, текстов и скрытых закономерностей мира."
  ),
  bailiff: career(
    "bailiff",
    "peasants",
    "Бейлиф",
    ["human", "dwarf", "halfling"],
    "Надсмотрщик над землями и людьми, следящий за порядком в чьём-то владении."
  ),
  "hedge-witch": career(
    "hedge-witch",
    "peasants",
    "Знахарь",
    ["human"],
    "Практик народных знаний, трав, суеверий и старых домашних методов."
  ),
  mystic: career(
    "mystic",
    "peasants",
    "Мистик",
    ["human", "wood-elf"],
    "Провидец и отшельник, слышащий шёпот более древних сил, чем города Империи."
  ),
  hunter: career(
    "hunter",
    "peasants",
    "Охотник",
    ["human", "dwarf", "halfling", "high-elf", "wood-elf"],
    "Следопыт, добытчик и стрелок, знающий цену тишине и терпению."
  ),
  scout: career(
    "scout",
    "peasants",
    "Разведчик",
    ["human", "dwarf", "halfling", "high-elf", "wood-elf"],
    "Лёгкий следопыт и проводник, ценный для армии, каравана и любой опасной экспедиции."
  ),
  miner: career(
    "miner",
    "peasants",
    "Рудокоп",
    ["human", "dwarf", "halfling"],
    "Рабочий шахт и подземелий, привычный к камню, темноте и тяжёлому труду."
  ),
  villager: career(
    "villager",
    "peasants",
    "Селянин",
    ["human", "dwarf", "halfling"],
    "Простой труженик деревни, знающий цену урожаю, земле и соседям."
  ),
  herbalist: career(
    "herbalist",
    "peasants",
    "Травник",
    ["human", "halfling", "high-elf", "wood-elf"],
    "Знаток растений, сборов и секретов лесной аптеки."
  ),
  noble: career(
    "noble",
    "courtiers",
    "Дворянин",
    ["human", "dwarf", "high-elf", "wood-elf"],
    "Представитель высшего сословия, привыкший к власти, манерам и интригам."
  ),
  duellist: career(
    "duellist",
    "courtiers",
    "Дуэлянт",
    ["human", "dwarf", "high-elf"],
    "Искусный фехтовальщик, для которого честь и стиль значат не меньше победы."
  ),
  servant: career(
    "servant",
    "courtiers",
    "Слуга",
    ["human", "dwarf", "halfling"],
    "Тот, кто служит господам и знает слишком много о чужих домах и секретах."
  ),
  warden: career(
    "warden",
    "courtiers",
    "Смотритель",
    ["human", "dwarf", "halfling", "high-elf"],
    "Управляющий хозяйством, имением, заповедными землями или чьей-то безопасностью."
  ),
  advisor: career(
    "advisor",
    "courtiers",
    "Советник",
    ["human", "dwarf", "halfling", "high-elf", "wood-elf"],
    "Серый кардинал, чиновник или доверенное лицо уха и трона."
  ),
  artist: career(
    "artist",
    "courtiers",
    "Художник",
    ["human", "dwarf", "halfling", "high-elf", "wood-elf"],
    "Творец, придворный мастер и ловец благосклонности через искусство."
  ),
  spy: career(
    "spy",
    "courtiers",
    "Шпион",
    ["human", "dwarf", "halfling", "high-elf", "wood-elf"],
    "Сборщик тайн, масок и шёпотов в коридорах власти."
  ),
  emissary: career(
    "emissary",
    "courtiers",
    "Эмиссар",
    ["human", "dwarf", "halfling", "high-elf", "wood-elf"],
    "Посланник, дипломат и официальный голос влиятельной стороны."
  ),
  dockhand: career(
    "dockhand",
    "riverfolk",
    "Докер",
    ["human", "dwarf", "halfling"],
    "Грузчик и рабочий пристаней, привыкший к канатам, трюмам и тяжёлому товару."
  ),
  smuggler: career(
    "smuggler",
    "riverfolk",
    "Контрабандист",
    ["human", "dwarf", "halfling", "high-elf"],
    "Перевозчик нелегального товара, живущий за счёт тумана, рек и жадности других."
  ),
  boatman: career(
    "boatman",
    "riverfolk",
    "Лодочник",
    ["human", "dwarf", "halfling", "high-elf"],
    "Тот, кто перевозит людей и грузы по водным путям Рейкланда."
  ),
  pilot: career(
    "pilot",
    "riverfolk",
    "Лоцман",
    ["human", "dwarf", "halfling"],
    "Знаток опасных течений, мелей и фарватеров."
  ),
  seaman: career(
    "seaman",
    "riverfolk",
    "Моряк",
    ["human", "dwarf", "halfling", "high-elf"],
    "Опытный матрос, для которого палуба и ветер давно стали родными."
  ),
  "coastal-raider": career(
    "coastal-raider",
    "riverfolk",
    "Побережник",
    ["human", "dwarf", "wood-elf"],
    "Суровый житель берегов, привыкший к непогоде, набегам и добыче."
  ),
  riverwoman: career(
    "riverwoman",
    "riverfolk",
    "Речной житель",
    ["human", "dwarf", "halfling"],
    "Повседневный труженик рек, лодок, переправ и береговых поселений."
  ),
  riverwarden: career(
    "riverwarden",
    "riverfolk",
    "Речной стражник",
    ["human", "halfling"],
    "Страж закона и порядка на пристанях, мостах и водных путях."
  ),
  entertainer: career(
    "entertainer",
    "rangers",
    "Артист",
    ["human", "dwarf", "halfling", "high-elf", "wood-elf"],
    "Странствующий исполнитель, добывающий хлеб выступлением, трюком и историей."
  ),
  roadwarden: career(
    "roadwarden",
    "rangers",
    "Дорожный стражник",
    ["human", "halfling"],
    "Хранитель трактов и дорог, патрулирующий границы цивилизации."
  ),
  pedlar: career(
    "pedlar",
    "rangers",
    "Коробейник",
    ["human", "dwarf", "halfling"],
    "Странствующий торговец, для которого рюкзак и болтовня так же важны, как товар."
  ),
  coachman: career(
    "coachman",
    "rangers",
    "Кучер",
    ["human", "dwarf", "halfling"],
    "Проводник экипажей, дорог и нервных пассажиров."
  ),
  "bounty-hunter": career(
    "bounty-hunter",
    "rangers",
    "Охотник за головами",
    ["human"],
    "Профессионал погони за беглецами, еретиками и разыскиваемыми людьми."
  ),
  "witch-hunter": career(
    "witch-hunter",
    "rangers",
    "Охотник на ведьм",
    ["human"],
    "Фанатик очищения, подозрительности и беспощадного правосудия."
  ),
  messenger: career(
    "messenger",
    "rangers",
    "Посыльный",
    ["human", "halfling", "high-elf", "wood-elf"],
    "Быстрый гонец, передающий вести, приказы и тайные письма."
  ),
  flagellant: career(
    "flagellant",
    "rangers",
    "Флагеллант",
    ["human"],
    "Одержимый раскаянием проповедник конца времён и божественного гнева."
  ),
  bandit: career(
    "bandit",
    "rogues",
    "Бандит",
    ["human", "dwarf", "halfling"],
    "Дорожный хищник, живущий грабежом и силой оружия."
  ),
  witch: career(
    "witch",
    "rogues",
    "Ведьма",
    ["human", "halfling"],
    "Нелегальный практик колдовства, проклятий и пугающих тайн."
  ),
  thief: career(
    "thief",
    "rogues",
    "Вор",
    ["human", "dwarf", "halfling", "high-elf"],
    "Карманник, домушник и специалист по чужим вещам."
  ),
  "grave-robber": career(
    "grave-robber",
    "rogues",
    "Гробокопатель",
    ["human", "halfling", "high-elf"],
    "Тот, кто зарабатывает на мёртвых и на том, что зарыто вместе с ними."
  ),
  racketeer: career(
    "racketeer",
    "rogues",
    "Пройдоха",
    ["human", "dwarf", "halfling"],
    "Мелкий криминальный делец, живущий обманом, крышей и наживой."
  ),
  outlaw: career(
    "outlaw",
    "rogues",
    "Разбойник",
    ["human", "dwarf", "halfling", "high-elf", "wood-elf"],
    "Вооружённый преступник, живущий вне закона и часто вне городских стен."
  ),
  fence: career(
    "fence",
    "rogues",
    "Скупщик краденого",
    ["human", "dwarf", "halfling"],
    "Посредник, умеющий превратить украденное в звонкую монету."
  ),
  charlatan: career(
    "charlatan",
    "rogues",
    "Шарлатан",
    ["human", "halfling", "high-elf"],
    "Ловкач, продающий надежду, чудо и ложь как товар."
  ),
}

export const CAREER_LIST = Object.values(CAREERS)

export function getCareersForSpecies(speciesId: SpeciesId) {
  return CAREER_LIST.filter((career) => career.availableTo.includes(speciesId))
}
