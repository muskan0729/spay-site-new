import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useGet } from "../../hooks/useGet";
import { usePost } from "../../hooks/usePost";
import { usePut } from "../../hooks/usePut";
import { useDelete } from "../../hooks/useDelete";
import { Search, UserCog, Eye, Trash2, ShieldCheck } from "lucide-react";
import { toast } from "react-toastify";

const Users = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const [userForm, setUserForm] = useState({
    name: "",
    email: "",
    role: "employee", // Default to employee now
    password: "",
  });

  const { data, loading, error, refetch } = useGet("/users", { lazy: true });
  const { post } = usePost("/users");
  const { put } = usePut("/users");
  const { remove } = useDelete("/users");

  useEffect(() => {
    refetch({
      search,
      role: filterRole !== "all" ? filterRole : undefined,
    });
  }, [search, filterRole]);

  const users = data?.data || [];

  const handleSaveUser = async () => {
    if (!userForm.name || !userForm.email) return toast.error("Name and Email are required");

    let response;
    if (editingUser) {
      response = await put(editingUser.id, userForm);
    } else {
      response = await post(userForm);
    }

    if (response.success) {
      toast.success(editingUser ? "User updated!" : "User created!");
      await refetch();
      resetModal();
    } else {
      toast.error(response.error?.message || "Something went wrong");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user? This action cannot be undone.")) return;
    const response = await remove(id);
    if (response.success) {
      toast.success("User deleted");
      await refetch();
    } else {
      toast.error("Delete failed");
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setUserForm({ name: user.name, email: user.email, role: user.role, password: "" });
    setShowModal(true);
  };

  const resetModal = () => {
    setUserForm({ name: "", email: "", role: "employee", password: "" });
    setEditingUser(null);
    setShowModal(false);
  };

  return (
    <div className="p-4 sm:p-6 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-extrabold text-gray-800 flex items-center gap-2">
          <UserCog className="text-blue-600" /> Users Management
        </h2>
      </div>

      {/* FILTER SECTION */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-200 mb-6 flex flex-col md:flex-row gap-4 items-center">
        <div className="relative w-full md:w-96">
          <input
            type="text"
            placeholder="Search by name or email..."
            className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
        </div>

        <div className="relative w-full md:w-64">
          <select
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none appearance-none transition-all font-medium text-gray-700"
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
          >
            <option value="all">All Roles</option>
            <option value="admin">System Admin</option>
            <option value="director">Director</option>
            <option value="owner">Owner</option>
            <option value="business_head">Business Head</option>
            <option value="hr">HR</option>
            <option value="employee">Employee</option>
            <option value="user">User (Public)</option>
          </select>
        </div>
      </div>

      {/* TABLE SECTION */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-blue-600 font-semibold animate-pulse">Loading users...</div>
        ) : error ? (
          <div className="p-10 text-center text-red-500 font-bold">{error}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-left">
              <thead className="bg-gray-50 border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500 font-bold">
                <tr>
                  <th className="p-4">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Role</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.length > 0 ? (
                  users.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-4 font-bold text-gray-800">{user.name}</td>
                      <td className="p-4 text-gray-600 font-medium">{user.email}</td>
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wide
                          ${user.role === 'admin' ? 'bg-purple-100 text-purple-700' : 
                            user.role === 'employee' ? 'bg-blue-100 text-blue-700' : 
                            user.role === 'director' || user.role === 'owner' ? 'bg-orange-100 text-orange-700' : 
                            'bg-gray-100 text-gray-700'}`}>
                          {user.role.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2 flex justify-end">
                        {/* NEW: View Profile Button (Only for employees/staff) */}
                        {user.role !== 'user' && (
                          <button
                            onClick={() => navigate(`/admin/employee-profile/${user.id}`)}
                            className="bg-indigo-50 text-indigo-600 hover:bg-indigo-100 px-3 py-1.5 rounded-lg text-sm font-bold transition flex items-center gap-1"
                            title="View Employee Progress"
                          >
                            <Eye size={16} /> Profile
                          </button>
                        )}
                        
                        <button
                          onClick={() => handleEdit(user)}
                          className="bg-blue-50 text-blue-600 hover:bg-blue-100 px-3 py-1.5 rounded-lg text-sm font-bold transition"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(user.id)}
                          className="bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1.5 rounded-lg text-sm font-bold transition"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="p-10 text-center text-gray-500 font-medium">No users found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL SECTION */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-xl font-extrabold text-gray-800 mb-6 flex items-center gap-2">
              <ShieldCheck className="text-blue-600"/> {editingUser ? "Edit User" : "Create User"}
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Full Name</label>
                <input
                  type="text"
                  className="border border-gray-300 w-full p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  value={userForm.name}
                  onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Email Address</label>
                <input
                  type="email"
                  className="border border-gray-300 w-full p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  value={userForm.email}
                  onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                />
              </div>

              {!editingUser && (
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Password</label>
                  <input
                    type="password"
                    className="border border-gray-300 w-full p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    value={userForm.password}
                    onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Assign Role</label>
                <select
                  className="border border-gray-300 w-full p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white font-medium"
                  value={userForm.role}
                  onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                >
                  <option value="admin">System Admin</option>
                  <option value="director">Director</option>
                  <option value="owner">Owner</option>
                  <option value="business_head">Business Head</option>
                  <option value="hr">HR</option>
                  <option value="employee">Employee</option>
                  <option value="user">User (Public)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-8">
              <button
                onClick={resetModal}
                className="px-5 py-2.5 text-gray-600 font-bold hover:bg-gray-100 rounded-xl transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveUser}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-bold shadow-md transition"
              >
                Save User
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;