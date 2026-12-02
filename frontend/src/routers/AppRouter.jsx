import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate, RouterProvider, useLocation } from 'react-router-dom';
import MainLayout from '../components/Layout/MainLayout';
import Home from '../pages/Home/Home';
import NotFound from '../pages/NotFound/NotFound';
import { useApp } from '../context/AppContext';

const Recipes = lazy(() => import('../pages/Recipedetail/Recipedetail'));
const Kategori = lazy(() => import('../pages/Category/Category'));
const WeeklyPlannerPage = lazy(() => import('../pages/Weeklyplanner/WeeklyPlannerPage'));
const Favorites = lazy(() => import('../pages/Favorites/Favorites'));
const Achievement = lazy(() => import('../pages/Achievement/Achievement'));
const Dashboard = lazy(() => import('../pages/Dashboard/Dashboard'));
const Login = lazy(() => import('../pages/Login/Login'));
const Register = lazy(() => import('../pages/Register/Register'));

function PageLoader() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center py-20">
      <div className="w-10 h-10 border-4 border-green-100 border-t-green-700 rounded-full animate-spin" />
      <p className="text-xs text-gray-400 font-semibold mt-3">Memuat halaman...</p>
    </div>
  );
}

function LazyPage({ children }) {
  return <Suspense fallback={<PageLoader />}>{children}</Suspense>;
}

function ProtectedRoute({ children }) {
  const { isLoggedIn } = useApp();
  const location = useLocation();

  if (!isLoggedIn) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  return children;
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    errorElement: <NotFound />,
    children: [
      { index: true, element: <Home /> },
      { path: 'beranda', element: <Home /> },
      {
        path: 'resep',
        element: (
          <LazyPage>
            <Recipes />
          </LazyPage>
        ),
      },
      {
        path: 'kategori',
        element: (
          <LazyPage>
            <Kategori />
          </LazyPage>
        ),
      },
      {
        path: 'planner',
        element: (
          <LazyPage>
            <WeeklyPlannerPage />
          </LazyPage>
        ),
      },
      {
        path: 'daftar-saya',
        element: (
          <LazyPage>
            <Favorites />
          </LazyPage>
        ),
      },
      {
        path: 'favorit',
        element: (
          <LazyPage>
            <Favorites />
          </LazyPage>
        ),
      },
      {
        path: 'achievement',
        element: (
          <LazyPage>
            <Achievement />
          </LazyPage>
        ),
      },
      {
        path: 'dashboard',
        element: (
          <ProtectedRoute>
            <LazyPage>
              <Dashboard />
            </LazyPage>
          </ProtectedRoute>
        ),
      },
      {
        path: 'profile',
        element: (
          <ProtectedRoute>
            <LazyPage>
              <Dashboard />
            </LazyPage>
          </ProtectedRoute>
        ),
      },
      {
        path: 'settings',
        element: (
          <ProtectedRoute>
            <LazyPage>
              <Dashboard />
            </LazyPage>
          </ProtectedRoute>
        ),
      },
      { path: '*', element: <NotFound /> },
    ],
  },
  {
    path: '/login',
    element: (
      <LazyPage>
        <Login />
      </LazyPage>
    ),
    errorElement: <NotFound />,
  },
  {
    path: '/register',
    element: (
      <LazyPage>
        <Register />
      </LazyPage>
    ),
    errorElement: <NotFound />,
  },
]);

export default function AppRouter() {
  return <RouterProvider router={router} />;
}
