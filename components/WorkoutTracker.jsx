'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { buildInitialData } from '@/lib/defaultData';
import {
  loadData,
  saveData,
  todayISO,
  formatThaiDate,
  downloadJSON,
} from '@/lib/storage';

const DAYS = ['A', 'B', 'C', 'D'];

export default function WorkoutTracker() {
  const [mounted, setMounted] = useState(false);
  const [data, setData] = useState(buildInitialData);
  const [program, setProgram] = useState('A');
  const [openHistory, setOpenHistory] = useState(null);
  const [showLog, setShowLog] = useState(false);
  const [weightInputs, setWeightInputs] = useState({});
  const [toast, setToast] = useState(null);
  const fileInputRef = useRef(null);
  const toastTimer = useRef(null);

  // Load from localStorage once, on the client only.
  useEffect(() => {
    const loaded = loadData();
    setData(loaded);
    const inputs = {};
    Object.values(loaded.exercises).forEach((ex) => {
      inputs[ex.name] = ex.weight === null ? '' : String(ex.weight);
    });
    setWeightInputs(inputs);
    setMounted(true);
  }, []);

  // Persist on every change, once mounted.
  useEffect(() => {
    if (!mounted) return;
    saveData(data);
  }, [data, mounted]);

  function notify(message) {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  }

  const exerciseNames = data.programs[program] || [];

  const checkedCount = useMemo(() => {
    const checks = data.checks[program] || {};
    return Object.values(checks).filter(Boolean).length;
  }, [data.checks, program]);

  function toggleCheck(name) {
    setData((prev) => ({
      ...prev,
      checks: {
        ...prev.checks,
        [program]: {
          ...prev.checks[program],
          [name]: !prev.checks[program]?.[name],
        },
      },
    }));
  }

  function handleWeightChange(name, value) {
    setWeightInputs((prev) => ({ ...prev, [name]: value }));
  }

  function commitWeight(name) {
    const raw = weightInputs[name];
    const ex = data.exercises[name];
    if (!ex || ex.unit === 'Bodyweight') return;

    const parsed = raw === '' ? null : parseFloat(raw);
    const oldWeight = ex.weight;
    if (parsed === oldWeight || (parsed === null && oldWeight === null)) return;
    if (parsed !== null && Number.isNaN(parsed)) {
      // revert invalid input
      setWeightInputs((prev) => ({
        ...prev,
        [name]: oldWeight === null ? '' : String(oldWeight),
      }));
      return;
    }

    setData((prev) => {
      const prevEx = prev.exercises[name];
      const historyEntry = {
        date: todayISO(),
        from: prevEx.weight,
        to: parsed,
      };
      return {
        ...prev,
        exercises: {
          ...prev.exercises,
          [name]: {
            ...prevEx,
            weight: parsed,
            history: [historyEntry, ...prevEx.history],
          },
        },
      };
    });
    notify(`อัปเดตน้ำหนัก ${name}`);
  }

  function saveToday() {
    const checks = data.checks[program] || {};
    const completed = exerciseNames.filter((n) => checks[n]);
    const session = {
      id: `${Date.now()}`,
      date: todayISO(),
      program,
      completed,
      total: exerciseNames.length,
    };
    setData((prev) => ({
      ...prev,
      sessions: [session, ...prev.sessions],
      checks: { ...prev.checks, [program]: {} },
    }));
    notify(`บันทึกวันนี้แล้ว — โปรแกรม ${program}`);
  }

  function handleExport() {
    downloadJSON(data, `fbeod-backup-${todayISO()}.json`);
    notify('เอ็กซ์พอร์ตไฟล์แล้ว');
  }

  function handleImportClick() {
    fileInputRef.current?.click();
  }

  function handleImportFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed !== 'object' || !parsed.exercises) {
          throw new Error('invalid shape');
        }
        setData(parsed);
        const inputs = {};
        Object.values(parsed.exercises).forEach((ex) => {
          inputs[ex.name] = ex.weight === null ? '' : String(ex.weight);
        });
        setWeightInputs(inputs);
        notify('นำเข้าข้อมูลสำเร็จ');
      } catch (err) {
        console.error(err);
        notify('ไฟล์ไม่ถูกต้อง นำเข้าไม่สำเร็จ');
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  }

  if (!mounted) {
    return (
      <div className="min-h-dvh flex items-center justify-center text-ink-400 text-sm">
        กำลังโหลด...
      </div>
    );
  }

  return (
    <div className="min-h-dvh pb-28">
      {/* Header */}
      <header className="px-5 pt-6 pb-4 flex items-start justify-between">
        <div>
          <p className="font-display text-3xl font-bold tracking-wide text-ink-200 leading-none">
            FBEOD
          </p>
          <p className="text-xs text-ink-400 mt-1 tracking-wide">
            WORKOUT TRACKER
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleExport}
            className="w-11 h-11 rounded-xl bg-ink-850 border border-ink-700 flex items-center justify-center active:bg-ink-800"
            aria-label="ส่งออกข้อมูล"
            title="ส่งออกข้อมูล (JSON)"
          >
            <IconExport />
          </button>
          <button
            onClick={handleImportClick}
            className="w-11 h-11 rounded-xl bg-ink-850 border border-ink-700 flex items-center justify-center active:bg-ink-800"
            aria-label="นำเข้าข้อมูล"
            title="นำเข้าข้อมูล (JSON)"
          >
            <IconImport />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={handleImportFile}
          />
        </div>
      </header>

      {/* Program selector */}
      <div className="px-5 grid grid-cols-4 gap-2.5">
        {DAYS.map((d) => {
          const active = d === program;
          return (
            <button
              key={d}
              onClick={() => setProgram(d)}
              className={[
                'font-display text-xl font-semibold rounded-2xl h-16 transition-colors border',
                active
                  ? 'bg-ember-500 text-ink-950 border-ember-500 shadow-[0_0_0_4px_rgba(245,112,26,0.15)]'
                  : 'bg-ink-850 text-ink-200 border-ink-700 active:bg-ink-800',
              ].join(' ')}
            >
              {d}
            </button>
          );
        })}
      </div>

      {/* Exercise list */}
      <div className="px-5 mt-6 space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-lg font-semibold text-ink-200">
            โปรแกรม {program}
          </h2>
          <span className="text-xs text-ink-400">
            ทำแล้ว {checkedCount}/{exerciseNames.length}
          </span>
        </div>

        {exerciseNames.map((name) => {
          const ex = data.exercises[name];
          if (!ex) return null;
          const isBodyweight = ex.unit === 'Bodyweight';
          const checked = !!data.checks[program]?.[name];
          const isOpen = openHistory === name;
          const history = ex.history || [];

          return (
            <div
              key={name}
              className={[
                'rounded-2xl border transition-colors',
                checked
                  ? 'bg-ink-850/80 border-ember-600/40'
                  : 'bg-ink-850 border-ink-700',
              ].join(' ')}
            >
              <div className="flex items-center gap-3 p-3.5">
                <button
                  onClick={() => toggleCheck(name)}
                  aria-pressed={checked}
                  aria-label={`ทำท่า ${name} เสร็จแล้ว`}
                  className={[
                    'shrink-0 w-9 h-9 rounded-xl border-2 flex items-center justify-center transition-colors',
                    checked
                      ? 'bg-ember-500 border-ember-500 text-ink-950'
                      : 'border-ink-600 text-transparent',
                  ].join(' ')}
                >
                  <IconCheck />
                </button>

                <button
                  onClick={() => setOpenHistory(isOpen ? null : name)}
                  className="flex-1 text-left min-w-0"
                >
                  <p
                    className={[
                      'text-[15px] font-medium truncate',
                      checked ? 'text-ink-400 line-through decoration-ink-600' : 'text-ink-200',
                    ].join(' ')}
                  >
                    {name}
                  </p>
                  <p className="text-[11px] text-ink-400 mt-0.5">
                    {history.length > 0
                      ? `ประวัติ ${history.length} ครั้ง · แตะเพื่อดู`
                      : 'ยังไม่มีประวัติการเปลี่ยนน้ำหนัก'}
                  </p>
                </button>

                {isBodyweight ? (
                  <div className="shrink-0 text-xs text-ink-400 px-3 py-2 rounded-lg bg-ink-800 border border-ink-700">
                    Bodyweight
                  </div>
                ) : (
                  <div className="shrink-0 flex items-center gap-1.5">
                    <input
                      type="number"
                      inputMode="decimal"
                      step="0.5"
                      value={weightInputs[name] ?? ''}
                      onChange={(e) => handleWeightChange(name, e.target.value)}
                      onBlur={() => commitWeight(name)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') e.currentTarget.blur();
                      }}
                      className="w-16 text-center bg-ink-800 border border-ink-600 rounded-lg py-2 text-[15px] font-semibold text-ink-100 focus:outline-none focus:border-ember-500"
                    />
                    <span className="text-[11px] text-ink-400 w-12 leading-tight">
                      {ex.unit}
                    </span>
                  </div>
                )}
              </div>

              {isOpen && (
                <div className="px-3.5 pb-3.5">
                  <div className="rounded-xl bg-ink-900 border border-ink-700 p-3 max-h-40 overflow-y-auto thin-scroll">
                    {history.length === 0 ? (
                      <p className="text-xs text-ink-400">
                        ยังไม่มีการเปลี่ยนน้ำหนักสำหรับท่านี้
                      </p>
                    ) : (
                      <ul className="space-y-2">
                        {history.map((h, i) => (
                          <li
                            key={i}
                            className="flex items-center justify-between text-xs"
                          >
                            <span className="text-ink-400">
                              {formatThaiDate(h.date)}
                            </span>
                            <span className="text-ink-200 font-medium">
                              {h.from ?? '—'} → {h.to ?? '—'} {ex.unit}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Session history */}
      <div className="px-5 mt-8">
        <button
          onClick={() => setShowLog((s) => !s)}
          className="w-full flex items-center justify-between py-3 border-t border-ink-700"
        >
          <span className="font-display text-base font-semibold text-ink-200">
            ประวัติการเล่นย้อนหลัง
          </span>
          <span className="text-ink-400 text-sm">
            {data.sessions.length} ครั้ง {showLog ? '▲' : '▼'}
          </span>
        </button>

        {showLog && (
          <div className="space-y-2 pb-4">
            {data.sessions.length === 0 ? (
              <p className="text-xs text-ink-400 py-2">
                ยังไม่มีประวัติการเล่น กด &quot;บันทึกวันนี้&quot; หลังออกกำลังกายเสร็จ
              </p>
            ) : (
              data.sessions.map((s) => (
                <div
                  key={s.id}
                  className="rounded-xl bg-ink-850 border border-ink-700 p-3 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm text-ink-200 font-medium">
                      {formatThaiDate(s.date)}
                    </p>
                    <p className="text-[11px] text-ink-400 mt-0.5 truncate">
                      {s.completed.length > 0
                        ? s.completed.join(' · ')
                        : 'ไม่ได้ติ๊กท่าไหนเลย'}
                    </p>
                  </div>
                  <div className="shrink-0 flex flex-col items-end gap-1">
                    <span className="font-display text-sm font-bold text-ember-400">
                      {s.program}
                    </span>
                    <span className="text-[11px] text-ink-400">
                      {s.completed.length}/{s.total}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Sticky save button */}
      <div className="fixed bottom-0 left-0 right-0 px-5 pb-5 pt-8 bg-gradient-to-t from-ink-950 via-ink-950/95 to-transparent">
        <button
          onClick={saveToday}
          className="w-full h-14 rounded-2xl bg-ember-500 text-ink-950 font-display text-lg font-bold tracking-wide active:bg-ember-600 shadow-lg shadow-black/40"
        >
          บันทึกวันนี้ · โปรแกรม {program}
        </button>
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-ink-800 border border-ink-600 text-sm text-ink-100 shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}

function IconCheck() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
      <path
        d="M4 12.5L9.5 18L20 6.5"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconExport() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
      <path
        d="M12 15V4M12 4L8 8M12 4L16 8"
        stroke="#8b8f9c"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4 15v3a2 2 0 002 2h12a2 2 0 002-2v-3"
        stroke="#8b8f9c"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconImport() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
      <path
        d="M12 4v11M12 15l4-4M12 15l-4-4"
        stroke="#8b8f9c"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4 15v3a2 2 0 002 2h12a2 2 0 002-2v-3"
        stroke="#8b8f9c"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
