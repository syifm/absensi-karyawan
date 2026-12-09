import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const API_URL = 'http://localhost:3000';
const getPhotoUrl = (photoPath) => {
  if (!photoPath) return null;

  const fileName = photoPath.split(/[\\/]/).pop();

  return `${API_URL}/uploads/attendance/${encodeURIComponent(fileName)}`;
};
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

function EmployeeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [employee, setEmployee] = useState(null);
  const [error, setError] = useState('');
  const [selectedYear, setSelectedYear] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const response = await fetch(`${API_URL}/employee/${id}`, {
          credentials: 'include',
        });

        if (!response.ok) {
          throw new Error('Gagal mengambil detail karyawan');
        }

        const data = await response.json();
        setEmployee(data);
        if (data.attendances.length > 0) {
          const latestAttendance = data.attendances[0];
          const latestDate = new Date(latestAttendance.date);

          setSelectedYear(latestDate.getUTCFullYear());
          setSelectedMonth(latestDate.getUTCMonth() + 1);
        }
      } catch (err) {
        setError(err.message);
      }
    };

    fetchEmployee();
  }, [id]);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedYear, selectedMonth]);

  const availableYears = employee
    ? [
        ...new Set([
          new Date().getFullYear(),
          ...employee.attendances.map((attendance) =>
            new Date(attendance.date).getUTCFullYear(),
          ),
        ]),
      ].sort((a, b) => b - a)
    : [new Date().getFullYear()];

  const filteredAttendances = employee
    ? employee.attendances.filter((attendance) => {
        const date = new Date(attendance.date);

        return (
          date.getUTCFullYear() === Number(selectedYear) &&
          date.getUTCMonth() + 1 === Number(selectedMonth)
        );
      })
    : [];

  const totalPages = Math.ceil(filteredAttendances.length / itemsPerPage);

  const startIndex = (currentPage - 1) * itemsPerPage;

  const currentAttendances = filteredAttendances.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  if (error) {
    return (
      <div className="min-h-screen bg-slate-100 p-8">
        <p className="text-red-600">{error}</p>
        <button
          onClick={() => navigate('/admin')}
          className="cursor-pointer mt-4 text-blue-700"
        >
          Kembali
        </button>
      </div>
    );
  }

  if (!employee) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="flex items-center gap-4 bg-[#00075D] px-8 py-5 text-white shadow">
        <button
          onClick={() => navigate('/admin')}
          title="Kembali ke Dashboard"
          className="cursor-pointer group flex h-10 w-10 items-center justify-center rounded-full text-white transition-all duration-200 hover:bg-white hover:text-[#00075D] hover:shadow-lg active:scale-95"
        >
          <ArrowLeft size={22} />
        </button>

        <h1 className="text-xl font-bold">Detail Karyawan</h1>
      </header>

      <main className="p-8">
        {/* Profil Karyawan */}
        <section className="rounded-xl bg-white p-6 shadow">
          <h2 className="mb-6 text-lg font-bold text-slate-800">
            Informasi Karyawan
          </h2>

          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <p className="text-sm text-slate-500">Nama Lengkap</p>
              <p className="mt-1 font-semibold text-slate-800">
                {employee.name}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Email</p>
              <p className="mt-1 font-semibold text-slate-800">
                {employee.user.email}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Divisi</p>
              <p className="mt-1 font-semibold text-slate-800">
                {employee.division}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Posisi</p>
              <p className="mt-1 font-semibold text-slate-800">
                {employee.position}
              </p>
            </div>
          </div>
        </section>

        {/* Riwayat Absensi */}
        <section className="mt-8 rounded-xl bg-white p-6 shadow">
          <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-bold text-slate-800">
              Riwayat Absensi
            </h2>

            <div className="flex flex-col gap-3 sm:flex-row">
              {/* Filter Tahun */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Tahun
                </label>

                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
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

              {/* Filter Bulan */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Bulan
                </label>

                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(Number(e.target.value))}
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

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3 text-center">No</th>
                  <th className="px-4 py-3 text-center">Tanggal</th>
                  <th className="px-4 py-3 text-center">Clock-in</th>
                  <th className="px-4 py-3 text-center">Clock-out</th>
                  <th className="px-4 py-3 text-center">Foto Clock-in</th>
                  <th className="px-4 py-3 text-center">Foto Clock-out</th>
                </tr>
              </thead>

              <tbody>
                {filteredAttendances.length === 0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="px-4 py-8 text-center text-slate-500"
                    >
                      Belum terdapat riwayat absensi
                    </td>
                  </tr>
                ) : (
                  currentAttendances.map((attendance, index) => (
                    <tr
                      key={`${attendance.date}-${index}`}
                      className="border-b last:border-0 hover:bg-slate-50"
                    >
                      <td className="px-4 py-3 text-center">
                        {startIndex + index + 1}
                      </td>

                      <td className="px-4 py-3 text-center">
                        {new Date(attendance.date).toLocaleDateString('id-ID', {
                          day: '2-digit',
                          month: 'long',
                          year: 'numeric',
                          timeZone: 'UTC',
                        })}
                      </td>

                      <td className="px-4 py-3 text-center">
                        {attendance.clock_in
                          ? new Date(attendance.clock_in).toLocaleTimeString(
                              'id-ID',
                              { hour: '2-digit', minute: '2-digit' },
                            )
                          : '-'}
                      </td>

                      <td className="px-4 py-3 text-center">
                        {attendance.clock_out
                          ? new Date(attendance.clock_out).toLocaleTimeString(
                              'id-ID',
                              { hour: '2-digit', minute: '2-digit' },
                            )
                          : '-'}
                      </td>

                      <td className="px-4 py-3 text-center">
                        {attendance.clock_in_photo ? (
                          <a
                            href={getPhotoUrl(attendance.clock_in_photo)}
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

                      <td className="px-4 py-3 text-center">
                        {attendance.clock_out_photo ? (
                          <a
                            href={getPhotoUrl(attendance.clock_out_photo)}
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
                {Math.min(
                  startIndex + itemsPerPage,
                  filteredAttendances.length,
                )}{' '}
                dari {filteredAttendances.length} data
              </p>

              <div className="flex items-center gap-2">
                {/* Previous */}
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={currentPage === 1}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-300 text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  ‹
                </button>

                {/* Nomor Halaman */}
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

                {/* Next */}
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
        </section>
      </main>
    </div>
  );
}

export default EmployeeDetail;
