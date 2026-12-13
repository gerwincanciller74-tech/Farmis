import React, { useState, useEffect } from 'react';
import {
  Users2,
  Plus,
  Trash2,
  Shield,
  UserCheck,
  AlertCircle,
  Phone,
  Mail,
  MapPin,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import { userApi } from '../api/userApi';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Loading } from '../components/ui/Loading';
import { formatDate } from '../utils/formatters';

export const AdminUsersPage: React.FC = () => {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();
  const { t } = useLanguage();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Deletion dialog state
  const [userToDelete, setUserToDelete] = useState<any>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('farmer123');
  const [role, setRole] = useState<'farmer' | 'admin'>('farmer');
  const [fullName, setFullName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await userApi.getAll();
      if (res.success) setUsers(res.data);
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    try {
      await userApi.create({
        username,
        password,
        role,
        fullName: fullName || username,
        contactNumber,
        email,
        address,
      });
      showToast(`User account "${username}" created successfully!`);
      setModalOpen(false);
      fetchUsers();
    } catch (err: any) {
      setFormError(err.message || 'Failed to create user account');
    }
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    setIsDeleting(true);
    try {
      await userApi.delete(userToDelete.id);
      showToast(`User account "${userToDelete.username}" deleted.`);
      fetchUsers();
      setUserToDelete(null);
    } catch (err: any) {
      showToast(err.message || 'Failed to delete user', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {t.pages.adminTitle}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {t.pages.adminSubtitle}
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            setUsername('');
            setFullName('');
            setContactNumber('');
            setEmail('');
            setAddress('');
            setFormError(null);
            setModalOpen(true);
          }}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Create User Account
        </Button>
      </div>

      <Card title="Registered System Users" subtitle="Configured accounts stored in users.json">
        {loading ? (
          <Loading message="Loading system users..." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500 tracking-wider">
                  <th className="py-3 px-4">User Details</th>
                  <th className="py-3 px-4">System Role</th>
                  <th className="py-3 px-4">Contact & Location</th>
                  <th className="py-3 px-4">Account Created</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => {
                  const isCurrent = currentUser?.id === u.id;
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs uppercase">
                            {u.username.substring(0, 2)}
                          </div>
                          <div>
                            <span className="font-bold text-slate-900 block">
                              {u.farmer?.fullName || u.username}
                              {isCurrent && (
                                <span className="ml-2 text-[10px] text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded font-semibold">
                                  You
                                </span>
                              )}
                            </span>
                            <span className="text-xs text-slate-400">@{u.username}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant={u.role === 'admin' ? 'warning' : 'primary'}>
                          {u.role.toUpperCase()}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        {u.farmer ? (
                          <div className="space-y-0.5">
                            {u.farmer.contactNumber && (
                              <div className="flex items-center gap-1.5">
                                <Phone className="w-3 h-3 text-slate-400" />
                                <span>{u.farmer.contactNumber}</span>
                              </div>
                            )}
                            {u.farmer.email && (
                              <div className="flex items-center gap-1.5">
                                <Mail className="w-3 h-3 text-slate-400" />
                                <span>{u.farmer.email}</span>
                              </div>
                            )}
                            {u.farmer.address && (
                              <div className="flex items-center gap-1.5 text-slate-500">
                                <MapPin className="w-3 h-3 text-slate-400" />
                                <span>{u.farmer.address}</span>
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400">System Admin (No farm profile)</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {!isCurrent && (
                          <button
                            onClick={() => setUserToDelete(u)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                            title="Delete User"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* CREATE USER MODAL */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create System Account"
        subtitle="Register farmer credentials and linked contact profile."
      >
        <form onSubmit={handleCreateUser} className="space-y-4">
          {formError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg font-medium">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. pedrosantos"
            />
            <Input
              label="Password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <Select
            label="System Role"
            value={role}
            onChange={(e) => setRole(e.target.value as any)}
            options={[
              { value: 'farmer', label: 'Small-Scale Farmer (Manages own farm records)' },
              { value: 'admin', label: 'System Administrator (System-wide oversight)' },
            ]}
          />

          {role === 'farmer' && (
            <div className="space-y-4 pt-3 border-t border-slate-100">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Farmer Profile Details
              </h4>
              <Input
                label="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Pedro Santos"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Contact Phone"
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  placeholder="+63 912 345 6789"
                />
                <Input
                  label="Email Address"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="pedro@agrimail.ph"
                />
              </div>
              <Input
                label="Home / Farm Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Barangay, Municipality / City, Province"
              />
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Create Account
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete User Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(userToDelete)}
        onClose={() => setUserToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete User Account"
        message={`Are you sure you want to permanently delete user account "${userToDelete?.username}" (${userToDelete?.farmer?.fullName || userToDelete?.role})?`}
        confirmText="Yes, Delete User"
        isLoading={isDeleting}
      />
    </div>
  );
};
