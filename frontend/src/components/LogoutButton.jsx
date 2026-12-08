import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';

function LogoutButton() {
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      const response = await fetch('http://localhost:3000/auth/sign-out', {
        method: 'POST',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Logout gagal');
      }

      navigate('/', { replace: true });
    } catch (error) {
      console.error('Gagal logout:', error);
      alert('Gagal logout. Silakan coba lagi.');
    }
  }

  return (
    <button
      onClick={handleLogout}
      className="group flex flex-col items-center gap-1 rounded-lg p-2 text-white transition-all duration-200 hover:bg-white hover:text-[#00075D] cursor-pointer"
      title="Logout"
    >
      <LogOut size={22} />
      <span className="text-xs">Logout</span>
    </button>
  );
}

export default LogoutButton;
