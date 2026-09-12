import React, { useState, useEffect } from 'react';
import { Search, Filter, Stethoscope, AlertCircle, Sparkles } from 'lucide-react';
import TrainingCard from '../components/TrainingCard';
import api from '../services/api';

export default function TrainingsPage() {
  const [trainings, setTrainings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [searchTerm, setSearchTerm] = useState('');

  const categories = [
    'الكل',
    'تقني متخصص',
    'تقني',
    'التأهيل'
  ];

  useEffect(() => {
    fetchTrainings();
  }, [selectedCategory]);

  const fetchTrainings = async () => {
    setLoading(true);
    try {
      const res = await api.get('/trainings', {
        params: {
          category: selectedCategory !== 'الكل' ? selectedCategory : undefined,
          search: searchTerm || undefined
        }
      });
      if (res.data.success) {
        setTrainings(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching trainings:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchTrainings();
  };

  return (
    <div className="space-y-12 py-8">
      
      {/* Header Banner */}
      <section className="bg-gradient-to-r from-medical-950 via-institute-purple to-slate-950 text-white py-16 sm:py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:20px_20px] opacity-20" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-4">
          <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-1.5 rounded-full text-xs font-semibold text-sky-200 border border-white/10">
            <Stethoscope className="w-4 h-4" />
            <span>برامج تكوينية معتمدة ومؤهلة لسوق الشغل</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold">
            دليل التخصصات والأسلاك
          </h1>
          <p className="text-slate-300 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
            اختر التخصص الذي يلائم طموحك ومستواك الدراسي، وانضم إلى نخبة أطر الصحة والتمريض بالمعهد الإفريقي بسيدي سليمان.
          </p>
        </div>
      </section>

      {/* Main Content & Filters */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Filter and Search Bar */}
        <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200/80 shadow-sm mb-10 space-y-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            
            {/* Category Tabs */}
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                    selectedCategory === cat
                      ? 'bg-medical-600 text-white shadow-md'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <form onSubmit={handleSearch} className="w-full md:w-80 flex items-center relative">
              <input
                type="text"
                placeholder="ابحث عن شعبة أو تخصص..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white transition-all"
              />
              <button
                type="submit"
                className="absolute left-3 top-3 text-slate-400 hover:text-medical-600"
                aria-label="بحث"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

          </div>
        </div>

        {/* Trainings Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-96 bg-slate-100 animate-pulse rounded-2xl border border-slate-200" />
            ))}
          </div>
        ) : trainings.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {trainings.map((training) => (
              <TrainingCard key={training._id} training={training} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 space-y-4 max-w-lg mx-auto">
            <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-800">لم يتم العثور على أي تخصص</h3>
            <p className="text-slate-500 text-sm">
              جرب تغيير معايير البحث أو اختيار سلك تكويني آخر.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('الكل');
                setSearchTerm('');
              }}
              className="px-6 py-2.5 bg-medical-700 text-white rounded-xl text-xs font-bold shadow-md hover:bg-medical-800"
            >
              إعادة ضبط الفلتر
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

