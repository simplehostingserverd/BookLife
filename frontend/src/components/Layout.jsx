import { Outlet } from 'react-router-dom';
import StaggeredMenu from './StaggeredMenu';

export default function Layout() {

  const navItems = [
    { label: "Home", link: "/", ariaLabel: "Home" },
    { label: "Dashboard", link: "/dashboard", ariaLabel: "Dashboard" },
    { label: "Chat Rooms", link: "/chat", ariaLabel: "Chat Rooms" },
    { label: "Profile", link: "/profile", ariaLabel: "Profile" }
  ];

  console.log('Layout component rendering')
  return (
    <div className="min-h-screen flex flex-col">
      <StaggeredMenu items={navItems} socialItems={[]} displaySocials={false} />

      <main className="flex-1 bg-gray-50 dark:bg-gray-900">
        <Outlet />
      </main>

      <footer className="bg-gray-800 dark:bg-gray-900 text-white dark:text-gray-300 border-t dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <p>&copy; 2024 BookSocial. Connect with fellow book lovers.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}