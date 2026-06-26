import { useEffect, useState } from 'react'
import { Box, Card, CardContent, Typography, Skeleton } from '@mui/material'
import { progressApi } from '../api'

const COLORS = ['#007AFF', '#34C759', '#FF9500', '#5856D6', '#FF3B30']

export default function Progress() {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    progressApi.gantt().then((r: any) => {
      const list = Array.isArray(r) ? r : r?.items || r?.data || []
      setData(list)
    }).finally(() => setLoading(false))
  }, [])

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 0.5, fontWeight: 700 }}>进度甘特</Typography>
      <Typography variant="body2" sx={{ color: '#6E6E73', mb: 3 }}>项目时间线</Typography>

      <Card sx={{ borderRadius: 4 }}>
        <CardContent>
          {loading ? (
            <Skeleton variant="rounded" height={400} />
          ) : data.length === 0 ? (
            <Typography variant="body2" sx={{ color: '#6E6E73' }}>暂无项目</Typography>
          ) : (
            <Box>
              {data.map((item: any, i: number) => (
                <Box
                  key={i}
                  sx={{
                    p: 2,
                    mb: 1.5,
                    borderRadius: 2,
                    background: '#F5F5F7',
                    borderLeft: `4px solid ${COLORS[i % COLORS.length]}`,
                  }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {item.name || item.project || `项目 ${i + 1}`}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#6E6E73' }}>
                      {item.start || item.start_date} ~ {item.end || item.end_date}
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      height: 8,
                      borderRadius: 4,
                      background: '#E5E5EA',
                      overflow: 'hidden',
                    }}
                  >
                    <Box
                      sx={{
                        height: '100%',
                        width: `${Math.min(100, Math.max(0, item.progress || 50))}%`,
                        background: COLORS[i % COLORS.length],
                        transition: 'width 0.6s',
                      }}
                    />
                  </Box>
                </Box>
              ))}
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  )
}
