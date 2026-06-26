import { useEffect, useState } from 'react'
import { Box, Card, CardContent, Typography, Grid, Skeleton, Chip, Stack } from '@mui/material'
import SmartToyIcon from '@mui/icons-material/SmartToy'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import ErrorIcon from '@mui/icons-material/Error'
import { agentApi } from '../api'

const AGENT_META: Record<string, { name: string; desc: string; color: string; port: string }> = {
  PdoohAgent: { name: 'pDOOH Agent', desc: '点位查询 / 投前分析', color: '#007AFF', port: '5002' },
  TomAgent: { name: 'Tom Agent', desc: '客户管理 / 商机跟进', color: '#FF9500', port: '5003' },
  RoiAgent: { name: 'ROI Agent', desc: '效果归因 / 收益分析', color: '#34C759', port: '5004' },
  CompeteAgent: { name: '竞品 Agent', desc: '竞品监控 / 价格监测', color: '#5856D6', port: '5005' },
}

export default function Agent() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const load = () => {
      agentApi.health().then(setData).finally(() => setLoading(false))
    }
    load()
    const t = setInterval(() => setTick((x) => x + 1), 30000)
    return () => clearInterval(t)
  }, [tick])

  const agents = data?.agents || data?.items || []

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 0.5, fontWeight: 700 }}>智能体监控</Typography>
      <Typography variant="body2" sx={{ color: '#6E6E73', mb: 3 }}>4 个 Agent 健康状态 · 30s 自动刷新</Typography>

      <Grid container spacing={3}>
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Grid item xs={12} sm={6} md={3} key={i}>
                <Skeleton variant="rounded" height={200} />
              </Grid>
            ))
          : Object.keys(AGENT_META).map((id) => {
              const meta = AGENT_META[id]
              const live = agents.find((a: any) => a.id === id || a.name === id)
              const ok = live?.status === 'ok' || live?.status === 'healthy' || live?.online
              return (
                <Grid item xs={12} sm={6} md={3} key={id}>
                  <Card sx={{ borderRadius: 4, position: 'relative', overflow: 'visible' }}>
                    <Box
                      sx={{
                        position: 'absolute',
                        top: -8,
                        right: 16,
                        width: 16,
                        height: 16,
                        borderRadius: '50%',
                        background: ok ? '#34C759' : '#FF3B30',
                        boxShadow: `0 0 0 4px ${ok ? '#34C75930' : '#FF3B3030'}`,
                        animation: 'pulse 2s infinite',
                        '@keyframes pulse': {
                          '0%': { boxShadow: `0 0 0 0 ${ok ? '#34C75950' : '#FF3B3050'}` },
                          '70%': { boxShadow: `0 0 0 8px ${ok ? '#34C75900' : '#FF3B3000'}` },
                          '100%': { boxShadow: `0 0 0 0 ${ok ? '#34C75900' : '#FF3B3000'}` },
                        },
                      }}
                    />
                    <CardContent>
                      <Stack direction="row" spacing={1.5} alignItems="center" mb={2}>
                        <Box
                          sx={{
                            width: 44,
                            height: 44,
                            borderRadius: 3,
                            background: `${meta.color}15`,
                            color: meta.color,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <SmartToyIcon />
                        </Box>
                        <Box>
                          <Typography variant="body1" sx={{ fontWeight: 600 }}>
                            {meta.name}
                          </Typography>
                          <Typography variant="caption" sx={{ color: '#6E6E73' }}>
                            :{meta.port}
                          </Typography>
                        </Box>
                      </Stack>
                      <Typography variant="body2" sx={{ color: '#6E6E73', mb: 2 }}>
                        {meta.desc}
                      </Typography>
                      <Stack direction="row" spacing={1} alignItems="center">
                        {ok ? (
                          <CheckCircleIcon sx={{ color: '#34C759', fontSize: 18 }} />
                        ) : (
                          <ErrorIcon sx={{ color: '#FF3B30', fontSize: 18 }} />
                        )}
                        <Chip
                          size="small"
                          label={ok ? '在线' : '离线'}
                          color={ok ? 'success' : 'error'}
                          variant="outlined"
                        />
                        {live?.latency && (
                          <Typography variant="caption" sx={{ color: '#6E6E73' }}>
                            {live.latency}ms
                          </Typography>
                        )}
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              )
            })}
      </Grid>
    </Box>
  )
}
