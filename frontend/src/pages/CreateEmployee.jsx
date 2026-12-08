import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

function CreateEmployee() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    division: '',
    position: '',
  });

  const API_URL = 'http://localhost:3000';

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`${API_URL}/employee`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Gagal menambahkan karyawan');
      }

      navigate('/admin');
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="flex items-center gap-4 bg-[#00075D] px-8 py-5 text-white shadow">
        <button
          onClick={() => navigate('/admin')}
          title="Kembali"
          className="flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-white hover:text-[#00075D]"
        >
          <ArrowLeft size={22} />
        </button>

        <h1 className="text-xl font-bold">Tambah Karyawan</h1>
      </header>

      <main className="p-8">
        <form onSubmit={handleSubmit}>
          <section className="rounded-xl bg-white p-6 shadow">
            <h2 className="mb-6 text-lg font-bold text-slate-800">
              Informasi Karyawan
            </h2>

            <div className="grid gap-5 md:grid-cols-2">
              {[
                { name: 'name', label: 'Nama Lengkap', type: 'text' },
                { name: 'email', label: 'Email', type: 'email' },
                { name: 'password', label: 'Password', type: 'password' },
                { name: 'division', label: 'Divisi', type: 'text' },
                { name: 'position', label: 'Jabatan', type: 'text' },
              ].map((field) => (
                <div key={field.name}>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    {field.label}
                  </label>

                  <input
                    type={field.type}
                    name={field.name}
                    value={formData[field.name]}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        [e.target.name]: e.target.value,
                      })
                    }
                    required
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
              className="rounded-lg border border-slate-300 px-5 py-2.5 text-slate-600 transition hover:bg-slate-100"
            >
              Batal
            </button>

            <button
              type="submit"
              className="rounded-lg bg-[#00075D] px-5 py-2.5 font-medium text-white transition hover:bg-[#00054A]"
            >
              Simpan Karyawan
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

export default CreateEmployee;
