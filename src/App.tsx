import React, { useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  Phone,
  ChevronRight,
  ChevronDown,
  MapPin,
  ArrowRight,
  Globe,
  X
} from 'lucide-react';

// ============================================================================
// CONFIGURACIÓN DE DATOS REALES — LEGADO SEGURO
// Reemplaza estos valores con los datos oficiales de tu operación antes de publicar.
// ============================================================================
const ASESOR_WHATSAPP = '593963110244'; // Número WhatsApp destino sin "+" (código país + número)
const LEAD_WEBHOOK_URL = ''; // Opcional: URL de webhook / CRM (Make, Zapier, API propia) para guardar leads
const SCVS_CREDENTIAL = 'SCVS-CRED-0000'; // Reemplazar con tu credencial oficial de la SCVS
const COMPANY_RUC = '0999999999001'; // Reemplazar con el RUC oficial
const COMPANY_LEGAL_NAME = 'Legado Seguro Asesores de Seguros S.A.'; // Reemplazar con tu razón social registrada

type ResidenceCondition =
  | 'Resido en Ecuador'
  | 'Residente Americano'
  | 'No Residente / En EE. UU.';

type ForeignNationalDetail =
  | 'Con visa vigente'
  | 'Con ITIN'
  | 'Sin estatus definido';

interface ObjectiveOption {
  value: string;
  helper: string;
  defaultResidence?: ResidenceCondition;
}

const OBJECTIVE_OPTIONS: readonly ObjectiveOption[] = [
  {
    value: 'Seguro Médico (Nacional / Internacional)',
    helper: 'Comparamos planes hospitalarios nacionales e internacionales entre aseguradoras líderes.'
  },
  {
    value: 'Pólizas de Vida y Protección Familiar',
    helper: 'Calculamos cobertura de vida y respaldo financiero acorde a tu edad y familia.'
  },
  {
    value: 'Planes de Ahorro y Vida Indexados (Residentes Americanos)',
    helper: 'Estrategias de ahorro indexado (IUL) y protección patrimonial para residentes en EE. UU.',
    defaultResidence: 'Residente Americano'
  },
  {
    value: 'Programa Foreign National (Extranjeros en EE. UU. / No Residentes)',
    helper: 'Evaluación especial para extranjeros en EE. UU. con visa, ITIN o sin estatus definido.',
    defaultResidence: 'No Residente / En EE. UU.'
  },
  {
    value: 'Asesoría Integral',
    helper: 'Combinamos Seguro Médico, Vida y Ahorro según tu país de residencia y objetivos.'
  }
];

const RESIDENCE_OPTIONS: readonly {
  value: ResidenceCondition;
  shortLabel: string;
}[] = [
  { value: 'Resido en Ecuador', shortLabel: 'Resido en Ecuador' },
  { value: 'Residente Americano', shortLabel: 'Residente Americano' },
  { value: 'No Residente / En EE. UU.', shortLabel: 'No Residente / En EE. UU.' }
];

const FOREIGN_NATIONAL_STATUS_OPTIONS: readonly ForeignNationalDetail[] = [
  'Con visa vigente',
  'Con ITIN',
  'Sin estatus definido'
];

const COVERAGE_OPTIONS = [
  'Solo para mí',
  'Pareja / Familia',
  'Empresa / Equipo'
] as const;

const CITY_OPTIONS = [
  'Quito',
  'Guayaquil',
  'Cuenca',
  'EE. UU. / Internacional',
  'Otras ciudades'
] as const;

const INSURERS = [
  'Saludsa',
  'Humana',
  'Bupa',
  'BMI',
  'Ecuasanitas',
  'Confianmed'
] as const;

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Completa tu perfil y edad en 30 seg',
    description: 'Ingresa tus datos básicos, objetivo de cobertura y tu edad para calcular tarifas exactas.'
  },
  {
    step: '02',
    title: 'Evaluamos tu perfil y residencia',
    description: 'Analizamos opciones en Ecuador o soluciones internacionales para Residentes Americanos y Foreign Nationals.'
  },
  {
    step: '03',
    title: 'Recibes tu comparativa o agendamos tus 15 min por WhatsApp',
    description: 'Te enviamos la comparativa imparcial o te agendamos 15 min del Programa Foreign National de BMI.'
  }
] as const;

