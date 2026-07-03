import { create } from 'zustand';
import { db, auth } from '../firebase';
import { 
  collection, doc, setDoc, getDoc, onSnapshot, 
  query, where, orderBy, addDoc, updateDoc, deleteDoc, serverTimestamp 
} from 'firebase/firestore';
import { signInAnonymously, signOut, onAuthStateChanged, signInWithPopup, GoogleAuthProvider, FacebookAuthProvider } from 'firebase/auth';
import { TRANSLATIONS } from '../app/lib/data';
import { HunterResult } from '../services/geminiService';

export interface User {
  id: string;
  name: string;
  phone: string;
  avatar: string;
  rank: string;
  rankLevel: string;
  balance: number;
  miningRate: number;
  notifications: Notification[];
  transactions: Transaction[];
  isAdmin?: boolean;
}

export interface Property {
  id: string;
  title: string;
  description?: string;
  price: number;
  currency: string;
  usdPrice: number;
  location: {
    city: string;
    neighborhood: string;
    address: string;
    lat: number;
    lng: number;
  };
  features: {
    rooms: number;
    bathrooms: number;
    area: number;
  };
  images: string[];
  ownerId: string;
  ownerPhone: string;
  status: 'active' | 'archived';
  views: number;
  likes: number;
  type: string;
  isGolden?: boolean;
  comments: Comment[];
  rating: number;
}

export interface Comment {
  id: string;
  propertyId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  text: string;
  rating: number;
  timestamp: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'transfer' | 'reward' | 'system';
  timestamp: string;
}

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: 'in' | 'out';
  timestamp: string;
}

export interface ConfirmDialogState {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info' | 'success';
  onConfirm?: () => void;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'tip' | 'warning';
}

interface AppState {
  user: User | null;
  properties: Property[];
  comments: Comment[];
  favorites: string[];
  selectedProperty: Property | null;
  activeTab: 'feed' | 'profile' | 'mining' | 'favorites' | 'my-ads' | 'admin';
  isMenuOpen: boolean;
  isTaqiyaCallOpen: boolean;
  isAddPropertyOpen: boolean;
  isStoryOpen: boolean;
  activeStoryIndex: number;
  activeStoryId: string | null;
  searchQuery: string;
  locationFilter: string;
  viewMode: 'list' | 'grid' | 'map';
  theme: 'light' | 'dark';
  logoUrl: string;
  coinLogoUrl: string;
  language: 'ar' | 'en' | 'bn';
  unclaimedMining: number;
  confirmDialog: ConfirmDialogState;
  toasts: ToastMessage[];
  hunterQueue: HunterResult[];
  
