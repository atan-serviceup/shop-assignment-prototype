import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import { vehicle, preferredShops, marketplaceShops, existingRO, shopHours } from "../data";
import type { Shop } from "../data";

// ── Color tokens ──
const C = {
  primary: "#fc6432",
  secondary: "#755bff",
  success: "#2e7d32",
  error: "#d32f2f",
  warning: "#faaf00",
  link: "#0075ff",
  textPrimary: "rgba(0,0,0,0.87)",
  textSecondary: "rgba(0,0,0,0.6)",
  textDisabled: "rgba(0,0,0,0.38)",
  border: "#e0e0e0",
  bgGrey: "#f5f5f5",
  white: "#ffffff",
};

type Screen = "browse" | "schedule" | "roWarning";
type SortOption = "bestMatch" | "distance" | "rating" | "marketplaceRate";

const SORT_LABELS: Record<SortOption, string> = {
  bestMatch: "Best Match",
  distance: "Distance",
  rating: "Rating",
  marketplaceRate: "Marketplace Rate",
};

const ALL_FILTERS = [
  { id: "rivianCertified", label: "Rivian Certified" },
  { id: "fastTurnaround", label: "Fast Turnaround" },
  { id: "showAll", label: "Show All Shops" },
];

const TIME_WINDOWS = [
  "8:00 AM – 12:00 PM",
  "9:00 AM – 1:00 PM",
  "10:00 AM – 2:00 PM",
  "11:00 AM – 3:00 PM",
  "12:00 PM – 4:00 PM",
  "1:00 PM – 5:00 PM",
  "2:00 PM – 6:00 PM",
  "3:00 PM – 7:00 PM",
];

// ── Icons ──
function XIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
function ChevronDown({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}
function ChevronUp({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 15 12 9 18 15" />
    </svg>
  );
}
function ChevronLeft({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}
function ChevronRight({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}
function FilterIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="4" y1="6" x2="20" y2="6" /><line x1="8" y1="12" x2="16" y2="12" /><line x1="11" y1="18" x2="13" y2="18" />
    </svg>
  );
}
function SortIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 4v16m0 0l-3-3m3 3l3-3M17 20V4m0 0l3 3m-3-3l-3 3" />
    </svg>
  );
}
function SearchIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}
function LocationIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
      <circle cx="12" cy="9" r="2.5" />
    </svg>
  );
}
function StarIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  );
}
function ThumbsUpIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 22H4a2 2 0 01-2-2v-7a2 2 0 012-2h3m7-2V5a3 3 0 00-3-3l-4 9v11h11.28a2 2 0 002-1.7l1.38-9a2 2 0 00-2-2.3H14" />
    </svg>
  );
}
function InfoIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  );
}
function CalendarIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}
function ClockIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
    </svg>
  );
}
function WarningIcon({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={C.warning} stroke={C.warning} strokeWidth="0">
      <path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z" />
    </svg>
  );
}
function WrenchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={C.secondary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z" />
    </svg>
  );
}
function ShopPlusIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke={C.primary} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 21h18M3 7v1a3 3 0 006 0V7m0 1a3 3 0 006 0V7m0 1a3 3 0 006 0V7L18 3H6L3 7z" />
      <path d="M5 21V10.85M19 21V10.85" />
      <line x1="14" y1="16" x2="18" y2="16" /><line x1="16" y1="14" x2="16" y2="18" />
    </svg>
  );
}
function SpinnerIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="animate-spin">
      <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
      <path d="M12 2a10 10 0 019.75 7.75" strokeOpacity="1" />
    </svg>
  );
}
function CheckIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
function LockIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0110 0v4" />
    </svg>
  );
}
function ExternalLinkIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={C.primary}>
      <path d="M19 19H5V5h7V3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z" />
    </svg>
  );
}
function SearchXIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke={C.primary} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
      <line x1="8" y1="8" x2="14" y2="14" /><line x1="14" y1="8" x2="8" y2="14" />
    </svg>
  );
}

// ── useClickOutside hook ──
function useClickOutside(ref: React.RefObject<HTMLElement | null>, handler: () => void) {
  useEffect(() => {
    const listener = (e: MouseEvent) => {
      if (!ref.current || ref.current.contains(e.target as Node)) return;
      handler();
    };
    document.addEventListener("mousedown", listener);
    return () => document.removeEventListener("mousedown", listener);
  }, [ref, handler]);
}

// ── Sub-components ──

