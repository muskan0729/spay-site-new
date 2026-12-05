import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useGet } from "../../../hooks/useGet";
import { usePost } from "../../../hooks/usePost";
import { usePut } from "../../../hooks/usePut";
import { ArrowLeft, Plus, Clock, LayoutTemplate, CheckCircle2 } from "lucide-react";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";

const ProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: project, loading, refetch } = useGet(`/projects/${id}`);
  
  const { post: addModule, loading: addingModule } = usePost("/modules");
  const { post: addTask, loading: addingTask } = usePost("/tasks");
  const { patch: updateTaskStatus } = usePut("/tasks");

  const [showModuleForm, setShowModuleForm] = useState(false);
  const [moduleForm, setModuleForm] = useState({ name: "", description: "", start_date: "", tat_days: 7 });
  
  const [activeTaskForm, setActiveTaskForm] = useState(null);
  const [taskForm, setTaskForm] = useState({ title: "", description: "", assigned_to: "", start_date: "", tat_days: 2 });

  if (loading) return <div className="p-10 text-center text-blue-600 font-semibold">Loading Project...</div>;
  if (!project) return <div className="p-10 text-center text-red-500 font-bold">Project not found.</div>;

  const handleAddModule = async (e) => {
    e.preventDefault();
    const res = await addModule({ ...moduleForm, project_id: id });
    if (res.success) { toast.success("Module added"); setShowModuleForm(false); setModuleForm({ name: "", description: "", start_date: "", tat_days: 7 }); refetch(); } 
    else toast.error("Failed to add module");
  };

  const handleAddTask = async (e, moduleId) => {
    e.preventDefault();
    if(!taskForm.assigned_to) return toast.error("Please assign a user");
    const res = await addTask({ ...taskForm, module_id: moduleId });
    if (res.success) { toast.success("Task Assigned"); setActiveTaskForm(null); setTaskForm({ title: "", description: "", assigned_to: "", start_date: "", tat_days: 2 }); refetch(); } 
    else toast.error("Failed to assign task");
  };

  const handleTaskStatus = async (taskId, status) => {
    const res = await updateTaskStatus(`${taskId}/status`, { status });
    if (res.success) { toast.success("Status updated"); refetch(); }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <button onClick={() => navigate("/admin/projects")} className="flex items-center text-gray-500 hover:text-blue-600 mb-6 transition font-medium">
        <ArrowLeft size={18} className="mr-2" /> Back to Projects
      </button>

      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 mb-8 relative overflow-hidden">
        <div className={`absolute top-0 left-0 w-2 h-full ${project.priority === 'critical' ? 'bg-red-500' : 'bg-blue-600'}`}></div>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-800">{project.name}</h1>
            <p className="text-gray-500 mt-2 max-w-2xl">{project.description}</p>
            <div className="flex flex-wrap gap-4 mt-5 text-sm font-semibold">
              <span className="bg-gray-100 text-gray-700 px-4 py-1.5 rounded-full flex items-center gap-2"><Clock size={16}/> Due: {project.due_date}</span>
              <span className={`px-4 py-1.5 rounded-full flex items-center gap-2 ${project.days_left < 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                {project.days_left < 0 ? `Overdue by ${Math.abs(project.days_left)} days` : `${project.days_left} Days Remaining`}
              </span>
            </div>
          </div>
          <button onClick={() => setShowModuleForm(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-md transition font-bold">
            <Plus size={18} /> Add Module
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showModuleForm && (
          <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} onSubmit={handleAddModule} className="bg-white p-6 rounded-2xl shadow-lg mb-8 border border-blue-200 overflow-hidden">
            <h3 className="font-bold text-lg mb-4 text-blue-800 flex items-center gap-2"><LayoutTemplate size={20}/> Create New Module</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <input type="text" placeholder="Module Name" required className="border p-2.5 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" value={moduleForm.name} onChange={e => setModuleForm({...moduleForm, name: e.target.value})} />
              <input type="date" required className="border p-2.5 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" value={moduleForm.start_date} onChange={e => setModuleForm({...moduleForm, start_date: e.target.value})} />
              <input type="number" placeholder="TAT Days" required className="border p-2.5 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" value={moduleForm.tat_days} onChange={e => setModuleForm({...moduleForm, tat_days: e.target.value})} />
            </div>
            <textarea placeholder="Module Description..." className="border p-2.5 rounded-lg w-full mb-4 outline-none focus:ring-2 focus:ring-blue-500" value={moduleForm.description} onChange={e => setModuleForm({...moduleForm, description: e.target.value})} />
            <div className="flex gap-2">
              <button type="submit" disabled={addingModule} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition">Save Module</button>
              <button type="button" onClick={() => setShowModuleForm(false)} className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg font-medium hover:bg-gray-300 transition">Cancel</button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="space-y-6">
        {project.modules?.map(module => (
          <div key={module.id} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="bg-gray-50/80 px-6 py-4 border-b flex justify-between items-center">
              <div>
                <h3 className="font-bold text-lg text-gray-800">{module.name}</h3>
                <p className="text-xs text-gray-500 mt-1">Due: {module.due_date} | TAT: {module.tat_days} Days</p>
              </div>
              <button onClick={() => setActiveTaskForm(module.id)} className="text-sm font-semibold text-blue-600 flex items-center gap-1 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition">
                <Plus size={16} /> Add Task
              </button>
            </div>

            <AnimatePresence>
              {activeTaskForm === module.id && (
                <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} onSubmit={(e) => handleAddTask(e, module.id)} className="p-5 bg-blue-50/30 border-b grid grid-cols-1 md:grid-cols-4 gap-3 overflow-hidden">
                  <input type="text" placeholder="Task Title" required className="border p-2.5 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" value={taskForm.title} onChange={e => setTaskForm({...taskForm, title: e.target.value})} />
                  <input type="number" placeholder="TAT Days" required className="border p-2.5 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" value={taskForm.tat_days} onChange={e => setTaskForm({...taskForm, tat_days: e.target.value})} />
                  <input type="date" required className="border p-2.5 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" value={taskForm.start_date} onChange={e => setTaskForm({...taskForm, start_date: e.target.value})} />
                  <select required className="border p-2.5 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-white" value={taskForm.assigned_to} onChange={e => setTaskForm({...taskForm, assigned_to: e.target.value})}>
                    <option value="">Assign To...</option>
                    {project.members?.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                  <div className="col-span-full flex gap-3 mt-2">
                     <button type="submit" disabled={addingTask} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition shadow-sm">Assign Task</button>
                     <button type="button" onClick={() => setActiveTaskForm(null)} className="text-gray-500 font-medium hover:text-gray-700 px-4">Cancel</button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            <div className="divide-y divide-gray-100">
              {module.tasks?.length === 0 && <p className="p-6 text-gray-400 text-sm text-center">No tasks added to this module yet.</p>}
              {module.tasks?.map(task => (
                <div key={task.id} className="p-5 flex flex-col md:flex-row justify-between items-start md:items-center hover:bg-gray-50/50 transition-colors gap-4">
                  <div>
                    <h4 className={`font-semibold text-gray-800 flex items-center gap-2 ${task.status === 'completed' ? 'line-through text-gray-400' : ''}`}>
                      {task.status === 'completed' && <CheckCircle2 size={16} className="text-green-500" />} {task.title}
                    </h4>
                    <p className="text-xs text-gray-500 mt-1">Assigned to: <strong className="text-gray-700">{task.assignee?.name}</strong> | Due: {task.due_date}</p>
                  </div>
                  <select 
                    className={`text-sm font-bold border rounded-lg p-2 outline-none cursor-pointer ${
                      task.status === 'completed' ? 'bg-green-50 text-green-700 border-green-200' : 
                      task.status === 'ongoing' ? 'bg-orange-50 text-orange-700 border-orange-200' : 
                      'bg-gray-50 text-gray-700 border-gray-200'
                    }`}
                    value={task.status} 
                    onChange={(e) => handleTaskStatus(task.id, e.target.value)}
                  >
                    <option value="pending">PENDING</option>
                    <option value="ongoing">ONGOING</option>
                    <option value="completed">COMPLETED</option>
                    <option value="dropped">DROPPED</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
export default ProjectDetail;