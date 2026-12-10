import { useGet } from "./useGet";
import { usePost } from "./usePost";
import { usePut } from "./usePut";
import { useDelete } from "./useDelete";

export const useProjectModule = () => {
  // --- PROJECTS ---
  const { data: projects, loading: projectsLoading, error: projectsError, refetch: refetchProjects } = useGet("/projects");
  const { post: postProject, loading: creatingProject } = usePost("/projects");
  const { remove: deleteProject } = useDelete("/projects");

  // --- MODULES ---
  const { post: postModule, loading: creatingModule } = usePost("/modules");
  const { patch: updateModuleStatus } = usePut("/modules"); // We use patch inside

  // --- TASKS ---
  const { data: myTasks, loading: myTasksLoading, refetch: refetchMyTasks } = useGet("/my-tasks");
  const { post: postTask, loading: creatingTask } = usePost("/tasks");
  const { patch: updateTaskStatus } = usePut("/tasks"); // We use patch inside
  const { post: addTaskComment } = usePost("/tasks"); // For comments

  // --- DAILY REPORTS ---
  const { post: submitDailyReport, loading: submittingReport } = usePost("/daily-reports/submit");
  const { data: myReports, loading: myReportsLoading, refetch: refetchMyReports } = useGet("/daily-reports/my-history");
  const { data: reportRecipients, refetch: refetchRecipients } = useGet("/daily-reports/recipients");
  const { post: addRecipient } = usePost("/daily-reports/recipients");
  const { patch: toggleRecipient } = usePut("/daily-reports/recipients");

  // --- DASHBOARD STATS ---
  const { data: managementDashboard, loading: dashboardLoading, refetch: refetchDashboard } = useGet("/dashboard/management");
  const { data: myDashboard, loading: myDashLoading, refetch: refetchMyDash } = useGet("/dashboard/me");
  
  return {
    // Projects
    projects, projectsLoading, projectsError, refetchProjects, postProject, creatingProject, deleteProject,
    // Modules
    postModule, creatingModule, updateModuleStatus,
    // Tasks
    myTasks, myTasksLoading, refetchMyTasks, postTask, creatingTask, updateTaskStatus, addTaskComment,
    // Reports
    submitDailyReport, submittingReport, myReports, myReportsLoading, refetchMyReports, 
    reportRecipients, refetchRecipients, addRecipient, toggleRecipient,
    // Dashboard
    managementDashboard, dashboardLoading, refetchDashboard, myDashboard, myDashLoading, refetchMyDash
  };
};