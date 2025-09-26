import { Link } from 'react-router-dom';
import { BookOpen, MessageCircle, Users, Star, ArrowRight } from 'lucide-react';

export default function HomePage() {
  const genres = [
    { name: 'Fantasy', color: 'bg-purple-100 text-purple-800', members: '2.1k' },
    { name: 'Sci-Fi', color: 'bg-blue-100 text-blue-800', members: '1.8k' },
    { name: 'Romance', color: 'bg-pink-100 text-pink-800', members: '3.2k' },
    { name: 'Mystery', color: 'bg-green-100 text-green-800', members: '1.5k' },
    { name: 'Horror', color: 'bg-red-100 text-red-800', members: '967' },
    { name: 'Non-Fiction', color: 'bg-yellow-100 text-yellow-800', members: '1.2k' },
  ];

  console.log('HomePage rendering')
  return (
    <div className="min-h-screen">
      <section className="bg-gradient-to-br from-blue-50 to-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-5xl font-bold text-gray-900 mb-6">
              Connect with Fellow
              <span className="text-blue-600 block">Book Lovers</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Join genre-based communities, share your reading journey, and discover your next favorite book
              through real-time conversations with passionate readers worldwide.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register" className="inline-flex items-center px-8 py-3 bg-blue-600 text-white font-medium text-lg rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors">
                Start Your Journey
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <Link to="/chat" className="inline-flex items-center px-8 py-3 bg-gray-100 text-gray-700 font-medium text-lg rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors">
                Explore Rooms
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Why BookSocial?
            </h2>
            <p className="text-lg text-gray-600">
              More than just a reading tracker - it's a community
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="bg-blue-100 rounded-full p-4 w-16 h-16 mx-auto mb-4">
                <MessageCircle className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Real-Time Chat</h3>
              <p className="text-gray-600">
                Join live discussions in genre-specific rooms and connect with readers who share your interests.
              </p>
            </div>

            <div className="text-center p-6">
              <div className="bg-blue-100 rounded-full p-4 w-16 h-16 mx-auto mb-4">
                <Users className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Reading Communities</h3>
              <p className="text-gray-600">
                Find your tribe in specialized communities for every genre, from fantasy epics to cozy mysteries.
              </p>
            </div>

            <div className="text-center p-6">
              <div className="bg-blue-100 rounded-full p-4 w-16 h-16 mx-auto mb-4">
                <Star className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Book Discovery</h3>
              <p className="text-gray-600">
                Discover your next great read through community recommendations and reading sessions.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Popular Genre Communities
            </h2>
            <p className="text-lg text-gray-600">
              Join thousands of readers in your favorite genres
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {genres.map((genre) => (
              <div key={genre.name} className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${genre.color}`}>
                    {genre.name}
                  </span>
                  <span className="text-sm text-gray-500">{genre.members} members</span>
                </div>
                <p className="text-gray-600 mb-4">
                  Connect with fellow {genre.name.toLowerCase()} enthusiasts and share your latest discoveries.
                </p>
                <Link
                  to="/register"
                  className="text-blue-600 hover:text-blue-700 font-medium inline-flex items-center"
                >
                  Join Community
                  <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">
            Ready to Connect?
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            Join thousands of book lovers and start meaningful conversations about the stories that move you.
          </p>
          <Link to="/register" className="inline-flex items-center px-8 py-3 bg-blue-600 text-white font-medium text-lg rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors">
            Create Your Account
            <BookOpen className="ml-2 h-5 w-5" />
          </Link>
        </div>
      </section>
    </div>
  );
}