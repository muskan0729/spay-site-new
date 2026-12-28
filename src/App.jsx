import { Route, Routes } from "react-router-dom";
import "./App.css";
import Home from "./Pages/Home";
import Layout from "./components/Layout";
import PaymentGateway from "./Pages/PaymentGateway";
import OneClick from "./Pages/OneClick";
import About from "./Pages/About";
import Upi from "./Pages/Upi";
import Payout from "./Pages/Payout";
import PaymentLinks from "./Pages/PaymentLinks";
import Soundbox from "./Pages/Soundbox";
import Login from "./Pages/Login";
import PrivacyPolicy from "./Pages/PrivacyPolicy";
import RefundandCancellation from "./Pages/RefundandCancellation";
import TermsAndConditions from "./Pages/TermsAndConditions";
import Integration from "./Pages/Integration";
import ApiReference from "./Pages/ApiReference";
import BulkPayoutPage from "./Pages/ApiDoc/BulkPayout";
import ContactUs from "./Pages/ContactUs";
import AllBlogs from "./Pages/AllBlogs";
import BlogDetails from "./Pages/BlogDetails";
import Career from "./Pages/Career";
import SignUp from "./Pages/SignUp";
import ApplyJob from "./Pages/ApplyJob";

import ScrollTop from "./components/ScrollTop";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

/* ---------- ADMIN ---------- */
import AdminLayout from "./admin/layout/AdminLayout";
import Dashboard from "./admin/pages/Dashboard";
import Users from "./admin/pages/Users";
import Positions from "./admin/pages/Positions";
import Candidates from "./admin/pages/Candidates";
import Blogs from "./admin/pages/Blogs";
import Analytics from "./admin/pages/Analytics";
import AnalyticsRouteTracker from "./components/AnalyticsRouteTracker";
import BehaviourTracker from "./components/BehaviourTracker";
import ReplayRecorder from "./components/ReplayRecorder";
import Visitors from "./admin/pages/Visitors"; // 👈 Import karein
import VitalsTracker from "./components/VitalsTracker";
import EmployeeProfile from "./admin/pages/users/EmployeeProfile";
import PhonePeCheckout from "./Pages/PhonePeCheckout";
import PhonePeCallback from "./Pages/PhonePeCallback";
// --- NEW PROJECT MODULE IMPORTS ---
import ProjectsList from "./admin/pages/projects/ProjectsList";
import CreateProject from "./admin/pages/projects/CreateProject";
import ProjectDetail from "./admin/pages/projects/ProjectDetail";
import MyTasks from "./admin/pages/tasks/MyTasks";
import SubmitDailyReport from "./admin/pages/reports/SubmitDailyReport";
import ReportRecipients from "./admin/pages/reports/ReportRecipients";
import AllDailyReports from "./admin/pages/reports/AllDailyReports";
import DashboardLink from "./Pages/ApiDoc/DashboardLink";
import PayoutDoc from "./Pages/ApiDoc/PayoutDoc";
import PayinDoc from "./Pages/ApiDoc/PayinDoc";
import GatewayDoc from "./Pages/ApiDoc/GatewayDoc";

/* ---------- ROUTE PROTECTION ---------- */
import AdminRoute from "./routes/AdminRoute";

function App() {
  return (
    <>
      <BehaviourTracker /> {/* 👈 Add this line */}
      <AnalyticsRouteTracker /> {/* 👈 Add this line */}
      <ReplayRecorder /> {/* 👈 Mount Replay Recorder */}
      <VitalsTracker /> {/* 👈 Add this */}
      <ScrollTop />
      <ToastContainer position="top-right" autoClose={3000} />
      <Routes>
        <Route path="/phonepe/checkout" element={<PhonePeCheckout />} />
        <Route path="/phonepe/callback" element={<PhonePeCallback />} />
        <Route path="/api-reference" element={<ApiReference />} />
        <Route path="/merchants" element={<DashboardLink />} />
        <Route path="/api/bulk-payout-doc" element={<BulkPayoutPage />} />
        <Route path="/api/payout-doc" element={<PayoutDoc />} />
        <Route path="/api/payin-doc" element={<PayinDoc />} />
        <Route path="/api/gateway-doc" element={<GatewayDoc />} />
       
        {/* ================= MAIN WEBSITE ================= */}
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="payment-gateway" element={<PaymentGateway />} />
          <Route path="one-click-checkout" element={<OneClick />} />
          <Route path="about-us" element={<About />} />
         
          <Route
            path="Refund&Cancellation"
            element={<RefundandCancellation />}
          />
          <Route path="upi-autopay" element={<Upi />} />
          <Route path="payout" element={<Payout />} />
          <Route path="payment-links" element={<PaymentLinks />} />
          <Route path="sound-box" element={<Soundbox />} />
          <Route path="contact-us" element={<ContactUs />} />
          <Route path="blogs" element={<AllBlogs />} />
          <Route path="/blogs/:slug" element={<BlogDetails />} />
          <Route path="integration" element={<Integration />} />
          <Route path="sign-up" element={<SignUp />} />
          <Route path="abc" element={<Login />} />
          <Route path="privacy-policy" element={<PrivacyPolicy />} />
          <Route path="terms-conditions" element={<TermsAndConditions />} />
          <Route path="careers" element={<Career />} />
          <Route path="careers/apply/:id" element={<ApplyJob />} />
        </Route>
    {/* ================= ADMIN PANEL (PROTECTED) ================= */}
        <Route path="/admin/*" element={<AdminRoute><AdminLayout /></AdminRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="users" element={<Users />} />
          <Route path="positions" element={<Positions />} />
          <Route path="candidates" element={<Candidates />} />
          <Route path="blogs" element={<Blogs />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="visitors" element={<Visitors />} />
          
          {/* --- NEW MODULE ROUTES --- */}
          <Route path="projects" element={<ProjectsList />} />
          <Route path="projects/create" element={<CreateProject />} />
          <Route path="projects/:id" element={<ProjectDetail />} />
          <Route path="my-tasks" element={<MyTasks />} />
          <Route path="daily-report" element={<SubmitDailyReport />} />
          <Route path="report-recipients" element={<ReportRecipients />} />
          <Route path="employee-profile/:id" element={<EmployeeProfile />} />
          <Route path="all-reports" element={<AllDailyReports />} />
<Route path="daily-report" element={<SubmitDailyReport />} />


        </Route>
      </Routes>
    </>
  );
}

export default App;