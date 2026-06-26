import { useEffect, useState } from 'react'
import {
  Box, Card, CardContent, Typography, Table, TableBody, TableCell, TableHead,
  TableRow, Button, Chip, Stack,
} from '@mui/material'
import { pendingApi } from '../api'

const TYPE_LABEL: Record<string, string> = {
  contract: '合同',
  creative: '素材',
  campaign: '计划',
}

const TYPE_COLOR: Record<string, string> = {
  contract: '#007AFF',
  creative: '#FF9500',
  campaign: '#34C759',
}

export default function Pending() {
  const [rows, setRows] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    pendingApi.list().then((r: any) => {
      const list = Array.isArray(r) ? r : r?.items || []
      setRows(list)
    }).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const decide = async (id: number, action: 'approve' | 'reject') => {
    await pendingApi.decide(id, action, action === 'approve' ? '已批准' : '已驳回')
    load()
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 0.5, fontWeight: 700 }}>待审批</Typography>
      <Typography variant="body2" sx={{ color: '#6E6E73', mb: 3 }}>合同 / 素材 / 计划审批流</Typography>

      <Card sx={{ borderRadius: 4 }}>
        <CardContent>
          {loading ? (
            <Typography variant="body2">加载中...</Typography>
          ) : rows.length === 0 ? (
            <Typography variant="body2" sx={{ color: '#6E6E73' }}>暂无待审批</Typography>
          ) : (
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>类型</TableCell>
                  <TableCell>编号</TableCell>
                  <TableCell>说明</TableCell>
                  <TableCell>申请人</TableCell>
                  <TableCell>状态</TableCell>
                  <TableCell align="right">操作</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((r) => (
                  <TableRow key={r.id} hover>
                    <TableCell>
                      <Chip
                        size="small"
                        label={TYPE_LABEL[r.type] || r.type}
                        sx={{ background: `${TYPE_COLOR[r.type] || '#8E8E93'}15`, color: TYPE_COLOR[r.type] || '#8E8E93' }}
                      />
                    </TableCell>
                    <TableCell sx={{ fontFamily: 'monospace' }}>{r.ref_id}</TableCell>
                    <TableCell>{r.comment}</TableCell>
                    <TableCell>{r.requester_name || '-'}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={r.status === 'pending' ? '待审' : r.status === 'approved' ? '已通过' : '已驳回'}
                        color={r.status === 'pending' ? 'warning' : r.status === 'approved' ? 'success' : 'error'}
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell align="right">
                      {r.status === 'pending' ? (
                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                          <Button size="small" variant="contained" color="success" onClick={() => decide(r.id, 'approve')}>
                            通过
                          </Button>
                          <Button size="small" variant="outlined" color="error" onClick={() => decide(r.id, 'reject')}>
                            驳回
                          </Button>
                        </Stack>
                      ) : (
                        <Typography variant="caption" sx={{ color: '#6E6E73' }}>—</Typography>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </Box>
  )
}
