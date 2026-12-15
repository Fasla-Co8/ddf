import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  MessageCircle,
} from 'lucide-react';

interface FormValues {
  ownerName: string;
  brandName: string;
  whatsappNumber: string;
  brandType: string;
  customBrandType: string;
  acceptedOperationalFee: boolean;
}

interface FormErrors {
  ownerName?: string;
  brandName?: string;
  whatsappNumber?: string;
  brandType?: string;
  customBrandType?: string;
  acceptedOperationalFee?: string;
}

const BRAND_TYPES = [
  'ملابس وأزياء',
  'مطاعم وكافيهات',
  'مستحضرات تجميل وعناية',
  'عطور وإكسسوارات',
  'أحذية وحقائب',
  'إلكترونيات وتقنية',
  'منتجات غذائية',
  'خدمات واستشارات',
  'مجال آخر',
] as const;

const OTHER_BRAND_TYPE = 'مجال آخر';

function sanitizePhoneDigits(value: string): string {
  return value.replace(/[^\d+]/g, '');
}

function buildWhatsAppMessage(values: FormValues): string {
  const resolvedBrandType =
    values.brandType === OTHER_BRAND_TYPE
      ? values.customBrandType.trim()
      : values.brandType;

  return [
    'مرحباً Code Force،',
    'أرغب في تسجيل البراند الخاص بي للحصول على الموقع المجاني:',
    '',
    `• الاسم: ${values.ownerName.trim()}`,
    `• اسم البراند: ${values.brandName.trim()}`,
    `• رقم الواتساب: ${values.whatsappNumber.trim()}`,
    `• نوع البراند: ${resolvedBrandType}`,
    '• الإقرار: أقر بصفتي مالك البراند بتحمّل مبلغ 500 جنيه للتكاليف التشغيلية، مع العلم أن الموقع مجاني بالكامل من Code Force للبراند.',
  ].join('\n');
}

function buildWhatsAppUrl(message: string): string {
  const configuredTarget = (import.meta.env.VITE_WHATSAPP_NUMBER ?? '')
    .toString()
    .replace(/\D/g, '');
  const encodedText = encodeURIComponent(message);

  if (configuredTarget.length >= 8) {
    return `https://wa.me/${configuredTarget}?text=${encodedText}`;
  }
  return `https://wa.me/?text=${encodedText}`;
}

