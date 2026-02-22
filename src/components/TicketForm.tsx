import React, { useState } from 'react';
import { 
  db, 
  auth,
  collection,
  addDoc,
  serverTimestamp
} from '../firebase';
import { ISSUE_TYPES } from '../types';
import { motion } from 'motion/react';
import { Send, AlertCircle } from 'lucide-react';

export default function TicketForm({ onSuccess }: { onSuccess: () => void }) {
  const [issueType, setIssueType] = useState(ISSUE_TYPES[0]);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !auth.currentUser || !db) {
      setError('Database or Authentication service is not available.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await addDoc(collection(db, 'tickets'), {
        userId: auth.currentUser.uid,
        userName: auth.currentUser.displayName || 'Anonymous',
        userEmail: auth.currentUser.email,
        issueType,
        description,
        status: 'Open',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setDescription('');
      onSuccess();
    } catch (err: any) {
      setError('Failed to submit ticket. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white rounded-xl shadow-sm border border-slate-200 p-6"
    >
      <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
        <AlertCircle className="text-indigo-600" />
        New IT Request
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Issue Category</label>
          <select
            className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
            value={issueType}
            onChange={(e) => setIssueType(e.target.value)}
          >
            {ISSUE_TYPES.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Description (Max 300 chars)
          </label>
          <textarea
            required
            maxLength={300}
            rows={4}
            className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
            placeholder="Please describe your problem in detail..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className="text-right text-xs text-slate-400 mt-1">
            {description.length}/300
          </div>
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-indigo-100"
        >
          {loading ? 'Submitting...' : (
            <><Send size={18} /> Submit Ticket</>
          )}
        </button>
      </form>
    </motion.div>
  );
}
