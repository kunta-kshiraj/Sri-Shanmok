import Link from 'next/link';
import { AdminLayoutClient } from './AdminLayoutClient';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50">
      <AdminLayoutClient />
      {children}
    </div>
  );
}
