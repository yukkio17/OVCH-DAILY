import {
  types, asDate, dayKey, plusDays, startMonth, viewDays,
  periodsInView, goalForDay, progress, cellStatus, sample,
} from './model.js';

const paths = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  chart: '<path d="M3 3v18h18M8 16v-4m5 4V8m5 8V5"/>',
  settings: '<path d="M10 3h4l.6 2.4 2 .9 2.2-1.1 2.4 2.8-1.5 2 .2 2.1 1.8 1.5-1.2 3.5-2.5.1-1.6 1.4-.2 2.4h-4l-.8-2.3-2-.7-2.2 1-2.4-2.8 1.4-2-.3-2.1-1.9-1.5 1.2-3.5 2.5-.1 1.7-1.4z"/><circle cx="12" cy="12" r="3"/>',
  user: '<circle cx="12" cy="8" r="3"/><path d="M5 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M16 3v4M8 3v4M3 10h18m-13 5h2m4 0h2"/>',
  moon: '<path d="M20 15.1A8.5 8.5 0 0 1 8.9 4 8.5 8.5 0 1 0 20 15.1Z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  left: '<path d="m15 6-6 6 6 6"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  minus: '<path d="M7 12h10"/>',
  flame: '<path d="M12 22c4.4 0 7.5-3 7.5-7 0-3.1-1.6-5.3-3.5-6.7.2 2-1 3.4-2 3.7C14 7 11 4 8.7 2c.4 3.2-.3 5.2-2 7.4C5.4 11 4.5 13 4.5 15c0 4 3.2 7 7.5 7Z"/><path d="M12 22c-2 0-3.5-1.5-3.5-3.5 0-1.4 1.1-2.9 3.5-4.5 2.4 1.6 3.5 3.1 3.5 4.5 0 2-1.5 3.5-3.5 3.5Z"/>',
  dumbbell: '<path d="M6 9V7a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-2m12-6V7a1 1 0 0 0-1-1h-1a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-2M9 12h6M3 10h3v4H3zm15 0h3v4h-3z"/>',
  book: '<path d="M12 6c-2.5-2-5.4-2.5-9-2v15c3.4-.4 6.4 0 9 2 2.6-2 5.6-2.4 9-2V4c-3.6-.5-6.5 0-9 2Zm0 0v15"/>',
  footprints: '<path d="M4.6 16.3c-.9-1.3-2.2-3.4-2-5.2.1-1.5 1.2-2.5 2.6-2.4 2.2.2 3.7 3.2 3.4 5.7l-4 1.9Zm1.2 2.1 3.4-1.6c.7 1.7.7 3.3-.6 3.8-1.3.6-2.3-.5-2.8-2.2Zm10-6.7c-.7-2.4.4-5.6 2.5-6.2 1.4-.4 2.7.4 3 1.9.4 1.6-.4 4-1 5.4l-4.5-1.1Zm.2 2.4 3.8 1c-.2 1.8-1 3.1-2.4 2.8-1.4-.4-1.8-2-1.4-3.8Z"/>',
  sparkles: '<path d="M12 2c0 6-2 8-8 8 6 0 8 2 8 8 0-6 2-8 8-8-6 0-8-2-8-8Zm6 16h4m-2-2v4M3 4h4M5 2v4"/>',
  pen: '<path d="m13 6 5 5M4 20l5-1 11-11a1.4 1.4 0 0 0 0-2l-2-2a1.4 1.4 0 0 0-2 0L5 15l-1 5Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
};

