/**
 * 预留 8 页统一返回空数据 + 接入指南
 */
export function emptyPage(pageKey: string, pageName: string) {
  return {
    page: pageKey,
    name: pageName,
    empty: true,
    data: null,
    guide: {
      status: 'skeleton',
      dataSource: '待 Tom 提供接入方式（CSV / API / 第三方平台）',
      contact: 'Tom 17665188615',
      fields: [
        { name: 'id',        type: 'string', required: true,  note: '业务主键' },
        { name: 'name',      type: 'string', required: true,  note: '名称' },
        { name: 'updatedAt', type: 'string', required: false, note: '更新时间' },
      ],
      nextSteps: [
        '1. Tom 提供数据源（API / CSV / 数据库）',
        '2. 工程师编写数据接入层（services/xxx.service.ts）',
        '3. 前端从 skeleton 升级为完整功能',
        '4. 接入鉴权 + RBAC',
      ],
    },
  };
}