  addToHunterQueue: (results: HunterResult[]) => void;
  removeFromHunterQueue: (id: string) => void;
  publishFromQueue: (id: string, finalData: Partial<Property>) => Promise<void>;
  updatePropertyStatus: (id: string, status: Property['status']) => Promise<void>;
  setUser: (user: User) => void;
  setActiveTab: (tab: AppState['activeTab']) => void;
  toggleMenu: () => void;
  setTaqiyaCall: (open: boolean) => void;
  setAddProperty: (open: boolean) => void;
  setStoryOpen: (open: boolean, index?: number, propertyId?: string) => void;
  setSearchQuery: (query: string) => void;
  setLocationFilter: (location: string) => void;
  setSelectedProperty: (property: Property | null) => void;
  toggleFavorite: (propertyId: string) => void;
  addProperty: (property) => void;
  updateBalance: (amount: number) => void;
  toggleTheme: () => void;
  setViewMode: (mode: AppState['viewMode']) => void;
  setLanguage: (lang: 'ar' | 'en' | 'bn') => void;
  t: (key: string) => string;
  addComment: (propertyId: string, comment: Comment) => void;
  boostProperty: (propertyId: string) => void;
  boostMiningRate: () => void;
  addUnclaimedMining: (amount: number) => void;
  syncMiningBalance: () => Promise<void>;
  login: (name: string, phone: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  loginWithFacebook: () => Promise<void>;
  logout: () => Promise<void>;
  initializeAuth: () => void;
  showConfirm: (dialog: Omit<ConfirmDialogState, 'isOpen'>) => void;
  hideConfirm: () => void;
  addToast: (message: string, type?: ToastMessage['type']) => void;
  removeToast: (id: string) => void;
  deleteProperty: (propertyId: string) => Promise<void>;
  transferBalance: (toPhone: string, amount: number) => Promise<void>;
}

export const useStore = create<AppState>((set, get) => ({
  user: null,
  comments: [],
  properties: [
    {
      id: 'p1',
      title: 'فيلا السفير الملكية',
      price: 450000,
      currency: 'ر.ي',
      usdPrice: 1800,
      location: { city: 'صنعاء', neighborhood: 'حدة المدينة', address: 'حدة المدينة، صنعاء', lat: 15.3694, lng: 44.1910 },
      features: { rooms: 8, bathrooms: 6, area: 600 },
      images: ['https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=800&q=80'],
      ownerId: 'u1',
      ownerPhone: '+967770000001',
      status: 'active',
      views: 1240,
      likes: 45,
      type: 'VILLA',
      isGolden: true,
      comments: [],
      rating: 5.0
    },
    {
      id: 'p2',
      title: 'فيلا جوهرة البحر',
      price: 3500,
      currency: 'ر.ي',
      usdPrice: 14,
      location: { city: 'عدن', neighborhood: 'خورمكسر', address: 'خورمكسر، عدن', lat: 12.8255, lng: 45.0297 },
      features: { rooms: 5, bathrooms: 3, area: 350 },
      images: ['https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80'],
      ownerId: 'u2',
      ownerPhone: '+967730000002',
      status: 'active',
      views: 850,
      likes: 32,
      type: 'VILLA',
      comments: [],
      rating: 4.8
    },
    {
      id: 'p3',
      title: 'فيلا القصر الذهبي',
      price: 600000,
      currency: 'ر.ي',
      usdPrice: 2400,
      location: { city: 'صنعاء', neighborhood: 'بيت بوس', address: 'بيت بوس، صنعاء', lat: 15.3000, lng: 44.2000 },
      features: { rooms: 10, bathrooms: 8, area: 800 },
      images: ['https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80'],
      ownerId: 'u3',
      ownerPhone: '+967771111111',
      status: 'active',
      views: 2100,
      likes: 89,
      type: 'VILLA',
      isGolden: true,
      comments: [],
      rating: 5.0
    },
    {
      id: 'p4',
      title: 'فيلا واحة النخيل',
      price: 250000,
      currency: 'ر.ي',
      usdPrice: 1000,
      location: { city: 'تعز', neighborhood: 'الحوبان', address: 'الحوبان، تعز', lat: 13.5800, lng: 44.0300 },
      features: { rooms: 6, bathrooms: 4, area: 450 },
      images: ['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80'],
      ownerId: 'u4',
      ownerPhone: '+967710000004',
      status: 'active',
      views: 540,
      likes: 21,
      type: 'VILLA',
      comments: [],
      rating: 4.5
    },
    {
      id: 'p5',
      title: 'فيلا إطلالة الجبل',
      price: 380000,
      currency: 'ر.ي',
      usdPrice: 1520,
      location: { city: 'إب', neighborhood: 'المشنة', address: 'المشنة، إب', lat: 13.9700, lng: 44.1800 },
      features: { rooms: 7, bathrooms: 5, area: 550 },
      images: ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80'],
      ownerId: 'u5',
      ownerPhone: '+967775555555',
      status: 'active',
      views: 1100,
      likes: 67,
      type: 'VILLA',
      comments: [],
      rating: 4.9
    }
  ],
  favorites: [],
  selectedProperty: null,
  activeTab: 'feed',
  isMenuOpen: false,
  isTaqiyaCallOpen: false,
  isAddPropertyOpen: false,
  isStoryOpen: false,
  activeStoryIndex: 0,
  activeStoryId: null as string | null,
  searchQuery: '',
  locationFilter: '',
  viewMode: 'list',
  theme: 'light',
  logoUrl: 'https://img.icons8.com/fluency/96/real-estate.png',
  coinLogoUrl: 'https://img.icons8.com/fluency/96/gold-bars.png',
  language: 'ar',
  unclaimedMining: 0,
  confirmDialog: { isOpen: false, title: '', message: '' },
  toasts: [],
  hunterQueue: [],

  addToHunterQueue: (results) => set(state => ({ hunterQueue: [...state.hunterQueue, ...results] })),
  removeFromHunterQueue: (id) => set(state => ({ hunterQueue: state.hunterQueue.filter(h => h.id !== id) })),
  
  publishFromQueue: async (id, finalData) => {
    const item = get().hunterQueue.find(h => h.id === id);
    if (!item) return;
    
    // Convert HunterResult to Property
    const newProperty = {
      title: finalData.title || item.title,
      description: finalData.description || item.description,
      price: finalData.price || item.price,
      currency: 'ر.ي',
      usdPrice: Math.floor((finalData.price || item.price) / 250),
      location: finalData.location || item.location,
      features: finalData.features || item.features,
      images: [finalData.imageUrl || item.imageUrl],
      ownerId: get().user?.id || 'admin',
      ownerPhone: finalData.ownerPhone || item.ownerPhone || '',
      status: 'active' as const,
      views: 0,
      likes: 0,
      type: 'VILLA', // Default or guess
      comments: [],
      rating: 0,
      createdAt: new Date().toISOString()
    };
    
    await addDoc(collection(db, 'properties'), newProperty);
    get().removeFromHunterQueue(id);
    get().addToast('تم اعتماد ونشر العقار بنجاح!', 'success');
  },

  updatePropertyStatus: async (id, status) => {
    await updateDoc(doc(db, 'properties', id), { status });
    get().addToast(`تم تحديث حالة العقار إلى ${status}`, 'success');
  },

  setUser: (user) => set({ user }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  toggleMenu: () => set((state) => ({ isMenuOpen: !state.isMenuOpen })),
  setTaqiyaCall: (open) => set({ isTaqiyaCallOpen: open }),
  setAddProperty: (open) => set({ isAddPropertyOpen: open }),
  setStoryOpen: (open, index = 0, propertyId) => set({ 
    isStoryOpen: open, 
    activeStoryIndex: index,
    activeStoryId: propertyId || null 
  }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setLocationFilter: (location) => set({ locationFilter: location }),
  setSelectedProperty: (property) => set({ selectedProperty: property }),
  toggleFavorite: (propertyId) => set((state) => ({
    favorites: state.favorites.includes(propertyId)
      ? state.favorites.filter(id => id !== propertyId)
      : [...state.favorites, propertyId]
  })),
  setLanguage: (lang) => set({ language: lang }),
  showConfirm: (dialog) => set({ confirmDialog: { ...dialog, isOpen: true } }),
  hideConfirm: () => set((state) => ({ confirmDialog: { ...state.confirmDialog, isOpen: false } })),
  addToast: (message, type = 'info') => {
    const id = Math.random().toString();
    set((state) => ({ toasts: [...state.toasts, { id, message, type }] }));
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter(t => t.id !== id) }));
    }, 4000);
  },
  removeToast: (id) => set((state) => ({ toasts: state.toasts.filter(t => t.id !== id) })),
  deleteProperty: async (propertyId) => {
    try {
      await deleteDoc(doc(db, 'properties', propertyId));
      get().addToast('تم حذف الإعلان بنجاح', 'success');
    } catch (e) {
      console.error(e);
      get().addToast('حدث خطأ أثناء الحذف', 'error');
    }
  },
  transferBalance: async (toPhone, amount) => {
    try {
      const state = get();
      if (!state.user) return;
      const totalBalance = (state.user.balance || 0) + state.unclaimedMining;
      if (totalBalance < amount) {
        state.addToast('رصيد غير كافٍ للتحويل', 'error');
        return;
      }
      await state.updateBalance(-amount);
      state.addToast(`تم تحويل ${amount} قرش بنجاح إلى ${toPhone}`, 'success');
    } catch (e) {
      console.error(e);
      get().addToast('حدث خطأ أثناء التحويل', 'error');
    }
  },
  t: (key) => {
    const state = get();
    return TRANSLATIONS[state.language]?.[key] || TRANSLATIONS['ar'][key] || key;
  },
  addProperty: async (property) => {
    try {
      const user = get().user;
      if (!user) throw new Error('Must be logged in to add property');
      
      const docRef = doc(collection(db, 'properties'));
      const newProp = {
        ...property,
        id: docRef.id,
        ownerId: user.id,
        ownerPhone: user.phone,
        createdAt: new Date().toISOString()
      };
      await setDoc(docRef, newProp);
    } catch (error) {
      console.error("Error adding property: ", error);
      get().addToast('حدث خطأ أثناء إضافة العقار', 'error');
    }
  },
  updateBalance: async (amount) => {
    try {
      const state = get();
      const user = state.user;
      if (!user) return;
      
      // Sync mining balance first to ensure accurate total balance
      if (state.unclaimedMining > 0) {
        await state.syncMiningBalance();
      }
      
      // Get fresh user data after sync
      const freshUser = get().user;
      if (!freshUser) return;

      const newBalance = freshUser.balance + amount;
      try {
        await updateDoc(doc(db, 'users', freshUser.id), { balance: newBalance });
      } catch (e) {
        console.error("Failed to update user doc:", e);
        throw e;
      }
      
      // Add transaction record
      try {
        await addDoc(collection(db, 'transactions'), {
          userId: freshUser.id,
          title: amount > 0 ? 'إيداع' : 'خصم',
          amount: amount,
          type: amount > 0 ? 'in' : 'out',
          timestamp: new Date().toISOString()
        });
      } catch (e) {
        console.error("Failed to add transaction doc:", e);
        throw e;
      }
    } catch (error) {
      console.error("Error updating balance: ", error);
    }
  },
  setViewMode: (mode) => set({ viewMode: mode }),
  toggleTheme: () => {
    const newTheme = get().theme === 'light' ? 'dark' : 'light';
    set({ theme: newTheme });
    localStorage.setItem('ejar-theme', newTheme);
  },
  addComment: async (propertyId, comment) => {
    try {
      const user = get().user;
      if (!user) throw new Error('Must be logged in to comment');
      
      const docRef = doc(collection(db, 'comments'));
      const newComment = {
        ...comment,
        id: docRef.id,
        propertyId,
        userId: user.id,
        userName: user.name,
        userAvatar: user.avatar,
        timestamp: new Date().toISOString()
      };
      await setDoc(docRef, newComment);
      
      // Update property rating (simplified)
      const prop = get().properties.find(p => p.id === propertyId);
      if (prop) {
        const newRating = (prop.rating + comment.rating) / 2;
        await updateDoc(doc(db, 'properties', propertyId), { rating: newRating });
      }
    } catch (error) {
      console.error("Error adding comment: ", error);
      get().addToast('حدث خطأ أثناء إضافة التعليق', 'error');
    }
  },
  boostProperty: async (propertyId) => {
    try {
      const state = get();
      const user = state.user;
      const totalBalance = (user?.balance || 0) + state.unclaimedMining;
      if (!user || totalBalance < 100) return;
      
      await updateDoc(doc(db, 'properties', propertyId), { isGolden: true });
      await get().updateBalance(-100);
    } catch (error) {
      console.error("Error boosting property: ", error);
      get().addToast('حدث خطأ أثناء تمييز العقار', 'error');
    }
  },
  boostMiningRate: async () => {
    try {
      const state = get();
      const user = state.user;
      const totalBalance = (user?.balance || 0) + state.unclaimedMining;
      
      if (!user) return;
      if (totalBalance < 500) {
        get().addToast('رصيدك غير كافٍ لتعزيز التعدين (يحتاج 500 قرش)', 'warning');
        return;
      }
      
      const newRate = user.miningRate + 0.5;
      await updateDoc(doc(db, 'users', user.id), { miningRate: newRate });
      await get().updateBalance(-500);
      get().addToast('تم تفعيل تعزيز التعدين بنجاح! زاد معدل التعدين الخاص بك.', 'success');
    } catch (error) {
      console.error("Error boosting mining rate: ", error);
      get().addToast('حدث خطأ أثناء تعزيز التعدين', 'error');
    }
  },
  addUnclaimedMining: (amount: number) => set(state => ({ unclaimedMining: state.unclaimedMining + amount })),
  syncMiningBalance: async () => {
    const state = get();
    if (!state.user || state.unclaimedMining <= 0) return;
    
    const amountToSync = state.unclaimedMining;
    set({ unclaimedMining: 0 });
    
    try {
      const newBalance = state.user.balance + amountToSync;
      await updateDoc(doc(db, 'users', state.user.id), { balance: newBalance });
    } catch (e) {
      console.error("Failed to sync mining balance:", e);
      set(state => ({ unclaimedMining: state.unclaimedMining + amountToSync }));
    }
  },
  login: async (name, phone) => {
    try {
      // Use anonymous auth for this simple flow
      const userCredential = await signInAnonymously(auth);
      const uid = userCredential.user.uid;
      
      const userRef = doc(db, 'users', uid);
      const userSnap = await getDoc(userRef);
      
      if (!userSnap.exists()) {
        // Create new user profile
        const newUser = {
          id: uid,
          name: name || 'مستخدم جديد',
          phone: phone || '+967 770000000',
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
          rank: 'عضو جديد',
          rankLevel: 'L1',
          balance: 100,
          miningRate: 0.1,
          createdAt: new Date().toISOString()
        };
        await setDoc(userRef, newUser);
        
        // Add welcome notification
        await addDoc(collection(db, 'notifications'), {
          userId: uid,
          title: 'مرحباً بك في إيجار',
          message: 'تم منحك 100 قرش كهدية ترحيبية!',
          type: 'system',
          timestamp: new Date().toISOString()
        });
        
        // Add welcome transaction
        await addDoc(collection(db, 'transactions'), {
          userId: uid,
          title: 'هدية ترحيبية',
          amount: 100,
          type: 'in',
          timestamp: new Date().toISOString()
        });
      }
      
      set({ activeTab: 'feed' });
    } catch (error) {
      console.error("Login error:", error);
      get().addToast("حدث خطأ أثناء تسجيل الدخول. يرجى تفعيل الدخول المجهول (Anonymous) من إعدادات Firebase.", 'error');
    }
  },
  loginWithGoogle: async () => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const uid = result.user.uid;
      