function icon(name, size = 18) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.target}</svg>`;
}

function escapeHTML(value) {
  const coding = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value).replace(/[&<>"']/g, char => coding[char]);
}

const storeKey = 'rhythm.habits.v1';
const dashboard = document.querySelector('#dashboard');
const dialog = document.querySelector('#dialog');
const toast = document.querySelector('#toast');
const telegram = window.Telegram?.WebApp;
// Telegram's client-side user details are used only for display.
const telegramUser = telegram?.initData ? telegram.initDataUnsafe?.user : undefined;
const nameParts = [telegramUser?.first_name, telegramUser?.last_name].filter(Boolean);
const profileName = nameParts.join(' ') || 'Мой трекер';
const profileHandle = telegramUser?.username ? `@${telegramUser.username}` : '';
let today = asDate(dayKey(new Date()));
let anchor = today;
let view = 'week';
let timer;

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(storeKey));
    if (Array.isArray(saved?.habits)) return saved;
  } catch {
    // The tracker can still be used in memory when device storage is unavailable.
  }
  return { habits: sample(today), demo: true };
}

let state = load();
let page = location.hash === '#stats' ? 'stats' : 'tracker';
const habitIcons = {
  target: 'Цель', dumbbell: 'Тренировка', book: 'Книга', footprints: 'Прогулка',
  sparkles: 'Звёзды', pen: 'Дневник', sun: 'Солнце', moon: 'Луна',
};
const colors = ['lime', 'purple', 'blue', 'peach'];

function announce(message) {
  clearTimeout(timer);
  toast.textContent = message;
  toast.classList.add('visible');
  timer = setTimeout(() => toast.classList.remove('visible'), 2600);
}

function persist(message) {
  try {
    localStorage.setItem(storeKey, JSON.stringify(state));
  } catch {
    announce('Хранилище недоступно. Изменения действуют до закрытия страницы.');
    return;
  }
  if (message) announce(message);
}

const cap = text => text[0].toUpperCase() + text.slice(1);
const monthYear = date => cap(date.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' }).replace(/ г\.$/, ''));
const shortMonth = date => date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }).replace(/^\d+\s/, '');
const weekDay = date => cap(date.toLocaleDateString('ru-RU', { weekday: 'short' }));
const fullDate = date => date.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
const plural = (number, words) => words[number % 100 >= 11 && number % 100 <= 14 ? 2 : number % 10 === 1 ? 0 : [2, 3, 4].includes(number % 10) ? 1 : 2];

function rangeLabel(dates) {
  if (view === 'month') return monthYear(anchor);
  const [first, last] = [dates[0], dates.at(-1)];
  const sameMonth = first.getMonth() === last.getMonth();
  const firstLabel = sameMonth ? first.getDate() : `${first.getDate()} ${shortMonth(first)}`;
  return `${firstLabel} – ${last.getDate()} ${shortMonth(last)}`;
}

function streak() {
  const marks = new Set(state.habits.flatMap(habit => habit.days));
  let day = marks.has(dayKey(today)) ? today : plusDays(today, -1);
  let length = 0;
  while (marks.has(dayKey(day))) {
    day = plusDays(day, -1);
    length += 1;
  }
  return length;
}

function totals() {
  const periods = state.habits.flatMap(habit => periodsInView(habit, anchor, view));
  const met = periods.filter(goal => goal.count >= goal.target).length;
  const count = periods.reduce((sum, goal) => sum + goal.count, 0);
  const target = periods.reduce((sum, goal) => sum + goal.target, 0);
  return { met, total: periods.length, percent: target ? Math.round(count / target * 100) : 0 };
}

function statCard(symbol, color, label, value, note) {
  return `<article class="card stat">
    <div class="stat-top"><span class="stat-icon ${color}">${icon(symbol, 17)}</span><span>${label}</span></div>
    <div class="stat-value">${value}</div><div class="stat-note">${note}</div>
  </article>`;
}

function chart(dates) {
  const dayCounts = dates.map(date => state.habits.filter(habit => habit.days.includes(dayKey(date))).length);
  const step = Math.max(1, Math.ceil(Math.max(state.habits.length, 4) / 4));
  const limit = step * 4;
  return `<section class="card activity">
    <div class="panel-heading"><div><h2>Активность</h2><p>Отметки по дням</p></div><span class="chart-key"><i></i> Выполнено</span></div>
    <div class="plot ${view}" role="img" aria-label="Отметки по дням. ${dates.map((date, index) => `${date.getDate()} ${shortMonth(date)}: ${dayCounts[index]}`).join(', ')}">
      <div class="plot-grid" aria-hidden="true">${[4, 3, 2, 1, 0].map(tick => `<div><span>${tick * step}</span></div>`).join('')}</div>
      <div class="plot-columns" aria-hidden="true">
        ${dates.map((date, index) => {
          const key = dayKey(date);
          const isToday = key === dayKey(today);
          const future = key > dayKey(today);
          const showLabel = view === 'week' || index % 4 === 0;
          return `<div class="plot-column ${isToday ? 'is-today' : ''} ${future ? 'future' : ''}" title="${fullDate(date)} · ${dayCounts[index]}">
            <div class="bar" style="--height:${dayCounts[index] / limit * 100}%"></div>
            <span class="plot-label">${showLabel ? (view === 'week' ? weekDay(date) : date.getDate()) : ''}</span>
          </div>`;
        }).join('')}
      </div>
    </div>
  </section>`;
}

function featured() {
  const habit = state.habits.find(item => item.type === 'weekly')
    || state.habits.find(item => item.type === 'monthly') || state.habits[0];
  if (!habit) {
    return `<section class="card focus-panel empty-focus"><span class="focus-kicker">${icon('target', 16)} Фокус периода</span>
      <h2>Первая цель</h2><p>Добавьте привычку, чтобы увидеть здесь её прогресс.</p>
      <button class="button secondary" type="button" data-action="add">${icon('plus', 16)} Добавить привычку</button></section>`;
  }
  const goal = progress(habit, anchor, view);
  const achieved = goal.count >= goal.target;
  const remaining = goal.target - goal.count;
  const ratio = Math.min(100, goal.percent);
  const description = achieved ? 'Цель выполнена' :
    `Осталось ${remaining} ${plural(remaining, ['отметка', 'отметки', 'отметок'])}`;
  return `<section class="card focus-panel">
    <span class="focus-kicker">${icon('target', 16)} Фокус периода</span>
    <div class="focus-content">
      <div class="focus-copy"><h2>${escapeHTML(habit.name)}</h2>
      <div class="focus-fraction">${goal.count}<span> / ${goal.target}</span></div></div>
      <div class="ring" style="--progress:${ratio}%" aria-label="Прогресс ${goal.percent}%"><div>${goal.percent}<span>%</span></div></div>
    </div>
    <div class="focus-footer"><span>${icon(achieved ? 'check' : 'target', 15)} ${description}</span></div>
  </section>`;
}

function cell(habit, date) {
  const key = dayKey(date);
  const status = cellStatus(habit, date);
  const isToday = key === dayKey(today);
  const title = `${habit.name}, ${fullDate(date)} · ${{ done: 'выполнено', rest: 'норма выполнена, день без отметки', empty: 'без отметки' }[status]}`;
  return `<td class="${isToday ? 'today-cell' : ''}">
    <button class="day-mark ${status}" type="button" data-action="mark" data-id="${habit.id}" data-date="${key}"
      aria-label="${escapeHTML(title)}" title="${escapeHTML(title)}" aria-pressed="${status === 'done'}" ${key > dayKey(today) ? 'disabled' : ''}>
      ${status === 'done' ? icon('check', 16) : status === 'rest' ? icon('minus', 15) : ''}
    </button>
  </td>`;
}

function habitRow(habit, dates) {
  const result = progress(habit, anchor, view);
  const cadence = habit.type === 'weekly' ? 'в неделю' : habit.type === 'monthly' ? 'в месяц' : 'каждый день';
  const subtitle = habit.type === 'daily' ? 'Каждый день' : `Цель · ${habit.target} ${cadence}`;
  return `<tr class="habit-row"><th scope="row">
      <button class="habit-name" type="button" data-action="edit" data-id="${habit.id}" title="Изменить привычку">
        <span class="habit-icon ${habit.color}">${icon(habit.icon, 18)}</span><span><strong>${escapeHTML(habit.name)}</strong><small>${subtitle}</small></span>
      </button>
    </th>
    ${dates.map(date => cell(habit, date)).join('')}
    <td class="habit-result"><strong class="${result.percent >= 100 ? 'goal-met' : ''}">${result.percent}%</strong>
      <small>${result.count} из ${result.target}</small></td>
  </tr>`;
}

function tracker(dates) {
  const legend = `<div class="legend"><span><i class="done">${icon('check', 12)}</i> Выполнено</span><span><i class="rest">${icon('minus', 12)}</i> Норма закрыта</span><span><i></i> Без отметки</span></div>`;
  if (!state.habits.length) {
    return `<section class="tracker"><div class="panel-heading"><h2>Календарь привычек</h2></div>
      <div class="card empty"><span class="stat-icon lime">${icon('calendar')}</span><h3>Здесь появятся привычки</h3>
      <button class="button primary" type="button" data-action="add">${icon('plus')} Добавить привычку</button></div></section>`;
  }
  const groups = ['weekly', 'monthly', 'daily'].map(type => {
    const habits = state.habits.filter(habit => habit.type === type);
    if (!habits.length) return '';
    return `<tbody><tr class="group-row"><th colspan="${dates.length + 2}" scope="rowgroup">
      <span>${icon(types[type].icon, 14)} ${types[type].label}</span>
      ${type === 'weekly' && view === 'month' ? '<small>Итог включает полные недели</small>' : ''}
      ${type === 'monthly' && view === 'week' ? `<small>Итог за ${monthYear(anchor).toLowerCase()}</small>` : ''}
    </th></tr>${habits.map(habit => habitRow(habit, dates)).join('')}</tbody>`;
  }).join('');
  return `<section class="tracker">
    <div class="panel-heading tracker-heading"><div><h2>Календарь привычек</h2></div>${legend}</div>
    <div class="card table-card"><div class="table-scroll" tabindex="0" aria-label="Календарь с прокруткой">
      <table class="${view}" aria-label="Отметки привычек">
        <thead><tr><th scope="col">Привычка</th>
          ${dates.map(date => `<th scope="col" class="${dayKey(date) === dayKey(today) ? 'today-cell' : ''}" title="${fullDate(date)}"><span>${weekDay(date)}</span><strong>${date.getDate()}</strong></th>`).join('')}
          <th scope="col">Итог</th></tr></thead>
        ${groups}
      </table>
    </div></div>
  </section>`;
}

function statistics() {
  const habits = state.habits.map(habit => ({ habit, result: progress(habit, anchor, view) }))
    .sort((a, b) => b.result.percent - a.result.percent);
  return `<section class="tracker"><div class="panel-heading"><div><h2>Прогресс по привычкам</h2><p>${view === 'month' ? 'Недельные цели учитывают полные недели.' : 'Месячные цели учитывают весь выбранный месяц.'}</p></div></div>
    <div class="card stats-detail">${habits.length ? habits.map(({ habit, result }) => `<div class="ranking">
      <span class="habit-icon ${habit.color}">${icon(habit.icon)}</span>
      <div class="ranking-name"><strong>${escapeHTML(habit.name)}</strong><small>${types[habit.type].singular}</small></div>
      <div class="progress-track"><div style="width:${Math.min(100, result.percent)}%"></div></div>
      <div class="habit-result"><strong class="${result.percent >= 100 ? 'goal-met' : ''}">${result.percent}%</strong><small>${result.count} из ${result.target}</small></div>
    </div>`).join('') : '<p class="empty-note">Добавьте привычку, чтобы видеть её прогресс.</p>'}</div>
  </section>`;
}

function render() {
  const activeCell = document.activeElement?.dataset;
  const scroller = dashboard.querySelector('.table-scroll');
  const left = scroller?.scrollLeft || 0;
  const dates = viewDays(anchor, view);
  const title = page === 'tracker' ? 'Привычки' : 'Статистика';
  const summary = totals();
  const run = streak();
  const onCurrentRange = dates.some(date => dayKey(date) === dayKey(today));
  document.querySelectorAll('[data-page]').forEach(link => {
    if (link.dataset.page === page) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  dashboard.innerHTML = `
    <div class="topline">
      <div class="date-caption">${icon('calendar', 16)} <span>${cap(fullDate(today))}</span></div>
      ${state.demo ? '<button class="demo-label" type="button" data-action="settings" title="Управление демонстрационными данными"><i></i> Демо-данные</button>' : ''}
    </div>
    <header class="intro">
      <div><h1>${title}</h1><p>${page === 'tracker' ? 'Отмечайте привычки и следите за своими целями.' : 'Ваши результаты за выбранный период.'}</p></div>
      <button class="button primary" type="button" data-action="add">${icon('plus', 19)} Новая привычка</button>
    </header>
    <div class="period-toolbar">
      <div class="segmented" role="group" aria-label="Период">
        <button type="button" data-action="week" aria-pressed="${view === 'week'}">Неделя</button>
        <button type="button" data-action="month" aria-pressed="${view === 'month'}">Месяц</button>
      </div>
      <div class="period-navigation">
        ${onCurrentRange ? '' : '<button type="button" class="button secondary today-button" data-action="today">Сегодня</button>'}
        <div class="date-picker">
          <button type="button" data-action="previous" aria-label="Предыдущий период">${icon('left', 17)}</button>
          <span>${rangeLabel(dates)}</span>
          <button type="button" data-action="next" aria-label="Следующий период">${icon('right', 17)}</button>
        </div>
      </div>
    </div>
    <section class="stats" aria-label="Сводка">
      ${statCard('target', 'lime', 'Прогресс периода', `${summary.percent}<span>%</span>`, 'Отметки относительно нормы')}
      ${statCard('check', 'mint', 'Цели выполнены', `${summary.met}<small> / ${summary.total}</small>`, 'Норма достигнута')}
      ${statCard('flame', 'peach', 'Текущая серия', `${run} <small>${plural(run, ['день', 'дня', 'дней'])}</small>`, 'Дни с отметками подряд')}
    </section>
    <div class="insights">${chart(dates)}${featured()}</div>
    ${page === 'tracker' ? tracker(dates) : statistics()}
    <footer class="main-footer">OVCH | DAILY <span>·</span> Трекер привычек</footer>`;
  if (left && dashboard.querySelector('.table-scroll')) dashboard.querySelector('.table-scroll').scrollLeft = left;
  if (activeCell?.action === 'mark') {
    dashboard.querySelector(`[data-id="${activeCell.id}"][data-date="${activeCell.date}"]`)?.focus({ preventScroll: true });
  }
}

function showDialog(content) {
  dialog.innerHTML = content;
  if (!dialog.open) dialog.showModal();
  else (dialog.querySelector('[autofocus]') || dialog.querySelector('button'))?.focus();
}

function dialogTitle(title) {
  return `<div class="dialog-heading"><h2 id="dialog-title">${title}</h2><button class="icon-button" type="button" data-action="close" aria-label="Закрыть">${icon('close')}</button></div>`;
}

function fillAvatar(avatar) {
  const initials = nameParts.map(part => Array.from(part)[0]).join('').toLocaleUpperCase();
  if (initials) avatar.textContent = initials;
  else avatar.innerHTML = icon('user');

  if (!telegramUser?.photo_url) return;
  let photoUrl;
  try {
    photoUrl = new URL(telegramUser.photo_url);
  } catch {
    return;
  }
  if (photoUrl.protocol !== 'https:') return;

  const photo = document.createElement('img');
  photo.alt = '';
  photo.referrerPolicy = 'no-referrer';
  photo.addEventListener('error', () => photo.remove(), { once: true });
  photo.src = photoUrl.href;
  avatar.append(photo);
}

function showProfile() {
  showDialog(`${dialogTitle('Профиль')}
    <div class="profile-card">
      <span class="avatar" aria-hidden="true"></span>
      <div><h3>${escapeHTML(profileName)}</h3>
      <p>${escapeHTML(profileHandle || (telegramUser ? 'Аккаунт Telegram' : 'Данные на устройстве'))}</p></div>
    </div>
    <div class="dialog-actions">
      <button class="button secondary" type="button" data-action="settings">${icon('settings', 16)} Настройки</button>
      <button class="button primary" type="button" data-action="close">Готово</button>
    </div>`);
  fillAvatar(dialog.querySelector('.avatar'));
}

function editHabit(habit) {
  const type = habit?.type || 'weekly';
  showDialog(`${dialogTitle(habit ? 'Изменить привычку' : 'Новая привычка')}
    <form id="habit-form" data-id="${habit?.id || ''}">
      <label>Название<input name="name" maxlength="60" required placeholder="Например, тренировка дома" value="${escapeHTML(habit?.name || '')}" autofocus></label>
      <div class="form-pair"><label>Период<select name="type">
        ${Object.entries(types).map(([key, info]) => `<option value="${key}" ${key === type ? 'selected' : ''}>${info.singular}</option>`).join('')}
      </select></label>
      <label id="target-field" ${type === 'daily' ? 'hidden' : ''}>Дней за период<input name="target" type="number" min="1" max="${type === 'monthly' ? 31 : 7}" value="${habit?.target || 3}" ${type === 'daily' ? 'disabled' : 'required'}></label></div>
      <fieldset><legend>Значок</legend><div class="icon-options">${Object.entries(habitIcons).map(([key, name]) =>
        `<label class="icon-choice" title="${name}"><input type="radio" name="icon" value="${key}" aria-label="${name}" ${key === (habit?.icon || 'target') ? 'checked' : ''}><span>${icon(key)}</span></label>`).join('')}</div></fieldset>
      <div class="dialog-actions">${habit ? `<button class="button danger" type="button" data-action="delete" data-id="${habit.id}">Удалить</button>` : ''}
        <button class="button secondary" type="button" data-action="close">Отмена</button>
        <button class="button primary" type="submit">${habit ? 'Сохранить' : 'Добавить'}</button>
      </div>
    </form>`);
}

function settings() {
  showDialog(`${dialogTitle('Настройки')}
    <div class="setting-row"><span class="stat-icon lime">${icon('info')}</span><div><h3>Хранение данных</h3>
    <p>Привычки и отметки сохраняются в приложении на этом устройстве.</p></div></div>
    ${state.demo ? `<div class="setting-row"><span class="stat-icon purple">${icon('sparkles')}</span><div><h3>Демо-данные</h3>
    <p>Удалите примеры перед началом или настройте их под себя.</p>
    <button class="button secondary" type="button" data-action="clear-demo">Удалить примеры</button></div></div>` : ''}
    <div class="dialog-actions"><button class="button primary" type="button" data-action="close">Готово</button></div>`);
}

function confirmDelete(habit) {
  showDialog(`${dialogTitle('Удалить привычку?')}<p class="dialog-copy">«${escapeHTML(habit.name)}» и все её отметки будут удалены.</p>
    <div class="dialog-actions"><button class="button secondary" type="button" data-action="edit" data-id="${habit.id}" autofocus>Отмена</button>
      <button class="button danger solid" type="button" data-action="remove" data-id="${habit.id}">Удалить</button></div>`);
}

function confirmClearDemo() {
  showDialog(`${dialogTitle('Удалить примеры?')}<p class="dialog-copy">Демонстрационные привычки будут удалены вместе с их отметками. Добавленные вами привычки сохранятся.</p>
    <div class="dialog-actions"><button class="button secondary" type="button" data-action="settings" autofocus>Отмена</button>
      <button class="button danger solid" type="button" data-action="remove-demo">Удалить примеры</button></div>`);
}

function toggle(habit, key) {
  if (key > dayKey(today)) return;
  const marked = habit.days.includes(key);
  habit.days = marked ? habit.days.filter(date => date !== key) : [...habit.days, key];
  const goal = goalForDay(habit, asDate(key));
  const reached = !marked && habit.type !== 'daily' && goal.count === goal.target;
  persist(reached ? `Цель выполнена · ${goal.percent}%` : marked ? 'Отметка снята' : 'Отмечено');
  if (telegram?.initData && telegram.isVersionAtLeast?.('6.1')) telegram.HapticFeedback?.selectionChanged();
  render();
}

document.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const { action, id, date } = button.dataset;
  const habit = state.habits.find(item => item.id === id);
  switch (action) {
    case 'add': editHabit(); return;
    case 'edit': if (habit) editHabit(habit); return;
    case 'profile': showProfile(); return;
    case 'settings': settings(); return;
    case 'close': dialog.close(); return;
    case 'delete': if (habit) confirmDelete(habit); return;
    case 'clear-demo': confirmClearDemo(); return;
    case 'remove-demo':
      state = { habits: state.habits.filter(item => !['training', 'reading', 'walk', 'museum', 'journal', 'meditation'].includes(item.id)), demo: false };
      persist('Демо-данные удалены');
      dialog.close();
      break;
    case 'remove':
      state.habits = state.habits.filter(item => item !== habit);
      persist('Привычка удалена');
      dialog.close();
      break;
    case 'mark': if (habit) toggle(habit, date); return;
    case 'week': view = 'week'; break;
    case 'month': view = 'month'; break;
    case 'today': anchor = today; break;
    case 'previous':
    case 'next': {
      const direction = action === 'next' ? 1 : -1;
      anchor = view === 'week' ? plusDays(anchor, direction * 7) : startMonth(anchor, direction);
      break;
    }
  }
  render();
  dashboard.querySelector(`[data-action="${action}"]`)?.focus({ preventScroll: true });
});

dialog.addEventListener('change', event => {
  if (event.target.name !== 'type') return;
  const type = event.target.value;
  const field = dialog.querySelector('#target-field');
  const target = field.querySelector('input');
  field.hidden = type === 'daily';
  target.disabled = type === 'daily';
  target.required = type !== 'daily';
  target.max = type === 'monthly' ? 31 : 7;
  target.value = Math.min(Number(target.value) || 3, Number(target.max));
});

dialog.addEventListener('submit', event => {
  if (event.target.id !== 'habit-form') return;
  event.preventDefault();
  const form = event.target;
  const values = new FormData(form);
  const name = values.get('name').trim();
  if (!name) {
    form.elements.name.setCustomValidity('Введите название привычки.');
    form.elements.name.reportValidity();
    form.elements.name.addEventListener('input', () => form.elements.name.setCustomValidity(''), { once: true });
    return;
  }
  const existing = state.habits.find(item => item.id === form.dataset.id);
  const type = values.get('type');
  const habit = {
    id: existing?.id || crypto.randomUUID(),
    name, type, target: type === 'daily' ? 1 : Number(values.get('target')),
    icon: values.get('icon'), color: existing?.color || colors[state.habits.length % colors.length],
    days: existing?.days || [],
  };
  if (existing) state.habits = state.habits.map(item => item === existing ? habit : item);
  else state.habits.push(habit);
  persist(existing ? 'Привычка обновлена' : 'Привычка добавлена');
  dialog.close();
  render();
  dashboard.querySelector(`[data-action="edit"][data-id="${habit.id}"]`)?.focus({ preventScroll: true });
});

addEventListener('hashchange', () => {
  page = location.hash === '#stats' ? 'stats' : 'tracker';
  render();
  window.scrollTo(0, 0);
});

addEventListener('storage', event => {
  if (event.key === storeKey) {
    state = load();
    render();
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  const now = asDate(dayKey(new Date()));
  if (dayKey(now) === dayKey(today)) return;
  if (dayKey(anchor) === dayKey(today)) anchor = now;
  today = now;
  render();
});

document.querySelectorAll('[data-icon]').forEach(element => {
  element.innerHTML = icon(element.dataset.icon);
});

const profileButton = document.querySelector('[data-action="profile"]');
fillAvatar(profileButton.querySelector('.avatar'));
if (telegramUser) {
  profileButton.querySelector('strong').textContent = profileHandle || profileName;
  profileButton.querySelector('small').textContent = 'Аккаунт Telegram';
}

dialog.setAttribute('aria-labelledby', 'dialog-title');
if (telegram?.initData) {
  telegram.ready();
  telegram.expand();
  if (telegram.isVersionAtLeast?.('6.1')) {
    const background = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
    telegram.setHeaderColor(background);
    telegram.setBackgroundColor(background);
  }
}
render();
