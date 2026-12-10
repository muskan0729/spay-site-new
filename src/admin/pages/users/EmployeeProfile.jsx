import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useGet } from "../../../hooks/useGet";
import { usePost } from "../../../hooks/usePost";
import { ArrowLeft, Clock, CheckCircle, AlertCircle, FolderKanban, Mail, CheckSquare, UserX, X, Eye, MessageSquare, Paperclip, Send, Download } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";

const EmployeeProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  // State for Modals
  const [activeTask, setActiveTask] = useState(null);
  const [viewReportId, setViewReportId] = useState(null);
  const [commentText, setCommentText] = useState("");

  // Fetch Employee Data
  const { data, loading, error } = useGet(`/dashboard/employee-profile/${id}`);

  // Fetch Task Details dynamically when a task is clicked
  const { data: taskDetails, refetch: refetchTaskDetails, loading: taskLoading } = useGet(
    activeTask ? `/tasks/${activeTask.id}` : null, 
    { lazy: !activeTask }
  );

  // Fetch specific report details for the modal
  const { data: reportDetail, loading: reportLoading } = useGet(
    viewReportId ? `/admin/daily-reports/${viewReportId}/view` : null, 
    { lazy: !viewReportId }
  );

  // Hooks for comments and attachments
  const { post: postComment, loading: addingComment } = usePost(`/tasks/${activeTask?.id}/comment`);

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

  const employee = data?.employee;
  const tasks = data?.tasks || { ongoing: [], pending: [], completed: [], overdue: [] };
  const recentReports = data?.recent_reports || [];
  const projectsCount = data?.projects?.length || 0;

  if (!employee) {
    return (
      <div className="p-10 text-center flex flex-col items-center justify-center min-h-screen">
        <UserX size={48} className="text-gray-400 mb-4" />
        <h2 className="text-xl font-bold text-gray-800">Employee Not Found</h2>
        <p className="text-gray-500 mb-4">The employee with ID {id} does not exist or has no profile data.</p>
        <button onClick={() => navigate(-1)} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
          Go Back
        </button>
      </div>
    );
  }

  const handleAddComment = async () => {
    if (!commentText.trim()) return;
    const res = await postComment({ comment: commentText });
    if (res.success) {
      toast.success("Comment added");
      setCommentText("");
      refetchTaskDetails();
    }
  };

  const handleFileUpload = async (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    const formData = new FormData();
    formData.append("file", selectedFile);
    
    try {
      const token = localStorage.getItem("authToken");
      const apiUrl = import.meta.env.VITE_API_URL || "/api-proxy/api";
      
      const response = await fetch(`${apiUrl}/tasks/${activeTask.id}/attachment`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
        body: formData
      });
      
      if (response.ok) {
        toast.success("File uploaded!");
        refetchTaskDetails();
      } else {
        toast.error("Upload failed. Check file size/type.");
      }
    } catch (err) {
      toast.error("Upload error");
    }
    e.target.value = null; // Reset input
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen relative">
      <button onClick={() => navigate(-1)} className="flex items-center text-gray-500 hover:text-blue-600 mb-6 transition font-medium">
        <ArrowLeft size={18} className="mr-2" /> Back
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
              <div key={t.id} onClick={() => setActiveTask(t)} className="bg-gray-50 p-3 rounded-lg border border-gray-100 cursor-pointer hover:border-blue-400 hover:shadow-sm transition-all">
                <p className="font-bold text-sm text-gray-800 line-clamp-2">{t.title}</p>
                <p className="text-xs text-gray-500 mt-1 truncate">{t.module?.project?.name}</p>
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
              <div key={t.id} onClick={() => setActiveTask(t)} className="bg-gray-50 p-3 rounded-lg border border-gray-100 cursor-pointer hover:border-orange-400 hover:shadow-sm transition-all">
                <p className="font-bold text-sm text-gray-800 line-clamp-2">{t.title}</p>
                <p className="text-xs text-gray-500 mt-1 truncate">{t.module?.project?.name}</p>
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
              <div key={t.id} onClick={() => setActiveTask(t)} className="bg-gray-50 p-3 rounded-lg border border-gray-100 cursor-pointer hover:border-green-400 hover:shadow-sm transition-all">
                <p className="font-bold text-sm text-gray-800 line-through text-gray-400 line-clamp-2">{t.title}</p>
                <p className="text-xs text-gray-500 mt-1 truncate">{t.module?.project?.name}</p>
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
              <div key={t.id} onClick={() => setActiveTask(t)} className="bg-red-50 p-3 rounded-lg border border-red-100 cursor-pointer hover:border-red-400 hover:shadow-sm transition-all">
                <p className="font-bold text-sm text-red-800 line-clamp-2">{t.title}</p>
                <p className="text-xs text-red-500 mt-1 truncate">{t.module?.project?.name} | Due: {t.due_date}</p>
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
          <table className="w-full text-left min-w-[700px]">
             <thead className="bg-gray-50 border-b text-sm text-gray-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="p-4">Date</th>
                  <th className="p-4">Subject</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Sent At</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
             </thead>
             <tbody className="divide-y divide-gray-100">
                {recentReports.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="p-6 text-center text-gray-500 font-medium">
                      No daily reports submitted recently.
                    </td>
                  </tr>
                ) : (
                  recentReports.map(r => (
                    <tr key={r.id} className="hover:bg-gray-50/50 transition">
                      <td className="p-4 font-medium">{r.report_date}</td>
                      <td className="p-4 text-gray-600">{r.email_subject}</td>
                      <td className="p-4">
                        <span className={`text-xs px-2 py-1 rounded-full font-bold ${r.sent_at ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                          {r.sent_at ? "Email Sent" : "Scheduled (7 PM)"}
                        </span>
                      </td>
                      <td className="p-4 text-gray-500 text-sm">
                         {r.sent_at ? new Date(r.sent_at).toLocaleString() : "Pending Cron"}
                      </td>
                      <td className="p-4 text-right">
                        <button 
                          onClick={() => setViewReportId(r.id)}
                          className="text-blue-600 hover:text-blue-800 font-bold text-sm flex items-center justify-end gap-1 ml-auto bg-blue-50 px-3 py-1.5 rounded-lg transition"
                        >
                          <Eye size={16}/> View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
             </tbody>
          </table>
        </div>
      </div>

      {/* TASK DETAILS & COMMENTS MODAL */}
      <AnimatePresence>
        {activeTask && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
              
              {/* Modal Header */}
              <div className="p-5 border-b flex justify-between items-center bg-gray-50">
                <div>
                   <h3 className="text-lg font-bold text-gray-800">{taskDetails?.task?.title || activeTask.title}</h3>
                   <p className="text-xs text-gray-500 font-medium">Project: {activeTask.module?.project?.name}</p>
                </div>
                <button onClick={() => setActiveTask(null)} className="text-gray-500 hover:text-red-500 bg-white p-2 rounded-full shadow-sm transition"><X size={20}/></button>
              </div>
              
              <div className="p-6 overflow-y-auto flex-1 space-y-6">
                
                {/* Description & Meta */}
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Description</p>
                  <p className="text-sm text-gray-700 bg-gray-50 p-4 rounded-xl border border-gray-100 whitespace-pre-wrap">
                    {taskDetails?.task?.description || activeTask.description || "No description provided."}
                  </p>
                </div>

                {/* Attachments List */}
                {taskDetails?.task?.attachments?.length > 0 && (
                  <div>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1"><Paperclip size={14}/> Attachments</p>
                    <div className="flex flex-wrap gap-2">
                      {taskDetails.task.attachments.map(file => (
                        <a key={file.id} href={`${import.meta.env.VITE_IMAGE_URL || '/storage'}/${file.file_path}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-2 rounded-lg text-sm font-medium hover:bg-blue-100 transition">
                          <Download size={14}/> {file.file_name}
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Meta Info Grid */}
                <div className="grid grid-cols-2 gap-4 bg-blue-50/50 p-4 rounded-xl border border-blue-100">
                  <div>
                    <p className="text-xs font-bold text-gray-500 uppercase mb-1">Module</p>
                    <p className="text-sm font-bold text-blue-800">{activeTask.module?.name}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-500 uppercase mb-1">Current Status</p>
                    <p className="text-sm font-bold uppercase text-gray-800">{activeTask.status}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-500 uppercase mb-1">Start & Due Date</p>
                    <p className="text-sm font-medium">{activeTask.start_date} <span className="text-gray-400 mx-1">to</span> {activeTask.due_date}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-500 uppercase mb-1">Assigned By</p>
                    <p className="text-sm font-medium">{activeTask.assigner?.name || 'System'}</p>
                  </div>
                </div>

                {/* Comments Section */}
                <div className="border-t pt-4">
                  <p className="text-sm font-bold text-gray-800 flex items-center gap-2 mb-4"><MessageSquare size={16}/> Activity & Comments</p>
                  
                  <div className="space-y-4 max-h-60 overflow-y-auto mb-4 pr-2">
                    {taskLoading ? (
                      <p className="text-sm text-gray-400">Loading activity...</p>
                    ) : taskDetails?.task?.updates?.length > 0 ? (
                      taskDetails.task.updates.map(update => (
                        <div key={update.id} className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                          <div className="flex justify-between items-start mb-1">
                            <p className="text-xs font-bold text-blue-600">{update.user?.name || 'System'}</p>
                            <p className="text-[10px] text-gray-400">{new Date(update.created_at).toLocaleString()}</p>
                          </div>
                          <p className="text-sm text-gray-700">{update.comment}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-gray-400 italic">No comments or activity yet.</p>
                    )}
                  </div>

                  {/* Add Comment & Upload */}
                  <div className="flex flex-col gap-3 bg-blue-50/50 p-4 rounded-xl border border-blue-100">
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        placeholder="Type a comment..." 
                        className="flex-1 border border-gray-300 p-2.5 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
                      />
                      <button 
                        onClick={handleAddComment}
                        disabled={addingComment}
                        className="bg-blue-600 hover:bg-blue-700 text-white p-2.5 px-4 rounded-lg transition disabled:opacity-50 flex items-center gap-2 font-medium"
                      >
                        <Send size={16}/> Send
                      </button>
                    </div>
                    
                    <div className="flex items-center gap-2 mt-1">
                      <label className="cursor-pointer flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800 bg-white px-3 py-1.5 rounded-lg border border-blue-200 transition">
                        <Paperclip size={16}/> Attach File
                        <input type="file" className="hidden" onChange={handleFileUpload} />
                      </label>
                      <span className="text-xs text-gray-500">Max size: 10MB</span>
                    </div>
                  </div>
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* REPORT VIEW MODAL */}
      <AnimatePresence>
        {viewReportId && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
              <div className="p-5 border-b flex justify-between items-center bg-gray-50">
                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2"><Mail className="text-blue-600" size={20}/> Email Preview</h3>
                <button onClick={() => setViewReportId(null)} className="text-gray-500 hover:text-red-500 bg-white p-2 rounded-full shadow-sm transition"><X size={20}/></button>
              </div>
              
              <div className="p-6 overflow-y-auto flex-1">
                {reportLoading ? (
                  <p className="text-center py-10 font-bold text-blue-600">Loading report data...</p>
                ) : reportDetail ? (
                  <div className="border border-gray-300 rounded-xl overflow-hidden">
                    <div className="p-4 bg-gray-100 border-b border-gray-300">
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
                    <div className="p-4 bg-gray-50 border-t border-gray-300">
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

export default EmployeeProfile;