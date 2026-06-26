import { useState } from 'react'
import { Box, Card, CardContent, Typography, TextField, Button, Stack, Avatar, Skeleton } from '@mui/material'
import SendIcon from '@mui/icons-material/Send'
import PsychologyIcon from '@mui/icons-material/Psychology'
import { decisionApi } from '../api'

interface Msg {
  role: 'user' | 'ai'
  text: string
  meta?: any
}

export default function Decision() {
  const [messages, setMessages] = useState<Msg[]>([
    { role: 'ai', text: '你好，我是 AIpDOOH 决策助手。可以问关于业务、ROI、点位、客户、行业的问题。' },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  const send = async () => {
    const q = input.trim()
    if (!q) return
    setMessages((m) => [...m, { role: 'user', text: q }])
    setInput('')
    setLoading(true)
    try {
      const r: any = await decisionApi.ask(q)
      setMessages((m) => [
        ...m,
        { role: 'ai', text: r?.answer || r?.response || JSON.stringify(r, null, 2), meta: r },
      ])
    } catch (e: any) {
      setMessages((m) => [
        ...m,
        { role: 'ai', text: '出错了：' + (e?.response?.data?.message || e?.message) },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 140px)' }}>
      <Typography variant="h4" sx={{ mb: 0.5, fontWeight: 700 }}>AI 决策助手</Typography>
      <Typography variant="body2" sx={{ color: '#6E6E73', mb: 3 }}>AI 蒸馏 · 业务问询</Typography>

      <Card sx={{ borderRadius: 4, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <CardContent sx={{ flex: 1, overflow: 'auto', pb: 1 }}>
          <Stack spacing={2}>
            {messages.map((m, i) => (
              <Box
                key={i}
                sx={{
                  display: 'flex',
                  gap: 1.5,
                  flexDirection: m.role === 'user' ? 'row-reverse' : 'row',
                }}
              >
                <Avatar
                  sx={{
                    width: 36,
                    height: 36,
                    background: m.role === 'user' ? '#007AFF' : '#5856D6',
                  }}
                >
                  {m.role === 'user' ? 'U' : <PsychologyIcon fontSize="small" />}
                </Avatar>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 3,
                    maxWidth: '70%',
                    background: m.role === 'user' ? '#007AFF' : '#F5F5F7',
                    color: m.role === 'user' ? '#fff' : '#1D1D1F',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                  }}
                >
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                    {m.text}
                  </Typography>
                </Box>
              </Box>
            ))}
            {loading && (
              <Box sx={{ display: 'flex', gap: 1.5 }}>
                <Avatar sx={{ width: 36, height: 36, background: '#5856D6' }}>
                  <PsychologyIcon fontSize="small" />
                </Avatar>
                <Box sx={{ p: 2, borderRadius: 3, background: '#F5F5F7' }}>
                  <Skeleton width={120} />
                </Box>
              </Box>
            )}
          </Stack>
        </CardContent>
        <Box sx={{ p: 2, borderTop: '1px solid #E5E5EA' }}>
          <Stack direction="row" spacing={1}>
            <TextField
              size="small"
              fullWidth
              placeholder="问点什么...例如：广州比亚迪项目 ROI 怎么样？"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), send())}
            />
            <Button variant="contained" endIcon={<SendIcon />} onClick={send} disabled={loading || !input.trim()}>
              发送
            </Button>
          </Stack>
        </Box>
      </Card>
    </Box>
  )
}
