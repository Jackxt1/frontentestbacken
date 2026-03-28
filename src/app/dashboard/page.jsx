'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

export default function DashboardPage() {
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({});
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [me, setMe] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const fetchMe = async () => {
    const res = await api.me();
    if (res.success) {
      setMe(res.data.user);
      // ถ้าเป็น admin ค่อยโหลด users
      if (res.data.user.role === 'admin') fetchUsers();
    } else {
      router.push('/login');
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 10, search }).toString();
    const res = await api.getUsers(params);
    if (res.success) {
      setUsers(res.data.users);
      setPagination(res.data.pagination);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchMe();
  }, []);

  useEffect(() => {
    if (me?.role === 'admin') fetchUsers();
  }, [page, search]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleDelete = async (id) => {
    if (!confirm('ยืนยันลบผู้ใช้นี้?')) return;
    await api.deleteUser(id);
    fetchUsers();
  };

  const handleStatus = async (id, is_active) => {
    await api.setStatus(id, !is_active);
    fetchUsers();
  };

  const handleLogout = async () => {
    await api.logout();
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    router.push('/login');
  };

  const getInitial = (name) => name ? name.charAt(0).toUpperCase() : '?';

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">
            {me?.role === 'admin' ? 'จัดการผู้ใช้งาน' : 'ข้อมูลของฉัน'}
          </h1>

          {/* Avatar + Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 focus:outline-none"
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                me?.role === 'admin' ? 'bg-purple-600' : 'bg-blue-500'
              }`}>
                {getInitial(me?.name)}
              </div>
              <span className="text-sm font-medium hidden sm:block">{me?.name}</span>
              <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-lg z-50 overflow-hidden">
                <div className="p-4 border-b">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold ${
                      me?.role === 'admin' ? 'bg-purple-600' : 'bg-blue-500'
                    }`}>
                      {getInitial(me?.name)}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{me?.name}</p>
                      <p className="text-xs text-gray-500">{me?.email}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium mt-1 inline-block ${
                        me?.role === 'admin'
                          ? 'bg-purple-100 text-purple-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}>
                        {me?.role === 'admin' ? '👑 Admin' : '👤 User'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="p-2">
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    🚪 ออกจากระบบ
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* User ธรรมดา — เห็นแค่ข้อมูลตัวเอง */}
        {me?.role !== 'admin' && me && (
          <div className="bg-white rounded-xl shadow p-6 max-w-md">
            <h2 className="text-lg font-semibold mb-4">ข้อมูลส่วนตัว</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">ชื่อ</span>
                <span className="font-medium">{me.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Email</span>
                <span className="font-medium">{me.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Role</span>
                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                  👤 User
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">สถานะ</span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                  me.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {me.is_active ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
                </span>
              </div>
            </div>
            <button
              onClick={() => router.push(`/dashboard/${me.id}`)}
              className="mt-4 w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 text-sm"
            >
              แก้ไขข้อมูล
            </button>
          </div>
        )}

        {/* Admin — เห็น table users ทั้งหมด */}
        {me?.role === 'admin' && (
          <>
            <div className="mb-4">
              <input
                type="text"
                placeholder="ค้นหาชื่อหรืออีเมล..."
                className="border rounded-lg px-3 py-2 w-full max-w-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              />
            </div>

            <div className="bg-white rounded-xl shadow overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                  <tr>
                    <th className="px-4 py-3 text-left">ID</th>
                    <th className="px-4 py-3 text-left">ชื่อ</th>
                    <th className="px-4 py-3 text-left">Email</th>
                    <th className="px-4 py-3 text-left">Role</th>
                    <th className="px-4 py-3 text-left">สถานะ</th>
                    <th className="px-4 py-3 text-left">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="text-center py-8 text-gray-400">
                        กำลังโหลด...
                      </td>
                    </tr>
                  ) : users.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">{user.id}</td>
                      <td className="px-4 py-3">{user.name}</td>
                      <td className="px-4 py-3">{user.email}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          user.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          user.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {user.is_active ? 'เปิด' : 'ปิด'}
                        </span>
                      </td>
                      <td className="px-4 py-3 space-x-2">
                        <button
                          onClick={() => router.push(`/dashboard/${user.id}`)}
                          className="text-blue-600 hover:underline text-xs"
                        >
                          แก้ไข
                        </button>
                        <button
                          onClick={() => handleStatus(user.id, user.is_active)}
                          className="text-yellow-600 hover:underline text-xs"
                        >
                          {user.is_active ? 'ปิด' : 'เปิด'}
                        </button>
                        <button
                          onClick={() => handleDelete(user.id)}
                          className="text-red-600 hover:underline text-xs"
                        >
                          ลบ
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-between items-center mt-4 text-sm text-gray-600">
              <p>ทั้งหมด {pagination.totalItems} คน</p>
              <div className="flex gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                  className="px-3 py-1 border rounded disabled:opacity-40 hover:bg-gray-100"
                >
                  ก่อนหน้า
                </button>
                <span className="px-3 py-1">{page} / {pagination.totalPages}</span>
                <button
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage(page + 1)}
                  className="px-3 py-1 border rounded disabled:opacity-40 hover:bg-gray-100"
                >
                  ถัดไป
                </button>
              </div>
            </div>
          </>
        )}

      </div>
    </div>
  );
}