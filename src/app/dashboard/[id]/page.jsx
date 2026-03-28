'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { api } from '@/lib/api';

export default function EditUserPage() {
  const router = useRouter();
  const { id } = useParams();
  const [form, setForm] = useState({ name: '', email: '', role: 'user' });
  const [me, setMe] = useState(null);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchMe = async () => {
      const res = await api.me();
      if (res.success) setMe(res.data.user);
    };
    const fetchUser = async () => {
      const res = await api.getUserById(id);
      if (res.success) {
        setForm({
          name: res.data.user.name,
          email: res.data.user.email,
          role: res.data.user.role,
        });
      } else {
        router.push('/dashboard');
      }
    };
    fetchMe();
    fetchUser();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors([]);
    setSuccess('');

    const res = await api.updateUser(id, form);

    if (res.success) {
      setSuccess('อัปเดตข้อมูลสำเร็จ!');
    } else {
      setErrors(res.errors || [{ message: res.message }]);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">
        <div className="flex items-center mb-6 gap-3">
          <button
            onClick={() => router.push('/dashboard')}
            className="text-gray-500 hover:text-gray-700"
          >
            ← กลับ
          </button>
          <h1 className="text-2xl font-bold">แก้ไขผู้ใช้</h1>
        </div>

        {success && (
          <div className="bg-green-100 text-green-600 p-3 rounded mb-4 text-sm">
            {success}
          </div>
        )}

        {errors.length > 0 && (
          <div className="bg-red-100 text-red-600 p-3 rounded mb-4 text-sm space-y-1">
            {errors.map((e, i) => (
              <p key={i}>• {e.message}</p>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">ชื่อ</label>
            <input
              type="text"
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Role</label>
            {me?.role === 'admin' ? (
              <select
                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            ) : (
              <div className="w-full border rounded-lg px-3 py-2 bg-gray-50 text-sm flex justify-between items-center">
                <span className="text-gray-700">{form.role}</span>
                <span className="text-xs text-red-400">⚠️ ไม่สามารถเปลี่ยน Role ได้</span>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'กำลังบันทึก...' : 'บันทึก'}
          </button>
        </form>
      </div>
    </div>
  );
}