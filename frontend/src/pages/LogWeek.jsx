import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Upload } from 'lucide-react';
import api from '../api';

const tracks = [
  {
    key: 'social_referencing_score',
    title: 'Social Referencing and Shared Joy',
    question:
      'Does your child naturally look at your face to share excitement when playing with a toy or seeing something new?',
  },
  {
    key: 'name_response_score',
    title: 'Auditory Orienting Response',
    question:
      "When you call your child's name from across the room, how promptly and consistently do they turn their head to look at you?",
  },
  {
    key: 'joint_attention_score',
    title: 'Gaze Modulation and Triadic Attention',
    question:
      'Does your child easily follow your eyes or finger point to look at an object across the room?',
  },
  {
    key: 'play_variety_score',
    title: 'Imitative and Functional Play',
    question:
      'How frequently does your child copy simple actions during play (such as clapping hands, rolling a car, or feeding a stuffed animal)?',
  },
];

export default function LogWeek() {
  const location = useLocation();
  const [children, setChildren] = useState([]);
  const [childId, setChildId] = useState(location.state?.childId || '');
  const [scores, setScores] = useState({
    joint_attention_score: 3,
    name_response_score: 3,
    social_referencing_score: 3,
    play_variety_score: 3,
  });
  const [message, setMessage] = useState('');
  const [videoFile, setVideoFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get('/children').then((res) => {
      setChildren(res.data);
      if (!childId && res.data.length) setChildId(String(res.data[0].id));
    });
  }, []);

  const submitScores = async () => {
    if (!childId) return;
    setSubmitting(true);
    setMessage('');
    try {
      await api.post(`/children/${childId}/weekly-entry`, scores);
      setMessage('Weekly scores saved. You can now upload a play video.');
    } catch (err) {
      setMessage(err.response?.data?.detail || 'Failed to save scores');
    } finally {
      setSubmitting(false);
    }
  };

  const uploadVideo = async () => {
    if (!childId || !videoFile) return;
    setSubmitting(true);
    const form = new FormData();
    form.append('file', videoFile);
    try {
      await api.post(`/children/${childId}/upload-video`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setMessage('Video analyzed and metrics updated.');
      setVideoFile(null);
    } catch (err) {
      setMessage(err.response?.data?.detail || 'Video upload failed. Save scores first.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="font-serif text-3xl text-brand-moss mb-6">Weekly Assessment</h1>

      <div className="mb-6">
        <label className="block text-sm text-brand-moss mb-1">Select child</label>
        <select
          value={childId}
          onChange={(e) => setChildId(e.target.value)}
          className="w-full px-4 py-2 rounded-lg border border-earth-sand bg-earth-linen transition-luxury"
        >
          {children.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-8">
        {tracks.map((t) => (
          <div key={t.key} className="bg-earth-linen border border-earth-sand rounded-2xl p-6">
            <h3 className="font-serif text-lg text-brand-moss mb-1">{t.title}</h3>
            <p className="text-sm text-brand-moss/70 mb-4">{t.question}</p>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min={1}
                max={5}
                step={1}
                value={scores[t.key]}
                onChange={(e) =>
                  setScores((s) => ({ ...s, [t.key]: Number(e.target.value) }))
                }
              />
              <span className="text-brand-emerald font-semibold w-8 text-center">{scores[t.key]}</span>
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={submitScores}
        disabled={submitting}
        className="mt-8 w-full py-3 rounded-full bg-brand-sage text-white font-medium transition-luxury hover:opacity-90 disabled:opacity-50"
      >
        Save Weekly Scores
      </button>

      <div
        className="mt-8 border-2 border-dashed border-earth-sand rounded-2xl p-8 text-center bg-earth-linen transition-luxury hover:border-brand-sage"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const f = e.dataTransfer.files[0];
          if (f) setVideoFile(f);
        }}
      >
        <Upload className="w-10 h-10 mx-auto text-brand-sage mb-3" />
        <p className="text-brand-moss mb-2">Drag and drop a play video, or browse</p>
        <input
          type="file"
          accept="video/*"
          onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
          className="text-sm"
        />
        {videoFile && (
          <p className="text-sm text-brand-moss/60 mt-2">{videoFile.name}</p>
        )}
        <button
          type="button"
          onClick={uploadVideo}
          disabled={!videoFile || submitting}
          className="mt-4 px-6 py-2 rounded-full border border-brand-sage text-brand-moss text-sm transition-luxury hover:bg-earth-beige disabled:opacity-50"
        >
          Upload and Analyze Video
        </button>
      </div>

      {message && <p className="mt-4 text-sm text-brand-emerald">{message}</p>}
    </div>
  );
}
