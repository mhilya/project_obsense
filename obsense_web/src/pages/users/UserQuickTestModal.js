import React, { useState } from 'react';
import { X, ChevronRight, ChevronLeft, Activity, Utensils, HeartPulse, CheckCircle2, AlertTriangle } from 'lucide-react';
import useEscapeKey from '../../hooks/useEscapeKey';
import userService, { apiErrorMessage } from '../../services/userService';
import cycleService from '../../services/cycleService';
import predictionService from '../../services/predictionService';
import { OBESITY_CLASSES } from '../../mock/mockData';
import { useNotification } from '../../context/NotificationContext';

// --- Konstanta Opsi Form (Disesuaikan dari Mobile HealthCheckScreen) ---
const GENDER_OPTIONS = [
  { label: 'Laki-laki', value: 'Male' },
  { label: 'Perempuan', value: 'Female' }
];

const FCVC_OPTIONS = [
  { label: 'Jarang', value: 1 },
  { label: 'Kadang', value: 2 },
  { label: 'Setiap Makan', value: 3 }
];

const NCP_OPTIONS = [
  { label: '1x/hari', value: 1 },
  { label: '2x/hari', value: 2 },
  { label: '3x/hari', value: 3 },
  { label: '4x+/hari', value: 4 }
];

const FREQ_OPTIONS = [
  { label: 'Tidak Pernah', value: 'no' },
  { label: 'Kadang-kadang', value: 'Sometimes' },
  { label: 'Sering', value: 'Frequently' },
  { label: 'Selalu', value: 'Always' }
];

const FAF_OPTIONS = [
  { label: '0x/minggu', value: 0 },
  { label: '1-2x/minggu', value: 1 },
  { label: '3-4x/minggu', value: 2 },
  { label: '5+x/minggu', value: 3 }
];

const TUE_OPTIONS = [
  { label: '≤ 2 jam', value: 0 },
  { label: '3–5 jam', value: 1 },
  { label: '> 5 jam', value: 2 }
];

const MTRANS_OPTIONS = [
  { label: 'Jalan Kaki', value: 'Walking' },
  { label: 'Sepeda', value: 'Bike' },
  { label: 'Transportasi Umum', value: 'Public_Transportation' },
  { label: 'Motor', value: 'Motorbike' },
  { label: 'Mobil', value: 'Automobile' }
];


// Komponen helper diletakkan di luar UserQuickTestModal agar identitasnya stabil
// saat state form berubah dan input tidak kehilangan fokus ketika mengetik.
const OptionButton = ({ label, isActive, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`px-3 py-2 rounded-lg text-xs font-bold transition-all border ${
      isActive
        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
        : 'bg-white text-slate-600 border-slate-200 hover:border-blue-400 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
    }`}
  >
    {label}
  </button>
);

const InputField = ({ label, type, value, onChange, min, max, stepVal, placeholder }) => (
  <div className="space-y-1">
    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">{label}</label>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value)}
      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
      min={min}
      max={max}
      step={stepVal}
      placeholder={placeholder}
    />
  </div>
);

