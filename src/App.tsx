import { StoreProvider, useStore } from './context/StoreContext';
import { AccountView } from './components/AccountView';
import { CartView } from './components/CartView';
import { CatalogView } from './components/CatalogView';
import { CheckoutView } from './components/CheckoutView';
import { CompareView } from './components/CompareView';
import { CookieBanner } from './components/CookieBanner';
import { FavoritesView } from './components/FavoritesView';
import { FloatingCompareBar } from './components/FloatingCompareBar';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { ContactsView, DeliveryView, ServiceView } from './components/InfoViews';
import { LegalView } from './components/LegalView';
import { MobileBottomNav } from './components/MobileBottomNav';
import { PageLoader } from './components/PageLoader';
import { ProductDetailView } from './components/ProductDetailView';
import { PrototypesView } from './components/PrototypesView';
import { QuickViewModal } from './components/QuickViewModal';

function Shell() {
  const { view, navTick, toast } = useStore();

  if (view === 'prototypes') {
    return (
      <>
        <PrototypesView />
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="toast-enter fixed bottom-5 right-5 z-50 max-w-sm rounded-lg bg-[var(--dark-surface)] px-4 py-3 text-[14px] text-white shadow-[0_12px_32px_rgba(24,26,25,0.22)]"
          >
            {toast}
          </div>
        )}
      </>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--ink)]">
      <PageLoader />

      {/* Crisp thin route transition progress bar */}
      {navTick > 0 && (
        <div
          key={navTick}
          aria-hidden="true"
          className="top-progress-bar pointer-events-none fixed left-0 right-0 top-0 z-[60] h-[2px] bg-[var(--brand)]"
        />
      )}

      <Header />
      <main key={view} className="route-enter flex-1">
        {view === 'home' && <HomeView />}
        {view === 'catalog' && <CatalogView />}
        {view === 'product' && <ProductDetailView />}
        {view === 'compare' && <CompareView />}
        {view === 'favorites' && <FavoritesView />}
        {view === 'cart' && <CartView />}
        {view === 'checkout' && <CheckoutView />}
        {view === 'account' && <AccountView />}
        {view === 'service' && <ServiceView />}
        {view === 'delivery' && <DeliveryView />}
        {view === 'contacts' && <ContactsView />}
        {view === 'legal' && <LegalView />}
      </main>
      <Footer />
      <MobileBottomNav />
      <FloatingCompareBar />
      <QuickViewModal />
      <CookieBanner />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="toast-enter fixed bottom-[76px] right-4 z-50 max-w-sm rounded-lg bg-[var(--dark-surface)] px-4 py-3 text-[14px] text-white shadow-[0_12px_32px_rgba(24,26,25,0.22)] lg:bottom-5 lg:right-5"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