export default function App() {
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [age, setAge] = useState('');
  const [goal, setGoal] = useState<string>(OBJECTIVE_OPTIONS[0].value);
  const [residenceStatus, setResidenceStatus] = useState<ResidenceCondition>('Resido en Ecuador');
  const [foreignStatusDetail, setForeignStatusDetail] = useState<ForeignNationalDetail>('Con visa vigente');
  const [coverage, setCoverage] = useState<string>(COVERAGE_OPTIONS[0]);
  const [city, setCity] = useState<string>('Quito');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; whatsapp?: string; age?: string }>({});

  const selectedObjective =
    OBJECTIVE_OPTIONS.find((item) => item.value === goal) || OBJECTIVE_OPTIONS[0];

  const isForeignNationalFlow =
    residenceStatus === 'No Residente / En EE. UU.' ||
    goal === 'Programa Foreign National (Extranjeros en EE. UU. / No Residentes)';

  const isAmericanResidentFlow =
    residenceStatus === 'Residente Americano' ||
    goal === 'Planes de Ahorro y Vida Indexados (Residentes Americanos)';

  const shouldHighlightResidence =
    goal !== 'Seguro Médico (Nacional / Internacional)' ||
    city === 'EE. UU. / Internacional' ||
    residenceStatus !== 'Resido en Ecuador';

  const handleGoalChange = (nextGoal: string) => {
    setGoal(nextGoal);
    const matched = OBJECTIVE_OPTIONS.find((item) => item.value === nextGoal);
    if (matched?.defaultResidence) {
      setResidenceStatus(matched.defaultResidence);
      if (matched.defaultResidence === 'No Residente / En EE. UU.' || matched.defaultResidence === 'Residente Americano') {
        setCity('EE. UU. / Internacional');
      }
    }
  };

  const handleResidenceChange = (nextResidence: ResidenceCondition) => {
    setResidenceStatus(nextResidence);
    if (nextResidence === 'No Residente / En EE. UU.' || nextResidence === 'Residente Americano') {
      setCity('EE. UU. / Internacional');
    } else if (city === 'EE. UU. / Internacional') {
      setCity('Quito');
    }
  };

  const buildWhatsAppUrl = (params: {
    leadName: string;
    leadAge: string | number;
    leadWhatsapp: string;
    leadGoal: string;
    leadResidence: ResidenceCondition;
    leadForeignDetail?: ForeignNationalDetail;
    leadCoverage: string;
    leadCity: string;
  }) => {
    const isForeign =
      params.leadResidence === 'No Residente / En EE. UU.' ||
      params.leadGoal === 'Programa Foreign National (Extranjeros en EE. UU. / No Residentes)';

    const residenceLine = isForeign && params.leadForeignDetail
      ? `${params.leadResidence} (${params.leadForeignDetail})`
      : params.leadResidence;

    const lines = [
      'Hola, equipo de *Legado Seguro*. Acabo de completar mi perfil para recibir asesoría personalizada:',
      `• Nombre: ${params.leadName}`,
      `• WhatsApp: ${params.leadWhatsapp}`,
      `• Edad: ${params.leadAge} años`,
      `• Objetivo: ${params.leadGoal}`,
      `• Estatus de Residencia: ${residenceLine}`,
      `• Cobertura: ${params.leadCoverage}`,
      `• Ciudad / País: ${params.leadCity}`
    ];

    if (isForeign) {
      lines.push('Solicito agendar los 15 min del Programa Foreign National de BMI, especial para extranjeros en EE. UU.');
    } else if (params.leadResidence === 'Residente Americano') {
      lines.push('Me interesa recibir opciones de Planes de Ahorro y Vida Indexados para Residentes Americanos.');
    } else {
      lines.push('Quedo atento/a a mi comparativa gratuita.');
    }

    return `https://wa.me/${ASESOR_WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: typeof errors = {};

    const trimmedName = name.trim();
    if (!trimmedName) {
      newErrors.name = 'Por favor ingresa tu nombre completo';
    } else if (trimmedName.length < 3) {
      newErrors.name = 'Ingresa al menos 3 caracteres';
    }

    // Permite números celulares de Ecuador (09... / 9...) e internacionales / EE. UU. (+1...)
    const cleanedWhatsApp = whatsapp.replace(/\D/g, '');
    if (!cleanedWhatsApp) {
      newErrors.whatsapp = 'Ingresa tu número de WhatsApp';
    } else if (cleanedWhatsApp.length < 9 || cleanedWhatsApp.length > 15) {
      newErrors.whatsapp = 'Ingresa un número válido (9 a 15 dígitos)';
    }

    const parsedAge = parseInt(age, 10);
    if (!age) {
      newErrors.age = 'Ingresa tu edad';
    } else if (isNaN(parsedAge) || parsedAge < 18 || parsedAge > 99) {
      newErrors.age = 'Edad entre 18 y 99 años';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    const leadPayload = {
      name: trimmedName,
      whatsapp: cleanedWhatsApp,
      age: parsedAge,
      goal,
      residenceStatus,
      foreignStatusDetail: isForeignNationalFlow ? foreignStatusDetail : null,
      coverage,
      city,
      date: new Date().toISOString()
    };

    try {
      const savedLeads = JSON.parse(localStorage.getItem('legado_seguro_leads') || '[]');
      savedLeads.push(leadPayload);
      localStorage.setItem('legado_seguro_leads', JSON.stringify(savedLeads));
    } catch {
      // Ignorar si localStorage no está disponible
    }

    if (LEAD_WEBHOOK_URL) {
      fetch(LEAD_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(leadPayload),
        keepalive: true
      }).catch(() => {
        // La redirección a WhatsApp continúa incluso si el webhook opcional falla
      });
    }

    const whatsappUrl = buildWhatsAppUrl({
      leadName: trimmedName,
      leadAge: parsedAge,
      leadWhatsapp: cleanedWhatsApp,
      leadGoal: goal,
      leadResidence: residenceStatus,
      leadForeignDetail: isForeignNationalFlow ? foreignStatusDetail : undefined,
      leadCoverage: coverage,
      leadCity: city
    });

    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
    }, 350);
  };

  const currentWhatsAppUrl = buildWhatsAppUrl({
    leadName: name.trim(),
    leadAge: age,
    leadWhatsapp: whatsapp.replace(/\D/g, '') || whatsapp.trim(),
    leadGoal: goal,
    leadResidence: residenceStatus,
    leadForeignDetail: isForeignNationalFlow ? foreignStatusDetail : undefined,
    leadCoverage: coverage,
    leadCity: city
  });

  return (
    <div
      id="squeeze_page_container"
      className="min-h-screen w-full overflow-x-hidden bg-[#F8FAFC] text-[#051B3A] font-sans flex flex-col justify-between selection:bg-[#D4AF37] selection:text-[#051B3A]"
    >
      {/* 1. Franja Superior de Confianza (Sin contador regresivo ni elementos flotantes) */}
      <div className="w-full bg-[#051B3A] border-b border-[#D4AF37]/30 text-white px-4 py-2 text-center">
        <p className="max-w-6xl mx-auto text-xs sm:text-[13px] font-medium tracking-wide text-slate-100 leading-snug">
          Asesoría gratuita y sin compromiso <span className="text-[#D4AF37] mx-1.5" aria-hidden="true">•</span> Respuesta promedio por WhatsApp:{' '}
          <strong className="text-[#D4AF37] font-semibold">8 min</strong>
        </p>
      </div>

      {/* 2. Contenido Principal (Hero + Formulario Calificador Mobile-First) */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-8 sm:py-8 lg:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          
          {/* Columna Izquierda: Membrete de Marca + Propuesta de Valor Ecuador & Internacional */}
          <div className="lg:col-span-6 space-y-3.5 sm:space-y-5 text-left">
            <header className="flex items-center justify-between gap-4 pb-2.5 border-b border-[#051B3A]/10">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-[#051B3A] border border-[#D4AF37]/70 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
                </div>
                <div className="min-w-0">
                  <span className="block font-serif text-lg sm:text-xl font-bold tracking-[0.12em] text-[#051B3A] uppercase leading-none">
                    LEGADO SEGURO
                  </span>
                  <span className="block text-[11px] sm:text-xs font-medium italic text-[#B58E2A] mt-1">
                    Protege tu presente. Construye tu futuro.
                  </span>
                </div>
              </div>
            </header>

            <p className="text-xs sm:text-[13px] font-medium text-[#051B3A]/75 tracking-wide">
              Broker Multimarca en Ecuador <span className="text-[#C19A2E] mx-1.5" aria-hidden="true">·</span> Soluciones Internacionales y para EE. UU.
            </p>

            <h1 className="font-display text-[1.75rem] sm:text-4xl lg:text-[2.6rem] font-extrabold tracking-tight text-[#051B3A] leading-[1.12] text-balance">
              Encuentra el{' '}
              <span className="underline decoration-[#D4AF37] decoration-4 underline-offset-4">
                Mejor Seguro Médico
              </span>
              , Vida o Ahorro{' '}
              <span className="text-[#B58E2A]">sin Pagar de Más.</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
              Comparamos planes médicos nacionales e internacionales en Ecuador, pólizas de vida indexadas para <strong className="text-[#051B3A] font-semibold">Residentes Americanos</strong> y el programa <strong className="text-[#051B3A] font-semibold">Foreign National</strong> para extranjeros en EE. UU.
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm font-semibold text-[#051B3A]/85 pt-0.5">
              <span>Asesoría 100% imparcial</span>
              <span className="text-[#C19A2E]" aria-hidden="true">·</span>
              <span>Cobertura en Ecuador y EE. UU.</span>
              <span className="text-[#C19A2E]" aria-hidden="true">·</span>
              <span>Acompañamiento en reclamos</span>
            </div>

            {/* Aseguradoras líderes en Desktop */}
            <div className="hidden lg:block pt-4 border-t border-[#051B3A]/10">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#051B3A]/65 mb-2.5">
                Aseguradoras líderes que comparamos:
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {INSURERS.map((insurer) => (
                  <span
                    key={insurer}
                    className="px-3 py-1.5 rounded-md bg-white border border-[#051B3A]/12 text-xs font-bold tracking-wider uppercase text-[#051B3A]/80"
                  >
                    {insurer}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Columna Derecha: Formulario Calificador con Lógica Condicional */}
          <div id="formulario-comparativa" className="lg:col-span-6 w-full max-w-lg mx-auto lg:max-w-none">
            <div className="bg-white rounded-2xl border border-[#051B3A]/15 shadow-[0_18px_40px_-14px_rgba(5,27,58,0.14)] overflow-hidden">
              <div className="h-1 w-full bg-gradient-to-r from-[#D4AF37] via-[#C19A2E] to-[#B58E2A]" />

              <div className="p-4 sm:p-6">
                {!isSuccess ? (
                  <div>
                    <div className="mb-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#B58E2A]">
                        Evaluación Personalizada
                      </p>
                      <h2 className="text-lg sm:text-xl font-bold text-[#051B3A] mt-0.5">
                        Solicita tu Comparativa o Agenda 15 Min
                      </h2>
                    </div>

                    <form onSubmit={handleFormSubmit} noValidate className="space-y-3.5">
                      {/* 1. Nombre Completo */}
                      <div>
                        <label
                          htmlFor="input_name"
                          className="block text-xs font-semibold text-[#051B3A] mb-1"
                        >
                          Tu Nombre Completo <span className="text-[#B58E2A]">*</span>
                        </label>
                        <input
                          id="input_name"
                          type="text"
                          autoComplete="name"
                          placeholder="Ej. Juan Pérez"
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value);
                            if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                          }}
                          className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border text-base sm:text-sm text-[#051B3A] bg-white transition-colors outline-none focus-visible:ring-2 ${
                            errors.name
                              ? 'border-[#B58E2A] bg-[#D4AF37]/5 focus-visible:ring-[#D4AF37]/30'
                              : 'border-[#051B3A]/20 focus-visible:ring-[#051B3A]/20 focus-visible:border-[#051B3A]'
                          }`}
                        />
                        {errors.name && (
                          <p className="text-[#9A6E14] text-xs font-semibold mt-1" role="alert">
                            {errors.name}
                          </p>
                        )}
                      </div>

                      {/* 2 y 3. WhatsApp + Edad (Táctiles >=44px, sin compresión en 360px+) */}
                      <div className="grid grid-cols-12 gap-3">
                        <div className="col-span-7 sm:col-span-8">
                          <label
                            htmlFor="input_whatsapp"
                            className="block text-xs font-semibold text-[#051B3A] mb-1"
                          >
                            Tu WhatsApp <span className="text-[#B58E2A]">*</span>
                          </label>
                          <input
                            id="input_whatsapp"
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel"
                            placeholder="Ej. 0991234567"
                            value={whatsapp}
                            onChange={(e) => {
                              setWhatsapp(e.target.value);
                              if (errors.whatsapp) setErrors((prev) => ({ ...prev, whatsapp: undefined }));
                            }}
                            className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border text-base sm:text-sm text-[#051B3A] bg-white transition-colors outline-none focus-visible:ring-2 tabular-nums ${
                              errors.whatsapp
                                ? 'border-[#B58E2A] bg-[#D4AF37]/5 focus-visible:ring-[#D4AF37]/30'
                                : 'border-[#051B3A]/20 focus-visible:ring-[#051B3A]/20 focus-visible:border-[#051B3A]'
                            }`}
                          />
                          {errors.whatsapp && (
                            <p className="text-[#9A6E14] text-xs font-semibold mt-1 leading-tight" role="alert">
                              {errors.whatsapp}
                            </p>
                          )}
                        </div>

                        <div className="col-span-5 sm:col-span-4">
                          <label
                            htmlFor="input_age"
                            className="block text-xs font-semibold text-[#051B3A] mb-1"
                          >
                            Tu Edad <span className="text-[#B58E2A]">*</span>
                          </label>
                          <input
                            id="input_age"
                            type="number"
                            inputMode="numeric"
                            placeholder="Ej. 35"
                            min="18"
                            max="99"
                            value={age}
                            onChange={(e) => {
                              setAge(e.target.value);
                              if (errors.age) setErrors((prev) => ({ ...prev, age: undefined }));
                            }}
                            className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border text-base sm:text-sm text-[#051B3A] bg-white transition-colors outline-none focus-visible:ring-2 tabular-nums ${
                              errors.age
                                ? 'border-[#B58E2A] bg-[#D4AF37]/5 focus-visible:ring-[#D4AF37]/30'
                                : 'border-[#051B3A]/20 focus-visible:ring-[#051B3A]/20 focus-visible:border-[#051B3A]'
                            }`}
                          />
                          {errors.age && (
                            <p className="text-[#9A6E14] text-xs font-semibold mt-1 leading-tight" role="alert">
                              {errors.age}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* 4. Objetivo Principal de Asesoría */}
                      <div>
                        <label
                          htmlFor="select_goal"
                          className="block text-xs font-semibold text-[#051B3A] mb-1"
                        >
                          Objetivo Principal de Asesoría
                        </label>
                        <div className="relative">
                          <select
                            id="select_goal"
                            value={goal}
                            onChange={(e) => handleGoalChange(e.target.value)}
                            className="w-full min-h-[44px] appearance-none px-3.5 py-2.5 pr-9 rounded-lg border border-[#051B3A]/20 focus-visible:ring-2 focus-visible:ring-[#051B3A]/20 focus-visible:border-[#051B3A] text-base sm:text-sm font-medium text-[#051B3A] bg-white transition-colors outline-none cursor-pointer"
                          >
                            {OBJECTIVE_OPTIONS.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.value}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="w-4 h-4 text-[#B58E2A] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                        <p className="text-[11px] sm:text-xs text-slate-500 mt-1 leading-snug">
                          {selectedObjective.helper}
                        </p>
                      </div>

                      {/* 5. Condición de Residencia / Estatus en EE. UU. */}
                      <div
                        className={`rounded-xl border p-3 transition-colors ${
                          shouldHighlightResidence
                            ? 'bg-[#F8FAFC] border-[#D4AF37]/60'
                            : 'bg-[#F8FAFC] border-[#051B3A]/12'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#051B3A] mb-2">
                          <Globe className="w-3.5 h-3.5 text-[#B58E2A] shrink-0" />
                          <span>Condición de Residencia / Estatus en EE. UU.</span>
                        </div>

                        <div className="flex flex-wrap gap-2" role="group" aria-label="Condición de Residencia">
                          {RESIDENCE_OPTIONS.map((option) => {
                            const isSelected = residenceStatus === option.value;
                            return (
                              <button
                                key={option.value}
                                type="button"
                                onClick={() => handleResidenceChange(option.value)}
                                aria-pressed={isSelected}
                                className={`flex-1 min-h-[44px] px-3 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#051B3A]/30 ${
                                  isSelected
                                    ? 'bg-[#051B3A] text-[#D4AF37] border-[#051B3A]'
                                    : 'bg-white text-[#051B3A]/85 border-[#051B3A]/15 hover:border-[#051B3A]/40'
                                }`}
                              >
                                {option.shortLabel}
                              </button>
                            );
                          })}
                        </div>

                        {/* Bloque dinámico: Residente Americano */}
                        {isAmericanResidentFlow && !isForeignNationalFlow && (
                          <div className="mt-2.5 pt-2.5 border-t border-[#051B3A]/10 text-xs text-slate-600 leading-relaxed">
                            <p className="font-semibold text-[#051B3A]">
                              Eres residente americano: Planes de Ahorro y Vida Indexados
                            </p>
                            <p className="mt-0.5">
                              Evaluamos pólizas indexadas (IUL), protección familiar y crecimiento patrimonial con beneficios fiscales en EE. UU.
                            </p>
                          </div>
                        )}

                        {/* Bloque dinámico: No Residente / Programa Foreign National */}
                        {isForeignNationalFlow && (
                          <div className="mt-2.5 pt-2.5 border-t border-[#051B3A]/10 space-y-2.5">
                            <div>
                              <p className="text-xs font-bold text-[#051B3A]">
                                ¿Tú estás en EE. UU. con visa, ITIN o sin estatus definido?
                              </p>
                              <div className="flex flex-wrap gap-1.5 mt-1.5" role="group" aria-label="Detalle estatus en EE. UU.">
                                {FOREIGN_NATIONAL_STATUS_OPTIONS.map((detail) => {
                                  const active = foreignStatusDetail === detail;
                                  return (
                                    <button
                                      key={detail}
                                      type="button"
                                      onClick={() => setForeignStatusDetail(detail)}
                                      aria-pressed={active}
                                      className={`flex-1 min-h-[40px] px-2.5 py-1.5 rounded-md border text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center ${
                                        active
                                          ? 'bg-[#D4AF37]/20 text-[#051B3A] border-[#B58E2A]'
                                          : 'bg-white text-slate-600 border-[#051B3A]/15 hover:border-[#051B3A]/35'
                                      }`}
                                    >
                                      {detail}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            <p className="text-xs text-slate-600 leading-relaxed">
                              <strong className="text-[#051B3A]">Programa Foreign National:</strong> ideal para extranjeros en EE. UU. con estatus migratorio diverso. Con ITIN, visa o sin estatus definido, todos pueden ser evaluados.
                            </p>
                            <p className="text-xs font-semibold text-[#9A6E14]">
                              Te agendo 15 min del Programa Foreign National de BMI, que es especial para extranjeros en EE. UU.
                            </p>
                          </div>
                        )}
                      </div>

                      {/* 6. Cobertura Para */}
                      <div>
                        <span className="block text-xs font-semibold text-[#051B3A] mb-1.5">
                          Cobertura Para:
                        </span>
                        <div className="flex flex-wrap gap-2" role="group" aria-label="Cobertura Para">
                          {COVERAGE_OPTIONS.map((option) => {
                            const isSelected = coverage === option;
                            return (
                              <button
                                key={option}
                                type="button"
                                onClick={() => setCoverage(option)}
                                aria-pressed={isSelected}
                                className={`flex-1 min-h-[44px] px-3 py-2 rounded-lg border text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#051B3A]/30 ${
                                  isSelected
                                    ? 'bg-[#051B3A] text-[#D4AF37] border-[#051B3A]'
                                    : 'bg-[#F8FAFC] text-[#051B3A]/85 border-[#051B3A]/15 hover:border-[#051B3A]/40 hover:bg-white'
                                }`}
                              >
                                {option}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* 7. Ciudad / País */}
                      <div>
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-[#051B3A] mb-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#B58E2A] shrink-0" />
                          <span>Ciudad / País</span>
                        </span>
                        <div className="flex flex-wrap gap-2" role="group" aria-label="Ciudad o País">
                          {CITY_OPTIONS.map((option) => {
                            const isSelected = city === option;
                            return (
                              <button
                                key={option}
                                type="button"
                                onClick={() => setCity(option)}
                                aria-pressed={isSelected}
                                className={`flex-auto min-h-[44px] px-3 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#051B3A]/30 ${
                                  isSelected
                                    ? 'bg-[#051B3A] text-[#D4AF37] border-[#051B3A]'
                                    : 'bg-[#F8FAFC] text-[#051B3A]/80 border-[#051B3A]/15 hover:border-[#051B3A]/40 hover:bg-white'
                                }`}
                              >
                                {option}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Botón Principal Dorado */}
                      <button
                        id="submit_cta_button"
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full min-h-[48px] mt-1 py-3 px-5 bg-gradient-to-r from-[#D4AF37] to-[#B58E2A] hover:from-[#C19A2E] hover:to-[#B58E2A] text-[#051B3A] font-extrabold rounded-xl shadow-[0_10px_24px_-6px_rgba(212,175,55,0.5)] transition-all duration-150 flex items-center justify-center gap-2 text-sm sm:text-base cursor-pointer active:scale-[0.99] disabled:opacity-75 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#051B3A]"
                      >
                        {isSubmitting ? (
                          <span>Abriendo tu asesoría en WhatsApp...</span>
                        ) : (
                          <>
                            <span>
                              {isForeignNationalFlow
                                ? 'Agendar 15 min Foreign National por WhatsApp'
                                : 'Recibir Mi Comparativa por WhatsApp'}
                            </span>
                            <ArrowRight className="w-4 h-4 shrink-0" />
                          </>
                        )}
                      </button>

                      {/* Aviso de seguridad */}
                      <div className="flex items-center justify-center gap-1.5 text-xs text-slate-600 pt-0.5 text-center">
                        <ShieldCheck className="w-4 h-4 text-[#B58E2A] shrink-0" />
                        <span>Tus datos están protegidos. Servicio 100% gratuito e imparcial.</span>
                      </div>
                    </form>
                  </div>
                ) : (
                  /* Resumen Estructurado + Enlace Directo a WhatsApp */
                  <div className="text-center py-3 space-y-4">
                    <div className="w-12 h-12 bg-[#051B3A] border-2 border-[#D4AF37] rounded-full flex items-center justify-center mx-auto text-[#D4AF37]">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="text-lg sm:text-xl font-bold text-[#051B3A]">
                        Perfil listo, {name.trim().split(' ')[0]}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {isForeignNationalFlow
                          ? 'Te agendo 15 min del Programa Foreign National de BMI, especial para extranjeros en EE. UU. Si WhatsApp no se abrió automáticamente, presiona el botón de abajo:'
                          : 'Abrimos tu conversación en WhatsApp con un asesor de Legado Seguro. Si tu navegador bloqueó la ventana emergente, presiona el botón de abajo:'}
                      </p>
                    </div>

                    <div className="bg-[#F8FAFC] rounded-xl p-3.5 border border-[#051B3A]/12 text-left space-y-1.5 text-xs text-slate-600">
                      <p className="font-bold text-[#051B3A] uppercase tracking-wider text-[11px]">
                        Resumen de tu Solicitud
                      </p>
                      <p>
                        <strong className="text-[#051B3A]">Nombre:</strong> {name.trim()} · <strong className="text-[#051B3A]">Edad:</strong> {age} años
                      </p>
                      <p>
                        <strong className="text-[#051B3A]">WhatsApp:</strong> {whatsapp.replace(/\D/g, '') || whatsapp.trim()}
                      </p>
                      <p>
                        <strong className="text-[#051B3A]">Objetivo:</strong> {goal}
                      </p>
                      <p>
                        <strong className="text-[#051B3A]">Residencia:</strong> {residenceStatus}
                        {isForeignNationalFlow ? ` (${foreignStatusDetail})` : ''}
                      </p>
                      <p>
                        <strong className="text-[#051B3A]">Cobertura:</strong> {coverage} · <strong className="text-[#051B3A]">Ciudad / País:</strong> {city}
                      </p>
                    </div>

                    <a
                      id="whatsapp_direct_action"
                      href={currentWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 py-3 px-5 bg-gradient-to-r from-[#D4AF37] to-[#B58E2A] hover:from-[#C19A2E] hover:to-[#B58E2A] text-[#051B3A] font-extrabold rounded-xl shadow-[0_10px_24px_-6px_rgba(212,175,55,0.5)] transition-all text-sm sm:text-base"
                    >
                      <Phone className="w-4 h-4 shrink-0" />
                      <span>Abrir Chat en WhatsApp</span>
                      <ChevronRight className="w-4 h-4 shrink-0" />
                    </a>

                    <button
                      id="reset_form_button"
                      type="button"
                      onClick={() => {
                        setIsSuccess(false);
                        setName('');
                        setWhatsapp('');
                        setAge('');
                        setGoal(OBJECTIVE_OPTIONS[0].value);
                        setResidenceStatus('Resido en Ecuador');
                        setForeignStatusDetail('Con visa vigente');
                        setCoverage(COVERAGE_OPTIONS[0]);
                        setCity('Quito');
                      }}
                      className="text-xs text-slate-600 hover:text-[#051B3A] underline font-medium cursor-pointer transition min-h-[36px] px-2"
                    >
                      Realizar otra consulta gratuita
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Aseguradoras líderes en móvil/tablet inmediatamente debajo del formulario */}
            <div className="lg:hidden mt-5 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#051B3A]/70 mb-2">
                Aseguradoras líderes que comparamos:
              </p>
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {INSURERS.map((insurer) => (
                  <span
                    key={insurer}
                    className="px-2.5 py-1 rounded bg-white border border-[#051B3A]/12 text-[11px] font-bold tracking-wider uppercase text-[#051B3A]/80"
                  >
                    {insurer}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 3. Sección: Cómo funciona en 3 pasos */}
        <section
          aria-labelledby="how-it-works-heading"
          className="mt-8 sm:mt-12 pt-7 sm:pt-9 border-t border-[#051B3A]/10"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#B58E2A]">
                Proceso simple y transparente
              </p>
              <h2 id="how-it-works-heading" className="text-xl sm:text-2xl font-bold text-[#051B3A] mt-0.5">
                Cómo funciona en 3 pasos
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600">
              Evaluación clara para Ecuador, Residentes Americanos y Foreign Nationals.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PROCESS_STEPS.map((item) => (
              <div
                key={item.step}
                className="bg-white rounded-xl border border-[#051B3A]/12 p-4 sm:p-5 flex flex-col gap-2"
              >
                <span className="font-mono text-xs font-bold tracking-wider text-[#B58E2A] tabular-nums">
                  Paso {item.step}
                </span>
                <h3 className="text-base font-bold text-[#051B3A] leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* 4. Footer Regulatorio Limpio (Ecuador) */}
      <footer className="bg-white border-t border-[#051B3A]/10 py-6 px-4 sm:px-6 lg:px-8 w-full">
        <div className="max-w-6xl mx-auto flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#051B3A]">
              <ShieldCheck className="w-4 h-4 text-[#B58E2A] shrink-0" />
              <span>Tus datos están protegidos. Servicio 100% gratuito e imparcial.</span>
            </div>

            <button
              type="button"
              onClick={() => setShowPrivacyModal(true)}
              className="text-xs font-semibold text-[#051B3A] hover:text-[#B58E2A] underline underline-offset-4 self-start sm:self-auto cursor-pointer"
            >
              Política de Privacidad y Uso de Datos
            </button>
          </div>

          <div className="pt-3 border-t border-[#051B3A]/8 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] sm:text-xs text-slate-600">
            <p>
              <strong className="text-[#051B3A]">{COMPANY_LEGAL_NAME}</strong> · RUC:{' '}
              <span className="tabular-nums">{COMPANY_RUC}</span> · Credencial SCVS:{' '}
              <span className="tabular-nums">{SCVS_CREDENTIAL}</span>
            </p>
            <p className="text-slate-500">
              Superintendencia de Compañías, Valores y Seguros — Ecuador
            </p>
          </div>
        </div>
      </footer>

      {/* Modal de Política de Privacidad */}
      {showPrivacyModal && (
        <div
          className="fixed inset-0 z-50 bg-[#051B3A]/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="privacy-modal-title"
        >
          <div className="bg-white rounded-2xl border border-[#051B3A]/15 max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-3">
            <div className="flex items-start justify-between gap-3">
              <h3 id="privacy-modal-title" className="text-base sm:text-lg font-bold text-[#051B3A]">
                Política de Privacidad y Protección de Datos
              </h3>
              <button
                type="button"
                onClick={() => setShowPrivacyModal(false)}
                aria-label="Cerrar aviso de privacidad"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:text-[#051B3A] hover:bg-slate-100 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              En <strong className="text-[#051B3A]">Legado Seguro</strong> ({COMPANY_LEGAL_NAME}, RUC {COMPANY_RUC}), tratamos tu nombre, edad, estatus de residencia, ciudad y número de WhatsApp conforme a la Ley Orgánica de Protección de Datos Personales del Ecuador, únicamente para elaborar y enviarte tu comparativa o agendar tu asesoría.
            </p>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              No vendemos ni cedemos tu contacto a terceros no autorizados. Puedes solicitar la eliminación de tus datos en cualquier momento escribiendo directamente por WhatsApp.
            </p>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setShowPrivacyModal(false)}
                className="min-h-[40px] px-4 py-2 rounded-lg bg-[#051B3A] text-white text-xs sm:text-sm font-semibold hover:bg-[#0A2956] cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
