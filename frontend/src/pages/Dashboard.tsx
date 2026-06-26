import { useEffect, useState } from 'react'
import { Box, Card, CardContent, Grid, Typography, Stack, Skeleton } from '@mui/material'
import SmartToyIcon from '@mui/icons-material/SmartToy'
import HourglassTopIcon from '@mui/icons-material/HourglassTop'
import EditNoteIcon from '@mui/icons-material/EditNote'
import PsychologyIcon from '@mui/icons-material/Psychology'
import { dashboardApi } from '../api'

const ICON_MAP: Record<string, any> = {
  SmartToy: SmartToyIcon,
  HourglassTop: HourglassTopIcon,
  EditNote: EditNoteIcon,
  Psychology: PsychologyIcon,
}

export default function Dashboard() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    dashboardApi.summary()
      .then((r) => setData(r))
      .catch((e) => console.error('dashboard error', e))
      .finally(() => setLoading(false))
  }, [])

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 0.5, fontWeight: 700 }}>
        仪表盘
      </Typography>
      <Typography variant="body2" sx={{ color: '#6E6E73', mb: 3 }}>
        实时经营数据 · 来自后端 API
      </Typography>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Grid item xs={12} sm={6} md={3} key={i}>
                <Skeleton variant="rounded" height={140} />
              </Grid>
            ))
          : data?.kpi?.map((k: any) => {
              const Icon = ICON_MAP[k.icon] || SmartToyIcon
              return (
                <Grid item xs={12} sm={6} md={3} key={k.key}>
                  <Card sx={{ borderRadius: 4, transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-2px)' } }}>
                    <CardContent>
                      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={2}>
                        <Box
                          sx={{
                            width: 44,
                            height: 44,
                            borderRadius: 3,
                            background: `${k.color}15`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: k.color,
                          }}
                        >
                          <Icon />
                        </Box>
                      </Stack>
                      <Typography variant="h3" sx={{ fontWeight: 700, color: '#1D1D1F', mb: 0.5 }}>
                        {k.value}
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#6E6E73' }}>
                        {k.label}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              )
            })}
      </Grid>

      <Card sx={{ borderRadius: 4 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>
            实时活动
          </Typography>
          {loading ? (
            <Stack spacing={1}>
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} variant="text" height={32} />
              ))}
            </Stack>
          ) : data?.recent?.length ? (
            <Stack spacing={1.5}>
              {data.recent.map((r: any) => (
                <Box
                  key={r.id}
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    background: '#F5F5F7',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {r.text}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#6E6E73' }}>
                      {r.user} · {r.at}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Stack>
          ) : (
            <Typography variant="body2" sx={{ color: '#6E6E73' }}>
              暂无活动
            </Typography>
          )}
        </CardContent>
      </Card>
    </Box>
  )
}
