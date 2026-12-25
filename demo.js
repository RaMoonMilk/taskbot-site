'use strict';

const example = 'Добавь задачу: исправить поиск по названию в каталоге';
const get = (id) => document.getElementById(id);
const form = get('demo-form');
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
  tasks = [{ id: 12, title: 'Проверить мобильное меню', auto: false, closed: false, example: true, ran: false }];
  filter = 'open';
  nextId = 13;
  active = null;
  sessionTrigger = null;
  sessionPanel.hidden = true;
  stepList.replaceChildren();
  result.hidden = true;
  result.textContent = '';
  promptInput.value = example;
  promptInput.placeholder = '';
  feedback.textContent = 'Измени запрос или отправь готовый пример.';
  render();
}

function render() {
  const open = tasks.filter((task) => !task.closed).length;
  get('demo-open-count').textContent = open;
  get('demo-closed-count').textContent = tasks.length - open;
  for (const button of filterButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
  }
  const visible = tasks.filter((task) => filter === 'all' || task.closed === (filter === 'closed'));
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
    card.querySelector('.task-note').textContent = task.closed ? 'Сделано' : task.ran ? 'Демосессия завершена' : task.example ? 'Пример задачи' : 'Добавлено через TaskBot AI';
    card.querySelector('[data-action="auto"]').setAttribute('aria-checked', String(task.auto));
    const runButton = card.querySelector('[data-action="agent"]');
    runButton.disabled = task.closed;
    if (active === task.id) runButton.setAttribute('aria-label', 'Показать запущенную сессию');
    const done = card.querySelector('[data-action="done"]');
    done.textContent = task.closed ? 'Вернуть' : 'Сделал';
    done.disabled = active === task.id;
    taskList.append(fragment);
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
  const catalog = task.title.toLowerCase() === 'исправить поиск по названию в каталоге';
  const auto = task.auto;
  const steps = auto
    ? catalog
      ? [
        ['Проверил поиск по названию. Два из трёх тестов упали.', 'warning'],
        ['Убрал пробелы по краям запроса и привёл текст к одному регистру.'],
        ['Запустил тесты повторно. Прошли все три.'],
      ]
      : [
        ['Автоматизация составила план проверки.'],
        ['Выполнение задачи и проверка результата смоделированы.'],
      ]
    : [[catalog ? 'Запрос обработан. Поиск по каталогу работает.' : 'Задача выполнена в демосессии.']];
  steps.forEach(([step, kind], index) => {
    timers.push(window.setTimeout(() => showStep(step, kind), index * 550));
  });
  timers.push(window.setTimeout(() => {
    task.ran = true;
    active = null;
    timers = [];
    result.textContent = catalog && auto ? 'По запросу «  ЛАМПА  » нашлись «Лампа» и «Настольная лампа».' : 'Демосессия завершена.';
    result.hidden = false;
    if (!sessionPanel.hidden) sessionPanel.scrollIntoView({block:'nearest'});
    render();
  }, 500 + (steps.length - 1) * 550));
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const title = promptInput.value.trim().replace(/^добавь\s+задачу\s*[:—-]?\s*/i, '').trim();
  if (!title) {
    feedback.textContent = 'Укажи, какую задачу добавить.';
    promptInput.focus();
    return;
  }
  const id = nextId++;
  tasks.unshift({ id, title: title[0].toUpperCase() + title.slice(1), auto: true, closed: false, ran: false });
  filter = 'open';
  promptInput.value = '';
  promptInput.placeholder = 'Добавь ещё одну задачу';
  feedback.textContent = 'Задача #' + id + ' добавлена. Нажми «Агент», чтобы запустить демосессию.';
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
    form.requestSubmit();
  }
});
