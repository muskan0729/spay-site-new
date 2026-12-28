import React, { useState } from "react";
import SecurePayment from "../../assets/images/secure-payment-header.webp";
import LOGO from "../../assets/images/logo.png";
import toast from "react-hot-toast";
import {
  Grid3X3, Search, Bell, Headset, Settings,
  ArrowUpRight, CheckCircle, CreditCard,
  ShieldCheck, Link, FileText, Wallet,
  Clock, HelpCircle, X, MessageCircle,
  History, Mic, Sparkles, ChevronRight, Network,WalletCards, Layers, SendHorizontal,Download,GlobeLock
} from "lucide-react";

const products = [
  {
    name: "Services",
    description: "Manage your payments with ease, speed, and security. SPAY LIVE provides a simple and convenient dashboard.",
    icon: Layers,
    status: "active",
    link: "https://services.spay.live/"
  },
  {
    name: "Router",
    description: "SPAY LIVE Router is designed to help businesses manage and route payment transactions through multiple payment gateway connections using a unified platform.",
    icon: Network,
    status: "inactive",
    link: ""
  },
  {
    name: "Payment Gateway",
    description: "SPAY LIVE Payment Gateway is a digital payment solution concept designed to help businesses.",
    icon: WalletCards,
    status: "active",
    link: "https://dashboard.spay.live/"
  },
];

const currentYear = new Date().getFullYear();
const otherProducts = [
    {
      name: "Bulk Payout",
      description: "The Spay Bulk Payout API lets merchants upload beneficiary records, initiate multiple bank payouts in a single request and receive an individual result for every payout. directly from their own application.",
      icon: Wallet,
      link: "/api/bulk-payout-doc"
    },
    {
      name: "Payout API",
      description: "The Spay Payout API lets merchants send money to a beneficiary's bank account directly from their own application, follow the progress of each transfer and check the available payout balance.",
      icon: SendHorizontal,
      link:"/api/payout-doc"
    },
    {
      name: "Payin API",
      description: "The Spay Payin API lets merchants create UPI payment requests and collect payments directly from their own application.",
      icon: Download,
      link:"/api/payin-doc"
    },
    {
      name: "SPAY Gateway API",
      description: "The SPAY Gateway API supports hosted checkout, seamless card checkout, and (when enabled for your account) direct server-to-server payments.",
      icon: GlobeLock,
      trial: true,
      link:"/api/gateway-doc"
    },
];

const notifications = [
  {
    title: "8 payment modes enabled",
    description: "Start accepting payments from your customers using 8 new payment modes.",
    date: "03 Dec, 2026 at 01:38 PM",
    action: "Check now"
  },
  {
    title: "56 payment modes enabled",
    description: "Start accepting payments from your customers using 56 new payment modes.",
    date: "01 Dec, 2026 at 01:28 PM",
    action: "Check now"
  },
  {
    title: "Payment Gateway Activated",
    description: "Integrate with Cashfree payment gateway and start collecting payments.",
    date: "01 Dec, 2026 at 01:28 PM",
    action: "Access now"
  }
];

function ProductCard({ product, other = false, onRouterClick }) {
  const Icon = product.icon;
  return (
 <article className="group relative flex h-[270px] w-full flex-col border border-gray-200 bg-white p-5 hover:shadow-xl">
  {/* ICON & PRODUCT NAME */}
  <div className="flex items-center justify-between gap-3">
    <div className="flex shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
      <Icon size={25} strokeWidth={2} />
    </div>
    <h3 className="flex-1 text-left text-[14px] font-bold text-gray-800">
      {product.name}
    </h3>
    {product.trial && (
      <span className="shrink-0 rounded-full bg-orange-50 px-3 py-1 text-[10px] font-semibold text-orange-600">
      </span>
    )}
  </div>
  {/* DESCRIPTION */}
  <p className="mt-2 text-[12px] leading-6 text-gray-500">
    {product.description}
  </p>
  {/* BUTTON STICK TO BOTTOM */}
  <div className="mt-auto">
    <div className="flex items-center gap-3 border-t border-gray-100 pt-3">
      <button
         onClick={() => {
          if (product.name === "Router" && product.status === "inactive") {
            onRouterClick();
           // toast.success("Router service is currently unavailable!");
          } else {
            window.open(product.link, "_blank", "noopener,noreferrer");
          }
        }}
        className={`rounded-md px-5 py-1.5 text-[11px] font-semibold transition ${
          other
            ? "border border-blue-200 bg-white text-blue-700 hover:bg-blue-50"
            : "bg-blue-900 text-white hover:bg-blue-800"
        }`}
      >
        {other ? "◉ Quick Activate" : "Access"}
      </button>
    </div>
  </div>
</article>
  );
}

