import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { dark, toggleDark } = useTheme();

  return (
    <header className="flex items-center justify-between px-4 md:px-6 py-3 border-b border-gray-200 dark:border-gray-800">
      <div className="md:hidden font-bold">💵 Expense Tracker</div>
      <div className="flex-1" />
      <div className="flex items-center gap-4">
        <button
          onClick={toggleDark}
          className="text-lg px-2 py-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
          title="Toggle dark mode"
        >
          {dark ? '☀️' : '🌙'}
        </button>
        <span className="text-sm text-gray-500 dark:text-gray-400 hidden sm:inline">{user?.email}</span>
        <button
          onClick={logout}
          className="text-sm px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700"
        >
          Log out
        </button>
      </div>
    </header>
  );
}