export default function App() {
  const [values, setValues] = useState<FormValues>({
    ownerName: '',
    brandName: '',
    whatsappNumber: '',
    brandType: '',
    customBrandType: '',
    acceptedOperationalFee: false,
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedPayload, setSubmittedPayload] = useState<{
    message: string;
    url: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const ownerInputRef = useRef<HTMLInputElement>(null);
  const brandInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const typeSelectRef = useRef<HTMLSelectElement>(null);
  const customTypeInputRef = useRef<HTMLInputElement>(null);
  const agreementInputRef = useRef<HTMLInputElement>(null);
  const hiddenRedirectLinkRef = useRef<HTMLAnchorElement>(null);

  const validate = (current: FormValues): FormErrors => {
    const nextErrors: FormErrors = {};

    if (current.ownerName.trim().length < 2) {
      nextErrors.ownerName = 'يرجى إدخال الاسم بشكل صحيح (حرفان على الأقل).';
    }

    if (current.brandName.trim().length < 2) {
      nextErrors.brandName = 'يرجى إدخال اسم البراند.';
    }

    const digitsOnly = current.whatsappNumber.replace(/\D/g, '');
    if (digitsOnly.length < 10 || digitsOnly.length > 15) {
      nextErrors.whatsappNumber =
        'يرجى إدخال رقم واتساب صحيح (مثال: 01012345678 أو +201012345678).';
    }

    if (!current.brandType) {
      nextErrors.brandType = 'يرجى اختيار نوع البراند.';
    } else if (
      current.brandType === OTHER_BRAND_TYPE &&
      current.customBrandType.trim().length < 2
    ) {
      nextErrors.customBrandType = 'يرجى كتابة نوع البراند.';
    }

    if (!current.acceptedOperationalFee) {
      nextErrors.acceptedOperationalFee =
        'يجب الموافقة وتحديد هذا المربع للمتابعة وإتمام التسجيل.';
    }

    return nextErrors;
  };

  const focusFirstError = (nextErrors: FormErrors) => {
    if (nextErrors.ownerName) {
      ownerInputRef.current?.focus();
    } else if (nextErrors.brandName) {
      brandInputRef.current?.focus();
    } else if (nextErrors.whatsappNumber) {
      phoneInputRef.current?.focus();
    } else if (nextErrors.brandType) {
      typeSelectRef.current?.focus();
    } else if (nextErrors.customBrandType) {
      customTypeInputRef.current?.focus();
    } else if (nextErrors.acceptedOperationalFee) {
      agreementInputRef.current?.focus();
    }
  };

  const handleFieldChange = <K extends keyof FormValues>(
    field: K,
    value: FormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validate(values);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      focusFirstError(validationErrors);
      return;
    }

    const message = buildWhatsAppMessage(values);
    const url = buildWhatsAppUrl(message);

    setSubmittedPayload({ message, url });
    setCopied(false);

    if (hiddenRedirectLinkRef.current) {
      hiddenRedirectLinkRef.current.href = url;
      hiddenRedirectLinkRef.current.click();
    }
  };

  const handleCopyMessage = async () => {
    if (!submittedPayload) return;
    try {
      await navigator.clipboard.writeText(submittedPayload.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050507] text-[#F4F4F7] flex flex-col justify-between relative overflow-x-hidden">
      {/* Subtle integrated violet radial ambiance behind brand identity */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 w-[560px] h-[560px] bg-[#7C3AED]/[0.08] blur-[150px] rounded-full translate-x-1/4 -translate-y-1/4"
      />

      <main className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-8 py-10 sm:py-16 my-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Right Column (RTL first): Natively Integrated Code Force Brand Identity */}
          <section className="lg:col-span-5 flex flex-col items-start text-right">
            <div className="mb-8 flex items-center gap-4" dir="ltr">
              <div className="relative flex items-center justify-center w-14 h-14 rounded-2xl bg-[#0D0E14] border border-white/12 shadow-[0_0_32px_rgba(124,58,237,0.22)] shrink-0">
                <svg
                  viewBox="0 0 64 44"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-9 h-7 drop-shadow-[0_0_10px_rgba(255,255,255,0.35)]"
                  aria-hidden="true"
                >
                  <path
                    d="M21 9L7 22L21 35"
                    stroke="#FFFFFF"
                    strokeWidth="5.2"
                    strokeLinecap="square"
                    strokeLinejoin="miter"
                  />
                  <path
                    d="M36.5 6L27.5 38"
                    stroke="#FFFFFF"
                    strokeWidth="5.2"
                    strokeLinecap="square"
                  />
                  <path
                    d="M43 9L57 22L43 35"
                    stroke="#FFFFFF"
                    strokeWidth="5.2"
                    strokeLinecap="square"
                    strokeLinejoin="miter"
                  />
                </svg>
              </div>

              <div className="flex flex-col text-left">
                <div className="font-display text-2xl sm:text-[28px] font-bold tracking-tight leading-none flex items-center gap-2">
                  <span className="text-white">Code</span>
                  <span className="text-[#8B3DFF]">Force</span>
                </div>
                <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-[#A3A3B8]">
                  <span>Code</span>
                  <span className="text-[#8B3DFF]" aria-hidden="true">
                    •
                  </span>
                  <span>Build</span>
                  <span className="text-[#8B3DFF]" aria-hidden="true">
                    •
                  </span>
                  <span>Innovate</span>
                </div>
              </div>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold leading-tight text-white mb-4">
              سجّل براندك واحصل على موقعك الإلكتروني مجاناً
            </h1>

            <p className="text-[15px] sm:text-base leading-relaxed text-[#B2B2C5] mb-8 max-w-md">
              قدّم بيانات البراند الخاص بك الآن ليتم تجهيز طلبك وإرساله مباشرة عبر
              واتساب للتنفيذ الفوري.
            </p>

            {/* Hairline breakdown instead of nested boxes or pills */}
            <div className="w-full border-t border-white/10 pt-6 space-y-4">
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-sm text-[#A3A3B8]">تصميم وتطوير الموقع</span>
                <span className="text-sm font-semibold text-white">
                  مجاني بالكامل للبراند
                </span>
              </div>
              <div className="border-t border-white/8 pt-4 flex items-baseline justify-between gap-4">
                <span className="text-sm text-[#A3A3B8]">التكاليف التشغيلية</span>
                <span className="text-sm font-semibold text-[#C4B5FD] tabular-nums">
                  500 ج.م يتحملها مالك البراند
                </span>
              </div>
              <div className="border-t border-white/8 pt-4 flex items-baseline justify-between gap-4">
                <span className="text-sm text-[#A3A3B8]">تأكيد الطلب</span>
                <span className="text-sm font-medium text-white">
                  عبر واتساب برسالة جاهزة
                </span>
              </div>
            </div>
          </section>

          {/* Left Column (RTL second): Single-Elevation Registration Form */}
          <section className="lg:col-span-7">
            <div className="bg-[#0C0D13] border border-white/10 rounded-2xl p-6 sm:p-8">
              {/* Hidden anchor for standards-compliant new-tab WhatsApp navigation without window.open */}
              <a
                ref={hiddenRedirectLinkRef}
                href="https://wa.me/"
                target="_blank"
                rel="noopener noreferrer"
                className="sr-only"
                aria-hidden="true"
                tabIndex={-1}
              >
                فتح واتساب
              </a>

              {submittedPayload ? (
                <div className="space-y-6">
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="w-6 h-6 text-[#A78BFA] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                        تم تجهيز بيانات التسجيل
                      </h2>
                      <p className="text-sm text-[#A3A3B8] mt-1 leading-relaxed">
                        تم تحويلك إلى واتساب بالرسالة الجاهزة. إذا لم تُفتح صفحة
                        المحادثة تلقائياً، اضغط على الزر التالي للمتابعة.
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-white/10 pt-5">
                    <div className="flex items-center justify-between gap-4 mb-2.5">
                      <span className="text-xs font-medium text-[#A3A3B8]">
                        نص الرسالة المجهّزة
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyMessage}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C4B5FD] hover:text-white transition-colors duration-150 py-1 px-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B3DFF]"
                      >
                        {copied ? (
                          <>
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>تم النسخ</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>نسخ الرسالة</span>
                          </>
                        )}
                      </button>
                    </div>

                    <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-[#E4E4EC] bg-[#07080C] border border-white/10 rounded-xl p-4">
                      {submittedPayload.message}
                    </pre>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                    <a
                      href={submittedPayload.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] active:scale-[0.99] text-white font-semibold text-base transition-all duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A78BFA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C0D13]"
                    >
                      <MessageCircle className="w-5 h-5" aria-hidden="true" />
                      <span>فتح واتساب الآن</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => setSubmittedPayload(null)}
                      className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-sm font-medium text-[#E4E4EC] transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B3DFF]"
                    >
                      <ArrowLeft className="w-4 h-4 rotate-180" aria-hidden="true" />
                      <span>تعديل البيانات</span>
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="border-b border-white/10 pb-4">
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                      بيانات تسجيل البراند
                    </h2>
                    <p className="text-sm text-[#A3A3B8] mt-1">
                      املأ جميع الحقول التالية واضغط تسجيل لإرسال طلبك عبر واتساب.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* 1. الاسم */}
                    <div>
                      <label
                        htmlFor="ownerName"
                        className="block text-sm font-medium text-[#E4E4EC] mb-2"
                      >
                        الاسم
                      </label>
                      <input
                        ref={ownerInputRef}
                        id="ownerName"
                        name="ownerName"
                        type="text"
                        autoComplete="name"
                        required
                        value={values.ownerName}
                        onChange={(e) =>
                          handleFieldChange('ownerName', e.target.value)
                        }
                        placeholder="مثال: أحمد محمد"
                        aria-invalid={Boolean(errors.ownerName)}
                        aria-describedby={
                          errors.ownerName ? 'ownerName-error' : undefined
                        }
                        className={`w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#07080C] text-white placeholder-[#68687E] text-sm border transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/40 ${
                          errors.ownerName
                            ? 'border-red-400/80 focus:border-red-400'
                            : 'border-white/12 focus:border-[#8B3DFF]'
                        }`}
                      />
                      {errors.ownerName && (
                        <p
                          id="ownerName-error"
                          className="mt-1.5 flex items-center gap-1.5 text-xs text-red-300"
                        >
                          <AlertCircle
                            className="w-3.5 h-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{errors.ownerName}</span>
                        </p>
                      )}
                    </div>

                    {/* 2. اسم البراند */}
                    <div>
                      <label
                        htmlFor="brandName"
                        className="block text-sm font-medium text-[#E4E4EC] mb-2"
                      >
                        اسم البراند
                      </label>
                      <input
                        ref={brandInputRef}
                        id="brandName"
                        name="brandName"
                        type="text"
                        required
                        value={values.brandName}
                        onChange={(e) =>
                          handleFieldChange('brandName', e.target.value)
                        }
                        placeholder="مثال: Aura Wear"
                        aria-invalid={Boolean(errors.brandName)}
                        aria-describedby={
                          errors.brandName ? 'brandName-error' : undefined
                        }
                        className={`w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#07080C] text-white placeholder-[#68687E] text-sm border transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/40 ${
                          errors.brandName
                            ? 'border-red-400/80 focus:border-red-400'
                            : 'border-white/12 focus:border-[#8B3DFF]'
                        }`}
                      />
                      {errors.brandName && (
                        <p
                          id="brandName-error"
                          className="mt-1.5 flex items-center gap-1.5 text-xs text-red-300"
                        >
                          <AlertCircle
                            className="w-3.5 h-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{errors.brandName}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* 3. رقم الواتساب */}
                    <div>
                      <label
                        htmlFor="whatsappNumber"
                        className="block text-sm font-medium text-[#E4E4EC] mb-2"
                      >
                        رقم الواتساب
                      </label>
                      <input
                        ref={phoneInputRef}
                        id="whatsappNumber"
                        name="whatsappNumber"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        dir="ltr"
                        required
                        value={values.whatsappNumber}
                        onChange={(e) =>
                          handleFieldChange(
                            'whatsappNumber',
                            sanitizePhoneDigits(e.target.value)
                          )
                        }
                        placeholder="01012345678"
                        aria-invalid={Boolean(errors.whatsappNumber)}
                        aria-describedby={
                          errors.whatsappNumber
                            ? 'whatsappNumber-error'
                            : undefined
                        }
                        className={`w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#07080C] text-white text-left tabular-nums placeholder-[#68687E] text-sm border transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/40 ${
                          errors.whatsappNumber
                            ? 'border-red-400/80 focus:border-red-400'
                            : 'border-white/12 focus:border-[#8B3DFF]'
                        }`}
                      />
                      {errors.whatsappNumber && (
                        <p
                          id="whatsappNumber-error"
                          className="mt-1.5 flex items-center gap-1.5 text-xs text-red-300"
                        >
                          <AlertCircle
                            className="w-3.5 h-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{errors.whatsappNumber}</span>
                        </p>
                      )}
                    </div>

                    {/* 4. نوع البراند */}
                    <div>
                      <label
                        htmlFor="brandType"
                        className="block text-sm font-medium text-[#E4E4EC] mb-2"
                      >
                        نوع البراند
                      </label>
                      <div className="relative">
                        <select
                          ref={typeSelectRef}
                          id="brandType"
                          name="brandType"
                          required
                          value={values.brandType}
                          onChange={(e) =>
                            handleFieldChange('brandType', e.target.value)
                          }
                          aria-invalid={Boolean(errors.brandType)}
                          aria-describedby={
                            errors.brandType ? 'brandType-error' : undefined
                          }
                          className={`w-full min-h-[46px] appearance-none pl-10 pr-4 py-2.5 rounded-xl bg-[#07080C] text-sm border transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/40 ${
                            values.brandType ? 'text-white' : 'text-[#68687E]'
                          } ${
                            errors.brandType
                              ? 'border-red-400/80 focus:border-red-400'
                              : 'border-white/12 focus:border-[#8B3DFF]'
                          }`}
                        >
                          <option value="" disabled className="text-[#68687E]">
                            اختر نوع البراند
                          </option>
                          {BRAND_TYPES.map((type) => (
                            <option
                              key={type}
                              value={type}
                              className="bg-[#0C0D13] text-white"
                            >
                              {type}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          className="pointer-events-none w-4 h-4 text-[#A3A3B8] absolute left-3.5 top-1/2 -translate-y-1/2"
                          aria-hidden="true"
                        />
                      </div>
                      {errors.brandType && (
                        <p
                          id="brandType-error"
                          className="mt-1.5 flex items-center gap-1.5 text-xs text-red-300"
                        >
                          <AlertCircle
                            className="w-3.5 h-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{errors.brandType}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* حقل إضافي يظهر فقط عند اختيار "مجال آخر" */}
                  {values.brandType === OTHER_BRAND_TYPE && (
                    <div>
                      <label
                        htmlFor="customBrandType"
                        className="block text-sm font-medium text-[#E4E4EC] mb-2"
                      >
                        اذكر نوع البراند
                      </label>
                      <input
                        ref={customTypeInputRef}
                        id="customBrandType"
                        name="customBrandType"
                        type="text"
                        required
                        value={values.customBrandType}
                        onChange={(e) =>
                          handleFieldChange('customBrandType', e.target.value)
                        }
                        placeholder="مثال: ديكور وأثاث منزلي"
                        aria-invalid={Boolean(errors.customBrandType)}
                        aria-describedby={
                          errors.customBrandType
                            ? 'customBrandType-error'
                            : undefined
                        }
                        className={`w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#07080C] text-white placeholder-[#68687E] text-sm border transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/40 ${
                          errors.customBrandType
                            ? 'border-red-400/80 focus:border-red-400'
                            : 'border-white/12 focus:border-[#8B3DFF]'
                        }`}
                      />
                      {errors.customBrandType && (
                        <p
                          id="customBrandType-error"
                          className="mt-1.5 flex items-center gap-1.5 text-xs text-red-300"
                        >
                          <AlertCircle
                            className="w-3.5 h-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{errors.customBrandType}</span>
                        </p>
                      )}
                    </div>
                  )}

                  {/* 5. مربع الموافقة الإلزامي */}
                  <div className="pt-1">
                    <label
                      htmlFor="acceptedOperationalFee"
                      className={`flex items-start gap-3.5 p-4 rounded-xl border cursor-pointer transition-colors duration-150 min-h-[44px] ${
                        values.acceptedOperationalFee
                          ? 'bg-[#7C3AED]/[0.08] border-[#7C3AED]/60'
                          : errors.acceptedOperationalFee
                            ? 'bg-red-500/[0.05] border-red-400/70'
                            : 'bg-[#07080C] border-white/12 hover:border-white/25'
                      }`}
                    >
                      <span className="relative flex items-center justify-center w-5 h-5 mt-0.5 shrink-0">
                        <input
                          ref={agreementInputRef}
                          id="acceptedOperationalFee"
                          name="acceptedOperationalFee"
                          type="checkbox"
                          checked={values.acceptedOperationalFee}
                          onChange={(e) =>
                            handleFieldChange(
                              'acceptedOperationalFee',
                              e.target.checked
                            )
                          }
                          aria-invalid={Boolean(errors.acceptedOperationalFee)}
                          aria-describedby={
                            errors.acceptedOperationalFee
                              ? 'agreement-error'
                              : undefined
                          }
                          className="peer sr-only"
                        />
                        <span
                          aria-hidden="true"
                          className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-[#A78BFA] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[#0C0D13] ${
                            values.acceptedOperationalFee
                              ? 'bg-[#7C3AED] border-[#7C3AED] text-white'
                              : 'bg-[#0C0D13] border-white/30 text-transparent'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </span>
                      </span>

                      <span className="text-sm leading-relaxed text-[#E4E4EC] select-none">
                        أقر بصفتي مالك البراند (Brand Owner) بتحمّل مبلغ{' '}
                        <strong className="font-semibold text-white tabular-nums">
                          500 جنيه
                        </strong>{' '}
                        للتكاليف التشغيلية فقط، مع العلم أن تصميم وتطوير الموقع
                        مجاني بالكامل من{' '}
                        <span className="font-semibold text-white">Code Force</span>{' '}
                        للبراند.
                      </span>
                    </label>

                    {errors.acceptedOperationalFee && (
                      <p
                        id="agreement-error"
                        className="mt-2 flex items-center gap-1.5 text-xs text-red-300"
                      >
                        <AlertCircle
                          className="w-3.5 h-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{errors.acceptedOperationalFee}</span>
                      </p>
                    )}
                  </div>

                  {/* 6. زر التسجيل */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full inline-flex items-center justify-center gap-2.5 min-h-[50px] px-6 py-3 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] active:scale-[0.99] text-white font-semibold text-base transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A78BFA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C0D13]"
                    >
                      <MessageCircle className="w-5 h-5" aria-hidden="true" />
                      <span>تسجيل</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </section>
        </div>
      </main>

      <footer className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-8 py-5 border-t border-white/8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#7E7E96]">
        <span>Code Force</span>
        <span>تسجيل البراندات للمواقع المجانية</span>
      </footer>
    </div>
  );
}