function LauncherPanel() {
  return (
    <div className="absolute right-4 top-[70px] z-50 grid w-[min(950px,calc(100vw-32px))] grid-cols-1 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl md:grid-cols-[0.8fr_1.5fr_0.9fr]">
      <div className="border-b border-gray-100 p-6 md:border-b-0 md:border-r">
        <h3 className="text-base font-bold text-gray-900">Access</h3>
        <p className="mb-7 mt-1 text-xs text-gray-400">Your active products here.</p>
        <small className="font-bold tracking-wider text-gray-400">COLLECT PAYMENTS</small>
        <div className="mt-4 flex items-center gap-3 rounded-lg p-2 text-sm text-gray-700 hover:bg-blue-50">
          <CreditCard size={20} className="text-blue-600" />
          <b>Payment Gateway</b>
        </div>
        <small className="mt-6 block font-bold tracking-wider text-gray-400">VERIFY IDENTITY</small>
        <div className="mt-4 flex items-center gap-3 rounded-lg p-2 text-sm text-gray-700 hover:bg-blue-50">
          <ShieldCheck size={20} className="text-blue-600" />
          <b>Secure ID</b>
        </div>
      </div>
      <div className="max-h-[440px] overflow-y-auto p-6">
        <h3 className="text-base font-bold text-gray-900">Discover</h3>
        <p className="mb-6 mt-1 text-xs text-gray-400">
          Find more products from Cashfree Payments here.
        </p>
        <small className="font-bold tracking-wider text-gray-400">COLLECT PAYMENTS</small>
        {[
          [ArrowUpRight, "FlowWise", "Route payments to multiple payment gateways."],
          [Clock, "Subscriptions", "Collect recurring payments easily."],
          [CreditCard, "SoftPOS", "Accept payments via QR codes and Tap & Pay."],
          [Wallet, "Easy Split", "Collect, split and settle incoming funds."]
        ].map(([Icon, name, desc]) => (
          <div key={name} className="mt-4 flex gap-3 rounded-xl p-2 transition hover:bg-blue-50">
            <Icon size={21} className="mt-1 shrink-0 text-blue-600" />
            <div>
              <b className="text-sm text-gray-800">{name}</b>
              <p className="mt-1 text-xs leading-5 text-gray-500">{desc}</p>
            </div>
          </div>
        ))}
        <small className="mt-6 block font-bold tracking-wider text-gray-400">MAKE PAYOUTS</small>
        <div className="mt-4 flex gap-3 rounded-xl p-2 hover:bg-blue-50">
          <ArrowUpRight size={21} className="shrink-0 text-violet-600" />
          <div>
            <b className="text-sm text-gray-800">Payouts</b>
            <p className="mt-1 text-xs text-gray-500">Pay vendors, do instant refunds and more.</p>
          </div>
        </div>
      </div>
      <div className="flex flex-col justify-center bg-gradient-to-br from-blue-950 to-indigo-800 p-7 text-white">
        <div className="mb-5 text-5xl">💳</div>
        <h3 className="text-lg font-bold">Start Collecting Payments Now!</h3>
        <p className="mt-3 text-xs leading-6 text-violet-200">
          Pick the best payment solution for your business. Go live with our assisted guide.
        </p>
        <button className="mt-6 rounded-lg bg-white px-4 py-3 bg-blue-900 text-xs font-bold text-blue-800 ">
          Get started now →
        </button>
      </div>
    </div>
  );
}

