import { format } from 'date-fns';
import { Ticket } from '../types';
import { motion } from 'motion/react';
import { Clock, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';

const statusConfig = {
  'Open': { icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-100' },
  'In Progress': { icon: Loader2, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-100' },
  'Resolved': { icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-100' }
};

export default function TicketCard({ ticket, key }: { ticket: Ticket, key?: string }) {
  const config = statusConfig[ticket.status];
  const Icon = config.icon;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "p-5 rounded-xl border bg-white shadow-sm transition-all hover:shadow-md",
        config.border
      )}
    >
      <div className="flex justify-between items-start mb-3">
        <div className={cn("flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold", config.bg, config.color)}>
          <Icon size={14} className={ticket.status === 'In Progress' ? 'animate-spin' : ''} />
          {ticket.status}
        </div>
        <div className="text-xs text-slate-400 flex items-center gap-1">
          <Clock size={12} />
          {ticket.createdAt ? format(ticket.createdAt.toDate(), 'MMM d, h:mm a') : 'Just now'}
        </div>
      </div>
      
      <h3 className="font-bold text-slate-900 mb-1">{ticket.issueType}</h3>
      <p className="text-sm text-slate-600 line-clamp-2 mb-4">{ticket.description}</p>
      
      {ticket.status === 'Resolved' && ticket.resolvedAt && (
        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs text-emerald-600 font-medium">
          <CheckCircle2 size={14} />
          Resolved on {format(ticket.resolvedAt.toDate(), 'MMM d, h:mm a')}
        </div>
      )}
    </motion.div>
  );
}
