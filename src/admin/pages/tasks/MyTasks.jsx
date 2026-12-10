import React from "react";
import { useGet } from "../../../hooks/useGet";
import { usePut } from "../../../hooks/usePut";
import { AlertCircle, Clock, CheckCircle, RefreshCw } from "lucide-react";
import { toast } from "react-toastify";
import { motion } from "framer-motion";

const MyTasks = () => {
  const { data: tasks, loading, refetch } = useGet("/my-tasks");
  const { patch: updateStatus } = usePut("/tasks");

  const handleStatus = async (id, status) => {
    const res = await updateStatus(`${id}/status`, { status });
    if (res.success) { toast.success("Task status updated"); refetch(); }
  };

  if (loading) return <div className="p-10 flex justify-center text-blue-600 font-bold">Loading Tasks...</div>;
  const taskList = Array.isArray(tasks) ? tasks : [];

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">My Assigned Tasks</h1>
        <button onClick={refetch} className="text-gray-500 hover:text-blue-600 flex items-center gap-2"><RefreshCw size={16}/> Refresh</button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {taskList.map(task => (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} key={task.id} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 flex flex-col justify-between hover:shadow-md transition">
            <div>
              <div className="flex justify-between items-start mb-3">
                <span className="text-[10px] uppercase tracking-wider font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">
                  {task.module?.project?.name}
                </span>
                <span className={`text-[10px] px-2 py-1 rounded font-bold uppercase tracking-wider ${
                  task.status === 'completed' ? 'bg-green-100 text-green-700' : 
                  task.status === 'ongoing' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-700'
                }`}>
                  {task.status}
                </span>
              </div>
              <h3 className={`font-bold text-gray-800 text-lg ${task.status === 'completed' ? 'line-through text-gray-400' : ''}`}>{task.title}</h3>
              <p className="text-xs text-gray-500 mt-1 font-medium mb-3">Module: {task.module?.name}</p>
              <p className="text-sm text-gray-600 line-clamp-2">{task.description}</p>
            </div>

            <div className="mt-5">
              <div className={`flex items-center gap-2 text-xs font-bold mb-3 px-3 py-2 rounded-lg ${task.is_overdue ? 'text-red-700 bg-red-50' : 'text-gray-700 bg-gray-50'}`}>
                {task.is_overdue ? <AlertCircle size={14} /> : <Clock size={14} />}
                {task.is_overdue ? `OVERDUE BY ${Math.abs(task.days_left)} DAYS` : `${task.days_left} DAYS REMAINING`}
              </div>

              <select 
                className="w-full border border-gray-300 rounded-xl p-2.5 text-sm font-bold text-gray-700 focus:ring-2 focus:ring-blue-500 outline-none transition bg-white cursor-pointer hover:border-blue-400"
                value={task.status}
                onChange={(e) => handleStatus(task.id, e.target.value)}
              >
                <option value="pending">Mark Pending</option>
                <option value="ongoing">Mark Ongoing</option>
                <option value="completed">Mark Completed</option>
                <option value="dropped">Drop Task</option>
              </select>
            </div>
          </motion.div>
        ))}
        {taskList.length === 0 && <p className="col-span-full text-center text-gray-500 font-medium py-10">No active tasks assigned to you. You're all caught up!</p>}
      </div>
    </div>
  );
};
export default MyTasks;