function NotificationPanel({ onClose }) {
  return (
    <div className="absolute right-4 top-[70px] z-50 w-[min(410px,calc(100vw-32px))] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">
      <div className="flex items-center justify-between border-b border-gray-100 p-5">
        <h3 className="font-bold text-gray-900">Notifications</h3>
        <button onClick={onClose} className="rounded-lg p-2 text-blue-500 hover:bg-blue-100">
          <X size={19} />
        </button>
      </div>

      <div className="max-h-[400px] overflow-y-auto">
        {notifications.map((item) => (
          <div key={item.title} className="flex gap-3 border-b border-gray-100 p-5 hover:bg-gray-50">
            <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-violet-600" />
            <div className="min-w-0">
              <b className="text-sm text-gray-800">{item.title}</b>
              <p className="mt-2 text-xs leading-5 text-gray-500">{item.description}</p>
              <a href="#notifications" className="mt-2 block text-xs font-semibold text-violet-600">
                {item.action}
              </a>
              <small className="mt-2 block text-[10px] text-gray-400">{item.date}</small>
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-col items-center gap-2 p-5 text-center">
        <CheckCircle size={30} className="text-emerald-500" />
        <p className="text-xs text-gray-500">You're up to date on all notifications.</p>
      </div>
    </div>
  );
}

export default function DashboardLink() {

  const [showRouterPopup, setShowRouterPopup] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null);
  const [showSearch, setShowSearch] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState("");

  const toggleMenu = (menu) => {
    setActiveMenu((current) => current === menu ? null : menu);
  };

  return (
    <div className="relative min-h-screen w-full bg-[#f7f8fc] font-sans text-gray-800">
      {/* TOP NAVIGATION */}
        <header className="top-0 z-40 flex h-auto items-center justify-between gap-4 border-b border-gray-200 px-4 py-2 text-white shadow-sm md:px-8">  
                <div className="flex shrink-0 items-center gap-4">
          <div className="flex items-center gap-2 text-xl text-white font-extrabold tracking-tight">
              <img src={LOGO} class="logo-img" width="85"></img>
          </div>
        </div>
<div className="relative hidden max-w-md flex-1 lg:flex">
  <div className="flex w-full items-center max-w-2xl gap-3 rounded-xl bg-white border border-blue-200 bg-blue-50 px-3 py-1">
    <Sparkles size={18} className="text-blue-600" />
        <input
            value={searchKeyword}
            onChange={(e) => {
              setSearchKeyword(e.target.value);
              setShowSearch(true);
            }}
            placeholder="Search API documentation..."
            className="w-full text-xs p-1 outline-none"
        />
        {searchKeyword && (
          <button
            onClick={() => setSearchKeyword("")}
            className="text-gray-400 hover:text-gray-700"
          >
            <X size={16} />
          </button>
        )}
      </div>
    </div>
     </header>
      {showSearch && (
       <>
    <div
      className="fixed inset-0 z-40 bg-black/20"
      onClick={() => setShowSearch(false)}
    />
    <div className="absolute left-1/2 top-[65px] z-50 w-[min(600px,calc(100vw-30px))] -translate-x-1/2 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xl">
      <div className="border-b border-gray-100 px-5 py-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
          Search Documentation
        </p>
      </div>
      <div className="max-h-[350px] overflow-y-auto p-3">
        {otherProducts
          .filter((product) => {
            const keyword = searchKeyword.toLowerCase().trim();
            return (
              product.name.toLowerCase().includes(keyword) ||
              product.description.toLowerCase().includes(keyword)
            );
          })
          .map((product) => {
            const Icon = product.icon;
            return (
              <button
                key={product.name}
                onClick={() => {
                  window.location.href = product.link;
                  setShowSearch(false);
                }}
                className="flex w-full items-center gap-3 rounded-lg p-3 text-left transition hover:bg-blue-50"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                  <Icon size={20} />
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-semibold text-gray-800">
                    {product.name}
                  </h4>
                  <p className="mt-1 text-xs text-gray-500">
                    {product.description}
                  </p>
                </div>
                <ChevronRight size={18} className="text-gray-400" />
              </button>
            );
          })}

        {otherProducts.filter((product) => {
          const keyword = searchKeyword.toLowerCase().trim();

          return (
            product.name.toLowerCase().includes(keyword) ||
            product.description.toLowerCase().includes(keyword)
          );

        }).length === 0 && (
          <div className="py-10 text-center">
            <Search size={30} className="mx-auto text-gray-300" />
            <p className="mt-3 text-sm font-semibold text-gray-700">
              No results found
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Try another API name or keyword.
            </p>
          </div>
        )}
      </div>
      <div className="border-t border-gray-100 bg-gray-50 px-4 py-3">
        <p className="text-[10px] text-gray-400">
          SPAY Developer Documentation · Search by API name or keyword
        </p>
      </div>
    </div>
  </>
)}
      {/* POPUP PANELS */}
      {activeMenu === "launcher" && (
        <LauncherPanel />
      )}
      {activeMenu === "notifications" && (
        <NotificationPanel onClose={() => setActiveMenu(null)} />
      )}
      {/* MAIN CONTENT */}
{/* MAIN CONTENT */}
<main className="mx-auto max-w-[1500px] px-4 py-8 sm:px-6 lg:px-10">
  <section className="mx-auto mb-10 w-full max-w-[1150px]">
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_290px]">
      {/* LEFT SIDE */}
      <div className="min-w-0">
        {/* OUR DASHBOARDS */}
        <div className="mb-5 flex items-center gap-4">
          <h2 className="whitespace-nowrap text-lg font-bold text-gray-900">
            Our Dashboards
          </h2>
          <div className="h-px flex-1 bg-gray-300"></div>
        </div>
        <div className="mb-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {products.map((product) => (
            <div key={product.name} className="flex h-full shadow-lg">
              <ProductCard product={product} onRouterClick={() => setShowRouterPopup(true)}/>
            </div>
          ))}
        </div>
        {/* OTHER AVAILABLE PRODUCTS */}
        <div className="mb-5 flex items-center gap-4">
          <h2 className="whitespace-nowrap text-lg font-bold text-gray-900">
              Other Available Products API
          </h2>
          <div className="h-px flex-1 bg-gray-300"></div>
        </div>
       <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {otherProducts.map((product, index) => (
          <div
            key={`${product.name}-${index}`}
            className="flex h-full"
          >
            <ProductCard product={product} other />
          </div>
        ))}
      </div>
      </div>

      {/* RIGHT SIDE - SECURE PAYMENT BANNER */}
      <aside className="w-full rounded-xl border border-gray-200 bg-white p-5 lg:sticky lg:top-24">
        <div className="flex items-center justify-center pb-4 pt-4">
          <img
            src={SecurePayment}
            alt="Secure Payment"
            width="200"
          />
        </div>
        <h3 className="text-base font-bold text-gray-800">
          Start Collecting Payments Now!
        </h3>

        <p className="mt-4 text-sm leading-6 text-gray-500">
          Pick the best payment solution for your business.
          Go live in less than a day with our assisted guide.
        </p>

      </aside>
    </div>
  </section>
