'use strict';

const samples = {
  Telegram: 'Добавь задачу: доработать фильтр заказов по замечаниям к PR #27\nВыбор дат уже сделал. На ревью заметили, что заказы за последний день пропадают после полуночи. Разберись почему. Перенеси фильтр в архив и проверь, что после сброса видны все заказы.',
  'TaskBot AI': 'Добавь задачу: исправить поиск по названию в каталоге\nПо запросу «лампа» вижу два товара, а по «  ЛАМПА  » ничего. Проверь регистр и пробелы по краям. Для неизвестного товара список должен остаться пустым.',
};
const scenarios = {
  dates: ['Сверил замечание к PR #27 с фильтром. Заказ в 18:30 последнего дня не попал в выдачу.', 'Нашёл причину. Верхняя граница диапазона приходилась на начало выбранного дня.', 'Включил весь последний день и подключил тот же фильтр в архиве.', 'Проверил границы и сброс в обоих списках. Заказ в 23:59 виден, в 00:00 следующего дня уже нет.'],
  search: ['Повторил оба запроса. Два из трёх тестов упали.', 'Сравнение учитывало регистр и лишние пробелы.', 'Убрал пробелы по краям и привёл названия и запрос к одному регистру.', 'Все три теста прошли. По запросу «  ЛАМПА  » нашлись «Лампа» и «Настольная лампа».'],
  gallery: ['Проверил PR #24. При свайпе меняется фото, но счётчик остаётся на первом кадре.', 'Свайп и миниатюры хранили номер фото отдельно.', 'Связал счётчик с активным кадром галереи.', 'Проверил свайп, миниатюры и возврат назад. На четвёртом кадре видно «4 из 4».'],
  cart: ['Проверил корзину с двумя товарами и купоном на 10%.', 'Нашёл, что доставка попадала под скидку вместе с товарами.', 'Вынес доставку из расчёта скидки.', 'Проверил чек. За товары на 2 000 ₽ и доставку 300 ₽ итог со скидкой составил 2 100 ₽.'],
  menu: ['Проверил меню на узком экране.', 'После перехода в каталог оставалась блокировка прокрутки.', 'Снял блокировку при смене страницы.', 'Каталог прокручивается после перехода из меню.'],
};
let channel;
const channels = [...document.querySelectorAll('[data-channel]')];
function selectChannel(name, resetText = false) {
  if (resetText || !promptInput.value.trim() || promptInput.value === samples[channel]) promptInput.value = samples[name];
  channel = name;
  for (const button of channels) button.setAttribute('aria-pressed', String(button.dataset.channel === name));
  get('channel-info').textContent = name === 'Telegram'
    ? 'Пример сообщения в теме проекта. Можно переслать переписку. Демо не отправляет сообщения в Telegram.'
    : 'В панели можно написать своими словами. Первая строка примера станет названием задачи.';
  feedback.textContent = 'Измени текст или отправь готовый пример.';
}
for (const button of channels) button.onclick = () => selectChannel(button.dataset.channel);
const get = (id) => document.getElementById(id);
const send = get('demo-send');
const promptInput = get('demo-prompt');
const taskList = get('demo-tasks');
const feedback = get('demo-feedback');
const sessionPanel = get('demo-session');
const sessionTitle = get('demo-session-title');
const stepList = get('demo-steps');
const result = get('demo-result');
const filterButtons = [...document.querySelectorAll('[data-filter]')];

let tasks;
let filter;
let nextId;
let active;
let timers = [];
let sessionTrigger;

function clearTimers() {
  for (const timer of timers) window.clearTimeout(timer);
  timers = [];
}

