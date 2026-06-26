/**
 * 角色权限矩阵 + 错误码 + 菜单常量
 */
export const ROLE_PERMISSIONS: Record<string, string[]> = {
  admin: ['*'],
  boss: [
    'dashboard', 'decision', 'sales', 'messages', 'pending', 'progress',
    'agent', 'daily', 'map', 'community', 'contracts', 'creative',
    'service', 'knowledge', 'data',
  ],
  sales: ['dashboard', 'decision', 'sales', 'messages', 'pending', 'progress', 'daily'],
  cs: ['dashboard', 'messages', 'service', 'contracts', 'daily'],
  ops: ['dashboard', 'decision', 'map', 'community', 'progress', 'creative', 'daily'],
  rd: ['dashboard', 'agent', 'rd', 'data'],
};

export const MENU_ITEMS: Array<{ key: string; path: string; label: string; icon: string; group: string }> = [
  { key: 'dashboard',  path: '/dashboard',  label: '今日工作台',   icon: 'Home',          group: 'work' },
  { key: 'decision',   path: '/decision',   label: '经营决策',     icon: 'Psychology',    group: 'work' },
  { key: 'sales',      path: '/sales',      label: '销售作战卡',   icon: 'TrendingUp',    group: 'work' },
  { key: 'messages',   path: '/messages',   label: '消息待任务',   icon: 'ChatBubble',    group: 'work' },
  { key: 'pending',    path: '/pending',    label: '待确认',       icon: 'HourglassTop',  group: 'work' },
  { key: 'progress',   path: '/progress',   label: '全面进度',     icon: 'Timeline',      group: 'work' },
  { key: 'agent',      path: '/agent',      label: '智能体交付',   icon: 'SmartToy',      group: 'tech' },
  { key: 'daily',      path: '/daily',      label: '每日日报',     icon: 'EditNote',      group: 'work' },
  { key: 'map',        path: '/map',        label: '作战地图',     icon: 'Map',           group: 'biz' },
  { key: 'community',  path: '/community',  label: '社区看板',     icon: 'People',        group: 'biz' },
  { key: 'contracts',  path: '/contracts',  label: '合同兑现',     icon: 'Description',   group: 'biz' },
  { key: 'creative',   path: '/creative',   label: '素材生产',     icon: 'Palette',       group: 'biz' },
  { key: 'service',    path: '/service',    label: '客服服务',     icon: 'Support',       group: 'biz' },
  { key: 'knowledge',  path: '/knowledge',  label: '公司知识库',   icon: 'MenuBook',      group: 'biz' },
  { key: 'rd',         path: '/rd',         label: '产品研发',     icon: 'Science',       group: 'tech' },
  { key: 'data',       path: '/data',       label: '数据连接',     icon: 'Storage',       group: 'tech' },
];

/** 统一 API 响应错误码 */
export const ERROR_CODES = {
  OK: 0,
  UNAUTHORIZED: 1001,
  TOKEN_EXPIRED: 1002,
  FORBIDDEN: 1003,
  BAD_REQUEST: 2001,
  NOT_FOUND: 2002,
  CONFLICT: 2003,
  INTERNAL: 5000,
  AGENT_NETWORK: 5001,
  AGENT_TIMEOUT: 5002,
  AGENT_BAD_RESPONSE: 5003,
  DB_ERROR: 5004,
} as const;

export const APPROVAL_TYPES = ['contract', 'creative', 'campaign'] as const;
export const APPROVAL_STATUS = ['pending', 'approved', 'rejected'] as const;
export const HEALTH_STATUS = ['up', 'down', 'degraded'] as const;
export const USER_ROLES = ['admin', 'boss', 'sales', 'cs', 'ops', 'rd'] as const;
