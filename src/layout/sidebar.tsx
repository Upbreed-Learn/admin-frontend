import { Link, NavLink, useLocation, useNavigate } from 'react-router';
import logo from '../assets/upbreed-logo.svg';
import DashboardIcon from '@/assets/jsx-icons/dashboard-icon';
import { cn } from '@/lib/utils';
import CalendarCheck from '@/assets/jsx-icons/calendar-check';
import Edit4 from '@/assets/jsx-icons/edit-4';
import Coin from '@/assets/jsx-icons/coin';
import UsersMore from '@/assets/jsx-icons/users-more';
import BlogIcon from '@/assets/jsx-icons/blog-icon';
import Logout from '@/assets/jsx-icons/logout';
import Settings from '@/assets/jsx-icons/settings';
import Cookies from 'js-cookie';

const ROUTES = [
  {
    path: '/',
    label: 'Dashboard',
  },
  {
    path: '/projects',
    label: 'Projects',
  },
  {
    path: '/courses',
    label: 'Courses',
  },
  {
    path: '/categories',
    label: '+ Categories',
  },
  {
    path: '/finance',
    label: 'Finance',
  },
  {
    path: '/payouts',
    label: 'Payouts',
  },
  {
    path: '/instructors',
    label: 'Instructors',
  },
  {
    path: '/create-review',
    label: 'Creator courses',
  },
  {
    path: '/blog',
    label: 'Blog',
  },
  {
    path: '/1-1-sessions',
    label: '1-1 Sessions',
  },
  {
    path: '/waitlist',
    label: 'Waitlist',
  },
];

