"use client";

import Link from "next/link";
import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import {
  Users,
  NotebookTabs,
  IndianRupee,
  CalendarDays,
  Clock3,
  TrendingUp,
} from "lucide-react";

const RANGE_OPTIONS = [
  { key: "today", label: "Today", icon: Clock3 },
  { key: "7d", label: "Last 7 Days", icon: TrendingUp },
  { key: "30d", label: "Last 30 Days", icon: CalendarDays },
  { key: "3m", label: "Last 3 Months", icon: TrendingUp },
  { key: "6m", label: "Last 6 Months", icon: TrendingUp },
  { key: "1y", label: "Last Year", icon: TrendingUp },
  { key: "all", label: "All Time", icon: Clock3 },
];

const getRangeStart = (rangeKey) => {
  const now = new Date();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);

  if (rangeKey === "today") return start;
  if (rangeKey === "7d") return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  if (rangeKey === "30d") return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  if (rangeKey === "3m") return new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
  if (rangeKey === "6m") return new Date(now.getFullYear(), now.getMonth() - 6, now.getDate());
  if (rangeKey === "1y") return new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
  return null;
};

const filterByRange = (list, rangeKey) => {
  if (rangeKey === "all") return list;
  const threshold = getRangeStart(rangeKey);
  if (!threshold) return list;

  return list.filter((item) => {
    const value = item?.createdAt || item?.updatedAt;
    if (!value) return false;
    const date = new Date(value);
    return !Number.isNaN(date.getTime()) && date >= threshold;
  });
};

const STATUS_COLORS = [
  "#3B82F6",
  "#14B8A6",
  "#F59E0B",
  "#8B5CF6",
  "#EF4444",
  "#06B6D4",
  "#F97316",
  "#84CC16",
];

const formatCompactCurrency = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

const makeTrendBuckets = (orders, rangeKey) => {
  const now = new Date();
  let bucketCount = 6;
  let stepDays = 30;
  let labelType = "month";

  if (rangeKey === "today") {
    bucketCount = 6;
    stepDays = 1;
    labelType = "hour";
  } else if (rangeKey === "7d") {
    bucketCount = 7;
    stepDays = 1;
    labelType = "day";
  } else if (rangeKey === "30d") {
    bucketCount = 6;
    stepDays = 5;
    labelType = "day";
  } else if (rangeKey === "3m") {
    bucketCount = 6;
    stepDays = 15;
    labelType = "day";
  }

  const buckets = Array.from({ length: bucketCount }, (_, index) => {
    const end = new Date(now);
    end.setHours(23, 59, 59, 999);
    end.setDate(now.getDate() - stepDays * (bucketCount - 1 - index));

    const start = new Date(end);
    start.setHours(0, 0, 0, 0);
    start.setDate(end.getDate() - stepDays + 1);

    let label = start.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
    if (labelType === "month") {
      label = start.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
    }
    if (labelType === "hour") {
      label = `${String(index * 4).padStart(2, "0")}:00`;
    }

    return { key: index, start, end, label, orders: 0, revenue: 0 };
  });

  orders.forEach((order) => {
    const date = new Date(order?.createdAt);
    if (Number.isNaN(date.getTime())) return;
    const bucket = buckets.find((b) => date >= b.start && date <= b.end);
    if (!bucket) return;
    bucket.orders += 1;
    if (order?.paymentStatus === "Paid") {
      bucket.revenue += Number(order?.amount || 0);
    }
  });

  return buckets;
};

