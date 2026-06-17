import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Calendar, Cpu, Bell, User, CalendarCheck2, ClipboardList } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

export function Header() {
  const { currentUser, maintenanceWarnings } = useAppStore();
  const navItems = [
    { to: '/', label: '仪表盘', icon: LayoutDashboard },
    { to: '/booking', label: '预约', icon: CalendarCheck2 },
    { to: '/my-bookings', label: '我的预约', icon: ClipboardList },
    { to: '/schedule', label: '排班管理', icon: Calendar },
    { to: '/devices', label: '设备管理', icon: Cpu },
  ];

  return (
    <header className="h-16 bg-slate-900 border-b border-slate-800 px-6 flex items-center justify-between sticky top-0 z-50">
      <div className="flex items-center gap-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
            <Cpu className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">智慧实验室</h1>
            <p className="text-xs text-slate-400">预约排班系统</p>
          </div>
        </div>

        <nav className="flex items-center gap-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-blue-500/20 text-blue-400'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative p-2 rounded-lg hover:bg-slate-800 transition-colors">
          <Bell className="w-5 h-5 text-slate-400" />
          {maintenanceWarnings.length > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center font-bold animate-pulse">
              {maintenanceWarnings.length}
            </span>
          )}
        </button>

        <div className="flex items-center gap-3 pl-4 border-l border-slate-800">
          <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center">
            <User className="w-5 h-5 text-white" />
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-medium text-white">{currentUser?.name || '用户'}</p>
            <p className="text-xs text-slate-400">
              {currentUser?.role === 'admin'
                ? '管理员'
                : currentUser?.role === 'groupLeader'
                ? '课题组负责人'
                : '科研人员'}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
