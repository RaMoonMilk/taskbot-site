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
