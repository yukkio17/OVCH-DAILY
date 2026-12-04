const dateFormat = new Intl.DateTimeFormat('sv-SE', {
  year: 'numeric', month: '2-digit', day: '2-digit',
});

export const types = {
  daily: { label: 'Каждый день', singular: 'Ежедневная цель', icon: 'sun' },
  weekly: { label: 'Цели на неделю', singular: 'Цель на неделю', icon: 'calendar' },
  monthly: { label: 'Цели на месяц', singular: 'Цель на месяц', icon: 'moon' },
};

export function dayKey(date) {
  return dateFormat.format(date);
}

export function asDate(key) {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day, 12);
}

export function plusDays(date, amount) {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

export function startWeek(date) {
  return plusDays(date, -((date.getDay() + 6) % 7));
}

export function startMonth(date, offset = 0) {
  return new Date(date.getFullYear(), date.getMonth() + offset, 1, 12);
}

export function datesBetween(start, end) {
  const dates = [];
  for (let day = start; day <= end; day = plusDays(day, 1)) dates.push(day);
  return dates;
}

export function viewDays(date, view) {
  if (view === 'week') {
    const monday = startWeek(date);
    return datesBetween(monday, plusDays(monday, 6));
  }
  return datesBetween(startMonth(date), plusDays(startMonth(date, 1), -1));
}

export function counted(habit, dates) {
  return dates.reduce((total, date) => total + Number(habit.days.includes(dayKey(date))), 0);
}

export function goalForDay(habit, date) {
  const dates = viewDays(date, habit.type === 'monthly' ? 'month' : 'week');
  const target = habit.type === 'daily' ? dates.length : habit.target;
  const count = counted(habit, dates);
  return { count, target, percent: Math.round(count / target * 100) };
}

export function periodsInView(habit, anchor, view) {
  if (habit.type === 'monthly') return [goalForDay(habit, anchor)];
  const dates = viewDays(anchor, view);
  if (habit.type === 'daily') {
    const count = counted(habit, dates);
    return [{ count, target: dates.length, percent: Math.round(count / dates.length * 100) }];
  }
  const mondays = [...new Set(dates.map(date => dayKey(startWeek(date))))];
  return mondays.map(monday => goalForDay(habit, asDate(monday)));
}

export function progress(habit, anchor, view) {
  const result = periodsInView(habit, anchor, view).reduce((sum, period) => ({
    count: sum.count + period.count,
    target: sum.target + period.target,
  }), { count: 0, target: 0 });
  return { ...result, percent: Math.round(result.count / result.target * 100) };
}

export function cellStatus(habit, date) {
  if (habit.days.includes(dayKey(date))) return 'done';
  if (habit.type !== 'daily') {
    const goal = goalForDay(habit, date);
    if (goal.count >= goal.target) return 'rest';
  }
  return 'empty';
}

export function sample(today) {
  const monday = startWeek(today);
  const last = (today.getDay() + 6) % 7;
  const demo = [
    ['training', 'Тренировка дома', 'weekly', 3, 'dumbbell', 'lime', [0, 2, 4]],
    ['reading', 'Чтение', 'weekly', 4, 'book', 'purple', [0, 1, 3]],
    ['walk', 'Прогулка', 'weekly', 5, 'footprints', 'blue', [0, 1, 2, 4]],
    ['museum', 'Поход в музей', 'monthly', 2, 'sparkles', 'peach', [2]],
    ['journal', 'Дневник', 'daily', 1, 'pen', 'purple', [0, 2, 3]],
    ['meditation', 'Медитация', 'daily', 1, 'sun', 'lime', [0, 1, 2, 3, 4]],
  ];
  return demo.map(([id, name, type, target, icon, color, weekdays]) => ({
    id, name, type, target, icon, color,
    days: [...new Set([
      ...weekdays.map(day => dayKey(plusDays(monday, day - 7))),
      ...weekdays.filter(day => day <= last).map(day => dayKey(plusDays(monday, day))),
    ])],
  }));
}
