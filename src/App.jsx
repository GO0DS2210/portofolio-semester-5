import React, { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import { TopNav } from './components/TopNav.jsx';
import { PortfolioView } from './views/PortfolioView.jsx';
import { StokCerdasView } from './views/StokCerdasView.jsx';
import { CvView } from './views/CvView.jsx';
import { KpCommandView } from './views/KpCommandView.jsx';

const VALID_ROUTES = new Set(['portofolio', 'demo', 'cv', 'kp-kit']);

function readRouteFromHash() {
  const hash = window.location.hash.replace('#', '').trim();
  return VALID_ROUTES.has(hash) ? hash : 'portofolio';
}

export default function App() {
  const [route, setRoute] = useState(readRouteFromHash);
  const [demoSubTab, setDemoSubTab] = useState('ops');

  const [health, setHealth] = useState(null);
  const [portfolio, setPortfolio] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [kpKit, setKpKit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const refreshAll = useCallback(async () => {
    try {
      const [h, port, prodRes, catRes, ordRes, kit] = await Promise.all([
        api.getHealth(),
        api.getPortfolio(),
        api.getProducts(),
        api.getCategories(),
        api.getRestockOrders(),
        api.getKpKit(),
      ]);
      setHealth(h);
      setPortfolio(port);
      setProducts(prodRes.products || []);
      setCategories(catRes.categories || []);
      setOrders(ordRes.orders || []);
      setKpKit(kit);
      setLoadError('');
    } catch (err) {
      setLoadError(err.message || 'Gagal memuat data dari server API.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  useEffect(() => {
    const onHashChange = () => setRoute(readRouteFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  function navigateTo(nextRoute) {
    if (!VALID_ROUTES.has(nextRoute)) return;
    window.location.hash = nextRoute;
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function jumpToDemoTab(tabId) {
    setDemoSubTab(tabId);
    navigateTo('demo');
  }

  return (
    <div className="app-shell">
      <TopNav
        activeRoute={route}
        onNavigate={navigateTo}
        profile={portfolio?.profile}
      />

      <main className="main-container">
        {loadError ? (
          <div
            className="sheet panel-pad"
            role="alert"
            style={{
              borderColor: 'var(--status-critical-border)',
              background: 'var(--status-critical-bg)',
              color: 'var(--status-critical-ink)',
              marginBottom: 24,
            }}
          >
            <strong>Gagal terhubung ke API Backend:</strong> {loadError}. Pastikan server
            Node.js aktif (`npm run dev` atau `npm start`).
          </div>
        ) : null}

        {loading && !portfolio ? (
          <div className="sheet panel-pad">Memuat data sistem dan model analitik...</div>
        ) : null}

        {!loading && route === 'portofolio' ? (
          <PortfolioView
            portfolio={portfolio}
            health={health}
            products={products}
            onNavigate={navigateTo}
            onJumpDemoTab={jumpToDemoTab}
          />
        ) : null}

        {!loading && route === 'demo' ? (
          <StokCerdasView
            products={products}
            categories={categories}
            orders={orders}
            activeSubTab={demoSubTab}
            onChangeSubTab={setDemoSubTab}
            onRefreshAll={refreshAll}
          />
        ) : null}

        {!loading && route === 'cv' ? (
          <CvView portfolio={portfolio} onRefreshAll={refreshAll} />
        ) : null}

        {!loading && route === 'kp-kit' ? (
          <KpCommandView
            kpKit={kpKit}
            portfolio={portfolio}
            onRefreshAll={refreshAll}
          />
        ) : null}
      </main>

      <footer className="site-footer no-print">
        <div className="footer-inner">
          <span>
            {portfolio?.profile?.fullName || 'Bagus Adri Nur Faizin'} — S1 Teknik
            Informatika FTS Universitas Muhammadiyah Purwokerto
          </span>
          <span className="mono" style={{ fontSize: '0.78rem' }}>
            Node.js {health?.nodeVersion || 'v24'} · Express · node:sqlite · React 19
          </span>
        </div>
      </footer>
    </div>
  );
}
