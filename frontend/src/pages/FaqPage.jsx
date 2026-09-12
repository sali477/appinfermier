import React, { useState, useEffect } from 'react';
import { HelpCircle, ChevronDown, Sparkles, MessageCircleQuestion, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function FaqPage({ onOpenInfoModal }) {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openIndex, setOpenIndex] = useState(0);

  useEffect(() => {
    const fetchFaqs = async () => {
      try {
        const res = await api.get('/faqs');
        if (res.data.success) {
          setFaqs(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching FAQs:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFaqs();
  }, []);

  const toggleFaq = (index) => {
    setOpenIndex(openIndex === index ? -1 : index);
  };

  return (
    <div className="space-y-12 lg:space-y-16 py-8">
      
      {/* Header Banner */}
      <section className="bg-gradient-to-r from-medical-950 via-institute-purple to-slate-950 text-white py-16 sm:py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:20px_20px] opacity-20" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-4">
          <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-1.5 rounded-full text-xs font-semibold text-sky-200 border border-white/10">
            <MessageCircleQuestion className="w-4 h-4" />
            <span>كل ما تحتاج معرفته عن المعهد والتكوين</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold">
            الأسئلة الشائعة
          </h1>
          <p className="text-slate-300 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
            جمعنا لكم أهم الأسئلة التي يطرحها الطلبة وأولياء الأمور حول شروط الولوج، التداريب السريرية، الدبلومات المعتمدة، والآفاق المهنية.
          </p>
        </div>
      </section>

      {/* Accordion FAQ List */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-16 bg-slate-100 animate-pulse rounded-2xl border border-slate-200" />
            ))}
          </div>
        ) : (
          <div className="space-y-3.5">
            {faqs.map((faq, index) => {
              const isOpen = openIndex === index;
              return (
                <div
                  key={faq._id}
                  className={`bg-white rounded-2xl border transition-all duration-300 overflow-hidden ${
                    isOpen
                      ? 'border-medical-500 shadow-md ring-2 ring-medical-500/10'
                      : 'border-slate-200/80 hover:border-slate-300 shadow-sm'
                  }`}
                >
                  <button
                    onClick={() => toggleFaq(index)}
                    className="w-full p-5 sm:p-6 text-right flex items-center justify-between gap-4 font-bold text-slate-900 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-extrabold flex-shrink-0 ${
                        isOpen ? 'bg-medical-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {index + 1}
                      </span>
                      <span className="text-sm sm:text-base">{faq.question}</span>
                    </div>

                    <ChevronDown
                      className={`w-5 h-5 text-slate-400 flex-shrink-0 transition-transform duration-300 ${
                        isOpen ? 'rotate-180 text-medical-600' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-6 pb-6 pt-2 text-slate-600 text-sm leading-relaxed border-t border-slate-100 bg-slate-50/50">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* CTA Card if question not found */}
        <div className="mt-14 bg-gradient-to-r from-medical-50 to-purple-50 p-8 rounded-3xl border border-medical-200 text-center space-y-4">
          <HelpCircle className="w-10 h-10 text-medical-700 mx-auto" />
          <h3 className="text-xl font-bold text-slate-900">هل لديك سؤال آخر لم تجد إجابته هنا؟</h3>
          <p className="text-slate-600 text-sm max-w-md mx-auto">
            فريقنا البيداغوجي جاهز للإجابة على جميع استفساراتكم ومواكبتكم في أي استفسار.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              onClick={onOpenInfoModal}
              className="px-6 py-2.5 bg-medical-700 hover:bg-medical-800 text-white rounded-xl text-xs font-bold shadow-md transition-colors"
            >
              طلب استشارة هاتفية
            </button>
            <Link
              to="/contact"
              className="px-6 py-2.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold transition-colors"
            >
              مراسلتنا عبر صفحة اتصل بنا
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}

