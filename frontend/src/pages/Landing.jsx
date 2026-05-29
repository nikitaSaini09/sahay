import { Link } from 'react-router-dom';
import { BarChart3, MessageCircle, Video } from 'lucide-react';

const features = [
  {
    icon: BarChart3,
    title: 'Weekly Milestone Tracking',
    text: 'Log four behavioral domains each week and visualize longitudinal progress with parent-friendly charts.',
  },
  {
    icon: Video,
    title: 'Play Video Analysis',
    text: 'Upload short play sessions for computer vision insights on face engagement and gaze quality.',
  },
  {
    icon: MessageCircle,
    title: 'AI Developmental Consultant',
    text: 'Chat with a supportive AI guide and download structured PDF reports for your pediatrician.',
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-earth-beige">
      <header className="max-w-6xl mx-auto px-4 py-6 flex justify-between items-center">
        <span className="font-serif text-3xl text-brand-moss">SAHAY</span>
        <Link
          to="/auth"
          className="px-5 py-2 rounded-full bg-brand-sage text-white text-sm font-medium transition-luxury hover:opacity-90"
        >
          Sign In
        </Link>
      </header>

      <section className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="font-serif text-4xl md:text-5xl text-brand-moss leading-tight mb-6">
          Gentle developmental monitoring for toddlers 12–36 months
        </h1>
        <p className="text-lg text-brand-moss/80 mb-10 max-w-2xl mx-auto">
          SAHAY helps parents track social and play milestones weekly, analyze play videos,
          and share structured progress with their pediatrician.
        </p>
        <Link
          to="/auth"
          className="inline-block px-8 py-3 rounded-full bg-brand-sage text-white font-medium transition-luxury hover:opacity-90"
        >
          Get Started
        </Link>
      </section>

      <section className="max-w-6xl mx-auto px-4 pb-20 grid md:grid-cols-3 gap-6">
        {features.map((f) => (
          <div
            key={f.title}
            className="bg-earth-linen border border-earth-sand rounded-2xl p-6 transition-luxury hover:shadow-md"
          >
            <f.icon className="w-10 h-10 text-brand-sage mb-4" />
            <h3 className="font-serif text-xl text-brand-moss mb-2">{f.title}</h3>
            <p className="text-sm text-brand-moss/75">{f.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
