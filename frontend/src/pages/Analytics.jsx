import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import api from '../api';
import TrajectoryChart from '../components/TrajectoryChart';

function trendDir(metrics, idx) {
  if (idx === 0) return 'Steady';
  const prev = metrics[idx - 1].weighted_index;
  const cur = metrics[idx].weighted_index;
  if (cur > prev + 0.2) return 'Up';
  if (cur < prev - 0.2) return 'Down';
  return 'Steady';
}

function drawChart(doc, metrics, x0, y0, w, h) {
  const maxWeek = Math.max(...metrics.map((m) => m.week_number), 1);
  const toX = (week) => x0 + ((week - 1) / Math.max(maxWeek - 1, 1)) * w;
  const toY = (pct) => y0 + h - (pct / 100) * h;

  doc.setDrawColor(200, 68, 68);
  doc.setLineDashPattern([2, 2], 0);
  const threshY = toY(50);
  doc.line(x0, threshY, x0 + w, threshY);
  doc.setLineDashPattern([], 0);

  doc.setDrawColor(74, 93, 78);
  doc.setLineWidth(0.4);
  metrics.forEach((m, i) => {
    const pct = (m.weighted_index / 5) * 100;
    const x = toX(m.week_number);
    const y = toY(pct);
    if (i > 0) {
      const prev = metrics[i - 1];
      const px = toX(prev.week_number);
      const py = toY((prev.weighted_index / 5) * 100);
      doc.line(px, py, x, y);
    }
    doc.circle(x, y, 1.2, 'F');
  });

  doc.setDrawColor(135, 169, 135);
  metrics.forEach((m, i) => {
    const pct = m.gaze_pursuit_accuracy * 100;
    const x = toX(m.week_number);
    const y = toY(pct);
    if (i > 0) {
      const prev = metrics[i - 1];
      const px = toX(prev.week_number);
      const py = toY(prev.gaze_pursuit_accuracy * 100);
      doc.line(px, py, x, y);
    }
  });
}

