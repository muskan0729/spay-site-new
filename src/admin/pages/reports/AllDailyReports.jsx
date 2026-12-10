import React, { useState } from "react";
import { useGet } from "../../../hooks/useGet";
import { ChevronLeft, ChevronRight, FileText, CheckCircle, Clock, Filter, X, Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

const AllDailyReports = () => {
  const navigate = useNavigate();
  const [selectedUser, setSelectedUser] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);
  
  // Modal State
  const [viewReportId, setViewReportId] = useState(null);

  // Fetch employees for the filter dropdown
  const { data: usersData } = useGet("/users", { params: { role: "employee" } });
  const employees = usersData?.data || [];

  // Fetch all reports with filters
  const { data: reportsData, loading } = useGet("/admin/daily-reports", {
    params: { 
      user_id: selectedUser, 
      start_date: startDate,
      end_date: endDate,
      page 
    },
  });

  // Fetch specific report details for the modal
  const { data: reportDetail, loading: reportLoading } = useGet(
    viewReportId ? `/admin/daily-reports/${viewReportId}/view` : null, 
    { lazy: !viewReportId }
  );

  const reports = reportsData?.data || [];
  const pagination = reportsData || {};

  return (
    <div className="p-6 bg-gray-50 min-h-screen relative">
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <FileText className="text-blue-600" /> All Daily Reports
            </h1>
            <p className="text-gray-500 text-sm mt-1">View and filter daily work updates submitted by employees.</p>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3 bg-white p-3 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center gap-2 border-r pr-3">
              <Filter size={18} className="text-gray-400" />
              <select 
                className="outline-none bg-transparent font-medium text-gray-700 cursor-pointer text-sm"
                value={selectedUser}
                onChange={(e) => { setSelectedUser(e.target.value); setPage(1); }}
              >
                <option value="all">All Employees</option>
                {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.name}</option>)}
              </select>
            </div>
            
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <input type="date" className="outline-none bg-gray-50 p-1.5 rounded border" value={startDate} onChange={(e) => { setStartDate(e.target.value); setPage(1); }} />
              <span>to</span>
              <input type="date" className="outline-none bg-gray-50 p-1.5 rounded border" value={endDate} onChange={(e) => { setEndDate(e.target.value); setPage(1); }} />
            </div>
          </div>
        </div>

        {/* Reports Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          {loading ? (
            <div className="p-10 text-center text-blue-600 font-semibold">Loading reports...</div>
          ) : reports.length === 0 ? (
            <div className="p-10 text-center text-gray-500">No reports found for this selection.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500 font-bold">
                  <tr>
                    <th className="p-4">Date</th>
                    <th className="p-4">Employee</th>
                    <th className="p-4">Subject</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {reports.map(report => (
                    <tr key={report.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-4 font-medium text-gray-800">{report.report_date}</td>
                      <td className="p-4 font-bold text-blue-600 cursor-pointer hover:underline" onClick={() => navigate(`/admin/employee-profile/${report.user_id}`)}>
                        {report.user?.name || 'Unknown'}
                      </td>
                      <td className="p-4 text-sm text-gray-600">{report.email_subject}</td>
                      <td className="p-4">
                        {report.sent_at ? (
                          <span className="inline-flex items-center gap-1 bg-green-50 text-green-700 px-2.5 py-1 rounded-full text-xs font-bold"><CheckCircle size={14}/> Sent</span>
                        ) : (
                          <span className="inline-flex items-center gap-1 bg-orange-50 text-orange-700 px-2.5 py-1 rounded-full text-xs font-bold"><Clock size={14}/> Scheduled</span>
                        )}
                      </td>
                      <td className="p-4 text-right flex justify-end gap-3">
                        {/* NEW VIEW BUTTON */}
                        <button onClick={() => setViewReportId(report.id)} className="text-blue-600 hover:text-blue-800 font-bold text-sm flex items-center gap-1 bg-blue-50 px-3 py-1.5 rounded-lg transition">
                          <Eye size={16}/> View Report
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          
          {/* Pagination */}
          <div className="p-4 border-t border-gray-100 flex justify-between items-center bg-gray-50">
            <span className="text-sm text-gray-500 font-medium">Page {pagination.current_page || 1} of {pagination.last_page || 1}</span>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-2 rounded-lg border bg-white disabled:opacity-50"><ChevronLeft size={18} /></button>
              <button onClick={() => setPage(p => Math.min(pagination.last_page, p + 1))} disabled={page === pagination.last_page} className="p-2 rounded-lg border bg-white disabled:opacity-50"><ChevronRight size={18} /></button>
            </div>
          </div>
        </div>
      </div>

      {/* VIEW REPORT MODAL */}
      <AnimatePresence>
        {viewReportId && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
              <div className="p-5 border-b flex justify-between items-center bg-gray-50">
                <h3 className="text-lg font-bold text-gray-800">Email Preview</h3>
                <button onClick={() => setViewReportId(null)} className="text-gray-500 hover:text-red-500 bg-white p-2 rounded-full shadow-sm"><X size={20}/></button>
              </div>
              
              <div className="p-6 overflow-y-auto flex-1">
                {reportLoading ? (
                  <p className="text-center py-10 font-bold text-blue-600">Loading report data...</p>
                ) : reportDetail ? (
                  <div className="border border-gray-200 rounded-xl overflow-hidden">
                    <div className="p-4 bg-gray-50 border-b">
                      <p className="font-bold text-gray-800">Daily Work Update {new Date(reportDetail.report.report_date).toLocaleDateString('en-GB')} {reportDetail.report.user.name}</p>
                    </div>
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-yellow-300 text-black border-b border-black">
                          <th className="p-3 border-r border-black font-bold text-sm">Task</th>
                          <th className="p-3 border-r border-black font-bold text-sm">Description</th>
                          <th className="p-3 border-r border-black font-bold text-sm text-center">Status</th>
                          <th className="p-3 font-bold text-sm text-center">Date</th>
                        </tr>
                      </thead>
                      <tbody className="text-sm bg-white">
                        {reportDetail.tasks.map((task, index) => (
                          <tr key={task.id} className="border-b border-gray-300">
                            <td className="p-3 border-r border-gray-300 font-semibold">{task.title}</td>
                            <td className="p-3 border-r border-gray-300 text-gray-600">{task.description || "Working on it."}</td>
                            <td className={`p-3 border-r border-gray-300 text-center font-bold uppercase text-xs ${task.status === 'completed' ? 'text-green-600' : 'text-orange-500'}`}>{task.status}</td>
                            {index === 0 && (
                              <td className="p-3 text-center font-medium text-gray-700" rowSpan={reportDetail.tasks.length}>
                                {new Date(reportDetail.report.report_date).toLocaleDateString('en-GB')}
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div className="p-4 bg-gray-50 border-t">
                      <p className="text-gray-700 font-medium">Regards,<br/><span className="font-bold">{reportDetail.report.user.name}</span></p>
                    </div>
                  </div>
                ) : (
                  <p className="text-center text-gray-500">No data found for this report.</p>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AllDailyReports;