import React, { useEffect, useState } from 'react';
import { 
  auth, 
  db, 
  isFirebaseConfigured,
  onAuthStateChanged,
  signOut,
  collection,
  query,
  where,
  onSnapshot,
  orderBy
} from './firebase';
import { Ticket, ADMIN_EMAILS } from './types';
import { User } from 'firebase/auth'; // Keep User type from SDK
import Auth from './components/Auth';
import TicketForm from './components/TicketForm';
import TicketCard from './components/TicketCard';
import AdminPanel from './components/AdminPanel';
import SetupGuide from './components/SetupGuide';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LogOut, 
  LayoutDashboard, 
  Shield, 
  Plus, 
  Bell,
  X
} from 'lucide-react';
import { cn } from './lib/utils';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'user' | 'admin'>('user');
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [showNewTicket, setShowNewTicket] = useState(false);
  const [notification, setNotification] = useState<{ message: string, type: 'success' | 'info' } | null>(null);

  const isAdmin = user && ADMIN_EMAILS.includes(user.email || '');

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
      if (u && ADMIN_EMAILS.includes(u.email || '')) {
        setView('admin');
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!user || !db) return;

    const q = view === 'user' 
      ? query(collection(db, 'tickets'), where('userId', '==', user.uid), orderBy('createdAt', 'desc'))
      : query(collection(db, 'tickets'), orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newTickets = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Ticket));
      
      // Check for status changes to show notifications
      if (tickets.length > 0 && view === 'user') {
        newTickets.forEach(newT => {
          const oldT = tickets.find(t => t.id === newT.id);
          if (oldT && oldT.status !== newT.status) {
            if (newT.status === 'Resolved') {
              setNotification({ message: `Ticket "${newT.issueType}" has been resolved!`, type: 'success' });
              if (Notification.permission === 'granted') {
                new Notification('Ticket Resolved', { body: `Your IT ticket "${newT.issueType}" is now resolved.` });
              }
            } else if (newT.status === 'In Progress') {
              setNotification({ message: `IT team is now working on: ${newT.issueType}`, type: 'info' });
            }
          }
        });
      }
      
      setTickets(newTickets);
    });

    return unsubscribe;
  }, [user, view]);

  useEffect(() => {
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  if (!isFirebaseConfigured) {
    return <SetupGuide />;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Notification Bar */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className={cn(
              "sticky top-0 z-50 px-4 py-3 flex items-center justify-between shadow-md",
              notification.type === 'success' ? "bg-emerald-600 text-white" : "bg-indigo-600 text-white"
            )}
          >
            <div className="flex items-center gap-2 text-sm font-medium">
              <Bell size={18} />
              {notification.message}
            </div>
            <button onClick={() => setNotification(null)} className="p-1 hover:bg-white/20 rounded-full transition-colors">
              <X size={18} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-100">
                <Shield className="text-white w-5 h-5" />
              </div>
              <span className="font-bold text-slate-900 hidden sm:block">Infinigent IT</span>
            </div>

            <nav className="flex items-center gap-4">
              {isAdmin && (
                <div className="flex bg-slate-100 p-1 rounded-lg">
                  <button
                    onClick={() => setView('user')}
                    className={cn(
                      "px-3 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2",
                      view === 'user' ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                    )}
                  >
                    <LayoutDashboard size={16} /> User
                  </button>
                  <button
                    onClick={() => setView('admin')}
                    className={cn(
                      "px-3 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2",
                      view === 'admin' ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                    )}
                  >
                    <Shield size={16} /> Admin
                  </button>
                </div>
              )}
              
              <div className="h-6 w-px bg-slate-200 mx-2" />
              
              <div className="flex items-center gap-3">
                <div className="hidden md:block text-right">
                  <div className="text-sm font-semibold text-slate-900">{user.displayName}</div>
                  <div className="text-xs text-slate-500">{user.email}</div>
                </div>
                <button
                  onClick={() => signOut(auth)}
                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                  title="Sign Out"
                >
                  <LogOut size={20} />
                </button>
              </div>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {view === 'admin' ? (
          <AdminPanel />
        ) : (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">My Tickets</h1>
                <p className="text-slate-500 text-sm">Track your IT support requests</p>
              </div>
              <button
                onClick={() => setShowNewTicket(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-semibold flex items-center gap-2 shadow-lg shadow-indigo-100 transition-all active:scale-95"
              >
                <Plus size={18} /> New Request
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence mode="popLayout">
                {tickets.map((ticket) => (
                  <TicketCard key={ticket.id} ticket={ticket} />
                ))}
              </AnimatePresence>
              {tickets.length === 0 && (
                <div className="col-span-full py-20 text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-100 rounded-full mb-4">
                    <LayoutDashboard className="text-slate-300 w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-medium text-slate-900">No tickets yet</h3>
                  <p className="text-slate-500">Submit your first IT request using the button above.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* New Ticket Modal */}
      <AnimatePresence>
        {showNewTicket && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowNewTicket(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg"
            >
              <TicketForm onSuccess={() => setShowNewTicket(false)} />
              <button
                onClick={() => setShowNewTicket(false)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