export default function AdminDashboard() {
  const [activeRange, setActiveRange] = useState("30d");
  const [allContacts, setAllContacts] = useState([]);
  const [allSubscribers, setAllSubscribers] = useState([]);
  const [allBlogs, setAllBlogs] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [allSubadmins, setAllSubadmins] = useState([]);
  const [allOrders, setAllOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("adminToken");

      const [
        contactRes,
        subscriberRes,
        blogRes,
        userRes,
        subadminRes,
        orderRes,
      ] = await Promise.all([
        axios
          .get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/contact/get`)
          .catch(() => null),

        axios
          .get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/subscriber/get`)
          .catch(() => null),

        axios
          .get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/blog/list`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          })
          .catch(() => null),

        axios
          .get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/all`)
          .catch(() => null),

        axios
          .get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/subadmin/all`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          })
          .catch(() => null),

        axios
          .get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/order/all`)
          .catch(() => null),
      ]);

      const contactData = contactRes?.data?.contacts || [];
      const subscriberData = subscriberRes?.data?.subscribers || [];
      const blogData = blogRes?.data?.blogs || [];
      const userData = userRes?.data?.users || [];
      const subadminData = subadminRes?.data?.subadmins || [];
      const orderData = orderRes?.data?.orders || [];

      setAllContacts(contactData);
      setAllSubscribers(subscriberData);
      setAllBlogs(blogData);
      setAllUsers(userData);
      setAllSubadmins(subadminData);
      setAllOrders(orderData);
    } catch (error) {
      console.error("Dashboard API Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredContacts = useMemo(
    () => filterByRange(allContacts, activeRange),
    [allContacts, activeRange],
  );
  const filteredSubscribers = useMemo(
    () => filterByRange(allSubscribers, activeRange),
    [allSubscribers, activeRange],
  );
  const filteredBlogs = useMemo(
    () => filterByRange(allBlogs, activeRange),
    [allBlogs, activeRange],
  );
  const filteredUsers = useMemo(
    () => filterByRange(allUsers, activeRange),
    [allUsers, activeRange],
  );
  const filteredSubadmins = useMemo(
    () => filterByRange(allSubadmins, activeRange),
    [allSubadmins, activeRange],
  );
  const filteredOrders = useMemo(
    () => filterByRange(allOrders, activeRange),
    [allOrders, activeRange],
  );

  const revenue = useMemo(() => {
    return filteredOrders.reduce((sum, order) => {
      if (order?.paymentStatus !== "Paid") return sum;
      return sum + Number(order?.amount ?? 0);
    }, 0);
  }, [filteredOrders]);

  const latestContacts = useMemo(() => {
    return [...filteredContacts]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 10);
  }, [filteredContacts]);

  const statusDistribution = useMemo(() => {
    const counts = filteredOrders.reduce((acc, order) => {
      const key = String(order?.status || "Unknown");
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

    const total = filteredOrders.length || 1;
    return Object.entries(counts)
      .map(([status, count], idx) => ({
        status,
        count,
        percent: Math.round((count / total) * 100),
        color: STATUS_COLORS[idx % STATUS_COLORS.length],
      }))
      .sort((a, b) => b.count - a.count);
  }, [filteredOrders]);

  const trendData = useMemo(
    () => makeTrendBuckets(filteredOrders, activeRange),
    [filteredOrders, activeRange],
  );
  const maxTrendRevenue = useMemo(
    () => Math.max(1, ...trendData.map((d) => d.revenue)),
    [trendData],
  );
  const maxTrendOrders = useMemo(
    () => Math.max(1, ...trendData.map((d) => d.orders)),
    [trendData],
  );
  const donutGradient = useMemo(() => {
    if (statusDistribution.length === 0) {
      return "conic-gradient(#CBD5E1 0% 100%)";
    }
    let progress = 0;
    const segments = statusDistribution.map((entry) => {
      const from = progress;
      progress += entry.percent;
      return `${entry.color} ${from}% ${Math.min(progress, 100)}%`;
    });
    if (progress < 100) {
      segments.push(`#E2E8F0 ${progress}% 100%`);
    }
    return `conic-gradient(${segments.join(", ")})`;
  }, [statusDistribution]);

  const menu = [
    {
      name: "Users",
      path: "/admin/users",
      icon: <Users size={22} />,
      count: filteredUsers.length,
      bg: "from-blue-500 to-indigo-500",
      text: "text-blue-100",
      valueText: "text-white",
      iconBg: "bg-white/20",
    },
    {
      name: "SubAdmins",
      path: "/admin/subadmin/list",
      icon: <Users size={22} />,
      count: filteredSubadmins.length,
      bg: "from-emerald-500 to-green-500",
      text: "text-emerald-100",
      valueText: "text-white",
      iconBg: "bg-white/20",
    },
    {
      name: "Orders",
      path: "/admin/orders",
      icon: <NotebookTabs size={22} />,
      count: filteredOrders.length,
      bg: "from-violet-500 to-purple-500",
      text: "text-violet-100",
      valueText: "text-white",
      iconBg: "bg-white/20",
    },
    {
      name: "Revenue",
      path: "/admin/orders",
      icon: <IndianRupee size={22} />,
      count: `₹${revenue.toLocaleString("en-IN")}`,
      bg: "from-amber-500 to-orange-500",
      text: "text-amber-100",
      valueText: "text-white",
      iconBg: "bg-white/20",
    },
  ];

  return (
    <div className="bg-slate-100 min-h-full p-4 md:p-6 rounded-2xl">
      <div className="rounded-3xl border border-slate-200 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-6 md:p-8 shadow-[0_20px_45px_rgba(2,6,23,0.25)]">
        <h2 className="text-2xl md:text-3xl font-semibold text-white mb-1">
          Welcome to Admin Dashboard
        </h2>
        <p className="text-slate-300 mb-6">
          Manage your website with clear analytics and quick actions.
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {RANGE_OPTIONS.map((option) => {
            const Icon = option.icon;
            const active = activeRange === option.key;
            return (
              <button
                key={option.key}
                type="button"
                onClick={() => setActiveRange(option.key)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors ${
                  active
                    ? "bg-blue-600 border-blue-600 text-white"
                    : "bg-white/10 border-white/25 text-slate-200 hover:bg-white/20"
                }`}
              >
                <Icon size={14} />
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {menu.map((item, index) => (
          <Link key={index} href={item.path}>
            <div
              className={`p-5 rounded-2xl border border-transparent shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer bg-gradient-to-r ${item.bg}`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${item.text}`}>Total {item.name}</p>

                  <h3 className={`text-2xl font-bold mt-1 ${item.valueText}`}>
                    {item.count}
                  </h3>
                </div>

                <div
                  className={`p-3 rounded-lg ${item.iconBg} text-white shadow-lg`}
                >
                  {item.icon}
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">Contacts</p>
          <p className="text-2xl font-semibold text-slate-900 mt-1">
            {filteredContacts.length}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">Subscribers</p>
          <p className="text-2xl font-semibold text-slate-900 mt-1">
            {filteredSubscribers.length}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">Blogs</p>
          <p className="text-2xl font-semibold text-slate-900 mt-1">
            {filteredBlogs.length}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 mb-8">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-900">
              Order Status Distribution
            </h3>
            <span className="text-xs text-slate-500">
              {filteredOrders.length} total orders
            </span>
          </div>

          {statusDistribution.length === 0 ? (
            <div className="h-[260px] rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center text-slate-400 text-sm">
              No order data for selected range
            </div>
          ) : (
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="relative w-44 h-44 shrink-0">
                <div
                  className="w-full h-full rounded-full border border-slate-200"
                  style={{ background: donutGradient }}
                />
                <div className="absolute inset-[22%] rounded-full bg-white border border-slate-200 flex flex-col items-center justify-center">
                  <p className="text-xs text-slate-500">Orders</p>
                  <p className="text-lg font-semibold text-slate-900">
                    {filteredOrders.length}
                  </p>
                </div>
              </div>
              <div className="w-full space-y-2">
                {statusDistribution.map((item) => (
                  <div
                    key={item.status}
                    className="flex items-center justify-between text-sm"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-slate-700 truncate">{item.status}</span>
                    </div>
                    <span className="text-slate-500">
                      {item.percent}% ({item.count})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                Revenue & Orders Trend
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {RANGE_OPTIONS.find((o) => o.key === activeRange)?.label || "Range"} -
                updated now
              </p>
            </div>
          </div>

          <div className="h-[260px] flex items-end gap-2">
            {trendData.map((point) => {
              const revenueHeight = Math.max(
                6,
                Math.round((point.revenue / maxTrendRevenue) * 190),
              );
              const orderHeight = Math.max(
                6,
                Math.round((point.orders / maxTrendOrders) * 190),
              );
              return (
                <div key={point.key} className="flex-1 min-w-0">
                  <div className="h-[210px] flex items-end justify-center gap-1">
                    <div className="w-3 rounded-t bg-emerald-400/90" style={{ height: `${orderHeight}px` }} />
                    <div className="w-3 rounded-t bg-violet-500/90" style={{ height: `${revenueHeight}px` }} />
                  </div>
                  <p className="text-[10px] text-center text-slate-500 mt-1 truncate">
                    {point.label}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-3 pt-3 border-t border-slate-200 flex items-center gap-5 text-xs">
            <span className="inline-flex items-center gap-2 text-slate-600">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              Orders (max {maxTrendOrders})
            </span>
            <span className="inline-flex items-center gap-2 text-slate-600">
              <span className="w-2.5 h-2.5 rounded-full bg-violet-500" />
              Revenue (max {formatCompactCurrency(maxTrendRevenue)})
            </span>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900">Latest Contacts</h3>

          <Link
            href="/admin/contacts"
            className="text-sm text-blue-600 hover:underline font-medium"
          >
            View All
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="p-4 text-left">Name</th>
                <th className="p-4 text-left">Email</th>
                <th className="p-4 text-left">Message</th>
                <th className="p-4 text-left">Date</th>
              </tr>
            </thead>

            <tbody>
              {latestContacts.length > 0 ? (
                latestContacts.map((contact, index) => (
                  <tr key={index} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="p-4 font-medium text-slate-700">
                      {contact.name}
                    </td>

                    <td className="p-4 text-slate-600">{contact.email}</td>

                    <td className="p-4 text-slate-500 max-w-xs truncate">
                      {contact.message}
                    </td>

                    <td className="p-4 text-slate-400">
                      {new Date(contact.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="p-6 text-center text-slate-400">
                    {loading ? "Loading..." : "No contacts found for this date range"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
