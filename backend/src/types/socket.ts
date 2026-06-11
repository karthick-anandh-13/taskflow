export enum SocketEvent {
  // Task events
  TASK_CREATED = 'task:created',
  TASK_UPDATED = 'task:updated',
  TASK_DELETED = 'task:deleted',
  TASK_STATUS_CHANGED = 'task:statusChanged',

  // User presence
  USER_JOINED = 'user:joined',
  USER_LEFT = 'user:left',

  // Errors
  ERROR = 'error',
}

export interface TaskSocketPayload {
  taskId: string;
  userId: string;
  data?: unknown;
}
