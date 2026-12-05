import React, { useState, useEffect } from "react";
import { useGet } from "../../../hooks/useGet";
import { usePost } from "../../../hooks/usePost";
import { CheckCircle2, Send, Clock } from "lucide-react";
import { toast } from "react-toastify";
import { motion } from "framer-motion";

const SubmitDailyReport = () => {
  const { post: submitReport, loading: submitting } = usePost("/daily-reports/submit");
  const { data: reports, refetch } = useGet("/daily-reports/my-history");
  const [submittedToday, setSubmittedToday] = useState(false);

  useEffect(() => {
    if (reports?.data) {
      const today = new Date().toISOString().split("T")[0];
      const isDone = reports.data.some(r => r.report_date === today && r.is_submitted);
      setSubmittedToday(isDone);
    }
  }, [reports]);

  const handleSubmit = async () => {
    const res = await submitReport({});
    if (res.success) { toast.success("Daily report submitted!"); setSubmittedToday(true); refetch(); } 
    else toast.error("Failed to submit report.");
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen flex items-center justify-center">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-10 rounded-3xl shadow-xl border border-gray-100 max-w-2xl w-full relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-bl-full -z-10"></div>
        
        <div className="flex items-center gap-4 mb-6">
          <div className="bg-blue-100 p-3 rounded-2xl"><Clock className="text-blue-600" size={32} /></div>
          <div>
            <h1 className="text-2xl font-extrabold text-gray-800">Daily Work Update</h1>
            <p className="text-sm text-gray-500 font-medium">End of Day Reporting</p>
          </div>
        </div>

        <p className="text-gray-600 mb-8 leading-relaxed">
          Clicking the button below will submit your tasks for today. The system will automatically compile your tasks and email a daily report to the Director, Owner, HR, and Business Head at <strong>7:00 PM IST</strong>. If you miss the deadline, you can submit it manually here.
        </p>

        {submittedToday ? (
          <div className="flex items-center justify-center gap-3 bg-green-50 text-green-700 p-6 rounded-2xl font-bold text-lg border border-green-200">
            <CheckCircle2 size={32} /> Report Submitted for Today
          </div>
        ) : (
          <button 
            onClick={handleSubmit} 
            disabled={submitting}
            className="w-full flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
          >
            <Send size={24} /> {submitting ? "Submitting..." : "Submit Today's Report"}
          </button>
        )}
      </motion.div>
    </div>
  );
};
export default SubmitDailyReport;