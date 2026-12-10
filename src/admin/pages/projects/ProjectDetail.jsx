import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useGet } from "../../../hooks/useGet";
import { usePost } from "../../../hooks/usePost";
import { usePut } from "../../../hooks/usePut";
import { ArrowLeft, Plus, Clock, CheckCircle2, UserCheck, FileText, MessageSquare, Paperclip, X, Send, Download } from "lucide-react";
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

  // Task Details Modal State
  const [selectedTask, setSelectedTask] = useState(null);
  const [commentText, setCommentText] = useState("");
  const [file, setFile] = useState(null);
  
  // Hooks for comments/attachments (only fetch when task is selected)
  const { data: taskDetails, refetch: refetchTaskDetails, loading: taskLoading } = useGet(
    selectedTask ? `/tasks/${selectedTask.id}` : null, 
    { lazy: !selectedTask }
  );
  const { post: postComment, loading: addingComment } = usePost(`/tasks/${selectedTask?.id}/comment`);
  const { post: postAttachment, loading: uploadingFile } = usePost(`/tasks/${selectedTask?.id}/attachment`); // Note: You might need a custom upload hook if your usePost doesn't handle FormData

  if (loading) return <div className="p-10 text-center font-bold text-blue-600">Loading Project...</div>;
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
    if (res.success) { toast.success("Status updated"); refetch(); if(selectedTask) refetchTaskDetails(); }
  };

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

    // Because your usePost hook expects JSON, we have to do a raw axios call or modify usePost for FormData.
    // Assuming you use a standard API client here for FormData:
    const formData = new FormData();
    formData.append("file", selectedFile);
    
    // Quick manual fetch for file upload to avoid hook conflict
    try {
      const token = localStorage.getItem("authToken");
      const apiUrl = import.meta.env.VITE_API_URL || "/api-proxy/api";
      
      const response = await fetch(`${apiUrl}/tasks/${selectedTask.id}/attachment`, {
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
    <div className="p-6 bg-gray-50 min-h-screen">
      <button onClick={() => navigate("/admin/projects")} className="flex items-center text-gray-500 hover:text-blue-600 mb-6 transition font-medium">
        <ArrowLeft size={18} className="mr-2" /> Back to Projects
      </button>

      {/* Project Header */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 mb-8 relative overflow-hidden">
        <div className={`absolute top-0 left-0 w-2 h-full ${project.priority === 'critical' ? 'bg-red-500' : 'bg-blue-600'}`}></div>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-800">{project.name}</h1>
            <p className="text-gray-500 mt-2 max-w-2xl">{project.description}</p>
            <div className="flex flex-wrap gap-4 mt-5 text-sm font-semibold">
              <span className="bg-gray-100 text-gray-700 px-4 py-1.5 rounded-full flex items-center gap-2">
                <UserCheck size={16}/> Managers: {project.managers?.map(m => m.name).join(", ")}
              </span>
              <span className={`px-4 py-1.5 rounded-full flex items-center gap-2 ${project.days_left < 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                <Clock size={16}/> {project.days_left < 0 ? `Overdue by ${Math.abs(project.days_left)} days` : `${project.days_left} Days Remaining`}
              </span>
            </div>
          </div>
          <button onClick={() => setShowModuleForm(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-md transition font-bold whitespace-nowrap">
            <Plus size={18} /> Add Module
          </button>
        </div>
      </div>

      {/* Create Module Form (Keep as is) */}
      <AnimatePresence>
        {showModuleForm && (
           <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="bg-white p-6 rounded-2xl shadow-lg mb-8 border border-blue-200">
             {/* ... Form HTML ... */}
             <form onSubmit={handleAddModule} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Module Name</label>
                  <input type="text" required className="border p-2.5 rounded-lg w-full outline-none focus:ring-2 focus:ring-blue-500" value={moduleForm.name} onChange={e => setModuleForm({...moduleForm, name: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Start Date</label>
                  <input type="date" required className="border p-2.5 rounded-lg w-full outline-none focus:ring-2 focus:ring-blue-500" value={moduleForm.start_date} onChange={e => setModuleForm({...moduleForm, start_date: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">TAT (Days)</label>
                  <input type="number" required className="border p-2.5 rounded-lg w-full outline-none focus:ring-2 focus:ring-blue-500" value={moduleForm.tat_days} onChange={e => setModuleForm({...moduleForm, tat_days: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Description</label>
                <textarea className="border p-2.5 rounded-lg w-full outline-none focus:ring-2 focus:ring-blue-500" rows="2" value={moduleForm.description} onChange={e => setModuleForm({...moduleForm, description: e.target.value})}></textarea>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" disabled={addingModule} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition">Save Module</button>
                <button type="button" onClick={() => setShowModuleForm(false)} className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg font-medium hover:bg-gray-300 transition">Cancel</button>
              </div>
            </form>
           </motion.div>
        )}
      </AnimatePresence>

      {/* Modules List */}
      <div className="space-y-6">
        {project.modules?.map(module => (
          <div key={module.id} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="bg-gray-50/80 px-6 py-4 border-b flex justify-between items-center">
              <div>
                <h3 className="font-bold text-lg text-gray-800">{module.name}</h3>
                <p className="text-xs text-gray-500 mt-1 font-medium">Due: {module.due_date} | TAT: {module.tat_days} Days</p>
              </div>
              <button onClick={() => setActiveTaskForm(module.id)} className="text-sm font-bold text-blue-600 flex items-center gap-1 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition">
                <Plus size={16} /> Add Task
              </button>
            </div>

            {/* Create Task Form (Keep as is) */}
            <AnimatePresence>
              {activeTaskForm === module.id && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="p-5 bg-blue-50/30 border-b">
                   {/* ... Form HTML ... */}
                   <form onSubmit={(e) => handleAddTask(e, module.id)} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="md:col-span-2">
                        <label className="block text-sm font-bold text-gray-700 mb-1">Task Title</label>
                        <input type="text" required className="border p-2.5 rounded-lg w-full outline-none focus:ring-2 focus:ring-blue-500" value={taskForm.title} onChange={e => setTaskForm({...taskForm, title: e.target.value})} />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Start Date</label>
                        <input type="date" required className="border p-2.5 rounded-lg w-full outline-none focus:ring-2 focus:ring-blue-500" value={taskForm.start_date} onChange={e => setTaskForm({...taskForm, start_date: e.target.value})} />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">TAT (Days)</label>
                        <input type="number" required className="border p-2.5 rounded-lg w-full outline-none focus:ring-2 focus:ring-blue-500" value={taskForm.tat_days} onChange={e => setTaskForm({...taskForm, tat_days: e.target.value})} />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Description</label>
                      <textarea className="border p-2.5 rounded-lg w-full outline-none focus:ring-2 focus:ring-blue-500" rows="2" value={taskForm.description} onChange={e => setTaskForm({...taskForm, description: e.target.value})}></textarea>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="md:col-span-2">
                        <label className="block text-sm font-bold text-gray-700 mb-1">Assign To</label>
                        <select required className="border p-2.5 rounded-lg w-full outline-none focus:ring-2 focus:ring-blue-500 bg-white" value={taskForm.assigned_to} onChange={e => setTaskForm({...taskForm, assigned_to: e.target.value})}>
                          <option value="">Select Employee...</option>
                          {project.members?.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                        </select>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <button type="submit" disabled={addingTask} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition shadow-sm">Assign Task</button>
                      <button type="button" onClick={() => setActiveTaskForm(null)} className="text-gray-500 font-medium hover:text-gray-700 px-4">Cancel</button>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Tasks List */}
            <div className="divide-y divide-gray-100">
              {module.tasks?.length === 0 && <p className="p-6 text-gray-400 text-sm text-center">No tasks added to this module yet.</p>}
              {module.tasks?.map(task => (
                <div key={task.id} className="p-5 flex flex-col md:flex-row justify-between items-start md:items-center hover:bg-gray-50/50 transition-colors gap-4">
                  <div className="flex-1 cursor-pointer" onClick={() => setSelectedTask(task)}>
                    <h4 className={`font-semibold text-gray-800 flex items-center gap-2 ${task.status === 'completed' ? 'line-through text-gray-400' : ''}`}>
                      {task.status === 'completed' && <CheckCircle2 size={16} className="text-green-500" />} {task.title}
                    </h4>
                    <p className="text-xs text-gray-500 mt-1 mb-2">
                      Assigned to: <strong className="text-gray-700">{task.assignee?.name}</strong> | Due: {task.due_date}
                      {task.assigner && <span className="ml-2">| Assigned By: <strong>{task.assigner.name}</strong></span>}
                    </p>
                  </div>
                  <div className="flex gap-2 items-center">
                     <button onClick={() => setSelectedTask(task)} className="text-xs font-bold text-gray-500 hover:text-blue-600 bg-gray-100 px-3 py-2 rounded-lg flex items-center gap-1 transition">
                       <MessageSquare size={14}/> View / Comment
                     </button>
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
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* TASK DETAILS & COMMENTS MODAL */}
      <AnimatePresence>
        {selectedTask && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
              
              {/* Modal Header */}
              <div className="p-5 border-b flex justify-between items-center bg-gray-50">
                <div>
                   <h3 className="text-lg font-bold text-gray-800">{taskDetails?.task?.title || selectedTask.title}</h3>
                   <p className="text-xs text-gray-500 font-medium">Project: {taskDetails?.task?.module?.project?.name}</p>
                </div>
                <button onClick={() => setSelectedTask(null)} className="text-gray-500 hover:text-red-500 bg-white p-2 rounded-full shadow-sm transition"><X size={20}/></button>
              </div>
              
              <div className="p-6 overflow-y-auto flex-1 space-y-6">
                
                {/* Description & Meta */}
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Description</p>
                  <p className="text-sm text-gray-700 bg-gray-50 p-4 rounded-xl border border-gray-100 whitespace-pre-wrap">
                    {taskDetails?.task?.description || "No description provided."}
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
                          {update.old_status && update.new_status && (
                            <p className="text-xs text-gray-500 mt-1 italic">Changed status to {update.new_status}</p>
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-gray-400 italic">No comments or activity yet.</p>
                    )}
                  </div>

                  {/* Add Comment Input */}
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
                    
                    {/* File Upload */}
                    <div className="flex items-center gap-2 mt-1">
                      <label className="cursor-pointer flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800 bg-white px-3 py-1.5 rounded-lg border border-blue-200 transition">
                        <Paperclip size={16}/> {uploadingFile ? 'Uploading...' : 'Attach File'}
                        <input type="file" className="hidden" onChange={handleFileUpload} disabled={uploadingFile} />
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
    </div>
  );
};
export default ProjectDetail;