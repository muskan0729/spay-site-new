import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  LayoutDashboard, Users, Briefcase, UserCheck, FileText, LogOut,
  ChartNoAxesCombined, Code2, ChevronDown, FolderKanban, CheckSquare, Send, ClipboardList
} from "lucide-react";
import logo from "../../assets/images/logo.webp";

const Sidebar = () => {
  const { logout, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [developersOpen, setDevelopersOpen] = useState(() =>
    location.pathname.startsWith("/admin/api-reference")
  );

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const isAdmin = user?.role === 'admin';
  const isManagement = ["admin", "director", "owner", "business_head", "hr"].includes(user?.role);
  const isEmployee = user?.role === 'employee';

  // Dynamic Menu Build
  const baseMenu = [];
  
  if (!isEmployee) {
    baseMenu.push({ name: "Dashboard", path: "/admin", icon: LayoutDashboard });
  }
  
  baseMenu.push({ name: "Projects", path: "/admin/projects", icon: FolderKanban });

  // Show My Tasks to everyone EXCEPT Admin, Director, Business Head
  if (!["admin", "director", "business_head"].includes(user?.role)) {
    baseMenu.push({ name: "My Tasks", path: "/admin/my-tasks", icon: CheckSquare });
  }

  // Show Submit Report only to Employees
  if (isEmployee) {
    baseMenu.push({ name: "Submit Daily Report", path: "/admin/daily-report", icon: Send });
  }

  const adminMenu = [];
  if (isManagement) {
    adminMenu.push({ name: "All Daily Reports", path: "/admin/all-reports", icon: ClipboardList });
    adminMenu.push({ name: "Users", path: "/admin/users", icon: Users });
    adminMenu.push({ name: "Positions", path: "/admin/positions", icon: Briefcase });
    adminMenu.push({ name: "Candidates", path: "/admin/candidates", icon: UserCheck });
    adminMenu.push({ name: "Blogs", path: "/admin/blogs", icon: FileText });
    adminMenu.push({ name: "Analytics", path: "/admin/analytics", icon: ChartNoAxesCombined });
    adminMenu.push({ name: "Visitors", path: "/admin/visitors", icon: Users });
  }

  return (
    <div className="w-64 h-screen bg-white border-r border-gray-200 shadow-sm flex flex-col">
      <div className="flex items-center gap-3 px-6 py-6 border-b border-gray-100">
        <img src={logo} alt="Logo" className="h-10 w-auto object-contain" />
        <div>
          <h2 className="text-lg font-bold text-gray-800">Admin Panel</h2>
          <p className="text-xs text-gray-500 capitalize">{user?.role || 'User'} Access</p>
        </div>
      </div>

      <div className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {baseMenu.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink key={item.name} to={item.path} end={item.path === "/admin"}
              className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium ${isActive ? "bg-blue-600 text-white shadow-md" : "text-gray-700 hover:bg-blue-50 hover:text-blue-600"}`}>
              <Icon size={18} /> {item.name}
            </NavLink>
          );
        })}

        {isManagement && (
          <>
            <div className="pt-4 pb-2">
              <p className="px-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Management</p>
            </div>
            {adminMenu.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink key={item.name} to={item.path}
                  className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium ${isActive ? "bg-blue-600 text-white shadow-md" : "text-gray-700 hover:bg-blue-50 hover:text-blue-600"}`}>
                  <Icon size={18} /> {item.name}
                </NavLink>
              );
            })}
          </>
        )}
      </div>

      <div className="px-4 pb-6 mt-auto">
        <div className="flex items-center gap-3 px-4 py-3 mb-2 bg-gray-50 rounded-xl border border-gray-100">
          <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm uppercase">
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-bold text-gray-800 truncate">{user?.name || 'User'}</p>
          </div>
        </div>
        <button onClick={handleLogout} className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 transition-all duration-200 font-medium">
          <LogOut size={18} /> Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;