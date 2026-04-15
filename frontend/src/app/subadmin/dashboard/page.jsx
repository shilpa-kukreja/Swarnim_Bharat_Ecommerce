"use client";

import Link from "next/link";
import axios from "axios";
import { useEffect, useState } from "react";
import { Users, NotebookTabs, IndianRupee } from "lucide-react";

export default function AdminDashboard() {
  const [contacts, setContacts] = useState([]);
  const [contactCount, setContactCount] = useState(0);
  const [subscriberCount, setSubscriberCount] = useState(0);
  const [blogCount, setBlogCount] = useState(0);

  const [userCount, setUserCount] = useState(0);
  const [subadminCount, setSubadminCount] = useState(0);
  const [orderCount, setOrderCount] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem("subadminToken");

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

      // ✅ FIXED REVENUE (same as orders page)
      const revenue = orderData.reduce((sum, order) => {
        if (order?.paymentStatus !== "Paid") return sum;
        return sum + Number(order?.amount ?? 0);
      }, 0);

      setOrderCount(orderData.length);
      setTotalRevenue(revenue);
      setContacts(contactData.slice(0, 10));
      setContactCount(contactData.length);
      setSubscriberCount(subscriberData.length);
      setBlogCount(blogData.length);

      setUserCount(userData.length);
      setSubadminCount(subadminData.length);
      setOrderCount(orderData.length);
      setTotalRevenue(revenue);
    } catch (error) {
      console.error("Dashboard API Error:", error);
    }
  };

  // ✅ UPDATED MENU
  const menu = [
    {
      name: "Users",
      path: "/admin/users",
      icon: <Users size={22} />,
      count: userCount,
      bg: "from-blue-50 to-blue-100",
      border: "border-blue-500",
      text: "text-blue-700",
      iconBg: "bg-blue-500",
    },
    // {
    //   name: "SubAdmins",
    //   path: "/admin/subadmin/list",
    //   icon: <Users size={22} />,
    //   count: subadminCount,
    //   bg: "from-green-50 to-green-100",
    //   border: "border-green-500",
    //   text: "text-green-700",
    //   iconBg: "bg-green-500",
    // },
    {
      name: "Orders",
      path: "/admin/orders",
      icon: <NotebookTabs size={22} />,
      count: orderCount,
      bg: "from-purple-50 to-purple-100",
      border: "border-purple-500",
      text: "text-purple-700",
      iconBg: "bg-purple-500",
    },
    {
      name: "Revenue",
      path: "/admin/orders",
      icon: <IndianRupee size={22} />,
      count: `₹${totalRevenue.toLocaleString("en-IN")}`,
      bg: "from-yellow-50 to-yellow-100",
      border: "border-yellow-500",
      text: "text-yellow-700",
      iconBg: "bg-yellow-500",
    },
  ];

  return (
    <div className="bg-slate-100 min-h-full p-4 md:p-6 rounded-2xl">
      <div className="rounded-3xl border border-slate-200 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-6 md:p-8 shadow-[0_20px_45px_rgba(2,6,23,0.25)] mb-6">
        <h2 className="text-2xl md:text-3xl font-semibold mb-1 text-white">
          Welcome to Sub Admin Dashboard
        </h2>
        <p className="text-slate-300">
          Manage your website operations from the subadmin panel.
        </p>
      </div>

      {/* 🔥 STATS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
        {menu.map((item, index) => (
          <Link key={index} href={item.path}>
            <div
              className={`p-5 rounded-2xl border border-transparent shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer bg-gradient-to-r ${item.bg}`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${item.text}`}>Total {item.name}</p>

                  <h3 className="text-2xl font-bold text-gray-900 mt-1">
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

      {/* 📩 Latest Contacts */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900">Latest Contacts</h3>

          <Link
            href="/subadmin/contacts"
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
              {contacts.length > 0 ? (
                contacts.map((contact, index) => (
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
                    No contacts found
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
