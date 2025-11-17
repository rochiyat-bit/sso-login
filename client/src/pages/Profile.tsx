import { useEffect, useState } from 'react';
import { userApi } from '../lib/api';
import { useAuthStore } from '../store/authStore';

interface Activity {
  action: string;
  resource_type?: string;
  resource_id?: string;
  details: any;
  ip_address: string;
  created_at: string;
}

interface Session {
  id: string;
  ip_address: string;
  user_agent: string;
  created_at: string;
  expires_at: string;
}

export default function Profile() {
  const { user, setUser } = useAuthStore();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [name, setName] = useState(user?.name || '');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [activityRes, sessionsRes] = await Promise.all([
        userApi.getActivity(10),
        userApi.getSessions(),
      ]);

      setActivities(activityRes.data.data);
      setSessions(sessionsRes.data.data);
    } catch (error) {
      console.error('Failed to load profile data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await userApi.updateProfile({ name });
      setUser(response.data.data);
      setEditMode(false);
      alert('Profile updated successfully');
    } catch (error) {
      console.error('Failed to update profile:', error);
      alert('Failed to update profile');
    }
  };

  const handleRevokeSession = async (id: string) => {
    if (!confirm('Are you sure you want to revoke this session?')) return;

    try {
      await userApi.revokeSession(id);
      loadData();
    } catch (error) {
      console.error('Failed to revoke session:', error);
      alert('Failed to revoke session');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-semibold text-gray-900">Profile</h1>
          <p className="mt-2 text-sm text-gray-700">
            Manage your account settings and view activity
          </p>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium text-gray-900">
              Personal Information
            </h2>
            {!editMode && (
              <button
                onClick={() => setEditMode(true)}
                className="text-sm text-primary-600 hover:text-primary-800"
              >
                Edit
              </button>
            )}
          </div>

          {editMode ? (
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div>
                <label className="label">Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input"
                  required
                />
              </div>
              <div className="flex space-x-3">
                <button type="submit" className="btn btn-primary">
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditMode(false);
                    setName(user?.name || '');
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              {user?.avatar && (
                <div>
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="h-20 w-20 rounded-full"
                  />
                </div>
              )}
              <div>
                <label className="text-sm text-gray-500">Name</label>
                <p className="mt-1 text-sm font-medium text-gray-900">
                  {user?.name}
                </p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Email</label>
                <p className="mt-1 text-sm font-medium text-gray-900">
                  {user?.email}
                </p>
              </div>
              <div>
                <label className="text-sm text-gray-500">
                  Authentication Method
                </label>
                <p className="mt-1 text-sm font-medium text-green-600">
                  Google OAuth
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Active Sessions
          </h2>
          {sessions.length === 0 ? (
            <p className="text-sm text-gray-500">No active sessions</p>
          ) : (
            <div className="space-y-3">
              {sessions.map((session) => (
                <div
                  key={session.id}
                  className="border border-gray-200 rounded-lg p-3"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {session.user_agent.includes('Chrome')
                          ? 'Chrome'
                          : session.user_agent.includes('Firefox')
                          ? 'Firefox'
                          : session.user_agent.includes('Safari')
                          ? 'Safari'
                          : 'Browser'}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        IP: {session.ip_address}
                      </p>
                      <p className="text-xs text-gray-500">
                        Created: {new Date(session.created_at).toLocaleString()}
                      </p>
                      <p className="text-xs text-gray-500">
                        Expires: {new Date(session.expires_at).toLocaleString()}
                      </p>
                    </div>
                    <button
                      onClick={() => handleRevokeSession(session.id)}
                      className="text-sm text-red-600 hover:text-red-800"
                    >
                      Revoke
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 card">
        <h2 className="text-lg font-medium text-gray-900 mb-4">
          Recent Activity
        </h2>
        {activities.length === 0 ? (
          <p className="text-sm text-gray-500">No recent activity</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Action
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    IP Address
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {activities.map((activity, index) => (
                  <tr key={index}>
                    <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">
                      {activity.action.replace(/_/g, ' ')}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-500">
                      {activity.ip_address}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-500">
                      {new Date(activity.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
