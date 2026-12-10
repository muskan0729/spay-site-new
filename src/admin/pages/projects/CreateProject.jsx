import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { usePost } from "../../../hooks/usePost";
import { useGet } from "../../../hooks/useGet";
import { ArrowLeft, Save, Users, ShieldAlert, Check } from "lucide-react";
import { toast } from "react-toastify";

const CreateProject = () => {
  const navigate = useNavigate();
  const { post, loading } = usePost("/projects");
  const { data: usersData } = useGet("/users", { params: { role: "employee" } });
  const employees = usersData?.data || [];

  const [form, setForm] = useState({
    name: "", description: "", priority: "medium",
    start_date: new Date().toISOString().split("T")[0],
    tat_days: 30, manager_ids: [], member_ids: [],
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.manager_ids.length === 0) return toast.error("Please assign at least one Manager.");
    
    const res = await post(form);
    if (res.success) {
      toast.success("Project created successfully!");
      navigate("/admin/projects");
    } else {
      toast.error(res.error?.message || "Failed to create project");
    }
  };

  const toggleSelection = (id, field) => {
    const current = form[field];
    const updated = current.includes(id) ? current.filter(item => item !== id) : [...current, id];
    setForm({ ...form, [field]: updated });
  };

  const calculatedDueDate = new Date(form.start_date);
  calculatedDueDate.setDate(calculatedDueDate.getDate() + parseInt(form.tat_days || 0));

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <button onClick={() => navigate("/admin/projects")} className="flex items-center text-gray-500 hover:text-blue-600 mb-6 transition">
          <ArrowLeft size={18} className="mr-2" /> Back to Projects
        </button>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          <div className="mb-8 border-b pb-4">
            <h1 className="text-2xl font-bold text-gray-800">Create New In-House Project</h1>
            <p className="text-sm text-gray-500 mt-1">Setup project details, TAT timeline, and assign your team.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Project Name</label>
                <input type="text" required className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="E.g. Payment Gateway Revamp" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                <select className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 bg-white" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                  <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="critical">Critical</option>
                </select>
              </div>
              <div className="col-span-full">
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea rows={3} className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none resize-none" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Briefly describe the project goals..." />
              </div>
            </div>

            <div className="bg-blue-50/50 p-5 rounded-xl border border-blue-100 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                <input type="date" required className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 bg-white" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">TAT (Days)</label>
                <input type="number" required min="1" className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 bg-white" value={form.tat_days} onChange={(e) => setForm({ ...form, tat_days: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Auto Due Date</label>
                <div className="w-full px-4 py-2.5 rounded-xl border border-blue-200 bg-blue-100 text-blue-800 font-bold flex items-center">
                  {calculatedDueDate.toLocaleDateString("en-GB")}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center gap-2"><ShieldAlert size={16} className="text-orange-500" /> Assign Managers</label>
                <div className="border border-gray-200 rounded-xl p-3 h-40 overflow-y-auto bg-gray-50 space-y-2">
                  {employees.map(emp => (
                    <div key={emp.id} onClick={() => toggleSelection(emp.id, 'manager_ids')} className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors ${form.manager_ids.includes(emp.id) ? 'bg-orange-100 border-orange-300 border' : 'bg-white hover:bg-gray-100 border border-transparent'}`}>
                      <div className={`w-5 h-5 rounded flex items-center justify-center border ${form.manager_ids.includes(emp.id) ? 'bg-orange-500 border-orange-500 text-white' : 'border-gray-300'}`}>
                        {form.manager_ids.includes(emp.id) && <Check size={14} />}
                      </div>
                      <div className="flex flex-col"><span className="text-sm font-medium">{emp.name}</span></div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center gap-2"><Users size={16} className="text-blue-500" /> Assign Team Members</label>
                <div className="border border-gray-200 rounded-xl p-3 h-40 overflow-y-auto bg-gray-50 space-y-2">
                  {employees.map(emp => (
                    <div key={emp.id} onClick={() => toggleSelection(emp.id, 'member_ids')} className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors ${form.member_ids.includes(emp.id) ? 'bg-blue-100 border-blue-300 border' : 'bg-white hover:bg-gray-100 border border-transparent'}`}>
                      <div className={`w-5 h-5 rounded flex items-center justify-center border ${form.member_ids.includes(emp.id) ? 'bg-blue-600 border-blue-600 text-white' : 'border-gray-300'}`}>
                        {form.member_ids.includes(emp.id) && <Check size={14} />}
                      </div>
                      <div className="flex flex-col"><span className="text-sm font-medium">{emp.name}</span></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-gray-100">
              <button type="submit" disabled={loading} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all disabled:opacity-50">
                <Save size={18} /> {loading ? "Creating..." : "Create Project"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
export default CreateProject;