function generatePdf(child, metrics, reportText, latest) {
  const doc = new jsPDF();
  const week = latest?.week_number || 1;
  const progress = Math.round((latest?.weighted_index / 5) * 100) || 0;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('SAHAY Developmental Progress Report', 14, 20);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Child: ${child.name}`, 14, 30);
  doc.text(`DOB: ${child.date_of_birth}`, 14, 36);
  doc.text(`Week: ${week}`, 14, 42);
  doc.text(`Status: ${latest?.alert_level || 'N/A'}`, 14, 48);
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 54);

  drawChart(doc, metrics, 20, 65, 170, 50);
  doc.setFontSize(8);
  doc.text('Overall Progress (solid)', 20, 122);
  doc.text('Eye Contact Quality (dashed green)', 20, 127);
  doc.text('Concern Threshold (red dashed at 50%)', 20, 132);

  let y = 140;
  doc.setFontSize(7);
  doc.text('Week | Prog% | Trend | Att | Name | Emo | Play | Face% | Eyes% | Status', 14, y);
  y += 5;
  metrics.forEach((m, i) => {
    const row = [
      m.week_number,
      Math.round((m.weighted_index / 5) * 100),
      trendDir(metrics, i),
      m.joint_attention_score,
      m.name_response_score,
      m.social_referencing_score,
      m.play_variety_score,
      Math.round(m.face_presence_ratio * 100),
      Math.round(m.gaze_pursuit_accuracy * 100),
      m.alert_level.slice(0, 12),
    ].join(' | ');
    doc.text(row, 14, y);
    y += 4;
    if (y > 270) return;
  });

  y += 6;
  doc.setFontSize(8);
  doc.text('Scoring: parent sliders 1-5 per domain; composite normalized to progress %.', 14, y);
  y += 8;

  const obsMatch = reportText?.match(/\[DEVELOPMENTAL OBSERVATION SUMMARY\]([\s\S]*?)\[SUPPORTIVE/s);
  const actMatch = reportText?.match(/\[SUPPORTIVE HOME ENGAGEMENT STIMULUS\]([\s\S]*?)\[PEDIATRIC/s);
  const obs = obsMatch ? obsMatch[1].trim().slice(0, 400) : 'See full report on page 2.';
  const act = actMatch ? actMatch[1].trim().slice(0, 300) : 'Engage in daily joint play.';

  doc.setFontSize(9);
  doc.text('Observation:', 14, y);
  y += 5;
  doc.setFontSize(8);
  const obsLines = doc.splitTextToSize(obs, 180);
  doc.text(obsLines, 14, y);
  y += obsLines.length * 4 + 6;
  doc.setFontSize(9);
  doc.text('Suggested activity:', 14, y);
  y += 5;
  doc.setFontSize(8);
  const actLines = doc.splitTextToSize(act, 180);
  doc.text(actLines, 14, y);

  doc.addPage();
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('PEDIATRIC CONSULTATION NOTE', 14, 20);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const pedMatch = reportText?.match(/\[PEDIATRIC CONSULTATION NOTE\]([\s\S]*)/);
  const pedBody = pedMatch ? pedMatch[1].trim() : reportText || '';
  const lines = doc.splitTextToSize(pedBody, 180);
  doc.text(lines, 14, 30);

  const footerY = 285;
  doc.setFontSize(7);
  doc.text(
    'Disclaimer: SAHAY is a parent monitoring tool and is not diagnostic. Clinical decisions require professional evaluation.',
    14,
    footerY,
  );

  doc.save(`SAHAY_${child.name}_Week${week}.pdf`);
}

export default function Analytics() {
  const location = useLocation();
  const [children, setChildren] = useState([]);
  const [childId, setChildId] = useState(location.state?.childId || '');
  const [trajectory, setTrajectory] = useState(null);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/children').then((res) => {
      setChildren(res.data);
      if (!childId && res.data.length) setChildId(String(res.data[0].id));
    });
  }, []);

  useEffect(() => {
    if (!childId) return;
    api.get(`/children/${childId}/trajectory`).then((res) => setTrajectory(res.data));
  }, [childId]);

  const child = children.find((c) => String(c.id) === String(childId));
  const metrics = trajectory?.metrics || [];
  const latest = metrics[metrics.length - 1];

  const generateReport = async () => {
    if (!latest) return;
    setLoading(true);
    try {
      const res = await api.post(
        `/children/${childId}/weeks/${latest.week_number}/generate-report`,
      );
      setReport(res.data);
    } finally {
      setLoading(false);
    }
  };

  const downloadPdf = () => {
    if (!child || !metrics.length) return;
    generatePdf(child, metrics, report?.summary_text || '', latest);
  };

  const zDisplay = latest?.z_score != null
    ? latest.z_score > 0
      ? 'Improving'
      : latest.z_score < -1.5
        ? 'Declining'
        : 'Steady'
    : 'Establishing baseline';

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="font-serif text-3xl text-brand-moss mb-6">Progress Report</h1>

      <select
        value={childId}
        onChange={(e) => setChildId(e.target.value)}
        className="mb-6 px-4 py-2 rounded-lg border border-earth-sand bg-earth-linen"
      >
        {children.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>

      {latest && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-earth-linen border border-earth-sand rounded-xl p-4">
            <p className="text-xs text-brand-moss/60">Overall Progress</p>
            <p className="text-2xl font-serif text-brand-moss">
              {Math.round((latest.weighted_index / 5) * 100)}%
            </p>
          </div>
          <div className="bg-earth-linen border border-earth-sand rounded-xl p-4">
            <p className="text-xs text-brand-moss/60">Eye Contact Quality</p>
            <p className="text-2xl font-serif text-brand-sage">
              {Math.round(latest.gaze_pursuit_accuracy * 100)}%
            </p>
          </div>
          <div className="bg-earth-linen border border-earth-sand rounded-xl p-4">
            <p className="text-xs text-brand-moss/60">Week-to-Week Change</p>
            <p className="text-lg font-medium text-brand-emerald">{zDisplay}</p>
          </div>
          <div className="bg-earth-linen border border-earth-sand rounded-xl p-4">
            <p className="text-xs text-brand-moss/60">Status</p>
            <p className="text-sm font-medium text-brand-emerald">{latest.alert_level}</p>
          </div>
        </div>
      )}

      <div className="bg-earth-linen border border-earth-sand rounded-2xl p-6 mb-8">
        <h2 className="font-serif text-lg text-brand-moss mb-4">Trajectory</h2>
        {metrics.length > 0 ? (
          <TrajectoryChart metrics={metrics} />
        ) : (
          <p className="text-sm text-brand-moss/60">No data yet. Log a weekly assessment.</p>
        )}
        <div className="flex gap-3 mt-2 text-xs text-brand-moss/60">
          <span className="inline-flex items-center gap-1">
            <span className="w-4 h-0.5 bg-brand-moss inline-block" /> Overall Progress
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-4 h-0.5 bg-brand-sage border-dashed inline-block" /> Eye Contact Quality
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={generateReport}
          disabled={!latest || loading}
          className="px-6 py-3 rounded-full bg-brand-sage text-white transition-luxury hover:opacity-90 disabled:opacity-50"
        >
          {loading ? 'Generating...' : 'Generate Report'}
        </button>
        <button
          type="button"
          onClick={downloadPdf}
          disabled={!metrics.length}
          className="px-6 py-3 rounded-full border border-brand-sage text-brand-moss transition-luxury hover:bg-earth-beige disabled:opacity-50"
        >
          Download PDF
        </button>
      </div>

      {report && (
        <div className="mt-8 bg-earth-linen border border-earth-sand rounded-2xl p-6">
          <h3 className="font-serif text-lg text-brand-moss mb-4">Latest Generated Report</h3>
          <pre className="text-xs whitespace-pre-wrap text-brand-moss/80 font-sans">
            {report.summary_text}
          </pre>
        </div>
      )}
    </div>
  );
}
