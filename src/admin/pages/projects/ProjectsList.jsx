import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useGet } from "../../../hooks/useGet";
import { Plus, Users, Calendar, AlertTriangle, ChevronRight, Search, FolderKanban } from "lucide-react";
import { motion } from "framer-motion";

const ProjectsList = () => {
  const { data: projects, loading, error } = useGet("/projects");
  const [search, setSearch] = useState("");

  // Safely extract the array whether it's wrapped in .data or not
  const projectArray = useMemo(() => {
    if (!projects) return [];
    if (Array.isArray(projects)) return projects;
    if (Array.isArray(projects.data)) return projects.data;
    return [];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    return projectArray.filter(p => 
      p.name?.toLowerCase().includes(search.toLowerCase())
    );
  }, [projectArray, search]);

  if (loading) return <div className="p-10 flex justify-center text-blue-600 font-bold">Loading Projects...</div>;
  if (error) return <div className="p-10 text-red-500 font-bold text-center">Error: {error}</div>;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <FolderKanban className="text-blue-600" /> Projects Dashboard
          </h1>
          <p className="text-gray-500 text-sm mt-1">Track in-house products, modules, and TAT timelines.</p>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative w-full md:w-64">
            <input
              type="text"
              placeholder="Search projects..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none shadow-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Search className="absolute left-3 top-3 text-gray-400" size={18} />
          </div>
          <Link
            to="/admin/projects/create"
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-md transition-all whitespace-nowrap font-medium"
          >
            <Plus size={18} /> Create Project
          </Link>
        </div>
      </div>

      {/* Grid */}
      {filteredProjects.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
          <FolderKanban size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-bold text-gray-700">No projects found</h3>
          <p className="text-gray-500">Create a new project to get started.</p>
        </div>
      ) : (
        <motion.div 
          initial="hidden" animate="show"
          variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {filteredProjects.map((project) => (
            <motion.div
              key={project.id}
              variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-lg transition-all relative overflow-hidden group"
            >
              <div className={`absolute top-0 left-0 w-1.5 h-full ${
                project.priority === 'critical' ? 'bg-red-500' :
                project.priority === 'high' ? 'bg-orange-400' : 'bg-blue-500'
              }`}></div>

              <div className="flex justify-between items-start mb-4 pl-2">
                <div>
                  <h2 className="text-lg font-bold text-gray-800 group-hover:text-blue-600 transition-colors">{project.name}</h2>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{project.description}</p>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${
                  project.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                }`}>
                  {project.status?.toUpperCase()}
                </span>
              </div>

              <div className="space-y-3 pl-2 mb-6">
                <div className="flex items-center text-sm text-gray-600 gap-2">
                  <Users size={16} className="text-gray-400" />
                  <span className="text-xs font-medium">
                    {project.managers?.map(m => m.name).join(", ") || "No managers assigned"}
                  </span>
                </div>
                
                <div className="flex items-center text-sm text-gray-600 gap-2">
                  <Calendar size={16} className="text-gray-400" />
                  <span className="text-xs font-medium">Due: {project.due_date || 'Not set'}</span>
                </div>

                <div className={`flex items-center text-sm gap-2 text-xs font-bold ${
                  project.days_left < 0 ? "text-red-600" : project.days_left <= 3 ? "text-orange-500" : "text-green-600"
                }`}>
                  {project.days_left < 0 ? <AlertTriangle size={16} /> : <Calendar size={16} />}
                  <span>
                    {project.days_left < 0 ? `Overdue by ${Math.abs(project.days_left)} days!` : `${project.days_left} days remaining`}
                  </span>
                </div>
              </div>

              <div className="pl-2">
                <div className="flex justify-between text-xs text-gray-500 mb-1 font-semibold">
                  <span>Progress</span>
                  <span>{project.progress || '0%'}</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full transition-all duration-1000" style={{ width: project.progress || '0%' }}></div>
                </div>
              </div>

              <Link to={`/admin/projects/${project.id}`} className="mt-6 ml-2 flex items-center text-blue-600 text-sm font-bold hover:text-blue-800 group-hover:underline">
                View Details & Modules <ChevronRight size={16} />
              </Link>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
};

export default ProjectsList;