import { useState, useEffect } from 'react';
import { analyticsAPI } from '../api/api';
import { useAuth } from '../context/AuthContext';

export default function AlertPanel() {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    analyticsAPI
      .alertsList()
      .then(setAlerts)
      .catch(() => setAlerts([]));
  }, [user]);

  const unreadCount = alerts.filter((a) => !a.read).length;

  const markRead = async (id) => {
    try {
      await analyticsAPI.alertMarkRead(id);
      setAlerts((prev) => prev.map((a) => (a._id === id ? { ...a, read: true } : a)));
    } catch (_) {}
  };

  if (alerts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl shadow-lg border border-slate-200 hover:bg-slate-50"
      >
        <span className="text-slate-700 font-medium">Alerts</span>
        {unreadCount > 0 && (
          <span className="bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute bottom-12 right-0 w-80 max-h-96 overflow-auto bg-white rounded-xl shadow-xl border border-slate-200 p-2">
          {alerts.slice(0, 20).map((a) => (
            <div
              key={a._id}
              className={`p-3 rounded-lg mb-2 border ${
                a.severity === 'critical'
                  ? 'bg-red-50 border-red-200'
                  : a.severity === 'warning'
                  ? 'bg-amber-50 border-amber-200'
                  : 'bg-slate-50 border-slate-200'
              } ${!a.read ? 'font-medium' : ''}`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-sm text-slate-800">{a.title}</div>
                  <div className="text-xs text-slate-600 mt-0.5">{a.message}</div>
                </div>
                {!a.read && (
                  <button
                    onClick={() => markRead(a._id)}
                    className="text-xs text-primary-600 hover:underline"
                  >
                    Mark read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