function JobBanner({ expanded, onToggle }: { expanded: boolean; onToggle: () => void }) {
  return (
    <div onClick={onToggle} className="cursor-pointer rounded-lg px-4 py-3 transition-all" style={{ border: "1.5px solid #755BFF", backgroundColor: "rgba(117, 91, 255, 0.03)", borderRadius: "8px" }}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <WrenchIcon />
          <span className="font-semibold" style={{ color: C.secondary }}>{vehicle.name}</span>
          <span className="text-sm" style={{ color: C.secondary, opacity: 0.7 }}>({vehicle.serviceCount} services)</span>
        </div>
        {expanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
      </div>
      {!expanded && <p className="mt-1 text-sm" style={{ color: C.textSecondary }}>{vehicle.servicesSummary}</p>}
      {expanded && (
        <div className="mt-2 space-y-1">
          {vehicle.services.map((s) => (
            <p key={s.name} className="text-sm" style={{ color: C.textSecondary }}>{s.name} – {s.description}</p>
          ))}
        </div>
      )}
    </div>
  );
}

function CancelFilledIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" opacity="0.7">
      <path d="M12 2C6.47 2 2 6.47 2 12s4.47 10 10 10 10-4.47 10-10S17.53 2 12 2zm5 13.59L15.59 17 12 13.41 8.41 17 7 15.59 10.59 12 7 8.41 8.41 7 12 10.59 15.59 7 17 8.41 13.41 12 17 15.59z" />
    </svg>
  );
}

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span
      className="inline-flex items-center whitespace-nowrap"
      style={{
        backgroundColor: "rgba(0,0,0,0.08)",
        borderRadius: "16px",
        paddingTop: "5px",
        paddingBottom: "5px",
        paddingLeft: "12px",
        paddingRight: "4px",
        gap: "4px",
        color: C.textPrimary,
      }}
    >
      <span style={{ fontSize: "11.4px", lineHeight: "17px" }}>{label}</span>
      <span
        className="flex items-center justify-center flex-shrink-0"
        style={{ width: "22px", height: "22px", cursor: "pointer", color: "rgba(0,0,0,0.6)" }}
        onClick={(e) => { e.stopPropagation(); if (onRemove) onRemove(); }}
      >
        <CancelFilledIcon size={18} />
      </span>
    </span>
  );
}

