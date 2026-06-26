import { Box, Card, CardContent, Typography, Grid, Chip, Stack } from '@mui/material'

const DOCS = [
  { title: 'AIpDOOH 系统使用手册', tags: ['入门', '系统'], desc: '快速上手指南', color: '#007AFF' },
  { title: 'pDOOH 户外广告规范', tags: ['规范', '行业'], desc: '行业标准与最佳实践', color: '#34C759' },
  { title: '销售漏斗方法论', tags: ['销售', '方法'], desc: '从线索到成交的转化框架', color: '#FF9500' },
  { title: '客户拜访 SOP', tags: ['SOP', '销售'], desc: '销售日常标准作业程序', color: '#5856D6' },
  { title: '创意素材审核标准', tags: ['素材', '审核'], desc: '素材过审 checklist', color: '#AF52DE' },
  { title: 'AI 蒸馏白皮书', tags: ['AI', '方法论'], desc: '业务数据化决策路径', color: '#FF3B30' },
]

export default function Knowledge() {
  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 0.5, fontWeight: 700 }}>知识库</Typography>
      <Typography variant="body2" sx={{ color: '#6E6E73', mb: 3 }}>团队知识沉淀</Typography>

      <Grid container spacing={3}>
        {DOCS.map((d, i) => (
          <Grid item xs={12} sm={6} md={4} key={i}>
            <Card sx={{ borderRadius: 4, height: '100%', cursor: 'pointer', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)' } }}>
              <CardContent>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 3,
                    background: `${d.color}15`,
                    color: d.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 24,
                    fontWeight: 700,
                    mb: 2,
                  }}
                >
                  📘
                </Box>
                <Typography variant="h6" sx={{ mb: 1 }}>
                  {d.title}
                </Typography>
                <Typography variant="body2" sx={{ color: '#6E6E73', mb: 2 }}>
                  {d.desc}
                </Typography>
                <Stack direction="row" spacing={0.5}>
                  {d.tags.map((t) => (
                    <Chip key={t} label={t} size="small" sx={{ background: '#F5F5F7' }} />
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  )
}
