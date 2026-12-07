export function formatDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getTodayKey(): string {
  return formatDateKey(new Date());
}

/**
 * Mengambil array 7 hari terakhir (dari 6 hari lalu sampai hari ini)
 */
/**
 * Mengambil 7 hari dalam minggu berjalan (Senin sampai Minggu)
 */
export function getCurrentWeekDaysKeys(): { key: string; label: string }[] {
  const days = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
  const today = new Date();
  const todayKey = formatDateKey(today);

  // Cari tanggal hari Senin di minggu ini (getDay(): 0 = Minggu, 1 = Senin, dst.)
  const currentDay = today.getDay();
  const diffToMonday = currentDay === 0 ? -6 : 1 - currentDay;
  const monday = new Date(today);
  monday.setDate(today.getDate() + diffToMonday);

  return days.map((label, index) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + index);
    const key = formatDateKey(d);
    return {
      key,
      label: key === todayKey ? "Hari Ini" : label,
    };
  });
}
