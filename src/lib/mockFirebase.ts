import { Ticket, TicketStatus } from '../types';

// Simple EventEmitter for mock real-time updates
class MockEmitter {
  private listeners: Function[] = [];
  subscribe(fn: Function) {
    this.listeners.push(fn);
    return () => {
      this.listeners = this.listeners.filter(l => l !== fn);
    };
  }
  emit() {
    this.listeners.forEach(l => l());
  }
}

const ticketEmitter = new MockEmitter();

export const mockAuth = {
  currentUser: {
    uid: 'demo-user-123',
    displayName: 'Demo Employee',
    email: 'employee@company.com'
  },
  onAuthStateChanged: (callback: Function) => {
    callback({
      uid: 'demo-user-123',
      displayName: 'Demo Employee',
      email: 'employee@company.com'
    });
    return () => {};
  },
  signInWithEmailAndPassword: async () => {},
  createUserWithEmailAndPassword: async () => ({ user: { uid: 'new-user' } }),
  updateProfile: async () => {},
  signOut: async () => {
    window.location.reload();
  }
};

export const mockDb = {
  // Mocking Firestore functions
};

export const getMockTickets = (): Ticket[] => {
  const stored = localStorage.getItem('infinigent_tickets');
  if (!stored) {
    const initialData = [
      {
        id: '1',
        userId: 'demo-user-123',
        userName: 'Demo Employee',
        userEmail: 'employee@company.com',
        issueType: "WiFi/Internet not connecting",
        description: "My internet is very slow in the conference room.",
        status: 'Open',
        createdAt: new Date(Date.now() - 3600000).toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: '2',
        userId: 'demo-user-123',
        userName: 'Demo Employee',
        userEmail: 'employee@company.com',
        issueType: "Printer not working",
        description: "The main floor printer is jammed again.",
        status: 'In Progress',
        createdAt: new Date(Date.now() - 7200000).toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];
    localStorage.setItem('infinigent_tickets', JSON.stringify(initialData));
    return initialData.map(t => ({
      ...t,
      createdAt: { toDate: () => new Date(t.createdAt) },
      updatedAt: { toDate: () => new Date(t.updatedAt) }
    })) as Ticket[];
  }
  
  const parsed = JSON.parse(stored);
  return parsed.map((t: any) => {
    const safeDate = (val: any) => {
      const d = new Date(val);
      return isNaN(d.getTime()) ? new Date() : d;
    };
    
    return {
      ...t,
      createdAt: { toDate: () => safeDate(t.createdAt) },
      updatedAt: { toDate: () => safeDate(t.updatedAt) },
      resolvedAt: t.resolvedAt ? { toDate: () => safeDate(t.resolvedAt) } : undefined,
      acknowledgedAt: t.acknowledgedAt ? { toDate: () => safeDate(t.acknowledgedAt) } : undefined
    };
  });
};

export const addMockTicket = async (data: any) => {
  const tickets = getMockTickets();
  const now = new Date().toISOString();
  const newTicketData = {
    id: Math.random().toString(36).substr(2, 9),
    ...data,
    createdAt: now,
    updatedAt: now
  };
  
  // Get raw data from localStorage to append
  const stored = JSON.parse(localStorage.getItem('infinigent_tickets') || '[]');
  localStorage.setItem('infinigent_tickets', JSON.stringify([newTicketData, ...stored]));
  
  ticketEmitter.emit();
  return { id: newTicketData.id };
};

export const updateMockTicket = async (id: string, updates: any) => {
  const stored = JSON.parse(localStorage.getItem('infinigent_tickets') || '[]');
  const now = new Date().toISOString();
  
  const updated = stored.map((t: any) => {
    if (t.id === id) {
      const newT = { ...t, ...updates, updatedAt: now };
      if (updates.status === 'Resolved') newT.resolvedAt = now;
      if (updates.status === 'In Progress') newT.acknowledgedAt = now;
      return newT;
    }
    return t;
  });
  
  localStorage.setItem('infinigent_tickets', JSON.stringify(updated));
  ticketEmitter.emit();
};

export const onMockSnapshot = (query: any, callback: Function) => {
  const update = () => {
    const tickets = getMockTickets();
    // Simple filtering logic if needed
    callback({
      docs: tickets.map(t => ({
        id: t.id,
        data: () => t
      }))
    });
  };
  update();
  return ticketEmitter.subscribe(update);
};
