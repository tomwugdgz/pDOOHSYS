import { useState } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import { Box, Card, CardContent, TextField, Button, Typography, Stack, Chip } from '@mui/material'
import { authApi } from '../api/auth'
import { authStore, useAuth } from '../store/auth'

const DEMO_ACCOUNTS = [
  { username: 'admin', label: '系统管理员', color: '#FF3B30' },
  { username: 'boss', label: 'Tom 老板', color: '#FF9500' },
  { username: 'sales01', label: '销售-小王', color: '#007AFF' },
  { username: 'cs01', label: '客服-小李', color: '#34C759' },
  { username: 'ops01', label: '运营-小张', color: '#5856D6' },
  { username: 'rd01', label: '研发-小陈', color: '#AF52DE' },
]

export default function Login() {
  const { token } = useAuth()
  const nav = useNavigate()
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('123456')
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState('')

  if (token) return <Navigate to="/dashboard" replace />

  const onLogin = async () => {
    setErr('')
    setLoading(true)
    try {
      const r = await authApi.login(username, password)
      authStore.set(r.token, r.user)
      nav('/dashboard')
    } catch (e: any) {
      setErr(e?.response?.data?.message || '登录失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(180deg, #F5F5F7 0%, #E5E5EA 100%)',
        p: 2,
      }}
    >
      <Card sx={{ width: 420, overflow: 'visible', borderRadius: 4 }}>
        <Box
          sx={{
            height: 80,
            background: 'linear-gradient(135deg, #007AFF 0%, #5856D6 100%)',
            borderRadius: '16px 16px 0 0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Typography variant="h4" sx={{ color: '#fff', fontWeight: 700, letterSpacing: -1 }}>
            AIpDOOH
          </Typography>
        </Box>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="body2" sx={{ color: '#6E6E73', mb: 3 }}>
            户外广告智能管理 · 一键登录
          </Typography>

          <Stack spacing={2}>
            <TextField
              label="用户名"
              size="small"
              fullWidth
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <TextField
              label="密码"
              size="small"
              type="password"
              fullWidth
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onLogin()}
            />
            {err && (
              <Typography variant="caption" sx={{ color: '#FF3B30' }}>
                {err}
              </Typography>
            )}
            <Button
              variant="contained"
              size="large"
              onClick={onLogin}
              disabled={loading}
              sx={{ mt: 1, py: 1.2 }}
            >
              {loading ? '登录中...' : '登录'}
            </Button>
          </Stack>

          <Box sx={{ mt: 3 }}>
            <Typography variant="caption" sx={{ color: '#6E6E73', display: 'block', mb: 1 }}>
              Demo 账号一键填充（密码全部 123456）
            </Typography>
            <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
              {DEMO_ACCOUNTS.map((a) => (
                <Chip
                  key={a.username}
                  label={a.label}
                  size="small"
                  onClick={() => {
                    setUsername(a.username)
                    setPassword('123456')
                  }}
                  sx={{
                    background: `${a.color}15`,
                    color: a.color,
                    fontWeight: 500,
                    border: `1px solid ${a.color}30`,
                  }}
                />
              ))}
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </Box>
  )
}
