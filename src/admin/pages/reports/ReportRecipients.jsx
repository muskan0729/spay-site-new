import React, { useState } from "react";
import { useGet } from "../../../hooks/useGet";
import { usePost } from "../../../hooks/usePost";
import { usePut } from "../../../hooks/usePut";
import { Plus, Mail, ShieldCheck, UserX } from "lucide-react";
import { toast } from "react-toastify";
import { motion } from "framer-motion";

const ReportRecipients = () => {
  const { data: recipients, loading, refetch } = useGet("/daily-reports/recipients");
  const { post: addRecipient, loading: adding } = usePost("/daily-reports/recipients");
  const { patch: toggleStatus } = usePut("/daily-reports/recipients");
  const [form, setForm] = useState({ email: "", name: "" });

  const handleAdd = async (e) => {
    e.preventDefault();
    const res = await addRecipient(form);
    if (res.success) { toast.success("Recipient added"); setForm({ email: "", name: "" }); refetch(); } 
    else toast.error(res.error?.message || "Failed to add");
  };

  const handleToggle = async (id) => {
    const res = await toggleStatus(`${id}/toggle`, {});
    if (res.success) refetch();
  };

  const recipientList = Array.isArray(recipients) ? recipients : [];

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold text-gray-800 mb-8">Daily Report Recipients</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <form onSubmit={handleAdd} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2"><Plus size={18} className="text-blue-600"/> Add Custom Email</h2>
            <input type="text" placeholder="Name (Optional)" className="w-full border p-3 mb-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
            <input type="email" placeholder="Email Address" required className="w-full border p-3 mb-4 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
            <button type="submit" disabled={adding} className="w-full bg-blue-600 text-white p-3 rounded-xl font-bold flex justify-center items-center gap-2 hover:bg-blue-700 transition">
              <Plus size={18}/> Add Recipient
            </button>
          </form>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
             <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Name / Email</th>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-center">Status</th>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {recipientList.map(r => (
                    <motion.tr initial={{ opacity: 0 }} animate={{ opacity: 1 }} key={r.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="bg-blue-100 p-2 rounded-full text-blue-600"><Mail size={16}/></div>
                          <div>
                            <p className="font-bold text-gray-800 text-sm">{r.name || "Unknown"}</p>
                            <p className="text-xs text-gray-500">{r.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        <span className={`text-xs px-3 py-1 rounded-full font-bold ${r.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {r.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button onClick={() => handleToggle(r.id)} className={`p-2 rounded-lg transition-colors ${r.is_active ? 'text-green-600 hover:bg-green-50' : 'text-red-600 hover:bg-red-50'}`}>
                          {r.is_active ? <ShieldCheck size={20} title="Deactivate"/> : <UserX size={20} title="Activate"/>}
                        </button>
                      </td>
                    </motion.tr>
                  ))}
                  {recipientList.length === 0 && (
                    <tr><td colSpan="3" className="p-8 text-center text-gray-500 font-medium">No custom recipients added. Management roles receive emails by default.</td></tr>
                  )}
                </tbody>
             </table>
          </div>
        </div>
      </div>
    </div>
  );
};
export default ReportRecipients;