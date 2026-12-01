import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from 'motion/react';
import {
  Clock,
  ShieldCheck,
  CheckCircle2,
  Phone,
  Zap,
  Award,
  TrendingDown,
  ChevronRight,
  ChevronDown,
  Sparkles,
  Users,
  MapPin
} from 'lucide-react';

// ============================================================================
// CONFIGURACIÓN DE WHATSAPP DEL ASESOR - LEGADO SEGURO
// Reemplaza este número por el WhatsApp oficial del asesor (código país 593 + número)
// ============================================================================
const ASESOR_WHATSAPP = '593963110244';

const OBJECTIVE_OPTIONS = [
  'Seguro Médico (Nacional / Internacional)',
  'Seguro de Vida y Protección Familiar',
  'Plan de Ahorro y Construcción de Patrimonio',
  'Asesoría Integral (Salud + Vida/Ahorro)'
] as const;

const COVERAGE_OPTIONS = [
  'Solo para mí',
  'Pareja / Familia',
  'Empresa / Equipo'
] as const;

const CITY_OPTIONS = [
  'Quito',
  'Guayaquil',
  'Cuenca',
  'Otras ciudades'
] as const;

// Nombres y ciudades ecuatorianas para pruebas sociales realistas (CRO)
const ECU_CITIES = [
  'Quito',
  'Guayaquil',
  'Cuenca',
  'Manta',
  'Loja',
  'Ambato',
  'Machala',
  'Portoviejo',
  'Riobamba',
  'Ibarra',
  'Santo Domingo',
  'Salinas'
];

const ECU_NAMES = [
  'Carlos M.',
  'María Elena G.',
  'Andrés S.',
  'Gabriela P.',
  'Fernando T.',
  'Diana C.',
  'José Luis B.',
  'Laura V.',
  'Santiago R.',
  'Patricia L.',
  'Xavier D.',
  'Paulina M.'
];

