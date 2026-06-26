import { Pdooh } from '../agents';
import { logger } from '../utils/logger';

export interface MessageVO {
  customerKey: string;
  brand: string;
  contact: string;
  phone: string;
  industry: string;
  lastContact: string;
  status: 'pending' | 'contacted' | 'closed';
}

interface CustomerRow {
  客户简称?: string;
  品牌名称?: string;
  决策城市?: string;
  行业?: string;
  联系人?: string;
  部门?: string;
  职务?: string;
  手机?: string;
  座机?: string;
  组织机构?: string;
}

export async function getPending(limit = 20): Promise<MessageVO[]> {
  try {
    const raw = (await Pdooh.queryCustomers(undefined, undefined, limit)) as unknown;
    if (!Array.isArray(raw)) return [];
    return (raw as CustomerRow[]).slice(0, limit).map((c, i) => ({
      customerKey: c['客户简称'] ?? c['品牌名称'] ?? `customer-${i}`,
      brand: c['品牌名称'] ?? c['客户简称'] ?? '-',
      contact: c['联系人'] ?? '-',
      phone: c['手机'] ?? c['座机'] ?? '-',
      industry: c['行业'] ?? '-',
      lastContact: '3 天前',
      status: 'pending',
    }));
  } catch (e) {
    logger.warn({ err: e }, 'messages.pending.fail');
    return [];
  }
}

/**
 * 一键生成开场白（基于客户品牌 + 行业，用规则模板，无 token 成本）
 */
export function generateReply(customerId: string, context: string): { content: string; template: string } {
  const templates = [
    (brand: string, industry: string) => `您好 ${brand} 总，我是亲邻传媒的 ${context || '小王'}。看到 ${industry || '贵'} 行业最近活动密集，我们 6 月档期还剩 3 个核心城市的天窗，可以聊聊吗？`,
    (brand: string, industry: string) => `${brand} 总好，关注到您 ${industry || '品牌'} 上半年新品节奏快，我们单元门 + 广告门的精准组合可以做到 CPM 6 元以内。`,
    (brand: string, industry: string) => `Hi ${brand}，我是亲邻阿涛。我们刚做完 ${industry || '快消'} 行业的 ROI 报告，30 万预算 ROI 中性 60%+，方案可以发您看看。`,
  ];
  const tpl = templates[Math.floor(Math.random() * templates.length)];
  const brand = customerId.split('-')[0] || '客户';
  const industry = '';
  const content = tpl(brand, industry);
  return { content, template: 'rule-based' };
}
