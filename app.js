const get = id => document.getElementById(id)
const dialog = document.querySelector('dialog')
const field = document.querySelector('textarea')
const revision = '2de0b0314f07f865f723d9df1a48855aabf7b489'
function prepareRequest() {
  const tabs = get('vertical-tabs').checked
    ? 'При установке в iTerm2 добавь --vertical-tabs. Разрешаю расположить вкладки слева и сохранять размер окна для всех окон iTerm2.'
    : 'Общие настройки окон оставь как есть, не спрашивай про размер или вкладки.'
  field.value = `Установи отдельную копию TaskBot на моём Mac. Скачай https://github.com/RaMoonMilk/TaskBot/archive/${revision}.zip без авторизации в новую временную папку. Если песочница мешает скачать архив, проверить подпись или открыть порт, запроси разрешение на конкретную команду и повтори её.
Если GitHub недоступен, попробуй https://codeload.github.com/RaMoonMilk/TaskBot/zip/${revision}. Проверь целостность ZIP и точное совпадение коммита в комментарии архива. Если сеть недоступна, можно использовать git archive из уже известной локальной копии RaMoonMilk/TaskBot только для этого точного коммита. Не бери рабочие файлы и не меняй аккаунты. Если источника нет, сообщи причину и дай прямую ссылку на ZIP без технического опроса.
Распакуй архив, прочитай INSTALL.md, проверь установщик и выполни /bin/zsh install --check в исходном терминале. Следуй инструкции. Без вопроса о режиме выбери в iTerm2 --new-copy --iterm, в Orca и остальных средах — --new-copy с панелью в браузере. Явный выбор в моём сообщении важнее среды. ${tabs}
Сохрани текущие установки и сессии, не импортируй данные, не подключай бота. Не обновляй совместимый iTerm2. Если обновление необходимо, сначала получи согласие. Не пропускай проверку подписи Browser Plugin для iTerm2. Выполни технические шаги сам. Если я указал папку проекта, подключи её по INSTALL.md. Иначе оставь выбор на потом. Не создавай тестовых задач. Сам открой проверенную панель и начни ответ с кликабельной локальной ссылки. Кратко укажи путь, режим и откат.`
}
prepareRequest()
const copyButtons = [get('agent'), get('copy')]
let resetTimer
function resetCopy(){
  clearTimeout(resetTimer)
  get('copy-launch').classList.remove('copied')
  for (const button of copyButtons) button.classList.remove('copied')
  get('message').textContent = ''
}
async function copyPrompt(){
  prepareRequest()
  resetCopy()
  if (!dialog.open) dialog.showModal()
  try {
    await navigator.clipboard.writeText(field.value)
    if (!dialog.open) return
    get('message').textContent='Запрос скопирован'
    for (const button of copyButtons) button.classList.add('copied')
    resetTimer = setTimeout(resetCopy, 2000)
  } catch {
    if (!dialog.open) return
    get('prompt-details').open = true
    field.focus()
    field.select()
    get('message').textContent='Нажми ⌘ C, чтобы скопировать выделенный запрос.'
  }
}
get('copy-launch').onclick = async () => {
  resetCopy()
  const command = get('launch')
  try {
    await navigator.clipboard.writeText(command.textContent)
    get('message').textContent = 'Команда скопирована'
    get('copy-launch').classList.add('copied')
    resetTimer = setTimeout(resetCopy, 2000)
  } catch {
    window.getSelection().selectAllChildren(command)
    get('message').textContent = 'Нажми ⌘ C, чтобы скопировать команду.'
  }
}
get('agent').onclick = get('copy').onclick = copyPrompt
get('vertical-tabs').onchange = () => {
  resetCopy()
  prepareRequest()
  get('message').textContent = 'Выбор изменён. Нажми «Скопировать запрос» ниже.'
}
get('close').onclick = () => dialog.close()
get('help').onclick = () => { get('message').textContent=''; dialog.showModal() }
get('zip').onclick = () => {
  get('message').textContent = ''
  dialog.classList.add('manual')
  dialog.showModal()
}
dialog.onclose = () => {
  resetCopy()
  get('prompt-details').open = false
  dialog.classList.remove('manual')
}

get('install-more').onclick = get('help').onclick
const shots = {
  board: ['Панель TaskBot в теме Graphite с тремя задачами магазина studio-web', 'Кнопка «Агент» открывает сессию для конкретной задачи. У каждой карточки свой переключатель Auto.'],
  new: ['Форма создания задачи о сортировке товаров со скидкой', 'Нажми «+ Задача». В названии укажи действие, в деталях — как проверить результат. Срок можно пропустить.'],
  auto: ['Настройки автоматизации для новых задач и перечень навыков', 'Кнопка Auto в шапке открывает справку и настройку для новых задач. Уже созданные задачи сохраняют свой режим.']
}
const gallery = document.querySelector('.gallery')
for (const button of gallery.querySelectorAll('[data-shot]')) {
  button.onclick = () => {
    const name = button.dataset.shot
    const [alt, caption] = shots[name]
    const url = 'shots/' + name + '.webp'
    for (const other of gallery.querySelectorAll('[data-shot]')) other.setAttribute('aria-pressed', String(button === other))
    gallery.querySelector('img').alt = alt
    gallery.querySelector('img').src = url
    gallery.querySelector('figcaption').textContent = caption
  }
}

const preview = document.querySelector('#demo iframe')
window.addEventListener('message', event => {
  if (event.source !== preview.contentWindow || event.origin !== 'null') return
  const h = event.data?.demoHeight
  if (Number.isInteger(h)) preview.style.height = Math.min(2800, Math.max(290, h + 2)) + 'px'
})

const viewer = get('viewer')
const enlarged = viewer.querySelector('img')
for (const trigger of document.querySelectorAll('.zoom')) {
  trigger.onclick = () => {
    const image = trigger.querySelector('img')
    enlarged.alt = image.alt
    enlarged.src = image.src
    viewer.style.width = Math.round(image.clientWidth * 1.2) + 'px'
    viewer.showModal()
    viewer.scrollTop = 0
  }
}
viewer.onclick = () => viewer.close()
