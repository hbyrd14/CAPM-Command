import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

const label = (day: string) => {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export function ReadinessChart({ data }: { data: { day: string; value: number }[] }) {
  if (data.length < 2) {
    return (
      <p className="grid h-60 place-items-center rounded-md bg-ground px-6 text-center text-sm text-muted">
        The trend line starts after your second day of study.
      </p>
    )
  }
  return (
    <div className="h-60" role="img" aria-label={`Readiness went from ${data[0].value} on ${label(data[0].day)} to ${data.at(-1)!.value} on ${label(data.at(-1)!.day)}`}>
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: -18 }}>
          <CartesianGrid vertical={false} stroke="var(--color-line)" strokeOpacity={0.6} />
          <XAxis dataKey="day" tickFormatter={label} tick={{ fill: 'var(--color-muted)', fontSize: 13 }} tickLine={false} axisLine={{ stroke: 'var(--color-line)' }} minTickGap={36} />
          <YAxis domain={[0, 100]} ticks={[0, 50, 100]} tick={{ fill: 'var(--color-muted)', fontSize: 13 }} tickLine={false} axisLine={false} />
          <Tooltip
            labelFormatter={(day) => label(String(day))}
            formatter={(value) => [String(value), 'Readiness']}
            contentStyle={{ background: 'var(--color-raised)', border: 0, borderRadius: 6 }}
            itemStyle={{ color: 'var(--color-ink)' }}
            labelStyle={{ color: 'var(--color-muted)' }}
            cursor={{ stroke: 'var(--color-muted)' }}
          />
          <Area dataKey="value" type="linear" stroke="var(--color-amber)" strokeWidth={2} fill="var(--color-amber)" fillOpacity={0.12} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
