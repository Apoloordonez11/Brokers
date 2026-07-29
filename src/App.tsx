import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from 'motion/react';
import {
  Clock,
  ShieldCheck,
  CheckCircle2,
  Phone,
  Zap,
  Award,
  ArrowRight,
  TrendingDown,
  ChevronRight,
  Sparkles,
  Users
} from 'lucide-react';

// Nombres y ciudades ecuatorianas para simular pruebas sociales realistas (CRO)
const ECU_CITIES = ["Quito", "Guayaquil", "Cuenca", "Manta", "Loja", "Ambato", "Machala", "Portoviejo", "Riobamba", "Ibarra", "Santo Domingo", "Salinas"];
const ECU_NAMES = ["Carlos M.", "María Elena G.", "Andrés S.", "Gabriela P.", "Fernando T.", "Diana C.", "José Luis B.", "Laura V.", "Santiago R.", "Patricia L.", "Xavier D.", "Paulina M."];

export default function App() {
  // Efecto de scroll interactivo en tiempo real para el sticky header (urgencia)
  const { scrollY } = useScroll();

  // El header se desplazará ligeramente hacia abajo en relación al scroll y ganará un efecto elástico redondeado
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
    ["0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)", "0 12px 20px -3px rgba(220, 38, 38, 0.25), 0 4px 12px -4px rgba(220, 38, 38, 0.15)"]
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

  // 2. Estado del Formulario
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [age, setAge] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; whatsapp?: string; age?: string }>({});

  // 3. Notificación de Actividad Reciente (Social Proof)
  const [showNotification, setShowNotification] = useState(false);
  const [recentLead, setRecentLead] = useState({ name: '', city: '', time: '' });

  useEffect(() => {
    // Mostrar primera notificación a los 3 segundos
    const initialTimeout = setTimeout(() => {
      triggerNotification();
    }, 3000);

    // Bucle periódico de notificaciones cada 18 segundos
    const interval = setInterval(() => {
      triggerNotification();
    }, 18000);

    return () => {
      clearTimeout(initialTimeout);
      clearInterval(interval);
    };
  }, []);

  const triggerNotification = () => {
    const randomName = ECU_NAMES[Math.floor(Math.random() * ECU_NAMES.length)];
    const randomCity = ECU_CITIES[Math.floor(Math.random() * ECU_CITIES.length)];
    const randomTime = Math.floor(Math.random() * 4) + 1; // 1 to 4 minutes ago

    setRecentLead({
      name: randomName,
      city: randomCity,
      time: `${randomTime} min`
    });
    setShowNotification(true);

    // Ocultar notificación tras 5 segundos
    setTimeout(() => {
      setShowNotification(false);
    }, 5500);
  };

  // 4. Guardar localmente y procesar conversión
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: typeof errors = {};

    // Validar nombre
    if (!name.trim()) {
      newErrors.name = 'Por favor ingresa tu nombre';
    } else if (name.trim().length < 3) {
      newErrors.name = 'El nombre debe tener al menos 3 caracteres';
    }

    // Validar WhatsApp (Formatos de Ecuador habituales: 0991234567, 0987654321, etc.)
    const cleanedWhatsApp = whatsapp.replace(/\D/g, '');
    if (!cleanedWhatsApp) {
      newErrors.whatsapp = 'Ingresa tu número de WhatsApp';
    } else if (cleanedWhatsApp.length < 9 || cleanedWhatsApp.length > 10) {
      newErrors.whatsapp = 'Ingresa un número válido de 9 o 10 dígitos';
    } else if (!cleanedWhatsApp.startsWith('09') && !cleanedWhatsApp.startsWith('9')) {
      newErrors.whatsapp = 'El número debe iniciar con 09 o 9';
    }

    // Validar edad
    const parsedAge = parseInt(age, 10);
    if (!age) {
      newErrors.age = 'Ingresa tu edad';
    } else if (isNaN(parsedAge) || parsedAge < 18 || parsedAge > 99) {
      newErrors.age = 'Edad requerida entre 18 y 99 años';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    // Simular procesamiento rápido de CRO
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);

      // Guardar lead en localStorage para persistencia y auditoría local
      const savedLeads = JSON.parse(localStorage.getItem('broker_ecuador_leads') || '[]');
      savedLeads.push({
        name: name.trim(),
        whatsapp: cleanedWhatsApp,
        age: parsedAge,
        date: new Date().toISOString()
      });
      localStorage.setItem('broker_ecuador_leads', JSON.stringify(savedLeads));
    }, 1200);
  };

  // 5. WhatsApp direct redirect string format
  const getWhatsAppLink = () => {
    const formattedNumber = whatsapp.startsWith('0') ? '593' + whatsapp.substring(1) : '593' + whatsapp;
    const message = `Hola! Acabo de solicitar mi comparativa de seguros médicos en la landing page. Mi nombre es ${name}, tengo ${age} años. ¡Deseo recibir mi asesoría gratuita e imparcial de inmediato!`;
    return `https://api.whatsapp.com/send?phone=${formattedNumber}&text=${encodeURIComponent(message)}`;
  };

  return (
    <div id="squeeze_page_container" className="min-h-screen bg-slate-50 flex flex-col justify-between font-sans selection:bg-orange-500 selection:text-white relative overflow-hidden text-slate-800">
      
      {/* 1. Barra de Urgencia Superior (Sticky Header) */}
      <header id="sticky_urgency_bar" className="sticky top-0 z-50 w-full flex justify-center p-2 pointer-events-none">
        <motion.div
          style={{
            y: headerY,
            scale: headerScale,
            borderRadius: headerRadius,
            boxShadow: headerShadow,
            paddingTop: headerPadding,
            paddingBottom: headerPadding,
          }}
          className="w-full max-w-7xl mx-auto px-4 bg-gradient-to-r from-red-600 to-orange-500 text-white flex items-center justify-center gap-1.5 sm:gap-2 text-center pointer-events-auto"
        >
          <Clock className="w-4 h-4 animate-pulse flex-shrink-0 text-white" />
          <span className="text-xs sm:text-sm font-semibold tracking-wide">
            ⏱️ Tu ventana para bloquear tarifas preferenciales expira en:{" "}
            <span className="font-mono bg-black/20 px-1.5 py-0.5 rounded text-yellow-300 font-bold tracking-wider inline-block min-w-[50px]">
              {formatTime(timeLeft)}
            </span>
          </span>
        </motion.div>
      </header>

      {/* 2. Contenedor Principal (Dividido en 2 columnas en Desktop, 1 columna en Móvil) */}
      <main id="main_squeeze_content" className="flex-1 flex items-center justify-center py-4 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center w-full">
          
          {/* Columna Izquierda: Copywriting de Alta Conversión */}
          <div id="column_left_copy" className="lg:col-span-7 space-y-3 sm:space-y-5 flex flex-col justify-center text-center lg:text-left">
            
            {/* Tag Broker Autorizado */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-700 text-xs font-semibold uppercase tracking-wider rounded-full border border-blue-100 self-center lg:self-start shadow-sm">
              <Award className="w-3.5 h-3.5 text-blue-600" />
              <span>Broker Autorizado Multimarca en Ecuador</span>
            </div>

            {/* Titular (H1) */}
            <h1 className="font-display text-2xl xs:text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 leading-[1.15]">
              Descubre el{" "}
              <span className="relative inline-block text-blue-600">
                Mejor Seguro Médico
                <span className="absolute left-0 bottom-1 w-full h-[6px] bg-blue-100 -z-10 rounded"></span>
              </span>{" "}
              en Ecuador{" "}
              <span className="text-orange-600 font-extrabold">
                sin Pagar de Más.
              </span>
            </h1>

            {/* Subtitular (H2) */}
            <h2 className="text-sm sm:text-base lg:text-lg text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto lg:mx-0">
              Comparamos todas las opciones del mercado por ti. Recibe una{" "}
              <strong className="text-slate-900 font-semibold">asesoría imparcial y gratuita</strong> por WhatsApp en menos de 15 minutos.
            </h2>

            {/* Pequeños Beneficios Rápidos en Línea (Sin añadir peso vertical en móvil, excelente para CRO) */}
            <div className="hidden sm:flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 pt-2 text-xs sm:text-sm font-medium text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                Ahorro promedio del 30%
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                Asesoría 100% Imparcial
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                Soporte en Reclamos 24/7
              </span>
            </div>

            {/* Micro widget de estadísticas para reforzar autoridad */}
            <div className="hidden lg:flex items-center gap-6 mt-4 pt-4 border-t border-slate-200/60 max-w-lg">
              <div className="flex -space-x-2">
                <div className="w-8 h-8 rounded-full bg-slate-300 border-2 border-white flex items-center justify-center text-[10px] font-bold text-slate-700">EC</div>
                <div className="w-8 h-8 rounded-full bg-blue-400 border-2 border-white flex items-center justify-center text-[10px] font-bold text-white">AM</div>
                <div className="w-8 h-8 rounded-full bg-teal-400 border-2 border-white flex items-center justify-center text-[10px] font-bold text-white">SP</div>
              </div>
              <div className="text-xs text-slate-500">
                <span className="font-bold text-slate-800">Más de 12,400 familias</span> ecuatorianas ya han optimizado su póliza este año.
              </div>
            </div>

          </div>

          {/* Columna Derecha: Formulario Squeeze Directo */}
          <div id="column_right_form" className="lg:col-span-5 w-full max-w-md mx-auto">
            <div className="bg-white p-4 xs:p-5 sm:p-6 lg:p-7 rounded-2xl shadow-xl border border-slate-100 relative overflow-hidden">
              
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
                    <div className="text-center mb-4">
                      <span className="bg-emerald-50 text-emerald-700 text-[10px] xs:text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider inline-flex items-center gap-1 border border-emerald-100">
                        <Sparkles className="w-3 h-3 text-emerald-500" />
                        Petición Prioritaria Activa
                      </span>
                      <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-1.5">
                        ¡Cotiza Gratis en 30 Segundos!
                      </h3>
                    </div>

                    <form onSubmit={handleFormSubmit} className="space-y-3.5">
                      {/* Campo: Nombre */}
                      <div>
                        <label htmlFor="input_name" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                          Tu Nombre Completo
                        </label>
                        <input
                          id="input_name"
                          type="text"
                          placeholder="Ej. Juan Pérez"
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value);
                            if (errors.name) setErrors(prev => ({ ...prev, name: undefined }));
                          }}
                          className={`w-full px-3.5 py-2 sm:py-2.5 rounded-lg border text-sm transition duration-150 outline-none focus:ring-2 ${
                            errors.name 
                              ? 'border-red-400 focus:ring-red-100 focus:border-red-500' 
                              : 'border-slate-200 focus:ring-blue-100 focus:border-blue-500'
                          }`}
                        />
                        {errors.name && (
                          <p className="text-red-500 text-[11px] font-medium mt-1 pl-1 flex items-center gap-1">
                            <span>⚠</span> {errors.name}
                          </p>
                        )}
                      </div>

                      {/* Campo: WhatsApp */}
                      <div>
                        <label htmlFor="input_whatsapp" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                          Tu Número de WhatsApp
                        </label>
                        <div className="relative">
                          <input
                            id="input_whatsapp"
                            type="tel"
                            placeholder="Ej. 0991234567"
                            value={whatsapp}
                            onChange={(e) => {
                              setWhatsapp(e.target.value);
                              if (errors.whatsapp) setErrors(prev => ({ ...prev, whatsapp: undefined }));
                            }}
                            className={`w-full px-3.5 py-2 sm:py-2.5 rounded-lg border text-sm transition duration-150 outline-none focus:ring-2 ${
                              errors.whatsapp 
                                ? 'border-red-400 focus:ring-red-100 focus:border-red-500' 
                                : 'border-slate-200 focus:ring-blue-100 focus:border-blue-500'
                            }`}
                          />
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1 pl-1">
                          Recibirás tu archivo comparativo PDF en esta línea.
                        </p>
                        {errors.whatsapp && (
                          <p className="text-red-500 text-[11px] font-medium mt-1 pl-1 flex items-center gap-1">
                            <span>⚠</span> {errors.whatsapp}
                          </p>
                        )}
                      </div>

                      {/* Campo: Edad */}
                      <div>
                        <label htmlFor="input_age" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                          Tu Edad (Años)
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
                            if (errors.age) setErrors(prev => ({ ...prev, age: undefined }));
                          }}
                          className={`w-full px-3.5 py-2 sm:py-2.5 rounded-lg border text-sm transition duration-150 outline-none focus:ring-2 ${
                            errors.age 
                              ? 'border-red-400 focus:ring-red-100 focus:border-red-500' 
                              : 'border-slate-200 focus:ring-blue-100 focus:border-blue-500'
                          }`}
                        />
                        {errors.age && (
                          <p className="text-red-500 text-[11px] font-medium mt-1 pl-1 flex items-center gap-1">
                            <span>⚠</span> {errors.age}
                          </p>
                        )}
                      </div>

                      {/* Botón CTA Directo */}
                      <button
                        id="submit_cta_button"
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full mt-2 py-3 px-5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-extrabold rounded-xl shadow-lg hover:shadow-emerald-200 transition-all duration-150 flex items-center justify-center gap-2 text-sm sm:text-base cursor-pointer tracking-wide active:scale-[0.98] disabled:opacity-75 disabled:pointer-events-none"
                      >
                        {isSubmitting ? (
                          <div className="flex items-center gap-2">
                            <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                            <span>Procesando ofertas...</span>
                          </div>
                        ) : (
                          <>
                            <span>Quiero Mi Comparativa Gratis Ahora</span>
                            <Zap className="w-4 h-4 fill-current text-yellow-300 flex-shrink-0 animate-bounce" />
                          </>
                        )}
                      </button>

                      {/* Texto de seguridad */}
                      <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 pt-1 text-center">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                        <span>🔒 Tus datos están seguros. Servicio 100% gratuito e imparcial.</span>
                      </div>
                    </form>
                  </motion.div>
                ) : (
                  // Estado de Éxito Inmediato (CRO Pro)
                  <motion.div
                    key="success_state"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 20 }}
                    className="text-center py-4 space-y-4"
                  >
                    <div className="w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600 shadow-inner">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="text-xl font-bold text-slate-900">
                        ¡Registro Exitoso, {name.split(' ')[0]}! 🚀
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 px-2 leading-relaxed">
                        Hemos procesado tu perfil con éxito. Para agilizar la entrega de tu comparativa gratuita de las 6 aseguradoras líderes, inicia el contacto directo por WhatsApp ahora:
                      </p>
                    </div>

                    {/* Estimación de ahorro personalizada para potenciar clics */}
                    <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-100/60 flex items-center justify-center gap-3 max-w-sm mx-auto">
                      <TrendingDown className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                      <div className="text-left">
                        <span className="block text-[10px] uppercase font-bold tracking-wide text-emerald-700">Ahorro Estimado para {age} años</span>
                        <span className="text-xs text-slate-700 font-medium">Podríamos reducir tu prima de salud hasta un <strong className="text-emerald-600 font-bold">35% mensual</strong>.</span>
                      </div>
                    </div>

                    {/* Botón WhatsApp de Conversión directa */}
                    <a
                      id="whatsapp_direct_action"
                      href={getWhatsAppLink()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold rounded-xl shadow-lg shadow-emerald-200 transition-all text-sm sm:text-base tracking-wide"
                    >
                      <Phone className="w-4 h-4 fill-current text-white flex-shrink-0" />
                      <span>Iniciar Chat de Asesoría en WhatsApp</span>
                      <ChevronRight className="w-4 h-4" />
                    </a>

                    {/* Botón de reinicio por si desea consultar otra edad */}
                    <button
                      id="reset_form_button"
                      onClick={() => {
                        setIsSuccess(false);
                        setName('');
                        setWhatsapp('');
                        setAge('');
                      }}
                      className="text-xs text-slate-400 hover:text-slate-600 underline font-medium cursor-pointer transition"
                    >
                      Realizar otra simulación gratis
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

        </div>
      </main>

      {/* 3. Banda de Autoridad (Parte inferior de la pantalla) */}
      <footer id="authority_logos_bar" className="bg-white/80 backdrop-blur-md border-t border-slate-200/50 py-3 sm:py-4 px-4 w-full">
        <div className="max-w-7xl mx-auto space-y-2 sm:space-y-3">
          <p className="text-[10px] xs:text-xs text-slate-400 font-semibold tracking-wider text-center uppercase">
            Trabajamos con las aseguradoras líderes de Ecuador:
          </p>
          
          {/* Fila visual de logos simulados elegantes */}
          <div className="flex flex-wrap items-center justify-center gap-2 xs:gap-3 sm:gap-6">
            <div className="px-2.5 py-1 rounded bg-slate-100/60 border border-slate-200/40 text-[10px] xs:text-xs font-black tracking-wider text-blue-600/70 hover:text-blue-600 hover:bg-slate-100 transition-all cursor-default">
              SALUDSA
            </div>
            <div className="px-2.5 py-1 rounded bg-slate-100/60 border border-slate-200/40 text-[10px] xs:text-xs font-black tracking-wider text-teal-600/70 hover:text-teal-600 hover:bg-slate-100 transition-all cursor-default">
              HUMANA
            </div>
            <div className="px-2.5 py-1 rounded bg-slate-100/60 border border-slate-200/40 text-[10px] xs:text-xs font-black tracking-wider text-sky-800/70 hover:text-sky-800 hover:bg-slate-100 transition-all cursor-default">
              BUPA
            </div>
            <div className="px-2.5 py-1 rounded bg-slate-100/60 border border-slate-200/40 text-[10px] xs:text-xs font-black tracking-wider text-rose-800/70 hover:text-rose-800 hover:bg-slate-100 transition-all cursor-default">
              BMI
            </div>
            <div className="px-2.5 py-1 rounded bg-slate-100/60 border border-slate-200/40 text-[10px] xs:text-xs font-black tracking-wider text-indigo-700/70 hover:text-indigo-700 hover:bg-slate-100 transition-all cursor-default">
              ECUASANITAS
            </div>
            <div className="px-2.5 py-1 rounded bg-slate-100/60 border border-slate-200/40 text-[10px] xs:text-xs font-black tracking-wider text-cyan-600/70 hover:text-cyan-600 hover:bg-slate-100 transition-all cursor-default">
              CONFIAMED
            </div>
          </div>
        </div>
      </footer>

      {/* 4. Notificaciones dinámicas de prueba social (Social Proof Ticker en la esquina) */}
      <div className="fixed bottom-16 sm:bottom-20 left-4 z-40">
        <AnimatePresence>
          {showNotification && (
            <motion.div
              initial={{ opacity: 0, x: -100, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -100, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 120, damping: 15 }}
              className="bg-white/95 backdrop-blur-sm px-3.5 py-2.5 rounded-xl shadow-xl border border-slate-100 flex items-center gap-3 max-w-[280px] xs:max-w-xs cursor-default pointer-events-none"
            >
              <div className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-500 flex-shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div className="text-left">
                <p className="text-[11px] font-semibold text-slate-800 leading-tight">
                  {recentLead.name} de {recentLead.city}
                </p>
                <p className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                  Solicitó su cotización comparativa hace {recentLead.time}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
