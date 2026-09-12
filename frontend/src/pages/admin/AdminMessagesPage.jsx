import React, { useState, useEffect } from 'react';
import { Search, Mail, Trash2, CheckCircle2, Eye, X, Phone, Calendar } from 'lucide-react';
import api from '../../services/api';

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMsg, setSelectedMsg] = useState(null);

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const res = await api.get('/contact', {
        params: { search: searchTerm || undefined }
      });
      if (res.data.success) {
        setMessages(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching messages:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchMessages();
  };

  const handleToggleRead = async (id) => {
    try {
      const res = await api.put(`/contact/${id}/read`);
      if (res.data.success) {
        setMessages(messages.map(m => m._id === id ? { ...m, isRead: res.data.data.isRead } : m));
        if (selectedMsg && selectedMsg._id === id) {
          setSelectedMsg({ ...selectedMsg, isRead: res.data.data.isRead });
        }
      }
    } catch (err) {
      console.error('Error toggling read status:', err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذه الرسالة؟')) return;
    try {
      const res = await api.delete(`/contact/${id}`);
      if (res.data.success) {
        setMessages(messages.filter(m => m._id !== id));
        if (selectedMsg && selectedMsg._id === id) setSelectedMsg(null);
      }
    } catch (err) {
      console.error('Error deleting message:', err);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">رسائل واستفسارات الزوار</h2>
          <p className="text-xs text-slate-500">صندوق الوارد لكافة الرسائل المرسلة عبر استمارة اتصل بنا</p>
        </div>

        <form onSubmit={handleSearch} className="w-full sm:w-72 flex items-center relative">
          <input
            type="text"
            placeholder="بحث بالاسم أو الهاتف أو الموضوع..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-white border rounded-xl text-xs"
          />
          <button type="submit" className="absolute left-2.5 text-slate-400">
            <Search className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Messages Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
              <tr>
                <th className="p-4 font-bold">المرسل</th>
                <th className="p-4 font-bold">الهاتف</th>
                <th className="p-4 font-bold">الموضوع</th>
                <th className="p-4 font-bold">الرسالة</th>
                <th className="p-4 font-bold">الحالة</th>
                <th className="p-4 font-bold">التاريخ</th>
                <th className="p-4 font-bold text-center">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-slate-400">
                    جاري تحميل الرسائل...
                  </td>
                </tr>
              ) : messages.length > 0 ? (
                messages.map((msg) => (
                  <tr key={msg._id} className={`hover:bg-slate-50/80 transition-colors ${!msg.isRead ? 'bg-sky-50/40 font-semibold' : ''}`}>
                    <td className="p-4 font-bold text-slate-900">
                      {msg.name}
                    </td>
                    <td className="p-4" dir="ltr">
                      <a href={`tel:${msg.phone}`} className="text-medical-700 hover:underline">
                        {msg.phone}
                      </a>
                    </td>
                    <td className="p-4 text-slate-700">
                      {msg.subject || 'استفسار عام'}
                    </td>
                    <td className="p-4 text-slate-500 line-clamp-1 max-w-[200px]">
                      {msg.message}
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => handleToggleRead(msg._id)}
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          msg.isRead ? 'bg-slate-100 text-slate-600' : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {msg.isRead ? 'مقروءة' : 'غير مقروءة'}
                      </button>
                    </td>
                    <td className="p-4 text-slate-400 text-[11px]" dir="ltr">
                      {new Date(msg.createdAt).toLocaleDateString('ar-MA')}
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => {
                            setSelectedMsg(msg);
                            if (!msg.isRead) handleToggleRead(msg._id);
                          }}
                          className="p-1.5 text-slate-600 hover:text-medical-600 hover:bg-medical-50 rounded-lg"
                          title="عرض الرسالة"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(msg._id)}
                          className="p-1.5 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                          title="حذف"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-slate-400">
                    لا توجد رسائل حالياً.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Message Modal */}
      {selectedMsg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border border-slate-100 text-right">
            <div className="bg-slate-900 text-white p-6 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">{selectedMsg.subject || 'رسالة استفسار'}</h3>
                <span className="text-xs text-sky-300">من: {selectedMsg.name}</span>
              </div>
              <button
                onClick={() => setSelectedMsg(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div>
                  <span className="text-slate-400 block text-[10px]">رقم الهاتف:</span>
                  <a href={`tel:${selectedMsg.phone}`} className="font-bold text-medical-700 text-sm block" dir="ltr">
                    {selectedMsg.phone}
                  </a>
                </div>
                {selectedMsg.email && (
                  <div>
                    <span className="text-slate-400 block text-[10px]">البريد الإلكتروني:</span>
                    <span className="font-semibold text-slate-800" dir="ltr">{selectedMsg.email}</span>
                  </div>
                )}
              </div>

              <div>
                <span className="text-slate-400 block text-[10px] mb-1">نص الرسالة الكامل:</span>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 text-slate-800 leading-relaxed whitespace-pre-wrap text-sm">
                  {selectedMsg.message}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                <a
                  href={`tel:${selectedMsg.phone}`}
                  className="px-4 py-2 bg-medical-700 text-white font-bold rounded-xl flex items-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>الاتصال بالمرسل</span>
                </a>

                <button
                  onClick={() => setSelectedMsg(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded-xl"
                >
                  إغلاق
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

