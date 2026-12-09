import { useEffect, useState } from 'react';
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

  const [modal, setModal] = useState({
    open: false,
    title: '',
    message: '',
  });

  const showModal = (title, message) => {
    setModal({
      open: true,
      title,
      message,
    });
  };

  const closeModal = () => {
    setModal({
      open: false,
      title: '',
      message: '',
    });
  };

  useEffect(() => {
    if (!modal.open) return;

    const timer = setTimeout(() => {
      closeModal();
      navigate('/admin');
    }, 2000);

    return () => clearTimeout(timer);
  }, [modal.open]);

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

      showModal(
        'Karyawan Berhasil Ditambahkan!',
        'Data karyawan baru berhasil disimpan',
      );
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
          className="cursor-pointer flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-white hover:text-[#00075D]"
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
                { name: 'position', label: 'Posisi', type: 'text' },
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
              className="cursor-pointer rounded-lg border-slate-300 bg-slate-200 px-5 py-2.5 text-slate-600 transition hover:bg-slate-300"
            >
              Batal
            </button>

            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-[#00075D] px-5 py-2.5 font-medium text-white transition hover:bg-[#00054A] "
            >
              Simpan Karyawan
            </button>
          </div>
        </form>
      </main>
      {/* Custom Modal */}
      {modal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-7 text-center shadow-2xl">
            {/* Icon Success */}
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600">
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

export default CreateEmployee;
