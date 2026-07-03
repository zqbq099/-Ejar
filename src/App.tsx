import React, { useEffect } from 'react';
import { useStore } from './store/useStore';
import { Header } from './components/Header';
import { PropertyFeed } from './components/PropertyFeed';
import { ProfileView } from './components/ProfileView';
import { AdminPanel } from './components/AdminPanel';
import { SideMenu } from './components/SideMenu';
import { TaqiyaCall } from './components/TaqiyaCall';
import { AddPropertyForm } from './components/AddPropertyForm';
import { StoriesBar } from './components/StoriesBar';
import { StoryView } from './components/StoryView';
import { AuthView } from './components/AuthView';
import { ConfirmModal } from './components/ConfirmModal';
import { ToastContainer } from './components/ToastContainer';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const { activeTab, isTaqiyaCallOpen, isAddPropertyOpen, user, initializeAuth, language, theme } = useStore();

  useEffect(() => {
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    const savedTheme = localStorage.getItem('ejar-theme') as 'light' | 'dark' | null;
    if (savedTheme) {
      useStore.setState({ theme: savedTheme });
    }
  }, []);

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  // Mining Simulation
  useEffect(() => {
    if (!user) return;
    
    let lastTick = Date.now();
    const visualInterval = setInterval(() => {
      const now = Date.now();
      const deltaMs = now - lastTick;
      lastTick = now;
      
      // miningRate is per hour. 
      // amount = miningRate * (deltaMs / (1000 * 3600))
      const amount = user.miningRate * (deltaMs / 3600000);
      useStore.getState().addUnclaimedMining(amount);
    }, 100);

    const syncInterval = setInterval(() => {
      useStore.getState().syncMiningBalance();
    }, 10000);

    return () => {
      clearInterval(visualInterval);
      clearInterval(syncInterval);
    };
  }, [user?.id, user?.miningRate]);

  if (!user) {
    return <AuthView />;
  }

  return (
    <div className={`relative min-h-screen ${theme === 'dark' ? 'dark bg-brand-navy text-white' : 'bg-slate-50 text-slate-900'} selection:bg-brand-gold selection:text-brand-navy transition-colors duration-300`}>
      <ConfirmModal />
      <ToastContainer />
      {/* Background Elements */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 start-0 w-full h-64 bg-gradient-to-b from-brand-gold/5 to-transparent" />
        <div className="absolute bottom-0 start-0 w-full h-64 bg-gradient-to-t from-brand-gold/5 to-transparent" />
      </div>

      <Header />
      
      <main className="relative z-10 w-full" style={{ height: 'calc(100vh - 110px)' }}>
        <AnimatePresence mode="wait">
          {activeTab === 'feed' && (
            <motion.div
              key="feed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="h-full overflow-y-auto snap-y snap-mandatory hide-scrollbar relative pb-32"
            >
              <div className="z-40 bg-brand-navy/95 backdrop-blur-md border-b border-brand-gold/10">
                <StoriesBar />
              </div>
              <PropertyFeed />
            </motion.div>
          )}

          {(activeTab === 'profile' || activeTab === 'mining' || activeTab === 'favorites' || activeTab === 'my-ads') && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
            >
              <ProfileView />
            </motion.div>
          )}
          {activeTab === 'admin' && (
            <motion.div
              key="admin"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
            >
              <AdminPanel />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Overlays */}
      <SideMenu />
      
      <AnimatePresence>
        {isTaqiyaCallOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[1000]"
          >
            <TaqiyaCall />
          </motion.div>
        )}
      </AnimatePresence>

      <AddPropertyForm />
      <StoryView />

      {/* Global Brand Mark Floating */}
      <div className="fixed bottom-8 start-8 z-[100] pointer-events-none">
        <div className="w-14 h-14 bg-white/5 rounded-full flex items-center justify-center border-2 border-brand-gold/40 shadow-2xl overflow-hidden">
          <img src={useStore.getState().logoUrl} className="w-full h-full object-cover" alt="Logo" />
        </div>
      </div>
    </div>
  );
}