function reset() {
  clearTimers();
  tasks = [
    {id:12, title:'Исправить счётчик фото в карточке товара', body:'Галерею уже собрал в PR #24. На телефоне листаю фото, а счётчик так и показывает «1 из 4». Проверь свайп и выбор по миниатюре. При возврате на первое фото счётчик тоже должен обновиться.', source:'Telegram', refs:['SHOP-82','PR #24 · идут проверки'], scenario:'gallery', auto:true},
    {id:11, title:'Убрать скидку с доставки', body:'Купон на 10% должен действовать только на товары. Сейчас за корзину на 2 000 ₽ с доставкой за 300 ₽ списывается 2 070 ₽ вместо 2 100 ₽. Проверь ещё удаление купона перед оплатой.', source:'TaskBot AI', refs:['SHOP-79','Оплата'], scenario:'cart', auto:false},
    {id:10, title:'Вернуть прокрутку после закрытия меню', body:'На телефоне открой меню и перейди в каталог. Страница должна прокручиваться без перезагрузки. Проверено на ширине 375 и 430 пикселей.', source:'Telegram', refs:['SHOP-71','PR #21 · объединён'], scenario:'menu', closed:true, ran:true, auto:true}
  ];
  filter = 'open';
  nextId = 13;
  active = null;
  sessionTrigger = null;
  sessionPanel.hidden = true;
  stepList.replaceChildren();
  result.hidden = true;
  result.textContent = '';
  selectChannel('Telegram', true);
  render();
}

function render() {
  const open = tasks.filter((task) => !task.closed).length;
  get('demo-total').textContent = tasks.length;
  get('demo-open-count').textContent = open;
  get('demo-closed-count').textContent = tasks.length - open;
  for (const button of filterButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
  }
  const visible = tasks.filter((task) => filter === 'all' || Boolean(task.closed) === (filter === 'closed'));
  if (!visible.some(t => t.id === sessionTrigger)) sessionPanel.hidden = true;
  taskList.replaceChildren();
  if (!visible.length) {
    const empty = document.createElement('p');
    empty.className = 'panel empty muted';
    empty.textContent = 'В этом списке пока нет задач.';
    taskList.append(empty);
  }
  for (const task of visible) {
    const fragment = get('demo-task-template').content.cloneNode(true);
    const card = fragment.querySelector('.task');
    card.dataset.taskId = task.id;
    card.querySelector('.task-number').textContent = '#' + task.id;
    card.querySelector('.task-title').textContent = task.title;
    card.querySelector('.task-body').textContent = task.body;
    for (const ref of task.refs) {
      const badge = document.createElement('span');
      badge.textContent = ref;
      card.querySelector('.refs').append(badge);
    }
    const state = task.closed ? 'Закрыта' : active === task.id ? 'Агент работает' : task.ran ? 'Можно проверить результат' : 'Открыта';
    card.querySelector('.task-note').textContent = task.source + ' · ' + state;
    card.classList.toggle('running', active === task.id);
    card.querySelector('[data-action="auto"]').disabled = active === task.id || !!task.closed;
    card.querySelector('[data-action="auto"]').setAttribute('aria-checked', String(task.auto));
    const runButton = card.querySelector('[data-action="agent"]');
    runButton.disabled = !!task.closed || (active !== null && active !== task.id);
    if (active === task.id) runButton.setAttribute('aria-label', 'Показать запущенную сессию');
    const done = card.querySelector('[data-action="done"]');
    done.textContent = task.closed ? 'Вернуть' : 'Сделал';
    done.disabled = active === task.id;
    taskList.append(fragment);
    if (sessionTrigger === task.id) card.after(sessionPanel);
  }
}

function showStep(text, kind) {
  const step = document.createElement('li');
  step.textContent = text;
  if (kind) step.dataset.kind = kind;
  stepList.append(step);
}