export default function App() {
  // Efecto de scroll interactivo en tiempo real para el sticky header (urgencia)
  const { scrollY } = useScroll();

  // El header se desplaza ligeramente hacia abajo en relación al scroll y gana un efecto elástico redondeado
  const headerY = useSpring(useTransform(scrollY, [0, 200], [0, 10]), {
    stiffness: 140,
    damping: 18
  });

  const headerScale = useSpring(useTransform(scrollY, [0, 200], [1, 0.94]), {
    stiffness: 140,
    damping: 18
  });

  const headerRadius = useSpring(useTransform(scrollY, [0, 200], [0, 99]), {
    stiffness: 140,
    damping: 18
  });

  const headerPadding = useSpring(useTransform(scrollY, [0, 200], [8, 11]), {
    stiffness: 140,
    damping: 18
  });

  const headerShadow = useTransform(
    scrollY,
    [0, 80],
    [
      '0 4px 10px -2px rgba(5, 27, 58, 0.16), 0 2px 4px -1px rgba(5, 27, 58, 0.08)',
      '0 14px 28px -4px rgba(5, 27, 58, 0.30), 0 4px 12px -4px rgba(212, 175, 55, 0.22)'
    ]
  );

  // 1. Contador de 5 minutos (300 segundos)
  const [timeLeft, setTimeLeft] = useState(300);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // 2. Estado del Formulario Calificador de Leads
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [age, setAge] = useState('');
  const [goal, setGoal] = useState<string>(OBJECTIVE_OPTIONS[0]);
  const [coverage, setCoverage] = useState<string>(COVERAGE_OPTIONS[0]);
  const [city, setCity] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; whatsapp?: string; age?: string }>({});

  // 3. Notificación de Actividad Reciente (Social Proof)
  const [showNotification, setShowNotification] = useState(false);
  const [recentLead, setRecentLead] = useState({ name: '', city: '', time: '' });

  useEffect(() => {
    const triggerNotification = () => {
      const randomName = ECU_NAMES[Math.floor(Math.random() * ECU_NAMES.length)];
      const randomCity = ECU_CITIES[Math.floor(Math.random() * ECU_CITIES.length)];
      const randomTime = Math.floor(Math.random() * 4) + 1;

      setRecentLead({
        name: randomName,
        city: randomCity,
        time: `${randomTime} min`
      });
      setShowNotification(true);

      setTimeout(() => {
        setShowNotification(false);
      }, 5500);
    };

    const initialTimeout = setTimeout(triggerNotification, 3000);
    const interval = setInterval(triggerNotification, 18000);

    return () => {
      clearTimeout(initialTimeout);
      clearInterval(interval);
    };
  }, []);

  // 4. Construcción dinámica del mensaje estructurado de WhatsApp con perfil completo del lead
  const buildWhatsAppUrl = (params: {
    leadName: string;
    leadAge: string | number;
    leadWhatsapp: string;
    leadGoal: string;
    leadCoverage: string;
    leadCity: string;
  }) => {
    const message = [
      'Hola, equipo de *Legado Seguro* 🛡️. Acabo de completar mi perfil para recibir una comparativa personalizada:',
      `• Nombre: ${params.leadName}`,
      `• Edad: ${params.leadAge} años`,
      `• WhatsApp: ${params.leadWhatsapp}`,
      `• Objetivo: ${params.leadGoal}`,
      `• Cobertura: ${params.leadCoverage}`,
      `• Ciudad: ${params.leadCity || 'Por confirmar'}`,
      'Quedo atento/a a mi asesoría gratuita.'
    ].join('\n');

    return `https://wa.me/${ASESOR_WHATSAPP}?text=${encodeURIComponent(message)}`;
  };

  // 5. Validación, almacenamiento local, redirección automática y confirmación de éxito
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: typeof errors = {};

    const trimmedName = name.trim();
    if (!trimmedName) {
      newErrors.name = 'Por favor ingresa tu nombre completo';
    } else if (trimmedName.length < 3) {
      newErrors.name = 'El nombre debe tener al menos 3 caracteres';
    }

    // Validar WhatsApp formato Ecuador (09... o 9..., 9 a 10 dígitos)
    const cleanedWhatsApp = whatsapp.replace(/\D/g, '');
    const isValidEcuadorMobile =
      (cleanedWhatsApp.length === 10 && cleanedWhatsApp.startsWith('09')) ||
      (cleanedWhatsApp.length === 9 && cleanedWhatsApp.startsWith('9'));

    if (!cleanedWhatsApp) {
      newErrors.whatsapp = 'Ingresa tu número de WhatsApp';
    } else if (!isValidEcuadorMobile) {
      newErrors.whatsapp = 'Ingresa un celular válido (ej. 0991234567)';
    }

    // Validar edad (18 a 99 años)
    const parsedAge = parseInt(age, 10);
    if (!age) {
      newErrors.age = 'Ingresa tu edad';
    } else if (isNaN(parsedAge) || parsedAge < 18 || parsedAge > 99) {
      newErrors.age = 'Entre 18 y 99 años';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    const resolvedCity = city || 'Por confirmar';

    // Guardar lead calificado en localStorage
    const savedLeads = JSON.parse(localStorage.getItem('legado_seguro_leads') || '[]');
    savedLeads.push({
      name: trimmedName,
      whatsapp: cleanedWhatsApp,
      age: parsedAge,
      goal,
      coverage,
      city: resolvedCity,
      date: new Date().toISOString()
    });
    localStorage.setItem('legado_seguro_leads', JSON.stringify(savedLeads));

    // Redirección automática inmediata a WhatsApp dentro del gesto del usuario
    const whatsappUrl = buildWhatsAppUrl({
      leadName: trimmedName,
      leadAge: parsedAge,
      leadWhatsapp: cleanedWhatsApp,
      leadGoal: goal,
      leadCoverage: coverage,
      leadCity: resolvedCity
    });
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
    }, 600);
  };

  const currentWhatsAppUrl = buildWhatsAppUrl({
    leadName: name.trim(),
    leadAge: age,
    leadWhatsapp: whatsapp.replace(/\D/g, '') || whatsapp.trim(),
    leadGoal: goal,
    leadCoverage: coverage,
    leadCity: city || 'Por confirmar'
  });

  return (
    <div
      id="squeeze_page_container"
      className="min-h-screen bg-[#F8FAFC] flex flex-col justify-between font-sans selection:bg-[#D4AF37] selection:text-[#051B3A] relative overflow-hidden text-[#051B3A]"
    >
      {/* 1. Barra de Urgencia Superior (Sticky Header con animación elástica en tiempo real) */}
      <header id="sticky_urgency_bar" className="sticky top-0 z-50 w-full flex justify-center p-2 pointer-events-none">
        <motion.div
          style={{
            y: headerY,
            scale: headerScale,
            borderRadius: headerRadius,
            boxShadow: headerShadow,
            paddingTop: headerPadding,
            paddingBottom: headerPadding
          }}
          className="w-full max-w-7xl mx-auto px-4 bg-gradient-to-r from-[#051B3A] to-[#0A2956] border border-[#D4AF37]/30 text-white flex items-center justify-center gap-1.5 sm:gap-2 text-center pointer-events-auto"
        >
          <Clock className="w-4 h-4 animate-pulse flex-shrink-0 text-[#D4AF37]" />
          <span className="text-xs sm:text-sm font-medium tracking-wide">
            Tu ventana para bloquear tarifas preferenciales expira en:{' '}
            <span className="font-mono bg-[#051B3A] border border-[#D4AF37]/50 px-2 py-0.5 rounded text-[#D4AF37] font-bold tracking-wider inline-block min-w-[54px]">
              {formatTime(timeLeft)}
            </span>
          </span>
        </motion.div>
      </header>

      {/* 2. Contenedor Principal (2 columnas en Desktop, 1 columna en Móvil, Above the Fold) */}
      <main id="main_squeeze_content" className="flex-1 flex items-center justify-center py-2.5 sm:py-4 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-center w-full">
          
          {/* Columna Izquierda: Membrete de Marca + Copywriting de Alta Conversión */}
          <div id="column_left_copy" className="lg:col-span-6 space-y-2.5 sm:space-y-4 flex flex-col justify-center text-center lg:text-left">
            
            {/* Membrete / Cabecera Corporativa Legado Seguro */}
            <div className="flex flex-col items-center lg:items-start pb-0.5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#051B3A] border border-[#D4AF37]/60 flex items-center justify-center shadow-sm flex-shrink-0">
                  <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
                </div>
                <span className="font-serif text-lg sm:text-2xl font-bold tracking-[0.14em] text-[#051B3A] uppercase">
                  LEGADO SEGURO
                </span>
              </div>
              <p className="text-xs sm:text-sm font-medium italic text-[#C19A2E] mt-1 tracking-wide">
                Protege tu presente. Construye tu futuro.
              </p>
              <div className="w-16 h-0.5 bg-gradient-to-r from-[#D4AF37] to-[#B58E2A] mt-2 rounded-full opacity-80" />
            </div>

            {/* Tag Broker Autorizado */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#051B3A]/5 text-[#051B3A] text-[11px] sm:text-xs font-semibold uppercase tracking-wider rounded-full border border-[#051B3A]/15 self-center lg:self-start shadow-xs">
              <Award className="w-3.5 h-3.5 text-[#C19A2E]" />
              <span>Broker Autorizado Multimarca en Ecuador</span>
            </div>

            {/* Titular (H1) */}
            <h1 className="font-display text-2xl xs:text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-[#051B3A] leading-[1.12]">
              Descubre el{' '}
              <span className="relative inline-block text-[#051B3A]">
                Mejor Seguro Médico
                <span className="absolute left-0 bottom-0.5 w-full h-[6px] bg-[#D4AF37]/35 -z-10 rounded-xs" />
              </span>{' '}
              en Ecuador{' '}
              <span className="text-[#B58E2A] font-extrabold">
                sin Pagar de Más.
              </span>
            </h1>

            {/* Subtitular (H2) */}
            <h2 className="text-sm sm:text-base lg:text-lg text-slate-600 leading-relaxed font-normal max-w-xl mx-auto lg:mx-0">
              Comparamos todas las opciones del mercado por ti. Recibe una{' '}
              <strong className="text-[#051B3A] font-semibold">asesoría imparcial y gratuita</strong> por WhatsApp en menos de 15 minutos.
            </h2>

            {/* Beneficios Rápidos en Línea */}
            <div className="hidden sm:flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 pt-1 text-xs sm:text-sm font-medium text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#D4AF37]" />
                Ahorro promedio del 30%
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#D4AF37]" />
                Asesoría 100% Imparcial
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#D4AF37]" />
                Soporte en Reclamos 24/7
              </span>
            </div>

            {/* Micro widget de estadísticas para reforzar autoridad */}
            <div className="hidden lg:flex items-center gap-5 mt-2 pt-4 border-t border-[#051B3A]/10 max-w-lg">
              <div className="flex -space-x-2">
                <div className="w-8 h-8 rounded-full bg-[#051B3A] border-2 border-white flex items-center justify-center text-[10px] font-bold text-[#D4AF37]">
                  EC
                </div>
                <div className="w-8 h-8 rounded-full bg-[#0A2956] border-2 border-white flex items-center justify-center text-[10px] font-bold text-white">
                  AM
                </div>
                <div className="w-8 h-8 rounded-full bg-[#B58E2A] border-2 border-white flex items-center justify-center text-[10px] font-bold text-[#051B3A]">
                  LS
                </div>
              </div>
              <div className="text-xs text-slate-600">
                <span className="font-bold text-[#051B3A]">Más de 12,400 familias</span> ecuatorianas ya han optimizado su póliza este año.
              </div>
            </div>
          </div>

          {/* Columna Derecha: Formulario Calificador de Leads Compacto */}
          <div id="column_right_form" className="lg:col-span-6 w-full max-w-lg mx-auto">
            <div className="bg-white p-4 sm:p-5 lg:p-6 rounded-2xl shadow-[0_20px_45px_-12px_rgba(5,27,58,0.12)] border border-[#051B3A]/15 relative overflow-hidden">
              {/* Acento dorado superior */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#D4AF37] via-[#C19A2E] to-[#B58E2A]" />

              <AnimatePresence mode="wait">
                {!isSuccess ? (
                  <motion.div
                    key="form_state"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.25 }}
                  >
                    {/* Encabezado del Formulario */}
                    <div className="text-center mb-3">
                      <span className="bg-[#051B3A]/5 text-[#051B3A] text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider inline-flex items-center gap-1 border border-[#D4AF37]/40">
                        <Sparkles className="w-3 h-3 text-[#C19A2E]" />
                        Asesoría Personalizada Prioritaria
                      </span>
                      <h3 className="text-base sm:text-lg font-bold text-[#051B3A] mt-1">
                        Completa tu Perfil en 30 Segundos
                      </h3>
                    </div>

                    <form onSubmit={handleFormSubmit} noValidate className="space-y-2.5">
                      {/* 1. Nombre Completo */}
                      <div>
                        <label htmlFor="input_name" className="block text-[11px] font-semibold text-[#051B3A] uppercase tracking-wider mb-1">
                          Tu Nombre Completo *
                        </label>
                        <input
                          id="input_name"
                          type="text"
                          placeholder="Ej. Juan Pérez"
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value);
                            if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                          }}
                          className={`w-full px-3 py-2 rounded-lg border text-sm text-[#051B3A] bg-white transition duration-150 outline-none focus:ring-2 ${
                            errors.name
                              ? 'border-[#B58E2A] bg-[#D4AF37]/5 focus:ring-[#D4AF37]/25 focus:border-[#B58E2A]'
                              : 'border-[#051B3A]/20 focus:ring-[#051B3A]/15 focus:border-[#051B3A]'
                          }`}
                        />
                        {errors.name && (
                          <p className="text-[#9A6E14] text-[11px] font-semibold mt-0.5 pl-1 flex items-center gap-1">
                            <span>⚠</span> {errors.name}
                          </p>
                        )}
                      </div>

                      {/* 2 y 3. WhatsApp + Edad en fila compacta */}
                      <div className="grid grid-cols-12 gap-2.5">
                        <div className="col-span-7 sm:col-span-8">
                          <label htmlFor="input_whatsapp" className="block text-[11px] font-semibold text-[#051B3A] uppercase tracking-wider mb-1">
                            Tu WhatsApp *
                          </label>
                          <input
                            id="input_whatsapp"
                            type="tel"
                            placeholder="Ej. 0991234567"
                            value={whatsapp}
                            onChange={(e) => {
                              setWhatsapp(e.target.value);
                              if (errors.whatsapp) setErrors((prev) => ({ ...prev, whatsapp: undefined }));
                            }}
                            className={`w-full px-3 py-2 rounded-lg border text-sm text-[#051B3A] bg-white transition duration-150 outline-none focus:ring-2 ${
                              errors.whatsapp
                                ? 'border-[#B58E2A] bg-[#D4AF37]/5 focus:ring-[#D4AF37]/25 focus:border-[#B58E2A]'
                                : 'border-[#051B3A]/20 focus:ring-[#051B3A]/15 focus:border-[#051B3A]'
                            }`}
                          />
                          {errors.whatsapp && (
                            <p className="text-[#9A6E14] text-[10px] font-semibold mt-0.5 pl-0.5 leading-tight">
                              ⚠ {errors.whatsapp}
                            </p>
                          )}
                        </div>

                        <div className="col-span-5 sm:col-span-4">
                          <label htmlFor="input_age" className="block text-[11px] font-semibold text-[#051B3A] uppercase tracking-wider mb-1">
                            Tu Edad *
                          </label>
                          <input
                            id="input_age"
                            type="number"
                            placeholder="Ej. 35"
                            min="18"
                            max="99"
                            value={age}
                            onChange={(e) => {
                              setAge(e.target.value);
                              if (errors.age) setErrors((prev) => ({ ...prev, age: undefined }));
                            }}
                            className={`w-full px-3 py-2 rounded-lg border text-sm text-[#051B3A] bg-white transition duration-150 outline-none focus:ring-2 ${
                              errors.age
                                ? 'border-[#B58E2A] bg-[#D4AF37]/5 focus:ring-[#D4AF37]/25 focus:border-[#B58E2A]'
                                : 'border-[#051B3A]/20 focus:ring-[#051B3A]/15 focus:border-[#051B3A]'
                            }`}
                          />
                          {errors.age && (
                            <p className="text-[#9A6E14] text-[10px] font-semibold mt-0.5 pl-0.5 leading-tight">
                              ⚠ {errors.age}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* 4. Objetivo Principal de Asesoría */}
                      <div>
                        <label htmlFor="select_goal" className="block text-[11px] font-semibold text-[#051B3A] uppercase tracking-wider mb-1">
                          Objetivo Principal de Asesoría
                        </label>
                        <div className="relative">
                          <select
                            id="select_goal"
                            value={goal}
                            onChange={(e) => setGoal(e.target.value)}
                            className="w-full appearance-none px-3 py-2 pr-8 rounded-lg border border-[#051B3A]/20 focus:ring-2 focus:ring-[#051B3A]/15 focus:border-[#051B3A] text-xs sm:text-sm font-medium text-[#051B3A] bg-white transition duration-150 outline-none cursor-pointer"
                          >
                            {OBJECTIVE_OPTIONS.map((option) => (
                              <option key={option} value={option}>
                                {option}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="w-4 h-4 text-[#C19A2E] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                      </div>

                      {/* 5. Cobertura para (Selector compacto en 1 fila) */}
                      <div>
                        <span className="block text-[11px] font-semibold text-[#051B3A] uppercase tracking-wider mb-1">
                          Cobertura para:
                        </span>
                        <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Cobertura para">
                          {COVERAGE_OPTIONS.map((option) => {
                            const isSelected = coverage === option;
                            return (
                              <button
                                key={option}
                                type="button"
                                onClick={() => setCoverage(option)}
                                className={`py-1.5 px-2 rounded-lg border text-[11px] sm:text-xs font-semibold transition-all duration-150 cursor-pointer text-center leading-tight ${
                                  isSelected
                                    ? 'bg-[#051B3A] text-[#D4AF37] border-[#051B3A] shadow-xs'
                                    : 'bg-[#F8FAFC] text-[#051B3A]/80 border-[#051B3A]/15 hover:border-[#051B3A]/40 hover:bg-white'
                                }`}
                              >
                                {option}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* 6. Ciudad en Ecuador (Selector rápido opcional) */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="flex items-center gap-1 text-[11px] font-semibold text-[#051B3A] uppercase tracking-wider">
                            <MapPin className="w-3 h-3 text-[#C19A2E]" />
                            Ciudad en Ecuador <span className="text-slate-400 font-normal lowercase">(opcional)</span>
                          </span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5" role="group" aria-label="Ciudad en Ecuador">
                          {CITY_OPTIONS.map((option) => {
                            const isSelected = city === option;
                            return (
                              <button
                                key={option}
                                type="button"
                                onClick={() => setCity(isSelected ? '' : option)}
                                className={`py-1.5 px-2 rounded-lg border text-[11px] font-semibold transition-all duration-150 cursor-pointer text-center truncate ${
                                  isSelected
                                    ? 'bg-[#051B3A] text-[#D4AF37] border-[#051B3A] shadow-xs'
                                    : 'bg-[#F8FAFC] text-[#051B3A]/75 border-[#051B3A]/15 hover:border-[#051B3A]/40 hover:bg-white'
                                }`}
                              >
                                {option}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Botón CTA Dorado Metálico */}
                      <button
                        id="submit_cta_button"
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full mt-1.5 py-2.5 sm:py-3 px-5 bg-gradient-to-r from-[#D4AF37] to-[#B58E2A] hover:from-[#C19A2E] hover:to-[#B58E2A] text-[#051B3A] font-extrabold rounded-xl shadow-[0_10px_25px_-5px_rgba(212,175,55,0.45)] hover:shadow-[0_14px_28px_-5px_rgba(193,154,46,0.55)] transition-all duration-150 flex items-center justify-center gap-2 text-sm sm:text-base cursor-pointer tracking-wide active:scale-[0.98] disabled:opacity-75 disabled:pointer-events-none"
                      >
                        {isSubmitting ? (
                          <div className="flex items-center gap-2">
                            <svg className="animate-spin h-5 w-5 text-[#051B3A]" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                              <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                              />
                            </svg>
                            <span>Conectando con tu asesor...</span>
                          </div>
                        ) : (
                          <>
                            <span>Quiero Mi Comparativa Gratis Ahora</span>
                            <Zap className="w-4 h-4 fill-current text-[#051B3A] flex-shrink-0" />
                          </>
                        )}
                      </button>

                      {/* Texto de seguridad */}
                      <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 pt-0.5 text-center">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#C19A2E] flex-shrink-0" />
                        <span>Tus datos están protegidos. Servicio 100% gratuito e imparcial.</span>
                      </div>
                    </form>
                  </motion.div>
                ) : (
                  // Estado de Éxito Inmediato + Resumen + Botón Respaldo WhatsApp
                  <motion.div
                    key="success_state"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                    className="text-center py-3 space-y-3.5"
                  >
                    <div className="w-13 h-13 bg-[#051B3A] border-2 border-[#D4AF37] rounded-full flex items-center justify-center mx-auto text-[#D4AF37] shadow-md">
                      <CheckCircle2 className="w-7 h-7" />
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-lg sm:text-xl font-bold text-[#051B3A]">
                        ¡Perfil Recibido, {name.trim().split(' ')[0]}!
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 px-1 leading-relaxed">
                        Abrimos tu chat personalizado con un asesor de <strong className="text-[#051B3A]">Legado Seguro</strong>. Si no se abrió automáticamente, usa el botón dorado:
                      </p>
                    </div>

                    {/* Resumen compacto del perfil enviado */}
                    <div className="bg-[#F8FAFC] rounded-xl p-3 border border-[#051B3A]/15 text-left space-y-1.5">
                      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#051B3A]">
                        <TrendingDown className="w-4 h-4 text-[#C19A2E] flex-shrink-0" />
                        <span>Resumen de tu Asesoría ({age} años)</span>
                      </div>
                      <p className="text-xs text-slate-600 leading-snug">
                        <strong className="text-[#051B3A]">Objetivo:</strong> {goal}
                      </p>
                      <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-slate-600">
                        <span>
                          <strong className="text-[#051B3A]">Cobertura:</strong> {coverage}
                        </span>
                        <span>
                          <strong className="text-[#051B3A]">Ciudad:</strong> {city || 'Por confirmar'}
                        </span>
                      </div>
                    </div>

                    {/* Botón Dorado WhatsApp de Respaldo / Conversión directa */}
                    <a
                      id="whatsapp_direct_action"
                      href={currentWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 bg-gradient-to-r from-[#D4AF37] to-[#B58E2A] hover:from-[#C19A2E] hover:to-[#B58E2A] text-[#051B3A] font-extrabold rounded-xl shadow-[0_10px_25px_-5px_rgba(212,175,55,0.45)] hover:shadow-[0_14px_28px_-5px_rgba(193,154,46,0.55)] transition-all text-sm sm:text-base tracking-wide"
                    >
                      <Phone className="w-4 h-4 fill-current text-[#051B3A] flex-shrink-0" />
                      <span>Iniciar Chat de Asesoría en WhatsApp</span>
                      <ChevronRight className="w-4 h-4" />
                    </a>

                    {/* Botón de reinicio */}
                    <button
                      id="reset_form_button"
                      onClick={() => {
                        setIsSuccess(false);
                        setName('');
                        setWhatsapp('');
                        setAge('');
                        setGoal(OBJECTIVE_OPTIONS[0]);
                        setCoverage(COVERAGE_OPTIONS[0]);
                        setCity('');
                      }}
                      className="text-xs text-slate-500 hover:text-[#051B3A] underline font-medium cursor-pointer transition"
                    >
                      Realizar otra cotización gratis
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </main>

      {/* 3. Banda de Autoridad (Parte inferior de la pantalla) */}
      <footer id="authority_logos_bar" className="bg-white/95 backdrop-blur-md border-t border-[#051B3A]/10 py-2.5 sm:py-3 px-4 w-full">
        <div className="max-w-7xl mx-auto space-y-1.5">
          <p className="text-[10px] xs:text-xs text-[#051B3A]/70 font-semibold tracking-wider text-center uppercase">
            Trabajamos con las aseguradoras líderes de Ecuador:
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2 xs:gap-3 sm:gap-5">
            {['SALUDSA', 'HUMANA', 'BUPA', 'BMI', 'ECUASANITAS', 'CONFIAMED'].map((insurer) => (
              <div
                key={insurer}
                className="px-2.5 py-1 rounded bg-[#F8FAFC] border border-[#051B3A]/12 hover:border-[#D4AF37]/60 text-[10px] xs:text-xs font-black tracking-wider text-[#051B3A]/75 hover:text-[#051B3A] transition-all cursor-default"
              >
                {insurer}
              </div>
            ))}
          </div>
        </div>
      </footer>

      {/* 4. Notificaciones dinámicas de prueba social (Paleta Azul Marino y Dorado) */}
      <div className="fixed bottom-16 sm:bottom-20 left-4 z-40">
        <AnimatePresence>
          {showNotification && (
            <motion.div
              initial={{ opacity: 0, x: -100, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -100, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 120, damping: 15 }}
              className="bg-white/95 backdrop-blur-sm px-3.5 py-2.5 rounded-xl shadow-[0_12px_30px_-8px_rgba(5,27,58,0.20)] border border-[#051B3A]/15 border-l-4 border-l-[#D4AF37] flex items-center gap-3 max-w-[280px] xs:max-w-xs cursor-default pointer-events-none"
            >
              <div className="w-8 h-8 rounded-full bg-[#051B3A] border border-[#D4AF37]/60 flex items-center justify-center text-[#D4AF37] flex-shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div className="text-left">
                <p className="text-[11px] font-bold text-[#051B3A] leading-tight">
                  {recentLead.name} de {recentLead.city}
                </p>
                <p className="text-[10px] text-slate-600 mt-0.5 leading-snug">
                  Solicitó su asesoría en <span className="font-semibold text-[#051B3A]">Legado Seguro</span> hace {recentLead.time}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
