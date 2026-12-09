import { useEffect, useRef, useState } from 'react';
import LogoutButton from '../components/LogoutButton';

const months = [
  { value: 1, label: 'Januari' },
  { value: 2, label: 'Februari' },
  { value: 3, label: 'Maret' },
  { value: 4, label: 'April' },
  { value: 5, label: 'Mei' },
  { value: 6, label: 'Juni' },
  { value: 7, label: 'Juli' },
  { value: 8, label: 'Agustus' },
  { value: 9, label: 'September' },
  { value: 10, label: 'Oktober' },
  { value: 11, label: 'November' },
  { value: 12, label: 'Desember' },
];

const API_URL = 'http://localhost:3000';

const getPhotoUrl = (photoPath) => {
  if (!photoPath) return null;

  const fileName = photoPath.split(/[\\/]/).pop();

  return `${API_URL}/uploads/attendance/${encodeURIComponent(fileName)}`;
};

function EmployeeDashboard() {
  const [user, setUser] = useState(null);
  const [attendance, setAttendance] = useState(null);
  const [monthlyAttendance, setMonthlyAttendance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [availableYears, setAvailableYears] = useState([]);
  const [selectedYear, setSelectedYear] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [attendanceHistory, setAttendanceHistory] = useState([]);

  const [cameraOpen, setCameraOpen] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState(null);
  const [cameraError, setCameraError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [attendanceAction, setAttendanceAction] = useState('clock-in');
  const [modal, setModal] = useState({
    open: false,
    type: '',
    title: '',
    message: '',
  });

  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const fetchUser = async () => {
    try {
      const response = await fetch('http://localhost:3000/auth/me', {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Gagal mengambil data user');
      }

      const data = await response.json();
      setUser(data);
    } catch (error) {
      console.error('Gagal mengambil data user:', error);
    }
  };

  const showModal = (type, title, message) => {
    setModal({
      open: true,
      type,
      title,
      message,
    });
  };

  const closeModal = () => {
    setModal({
      open: false,
      type: '',
      title: '',
      message: '',
    });
  };

  useEffect(() => {
    if (!modal.open) return;

    const timer = setTimeout(() => {
      closeModal();
    }, 2000);

    return () => clearTimeout(timer);
  }, [modal.open]);

  const fetchTodayAttendance = async () => {
    const response = await fetch('http://localhost:3000/attendance/today', {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Gagal mengambil data absensi');
    }

    const text = await response.text();
    const data = text ? JSON.parse(text) : null;
    setAttendance(data);
  };

  const fetchMonthlyAttendance = async () => {
    const response = await fetch('http://localhost:3000/attendance/monthly', {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Gagal mengambil rekap kehadiran bulanan');
    }

    const data = await response.json();

    setMonthlyAttendance(data.totalAttendance);
  };

  const fetchAvailableYears = async () => {
    const response = await fetch(
      'http://localhost:3000/attendance/available-years',
      {
        credentials: 'include',
      },
    );

    if (!response.ok) {
      throw new Error('Gagal mengambil daftar tahun absensi');
    }

    const data = await response.json();

    const years = [...new Set([new Date().getFullYear(), ...data])].sort(
      (a, b) => b - a,
    );

    setAvailableYears(years);
    setSelectedYear(years[0]);
  };

  const fetchLatestAttendance = async () => {
    const response = await fetch('http://localhost:3000/attendance/latest', {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Gagal mengambil periode absensi terbaru');
    }

    const data = await response.json();

    if (!data.date) {
      setSelectedYear('');
      setAttendanceHistory([]);
      return;
    }

    const latestDate = new Date(data.date);

    const latestYear = latestDate.getUTCFullYear();
    const latestMonth = latestDate.getUTCMonth() + 1;

    setSelectedYear(latestYear);
    setSelectedMonth(latestMonth);

    await fetchAttendanceHistory(latestYear, latestMonth);
  };

  const fetchAttendanceHistory = async (year, month) => {
    if (!year || !month) {
      setAttendanceHistory([]);
      return;
    }

    const response = await fetch(
      `http://localhost:3000/attendance/history?month=${month}&year=${year}`,
      {
        credentials: 'include',
      },
    );

    if (!response.ok) {
      throw new Error('Gagal mengambil riwayat absensi');
    }

    const data = await response.json();
    console.log('Data riwayat:', data);

    setAttendanceHistory(data);
  };

  useEffect(() => {
    fetchUser();
    async function loadAttendance() {
      try {
        await Promise.all([
          fetchTodayAttendance(),
          fetchMonthlyAttendance(),
          fetchAvailableYears(),
          fetchLatestAttendance(),
        ]);
      } catch (error) {
        console.error(error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }

    loadAttendance();
  }, []);

  const formatTime = (date) => {
    if (!date) return '-';

    return new Date(date).toLocaleTimeString('id-ID', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('id-ID', {
      timeZone: 'Asia/Jakarta',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  };

  const getHistoryStatus = (record) => {
    if (record.clock_in && record.clock_out) {
      return 'Hadir';
    }

    if (record.clock_in && !record.clock_out) {
      return 'Belum Clock Out';
    }

    return 'Tidak Hadir';
  };

  const getAttendanceStatus = () => {
    if (attendance?.clock_in) {
      return 'Hadir';
    }

    return 'Tidak Hadir';
  };

  const openCamera = async (action) => {
    try {
      setCameraError('');
      setAttendanceAction(action);

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
        },
        audio: false,
      });

      streamRef.current = stream;
      setCameraOpen(true);
    } catch (error) {
      console.error(error);

      setCameraError('Tidak dapat mengakses kamera');
    }
  };

  useEffect(() => {
    if (cameraOpen && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [cameraOpen]);

  const closeCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    setCameraOpen(false);
  };

  const capturePhoto = () => {
    const video = videoRef.current;

    if (!video || video.videoWidth === 0) {
      setCameraError('Kamera belum siap.');
      return;
    }

    const canvas = document.createElement('canvas');

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext('2d');
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    const photo = canvas.toDataURL('image/jpeg', 0.9);

    setCapturedPhoto(photo);
    closeCamera();
  };

  const retakePhoto = () => {
    setCapturedPhoto(null);
    openCamera(attendanceAction);
  };

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const submitAttendance = async () => {
    if (submitting || !capturedPhoto) return;

    if (attendanceAction === 'clock-in' && attendance?.clock_in) return;
    if (
      attendanceAction === 'clock-out' &&
      (!attendance?.clock_in || attendance?.clock_out)
    )
      return;

    setSubmitting(true);
    setError('');

    try {
      const blob = await fetch(capturedPhoto).then((res) => res.blob());

      const formData = new FormData();
      formData.append('photo', blob, `${attendanceAction}.jpg`);

      const endpoint =
        attendanceAction === 'clock-in'
          ? 'http://localhost:3000/attendance/clock-in'
          : 'http://localhost:3000/attendance/clock-out';

      const response = await fetch(endpoint, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });

      const text = await response.text();

      let data = null;

      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        throw new Error('Tidak valid');
      }

      if (!response.ok) {
        throw new Error(
          Array.isArray(data?.message)
            ? data.message.join(', ')
            : data?.message || 'Absensi gagal',
        );
      }

      await fetchTodayAttendance();

      setCapturedPhoto(null);

      if (attendanceAction === 'clock-in') {
        showModal(
          'success',
          'Clock In Berhasil!',
          'Terima Kasih, Selamat Bekerja',
        );
      } else {
        showModal(
          'success',
          'Clock Out Berhasil!',
          'Terima Kasih, Hati-Hati di Jalan Pulang',
        );
      }
    } catch (error) {
      console.error(error);

      const message = error.message || 'Terjadi kesalahan';

      setError(message);

      showModal('error', 'Absensi Gagal!', message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleYearChange = async (event) => {
    const year = Number(event.target.value);

    setSelectedYear(year);

    try {
      await fetchAttendanceHistory(year, selectedMonth);
    } catch (error) {
      console.error(error);
      setError(error.message);
    }
  };

  const handleMonthChange = async (event) => {
    const month = Number(event.target.value);

    setSelectedMonth(month);

    if (!selectedYear) return;

    try {
      await fetchAttendanceHistory(selectedYear, month);
    } catch (error) {
      console.error(error);
      setError(error.message);
    }
  };

  const totalPages = Math.ceil(attendanceHistory.length / itemsPerPage);

  const startIndex = (currentPage - 1) * itemsPerPage;

  const currentAttendances = attendanceHistory.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedYear, selectedMonth]);

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="flex items-center justify-between bg-[#00075D] px-8 py-5 text-white shadow">
        <h1 className="text-xl font-bold">Absensi Karyawan</h1>
        <LogoutButton />
      </header>

      <main className="p-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-800">
            Selamat Datang, {user?.employee?.name || 'Karyawan'}!
          </h2>
        </div>

        <div className="rounded-2xl bg-white p-8 shadow">
          <div className="flex flex-col items-center text-center">
            <h3 className="text-2xl font-bold text-slate-800">
              {new Date().toLocaleDateString('id-ID', {
                timeZone: 'Asia/Jakarta',
                day: '2-digit',
                month: 'long',
                year: 'numeric',
              })}
            </h3>

            {!loading && (
              <div className="mt-5">
                {/* Belum Clock In */}
                {!attendance?.clock_in && (
                  <button
                    onClick={() => openCamera('clock-in')}
                    disabled={cameraOpen || submitting}
                    className="cursor-pointer rounded-xl bg-[#00075D] px-4 py-2 font-bold text-white transition hover:bg-[#00054A] disabled:opacity-50"
                  >
                    CLOCK IN
                  </button>
                )}

                {/* Sudah Clock In, Belum Clock Out */}
                {attendance?.clock_in && !attendance?.clock_out && (
                  <button
                    onClick={() => openCamera('clock-out')}
                    disabled={cameraOpen || submitting}
                    className="cursor-pointer rounded-xl bg-[#00075D] px-4 py-2 font-bold text-white transition hover:bg-[#00054A] disabled:opacity-50"
                  >
                    CLOCK OUT
                  </button>
                )}

                {/* Sudah Clock In dan Clock Out */}
                {attendance?.clock_in && attendance?.clock_out && (
                  <span className="inline-block rounded-full bg-green-100 px-4 py-2 font-bold text-green-700">
                    HADIR
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Kamera */}
          {cameraOpen && (
            <div className="mt-8 flex flex-col items-center">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full max-w-lg rounded-xl bg-black"
              />

              <div className="mt-4 flex flex-wrap justify-center gap-3">
                <button
                  onClick={capturePhoto}
                  className="cursor-pointer rounded-lg bg-[#00075D] px-4 py-2 font-semibold text-white hover:bg-[#00054A]"
                >
                  Ambil Foto
                </button>

                <button
                  onClick={closeCamera}
                  className="cursor-pointer rounded-lg bg-slate-200 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-300"
                >
                  Tutup Kamera
                </button>
              </div>
            </div>
          )}

          {/* Preview Foto */}
          {capturedPhoto && (
            <div className="mt-8 flex flex-col items-center">
              <img
                src={capturedPhoto}
                alt="Foto absensi"
                className="w-full max-w-lg rounded-xl"
              />

              <div className="mt-4 flex flex-wrap justify-center gap-3">
                <button
                  onClick={retakePhoto}
                  disabled={submitting}
                  className="cursor-pointer rounded-lg bg-slate-200 px-4 py-2 font-semibold text-slate-700 disabled:opacity-50 hover:bg-slate-300"
                >
                  Ulangi
                </button>

                <button
                  onClick={submitAttendance}
                  disabled={submitting}
                  className="cursor-pointer rounded-lg bg-green-600 px-4 py-2 font-semibold text-white disabled:opacity-50"
                >
                  {submitting ? 'Mengirim...' : `Kirim Foto`}
                </button>
              </div>
            </div>
          )}

          {/* Error Kamera */}
          {cameraError && (
            <p className="mt-4 text-center text-sm text-red-600">
              {cameraError}
            </p>
          )}

          {/* Error Absensi */}
          {error && (
            <p className="mt-4 text-center text-sm text-red-600">{error}</p>
          )}

          {/* Waktu Clock In dan Clock Out */}
          <div className="mt-8 grid grid-cols-2 divide-x divide-slate-200 border-t border-slate-200 pt-6">
            {/* Waktu Clock In */}
            <div className="flex flex-col items-center">
              <p className="text-sm font-semibold text-slate-500">CLOCK IN</p>

              <h4 className="mt-2 text-3xl font-bold text-green-600">
                {loading ? '-' : formatTime(attendance?.clock_in)}
              </h4>
            </div>

            {/* Waktu Clock Out */}
            <div className="flex flex-col items-center">
              <p className="text-sm font-semibold text-slate-500">CLOCK OUT</p>

              <h4 className="mt-2 text-3xl font-bold text-red-500">
                {loading ? '-' : formatTime(attendance?.clock_out)}
              </h4>
            </div>
          </div>
        </div>

        {/* Riwayat Absensi */}
        <div className="mt-8 rounded-xl bg-white p-6 shadow">
          {/* Judul dan Filter Periode */}
          <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="text-xl font-bold text-slate-800">
                Riwayat Absensi
              </h3>
            </div>

            {/* Filter Periode */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              {/* Pilihan Tahun */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Tahun
                </label>

                <select
                  value={selectedYear}
                  onChange={handleYearChange}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-[#00075D] disabled:bg-slate-100 sm:w-32"
                >
                  {availableYears.length === 0 ? (
                    <option value="">Belum ada data</option>
                  ) : (
                    availableYears.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))
                  )}
                </select>
              </div>

              {/* Pilihan Bulan */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Bulan
                </label>

                <select
                  value={selectedMonth}
                  onChange={handleMonthChange}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-[#00075D] sm:w-40"
                >
                  {months.map((month) => (
                    <option key={month.value} value={month.value}>
                      {month.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Tabel Riwayat */}
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full min-w-[650px] text-sm">
              <thead className="bg-[#00075D] text-white">
                <tr>
                  <th className="px-4 py-3 text-center">No</th>
                  <th className="px-4 py-3 text-center">Tanggal</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-center">Clock-in</th>
                  <th className="px-4 py-3 text-center">Clock-out</th>
                  <th className="px-4 py-3 text-center">Foto Clock-in</th>
                  <th className="px-4 py-3 text-center">Foto Clock-out</th>
                </tr>
              </thead>

              <tbody>
                {attendanceHistory.length === 0 ? (
                  <tr>
                    <td
                      colSpan="7"
                      className="px-6 py-10 text-center text-slate-500"
                    >
                      Belum terdapat riwayat absensi
                    </td>
                  </tr>
                ) : (
                  currentAttendances.map((record, index) => (
                    <tr
                      key={`${record.employee_id}-${record.date}`}
                      className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50"
                    >
                      <td className="px-6 py-4 text-center text-slate-600">
                        {startIndex + index + 1}
                      </td>

                      <td className="px-6 py-4 text-left font-medium text-slate-700">
                        {formatDate(record.date)}
                      </td>

                      <td className="px-6 py-4 text-center">
                        <span
                          className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                            record.clock_in
                              ? 'bg-green-100 text-green-700'
                              : 'bg-yellow-100 text-yellow-700'
                          }`}
                        >
                          {record.clock_in ? 'Hadir' : 'Belum Absen'}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-center text-slate-600">
                        {formatTime(record.clock_in)}
                      </td>

                      <td className="px-6 py-4 text-center text-slate-600">
                        {formatTime(record.clock_out)}
                      </td>

                      <td className="px-6 py-4 text-center">
                        {record.clock_in_photo ? (
                          <a
                            href={getPhotoUrl(record.clock_in_photo)}
                            target="_blank"
                            rel="noreferrer"
                            className="font-medium text-blue-600 hover:underline"
                          >
                            Lihat
                          </a>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>

                      <td className="px-6 py-4 text-center">
                        {record.clock_out_photo ? (
                          <a
                            href={getPhotoUrl(record.clock_out_photo)}
                            target="_blank"
                            rel="noreferrer"
                            className="font-medium text-blue-600 hover:underline"
                          >
                            Lihat
                          </a>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Riwayat Absensi */}
          {totalPages > 1 && (
            <div className="mt-5 flex flex-col items-center justify-between gap-3 sm:flex-row">
              <p className="text-sm text-slate-500">
                Menampilkan {startIndex + 1}–
                {Math.min(startIndex + itemsPerPage, attendanceHistory.length)}{' '}
                dari {attendanceHistory.length} data
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={currentPage === 1}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-300 text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  ‹
                </button>

                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1,
                ).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`h-9 w-9 cursor-pointer rounded-lg border text-sm font-medium transition ${
                      currentPage === page
                        ? 'border-[#00075D] bg-[#00075D] text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-300 text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  ›
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Custom Modal */}
      {modal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-7 text-center shadow-2xl">
            <div
              className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${
                modal.type === 'success'
                  ? 'bg-green-100 text-green-600'
                  : 'bg-red-100 text-red-600'
              }`}
            >
              {modal.type === 'success' ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-9 w-9"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-9 w-9"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              )}
            </div>

            <h3 className="mt-5 text-xl font-bold text-slate-800">
              {modal.title}
            </h3>

            <p className="mt-2 text-sm text-slate-500">{modal.message}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default EmployeeDashboard;
