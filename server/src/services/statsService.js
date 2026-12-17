import { taskRepository } from '../repositories/taskRepository.js';

export const statsService = {
  async getToday(date, userId) {
    const tasks = await taskRepository.getAll(userId);
    const todayTasks = tasks.filter((task) => task.dueDate === date);
    const total = todayTasks.length;
    const done = todayTasks.filter((task) => task.done).length;
    const overdue = tasks.filter(
      (task) => !task.done && typeof task.dueDate === 'string' && task.dueDate < date,
    ).length;
    const percent = total === 0 ? 0 : Math.round((done / total) * 100);

    return { date, total, done, percent, overdue };
  },
};
