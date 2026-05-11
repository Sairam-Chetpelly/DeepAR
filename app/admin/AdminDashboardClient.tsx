'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useJewelry } from '@/hooks/useJewelry';
import { formatDate, formatRelativeTime } from '@/lib/utils';
import { JEWELRY_CATEGORIES } from '@/lib/constants';
import { JewelryImage } from '@/components/jewelry/JewelryImage';
import {
  LayoutDashboard,
  Gem,
  Users,
  BarChart3,
  TrendingUp,
  Camera,
  Upload,
  Eye,
  Trash2,
  Edit,
  Plus,
  Activity,
  Star,
  ShoppingBag,
} from 'lucide-react';

interface StatCard {
  title: string;
  value: string | number;
  change: string;
  trend: 'up' | 'down' | 'neutral';
  icon: React.ElementType;
  color: string;
}

const stats: StatCard[] = [
  {
    title: 'Total Jewelry',
    value: '248',
    change: '+12 this week',
    trend: 'up',
    icon: Gem,
    color: 'text-yellow-400',
  },
  {
    title: 'Active Users',
    value: '1,842',
    change: '+8.2% this month',
    trend: 'up',
    icon: Users,
    color: 'text-blue-400',
  },
  {
    title: 'AR Try-Ons',
    value: '12,450',
    change: '+23% this week',
    trend: 'up',
    icon: Camera,
    color: 'text-green-400',
  },
  {
    title: 'Screenshots',
    value: '3,218',
    change: '+15% this week',
    trend: 'up',
    icon: Star,
    color: 'text-purple-400',
  },
];

