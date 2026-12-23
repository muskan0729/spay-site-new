
import React, { useState } from "react";
import {
  ArrowLeft, FileSpreadsheet, ShieldCheck,
  Upload, List, Send, RefreshCw,
  ChevronRight, Copy, CheckCircle,
  Clock, AlertCircle, Code, BookOpen
} from "lucide-react";
import { useNavigate } from "react-router-dom";
const sections = [
  { id: "overview", title: "Overview", icon: BookOpen },
  { id: "authentication", title: "Authentication", icon: ShieldCheck },
  { id: "integration", title: "Integration Flow", icon: RefreshCw },
  { id: "endpoints", title: "API Endpoints", icon: Code },
  { id: "statuses", title: "Transaction Statuses", icon: CheckCircle },
  { id: "errors", title: "Error Handling", icon: AlertCircle },
  { id: "reconciliation", title: "Reconciliation", icon: Clock }
];

const endpoints = [
  {
    method: "POST",
    path: "/payout/request",
    title: "Create a payout request to a beneficiary bank account",
    description: "Initiates a payout to the beneficiary's bank account. Content type: application/json.",
    request: `POST /payout/request
Headers:
Authorization: YOUR_GIVEN_TOKEN
Content-Type: application/json

{
  "token": "YOUR_SPAY_MERCHANT_TOKEN",
  "orderid": "AKXXXXX",
  "beneficiary_name": "BENEFICIARY NAME",
  "beneficiary_email": "beneficiary@example.com",
  "beneficiary_phone": "98XXXXXXXX",
  "amount": "10XX.00",
  "beneficiary_account_number": "17459XXXXX",
  "beneficiary_ifsc": "KKBK00XXXXX",
  "bankName": "BANK NAME"
}
`,
    response: `{
  "status": "pending",
  "statuscode": 200,
  "message": "\u2705 Payout status: Pending",
  "data": {
    "message": "Transfer Initiated",
    "bene_name": "name",
    "customer_account": "xxxxxxx7325",
    "amount": "1.00",
    "client_ref_no": "AK00XXXXX1",
    "txn_date": "2025-XX-1X 16:XX:49",
    "rrn": "null"
  }
}`
  },
  {
    method: "GET",
    path: "/payout/status",
    title: "Latest state of a payout",
    description: "Returns the latest state of a payout, identified by your order ID.",
    request: `GET /payout/status
        Headers:
        Authorization: YOUR_GIVEN_TOKEN
        https://uatfintech.spay.live/api/payout/status?token=YOUR_TOKEN&orderid=AKXXXXX`,
    response: `{
  "status": "success",
  "statuscode": 200,
  "data": {
    "status": "SUCCESS",
    "message": "Transaction Status Fetched",
    "amount": "1XX.00",
    "rrn": "522XXXX286",
    "account_number": "xxxxxxx7325",
    "ifsc_code": "KKBK0XXXX"
  }
}`
  },
  {
    method: "POST",
    path: "/payout/balance",
    title: "Available payout balance",
    description: "Returns the merchant's available payout balance. Content type: application/json.",
    request: `POST /payout/balance
Headers:
Authorization: YOUR_GIVEN_TOKEN
Content-Type: application/json
{
  "token": "YOUR_SPAY_MERCHANT_TOKEN",
 }`,
    response: `{
  "status": "success",
  "statuscode": 200,
  "message": "Payout balance fetched",
  "data": {
    "payout_balance": "12500.50",
    "currency": "INR",
    "as_on": "2026-11-27 14:30:00"
  }
}`
  },
  {
    method: "Responses",
    path: "/payout/callback",
    title: "Callback Response",
    description: "Spay sends the payout result, success or failure, to your webhook / callback endpoint.",
    request: `Success Response

{
  "status": "success",
  "txnid": "SPAYXXX0004",
  "clienttxnid": "AKXXXXX",
  "amount": "1.00",
  "UTR": "6408204XXX",
  "timestamp": "2025-XX-XX 15:27:47"
}`
,
    response: `{
  "status": "failed",
  "txnid": "SPAY2025XXXX",
  "clienttxnid": "TXN0XXX59",
  "amount": 1.00,
  "UTR": "null",
  "timestamp": "2025-XX-XX 15:27:47"
}`
  },
 
];

