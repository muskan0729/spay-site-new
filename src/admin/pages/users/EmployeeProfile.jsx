import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useGet } from "../../../hooks/useGet";
import { ArrowLeft, Clock, CheckCircle, AlertCircle, FolderKanban, Mail, CheckSquare, UserX } from "lucide-react";

const EmployeeProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  // Fetch the data
  const { data, loading, error } = useGet(`/dashboard/employee-profile/${id}`);

  if (loading) {
    return (
      <div className="p-10 flex flex-col items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
        <p className="font-bold text-blue-600">Loading Employee Profile...</p>
      </div>
    );
  }

  if (error) {
    return <div className="p-10 text-center text-red-500 font-bold">Error: {error}</div>;
  }

  // Safely extract data with fallbacks
  const employee = data?.employee;
  const tasks = data?.tasks || { ongoing: [], pending: [], completed: [], overdue: [] };
  const recentReports = data?.recent_reports || [];
  const projectsCount = data?.projects?.length || 0;

  // If API succeeded but employee was not found
  if (!employee) {
    return (
      <div className="p-10 text-center flex flex-col items-center justify-center min-h-screen">
        <UserX size={48} className="text-gray-400 mb-4" />
        <h2 className="text-xl font-bold text-gray-800">Employee Not Found</h2>
        <p className="text-gray-500 mb-4">The employee with ID {id} does not exist or has no profile data.</p>
        <button onClick={() => navigate("/admin/users")} className="bg-blue-600 text-white px-4 py-2 rounded-lg">
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <button onClick={() => navigate("/admin/users")} className="flex items-center text-gray-500 hover:text-blue-600 mb-6 transition font-medium">
        <ArrowLeft size={18} className="mr-2" /> Back to Users
      </button>

      {/* Header Profile Card */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200 mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-3xl font-extrabold uppercase shrink-0">
            {employee.name ? employee.name.charAt(0) : "?"}
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-gray-800">{employee.name || "Unknown Employee"}</h1>
            <p className="text-gray-500 font-medium flex items-center gap-2 mt-1"><Mail size={16}/> {employee.email || "No email provided"}</p>
            <span className="inline-block mt-2 bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
              {employee.role?.replace('_', ' ') || "Employee"}
            </span>
          </div>
        </div>
        <div className="text-left md:text-right bg-gray-50 p-4 rounded-xl border border-gray-100 min-w-[200px]">
           <p className="text-sm text-gray-500 font-semibold mb-1">Project Involvement</p>
           <p className="text-2xl font-black text-blue-600">{projectsCount} Projects</p>
        </div>
      </div>

      {/* 4-Column Task Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        
        {/* Ongoing Tasks */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-72">
          <div className="bg-blue-500 p-4 text-white font-bold flex justify-between items-center shrink-0">
            <span className="flex items-center gap-2"><Clock size={18}/> Ongoing</span>
            <span className="bg-white/20 px-2 py-0.5 rounded text-sm">{tasks.ongoing?.length || 0}</span>
          </div>
          <div className="p-4 space-y-3 overflow-y-auto flex-1">
            {tasks.ongoing?.map(t => (
              <div key={t.id} className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                <p className="font-bold text-sm text-gray-800">{t.title}</p>
                <p className="text-xs text-gray-500 mt-1">{t.module?.project?.name}</p>
              </div>
            ))}
            {(!tasks.ongoing || tasks.ongoing.length === 0) && <p className="text-center text-gray-400 text-sm mt-10">No ongoing tasks.</p>}
          </div>
        </div>

        {/* Pending Tasks */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-72">
          <div className="bg-orange-400 p-4 text-white font-bold flex justify-between items-center shrink-0">
            <span className="flex items-center gap-2"><CheckSquare size={18}/> Pending</span>
            <span className="bg-white/20 px-2 py-0.5 rounded text-sm">{tasks.pending?.length || 0}</span>
          </div>
          <div className="p-4 space-y-3 overflow-y-auto flex-1">
            {tasks.pending?.map(t => (
              <div key={t.id} className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                <p className="font-bold text-sm text-gray-800">{t.title}</p>
                <p className="text-xs text-gray-500 mt-1">{t.module?.project?.name}</p>
              </div>
            ))}
            {(!tasks.pending || tasks.pending.length === 0) && <p className="text-center text-gray-400 text-sm mt-10">No pending tasks.</p>}
          </div>
        </div>

        {/* Completed Tasks */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-72">
          <div className="bg-green-500 p-4 text-white font-bold flex justify-between items-center shrink-0">
            <span className="flex items-center gap-2"><CheckCircle size={18}/> Completed</span>
            <span className="bg-white/20 px-2 py-0.5 rounded text-sm">{tasks.completed?.length || 0}</span>
          </div>
          <div className="p-4 space-y-3 overflow-y-auto flex-1">
            {tasks.completed?.map(t => (
              <div key={t.id} className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                <p className="font-bold text-sm text-gray-800 line-through text-gray-400">{t.title}</p>
                <p className="text-xs text-gray-500 mt-1">{t.module?.project?.name}</p>
              </div>
            ))}
            {(!tasks.completed || tasks.completed.length === 0) && <p className="text-center text-gray-400 text-sm mt-10">No completed tasks.</p>}
          </div>
        </div>

        {/* Overdue Tasks */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-72">
          <div className="bg-red-500 p-4 text-white font-bold flex justify-between items-center shrink-0">
            <span className="flex items-center gap-2"><AlertCircle size={18}/> Overdue</span>
            <span className="bg-white/20 px-2 py-0.5 rounded text-sm">{tasks.overdue?.length || 0}</span>
          </div>
          <div className="p-4 space-y-3 overflow-y-auto flex-1">
            {tasks.overdue?.map(t => (
              <div key={t.id} className="bg-red-50 p-3 rounded-lg border border-red-100">
                <p className="font-bold text-sm text-red-800">{t.title}</p>
                <p className="text-xs text-red-500 mt-1">{t.module?.project?.name} | Due: {t.due_date}</p>
              </div>
            ))}
            {(!tasks.overdue || tasks.overdue.length === 0) && <p className="text-center text-gray-400 text-sm mt-10">No overdue tasks.</p>}
          </div>
        </div>

      </div>

      {/* Daily Reports History */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <FolderKanban className="text-blue-600" /> Recent Daily Reports
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[600px]">
             <thead className="bg-gray-50 border-b text-sm text-gray-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="p-4">Date</th>
                  <th className="p-4">Subject</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Sent At</th>
                </tr>
             </thead>
             <tbody className="divide-y divide-gray-100">
                {recentReports.map(r => (
                  <tr key={r.id} className="hover:bg-gray-50/50">
                    <td className="p-4 font-medium">{r.report_date}</td>
                    <td className="p-4 text-gray-600">{r.email_subject}</td>
                    <td className="p-4">
                      <span className={`text-xs px-2 py-1 rounded-full font-bold ${r.sent_at ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                        {r.sent_at ? "Email Sent" : "Submitted"}
                      </span>
                    </td>
                    <td className="p-4 text-gray-500 text-sm">{r.sent_at || "Pending Cron"}</td>
                  </tr>
                ))}
                {recentReports.length === 0 && (
                  <tr><td colSpan="4" className="p-6 text-center text-gray-400 font-medium">No daily reports submitted recently.</td></tr>
                )}
             </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default EmployeeProfile;