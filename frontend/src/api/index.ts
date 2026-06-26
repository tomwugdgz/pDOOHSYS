import { api, unwrap } from './client'

export const dashboardApi = {
  summary: () => unwrap<any>(api.get('/dashboard/summary')),
}

export const pendingApi = {
  list: () => unwrap<any>(api.get('/pending')),
  decide: (id: number, action: 'approve' | 'reject', comment?: string) =>
    unwrap<any>(api.post(`/pending/${id}/decide`, { action, comment })),
}

export const salesApi = {
  funnel: () => unwrap<any>(api.get('/sales/funnel')),
}

export const progressApi = {
  gantt: () => unwrap<any>(api.get('/progress/gantt')),
}

export const dailyApi = {
  list: (params?: { user_id?: number; date_from?: string; date_to?: string }) =>
    unwrap<any>(api.get('/daily', { params })),
  create: (content: string, date?: string) =>
    unwrap<any>(api.post('/daily', { content, date })),
}

export const decisionApi = {
  ask: (question: string) =>
    unwrap<any>(api.get('/decision/ask', { params: { question } })),
}

export const agentApi = {
  health: () => unwrap<any>(api.get('/agent/health')),
}

export const messagesApi = {
  list: () => unwrap<any>(api.get('/messages')),
}
