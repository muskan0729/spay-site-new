import React, { useState } from "react";
import { useProjectModule } from "../../hooks/useProjectModule";
import { CheckCircle, Clock, Send } from "lucide-react";
import { toast } from "react-toastify";

const SubmitDailyReport = () => {
  const { submitDailyReport, submittingReport, myReports, refetchMyReports } = useProjectModule();
  const [isSubmittedToday, setIsSubmittedToday] = useState(false);

  // Check if already submitted today based on the reports history
  React.useEffect(() => {
    if (myReports && myReports.data && myReports.data.length > 0) {
      const today = new Date().toISOString().split("T")[0];
      const submitted = myReports.data.some(
        (report) => report.report_date === today && report.is_submitted
      );
      setIsSubmittedToday(submitted);
    }
  }, [myReports]);

  const handleSubmit = async () => {
    const res = await submitDailyReport({});
    if (res.success) {
      toast.success("Daily report submitted! Management will receive it at 7 PM.");
      setIsSubmittedToday(true);
      refetchMyReports();
    } else {
      toast.error(res.error?.message || "Failed to submit report.");
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-6 flex justify-between items-center">
      <div>
        <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
          <Clock size={20} className="text-blue-500" />
          Daily Work Update
        </h3>
        <p className="text-sm text-gray-500 mt-1">
          Submit your daily report. It will be auto-emailed to the Director, Owner, HR, and Business Head at 7:00 PM.
        </p>
      </div>

      <div>
        {isSubmittedToday ? (
          <div className="flex items-center gap-2 text-green-600 bg-green-50 px-4 py-2 rounded-lg font-medium">
            <CheckCircle size={20} />
            Submitted for Today
          </div>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={submittingReport}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-medium transition-all shadow-md disabled:opacity-70"
          >
            {submittingReport ? (
              "Submitting..."
            ) : (
              <>
                <Send size={18} />
                Submit Report
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};

export default SubmitDailyReport;