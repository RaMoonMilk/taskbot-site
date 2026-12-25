const get = id => document.getElementById(id)
const dialog = document.querySelector('dialog')
const field = document.querySelector('textarea')
field.value = 'Установи TaskBot на моём Mac из приватного репозитория https://github.com/RaMoonMilk/TaskBot. Используй уже настроенный доступ к GitHub. Если доступа нет, остановись и скажи, как его получить. Не меняй аккаунты и настройки SSH. Склонируй ветку main во временную папку, прочитай INSTALL.md, проверь установщик и выполни настройку по инструкции. Сохрани существующие данные. Предложи выбрать, где запускать агентов Codex — в уже установленной Orca или в iTerm2. Спроси перед изменением настроек iTerm2. Telegram подключай только по моему выбору. Проверь, что панель открывается.'
async function copyPrompt(){
  if (!dialog.open) dialog.showModal()
  try {
    await navigator.clipboard.writeText(field.value)
    get('message').textContent='Запрос скопирован'
  } catch {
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
dialog.onclose = () => dialog.classList.remove('manual')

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
    gallery.querySelector('.zoom').href = url
    gallery.querySelector('img').alt = alt
    gallery.querySelector('img').src = url
    gallery.querySelector('figcaption').textContent = caption
  }
}

const preview = document.querySelector('#demo iframe')
window.addEventListener('message', event => {
  if (event.source !== preview.contentWindow || event.origin !== 'null') return
  const h = event.data?.demoHeight
  if (Number.isInteger(h)) preview.style.height = Math.min(1080, Math.max(290, h + 2)) + 'px'
})
