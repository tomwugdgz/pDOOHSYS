import { useEffect, useState } from 'react'
import { Box, Card, CardContent, Typography, Stack, TextField, Button, Chip, Avatar } from '@mui/material'
import { dailyApi } from '../api'
import { useAuth } from '../store/auth'
import dayjs from 'dayjs'

export default function Daily() {
  const { user } = useAuth()
  const [rows, setRows] = useState<any[]>([])
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [posting, setPosting] = useState(false)

  const load = () => {
    setLoading(true)
    dailyApi.list().then((r: any) => {
      const list = Array.isArray(r) ? r : r?.items || []
      setRows(list)
    }).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const submit = async () => {
    if (!content.trim()) return
    setPosting(true)
    try {
      await dailyApi.create(content)
      setContent('')
      load()
    } finally {
      setPosting(false)
    }
  }

  // group by date
  const grouped: Record<string, any[]> = {}
  rows.forEach((r) => {
    const d = r.date || (r.created_at && dayjs(r.created_at).format('YYYY-MM-DD'))
    if (!grouped[d]) grouped[d] = []
    grouped[d].push(r)
  })
  const dates = Object.keys(grouped).sort((a, b) => b.localeCompare(a))

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 0.5, fontWeight: 700 }}>日报</Typography>
      <Typography variant="body2" sx={{ color: '#6E6E73', mb: 3 }}>团队每日工作汇报</Typography>

      <Card sx={{ borderRadius: 4, mb: 3 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>写日报</Typography>
          <TextField
            multiline
            rows={3}
            fullWidth
            size="small"
            placeholder="今天做了什么？进展 / 计划 / 风险"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
            <Button variant="contained" disabled={posting || !content.trim()} onClick={submit}>
              {posting ? '提交中...' : '提交日报'}
            </Button>
          </Box>
        </CardContent>
      </Card>

      <Card sx={{ borderRadius: 4 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>历史</Typography>
          {loading ? (
            <Typography variant="body2">加载中...</Typography>
          ) : dates.length === 0 ? (
            <Typography variant="body2" sx={{ color: '#6E6E73' }}>暂无日报</Typography>
          ) : (
            <Stack spacing={3}>
              {dates.map((d) => (
                <Box key={d}>
                  <Chip
                    size="small"
                    label={d}
                    sx={{ mb: 1.5, background: '#007AFF15', color: '#007AFF', fontWeight: 600 }}
                  />
                  <Stack spacing={1}>
                    {grouped[d].map((r) => (
                      <Box
                        key={r.id}
                        sx={{ p: 2, borderRadius: 2, background: '#F5F5F7', display: 'flex', gap: 2 }}
                      >
                        <Avatar sx={{ width: 36, height: 36, background: '#007AFF', fontSize: 14 }}>
                          {r.display_name?.[0] || 'U'}
                        </Avatar>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="caption" sx={{ color: '#6E6E73' }}>
                            {r.display_name || r.username} · {d}
                          </Typography>
                          <Typography variant="body2" sx={{ mt: 0.5 }}>{r.content}</Typography>
                        </Box>
                      </Box>
                    ))}
                  </Stack>
                </Box>
              ))}
            </Stack>
          )}
        </CardContent>
      </Card>
    </Box>
  )
}
