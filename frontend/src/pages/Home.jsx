// pages/Home.jsx - Landing page
import { Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

const Home = () => {
  const { isAuthenticated } = useAuth();

  const features = [
    {
      icon: '🔍',
      title: 'Find Nearby Tutors',
      description: 'Discover qualified tutors in your area with our intelligent location-based search.',
    },
    {
      icon: '🗺️',
      title: 'Map View',
      description: 'See tutors on an interactive map and find the closest ones to you.',
    },
    {
      icon: '💬',
      title: 'Real-Time Chat',
      description: 'Connect instantly with tutors through our WhatsApp-style messaging system.',
    },
    {
      icon: '👥',
      title: 'Study Groups',
      description: 'Create or join study groups to learn together with peers and tutors.',
    },
    {
      icon: '⭐',
      title: 'Reviews & Ratings',
      description: 'Read authentic reviews and make informed decisions about your tutor.',
    },
    {
      icon: '🤖',
      title: 'Smart Recommendations',
      description: 'Our AI matches you with the best tutors based on your interests and location.',
    },
  ];

  return (
    <div className="page-container">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background gradient effects */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent-500/10 rounded-full blur-3xl"></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-32">
          <div className="text-center max-w-4xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-500/10 border border-primary-500/20 mb-8 animate-fade-in">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
              <span className="text-sm text-primary-300 font-medium">Platform is live — Find your perfect tutor today</span>
            </div>

            {/* Heading */}
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-tight mb-6 animate-slide-up">
              Find the Best
              <br />
              <span className="gradient-text">Offline Tutors</span>
              <br />
              Near You
            </h1>

            {/* Subtitle */}
            <p className="text-lg sm:text-xl text-dark-300 max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: '0.1s' }}>
              Connect with qualified tutors in your neighborhood. Learn in-person with personalized
              attention, flexible scheduling, and competitive pricing.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              {isAuthenticated ? (
                <Link to="/find-tutors" className="btn-primary text-lg !px-8 !py-4">
                  🔍 Find Tutors Now
                </Link>
              ) : (
                <>
                  <Link to="/register" className="btn-primary text-lg !px-8 !py-4">
                    Get Started Free
                  </Link>
                  <Link to="/login" className="btn-secondary text-lg !px-8 !py-4">
                    Sign In
                  </Link>
                </>
              )}
            </div>

            {/* Stats */}
            <div className="flex items-center justify-center gap-8 sm:gap-16 mt-16 animate-fade-in" style={{ animationDelay: '0.3s' }}>
              {[
                { value: '500+', label: 'Tutors' },
                { value: '2000+', label: 'Students' },
                { value: '15+', label: 'Subjects' },
                { value: '4.8★', label: 'Avg Rating' },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <p className="text-2xl sm:text-3xl font-bold gradient-text">{stat.value}</p>
                  <p className="text-sm text-dark-400 mt-1">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Everything You Need to <span className="gradient-text">Learn Better</span>
          </h2>
          <p className="text-dark-400 max-w-2xl mx-auto">
            Our platform provides all the tools you need to find, connect with, and learn from the best tutors.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="glass-card-hover p-6 group"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="w-12 h-12 bg-gradient-to-br from-primary-500/20 to-accent-500/20 rounded-xl flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">
                {feature.icon}
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
              <p className="text-sm text-dark-400 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="glass-card p-12 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-primary-500/5 to-accent-500/5"></div>
          <div className="relative">
            <h2 className="text-3xl font-bold text-white mb-4">
              Ready to Start Learning?
            </h2>
            <p className="text-dark-300 mb-8 max-w-lg mx-auto">
              Join thousands of students who have found their perfect tutor. Get started today — it's free!
            </p>
            <Link
              to={isAuthenticated ? '/find-tutors' : '/register'}
              className="btn-primary text-lg !px-10 !py-4"
            >
              {isAuthenticated ? 'Find Tutors' : 'Create Free Account'}
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-dark-800 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-accent-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">T</span>
              </div>
              <span className="font-semibold text-white">TutorFinder</span>
            </div>
            <p className="text-sm text-dark-500">
              © 2026 TutorFinder. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
