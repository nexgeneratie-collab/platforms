import { redis } from '@/lib/redis';
import { tasksKey } from '@/lib/redis-keys';
import {
  MaintenanceTaskListSchema,
  MaintenanceTaskSchema,
  type MaintenanceTask,
  type MaintenanceTaskStatus
} from '@/lib/schemas';

export async function getTasks(tenantSlug: string) {
  const data = await redis.get(tasksKey(tenantSlug));
  const parsed = MaintenanceTaskListSchema.safeParse(data ?? []);
  return parsed.success ? parsed.data : [];
}

export async function addTask(
  tenantSlug: string,
  input: Pick<MaintenanceTask, 'title'> & Partial<Pick<MaintenanceTask, 'notes' | 'dueAt'>>
) {
  const now = Date.now();
  const tasks = await getTasks(tenantSlug);
  const task = MaintenanceTaskSchema.parse({
    id: crypto.randomUUID(),
    title: input.title,
    status: 'open',
    dueAt: input.dueAt,
    notes: input.notes ?? '',
    createdAt: now,
    updatedAt: now
  });

  const next = [task, ...tasks];
  await redis.set(tasksKey(tenantSlug), next);
  return task;
}

export async function updateTaskStatus(
  tenantSlug: string,
  taskId: string,
  status: MaintenanceTaskStatus
) {
  const tasks = await getTasks(tenantSlug);
  const now = Date.now();
  const next = tasks.map((t) =>
    t.id === taskId ? { ...t, status, updatedAt: now } : t
  );
  await redis.set(tasksKey(tenantSlug), next);
}

export async function updateTaskNotes(
  tenantSlug: string,
  taskId: string,
  notes: string
) {
  const tasks = await getTasks(tenantSlug);
  const now = Date.now();
  const next = tasks.map((t) =>
    t.id === taskId ? { ...t, notes, updatedAt: now } : t
  );
  await redis.set(tasksKey(tenantSlug), next);
}

export async function deleteTask(tenantSlug: string, taskId: string) {
  const tasks = await getTasks(tenantSlug);
  const next = tasks.filter((t) => t.id !== taskId);
  await redis.set(tasksKey(tenantSlug), next);
}