const Sidebar = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  return (
    <aside className="hide-scrollbar fixed flex h-[calc(100vh/var(--site-zoom,1))] w-[13.5rem] flex-col gap-10 overflow-auto bg-[#305B43] px-6 pt-10 pb-8">
      <Link to={'/'} className="h-7 w-[7.5rem] self-center">
        <img src={logo} alt="upbreed logo" className="size-full" />
      </Link>
      <div className="flex flex-1 flex-col justify-between gap-8">
        <div className="flex flex-col gap-1">
          {ROUTES.map(route => (
            <NavLink
              key={route.path}
              to={route.path}
              className={({ isActive }) =>
                cn(
                  'group flex items-center gap-3 rounded-lg px-4 py-2.5 text-[13px]/[100%] font-semibold transition-colors hover:bg-white/15 hover:text-white [&_svg]:size-4',
                  isActive ? 'bg-[#D0EA50] text-[#00230F] hover:bg-[#D0EA50] hover:text-[#00230F]' : 'bg-none text-[#E8F0E4]',
                  route.path === '/categories' &&
                    'self-end hover:bg-transparent hover:text-[#D0EA50]',
                  isActive &&
                    route.path === '/categories' &&
                    'bg-transparent text-[#D0EA50] hover:bg-none',
                )
              }
            >
              {route.path === '/' && (
                <div className="grid-stack grid">
                  <DashboardIcon
                    className={cn(
                      'grid-area-stack transition-opacity',
                      pathname === '/' && 'opacity-100',
                      pathname !== '/' && 'group-hover:!opacity-100',
                    )}
                  />
                  <DashboardIcon
                    stroke={'white'}
                    className={cn(
                      'grid-area-stack transition-opacity',
                      pathname === '/' && 'opacity-0',
                      pathname !== '/' && 'group-hover:!opacity-0',
                    )}
                  />
                </div>
              )}
              {route.path.includes('projects') && (
                <div className="grid-stack grid">
                  <CalendarCheck
                    stroke={'#9B9B9B'}
                    className={cn(
                      'grid-area-stack transition-opacity',
                      pathname.includes('projects') && 'opacity-100',
                      !pathname.includes('projects') &&
                        'group-hover:!opacity-100',
                    )}
                  />
                  <CalendarCheck
                    className={cn(
                      'grid-area-stack transition-opacity',
                      pathname.includes('projects') && 'opacity-0',
                      !pathname.includes('projects') &&
                        'group-hover:!opacity-0',
                    )}
                  />
                </div>
              )}
              {route.path === '/courses' && (
                <div className="grid-stack grid">
                  <Edit4
                    stroke={'#737373'}
                    className={cn(
                      'grid-area-stack transition-opacity',
                      pathname === '/courses' && 'opacity-100',
                      pathname !== '/courses' && 'group-hover:!opacity-100',
                    )}
                  />
                  <Edit4
                    className={cn(
                      'grid-area-stack transition-opacity',
                      pathname === '/courses' && 'opacity-0',
                      pathname !== '/courses' && 'group-hover:!opacity-0',
                    )}
                  />
                </div>
              )}
              {(route.path === '/finance' || route.path === '/pricing' || route.path === '/payouts') && (
                <div className="grid-stack grid">
                  <Coin
                    stroke={'#737373'}
                    className={cn(
                      'grid-area-stack transition-opacity',
                      pathname === route.path && 'opacity-100',
                      pathname !== route.path && 'group-hover:!opacity-100',
                    )}
                  />
                  <Coin
                    className={cn(
                      'grid-area-stack transition-opacity',
                      pathname === route.path && 'opacity-0',
                      pathname !== route.path && 'group-hover:!opacity-0',
                    )}
                  />
                </div>
              )}
              {route.path === '/instructors' && (
                <div className="grid-stack grid">
                  <UsersMore
                    stroke={'#737373'}
                    className={cn(
                      'grid-area-stack transition-opacity',
                      pathname === '/instructors' && 'opacity-100',
                      pathname !== '/instructors' && 'group-hover:!opacity-100',
                    )}
                  />
                  <UsersMore
                    className={cn(
                      'grid-area-stack transition-opacity',
                      pathname === '/instructors' && 'opacity-0',
                      pathname !== '/instructors' && 'group-hover:!opacity-0',
                    )}
                  />
                </div>
              )}
              {route.path === '/create-review' && (
                <div className="grid-stack grid">
                  <CalendarCheck
                    stroke={'#737373'}
                    className={cn(
                      'grid-area-stack transition-opacity',
                      pathname === '/create-review' && 'opacity-100',
                      pathname !== '/create-review' && 'group-hover:!opacity-100',
                    )}
                  />
                  <CalendarCheck
                    className={cn(
                      'grid-area-stack transition-opacity',
                      pathname === '/create-review' && 'opacity-0',
                      pathname !== '/create-review' && 'group-hover:!opacity-0',
                    )}
                  />
                </div>
              )}
              {route.path.includes('blog') && (
                <div className="grid-stack grid">
                  <BlogIcon
                    stroke={'#737373'}
                    className={cn(
                      'grid-area-stack transition-opacity',
                      pathname.includes('blog') && 'opacity-100',
                      !pathname.includes('blog') && 'group-hover:!opacity-100',
                    )}
                  />
                  <BlogIcon
                    className={cn(
                      'grid-area-stack transition-opacity',
                      pathname.includes('blog') && 'opacity-0',
                      !pathname.includes('blog') && 'group-hover:!opacity-0',
                    )}
                  />
                </div>
              )}
              {route.path === '/1-1-sessions' && (
                <div className="grid-stack grid">
                  <UsersMore
                    stroke={'#737373'}
                    className={cn(
                      'grid-area-stack transition-opacity',
                      pathname === '/1-1-sessions' && 'opacity-100',
                      pathname !== '/1-1-sessions' &&
                        'group-hover:!opacity-100',
                    )}
                  />
                  <UsersMore
                    className={cn(
                      'grid-area-stack transition-opacity',
                      pathname === '/1-1-sessions' && 'opacity-0',
                      pathname !== '/1-1-sessions' && 'group-hover:!opacity-0',
                    )}
                  />
                </div>
              )}
              {route.path === '/waitlist' && (
                <div className="grid-stack grid">
                  <Edit4
                    stroke={'#737373'}
                    className={cn(
                      'grid-area-stack transition-opacity',
                      pathname === '/waitlist' && 'opacity-100',
                      pathname !== '/waitlist' && 'group-hover:!opacity-100',
                    )}
                  />
                  <Edit4
                    className={cn(
                      'grid-area-stack transition-opacity',
                      pathname === '/waitlist' && 'opacity-0',
                      pathname !== '/waitlist' && 'group-hover:!opacity-0',
                    )}
                  />
                </div>
              )}
              {route.label}
            </NavLink>
          ))}
        </div>
        <div className="flex flex-col gap-3 px-4 [&_svg]:size-4">
          <NavLink
            to={'/settings'}
            className={({ isActive }) => cn('flex items-center gap-3 text-[11px]/[100%] font-semibold text-white', isActive && 'text-[#D0EA50]')}
          >
            {pathname === '/settings' ? <Settings stroke={'#D0EA50'} /> : <Settings />}
            <span>Settings</span>
          </NavLink>
          <button
            onClick={() => {
              (Cookies.remove('rf'), navigate('/auth/login'));
            }}
            className="flex cursor-pointer items-center gap-3 text-[11px]/[100%] font-semibold text-white"
          >
            <Logout />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
