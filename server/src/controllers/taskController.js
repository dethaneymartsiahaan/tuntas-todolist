import { taskService } from '../services/taskService.js';

export async function listTasks(req, res) {
  const result = await taskService.list(req.query);
  res.status(200).json(result);
}

export async function getTask(req, res) {
  const task = await taskService.getById(req.params.id);
  res.status(200).json({ data: task });
}

export async function createTask(req, res) {
  const task = await taskService.create(req.body);
  res.status(201).location(`/api/v1/tasks/${task.id}`).json({ data: task });
}

export async function updateTask(req, res) {
  const task = await taskService.update(req.params.id, req.body);
  res.status(200).json({ data: task });
}

export async function deleteTask(req, res) {
  await taskService.remove(req.params.id);
  res.status(204).send();
}
