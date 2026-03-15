// app/admin/admin-profiles/page.tsx
"use client";

import { useEffect, useState } from "react";
import { Trash2, User, Mail, Lock, PlusCircle, Loader2 } from "lucide-react";

type AdminUser = {
  _id: string;
  email: string;
  name?: string;
  createdAt?: string;
};

export default function AdminProfilesPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedUserName, setSelectedUserName] = useState<string>("");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  async function fetchUsers() {
  try {
    setLoading(true);
    const res = await fetch("/api/admin/users");
    
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }
    
    const data = await res.json();
    
    // ✅ FIX: Kolla om data.success och använd data.users
    if (data.success && Array.isArray(data.users)) {
      setUsers(data.users);
    } else {
      setUsers([]);
    }
    
    setError(null);
  } catch (error) {
    console.error("Failed to fetch users:", error);
    setError("Kunde inte hämta användarlistan. Försök igen senare.");
    setUsers([]);
  } finally {
    setLoading(false);
  }
}

  async function addUser() {
  if (!name || !email || !password) {
    setError("Alla fält måste fyllas i");
    return;
  }

  try {
    setIsSubmitting(true);
    setError(null);
    
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await res.json();
    
    if (!res.ok || !data.success) {
      setError(data.error || "Något gick fel vid skapande av användaren");
      return;
    }

    setName("");
    setEmail("");
    setPassword("");
    fetchUsers();
  } catch (error) {
    console.error("Failed to add user:", error);
    setError("Ett oväntat fel inträffade. Försök igen senare.");
  } finally {
    setIsSubmitting(false);
  }
}

  function handleDeleteClick(user: AdminUser) {
    setSelectedUserId(user._id);
    setSelectedUserName(user.name || user.email);
    setShowConfirmModal(true);
  }

  async function confirmDeleteUser() {
  if (!selectedUserId) return;
  
  try {
    setIsSubmitting(true);
    const res = await fetch(`/api/admin/users?id=${selectedUserId}`, {
      method: "DELETE",
    });
    
    const data = await res.json();
    
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Kunde inte ta bort användaren");
    }
    
    setError(null);
    fetchUsers();
  } catch (error) {
    console.error("Failed to delete user:", error);
    setError("Ett fel uppstod vid borttagning av användaren");
  } finally {
    setSelectedUserId(null);
    setShowConfirmModal(false);
    setIsSubmitting(false);
  }
}

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Admin Profiler</h1>
        <p className="text-gray-500 mt-1">Hantera administratörskonton för systemet</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Add User Card */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <PlusCircle size={18} className="text-emerald-600 mr-2" />
            Lägg till ny admin
          </h2>
          
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm">
              {error}
            </div>
          )}
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Namn
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <User size={16} className="text-gray-400" />
                </div>
                <input
                  type="text"
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-emerald-500 focus:border-emerald-500 text-sm"
                  value={name}
                  placeholder="Fullständigt namn"
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                E-post
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <Mail size={16} className="text-gray-400" />
                </div>
                <input
                  type="email"
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-emerald-500 focus:border-emerald-500 text-sm"
                  value={email}
                  placeholder="E-postadress"
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Lösenord
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <Lock size={16} className="text-gray-400" />
                </div>
                <input
                  type="password"
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-emerald-500 focus:border-emerald-500 text-sm"
                  value={password}
                  placeholder="Lösenord"
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>
            
            <button
              onClick={addUser}
              disabled={isSubmitting}
              className="w-full flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:bg-emerald-400 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={16} className="animate-spin mr-2" />
                  Lägger till...
                </>
              ) : (
                "Lägg till admin"
              )}
            </button>
          </div>
        </div>

        {/* User List Card */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <User size={18} className="text-emerald-600 mr-2" />
            Befintliga användare
          </h2>

          {loading ? (
            <div className="flex justify-center items-center h-40">
              <Loader2 size={24} className="animate-spin text-emerald-600" />
            </div>
          ) : users.length > 0 ? (
            <ul className="divide-y divide-gray-200">
              {users.map((user) => (
                <li key={user._id} className="py-4 flex justify-between items-center">
                  <div>
                    <h3 className="text-sm font-medium text-gray-800">
                      {user.name || "Ingen namn"}
                    </h3>
                    <p className="text-xs text-gray-500">{user.email}</p>
                    {user.createdAt && (
                      <p className="text-xs text-gray-400">
                        Skapad: {new Date(user.createdAt).toLocaleDateString('sv-SE')}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => handleDeleteClick(user)}
                    className="text-gray-400 hover:text-red-600 p-1 rounded-full hover:bg-red-50 transition-colors"
                    title="Ta bort admin"
                  >
                    <Trash2 size={16} />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-center py-10 text-gray-500">
              <p>Inga användare hittades.</p>
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-lg p-6 shadow-lg w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4 text-center">Ta bort admin</h2>
            <p className="mb-6 text-center">
              Är du säker på att du vill ta bort admin <span className="font-medium">{selectedUserName}</span>?
              <br />
              <span className="text-sm text-red-600">Detta kan inte ångras.</span>
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => setShowConfirmModal(false)}
                disabled={isSubmitting}
                className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium transition-colors disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed"
              >
                Avbryt
              </button>
              <button
                onClick={confirmDeleteUser}
                disabled={isSubmitting}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-medium transition-colors flex items-center disabled:bg-red-400 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin mr-2" />
                    Tar bort...
                  </>
                ) : (
                  "Ta bort"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}