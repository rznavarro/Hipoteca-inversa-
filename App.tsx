
import React, { useState, useEffect, useCallback } from 'react';
import { InputValues, CalculationResult } from './types';
import { getFinancialSummary } from './services/gemini';

const App: React.FC = () => {
  const [inputs, setInputs] = useState<InputValues>({
    propertyValue: 350000,
    ownerAge: 70,
    releasePercentage: 30,
  });

  const [result, setResult] = useState<CalculationResult>({
    monthlyRent: 0,
    totalReleased: 0,
    yearsRemaining: 0,
  });

  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const calculate = useCallback(() => {
    // Convert propertyValue to number for calculations, default to 0 if empty/string
    const propertyVal = typeof inputs.propertyValue === 'string' 
      ? (parseFloat(inputs.propertyValue) || 0) 
      : inputs.propertyValue;
      
    const { ownerAge, releasePercentage } = inputs;
    const totalReleased = propertyVal * (releasePercentage / 100);
    const lifeExpectancy = 90;
    const yearsRemaining = Math.max(1, lifeExpectancy - ownerAge);
    const monthsRemaining = yearsRemaining * 12;
    const monthlyRent = totalReleased / monthsRemaining;

    setResult({
      monthlyRent,
      totalReleased,
      yearsRemaining,
    });
  }, [inputs]);

  useEffect(() => {
    calculate();
  }, [calculate]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    setInputs(prev => ({
      ...prev,
      [name]: name === 'propertyValue' ? (value === '' ? '' : value) : parseFloat(value) || 0,
    }));
  };

  const handleGenerateAiSummary = async () => {
    setLoadingAi(true);
    // Ensure we send numbers to Gemini service
    const numericInputs = {
      ...inputs,
      propertyValue: Number(inputs.propertyValue) || 0
    };
    const summary = await getFinancialSummary(numericInputs, result);
    setAiAnalysis(summary);
    setLoadingAi(false);
  };

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(val);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-100">
      <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 md:py-12 lg:px-8">
        
        <header className="mb-10 md:mb-16 text-center animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-sm font-bold uppercase tracking-wider mb-6">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            Herramienta para Mayores y Realtores
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-black text-slate-900 leading-tight">
            Calculadora de <span className="text-blue-600">Hipoteca Inversa</span>
          </h1>
          <p className="mt-4 text-lg md:text-xl text-slate-500 max-w-3xl mx-auto font-medium">
            Obtenga liquidez mensual de su vivienda sin venderla. Rápido, seguro y totalmente privado.
          </p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-10 items-stretch">
          
          <section className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/60 p-6 md:p-10 border border-slate-100 flex flex-col justify-between">
            <div>
              <h2 className="text-2xl font-extrabold mb-8 flex items-center gap-3 text-slate-800">
                <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-200">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                </div>
                Configure su Cálculo
              </h2>
              
              <div className="space-y-10">
                <div className="group">
                  <label className="block text-base font-bold text-slate-700 mb-3 group-focus-within:text-blue-600 transition-colors">
                    Valor de la propiedad
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                      <span className="text-2xl font-bold text-slate-300">€</span>
                    </div>
                    <input
                      type="number"
                      inputMode="decimal"
                      name="propertyValue"
                      value={inputs.propertyValue}
                      onChange={handleInputChange}
                      className="block w-full pl-12 pr-6 py-5 bg-slate-50 border-2 border-slate-100 rounded-3xl text-2xl font-black text-slate-900 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none"
                      placeholder="Ej: 350,000"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-end mb-4">
                    <label className="text-base font-bold text-slate-700">Edad del Propietario</label>
                    <div className="px-4 py-2 bg-blue-50 text-blue-700 rounded-2xl text-xl font-black border border-blue-100">
                      {inputs.ownerAge} <span className="text-sm font-bold uppercase ml-1">Años</span>
                    </div>
                  </div>
                  <input
                    type="range"
                    name="ownerAge"
                    min="65"
                    max="89"
                    step="1"
                    value={inputs.ownerAge}
                    onChange={handleInputChange}
                    className="w-full h-3 bg-slate-100 rounded-full appearance-none cursor-pointer accent-blue-600"
                  />
                  <div className="flex justify-between mt-3 px-1">
                    <span className="text-xs font-bold text-slate-400">MIN 65</span>
                    <span className="text-xs font-bold text-slate-400">MAX 89</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-end mb-4">
                    <label className="text-base font-bold text-slate-700">% Valor a Liberar</label>
                    <div className="px-4 py-2 bg-blue-50 text-blue-700 rounded-2xl text-xl font-black border border-blue-100">
                      {inputs.releasePercentage}%
                    </div>
                  </div>
                  <input
                    type="range"
                    name="releasePercentage"
                    min="10"
                    max="60"
                    step="5"
                    value={inputs.releasePercentage}
                    onChange={handleInputChange}
                    className="w-full h-3 bg-slate-100 rounded-full appearance-none cursor-pointer accent-blue-600"
                  />
                  <div className="flex justify-between mt-3 px-1">
                    <span className="text-xs font-bold text-slate-400">CONSERVADOR</span>
                    <span className="text-xs font-bold text-slate-400">MÁXIMO</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-12 hidden lg:block">
              <p className="text-sm text-slate-400 italic">
                * Cálculos basados en esperanza de vida media de 90 años.
              </p>
            </div>
          </section>

          <section className="flex flex-col gap-6">
            <div className="bg-slate-900 rounded-[2.5rem] p-8 md:p-12 text-white shadow-2xl shadow-blue-900/20 relative overflow-hidden group">
              <div className="absolute -top-24 -right-24 w-64 h-64 bg-blue-600/20 rounded-full blur-3xl group-hover:bg-blue-600/30 transition-all duration-700"></div>
              <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-purple-600/10 rounded-full blur-3xl"></div>
              
              <div className="relative z-10">
                <header className="flex items-center justify-between mb-8">
                  <h3 className="text-blue-400 text-sm font-black uppercase tracking-[0.2em]">
                    Renta Mensual Estimada
                  </h3>
                  <div className="bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold border border-white/10">
                    REAL-TIME
                  </div>
                </header>

                <div className="flex flex-col md:flex-row md:items-baseline gap-2 mb-10">
                  <span className="text-6xl md:text-8xl font-black tracking-tighter leading-none">
                    {formatCurrency(result.monthlyRent)}
                  </span>
                  <span className="text-xl md:text-2xl font-bold text-slate-400">/ mes</span>
                </div>

                <div className="grid grid-cols-2 gap-6 border-t border-white/10 pt-8">
                  <div>
                    <p className="text-slate-500 text-xs font-bold uppercase mb-2 tracking-wider">Capital Total</p>
                    <p className="text-xl md:text-2xl font-black">{formatCurrency(result.totalReleased)}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-xs font-bold uppercase mb-2 tracking-wider">Duración</p>
                    <p className="text-xl md:text-2xl font-black text-blue-400">~ {result.yearsRemaining} Años</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-[2rem] shadow-xl p-8 border border-slate-100 h-full flex flex-col justify-between">
              <div>
                <h3 className="text-xl font-extrabold text-slate-800 mb-6 flex items-center gap-2">
                  <span className="text-2xl">✨</span> Optimice su decisión
                </h3>
                <p className="text-slate-500 mb-8 leading-relaxed font-medium">
                  Nuestra inteligencia artificial puede analizar su situación específica y ofrecerle un resumen profesional del impacto de esta renta en su calidad de vida.
                </p>
              </div>

              <div className="space-y-4">
                <button 
                  onClick={handleGenerateAiSummary}
                  disabled={loadingAi}
                  className="w-full py-5 px-8 bg-blue-600 text-white rounded-[1.5rem] text-lg font-black hover:bg-blue-700 active:scale-[0.98] transition-all flex items-center justify-center gap-3 shadow-xl shadow-blue-200 disabled:opacity-50 disabled:cursor-not-allowed group"
                >
                  {loadingAi ? (
                    <>
                      <svg className="animate-spin h-6 w-6 text-white" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Analizando...
                    </>
                  ) : (
                    <>
                      Generar Análisis Profesional (IA)
                      <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M13 7l5 5m0 0l-5 5m5-5H6"></path></svg>
                    </>
                  )}
                </button>
                <p className="text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                  100% Confidencial • Sin Registros
                </p>
              </div>
            </div>
          </section>
        </main>

        {aiAnalysis && (
          <section className="mt-10 md:mt-16 animate-in fade-in zoom-in duration-500">
            <div className="bg-blue-50/50 border-2 border-blue-100 rounded-[2.5rem] p-8 md:p-12 relative overflow-hidden">
               <div className="absolute top-8 right-8 text-6xl opacity-10 pointer-events-none select-none">💎</div>
               
               <div className="flex flex-col md:flex-row gap-8 items-start relative z-10">
                 <div className="flex-shrink-0">
                    <div className="w-16 h-16 rounded-3xl bg-white shadow-sm flex items-center justify-center text-3xl border border-blue-100">
                      🤖
                    </div>
                 </div>
                 <div className="flex-1">
                    <h3 className="text-2xl font-black text-slate-900 mb-6">Perspectiva del Asesor Inteligente</h3>
                    <div className="prose prose-blue prose-lg max-w-none text-slate-700 font-medium leading-relaxed space-y-6">
                      {aiAnalysis.split('\n').map((para, idx) => (
                        para.trim() && <p key={idx} className="bg-white/40 p-4 rounded-2xl border border-white/60 shadow-sm">{para}</p>
                      ))}
                    </div>
                 </div>
               </div>
            </div>
          </section>
        )}

        <footer className="mt-20 py-12 border-t border-slate-200">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 text-slate-400 text-sm font-bold tracking-tight">
            <div className="flex items-center gap-4">
              <span className="px-3 py-1 bg-slate-100 rounded-lg">VERSIÓN PRO 2024</span>
              <span>© {new Date().getFullYear()} CALCULADORA HIPOTECA INVERSA</span>
            </div>
            <div className="flex gap-8">
              <a href="#" className="hover:text-blue-600 transition-colors uppercase">Privacidad</a>
              <a href="#" className="hover:text-blue-600 transition-colors uppercase">Contacto</a>
              <a href="#" className="hover:text-blue-600 transition-colors uppercase">Metodología</a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default App;
