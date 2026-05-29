import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../api';

export default function Dashboard() {
  const [children, setChildren] = useState([]);
  const [summaries, setSummaries] = useState({});
  const [carouselIdx, setCarouselIdx] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/children').then(async (res) => {
      setChildren(res.data);
      const sums = {};
      for (const c of res.data) {
        const t = await api.get(`/children/${c.id}/trajectory`);
        sums[c.id] = t.data;
      }
      setSummaries(sums);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 text-brand-moss">Loading dashboard...</div>
    );
  }

  const current = children[carouselIdx];
  const traj = current ? summaries[current.id] : null;
  const latest = traj?.metrics?.slice(-1)[0];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="font-serif text-3xl text-brand-moss mb-2">Parent Dashboard</h1>
      <p className="text-brand-moss/70 mb-8">Track each child&apos;s developmental journey week by week.</p>

      {children.length === 0 ? (
        <div className="bg-earth-linen border border-earth-sand rounded-2xl p-8 text-center">
          <p className="mb-4">No children registered yet.</p>
          <Link to="/add-child" className="text-brand-emerald font-medium hover:underline">
            Add your first child
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-earth-linen border border-earth-sand rounded-2xl p-6 relative">
              <div className="flex items-center justify-between mb-4">
                <button
                  type="button"
                  onClick={() => setCarouselIdx((i) => (i - 1 + children.length) % children.length)}
                  className="p-2 rounded-full hover:bg-earth-beige transition-luxury"
                >
                  <ChevronLeft />
                </button>
                <h2 className="font-serif text-2xl text-brand-moss">{current?.name}</h2>
                <button
                  type="button"
                  onClick={() => setCarouselIdx((i) => (i + 1) % children.length)}
                  className="p-2 rounded-full hover:bg-earth-beige transition-luxury"
                >
                  <ChevronRight />
                </button>
              </div>
              <p className="text-sm text-brand-moss/60 text-center mb-4">
                Born {current?.date_of_birth} · Profile: {current?.profile_type}
              </p>
              {latest && (
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="bg-earth-beige rounded-lg p-3">
                    <span className="text-brand-moss/60">Latest status</span>
                    <p className="font-medium text-brand-emerald">{latest.alert_level}</p>
                  </div>
                  <div className="bg-earth-beige rounded-lg p-3">
                    <span className="text-brand-moss/60">Week</span>
                    <p className="font-medium">{latest.week_number} logged · Week {traj.current_week} next</p>
                  </div>
                </div>
              )}
              <div className="flex gap-3 mt-6 justify-center flex-wrap">
                <Link
                  to="/log-week"
                  state={{ childId: current.id }}
                  className="px-4 py-2 rounded-full bg-brand-sage text-white text-sm transition-luxury hover:opacity-90"
                >
                  Log Assessment
                </Link>
                <Link
                  to="/analytics"
                  state={{ childId: current.id }}
                  className="px-4 py-2 rounded-full border border-brand-sage text-brand-moss text-sm transition-luxury hover:bg-earth-beige"
                >
                  Progress Report
                </Link>
              </div>
            </div>

            <div className="bg-earth-linen border border-earth-sand rounded-2xl p-6">
              <h3 className="font-serif text-lg text-brand-moss mb-4">Weekly Workflow</h3>
              <ol className="space-y-3 text-sm text-brand-moss/80">
                <li>1. Complete four behavioral sliders on Log Assessment</li>
                <li>2. Upload a short play video for eye contact analysis</li>
                <li>3. Review trajectory on Progress Report</li>
                <li>4. Chat with AI Consultant or download PDF for pediatrician</li>
              </ol>
            </div>
          </div>

          <aside className="space-y-4">
            <div className="bg-earth-linen border border-earth-sand rounded-2xl p-5">
              <h3 className="font-serif text-lg text-brand-moss mb-3">Your Children</h3>
              <ul className="space-y-2">
                {children.map((c, i) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => setCarouselIdx(i)}
                      className={`w-full text-left px-3 py-2 rounded-lg transition-luxury ${
                        i === carouselIdx ? 'bg-brand-sage/20 text-brand-emerald' : 'hover:bg-earth-beige'
                      }`}
                    >
                      {c.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {latest && (
              <div className="bg-earth-linen border border-earth-sand rounded-2xl p-5 text-sm">
                <h3 className="font-serif text-lg text-brand-moss mb-3">Latest Scores</h3>
                <p>Overall Progress: {Math.round((latest.weighted_index / 5) * 100)}%</p>
                <p>Eye Contact Quality: {Math.round(latest.gaze_pursuit_accuracy * 100)}%</p>
                <p className="mt-2 text-brand-moss/60">
                  Streak: {traj.metrics.length} week{traj.metrics.length !== 1 ? 's' : ''} logged
                </p>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