export const UserQuickTestModal = ({ isOpen, onClose, onSuccess }) => {
  const { showSuccess, showError } = useNotification();
  
  // State Wizard
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null); // Menyimpan hasil prediksi
  
  // State Form Data
  const [formData, setFormData] = useState({
    // Step 1: Genetik & Fisik
    name: '', email: '', phone: '', gender: 'Male', age: 25, height: 170, weight: 70,
    family_history_with_overweight: false, smoke: false,
    // Step 2: FFQ (Pola Konsumsi)
    fcvc: 2, favc: false, ncp: 3, ch2o: 2.0, caec: 'Sometimes', scc: false,
    // Step 3: Gaya Hidup
    faf: 1, tue: 1, calc: 'no', mtrans: 'Public_Transportation', notes: ''
  });

  useEscapeKey(isOpen && !loading, onClose);

  if (!isOpen) return null;

  // Helper Update Field
  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Validasi Sederhana per Step
  const validateCurrentStep = () => {
    if (step === 1) {
      if (!formData.name || !formData.email) return 'Nama dan Email wajib diisi.';
      if (formData.height <= 0 || formData.weight <= 0) return 'Tinggi dan Berat badan harus valid (> 0).';
    }
    if (step === 2) {
      if (isNaN(formData.ch2o) || formData.ch2o < 0 || formData.ch2o > 9.9) return 'Konsumsi air putih tidak valid (0 - 9.9 L).';
    }
    return null;
  };

  const handleNext = () => {
    const error = validateCurrentStep();
    if (error) {
      showError(error);
      return;
    }
    setStep(s => Math.min(s + 1, 3));
  };

  const handlePrev = () => {
    setStep(s => Math.max(s - 1, 1));
  };

  // Logic Submit Utama (Orkestrasi Microservices)
  const handleSubmit = async () => {
    const error = validateCurrentStep();
    if (error) {
      showError(error);
      return;
    }

    setLoading(true);
    try {
      // 1. Buat User Baru di user-service
      const newUser = await userService.createUser({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        gender: formData.gender,
        age: Number(formData.age),
        height: Number(formData.height),
        weight: Number(formData.weight),
        family_history_with_overweight: formData.family_history_with_overweight,
        smoke: formData.smoke,
        status: 'active'
      });

      if (!newUser || !newUser.id) {
        throw new Error('Gagal membuat pasien baru. Respon kosong dari server.');
      }

      // 2. Dapatkan atau buat siklus 14 hari milik pasien ini
      let activeCycleId = null;
      try {
        const currentCycle = await cycleService.getCurrentCycle({ user_id: newUser.id });
        if (currentCycle && currentCycle.id) {
          activeCycleId = currentCycle.id;
        }
      } catch (cycleErr) {
        console.warn('getCurrentCycle gagal, coba buat siklus baru:', cycleErr.message);
      }

      if (!activeCycleId) {
        try {
          const cycleRes = await cycleService.createCycle({ user_id: newUser.id });
          activeCycleId = cycleRes?.data?.id || cycleRes?.id;
        } catch (createErr) {
          if (createErr?.response?.status === 409) {
            const conflictData = createErr.response.data?.data;
            if (conflictData && conflictData.id && Number(conflictData.user_id) === Number(newUser.id)) {
              activeCycleId = conflictData.id;
            } else {
              throw new Error(
                'Gagal membuat siklus: server mengembalikan siklus milik akun lain. ' +
                'Pastikan gateway meneruskan parameter user_id dengan benar.'
              );
            }
          } else {
            throw new Error('Gagal membuat siklus: ' + apiErrorMessage(createErr));
          }
        }
      }

      if (!activeCycleId) {
        throw new Error('Tidak dapat memperoleh siklus pemantauan untuk pasien ini.');
      }

      // 3. Simpan log harian FFQ ke assessment-service
      const logPayload = {
        cycle_id: activeCycleId,
        user_id: newUser.id,
        faf: formData.faf,
        tue: formData.tue,
        fcvc: formData.fcvc,
        ncp: formData.ncp,
        favc: formData.favc,
        ch2o: parseFloat(formData.ch2o),
        caec: formData.caec,
        scc: formData.scc,
        calc: formData.calc,
        mtrans: formData.mtrans,
        notes: formData.notes || null
      };

      await cycleService.createDailyLog(logPayload);

      // 4. Trigger prediksi ML via POST /api/assessments/predict
      const predictResponse = await predictionService.predictFromCycle({
        user_id: newUser.id,
        cycle_id: activeCycleId
      });

      // Backend mengembalikan { success, data, prediction }, ambil .data untuk objek assessment
      const assessmentData = predictResponse?.data || predictResponse;
      setResult(assessmentData);
      showSuccess(`Pasien ${newUser.name} berhasil ditambahkan dan dianalisis!`);

      if (onSuccess) onSuccess(newUser);

    } catch (err) {
      console.error('Quick Test Flow Error:', err);
      const msg = err?.message && !err?.response
        ? err.message
        : apiErrorMessage(err);
      showError('Gagal memproses data: ' + msg);
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm animate-fadeIn overflow-y-auto">
      <div 
        className="relative w-full max-w-3xl my-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header Modal */}
        <div className="flex items-center justify-between border-b border-slate-100 p-5 dark:border-slate-800 sticky top-0 bg-white/95 dark:bg-slate-900/95 z-10 backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-md">
              <Activity size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Quick Test & Pendaftaran Pasien
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Isi data lengkap untuk registrasi sekaligus asesmen risiko obesitas instan.
              </p>
            </div>
          </div>
          <button
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            onClick={onClose}
            disabled={loading}
          >
            <X size={18} />
          </button>
        </div>

        {/* Progress Bar */}
        {!result && (
          <div className="px-5 pt-4 pb-2">
            <div className="flex justify-between mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <span className={step >= 1 ? 'text-blue-600' : ''}>1. Identitas & Fisik</span>
              <span className={step >= 2 ? 'text-blue-600' : ''}>2. Pola Makan (FFQ)</span>
              <span className={step >= 3 ? 'text-blue-600' : ''}>3. Aktivitas</span>
            </div>
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden dark:bg-slate-800">
              <div 
                className="h-full bg-blue-600 transition-all duration-500 ease-out"
                style={{ width: `${(step / 3) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Body Content */}
        <div className="p-6 space-y-6 min-h-[400px]">
          
          {/* VIEW RESULT (After Submission Success) */}
          {result ? (
            <div className="animate-slideUp space-y-6">
              <div className="text-center space-y-2">
                <div className="mx-auto h-16 w-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 mb-4">
                  <CheckCircle2 size={32} />
                </div>
                <h4 className="text-xl font-bold text-slate-900 dark:text-white">Analisis Selesai!</h4>
                <p className="text-sm text-slate-500">Hasil prediksi risiko obesitas untuk pasien baru.</p>
              </div>

              {/* Main Metrics Card */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/50">
                  <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Indeks Massa Tubuh (BMI)</p>
                  <p className="text-3xl font-black text-slate-900 dark:text-white">{result.bmi?.toFixed(1)}</p>
                  <p className="text-xs text-slate-400 mt-1">kg/m²</p>
                </div>
                
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-col justify-center dark:border-slate-700 dark:bg-slate-800/50">
                  <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Kategori Klinis</p>
                  {(() => {
                    const cls = OBESITY_CLASSES.find(c => c.key === result.obesity_class);
                    return (
                      <div 
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-bold w-fit"
                        style={{ backgroundColor: `${cls?.color}20`, color: cls?.color }}
                      >
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cls?.color }}></span>
                        {cls?.label || result.obesity_class}
                      </div>
                    );
                  })()}
                  <p className="text-xs text-slate-400 mt-2">Level Risiko: <strong>{result.risk_level}</strong></p>
                </div>
              </div>

              {/* SHAP Explanation Section */}
                {result.shap_factors && result.shap_factors.length > 0 && (
                  <div className="space-y-3">
                    <h5 className="text-sm font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                      <HeartPulse size={16} className="text-red-500"/> Faktor Dominan (Explainable AI)
                    </h5>
                    <div className="grid gap-2">
                      {result.shap_factors.slice(0, 5).map((factor, idx) => {
                        const shapVal = Number(factor.shap_value ?? 0);
                        const isRiskUp = shapVal >= 0;
                        return (
                          <div key={idx} className="flex items-start justify-between p-3 rounded-lg bg-white border border-slate-100 shadow-sm dark:bg-slate-800 dark:border-slate-700">
                            <div className="flex items-center gap-3">
                              <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold ${
                                isRiskUp ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
                              }`}>
                                {(factor.feature || '').substring(0, 2).toUpperCase()}
                              </div>
                              <div>
                                <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{factor.label || factor.feature}</p>
                                <p className="text-xs text-slate-500">
                                  {factor.category || 'Gaya Hidup'} · {factor.impact === 'risk_up' ? '↑ Meningkatkan risiko' : '↓ Protektif'}
                                </p>
                              </div>
                            </div>
                            <div className={`text-xs font-mono font-bold ${isRiskUp ? 'text-red-500' : 'text-green-500'}`}>
                              {isRiskUp ? '+' : ''}{Math.abs(shapVal).toFixed(3)} SHAP
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <button
                  onClick={onClose}
                  className="rounded-lg bg-slate-900 px-6 py-2.5 text-sm font-bold text-white hover:bg-slate-800 transition-colors dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
                >
                  Tutup & Kembali ke Daftar
                </button>
              </div>
            </div>
          ) : (
            /* FORM WIZARD STEPS */
            <>
              {/* STEP 1: GENETIC & PHYSICAL */}
              {step === 1 && (
                <div className="space-y-5 animate-fadeIn">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputField label="Nama Lengkap *" type="text" value={formData.name} onChange={(v) => updateField('name', v)} placeholder="cth: Budi Santoso" />
                    <InputField label="Email *" type="email" value={formData.email} onChange={(v) => updateField('email', v)} placeholder="cth: budi@email.com" />
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                     <InputField label="No. HP" type="tel" value={formData.phone} onChange={(v) => updateField('phone', v)} placeholder="08xx..." />
                     <InputField label="Usia (Thn) *" type="number" value={formData.age} onChange={(v) => updateField('age', v)} min="10" max="100" />
                     
                     <div className="space-y-1">
                       <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Gender *</label>
                       <select 
                         className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white cursor-pointer"
                         value={formData.gender}
                         onChange={(e) => updateField('gender', e.target.value)}
                       >
                         {GENDER_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                       </select>
                     </div>
                  </div>

                  <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4 dark:border-blue-900/30 dark:bg-blue-950/20">
                    <h4 className="text-xs font-bold text-blue-800 dark:text-blue-300 mb-3 flex items-center gap-2">
                      <Utensils size={14}/> Data Antropometri
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                      <InputField label="Tinggi Badan (cm) *" type="number" value={formData.height} onChange={(v) => updateField('height', v)} min="100" max="250" stepVal="0.5" />
                      <InputField label="Berat Badan (kg) *" type="number" value={formData.weight} onChange={(v) => updateField('weight', v)} min="20" max="300" stepVal="0.5" />
                    </div>
                    
                    {/* Live BMI Calculation Preview */}
                    <div className="mt-3 flex items-center justify-between text-xs font-semibold text-blue-700 dark:text-blue-300">
                      <span>Estimasi BMI Otomatis:</span>
                      <span className="font-mono bg-white px-2 py-1 rounded border border-blue-200 dark:bg-slate-800 dark:border-blue-800">
                        {(formData.weight / ((formData.height/100)**2)).toFixed(1)} kg/m²
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-2 p-3 rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800 cursor-pointer" onClick={() => updateField('family_history_with_overweight', !formData.family_history_with_overweight)}>
                      <input type="checkbox" checked={formData.family_history_with_overweight} readOnly className="pointer-events-none" />
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Riwayat Keluarga Obesitas</span>
                    </div>
                    <div className="flex items-center gap-2 p-3 rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800 cursor-pointer" onClick={() => updateField('smoke', !formData.smoke)}>
                      <input type="checkbox" checked={formData.smoke} readOnly className="pointer-events-none" />
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Merokok Aktif</span>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: DIETARY PATTERNS (FFQ) */}
              {step === 2 && (
                <div className="space-y-6 animate-fadeIn">
                   <div className="bg-orange-50 border border-orange-100 rounded-xl p-4 dark:bg-orange-950/20 dark:border-orange-900/30">
                     <h4 className="text-sm font-bold text-orange-800 dark:text-orange-300 mb-4 flex items-center gap-2">
                       <AlertTriangle size={16}/> Kuesioner Frekuensi Makanan (FFQ)
                     </h4>
                     
                     <div className="space-y-5">
                       {/* FCVC */}
                       <div>
                         <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Frekuensi Sayur/Buah (FCVC)</label>
                         <div className="flex gap-2">
                           {FCVC_OPTIONS.map(opt => (
                             <OptionButton key={opt.value} label={opt.label} isActive={formData.fcvc === opt.value} onClick={() => updateField('fcvc', opt.value)} />
                           ))}
                         </div>
                       </div>

                       {/* NCP */}
                       <div>
                         <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Jumlah Makan Utama/Hari (NCP)</label>
                         <div className="flex gap-2">
                           {NCP_OPTIONS.map(opt => (
                             <OptionButton key={opt.value} label={opt.label} isActive={formData.ncp === opt.value} onClick={() => updateField('ncp', opt.value)} />
                           ))}
                         </div>
                       </div>

                       {/* CH2O */}
                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                         <InputField label="Air Putih (Liter/Hari) *" type="number" value={formData.ch2o} onChange={(v) => updateField('ch2o', v)} min="0" max="9.9" stepVal="0.1" />
                         
                         {/* FAVC Toggle */}
                         <div className="flex items-center gap-2 p-3 rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800 cursor-pointer h-[38px]" onClick={() => updateField('favc', !formData.favc)}>
                           <input type="checkbox" checked={formData.favc} readOnly className="pointer-events-none" />
                           <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Sering Junk Food? (FAVC)</span>
                         </div>
                       </div>

                       {/* CAEC */}
                       <div>
                         <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Kebiasaan Ngemil (CAEC)</label>
                         <div className="flex flex-wrap gap-2">
                           {FREQ_OPTIONS.map(opt => (
                             <OptionButton key={opt.value} label={opt.label} isActive={formData.caec === opt.value} onClick={() => updateField('caec', opt.value)} />
                           ))}
                         </div>
                       </div>

                       {/* SCC Toggle */}
                       <div className="flex items-center gap-2 p-3 rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800 cursor-pointer" onClick={() => updateField('scc', !formData.scc)}>
                         <input type="checkbox" checked={formData.scc} readOnly className="pointer-events-none" />
                         <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Memantau Kalori Harian? (SCC)</span>
                       </div>
                     </div>
                   </div>
                </div>
              )}

              {/* STEP 3: ACTIVITY & LIFESTYLE */}
              {step === 3 && (
                <div className="space-y-6 animate-fadeIn">
                   <div className="bg-purple-50 border border-purple-100 rounded-xl p-4 dark:bg-purple-950/20 dark:border-purple-900/30">
                     <h4 className="text-sm font-bold text-purple-800 dark:text-purple-300 mb-4 flex items-center gap-2">
                       <Activity size={16}/> Aktivitas Fisik & Lingkungan
                     </h4>
                     
                     <div className="space-y-5">
                       {/* FAF */}
                       <div>
                         <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Aktivitas Fisik/Olahraga (FAF)</label>
                         <div className="flex flex-wrap gap-2">
                           {FAF_OPTIONS.map(opt => (
                             <OptionButton key={opt.value} label={opt.label} isActive={formData.faf === opt.value} onClick={() => updateField('faf', opt.value)} />
                           ))}
                         </div>
                       </div>

                       {/* TUE */}
                       <div>
                         <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Waktu Layar/Gadget (TUE)</label>
                         <div className="flex gap-2">
                           {TUE_OPTIONS.map(opt => (
                             <OptionButton key={opt.value} label={opt.label} isActive={formData.tue === opt.value} onClick={() => updateField('tue', opt.value)} />
                           ))}
                         </div>
                       </div>

                       {/* CALC */}
                       <div>
                         <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Konsumsi Alkohol (CALC)</label>
                         <div className="flex flex-wrap gap-2">
                           {FREQ_OPTIONS.map(opt => (
                             <OptionButton key={opt.value} label={opt.label} isActive={formData.calc === opt.value} onClick={() => updateField('calc', opt.value)} />
                           ))}
                         </div>
                       </div>

                       {/* MTRANS */}
                       <div>
                         <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Transportasi Utama (MTRANS)</label>
                         <div className="flex flex-wrap gap-2">
                           {MTRANS_OPTIONS.map(opt => (
                             <OptionButton key={opt.value} label={opt.label} isActive={formData.mtrans === opt.value} onClick={() => updateField('mtrans', opt.value)} />
                           ))}
                         </div>
                       </div>

                       {/* Notes */}
                       <div className="space-y-1">
                         <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Catatan Medis Tambahan (Opsional)</label>
                         <textarea 
                           rows={3}
                           className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white resize-none"
                           value={formData.notes}
                           onChange={(e) => updateField('notes', e.target.value)}
                           placeholder="Contoh: Riwayat diabetes, alergi makanan tertentu..."
                         />
                       </div>
                     </div>
                   </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer Actions (Only visible when not showing result) */}
        {!result && (
          <div className="sticky bottom-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-t border-slate-100 dark:border-slate-800 p-5 flex items-center justify-between">
             <button
               type="button"
               onClick={handlePrev}
               disabled={step === 1 || loading}
               className={`flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
                 step === 1 
                   ? 'opacity-0 pointer-events-none' 
                   : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
               }`}
             >
               <ChevronLeft size={14} /> Kembali
             </button>

             <div className="flex gap-3">
               {step < 3 ? (
                 <button
                   type="button"
                   onClick={handleNext}
                   disabled={loading}
                   className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-6 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-500 disabled:opacity-50"
                 >
                   Lanjut <ChevronRight size={14} />
                 </button>
               ) : (
                 <button
                   type="button"
                   onClick={handleSubmit}
                   disabled={loading}
                   className="flex items-center gap-2 rounded-lg bg-emerald-600 px-6 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-500 disabled:opacity-50"
                 >
                   {loading ? (
                     <>
                       <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                         <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                         <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                       </svg>
                       Memproses...
                     </>
                   ) : (
                     <>Daftarkan & Analisis Sekarang</>
                   )}
                 </button>
               )}
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserQuickTestModal;