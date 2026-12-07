import { LineChart } from '@mui/x-charts/LineChart'
import { formatDate } from '../utils'

const AXIS_COLOR = '#4b5048'
const LINE_COLOR = '#dde0d6'

function ProgressChart({ dates, weights }) {
  return (
    <LineChart
      xAxis={[{
        scaleType: 'point',
        data: dates,
        valueFormatter: (value) => formatDate(value),
      }]}
      series={[{ data: weights, label: 'Weight (kg)', color: '#b45309' }]}
      height={260}
      grid={{ horizontal: true }}
      sx={{
        '& .MuiChartsAxis-tickLabel': { fill: AXIS_COLOR, fontFamily: 'IBM Plex Mono, monospace', fontSize: 11 },
        '& .MuiChartsAxis-line': { stroke: LINE_COLOR },
        '& .MuiChartsAxis-tick': { stroke: LINE_COLOR },
        '& .MuiChartsGrid-line': { stroke: LINE_COLOR },
        '& .MuiChartsLegend-series text': { fill: '#14171a !important', fontFamily: 'IBM Plex Mono, monospace' },
      }}
    />
  )
}

export default ProgressChart
