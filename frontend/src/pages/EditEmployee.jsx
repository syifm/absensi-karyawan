import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const API_URL = 'http://localhost:3000';

function EditEmployee() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    division: '',
    position: '',
  });

  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await fetch(`${API_URL}/employee/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Gagal memperbarui data karyawan');
      }

      navigate('/admin');
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const response = await fetch(`${API_URL}/employee/${id}`, {
          credentials: 'include',
        });

        if (!response.ok) {
          throw new Error('Gagal mengambil data karyawan');
        }

        const data = await response.json();

        setFormData({
          name: data.name,
          email: data.user.email,
          division: data.division,
          position: data.position,
        });
      } catch (err) {
        setError(err.message);
      }
    };

    fetchEmployee();
  }, [id]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="flex items-center gap-4 bg-[#00075D] px-8 py-5 text-white shadow">
        <button
          onClick={() => navigate('/admin')}
          title="Kembali"
          className="cursor-pointer flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-white hover:text-[#00075D] hover:shadow-lg"
        >
          <ArrowLeft size={22} />
        </button>

        <h1 className="text-xl font-bold">Edit Karyawan</h1>
      </header>

      <main className="p-8">
        {error && <p className="mb-4 text-red-600">{error}</p>}

        <form onSubmit={handleSubmit}>
          <section className="rounded-xl bg-white p-6 shadow">
            <h2 className="mb-6 text-lg font-bold text-slate-800">
              Informasi Karyawan
            </h2>

            <div className="grid gap-5 md:grid-cols-2">
              {[
                { name: 'name', label: 'Nama Lengkap' },
                { name: 'email', label: 'Email' },
                { name: 'division', label: 'Divisi' },
                { name: 'position', label: 'Posisi' },
              ].map((field) => (
                <div key={field.name}>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    {field.label}
                  </label>

                  <input
                    type="text"
                    name={field.name}
                    value={formData[field.name]}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-[#00075D]"
                  />
                </div>
              ))}
            </div>
          </section>
          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="cursor-pointer rounded-lg border border-slate-200 px-5 py-2.5 text-slate-600 transition hover:bg-slate-300"
            >
              Batal
            </button>

            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-[#00075D] px-5 py-2.5 font-medium text-white transition hover:bg-[#00054A]"
            >
              Simpan Perubahan
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

export default EditEmployee;