export function AdminDashboardClient() {
  const { items, isLoading, deleteJewelry } = useJewelry();
  const [activeSection, setActiveSection] = useState<'overview' | 'jewelry' | 'analytics'>(
    'overview'
  );

  const recentItems = items.slice(0, 8);

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <LayoutDashboard className="w-5 h-5 text-yellow-400" />
              <Badge variant="gold">Admin</Badge>
            </div>
            <h1 className="text-3xl font-bold font-display">Dashboard</h1>
          </div>
          <Link href="/upload">
            <Button variant="gold" className="gap-2">
              <Plus className="w-4 h-4" />
              Add Jewelry
            </Button>
          </Link>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-1 mb-8 border-b border-white/10">
          {[
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'jewelry', label: 'Jewelry', icon: Gem },
            { id: 'analytics', label: 'Analytics', icon: BarChart3 },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSection(tab.id as typeof activeSection)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeSection === tab.id
                  ? 'text-yellow-400 border-yellow-400'
                  : 'text-gray-400 border-transparent hover:text-white'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Overview Section */}
        {activeSection === 'overview' && (
          <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {stats.map((stat, index) => (
                <motion.div
                  key={stat.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="luxury-card p-5"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-gray-400 text-sm">{stat.title}</span>
                    <div className={`w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center`}>
                      <stat.icon className={`w-4.5 h-4.5 ${stat.color}`} />
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-white mb-1">{stat.value}</div>
                  <div className="flex items-center gap-1 text-xs">
                    <TrendingUp className="w-3 h-3 text-green-400" />
                    <span className="text-green-400">{stat.change}</span>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Category Breakdown */}
            <div className="luxury-card p-6">
              <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
                <Activity className="w-4 h-4 text-yellow-400" />
                Category Breakdown
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                {JEWELRY_CATEGORIES.filter((c) => c.value !== 'all').map((cat) => {
                  const count = items.filter((item) => item.category === cat.value).length;
                  const percentage = items.length > 0 ? (count / items.length) * 100 : 0;

                  return (
                    <div key={cat.value} className="text-center p-3 rounded-xl bg-white/5">
                      <div className="text-2xl mb-1">{cat.icon}</div>
                      <div className="text-white text-sm font-medium">{cat.label}</div>
                      <div className="text-yellow-400 text-lg font-bold">{count}</div>
                      <div className="h-1 bg-white/10 rounded-full mt-2 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-yellow-500 to-amber-400 rounded-full"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent Jewelry */}
            <div className="luxury-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-white font-semibold flex items-center gap-2">
                  <Gem className="w-4 h-4 text-yellow-400" />
                  Recent Jewelry
                </h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setActiveSection('jewelry')}
                  className="text-gray-400 hover:text-white text-xs"
                >
                  View All
                </Button>
              </div>

              {isLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-14 rounded-xl bg-white/5 animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="space-y-2">
                  {recentItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors"
                    >
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-white/10 flex-shrink-0">
                        <JewelryImage
                          src={item.thumbnailUrl}
                          alt={item.name}
                          material={item.material}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-medium truncate">{item.name}</p>
                        <p className="text-gray-500 text-xs capitalize">
                          {item.category} · {item.material}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Badge
                          variant={item.isActive ? 'gold' : 'secondary'}
                          className="text-xs"
                        >
                          {item.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                        <span className="text-gray-600 text-xs">
                          {formatRelativeTime(item.createdAt)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Jewelry Management Section */}
        {activeSection === 'jewelry' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-gray-400 text-sm">{items.length} total items</p>
              <Link href="/upload">
                <Button variant="gold" size="sm" className="gap-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  Upload New
                </Button>
              </Link>
            </div>

            <div className="luxury-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="text-left text-gray-400 text-xs font-medium px-4 py-3">
                        Jewelry
                      </th>
                      <th className="text-left text-gray-400 text-xs font-medium px-4 py-3">
                        Category
                      </th>
                      <th className="text-left text-gray-400 text-xs font-medium px-4 py-3">
                        Material
                      </th>
                      <th className="text-left text-gray-400 text-xs font-medium px-4 py-3">
                        Price
                      </th>
                      <th className="text-left text-gray-400 text-xs font-medium px-4 py-3">
                        Status
                      </th>
                      <th className="text-left text-gray-400 text-xs font-medium px-4 py-3">
                        Added
                      </th>
                      <th className="text-right text-gray-400 text-xs font-medium px-4 py-3">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {isLoading
                      ? Array.from({ length: 5 }).map((_, i) => (
                          <tr key={i} className="border-b border-white/5">
                            <td colSpan={7} className="px-4 py-3">
                              <div className="h-8 rounded bg-white/5 animate-pulse" />
                            </td>
                          </tr>
                        ))
                      : items.map((item) => (
                          <tr
                            key={item.id}
                            className="border-b border-white/5 hover:bg-white/5 transition-colors"
                          >
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg overflow-hidden bg-white/10 flex-shrink-0">
                                  <JewelryImage
                                    src={item.thumbnailUrl}
                                    alt={item.name}
                                    material={item.material}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <span className="text-white text-sm font-medium truncate max-w-[150px]">
                                  {item.name}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span className="text-gray-400 text-sm capitalize">
                                {item.category}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <span className="text-gray-400 text-sm capitalize">
                                {item.material}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <span className="text-yellow-400 text-sm">
                                {item.price ? `$${item.price.toLocaleString()}` : '—'}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <Badge
                                variant={item.isActive ? 'gold' : 'secondary'}
                                className="text-xs"
                              >
                                {item.isActive ? 'Active' : 'Inactive'}
                              </Badge>
                            </td>
                            <td className="px-4 py-3">
                              <span className="text-gray-500 text-xs">
                                {formatDate(item.createdAt)}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center justify-end gap-1">
                                <Link href={`/try-on?jewelry=${item.id}`}>
                                  <Button
                                    variant="ghost"
                                    size="icon-sm"
                                    className="text-gray-400 hover:text-white"
                                    title="Preview"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                  </Button>
                                </Link>
                                <Button
                                  variant="ghost"
                                  size="icon-sm"
                                  className="text-gray-400 hover:text-white"
                                  title="Edit"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon-sm"
                                  className="text-gray-400 hover:text-red-400"
                                  title="Delete"
                                  onClick={() => deleteJewelry(item.id)}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Analytics Section */}
        {activeSection === 'analytics' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Try-On Activity */}
              <div className="luxury-card p-6">
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <Camera className="w-4 h-4 text-yellow-400" />
                  Try-On Activity (Last 7 Days)
                </h3>
                <div className="space-y-3">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => {
                    const value = Math.floor(Math.random() * 100) + 20;
                    return (
                      <div key={day} className="flex items-center gap-3">
                        <span className="text-gray-500 text-xs w-8">{day}</span>
                        <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${value}%` }}
                            transition={{ delay: i * 0.1, duration: 0.5 }}
                            className="h-full bg-gradient-to-r from-yellow-500 to-amber-400 rounded-full"
                          />
                        </div>
                        <span className="text-yellow-400 text-xs w-8 text-right">{value}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Popular Categories */}
              <div className="luxury-card p-6">
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-yellow-400" />
                  Popular Categories
                </h3>
                <div className="space-y-3">
                  {JEWELRY_CATEGORIES.filter((c) => c.value !== 'all')
                    .slice(0, 6)
                    .map((cat, i) => {
                      const percentage = Math.floor(Math.random() * 60) + 20;
                      return (
                        <div key={cat.value} className="flex items-center gap-3">
                          <span className="text-lg w-6">{cat.icon}</span>
                          <span className="text-gray-400 text-xs flex-1">{cat.label}</span>
                          <div className="w-24 h-1.5 bg-white/10 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${percentage}%` }}
                              transition={{ delay: i * 0.1, duration: 0.5 }}
                              className="h-full bg-gradient-to-r from-yellow-500 to-amber-400 rounded-full"
                            />
                          </div>
                          <span className="text-yellow-400 text-xs w-8 text-right">
                            {percentage}%
                          </span>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
