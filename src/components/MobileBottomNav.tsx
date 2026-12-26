import { Heart, Home, LayoutGrid, ShoppingCart, User } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function MobileBottomNav() {
  const { view, navigate, cartCount, favoriteIds, unreadNotificationsCount } = useStore();

  if (view === 'prototypes') return null;

  const items = [
    {
      id: 'home',
      label: 'Главная',
      icon: Home,
      active: view === 'home',
      badge: 0,
      onClick: () => navigate('home'),
    },
    {
      id: 'catalog',
      label: 'Каталог',
      icon: LayoutGrid,
      active: view === 'catalog' || view === 'product',
      badge: 0,
      onClick: () => navigate('catalog', { categoryId: 'all' }),
    },
    {
      id: 'favorites',
      label: 'Избранное',
      icon: Heart,
      active: view === 'favorites' || view === 'compare',
      badge: favoriteIds.length,
      onClick: () => navigate('favorites'),
    },
    {
      id: 'cart',
      label: 'Корзина',
      icon: ShoppingCart,
      active: view === 'cart' || view === 'checkout',
      badge: cartCount,
      onClick: () => navigate('cart'),
    },
    {
      id: 'account',
      label: 'Кабинет',
      icon: User,
      active: view === 'account',
      badge: unreadNotificationsCount,
      onClick: () => navigate('account', { accountTab: 'overview' }),
    },
  ];

  return (
    <nav
      aria-label="Мобильная навигация"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--line-strong)] bg-white/95 backdrop-blur-md pb-safe lg:hidden"
    >
      <div className="mx-auto grid h-[60px] max-w-xl grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`ui-btn relative flex flex-col items-center justify-center gap-0.5 text-[11px] leading-none ${
                item.active
                  ? 'font-semibold text-[var(--brand-deep)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              <span className="relative inline-flex">
                <Icon className="h-[20px] w-[20px]" strokeWidth={item.active ? 2 : 1.6} />
                {item.badge > 0 && (
                  <span className="absolute -right-2.5 -top-1.5 inline-flex h-[15px] min-w-[15px] items-center justify-center rounded-[4px] bg-[var(--brand-deep)] px-1 text-[10px] font-semibold leading-none text-white ring-[1.5px] ring-white tabular-nums">
                    {item.badge}
                  </span>
                )}
              </span>
              <span className="mt-0.5">{item.label}</span>
              {item.active && (
                <span className="absolute top-0 h-[2px] w-8 rounded-b bg-[var(--brand-deep)]" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
