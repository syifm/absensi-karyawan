import { useEffect, useState } from 'react';
import LogoutButton from '../components/LogoutButton';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const API_URL = 'http://localhost:3000';

function AdminDashboard() {
  const [employees, setEmployees] = useState([]);
  const [notClockedIn, setNotClockedIn] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [currentEmployeePage, setCurrentEmployeePage] = useState(1);
  const [currentAttendancePage, setCurrentAttendancePage] = useState(1);

  const itemsPerPage = 10;

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError('');

        const [employeeResponse, attendanceResponse] = await Promise.all([
          fetch(`${API_URL}/employee`, {
            credentials: 'include',
          }),
          fetch(`${API_URL}/attendance/admin/not-clocked-in`, {
            credentials: 'include',
          }),
        ]);

        if (!employeeResponse.ok || !attendanceResponse.ok) {
          throw new Error('Gagal mengambil data dashboard');
        }

        const employeeData = await employeeResponse.json();
        const attendanceData = await attendanceResponse.json();

        setEmployees(employeeData);
        setNotClockedIn(attendanceData);
      } catch (err) {
        setError(err.message || 'Terjadi kesalahan');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const handleDelete = async () => {
    if (!selectedEmployee) return;

    try {
      const response = await fetch(
        `${API_URL}/employee/${selectedEmployee.id}`,
        {
          method: 'DELETE',
          credentials: 'include',
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Gagal menghapus karyawan');
      }

      setEmployees((prevEmployees) =>
        prevEmployees.filter((item) => item.id !== selectedEmployee.id),
      );

      setShowDeleteModal(false);
      setSelectedEmployee(null);
    } catch (error) {
      alert(error.message);
    }
  };

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await fetch(
          `${API_URL}/employee?search=${encodeURIComponent(search)}`,
          {
            credentials: 'include',
          },
        );

        if (!response.ok) {
          throw new Error('Gagal mengambil daftar karyawan');
        }

        const data = await response.json();
        setEmployees(data);
        setCurrentEmployeePage(1);
      } catch (err) {
        setError(err.message);
      }
    };

    fetchEmployees();
  }, [search]);

  const totalEmployees = employees.length;
  const totalNotClockedIn = notClockedIn.length;
  const totalPresent = totalEmployees - totalNotClockedIn;

  const totalEmployeePages = Math.ceil(employees.length / itemsPerPage);

  const employeeStartIndex = (currentEmployeePage - 1) * itemsPerPage;

  const currentEmployees = employees.slice(
    employeeStartIndex,
    employeeStartIndex + itemsPerPage,
  );

  const totalAttendancePages = Math.ceil(notClockedIn.length / itemsPerPage);

  const attendanceStartIndex = (currentAttendancePage - 1) * itemsPerPage;

  const currentAttendances = notClockedIn.slice(
    attendanceStartIndex,
    attendanceStartIndex + itemsPerPage,
  );

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="flex items-center justify-between bg-[#00075D] px-8 py-5 text-white shadow">
        <h1 className="text-xl font-bold">Monitoring Karyawan</h1>
        <LogoutButton />
      </header>

      <main className="p-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-800">
            Selamat Datang, Admin!
          </h2>
        </div>

        {error && (
          <div className="mb-6 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        {/* Karyawan Belum Absen */}
        <section className="mt-8 rounded-xl bg-white p-6 shadow">
          <div className="mb-5">
            <h3 className="text-lg font-bold text-slate-800">
              Karyawan Belum Absen Hari Ini
            </h3>
          </div>

          {notClockedIn.length === 0 ? (
            <p className="py-6 text-center text-gray-400">
              Semua karyawan sudah melakukan clock-in hari ini.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 text-center">No</th>
                    <th className="px-4 py-3 text-center">Nama Karyawan</th>
                    <th className="px-4 py-3 text-center">Divisi</th>
                    <th className="px-4 py-3 text-center">Posisi</th>
                    <th className="px-4 py-3 text-center">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {currentAttendances.map((employee, index) => (
                    <tr
                      key={employee.id}
                      className="border-b last:border-0 hover:bg-slate-50"
                    >
                      <td className="px-4 py-3 text-center">
                        {attendanceStartIndex + index + 1}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800">
                        {employee.name}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {employee.division}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {employee.position}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-600">
                          Belum Clock-in
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {/* Pagination Karyawan Belum Absen */}
          {totalAttendancePages > 1 && (
            <div className="mt-5 flex flex-col items-center justify-between gap-3 sm:flex-row">
              <p className="text-sm text-slate-500">
                Menampilkan {attendanceStartIndex + 1}–
                {Math.min(
                  attendanceStartIndex + itemsPerPage,
                  notClockedIn.length,
                )}{' '}
                dari {notClockedIn.length} karyawan
              </p>

              <div className="flex items-center gap-2">
                {/* Previous */}
                <button
                  onClick={() =>
                    setCurrentAttendancePage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={currentAttendancePage === 1}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-300 text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  ‹
                </button>

                {/* Nomor Halaman */}
                {Array.from(
                  { length: totalAttendancePages },
                  (_, index) => index + 1,
                ).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentAttendancePage(page)}
                    className={`h-9 w-9 cursor-pointer rounded-lg border text-sm font-medium transition ${
                      currentAttendancePage === page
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
                    setCurrentAttendancePage((prev) =>
                      Math.min(prev + 1, totalAttendancePages),
                    )
                  }
                  disabled={currentAttendancePage === totalAttendancePages}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-300 text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  ›
                </button>
              </div>
            </div>
          )}
        </section>
        {/* Daftar Karyawan */}
        <section className="mt-8 rounded-xl bg-white p-6 shadow">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-800">
              Daftar Karyawan
            </h3>

            <button
              onClick={() => navigate('/admin/employee/create')}
              className="cursor-pointer rounded-lg bg-[#00075D] px-2 py-2 font-medium text-white transition hover:bg-[#00054A]"
            >
              + Tambah
            </button>
          </div>

          <div className="mb-5">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama karyawan..."
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-[#00075D] md:w-80"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3 text-center">No</th>
                  <th className="px-4 py-3 text-center">Nama Karyawan</th>
                  <th className="px-4 py-3 text-center">Email</th>
                  <th className="px-4 py-3 text-center">Divisi</th>
                  <th className="px-4 py-3 text-center">Jabatan</th>
                  <th className="px-4 py-3 text-center">Aksi</th>
                </tr>
              </thead>

              <tbody>
                {employees.length === 0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="px-4 py-8 text-center text-slate-500"
                    >
                      Karyawan tidak ditemukan
                    </td>
                  </tr>
                ) : (
                  currentEmployees.map((employee, index) => (
                    <tr
                      key={employee.id}
                      className="border-b last:border-0 hover:bg-slate-50"
                    >
                      <td className="px-4 py-3 text-center">
                        {employeeStartIndex + index + 1}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800">
                        {employee.name}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {employee.user.email}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {employee.division}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {employee.position}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex justify-center gap-2">
                          <div className="flex justify-center gap-6">
                            <button
                              type="button"
                              title="Detail"
                              onClick={() =>
                                navigate(`/admin/employee/${employee.id}`)
                              }
                              className="cursor-pointer text-blue-600 transition hover:text-blue-800"
                            >
                              <Eye size={19} />
                            </button>

                            <button
                              onClick={() =>
                                navigate(`/admin/employee/${employee.id}/edit`)
                              }
                              title="Edit"
                              className="cursor-pointer text-yellow-600 transition hover:text-yellow-800"
                            >
                              <Pencil size={18} />
                            </button>

                            <button
                              onClick={() => {
                                setSelectedEmployee(employee);
                                setShowDeleteModal(true);
                              }}
                              title="Hapus"
                              className="cursor-pointer text-red-600 transition hover:text-red-800"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {/* Pagination Daftar Karyawan */}
          {totalEmployeePages > 1 && (
            <div className="mt-5 flex flex-col items-center justify-between gap-3 sm:flex-row">
              <p className="text-sm text-slate-500">
                Menampilkan {employeeStartIndex + 1}–
                {Math.min(employeeStartIndex + itemsPerPage, employees.length)}{' '}
                dari {employees.length} karyawan
              </p>

              <div className="flex items-center gap-2">
                {/* Previous */}
                <button
                  onClick={() =>
                    setCurrentEmployeePage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={currentEmployeePage === 1}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-300 text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  ‹
                </button>

                {/* Nomor Halaman */}
                {Array.from(
                  { length: totalEmployeePages },
                  (_, index) => index + 1,
                ).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentEmployeePage(page)}
                    className={`h-9 w-9 cursor-pointer rounded-lg border text-sm font-medium transition ${
                      currentEmployeePage === page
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
                    setCurrentEmployeePage((prev) =>
                      Math.min(prev + 1, totalEmployeePages),
                    )
                  }
                  disabled={currentEmployeePage === totalEmployeePages}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-300 text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  ›
                </button>
              </div>
            </div>
          )}
        </section>
      </main>
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
              <Trash2 size={26} className="text-red-600" />
            </div>

            <h2 className="mb-2 text-xl font-bold text-slate-800">
              Hapus Karyawan?
            </h2>

            <p className="mb-6 text-sm leading-relaxed text-slate-600">
              Apakah Anda yakin ingin menghapus karyawan{' '}
              <span className="font-semibold text-slate-800">
                {selectedEmployee?.name}
              </span>
              ? Karyawan ini tidak akan muncul lagi dalam daftar aktif
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setSelectedEmployee(null);
                }}
                className="rounded-lg border border-slate-300 px-5 py-2.5 text-slate-600 transition hover:bg-slate-100"
              >
                Batal
              </button>

              <button
                onClick={handleDelete}
                className="rounded-lg bg-red-600 px-5 py-2.5 font-medium text-white transition hover:bg-red-700"
              >
                Ya
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
