import { 
  mockAuth, 
  onMockSnapshot, 
  addMockTicket, 
  updateMockTicket 
} from './lib/mockFirebase';

// We'll export these as the standard Firebase functions for the app to use
export const isFirebaseConfigured = true; // Always true for mock preview

export const auth = mockAuth as any;
export const db = {} as any;

// Mock Firestore functions
export const collection = (db: any, name: string) => ({ name });
export const query = (col: any, ...args: any[]) => col;
export const where = (...args: any[]) => args;
export const orderBy = (...args: any[]) => args;
export const onSnapshot = onMockSnapshot as any;
export const doc = (db: any, col: string, id: string) => ({ col, id });
export const updateDoc = (docRef: any, updates: any) => updateMockTicket(docRef.id, updates);
export const addDoc = (colRef: any, data: any) => addMockTicket(data);
export const serverTimestamp = () => new Date();
export const signOut = (auth: any) => auth.signOut();
export const onAuthStateChanged = (auth: any, callback: any) => auth.onAuthStateChanged(callback);
export const signInWithEmailAndPassword = (auth: any, ...args: any[]) => auth.signInWithEmailAndPassword(...args);
export const createUserWithEmailAndPassword = (auth: any, ...args: any[]) => auth.createUserWithEmailAndPassword(...args);
export const updateProfile = (user: any, ...args: any[]) => auth.updateProfile(user, ...args);
