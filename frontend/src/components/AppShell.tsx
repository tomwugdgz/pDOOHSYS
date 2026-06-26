import { ReactNode, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Box, Drawer, List, ListItemButton, ListItemIcon, ListItemText,
  AppBar, Toolbar, Typography, IconButton, Menu, MenuItem, Avatar, Chip,
} from '@mui/material'
import DashboardIcon from '@mui/icons-material/Dashboard'
import HourglassTopIcon from '@mui/icons-material/HourglassTop'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import TimelineIcon from '@mui/icons-material/Timeline'
import EditNoteIcon from '@mui/icons-material/EditNote'
import PsychologyIcon from '@mui/icons-material/Psychology'
import SmartToyIcon from '@mui/icons-material/SmartToy'
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks'
import LogoutIcon from '@mui/icons-material/Logout'
import { useAuth, authStore } from '../store/auth'

const NAV = [
  { to: '/dashboard', label: '仪表盘', icon: <DashboardIcon /> },
  { to: '/pending', label: '待审批', icon: <HourglassTopIcon /> },
  { to: '/sales', label: '销售漏斗', icon: <TrendingUpIcon /> },
  { to: '/progress', label: '进度甘特', icon: <TimelineIcon /> },
  { to: '/daily', label: '日报', icon: <EditNoteIcon /> },
  { to: '/decision', label: 'AI 决策助手', icon: <PsychologyIcon /> },
  { to: '/agent', label: '智能体监控', icon: <SmartToyIcon /> },
  { to: '/knowledge', label: '知识库', icon: <LibraryBooksIcon /> },
]

const DRAWER_W = 240

export default function AppShell() {
  const { user } = useAuth()
  const nav = useNavigate()
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)

  const handleLogout = () => {
    authStore.clear()
    nav('/login')
  }

  const roleColors: Record<string, string> = {
    admin: '#FF3B30',
    boss: '#FF9500',
    sales: '#007AFF',
    cs: '#34C759',
    ops: '#5856D6',
    rd: '#AF52DE',
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Drawer
        variant="permanent"
        sx={{
          width: DRAWER_W,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: DRAWER_W,
            boxSizing: 'border-box',
            borderRight: '1px solid #E5E5EA',
            background: '#FFFFFF',
          },
        }}
      >
        <Box sx={{ p: 3, pb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#007AFF' }}>
            AIpDOOH
          </Typography>
          <Typography variant="caption" sx={{ color: '#6E6E73' }}>
            户外广告智能管理
          </Typography>
        </Box>
        <List sx={{ px: 1 }}>
          {NAV.map((n) => (
            <ListItemButton
              key={n.to}
              component={NavLink}
              to={n.to}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                color: '#6E6E73',
                '&.active': {
                  background: 'rgba(0,122,255,0.08)',
                  color: '#007AFF',
                  fontWeight: 600,
                },
                '&:hover': { background: 'rgba(0,0,0,0.04)' },
              }}
            >
              <ListItemIcon sx={{ minWidth: 36, color: 'inherit' }}>{n.icon}</ListItemIcon>
              <ListItemText primary={n.label} primaryTypographyProps={{ fontSize: 14 }} />
            </ListItemButton>
          ))}
        </List>
      </Drawer>

      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <AppBar
          position="sticky"
          elevation={0}
          sx={{
            background: 'rgba(255,255,255,0.85)',
            backdropFilter: 'blur(20px)',
            borderBottom: '1px solid #E5E5EA',
            color: '#1D1D1F',
          }}
        >
          <Toolbar sx={{ justifyContent: 'flex-end', gap: 2 }}>
            {user && (
              <>
                <Chip
                  size="small"
                  label={user.role.toUpperCase()}
                  sx={{
                    background: roleColors[user.role] || '#8E8E93',
                    color: '#fff',
                    fontWeight: 600,
                    fontSize: 11,
                  }}
                />
                <Box
                  onClick={(e) => setAnchor(e.currentTarget)}
                  sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer' }}
                >
                  <Avatar sx={{ width: 32, height: 32, background: '#007AFF', fontSize: 14 }}>
                    {user.displayName?.[0] || user.username[0]}
                  </Avatar>
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
                      {user.displayName || user.username}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#6E6E73' }}>
                      @{user.username}
                    </Typography>
                  </Box>
                </Box>
                <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)}>
                  <MenuItem onClick={handleLogout}>
                    <LogoutIcon fontSize="small" sx={{ mr: 1 }} />
                    退出登录
                  </MenuItem>
                </Menu>
              </>
            )}
          </Toolbar>
        </AppBar>
        <Box sx={{ flex: 1, p: 4, overflow: 'auto' }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  )
}