</main>
        {/* FOOTER */}
      <footer className="text-white border-t border-gray-200 px-5 py-5 text-center text-[11px] bg-[radial-gradient(1200px_circle_at_20%_10%,#1e3a8a_0%,transparent_45%),radial-gradient(1000px_circle_at_80%_20%,#0f172a_0%,transparent_55%),linear-gradient(to_bottom,#020617,#00040f)] text-gray-400">
        © {new Date().getFullYear()} SPay Fintech Private Limited. All rights reserved.
      </footer>
        {/* ROUTER UNAVAILABLE POPUP */}
      {showRouterPopup && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/50 px-4">
          <div className="relative w-full max-w-sm rounded-xl bg-white p-7 text-center shadow-2xl">
            <button
              onClick={() => setShowRouterPopup(false)}
              className="absolute right-4 top-4 text-gray-400 hover:text-gray-700"
            >
              <X size={20} />
            </button>
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-orange-50">
              <Clock size={32} className="text-orange-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">
              Router Not Available
            </h2>
            <p className="mt-3 text-sm leading-6 text-gray-500">
              The SPAY LIVE Router is currently unavailable.
              We're working to make this service available soon.
              Please check back later.
            </p>

            <span className="mt-5 inline-block rounded-full bg-orange-50 px-4 py-2 text-xs font-semibold text-orange-600">
              Coming Soon
            </span>

            <button
              onClick={() => setShowRouterPopup(false)}
              className="mt-6 w-full rounded-lg bg-blue-900 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Okay, Got It
            </button>
          </div>
        </div>
      )}
    </div>
  );
}


