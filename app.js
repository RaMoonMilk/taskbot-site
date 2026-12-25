const get = id => document.getElementById(id)
const dialog = document.querySelector('dialog')
const field = document.querySelector('textarea')
field.value = "Установи отдельную копию TaskBot на моём Mac. Склонируй https://github.com/RaMoonMilk/TaskBot в новую временную папку, переключись на коммит 3c98d67354a80734cbe51c8397bfd31656a786be и проверь git rev-parse HEAD. Используй уже настроенный доступ к этому приватному репозиторию, включая отдельный SSH-ключ RaMoonMilk, если он есть. Не меняй аккаунты и настройки SSH. Если доступа нет или версия не совпадает, остановись.\nПрочитай INSTALL.md, проверь установщик и выполни /bin/zsh install --check. Предложи iTerm2 или браузер. Для iTerm2 проверь версию и подпись Browser Plugin. Предложи сохранять размер окна при закрытии вкладок агента. Объясни, что это настройка всех окон iTerm2, и получи согласие. Устанавливай или обновляй компоненты только с моего согласия. Не закрывай окна и вкладки.\nИз проверенной папки один раз выполни /bin/zsh install --new-copy --iterm для iTerm2 (с согласия добавь --keep-window-size) или /bin/zsh install --new-copy для браузера. Дальше работай только в новой папке установки. Не переноси данные, проекты и подключения. Оставь Telegram выключенным. Проверь отдельный порт, идентификатор панели, пустую базу и профиль. Покажи путь, адрес и способ отката. Дай мне выбрать новый проект в Тике, затем проверь запуск по INSTALL.md."
const copyButtons = [get('agent'), get('copy')]
let resetTimer
function resetCopy(){
  clearTimeout(resetTimer)
  for (const button of copyButtons) button.classList.remove('copied')
  get('message').textContent = ''
}
async function copyPrompt(){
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
get('agent').onclick = get('copy').onclick = copyPrompt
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