export default function BulkPayoutPage({ onBack }) {
  const [activeSection, setActiveSection] = useState("overview");
  const navigate = useNavigate();
  const scrollToSection = (id) => {
    setActiveSection(id);
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  };
  const methodColor = {
    GET: "bg-blue-50 text-blue-700",
    POST: "bg-green-50 text-green-700",
    DELETE: "bg-red-50 text-red-700"
  };

  return (
    <div className="min-h-screen bg-[#f7f8fc]">

      {/* HEADER */}
      <header className="sticky top-0 z-40 flex items-center justify-between bg-[#020617] px-6 py-4 text-white">
        <div className="flex items-center gap-3">
         <button onClick={() => navigate("/merchants")}>
            <ArrowLeft size={20}/>
          </button>
          <FileSpreadsheet size={24} className="text-blue-400"/>
          <span className="font-bold">SPAY Developer Documentation</span>
        </div>
        <span className="rounded-full bg-blue-900 px-3 py-1 text-xs">
          UAT / Testing
        </span>
      </header>

      <div className="mx-auto max-w-[1450px] px-5 py-8">

        {/* TITLE */}
        <div className="mb-8 rounded-2xl bg-gradient-to-r from-blue-950 to-indigo-800 p-8 text-white">
          <div className="mb-4 flex items-center gap-3">
            <FileSpreadsheet size={32}/>
            <span className="text-sm text-blue-200">API Documentation / Payouts</span>
          </div>

          <h1 className="text-3xl font-bold">Payout API</h1>

          <p className="mt-3 max-w-3xl text-sm leading-7 text-blue-100">
           Send bank payouts, track every transaction and check your balance, all from your own application.
          </p>

          <div className="mt-6 flex flex-wrap gap-3 text-xs">
            <span className="rounded-lg bg-white/10 px-3 py-2">Version 1.0</span>
            <span className="rounded-lg bg-white/10 px-3 py-2">UAT / Testing</span>
            <span className="rounded-lg bg-white/10 px-3 py-2">Updated: 11 Nov 2026</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-7 lg:grid-cols-[250px_1fr]">

          {/* SIDEBAR */}
          <aside className="h-fit rounded-xl border border-gray-200 bg-white p-4 lg:sticky lg:top-24">
            <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-gray-400">
              Documentation
            </h3>

            {sections.map((section) => {
              const Icon = section.icon;
              return (
                <button
                  key={section.id}
                  onClick={() => scrollToSection(section.id)}
                  className={`mb-1 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm ${
                    activeSection === section.id
                      ? "bg-blue-50 font-semibold text-blue-700"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <Icon size={17}/>
                  {section.title}
                  <ChevronRight size={15} className="ml-auto"/>
                </button>
              );
            })}
          </aside>

          {/* DOCUMENTATION CONTENT */}
          <main className="min-w-0 space-y-7">

            {/* OVERVIEW */}
            <section id="overview" className="scroll-mt-28 rounded-xl border bg-white p-6">
              <h2 className="text-xl font-bold">Payout Overview</h2>
              <p className="mt-3 text-sm leading-7 text-gray-600">
The Spay Payout API lets merchants send money to a beneficiary's bank account directly from their own application, follow the progress of each transfer and check the available payout balance.              </p>
            
               <div className="mt-6 grid grid-cols-3 gap-4 sm:grid-cols-3 rounded-xl bg-blue-50 p-5">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-blue-600">
                        Base URL
                    </p>
                    <p className="mt-2 break-all font-mono text-sm font-semibold text-gray-800 sm:text-base">
                        https://uatfintech.spay.live/api
                    </p>
                    </div>

               </div>

              <h3 className="mt-7 font-bold">Key Features</h3>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {[
                  ["Bank account payouts", "Pay a beneficiary using their account number, IFSC code and bank name."],
                  ["Your own order IDs", "Tag each payout with a unique orderid of up to 20 characters."],
                  ["Status and callbacks", "Query any payout, and receive results on your callback endpoint."],
                  ["Balance check", "Read your payout balance in INR at any time."]
                ].map(([title, description]) => (
                  <div key={title} className="rounded-lg border p-4">
                    <CheckCircle size={19} className="text-green-600"/>
                    <h4 className="mt-2 text-sm font-bold">{title}</h4>
                    <p className="mt-2 text-xs leading-5 text-gray-500">{description}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* AUTHENTICATION */}
            <section id="authentication" className="scroll-mt-28 rounded-xl border bg-white p-6">
              <h2 className="text-xl font-bold">Authentication</h2>
              <p className="mt-3 text-sm leading-7 text-gray-600">
              Requests are authenticated with the API token provided by Spay, sent as the token parameter: in the request body for POST requests and with the request parameters for the GET status check.
              </p>
              <div className="mt-5 rounded-xl bg-gray-950 p-5 text-sm text-green-300">
                <pre className="overflow-x-auto whitespace-pre-wrap">
{
`Content-Type: application/json`}
                </pre>
              </div>
              <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                <strong>Security Warning</strong>
                <p className="mt-2">
                  Keep your token private. Call the API over HTTPS from your backend only. Never embed the token in mobile apps or browser code. An invalid or expired token is rejected with 401.
                </p>
              </div>
            </section>
            {/* INTEGRATION FLOW */}
            <section id="integration" className="scroll-mt-28 rounded-xl border bg-white p-6">
              <h2 className="text-xl font-bold">Integration Flow</h2>

              <div className="mt-6 space-y-4">
                {[
                  ["01", "Balance", "POST /payout/balance"],
                  ["02", "Create", "POST /payout/request"],
                  ["03", "Receive", "Get the result on your callback URL"],
                  ["04", "Verify", "GET /payout/status"]
                ].map(([number, title, description]) => (
                  <div key={number} className="flex gap-4 rounded-lg border p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-sm font-bold text-blue-700">
                      {number}
                    </span>
                    <div>
                      <h3 className="font-bold">{title}</h3>
                      <p className="mt-1 text-sm text-gray-500">{description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* ENDPOINTS */}
            <section id="endpoints" className="scroll-mt-28 rounded-xl border bg-white p-6">
              <h2 className="text-xl font-bold">API Endpoints</h2>

              <p className="mt-2 text-sm text-gray-500">
                Three REST endpoints for creating, checking and funding payouts
              </p>

              <div className="mt-5 space-y-3">
                {endpoints.map((endpoint) => (
                  <div key={endpoint.path} className="rounded-xl border p-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className={`rounded-md px-3 py-1 text-xs font-bold ${methodColor[endpoint.method]}`}>
                        {endpoint.method}
                      </span>
                      <code className="break-all text-sm font-semibold text-gray-800">
                        {endpoint.path}
                      </code>
                    </div>
                    <h3 className="mt-3 text-sm font-bold">{endpoint.title}</h3>
                    <p className="mt-1 text-xs leading-5 text-gray-500">
                      {endpoint.description}
                    </p>
                   <div className="mt-6 rounded-xl bg-gray-950 p-5 text-sm text-green-300">
                     <p className="mb-3 text-xs text-gray-400">PROCESS PAYOUT REQUEST</p>
                     <pre className="overflow-x-auto whitespace-pre-wrap">
                      {endpoint.request}</pre>
                    </div>
                    <div className="mt-6 rounded-xl bg-gray-950 p-5 text-sm text-green-300">
                   <p className="mb-3 text-xs text-gray-400">PROCESS PAYOUT RESPONSE</p>
                       <pre className="overflow-x-auto whitespace-pre-wrap">{endpoint.response}</pre>
                    </div>
                  </div>
                ))}
              </div>
           
            </section>

            {/* STATUSES */}
            <section id="statuses" className="scroll-mt-28 rounded-xl border bg-white p-6">
              <h2 className="text-xl font-bold">Transaction Statuses</h2>

              <div className="mt-5 space-y-3">
                {[
                  ["INITIATED", "Payment has been initiated but not completed."],
                  ["SUCCESS", "Payment was completed successfully.","text-green-700 bg-green-50"],
                  ["PENDING", "Payment is in process and pending confirmation.", "text-yellow-700 bg-yellow-50"],
                  ["FAILED", "Payment failed.", "text-red-700 bg-red-50"]
                ].map(([status, description, color]) => (
                  <div key={status} className="flex flex-wrap items-center gap-4 rounded-lg border p-4">
                    <span className={`rounded-md px-3 py-1 text-xs font-bold ${color}`}>
                      {status}
                    </span>
                    <p className="flex-1 text-sm text-gray-600">{description}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* ERRORS */}
            <section id="errors" className="scroll-mt-28 rounded-xl border bg-white p-6">
              <h2 className="text-xl font-bold">Error Handling</h2>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[550px] text-left text-sm">
                  <thead className="bg-gray-50 text-xs text-gray-500">
                    <tr>
                      <th className="p-3">Code</th>
                      <th className="p-3">Error</th>
                      <th className="p-3">Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ["401", "Unauthorized.", "Invalid or expired token or Authorization header."],
                      ["403", "Your Payout account is deactivated. Please contact the administrator.", "Payout deactivated by Spay."],
                      ["422", "Validator Error", "Required fields (orderid, amount, beneficiary_name, beneficiary_phone, beneficiary_email) are missing or invalid."],
                      ["500", "Internal Server Error", "Unexpected server-side error."],
                      ["400", "Missing required fields: MID", "Required query parameter not provided."],
                      ["404", "payout method not found", "Incorrect or non-existent orderid."],
                      ["422", "Validation failed", "orderid format is invalid."],
                      ["401", "Invalid token", "Invalid merchant authentication token."],
                      ["404", "User not found", "Merchant associated with the token was not found."],
                      ["422", "The token field is required", "Token is missing from the request body."],
                      ["500", "Internal Server Error", "Unexpected server-side error."],
                      
                    ].map(([code, title, description], i) => (
                      <tr key={i} className="border-t">
                        <td className="p-3 font-bold">{code}</td>
                        <td className="p-3">{title}</td>
                        <td className="p-3 text-gray-500">{description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* RECONCILIATION */}
            <section id="reconciliation" className="scroll-mt-28 rounded-xl border bg-white p-6">
              <h2 className="text-xl font-bold">Reconciliation</h2>

              <div className="mt-4 rounded-lg ">
               <p className="text-xs text-gray-500 leading-relaxed"> Compare status values case-insensitively: samples use both success and SUCCESS.
In the status response, read the payout outcome from data.status.
Match each callback to your records using clienttxnid, and process each result only once.
Never blindly retry a payout that is initiated, pending or timed out. Check its status with the same orderid first, because the request may already have been received.
Need help? Contact your Spay account manager or the Spay support team and quote the txnid and orderid of the payout in question.</p>
              </div>
              
            </section>
          </main>
        </div>
      </div>
    </div>
  );
}
