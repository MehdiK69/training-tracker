import { BarChart } from '@mui/x-charts/BarChart'

const AXIS_COLOR = '#4b5048'
const LINE_COLOR = '#dde0d6'

function WeeklyCountChart({ weeks, counts }) {
  return (
    <BarChart
      xAxis={[{ scaleType: 'band', data: weeks }]}
      series={[{ data: counts, label: 'Sessions', color: '#4d7c0f' }]}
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

export default WeeklyCountChart
