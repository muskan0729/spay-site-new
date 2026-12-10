import React, { useState, useEffect } from "react";
import { useGet } from "../../../hooks/useGet";
import { usePost } from "../../../hooks/usePost";
import { useAuth } from "../../../context/AuthContext"; // Get user
import { CheckCircle2, Send, Clock, FileText, Mail, AlertCircle, RefreshCw } from "lucide-react";
import { toast } from "react-toastify";

const SubmitDailyReport = () => {
  const { user } = useAuth();
  const { data: tasks, loading: tasksLoading, refetch: refetchTasks } = useGet("/my-tasks");
  const { data: reports, refetch } = useGet("/daily-reports/my-history");
  const { post: submitReport, loading: submitting } = usePost("/daily-reports/submit");
  
  const [submittedToday, setSubmittedToday] = useState(false);
  const [isAutoSubmitted, setIsAutoSubmitted] = useState(false);

  useEffect(() => {
    if (reports?.data) {
      const today = new Date().toISOString().split("T")[0];
      const reportToday = reports.data.find(r => r.report_date === today);
      
      if (reportToday) {
        if (reportToday.sent_at) {
           setSubmittedToday(true); // Already sent (manual or cron)
        } else if (reportToday.is_submitted) {
           setIsAutoSubmitted(true); // Scheduled for 7PM
        }
      }
    }
  }, [reports]);

  const handleAutoSubmit = async () => {
    const res = await submitReport({ send_now: false });
    if (res.success) { 
      toast.success("Report scheduled! It will auto-send at 7:00 PM."); 
      setIsAutoSubmitted(true); 
      refetch(); 
    } else toast.error(res.error?.message || "Failed to schedule report.");
  };

  const handleManualSubmit = async () => {
    const res = await submitReport({ send_now: true });
    if (res.success) { 
      toast.success("Email sent immediately to Management!"); 
      setSubmittedToday(true); 
      setIsAutoSubmitted(false);
      refetch(); 
    } else toast.error(res.error?.message || "Failed to send email.");
  };

  // Filter tasks for today's report
  const todayStr = new Date().toISOString().split("T")[0];
  const reportTasks = Array.isArray(tasks) ? tasks.filter(t => 
    t.status === 'ongoing' || (t.status === 'completed' && t.completed_at?.startsWith(todayStr))
  ) : [];

  const todayFormatted = new Date().toLocaleDateString('en-GB'); // DD/MM/YYYY

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-5xl mx-auto">
        
        {/* Header Info */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200 mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2 mb-2">
              <Clock className="text-blue-600" /> Daily Work Update {todayFormatted} {user?.name || 'Employee'}
            </h1>
            <p className="text-gray-500 font-medium">
              Review your ongoing and completed tasks before sending.
            </p>
            <div className="flex items-center gap-2 mt-3 text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg w-fit">
              <Mail size={14} /> Sending to: director@spay.live, hr@spay.live, owner@spay.live + Custom
            </div>
          </div>

          <div className="flex flex-col gap-3 w-full md:w-auto">
            {submittedToday ? (
               <div className="flex items-center justify-center gap-2 bg-green-50 text-green-700 px-6 py-3 rounded-xl font-bold border border-green-200">
                 <CheckCircle2 size={24} /> Report Sent Successfully
               </div>
            ) : (
              <>
                <button 
                  onClick={handleAutoSubmit} 
                  disabled={submitting || reportTasks.length === 0 || isAutoSubmitted}
                  className={`flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold transition ${
                    isAutoSubmitted 
                      ? 'bg-gray-100 text-gray-500 border border-gray-200 cursor-not-allowed' 
                      : 'bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200'
                  }`}
                >
                  {isAutoSubmitted ? (
                    <><CheckCircle2 size={18} /> Scheduled for 7:00 PM</>
                  ) : (
                    <><Clock size={18} /> Auto-Submit at 7 PM</>
                  )}
                </button>
                <button 
                  onClick={handleManualSubmit} 
                  disabled={submitting || reportTasks.length === 0 || isAutoSubmitted}
                  className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-bold shadow-md transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send size={18} /> {submitting ? "Sending..." : "Send Now Manually"}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Email Preview Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-gray-100 px-6 py-4 border-b flex justify-between items-center">
            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <FileText className="text-gray-500" /> Live Email Preview
            </h2>
            <span className="bg-yellow-100 text-yellow-800 text-xs font-bold px-3 py-1 rounded-full">
              {reportTasks.length} Tasks Included
            </span>
          </div>

          <div className="p-6">
            {tasksLoading ? (
              <p className="text-center text-gray-500 py-10">Loading tasks...</p>
            ) : reportTasks.length === 0 ? (
              <div className="text-center py-10">
                <AlertCircle size={40} className="mx-auto text-orange-400 mb-3" />
                <p className="text-gray-700 font-bold text-lg">No tasks to report today.</p>
                <p className="text-sm text-gray-500 mt-1">Pending tasks are not included. Start a task and mark it Ongoing to see it here.</p>
                <button onClick={refetchTasks} className="mt-4 text-blue-600 hover:underline flex items-center gap-1 mx-auto font-medium"><RefreshCw size={14}/> Refresh Tasks</button>
              </div>
            ) : (
              <div className="overflow-x-auto border border-gray-200 rounded-xl">
                <div className="p-4 bg-gray-50 border-b">
                  <p className="font-bold text-gray-800">Daily Work Update {todayFormatted} {user?.name}</p>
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
                    {reportTasks.map((task, index) => (
                      <tr key={task.id} className="border-b border-gray-300">
                        <td className="p-3 border-r border-gray-300 font-semibold">{task.title}</td>
                        <td className="p-3 border-r border-gray-300 text-gray-600">{task.description || "Working on it."}</td>
                        <td className={`p-3 border-r border-gray-300 text-center font-bold uppercase text-xs ${
                          task.status === 'completed' ? 'text-green-600' : 'text-orange-500'
                        }`}>
                          {task.status}
                        </td>
                        {index === 0 && (
                          <td className="p-3 text-center font-medium text-gray-700" rowSpan={reportTasks.length}>
                            {todayFormatted}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="p-4 bg-gray-50 border-t">
                  <p className="text-gray-700 font-medium">Regards,<br/><span className="font-bold">{user?.name}</span></p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
export default SubmitDailyReport;