function runAgent(task) {
  if (active !== null || task.closed) return;
  active = task.id;
  sessionTrigger = task.id;
  sessionTitle.textContent = 'Задача #' + task.id + ' · демосессия';
  stepList.replaceChildren();
  result.hidden = true;
  sessionPanel.hidden = false;
  render();
  sessionPanel.scrollIntoView({ block: 'nearest' });
  get('demo-session-close').focus({ preventScroll: true });
  const scenario = scenarios[task.scenario];
  const auto = task.auto;
  showStep((auto ? 'Auto · Анализ задачи. ' : 'Запрос без Auto. ') + task.title);
  const steps = auto && scenario ? [[scenario[0], 'warning'], [scenario[1]], [scenario[2]]]
    : [[task.body], [auto ? 'Дальше агент проверит условия задачи и правила проекта, затем предложит план.' : 'Агент получил описание без дополнительных инструкций Auto.']];
  steps.forEach(([step, kind], index) => {
    timers.push(window.setTimeout(() => showStep(step, kind), 450 + index * 950));
  });
  timers.push(window.setTimeout(() => {
    task.ran = true;
    active = null;
    timers = [];
    result.textContent = auto && scenario ? scenario[3] : 'Это пример передачи запроса. Настоящий Codex здесь не запускается.';
    feedback.textContent = 'Демосессия #' + task.id + ' завершена. Проверь результат и нажми «Сделал».';
    result.hidden = false;
    if (!sessionPanel.hidden) sessionPanel.scrollIntoView({block:'nearest'});
    render();
  }, 500 + steps.length * 950));
}

send.addEventListener('click', () => {
  const raw = promptInput.value.trim();
  const text = raw.replace(/^добавь\s+задачу\s*[:—-]?\s*/i, '').trim();
  if (!text) {
    feedback.textContent = 'Укажи, какую задачу добавить.';
    promptInput.focus();
    return;
  }
  const id = nextId++;
  const [line, ...detail] = text.split('\n');
  const scenario = raw === samples.Telegram ? 'dates' : raw === samples['TaskBot AI'] ? 'search' : null;
  const title = line.length > 85 ? line.slice(0,82) + '…' : line;
  const refs = [...new Set(text.match(/PR #\d+|[A-Z]{2,8}-\d+/g) || [])];
  const body = line.length > 85 ? text : detail.join('\n').trim() || 'Исходное сообщение · ' + raw;
  tasks.unshift({id, title:title[0].toUpperCase() + title.slice(1), body, refs, source:channel, scenario, auto:true});
  filter = 'open';
  promptInput.value = '';
  promptInput.placeholder = 'Добавь ещё одну задачу';
  feedback.textContent = channel + ' → задача #' + id + '. Нажми «Агент». С Auto он начнёт с анализа описания.';
  render();
});

for (const button of filterButtons) {
  button.addEventListener('click', () => {
    filter = button.dataset.filter;
    render();
  });
}

taskList.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const id = Number(button.closest('[data-task-id]').dataset.taskId);
  const task = tasks.find((item) => item.id === id);
  if (!task) return;
  if (button.dataset.action === 'agent') {
    if (active !== null) {
      sessionPanel.hidden = false;
      sessionPanel.scrollIntoView({ block: 'nearest' });
      get('demo-session-close').focus({ preventScroll: true });
      return;
    }
    runAgent(task);
  } else if (button.dataset.action === 'auto') {
    task.auto = !task.auto;
    button.setAttribute('aria-checked', String(task.auto));
  } else if (button.dataset.action === 'done') {
    task.closed = !task.closed;
    feedback.textContent = task.closed ? 'Задача #' + task.id + ' закрыта.' : 'Задача #' + task.id + ' снова открыта.';
    render();
    const focused = taskList.querySelector('[data-task-id="' + id + '"] [data-action="done"]');
    (focused || filterButtons.find((item) => item.dataset.filter === filter)).focus();
  }
});

get('demo-session-close').addEventListener('click', () => {
  sessionPanel.hidden = true;
  const trigger = taskList.querySelector('[data-task-id="' + sessionTrigger + '"] [data-action="agent"]');
  (trigger && !trigger.disabled ? trigger : get('demo-reset')).focus();
});

get('demo-reset').addEventListener('click', reset);
reset();

if (window.parent !== window) {
  document.querySelector('footer').hidden = true;
  new ResizeObserver(() => {
    window.parent.postMessage({demoHeight: document.body.offsetHeight}, '*');
  }).observe(document.body);
}

promptInput.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.isComposing && !event.shiftKey) {
    event.preventDefault();
    send.click();
  }
});
