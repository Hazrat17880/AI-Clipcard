
"use client";

import { useState } from "react";
import {
  CreditCard,
  Download,
  Check,
  Zap,
  Crown,
  Receipt,
  Sparkles,
} from "lucide-react";

const transactions = [
  {
    id: "INV-2026-001",
    date: "Dec 10, 2026",
    description: "Pro Plan Subscription",
    amount: "$19.00",
    status: "Paid",
  },
  {
    id: "INV-2026-002",
    date: "Nov 10, 2026",
    description: "Pro Plan Subscription",
    amount: "$19.00",
    status: "Paid",
  },
  {
    id: "INV-2026-003",
    date: "Oct 10, 2026",
    description: "Pro Plan Subscription",
    amount: "$19.00",
    status: "Paid",
  },
];

export default function BillingPage() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">(
    "monthly"
  );

  const plans = [
    {
      name: "Starter",
      price: billingCycle === "monthly" ? "$0" : "$0",
      credits: "30 credits",
      features: ["Basic video processing", "720p exports", "Basic AI suggestions"],
      current: false,
    },
    {
      name: "Pro",
      price: billingCycle === "monthly" ? "$19" : "$190",
      credits: "500 credits",
      features: [
        "Advanced AI suggestions",
        "1080p exports",
        "Unlimited projects",
        "Priority processing",
      ],
      current: true,
    },
    {
      name: "Business",
      price: billingCycle === "monthly" ? "$49" : "$490",
      credits: "2,000 credits",
      features: [
        "Everything in Pro",
        "Priority support",
        "Team collaboration",
        "Advanced exports",
      ],
      current: false,
    },
  ];

  return (
    <div className="min-h-screen space-y-8 p-4 text-white md:p-8">
      {/* Header */}
      <div>
        <p className="mb-2 text-sm text-gray-400">
          Workspace / Billing
        </p>
        <h1 className="text-3xl font-bold">Billing & Plans</h1>
        <p className="mt-2 text-sm text-gray-400">
          Manage your subscription, credits and payment history.
        </p>
      </div>

      {/* Current Plan */}
      <div className="relative overflow-hidden rounded-2xl border border-purple-500/30 bg-gradient-to-br from-purple-900/30 to-[#111827] p-6">
        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2 text-purple-300">
              <Crown size={20} />
              <span className="text-sm font-medium">CURRENT PLAN</span>
            </div>

            <h2 className="text-3xl font-bold">Pro Plan</h2>
            <p className="mt-2 text-sm text-gray-400">
              Your subscription renews on January 10, 2027.
            </p>
          </div>

          <div className="md:text-right">
            <h3 className="text-3xl font-bold">
              $19<span className="text-sm font-normal text-gray-400">/month</span>
            </h3>
            <button className="mt-4 rounded-lg border border-white/20 px-5 py-2.5 text-sm transition hover:bg-white/10">
              Manage Subscription
            </button>
          </div>
        </div>

        <Sparkles
          size={120}
          className="absolute -right-5 -top-5 text-purple-500/10"
        />
      </div>

      {/* Credits */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Available Credits</p>
              <h2 className="mt-2 text-3xl font-bold">320</h2>
              <p className="mt-1 text-xs text-gray-500">Out of 500 monthly credits</p>
            </div>
            <div className="rounded-xl bg-purple-500/10 p-3 text-purple-400">
              <Zap size={25} />
            </div>
          </div>

          <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-[64%] rounded-full bg-purple-500" />
          </div>
          <p className="mt-2 text-xs text-gray-500">64% remaining</p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Video Processing</p>
              <h2 className="mt-2 text-3xl font-bold">12</h2>
              <p className="mt-1 text-xs text-gray-500">Videos processed this month</p>
            </div>
            <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
              <CreditCard size={25} />
            </div>
          </div>
          <p className="mt-5 text-sm text-gray-400">
            Usage resets on January 10, 2027.
          </p>
        </div>
      </div>

      {/* Plans */}
      <section>
        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-semibold">Choose Your Plan</h2>
            <p className="mt-1 text-sm text-gray-400">
              Upgrade your plan as your content grows.
            </p>
          </div>

          <div className="flex rounded-lg border border-white/10 bg-[#111827] p-1">
            <button
              onClick={() => setBillingCycle("monthly")}
              className={`rounded-md px-4 py-2 text-sm ${
                billingCycle === "monthly"
                  ? "bg-purple-600 text-white"
                  : "text-gray-400"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingCycle("yearly")}
              className={`rounded-md px-4 py-2 text-sm ${
                billingCycle === "yearly"
                  ? "bg-purple-600 text-white"
                  : "text-gray-400"
              }`}
            >
              Yearly
            </button>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-xl border bg-[#111827] p-6 ${
                plan.current
                  ? "border-purple-500"
                  : "border-white/10"
              }`}
            >
              {plan.current && (
                <span className="mb-4 inline-block rounded-full bg-purple-500/10 px-3 py-1 text-xs text-purple-300">
                  Current Plan
                </span>
              )}

              <h3 className="text-xl font-bold">{plan.name}</h3>
              <div className="mt-4 flex items-end gap-1">
                <span className="text-3xl font-bold">{plan.price}</span>
                <span className="pb-1 text-sm text-gray-400">
                  /{billingCycle === "monthly" ? "month" : "year"}
                </span>
              </div>

              <p className="mt-2 text-sm text-purple-300">{plan.credits}</p>

              <div className="my-6 space-y-3">
                {plan.features.map((feature) => (
                  <div key={feature} className="flex gap-2 text-sm text-gray-300">
                    <Check size={17} className="shrink-0 text-emerald-400" />
                    {feature}
                  </div>
                ))}
              </div>

              <button
                disabled={plan.current}
                className={`w-full rounded-lg py-3 text-sm font-medium transition ${
                  plan.current
                    ? "cursor-not-allowed bg-white/5 text-gray-500"
                    : "bg-purple-600 hover:bg-purple-700"
                }`}
              >
                {plan.current ? "Current Plan" : "Upgrade Plan"}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Payment Method */}
      <section className="rounded-xl border border-white/10 bg-[#111827] p-5">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Payment Method</h2>
            <p className="mt-1 text-sm text-gray-400">
              Manage your saved payment method.
            </p>
          </div>
          <CreditCard className="text-purple-400" />
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-lg border border-white/10 bg-[#0B1120] p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-white/10 p-3">
              <CreditCard size={22} />
            </div>
            <div>
              <p className="font-medium">Visa ending in 4242</p>
              <p className="text-xs text-gray-500">Expires 12/2028</p>
            </div>
          </div>

          <button className="text-sm text-purple-400 hover:text-purple-300">
            Update Payment Method
          </button>
        </div>
      </section>

      {/* Transactions */}
      <section className="overflow-hidden rounded-xl border border-white/10 bg-[#111827]">
        <div className="border-b border-white/10 p-5">
          <div className="flex items-center gap-2">
            <Receipt size={19} className="text-purple-400" />
            <h2 className="text-lg font-semibold">Payment History</h2>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase text-gray-500">
                <th className="px-5 py-4">Invoice</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Description</th>
                <th className="px-5 py-4">Amount</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Receipt</th>
              </tr>
            </thead>

            <tbody>
              {transactions.map((transaction) => (
                <tr key={transaction.id} className="border-b border-white/5 text-sm">
                  <td className="px-5 py-4 text-gray-300">{transaction.id}</td>
                  <td className="px-5 py-4 text-gray-400">{transaction.date}</td>
                  <td className="px-5 py-4">{transaction.description}</td>
                  <td className="px-5 py-4">{transaction.amount}</td>
                  <td className="px-5 py-4">
                    <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400">
                      {transaction.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <button
                      title="Download receipt"
                      className="text-gray-400 hover:text-white"
                    >
                      <Download size={17} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
