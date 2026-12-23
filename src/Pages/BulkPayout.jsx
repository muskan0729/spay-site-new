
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
    method: "GET",
    path: "/payoutnew",
    title: "List Beneficiaries",
    description: "Fetch uploaded beneficiary records.",
    request: `GET /payoutnew

Headers:
Authorization: YOUR_GIVEN_TOKEN
Content-Type: application/json`,
    response: `{
  "message": "Beneficiaries fetched successfully",
  "data": [
    {
      "id": 101,
      "beneficiary_name": "John Doe",
      "account_number": "XXXXXXXX1234",
      "ifsc_code": "HDFC0001234",
      "bank_name": "HDFC Bank",
      "amount": 5000,
      "status": "pending"
    },
    {
      "id": 102,
      "beneficiary_name": "Jane Smith",
      "account_number": "XXXXXXXX5678",
      "ifsc_code": "ICIC0001234",
      "bank_name": "ICICI Bank",
      "amount": 2500,
      "status": "pending"
    }
  ]
}`
  },
  {
    method: "GET",
    path: "/payoutnew/upload",
    title: "Upload Beneficiaries",
    description: "Upload CSV, XLS or XLSX beneficiary files. Maximum size 2 MB.",
    request: `POST /payoutnew/upload

Headers:
Authorization: YOUR_GIVEN_TOKEN
Content-Type: multipart/form-data

Form Data:
file: beneficiaries.xlsx`,
    response: `{
  "message": "Beneficiary file uploaded successfully",
  "data": [
    {
      "id": 101,
      "beneficiary_name": "John Doe",
      "amount": 5000,
      "status": "pending"
    },
    {
      "id": 102,
      "beneficiary_name": "Jane Smith",
      "amount": 2500,
      "status": "pending"
    }
  ]
}`
  },
  {
    method: "POST",
    path: "/payoutnew/process",
    title: "Process Bulk Payout",
    description: "Initiate payouts for selected beneficiary IDs.",
    request: `POST /payoutnew/process

Headers:
Authorization: YOUR_GIVEN_TOKEN
Content-Type: application/json

{
  "token": "YOUR_SPAY_MERCHANT_TOKEN",
  "mode": "IMPS",
  "payout_ids": [101, 102],
  "latitude": "19.0760",
  "longitude": "72.8777"
}`,
    response: `{
  "message": "Bulk payout submission completed",
  "results": [
    {
      "payout_id": 101,
      "transaction_id": "BULKXXXXXXXXXXXXXX",
      "provider_reference_id": "123456789012",
      "status": "processed",
      "message": "Transfer Successful"
    },
    {
      "payout_id": 102,
      "transaction_id": "BULKYYYYYYYYYYYYYY",
      "provider_reference_id": null,
      "status": "pending",
      "message": "Transfer Initiated"
    }
  ],
  "data": [
    {
      "id": 101,
      "status": "processed",
      "reference_id": "BULKXXXXXXXXXXXXXX"
    }
  ]
}`
  },
  {
    method: "GET",
    path: "/payoutnew/download-template",
    title: "Download Template",
    description: "Download the official bulk payout Excel template.",
    request: `GET /payoutnew/download-template

Headers:
Authorization: YOUR_GIVEN_TOKEN`,
    response: `HTTP/1.1 200 OK
Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
Content-Disposition: attachment; filename="bulk_payout_template.xlsx"

Response Body:
Excel workbook binary file (bulk_payout_template.xlsx)`
  },
  {
    method: "DELETE",
    path: "/payoutnew/clear",
    title: "Clear Pending Records",
    description: "Delete all pending, unsubmitted beneficiary records.",
    request: `DELETE /payoutnew/clear

Headers:
Authorization: YOUR_GIVEN_TOKEN
Content-Type: application/json`,
    response: `{
  "message": "Pending beneficiary records cleared successfully",
  "data": {
    "deleted_count": 2
  }
}`
  },
  {
    method: "DELETE",
    path: "/payoutnew/{id}",
    title: "Delete Beneficiary",
    description: "Delete one pending, unsubmitted beneficiary.",
    request: `DELETE /payoutnew/101

Headers:
Authorization: YOUR_GIVEN_TOKEN
Content-Type: application/json`,
    response: `{
  "message": "Beneficiary deleted successfully",
  "data": {
    "id": 101,
    "status": "deleted"
  }
}`
  }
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

          <h1 className="text-3xl font-bold">Bulk Payout API</h1>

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
              <h2 className="text-xl font-bold">Bulk Payout Overview</h2>
              <p className="mt-3 text-sm leading-7 text-gray-600">
               The Spay Bulk Payout API lets merchants upload beneficiary records, initiate multiple bank payouts in a single request and receive an individual result for every payout, directly from their own application. It is designed for payroll, vendor settlements, refunds and any other high-volume disbursement.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                  ["5", "Integration Stages"],
                  ["4", "Transfer Modes"],
                  ["6", "REST Endpoints"]
                ].map(([number, label]) => (
                  <div key={label} className="rounded-xl bg-blue-50 p-5">
                    <h3 className="text-2xl font-bold text-blue-900">{number}</h3>
                    <p className="mt-1 text-xs text-gray-500">{label}</p>
                  </div>
                ))}
              </div>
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
                  ["Bulk beneficiary upload", "Import hundreds of beneficiaries from CSV, XLS or XLSX using the official template."],
                  ["Four transfer modes", "Choose NEFT, IMPS, UPI or RTGS for every payout request."],
                  ["Per-payout results", "Each payout returns its own transaction ID, status and message."],
                  ["Wallet safety", "Balance is checked before submission and definitive failures are refunded automatically."]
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
                All Bulk Payout endpoints are protected by token authentication.
                Send the token issued by Spay in the Authorization header.
                Merchant-specific endpoints also require your SPay merchant API token.
              </p>
              <div className="mt-5 rounded-xl bg-gray-950 p-5 text-sm text-green-300">
                <pre className="overflow-x-auto whitespace-pre-wrap">
{`Authorization: <YOUR_GIVEN_TOKEN>
Content-Type: application/json`}
                </pre>
              </div>

              <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                <strong>Security Warning</strong>
                <p className="mt-2">
                  Keep tokens private. Always call APIs over HTTPS from
                  your backend. Never embed tokens in mobile apps or browser code.
                </p>
              </div>
            </section>

            {/* INTEGRATION FLOW */}
            <section id="integration" className="scroll-mt-28 rounded-xl border bg-white p-6">
              <h2 className="text-xl font-bold">Integration Flow</h2>

              <div className="mt-6 space-y-4">
                {[
                  ["01", "Authenticate", "Store both tokens securely on your backend."],
                  ["02", "Upload", "POST /payoutnew/upload"],
                  ["03", "Review", "GET /payoutnew"],
                  ["04", "Process", "POST /payoutnew/process"],
                  ["05", "Reconcile", "Verify pending outcomes before retrying."]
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
                Available Bulk Payout REST endpoints.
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

              <div className="mt-6 rounded-xl bg-gray-950 p-5 text-sm text-green-300">
                <p className="mb-3 text-xs text-gray-400">PROCESS BULK PAYOUT REQUEST</p>
                <pre className="overflow-x-auto whitespace-pre-wrap">
{`POST /payoutnew/process

{
  "token": "YOUR_SPAY_MERCHANT_TOKEN",
  "mode": "IMPS",
  "payout_ids": [101, 102, 103],
  "latitude": "19.0760",
  "longitude": "72.8777"
}`}
                </pre>
              </div>
    <div className="mt-6 rounded-xl bg-gray-950 p-5 text-sm text-green-300">
                <p className="mb-3 text-xs text-gray-400">PROCESS BULK PAYOUT RESPONSE</p>
                <pre className="overflow-x-auto whitespace-pre-wrap">
{`POST /payoutnew/process

{
  "message": "Bulk payout submission completed",
  "results": [
    {
      "payout_id": 101,
      "transaction_id": "BULKXXXXXXXXXXXXXX",
      "provider_reference_id": "123456789012",
      "status": "processed",
      "message": "Transfer Successful"
    },
    {
      "payout_id": 102,
      "transaction_id": "BULKYYYYYYYYYYYYYY",
      "provider_reference_id": null,
      "status": "pending",
      "message": "Transfer Initiated"
    }
  ],
  "data": [
    { "id": 101, "status": "processed", "reference_id": "BULKXXXXXXXXXXXXXX" }
  ]
}`}
                </pre>
              </div>

            </section>

            {/* STATUSES */}
            <section id="statuses" className="scroll-mt-28 rounded-xl border bg-white p-6">
              <h2 className="text-xl font-bold">Transaction Statuses</h2>

              <div className="mt-5 space-y-3">
                {[
                  ["PROCESSED", "Provider returned a successful status.", "text-green-700 bg-green-50"],
                  ["PENDING", "Payout is pending or its provider outcome is unknown.", "text-amber-700 bg-amber-50"],
                  ["FAILED", "Provider returned a definitive failure. The amount is refunded.", "text-red-700 bg-red-50"]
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
                      ["401", "Invalid token", "IP or token mismatch"],
                      ["403", "Account deactivated", "Contact admin"],
                      ["404", "Merchant not found", "User not found"],
                      ["422", "Validation failed", "Invalid request data"],
                      ["402", "Insufficient balance", "Wallet balance is insufficient"],
                      ["400", "Invalid payout", "Invalid provider or amount"],
                      ["500", "Server error", "Error processing payouts"]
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

              <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                <strong>Important:</strong>
                <p className="mt-2">
                  There is currently no dedicated payout-status endpoint
                  and no merchant callback or webhook.
                </p>
              </div>
              <ul className="mt-5 list-disc space-y-3 pl-5 text-sm leading-6 text-gray-600">
                <li>Use the results array and stored status in GET /payoutnew.</li>
                <li>Verify pending or unknown outcomes through provider reconciliation before retrying.</li>
                <li>Store transaction_id and provider_reference_id for every payout.</li>
                <li>Contact your Spay account manager or support team if assistance is required.</li>
              </ul>
            </section>
          </main>
        </div>
      </div>
    </div>
  );
}