      const userRef = doc(db, 'users', uid);
      const userSnap = await getDoc(userRef);
      
      if (!userSnap.exists()) {
        const newUser = {
          id: uid,
          name: result.user.displayName || 'مستخدم جديد',
          phone: result.user.phoneNumber || '+967 770000000',
          avatar: result.user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${uid}`,
          rank: 'عضو جديد',
          rankLevel: 'L1',
          balance: 100,
          miningRate: 0.1,
          createdAt: new Date().toISOString()
        };
        await setDoc(userRef, newUser);
        
        await addDoc(collection(db, 'notifications'), {
          userId: uid, title: 'مرحباً بك في إيجار', message: 'تم منحك 100 قرش كهدية ترحيبية!', type: 'system', timestamp: new Date().toISOString()
        });
        await addDoc(collection(db, 'transactions'), {
          userId: uid, title: 'هدية ترحيبية', amount: 100, type: 'in', timestamp: new Date().toISOString()
        });
      }
      set({ activeTab: 'feed' });
    } catch (error) {
      console.error("Google Login error:", error);
      get().addToast("فشل تسجيل الدخول عبر جوجل. تأكد من تفعيل Google Provider في Firebase.", 'error');
    }
  },
  loginWithFacebook: async () => {
    try {
      const provider = new FacebookAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const uid = result.user.uid;
      
      const userRef = doc(db, 'users', uid);
      const userSnap = await getDoc(userRef);
      
      if (!userSnap.exists()) {
        const newUser = {
          id: uid,
          name: result.user.displayName || 'مستخدم جديد',
          phone: result.user.phoneNumber || '+967 770000000',
          avatar: result.user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${uid}`,
          rank: 'عضو جديد',
          rankLevel: 'L1',
          balance: 100,
          miningRate: 0.1,
          createdAt: new Date().toISOString()
        };
        await setDoc(userRef, newUser);
        
        await addDoc(collection(db, 'notifications'), {
          userId: uid, title: 'مرحباً بك في إيجار', message: 'تم منحك 100 قرش كهدية ترحيبية!', type: 'system', timestamp: new Date().toISOString()
        });
        await addDoc(collection(db, 'transactions'), {
          userId: uid, title: 'هدية ترحيبية', amount: 100, type: 'in', timestamp: new Date().toISOString()
        });
      }
      set({ activeTab: 'feed' });
    } catch (error) {
      console.error("Facebook Login error:", error);
      get().addToast("فشل تسجيل الدخول عبر فيسبوك. تأكد من تفعيل Facebook Provider في Firebase.", 'error');
    }
  },
  logout: async () => {
    try {
      await signOut(auth);
      set({ user: null, activeTab: 'feed' });
    } catch (error) {
      console.error("Logout error:", error);
    }
  },
  initializeAuth: () => {
    onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        // Listen to user profile
        const unsubUser = onSnapshot(doc(db, 'users', firebaseUser.uid), (doc) => {
          if (doc.exists()) {
            const userData = doc.data() as User;
            set(state => ({ 
              user: { 
                ...userData, 
                isAdmin: firebaseUser.email === 'zqbq099@gmail.com',
                notifications: state.user?.notifications || [],
                transactions: state.user?.transactions || []
              } 
            }));
          }
        });
        
        // Listen to their notifications
        const qNotif = query(collection(db, 'notifications'), where('userId', '==', firebaseUser.uid), orderBy('timestamp', 'desc'));
        const unsubNotif = onSnapshot(qNotif, (snapshot) => {
          const notifs = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Notification));
          set(state => ({ user: state.user ? { ...state.user, notifications: notifs } : null }));
        });

        // Listen to their transactions
        const qTrans = query(collection(db, 'transactions'), where('userId', '==', firebaseUser.uid), orderBy('timestamp', 'desc'));
        const unsubTrans = onSnapshot(qTrans, (snapshot) => {
          const trans = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Transaction));
          set(state => ({ user: state.user ? { ...state.user, transactions: trans } : null }));
        });
        
        // Listen to all active properties
        const qProps = query(collection(db, 'properties'), where('status', '==', 'active'), orderBy('createdAt', 'desc'));
        const unsubProps = onSnapshot(qProps, async (snapshot) => {
          if (snapshot.size < 4 && firebaseUser.email === 'zqbq099@gmail.com') {
            // Seed properties if empty or low for the admin user
            const initialProps = [
              {
                title: 'فيلا السفير الملكية',
                price: 450000,
                currency: 'ر.ي',
                usdPrice: 1800,
                location: { city: 'صنعاء', neighborhood: 'حدة المدينة', address: 'حدة المدينة، صنعاء', lat: 15.3694, lng: 44.1910 },
                features: { rooms: 8, bathrooms: 6, area: 600 },
                images: ['https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=800&q=80'],
                ownerId: firebaseUser.uid,
                ownerPhone: '+967770000001',
                status: 'active',
                views: 1240,
                likes: 45,
                type: 'VILLA',
                isGolden: true,
                createdAt: new Date().toISOString(),
                rating: 5.0
              },
              {
                title: 'فيلا القصر الذهبي',
                price: 600000,
                currency: 'ر.ي',
                usdPrice: 2400,
                location: { city: 'صنعاء', neighborhood: 'بيت بوس', address: 'بيت بوس، صنعاء', lat: 15.3000, lng: 44.2000 },
                features: { rooms: 10, bathrooms: 8, area: 800 },
                images: ['https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80'],
                ownerId: firebaseUser.uid,
                ownerPhone: '+967771111111',
                status: 'active',
                views: 2100,
                likes: 89,
                type: 'VILLA',
                isGolden: true,
                createdAt: new Date().toISOString(),
                rating: 5.0
              },
              {
                title: 'فيلا واحة النخيل',
                price: 250000,
                currency: 'ر.ي',
                usdPrice: 1000,
                location: { city: 'تعز', neighborhood: 'الحوبان', address: 'الحوبان، تعز', lat: 13.5800, lng: 44.0300 },
                features: { rooms: 6, bathrooms: 4, area: 450 },
                images: ['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80'],
                ownerId: firebaseUser.uid,
                ownerPhone: '+967710000004',
                status: 'active',
                views: 540,
                likes: 21,
                type: 'VILLA',
                createdAt: new Date().toISOString(),
                rating: 4.5
              },
              {
                title: 'فيلا إطلالة الجبل',
                price: 380000,
                currency: 'ر.ي',
                usdPrice: 1520,
                location: { city: 'إب', neighborhood: 'المشنة', address: 'المشنة، إب', lat: 13.9700, lng: 44.1800 },
                features: { rooms: 7, bathrooms: 5, area: 550 },
                images: ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80'],
                ownerId: firebaseUser.uid,
                ownerPhone: '+967775555555',
                status: 'active',
                views: 1100,
                likes: 67,
                type: 'VILLA',
                createdAt: new Date().toISOString(),
                rating: 4.9
              }
            ];
            
            // Check existing titles to avoid duplicates
            const existingTitles = snapshot.docs.map(d => d.data().title);
            for (const p of initialProps) {
              if (!existingTitles.includes(p.title)) {
                await addDoc(collection(db, 'properties'), p);
              }
            }
          }

          const props = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Property));
          set(state => ({ 
            properties: props.map(p => ({
              ...p,
              comments: state.comments.filter(c => c.propertyId === p.id)
            }))
          }));
        });

        // Listen to all comments
        const unsubComments = onSnapshot(collection(db, 'comments'), (snapshot) => {
          const comments = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Comment));
          set(state => ({
            comments,
            properties: state.properties.map(p => ({
              ...p,
              comments: comments.filter(c => c.propertyId === p.id)
            }))
          }));
        });

      } else {
        set({ user: null });
      }
    });
  }
}));
