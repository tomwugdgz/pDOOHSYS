import { useEffect, useState } from 'react'
import { Box, Card, CardContent, Typography, Skeleton } from '@mui/material'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LabelList,
} from 'recharts'
import { salesApi } from '../api'

const COLORS = ['#007AFF', '#5856D6', '#FF9500', '#34C759', '#FF3B30']

export default function Sales() {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    salesApi.funnel().then((r: any) => {
      const list = Array.isArray(r) ? r : r?.stages || r?.data || []
      setData(list.map((s: any, i: number) => ({
        name: s.stage || s.name || `阶段 ${i + 1}`,
        value: Number(s.count || s.value || 0),
      })))
    }).finally(() => setLoading(false))
  }, [])

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 0.5, fontWeight: 700 }}>销售漏斗</Typography>
      <Typography variant="body2" sx={{ color: '#6E6E73', mb: 3 }}>从线索到成交的全链路转化</Typography>

      <Card sx={{ borderRadius: 4 }}>
        <CardContent>
          {loading ? (
            <Skeleton variant="rounded" height={400} />
          ) : data.length === 0 ? (
            <Typography variant="body2" sx={{ color: '#6E6E73' }}>暂无漏斗数据</Typography>
          ) : (
            <ResponsiveContainer width="100%" height={420}>
              <BarChart data={data} layout="vertical" margin={{ left: 80, right: 60 }}>
                <XAxis type="number" stroke="#6E6E73" />
                <YAxis dataKey="name" type="category" stroke="#6E6E73" width={80} />
                <Tooltip
                  contentStyle={{ background: '#fff', border: '1px solid #E5E5EA', borderRadius: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
                />
                <Bar dataKey="value" radius={[0, 12, 12, 0]}>
                  {data.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                  <LabelList dataKey="value" position="right" style={{ fill: '#1D1D1F', fontWeight: 600 }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </Box>
  )
}
