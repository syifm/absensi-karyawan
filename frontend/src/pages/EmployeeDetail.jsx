import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const API_URL = 'http://localhost:3000';
const getPhotoUrl = (photoPath) => {
  if (!photoPath) return null;

  const fileName = photoPath.split(/[\\/]/).pop();

  return `${API_URL}/uploads/attendance/${encodeURIComponent(fileName)}`;
};

function EmployeeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [employee, setEmployee] = useState(null);
  const [error, setError] = useState('');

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
      } catch (err) {
        setError(err.message);
      }
    };

    fetchEmployee();
  }, [id]);

  if (error) {
    return (
      <div className="min-h-screen bg-slate-100 p-8">
        <p className="text-red-600">{error}</p>
        <button
          onClick={() => navigate('/admin')}
          className="mt-4 text-blue-700"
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
          className="group flex h-10 w-10 items-center justify-center rounded-full text-white transition-all duration-200 hover:bg-white hover:text-[#00075D] hover:shadow-lg active:scale-95"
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
              <p className="text-sm text-slate-500">Jabatan</p>
              <p className="mt-1 font-semibold text-slate-800">
                {employee.position}
              </p>
            </div>
          </div>
        </section>

        {/* Riwayat Absensi */}
        <section className="mt-8 rounded-xl bg-white p-6 shadow">
          <div className="mb-5">
            <h2 className="text-lg font-bold text-slate-800">
              Riwayat Absensi
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Riwayat kehadiran karyawan.
            </p>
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
                {employee.attendances.length === 0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="px-4 py-8 text-center text-slate-500"
                    >
                      Belum ada riwayat absensi.
                    </td>
                  </tr>
                ) : (
                  employee.attendances.map((attendance, index) => (
                    <tr
                      key={`${attendance.date}-${index}`}
                      className="border-b last:border-0 hover:bg-slate-50"
                    >
                      <td className="px-4 py-3 text-center">{index + 1}</td>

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
                            className="text-blue-600 hover:underline"
                          >
                            Lihat
                          </a>
                        ) : (
                          '-'
                        )}
                      </td>

                      <td className="px-4 py-3 text-center">
                        {attendance.clock_out_photo ? (
                          <a
                            href={getPhotoUrl(attendance.clock_out_photo)}
                            target="_blank"
                            rel="noreferrer"
                            className="text-blue-600 hover:underline"
                          >
                            Lihat
                          </a>
                        ) : (
                          '-'
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

export default EmployeeDetail;
