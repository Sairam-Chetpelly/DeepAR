import type { Metadata } from 'next';
import { AdminDashboardClient } from './AdminDashboardClient';

export const metadata: Metadata = {
  title: 'Admin Dashboard',
  description: 'Manage jewelry assets, users, and analytics.',
};

export default function AdminPage() {
  return <AdminDashboardClient />;
}
