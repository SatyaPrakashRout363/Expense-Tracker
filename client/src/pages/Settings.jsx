import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Layout from '../components/Layout';

export default function Settings() {
  const { user } = useAuth();
  const { dark, toggleDark } = useTheme();

  return (
    <Layout>
      <h1 className="text-2xl font-bold mb-6">Settings</h1>

      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700 max-w-md space-y-4">
        <div>
          <div className="text-xs text-gray-500 mb-1">Account</div>
          <div className="font-medium">{user?.email}</div>
        </div>

        <div className="flex items-center justify-between border-t border-gray-100 dark:border-gray-700 pt-4">
          <div>
            <div className="font-medium">Dark mode</div>
            <div className="text-xs text-gray-500">Toggle light/dark theme</div>
          </div>
          <button
            onClick={toggleDark}
            className={`w-12 h-6 rounded-full relative transition ${dark ? 'bg-indigo-600' : 'bg-gray-300'}`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                dark ? 'translate-x-6' : ''
              }`}
            />
          </button>
        </div>
      </div>
    </Layout>
  );
}