// ── Filter Button + Dropdown (compact menu) ──
function FilterButtonWithDropdown({
  activeFilters,
  onToggle,
  filterCount,
}: {
  activeFilters: string[];
  onToggle: (id: string) => void;
  filterCount: number;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  useClickOutside(containerRef, () => setOpen(false));

  const isActive = open || filterCount > 0;

  return (
    <div className="relative flex-shrink-0" ref={containerRef}>
      <button
        onClick={() => setOpen(!open)}
        className="inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 font-medium flex-shrink-0"
        style={{
          borderColor: isActive ? C.primary : C.textPrimary,
          color: isActive ? C.primary : C.textPrimary,
          fontSize: "12.3px",
          height: "40px",
        }}
      >
        <FilterIcon /> Filters
        {filterCount > 0 && (
          <span className="w-5 h-5 rounded-full text-white flex items-center justify-center" style={{ backgroundColor: C.primary, fontSize: "10.5px", fontWeight: 500 }}>
            {filterCount}
          </span>
        )}
      </button>
      {open && (
        <div
          className="absolute left-0 top-full mt-1 bg-white rounded-lg z-30 py-2"
          style={{
            boxShadow: "0px 5px 5px -3px rgba(0,0,0,0.2), 0px 8px 10px 1px rgba(0,0,0,0.14), 0px 3px 14px 2px rgba(0,0,0,0.12)",
            minWidth: "220px",
          }}
        >
          {ALL_FILTERS.map((f) => {
            const checked = activeFilters.includes(f.id);
            return (
              <button
                key={f.id}
                onClick={() => onToggle(f.id)}
                className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 transition-colors cursor-pointer"
              >
                <div
                  className="w-[18px] h-[18px] rounded-sm border-2 flex items-center justify-center flex-shrink-0 transition-colors"
                  style={{
                    borderColor: checked ? C.primary : "rgba(0,0,0,0.6)",
                    backgroundColor: checked ? C.primary : "transparent",
                  }}
                >
                  {checked && <span className="text-white"><CheckIcon size={14} /></span>}
                </div>
                <span style={{ color: C.textPrimary, fontSize: "16px", lineHeight: "1.5", letterSpacing: "0.15px" }}>
                  {f.label}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Sort Dropdown ──
function SortDropdown({
  value,
  onChange,
}: {
  value: SortOption;
  onChange: (v: SortOption) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useClickOutside(ref, () => setOpen(false));

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-medium"
        style={{ borderColor: C.border, color: C.textPrimary, height: "40px" }}
      >
        <SortIcon /> {SORT_LABELS[value]} <ChevronDown size={16} />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 bg-white rounded-lg shadow-lg border py-1 z-10 w-48" style={{ borderColor: C.border }}>
          {(Object.keys(SORT_LABELS) as SortOption[]).map((opt) => (
            <button
              key={opt}
              onClick={() => { onChange(opt); setOpen(false); }}
              className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50"
              style={{
                color: C.textPrimary,
                backgroundColor: value === opt ? "rgba(252,100,50,0.06)" : "transparent",
                fontWeight: value === opt ? 600 : 400,
              }}
            >
              {SORT_LABELS[opt]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Calendar Picker ──
function CalendarPicker({
  selectedDay,
  onSelect,
  onClose,
}: {
  selectedDay: number;
  onSelect: (day: number) => void;
  onClose: () => void;
}) {
  const [viewMonth, setViewMonth] = useState(new Date().getMonth());
  const [viewYear, setViewYear] = useState(new Date().getFullYear());
  const ref = useRef<HTMLDivElement>(null);
  useClickOutside(ref, onClose);

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
  const today = new Date();
  const todayDay = today.getMonth() === viewMonth && today.getFullYear() === viewYear ? today.getDate() : -1;

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(viewYear - 1); }
    else setViewMonth(viewMonth - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(viewYear + 1); }
    else setViewMonth(viewMonth + 1);
  };

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div ref={ref} className="absolute left-0 top-full mt-1 bg-white rounded-lg shadow-xl border z-30 p-4 w-72" style={{ borderColor: C.border }}>
      {/* Month nav */}
      <div className="flex items-center justify-between mb-3">
        <span className="font-semibold text-sm" style={{ color: C.textPrimary }}>
          {monthNames[viewMonth]} {viewYear}
        </span>
        <div className="flex gap-1">
          <button onClick={prevMonth} className="p-1 rounded hover:bg-gray-100"><ChevronLeft size={18} /></button>
          <button onClick={nextMonth} className="p-1 rounded hover:bg-gray-100"><ChevronRight size={18} /></button>
        </div>
      </div>
      {/* Day headers */}
      <div className="grid grid-cols-7 gap-0 mb-1">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
          <div key={d} className="text-center text-xs font-medium py-1" style={{ color: C.textSecondary }}>{d}</div>
        ))}
      </div>
      {/* Day cells */}
      <div className="grid grid-cols-7 gap-0">
        {cells.map((day, i) => (
          <div key={i} className="flex items-center justify-center">
            {day ? (
              <button
                onClick={() => { onSelect(day); onClose(); }}
                className="w-8 h-8 rounded-full text-sm flex items-center justify-center transition-colors"
                style={{
                  backgroundColor: day === selectedDay ? C.primary : "transparent",
                  color: day === selectedDay ? "white" : day === todayDay ? C.primary : C.textPrimary,
                  fontWeight: day === todayDay || day === selectedDay ? 600 : 400,
                  border: day === todayDay && day !== selectedDay ? `1px solid ${C.border}` : "none",
                }}
              >
                {day}
              </button>
            ) : (
              <div className="w-8 h-8" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Time Picker Dropdown ──
function TimePicker({
  value,
  onChange,
  onClose,
}: {
  value: string;
  onChange: (v: string) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useClickOutside(ref, onClose);

  return (
    <div ref={ref} className="absolute left-0 right-0 top-full mt-1 bg-white rounded-lg shadow-xl border z-30 max-h-64 overflow-auto" style={{ borderColor: C.border }}>
      {TIME_WINDOWS.map((tw) => (
        <button
          key={tw}
          onClick={() => { onChange(tw); onClose(); }}
          className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center justify-between border-b"
          style={{ color: tw === value ? C.primary : C.textPrimary, borderColor: C.border }}
        >
          {tw}
          {tw === value && <CheckIcon size={14} />}
        </button>
      ))}
    </div>
  );
}

// ── Skeleton Loading Cards ──
function SkeletonCard() {
  return (
    <div className="flex items-center px-4 py-3 gap-4" style={{ backgroundColor: C.bgGrey, borderRadius: "4px" }}>
      {/* Avatar placeholder — matches 112×112 shop card avatar */}
      <div className="flex-shrink-0 rounded-lg skeleton-shimmer" style={{ width: "112px", height: "112px", backgroundColor: "#e8e8e8", borderRadius: "8px" }} />
      {/* Text lines — matches shop card info column */}
      <div className="flex-1 flex flex-col gap-3 py-1">
        <div className="skeleton-shimmer rounded" style={{ width: "50%", height: "14px", backgroundColor: "#e0e0e0" }} />
        <div className="skeleton-shimmer rounded" style={{ width: "75%", height: "12px", backgroundColor: "#e8e8e8" }} />
        <div className="skeleton-shimmer rounded" style={{ width: "35%", height: "12px", backgroundColor: "#ececec" }} />
      </div>
    </div>
  );
}

function ShopListSkeleton() {
  return (
    <div className="space-y-3 py-4">
      <SkeletonCard />
      <SkeletonCard />
      <SkeletonCard />
    </div>
  );
}

// ── Best Match Info Tooltip ──
function BestMatchInfoTip() {
  const [show, setShow] = useState(false);
  return (
    <span
      className="relative inline-flex items-center cursor-help"
      style={{ color: C.textSecondary }}
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
      onClick={(e) => { e.stopPropagation(); setShow(!show); }}
    >
      <InfoIcon size={20} />
      {show && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 8px)",
            left: "50%",
            transform: "translateX(-50%)",
            backgroundColor: "#424242",
            color: "#fff",
            padding: "6px 12px",
            borderRadius: "6px",
            fontSize: "12px",
            fontWeight: 500,
            whiteSpace: "nowrap",
            zIndex: 9999,
            pointerEvents: "none",
            fontFamily: "'DM Sans', sans-serif",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: "-5px",
              left: "50%",
              transform: "translateX(-50%)",
              width: 0,
              height: 0,
              borderLeft: "6px solid transparent",
              borderRight: "6px solid transparent",
              borderBottom: "6px solid #424242",
            }}
          />
          Closest shop · Fastest turnaround · Preferred rate
        </div>
      )}
    </span>
  );
}

// ── Shop Card ──
function ShopCard({ shop, selected, onSelect }: { shop: Shop; selected: boolean; onSelect: () => void }) {
  return (
    <div
      className="flex flex-col cursor-pointer transition-colors"
      style={{ backgroundColor: C.bgGrey, borderRadius: "4px" }}
      onClick={onSelect}
    >
      {/* Best Match row — only on first card */}
      {shop.isBestMatch && (
        <div className="flex items-center gap-2 pt-2 pl-3">
          <div className="inline-flex items-center gap-1 rounded px-2 py-0.5" style={{ backgroundColor: "rgba(0,117,255,0.08)" }}>
            <ThumbsUpIcon />
            <span className="font-semibold" style={{ color: C.link, fontSize: "11px", lineHeight: "16px" }}>Best Match</span>
          </div>
          <BestMatchInfoTip />
        </div>
      )}

      {/* Content row */}
      <div className="flex items-start justify-between px-4 py-2">
        {/* Left group: avatar + info */}
        <div className="flex gap-4 items-center">
          {/* Avatar — 112×112 per Figma */}
          <div className="flex-shrink-0 rounded-lg flex items-center justify-center text-white font-normal" style={{ background: shop.avatarGradient, width: "112px", height: "112px", fontSize: "20px", letterSpacing: "0.14px", borderRadius: "8px" }}>
            {shop.initials}
          </div>

          {/* Info column */}
          <div className="flex flex-col gap-3 justify-center py-1" style={{ width: "281px" }}>
            <div className="flex flex-col gap-1">
              {/* Name */}
              <p className="font-medium" style={{ color: C.textPrimary, fontSize: "16px", lineHeight: "1.33" }}>{shop.name}</p>
              {/* Address */}
              <p style={{ color: "rgba(0,0,0,0.6)", fontSize: "12px", lineHeight: "1.14" }}>{shop.address}</p>
              {/* Service coverage */}
              {shop.coversAll ? (
                <p className="font-medium" style={{ color: C.success, fontSize: "12px", lineHeight: "1.14" }}>&#10003;&ensp;Covers all services</p>
              ) : (
                <p className="font-medium" style={{ color: "#d98000", fontSize: "12px", lineHeight: "1.14" }}>&#10007;&ensp;Doesn't cover: {shop.missingServices.join(", ")}</p>
              )}
            </div>
            {/* Capability chips */}
            {shop.chips.length > 0 && (
              <div className="flex flex-wrap" style={{ gap: "6px 8px" }}>
                {shop.chips.map((chip) => {
                  const isRivian = chip.toLowerCase().includes("rivian");
                  const chipColor = isRivian ? C.secondary : C.success;
                  return (
                    <span key={chip} className="rounded-full border px-1 py-0.5" style={{ borderColor: chipColor, color: chipColor, fontSize: "13px", lineHeight: "18px", letterSpacing: "0.16px", maxHeight: "24px", minHeight: "24px", display: "flex", alignItems: "center", paddingLeft: "10px", paddingRight: "10px" }}>{chip}</span>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right column: distance, rating, radio */}
        <div className="flex flex-col items-end justify-between self-stretch" style={{ width: "55px", paddingLeft: "16px" }}>
          <div className="flex flex-col items-end gap-0.5 pt-1">
            <span style={{ color: C.textPrimary, fontSize: "12px", lineHeight: "1.14" }}>{shop.distance}</span>
            <span style={{ color: shop.rating !== null ? "#545454" : C.textDisabled, fontSize: "11px" }}>★ {shop.rating !== null ? shop.rating : "–"}</span>
          </div>
          <div className="flex items-center" style={{ paddingLeft: "18px", paddingTop: "9px", paddingBottom: "9px" }}>
            <div className="rounded-full border-2 flex items-center justify-center transition-colors" style={{ width: "20px", height: "20px", borderColor: selected ? C.primary : C.border }}>
              {selected && <div className="rounded-full" style={{ width: "10px", height: "10px", backgroundColor: C.primary }} />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main Modal ──

export function ShopAssignmentModal({ onClose }: { onClose: () => void }) {
  const [screen, setScreen] = useState<Screen>("browse");
  const [bannerExpanded, setBannerExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<"preferred" | "marketplace">("preferred");
  const [selectedShop, setSelectedShop] = useState<Shop | null>(null);
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>("bestMatch");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  // filterDrawerOpen removed — FilterButtonWithDropdown manages its own open state
  const [loading, setLoading] = useState(false);
  const [showZipUnknown, setShowZipUnknown] = useState(false);
  const [showEmptyState, setShowEmptyState] = useState(false);
  const [shopsLoading, setShopsLoading] = useState(true);
  const [zipCode, setZipCode] = useState("");
  const [activeZip, setActiveZip] = useState("94102");
  const [zipDialogOpen, setZipDialogOpen] = useState(false);
  const [zipDialogValue, setZipDialogValue] = useState("94102");

  // Schedule state
  const [selectedDay, setSelectedDay] = useState(new Date().getDate());
  const [selectedTime, setSelectedTime] = useState("8:00 AM – 12:00 PM");
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [timePickerOpen, setTimePickerOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);

  // Simulate loading on tab switch and initial load
  useEffect(() => {
    setShopsLoading(true);
    const t = setTimeout(() => setShopsLoading(false), 1200);
    return () => clearTimeout(t);
  }, [activeTab]);

  // Active filter chip labels
  const activeFilterChips = useMemo(() => {
    return activeFilters
      .map((id) => ALL_FILTERS.find((f) => f.id === id))
      .filter(Boolean) as typeof ALL_FILTERS;
  }, [activeFilters]);

  const filterCount = activeFilters.length;

  // Get base shop list
  const baseShops = activeTab === "preferred" ? preferredShops : marketplaceShops;

  // Apply filters
  const filteredShops = useMemo(() => {
    let shops = [...baseShops];

    // "Show All Shops" — bypass all other filters
    if (activeFilters.includes("showAll")) {
      // no filtering, show everything
    } else {
      // Filter: Rivian Certified
      if (activeFilters.includes("rivianCertified")) {
        shops = shops.filter((s) => s.chips.includes("Rivian Certified"));
      }
      // Filter: Fast Turnaround
      if (activeFilters.includes("fastTurnaround")) {
        shops = shops.filter((s) => s.chips.includes("Fast Turnaround"));
      }
    }

    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      shops = shops.filter((s) => s.name.toLowerCase().includes(q) || s.address.toLowerCase().includes(q));
    }

    // Sort
    if (sortBy === "bestMatch") {
      // Best Match: composite score of distance, turnaround, rating, and preferred status
      const bestMatchScore = (s: Shop) => {
        let score = 0;
        // Distance: closer is better (max ~10 pts for 0 mi, 0 pts for 10+ mi)
        score += Math.max(0, 10 - parseFloat(s.distance));
        // Rating: up to 5 pts
        score += (s.rating ?? 0);
        // Fast Turnaround chip: +3 pts
        if (s.chips.includes("Fast Turnaround")) score += 3;
        // Preferred shop (id starts with "p"): +5 pts
        if (s.id.startsWith("p")) score += 5;
        // Covers all services: +4 pts
        if (s.coversAll) score += 4;
        return score;
      };
      shops.sort((a, b) => bestMatchScore(b) - bestMatchScore(a));
    } else if (sortBy === "distance") {
      shops.sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance));
    } else if (sortBy === "rating") {
      shops.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    } else if (sortBy === "marketplaceRate") {
      // Marketplace rate: prioritize non-preferred (marketplace) shops, then by distance
      shops.sort((a, b) => {
        const aPref = a.id.startsWith("p") ? 1 : 0;
        const bPref = b.id.startsWith("p") ? 1 : 0;
        if (aPref !== bPref) return aPref - bPref;
        return parseFloat(a.distance) - parseFloat(b.distance);
      });
    }

    return shops;
  }, [baseShops, activeFilters, searchQuery, sortBy, activeTab]);

  const handleNextSchedule = useCallback(() => {
    if (selectedShop) setScreen("schedule");
  }, [selectedShop]);

  const handleAssignShop = useCallback(() => {
    setLoading(true);
    setTimeout(() => { setLoading(false); setScreen("roWarning"); }, 2000);
  }, []);

  const handleFindShops = useCallback(() => {
    if (zipCode.length === 5) { setShowZipUnknown(false); setScreen("browse"); }
  }, [zipCode]);

  const removeFilter = useCallback((id: string) => {
    setActiveFilters((prev) => prev.filter((f) => f !== id));
  }, []);

  const toggleFilter = useCallback((id: string) => {
    setActiveFilters((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
  }, []);

  // ── Render helpers ──
  const renderHeader = () => (
    <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: C.border, flexShrink: 0 }}>
      <h2 className="text-xl font-bold" style={{ color: C.textPrimary }}>Assign Repair Shop</h2>
      <button onClick={onClose} className="p-1 rounded hover:bg-gray-100 transition-colors" style={{ color: C.textSecondary }}><XIcon size={22} /></button>
    </div>
  );

  const renderFooter = (left: React.ReactNode, right: React.ReactNode) => (
    <div className="flex items-center justify-between px-6 py-4 border-t" style={{ borderColor: C.border, flexShrink: 0 }}>{left}{right}</div>
  );

  const outlinedBtn = (label: string, onClick: () => void) => (
    <button onClick={onClick} className="px-5 py-2 rounded-full border font-medium text-sm transition-colors hover:bg-gray-50" style={{ borderColor: C.textPrimary, color: C.textPrimary }}>{label}</button>
  );

  const primaryBtn = (label: string, onClick: () => void, disabled = false) => (
    <button onClick={onClick} disabled={disabled} className="px-5 py-2 rounded-full font-medium text-sm text-white transition-colors" style={{ backgroundColor: disabled ? "#ccc" : C.primary, color: disabled ? C.textDisabled : C.white, cursor: disabled ? "not-allowed" : "pointer" }}>{label}</button>
  );

  const loadingBtn = () => (
    <button disabled className="px-5 py-2 rounded-full font-medium text-sm flex items-center gap-2" style={{ backgroundColor: "#eee", color: C.textDisabled, cursor: "not-allowed" }}><SpinnerIcon /> Checking...</button>
  );

  // ── SCREEN: Browse Shops ──
  const renderBrowse = () => (
    <>
      {renderHeader()}

      {/* ── Fixed section: banner + filters + tabs + location ── */}
      <div className="px-6 pt-4 space-y-4" style={{ flexShrink: 0 }}>
        <JobBanner expanded={bannerExpanded} onToggle={() => setBannerExpanded(!bannerExpanded)} />

        {/* Filter row */}
        {!showZipUnknown ? (
          <div className="flex items-center gap-2 flex-nowrap">
            <FilterButtonWithDropdown
              activeFilters={activeFilters}
              onToggle={toggleFilter}
              filterCount={filterCount}
            />
            {activeFilterChips.map((f) => (
              <FilterChip
                key={f.id}
                label={f.label}
                onRemove={() => removeFilter(f.id)}
              />
            ))}
            <div className="ml-auto flex-shrink-0">
              <SortDropdown value={sortBy} onChange={setSortBy} />
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button className="inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 font-medium" style={{ borderColor: C.textPrimary, color: C.textPrimary, fontSize: "12.3px", height: "40px" }}>
              <FilterIcon /> Filters
            </button>
            <div className="ml-auto">
              <SortDropdown value={sortBy} onChange={setSortBy} />
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex border-b" style={{ borderColor: C.border }}>
          {(["preferred", "marketplace"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); setSelectedShop(null); setShowEmptyState(false); setSearchQuery(""); setSearchOpen(false); }}
              className="flex-1 pb-2 text-center text-sm font-medium transition-colors"
              style={{ color: activeTab === tab ? C.primary : C.textSecondary, borderBottom: activeTab === tab ? `2px solid ${C.primary}` : "2px solid transparent" }}
            >
              {tab === "preferred" ? "Preferred Shops" : "Marketplace"}
            </button>
          ))}
        </div>

        {/* Search field */}
        {searchOpen && !showZipUnknown && (
          <div className="flex items-center border-2 rounded-lg px-3 py-2 gap-2" style={{ borderColor: C.primary }}>
            <SearchIcon size={18} />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search shops"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 text-sm outline-none bg-transparent"
              style={{ color: C.textPrimary }}
              autoFocus
            />
            <button onClick={() => { setSearchQuery(""); setSearchOpen(false); }} className="opacity-60 hover:opacity-100"><XIcon size={18} /></button>
          </div>
        )}

        {/* Location line */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-1" style={{ color: C.textSecondary }}>
            Showing shops near
            <span className="inline-flex items-center gap-0.5"><LocationIcon /></span>
            {showZipUnknown ? (
              <span>Unknown Location</span>
            ) : (
              <>
                <span onClick={() => { setZipDialogValue(activeZip); setZipDialogOpen(true); }} style={{ color: C.link, cursor: "pointer" }}>{activeZip}</span>
                <span>· <span style={{ fontWeight: 600, color: "rgba(0,0,0,0.7)" }}>{showEmptyState ? "0" : filteredShops.length}</span> results</span>
              </>
            )}
          </div>
          {!showZipUnknown && !searchOpen && (
            <button onClick={() => { setSearchOpen(true); setTimeout(() => searchInputRef.current?.focus(), 50); }} style={{ color: C.textSecondary }}><SearchIcon /></button>
          )}
        </div>

        {/* Search result count */}
        {searchQuery && !showZipUnknown && (
          <p className="text-xs" style={{ color: C.textSecondary }}>
            {filteredShops.length} result{filteredShops.length !== 1 ? "s" : ""} for "{searchQuery}"
          </p>
        )}
      </div>

      {/* ── Scrollable section: shop list only ── */}
      <div className="px-6 relative" style={{ flex: "1 1 0%", minHeight: 0, overflowY: "auto" }}>
        {/* Shop list / Empty states */}
        {shopsLoading ? (
          <ShopListSkeleton />
        ) : showZipUnknown ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: "#fef3c7" }}>
              <WarningIcon size={32} />
            </div>
            <h3 className="text-lg font-bold mb-2" style={{ color: C.textPrimary }}>Vehicle location unavailable</h3>
            <p className="text-sm mb-6" style={{ color: C.textSecondary }}>
              We couldn't determine the vehicle's zip code.<br />Enter one below to find nearby repair shops.
            </p>
            <div className="flex items-center gap-3">
              <input type="text" placeholder="Zip Code" maxLength={5} value={zipCode} onChange={(e) => setZipCode(e.target.value.replace(/\D/g, ""))}
                className="border rounded-lg px-4 py-2 text-sm w-36 outline-none focus:border-gray-400" style={{ borderColor: C.border }} />
              {primaryBtn("Find Shops", handleFindShops, zipCode.length !== 5)}
            </div>
          </div>
        ) : showEmptyState ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: "#ede9fe" }}>
              <ShopPlusIcon />
            </div>
            <h3 className="text-lg font-bold mb-2" style={{ color: C.textPrimary }}>No shops found near {activeZip} — try inviting one</h3>
            <p className="text-sm mb-6" style={{ color: C.textSecondary }}>They'll show up here and become available for routing repairs.<br />Setup can take a few days.</p>
            {primaryBtn("Invite a Shop", () => {})}
          </div>
        ) : filteredShops.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-xl flex items-center justify-center mb-4" style={{ backgroundColor: C.bgGrey }}>
              <SearchXIcon />
            </div>
            <h3 className="text-base font-bold mb-1" style={{ color: C.textPrimary }}>No shops found near {activeZip}</h3>
            <p className="text-sm" style={{ color: C.textSecondary }}>Try adjusting your filters or search.</p>
          </div>
        ) : (
          <>
            <div className="space-y-3 py-4">
              {filteredShops.map((shop) => (
                <ShopCard key={shop.id} shop={shop} selected={selectedShop?.id === shop.id} onSelect={() => setSelectedShop(shop)} />
              ))}
              {/* Invite a shop link — preferred tab only */}
              {activeTab === "preferred" && filteredShops.length > 0 && (
                <div className="flex items-center justify-center gap-1 py-3 cursor-pointer rounded">
                  <span className="font-medium" style={{ color: C.primary, fontSize: "16px", lineHeight: "1.33" }}>Invite a shop to join your network</span>
                  <ExternalLinkIcon size={18} />
                </div>
              )}
            </div>
            {/* Scroll fade gradient */}
            <div className="pointer-events-none sticky bottom-0 left-0 right-0" style={{ height: "60px", background: "linear-gradient(to bottom, rgba(255,255,255,0), rgba(255,255,255,0.95))", marginTop: "-60px" }} />
          </>
        )}
      </div>

      {renderFooter(outlinedBtn("Cancel", onClose), primaryBtn("Next: Schedule", handleNextSchedule, !selectedShop))}
    </>
  );

  // ── SCREEN: Schedule Drop-off ──
  const renderSchedule = () => (
    <>
      {renderHeader()}
      <div className="px-6 pt-4 space-y-4 flex-1 overflow-auto">
        <JobBanner expanded={bannerExpanded} onToggle={() => setBannerExpanded(!bannerExpanded)} />

        {selectedShop && (
          <div className="rounded-lg p-4 flex items-center gap-3" style={{ backgroundColor: "rgba(117, 91, 255, 0.03)", border: "1.5px solid #755BFF", borderRadius: "8px" }}>
            <div className="flex-shrink-0 w-14 h-14 rounded-lg flex items-center justify-center text-white font-bold" style={{ background: selectedShop.avatarGradient }}>{selectedShop.initials}</div>
            <div>
              <p className="font-semibold" style={{ color: C.secondary }}>{selectedShop.name}</p>
              <p className="text-sm" style={{ color: C.textSecondary }}>{selectedShop.address}, USA</p>
            </div>
          </div>
        )}

        <div>
          <h3 className="text-lg font-bold" style={{ color: C.textPrimary }}>Schedule Drop-off</h3>
          <p className="text-sm mt-1" style={{ color: C.textSecondary }}>Choose when you'd like to drop off the vehicle at {selectedShop?.name}.</p>
        </div>

        {/* Date & Time pickers */}
        <div className="grid grid-cols-2 gap-4">
          {/* Date picker */}
          <div className="relative">
            <label className="text-xs font-medium" style={{ color: C.textSecondary }}>Date PDT *</label>
            <div
              onClick={() => { setCalendarOpen(!calendarOpen); setTimePickerOpen(false); }}
              className="mt-1 flex items-center border rounded-lg px-3 py-2.5 cursor-pointer hover:border-gray-400 transition-colors"
              style={{ borderColor: calendarOpen ? C.primary : C.border }}
            >
              <span className="flex-1 text-sm" style={{ color: C.textPrimary }}>{String(new Date().getMonth() + 1).padStart(2, "0")}/{String(selectedDay).padStart(2, "0")}/{new Date().getFullYear()}</span>
              <CalendarIcon />
            </div>
            {calendarOpen && (
              <CalendarPicker selectedDay={selectedDay} onSelect={setSelectedDay} onClose={() => setCalendarOpen(false)} />
            )}
          </div>

          {/* Time picker */}
          <div className="relative">
            <label className="text-xs font-medium" style={{ color: C.textSecondary }}>Time (PDT) *</label>
            <div
              onClick={() => { setTimePickerOpen(!timePickerOpen); setCalendarOpen(false); }}
              className="mt-1 flex items-center border rounded-lg px-3 py-2.5 cursor-pointer hover:border-gray-400 transition-colors"
              style={{ borderColor: timePickerOpen ? C.primary : C.border }}
            >
              <span className="flex-1 text-sm" style={{ color: C.textPrimary }}>{selectedTime}</span>
              <ClockIcon />
            </div>
            {timePickerOpen && (
              <TimePicker value={selectedTime} onChange={setSelectedTime} onClose={() => setTimePickerOpen(false)} />
            )}
          </div>
        </div>

        {/* Info alert */}
        <div className="flex items-start gap-2 rounded-lg p-3" style={{ backgroundColor: "#e3f2fd" }}>
          <span className="mt-0.5" style={{ color: "#0288d1" }}><InfoIcon size={18} /></span>
          <p className="text-sm" style={{ color: "#0288d1" }}>The time you requested is not guaranteed, the shop will confirm availability.</p>
        </div>

        {/* Shop hours */}
        <div>
          <h4 className="font-bold text-sm mb-2" style={{ color: C.textPrimary }}>Shop Hours (PDT)</h4>
          <div className="grid grid-cols-2 gap-x-8 gap-y-1">
            {shopHours.map((h) => (
              <div key={h.day} className="flex justify-between text-sm">
                <span style={{ color: C.textPrimary }}>{h.day}</span>
                <span style={{ color: C.textSecondary }}>{h.hours}</span>
              </div>
            ))}
          </div>
          <p className="text-xs mt-3 italic" style={{ color: C.textSecondary }}>Same-day service can be requested up to the end of business hours on Tuesdays.</p>
        </div>
      </div>

      {renderFooter(outlinedBtn("Back", () => setScreen("browse")), loading ? loadingBtn() : primaryBtn("Assign Shop", handleAssignShop))}
    </>
  );

  // ── SCREEN: Existing RO Warning ──
  const renderROWarning = () => (
    <>
      {renderHeader()}
      <div className="px-6 pt-4 space-y-6 flex-1 overflow-auto">
        <JobBanner expanded={bannerExpanded} onToggle={() => setBannerExpanded(!bannerExpanded)} />
        <div className="flex flex-col items-center text-center pt-8">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: "#fef3c7" }}>
            <WarningIcon size={32} />
          </div>
          <h3 className="text-lg font-bold" style={{ color: C.textPrimary }}>An Active Repair Order Already Exists For This Vehicle</h3>
        </div>
        <div className="border rounded-lg overflow-hidden" style={{ borderColor: C.border }}>
          {[
            ["RO #", existingRO.roNumber],
            ["Created", existingRO.created],
            ["Shop", existingRO.shop],
            ["Vehicle", existingRO.vehicle],
            ["Services", existingRO.services],
          ].map(([label, value], i) => (
            <div key={label} className="flex text-sm px-4 py-3" style={{ borderBottom: i < 4 ? `1px solid ${C.border}` : "none", backgroundColor: i % 2 === 0 ? C.white : C.bgGrey }}>
              <span className="w-24 flex-shrink-0 font-medium" style={{ color: C.textSecondary }}>{label}</span>
              <span style={{ color: C.textPrimary }}>{value}</span>
            </div>
          ))}
        </div>
      </div>
      {renderFooter(
        outlinedBtn("Cancel Assignment", onClose),
        primaryBtn("View Existing Order", () => {})
      )}
    </>
  );

  // ── Demo controls ──
  const renderDemoControls = () => (
    <div className="absolute -top-12 left-0 right-0 flex justify-center gap-2">
      {[
        { label: "Normal", action: () => { setShowZipUnknown(false); setShowEmptyState(false); setScreen("browse"); } },
        { label: "No Zip", action: () => { setShowZipUnknown(true); setShowEmptyState(false); setScreen("browse"); } },
        { label: "No Preferred", action: () => { setShowZipUnknown(false); setShowEmptyState(true); setActiveTab("preferred"); setScreen("browse"); } },
      ].map((ctrl) => (
        <button key={ctrl.label} onClick={ctrl.action} className="px-3 py-1 rounded-full text-xs font-medium bg-white shadow border hover:bg-gray-50"
          style={{ borderColor: C.border, color: C.textSecondary }}>{ctrl.label}</button>
      ))}
    </div>
  );

  // Zip code → city name lookup (simple mapping for prototype)
  const zipCityMap: Record<string, string> = {
    "94102": "San Francisco, CA",
    "94103": "San Francisco, CA",
    "94107": "San Francisco, CA",
    "94123": "San Francisco, CA",
    "94607": "Oakland, CA",
    "94621": "Oakland, CA",
    "95054": "Santa Clara, CA",
    "95128": "San Jose, CA",
    "95123": "San Jose, CA",
    "94063": "Redwood City, CA",
    "94577": "San Leandro, CA",
    "94080": "South San Francisco, CA",
  };
  const zipCity = zipCityMap[zipDialogValue] || (zipDialogValue.length === 5 ? "California" : "");

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4">
      <div className="relative bg-white rounded-xl shadow-2xl flex flex-col overflow-hidden" style={{ width: "680px", maxWidth: "100%", height: "min(900px, 95vh)", fontFamily: "'DM Sans', sans-serif" }}>
        {renderDemoControls()}
        {screen === "browse" && renderBrowse()}
        {screen === "schedule" && renderSchedule()}
        {screen === "roWarning" && renderROWarning()}

        {/* Zip Code Dialog Overlay */}
        {zipDialogOpen && (
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center z-50" style={{ borderRadius: "12px" }}>
            <div className="bg-white rounded-xl shadow-2xl p-6" style={{ width: "320px", fontFamily: "'DM Sans', sans-serif" }}>
              <h3 className="text-lg font-bold mb-2" style={{ color: C.textPrimary }}>Shops Near Location</h3>
              <p className="text-sm mb-4" style={{ color: C.textSecondary }}>
                Shops are filtered by proximity to this zip code. Change it to search a different area.
              </p>
              <div className="mb-1">
                <label className="text-xs font-medium" style={{ color: C.textSecondary }}>Zip Code</label>
                <input
                  type="text"
                  maxLength={5}
                  value={zipDialogValue}
                  onChange={(e) => setZipDialogValue(e.target.value.replace(/\D/g, ""))}
                  className="w-full border-2 rounded-lg px-3 py-2.5 text-sm outline-none mt-1"
                  style={{ borderColor: C.primary, color: C.textPrimary }}
                  autoFocus
                />
              </div>
              <p className="text-sm mb-5" style={{ color: C.textSecondary }}>{zipCity}</p>
              <div className="flex items-center justify-end gap-3">
                <button
                  onClick={() => setZipDialogOpen(false)}
                  className="px-5 py-2 rounded-full font-medium text-sm"
                  style={{ color: C.textSecondary }}
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (zipDialogValue.length === 5) {
                      setActiveZip(zipDialogValue);
                      setZipDialogOpen(false);
                      // Show skeleton then empty state for new zip
                      setShopsLoading(true);
                      setActiveTab("preferred");
                      setTimeout(() => {
                        setShopsLoading(false);
                        setShowEmptyState(true);
                      }, 1200);
                    }
                  }}
                  disabled={zipDialogValue.length !== 5}
                  className="px-5 py-2 rounded-full font-medium text-sm text-white"
                  style={{
                    backgroundColor: zipDialogValue.length === 5 ? C.primary : "#ccc",
                    cursor: zipDialogValue.length === 5 ? "pointer" : "not-allowed",
                  }}
                >
                  Update
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
