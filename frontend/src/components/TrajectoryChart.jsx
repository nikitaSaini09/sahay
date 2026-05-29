import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';

function statusLabel(progress, eye) {
  if (progress < 50 || eye < 50) return 'Needs Attention';
  if (progress < 65) return 'Consult Advised';
  return 'On Track';
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-earth-linen border border-earth-sand rounded-lg p-3 shadow-sm text-sm">
      <p className="font-semibold text-brand-moss">Week {d.week}</p>
      <p>Overall Progress: {d.progress}%</p>
      <p>Eye Contact Quality: {d.eyeContact}%</p>
      <p className="text-brand-emerald mt-1">Status: {d.status}</p>
    </div>
  );
}

export default function TrajectoryChart({ metrics }) {
  const data = metrics.map((m) => {
    const progress = Math.round((m.weighted_index / 5) * 100);
    const eyeContact = Math.round(m.gaze_pursuit_accuracy * 100);
    return {
      week: m.week_number,
      progress,
      eyeContact,
      status: statusLabel(progress, eyeContact),
    };
  });

  return (
    <ResponsiveContainer width="100%" height={320}>
      <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#EDE8E0" />
        <XAxis dataKey="week" label={{ value: 'Week', position: 'insideBottom', offset: -5 }} />
        <YAxis domain={[0, 100]} label={{ value: 'Score (%)', angle: -90, position: 'insideLeft' }} />
        <Tooltip content={<CustomTooltip />} />
        <ReferenceLine y={50} stroke="#c44" strokeDasharray="4 4" label="Needs attention below this line" />
        <Line
          type="monotone"
          dataKey="progress"
          name="Overall Progress"
          stroke="#4A5D4E"
          strokeWidth={2}
          dot={{ r: 4 }}
        />
        <Line
          type="monotone"
          dataKey="eyeContact"
          name="Eye Contact Quality"
          stroke="#87A987"
          strokeWidth={2}
          strokeDasharray="6 4"
          dot={{ r: 3 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
