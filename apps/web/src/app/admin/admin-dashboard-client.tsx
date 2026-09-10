'use client';
import { LiveStoryMonitor } from '@/modules/live/components/live-story-monitor';

import Image from 'next/image';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useDialog } from '@/lib/hooks/use-dialog';
import {
  DollarSign,
  ShoppingBag,
  HeartHandshake,
  Users,
  Ticket,
  RefreshCw,
  Search,
  AlertTriangle,
  ChevronRight,
  Download,
  Calendar,
  X,
  FileCode,
  Tag,
  CheckCircle2,
  Maximize2,
  Plus,
  Edit,
  Trash2,
  LayoutDashboard,
  Sliders,
  ChevronLeft,
  LogOut,
  ExternalLink,
  Disc,
  ListMusic,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { compressImageForUpload } from '../../lib/compress-image';
import {
  AdminButton,
  AdminEmptyState,
  AdminFilterBar,
  AdminPanel,
  AdminSelect,
  AdminTableShell,
  StatCard,
  adminInputClass,
  adminTableFooterClass,
  adminTableHeadClass,
  adminTableRowClass,
} from './admin-ui';

interface Metrics {
  totalOrders: number;
  paidOrders: number;
  totalRevenueCents: number;
  totalSalesCents: number;
  totalDonationsCount: number;
  totalDonationsCents: number;
  totalUsers: number;
  totalTickets: number;
  scannedTickets: number;
}

interface OrderItem {
  id: string;
  productTitle: string;
  sku: string;
  quantity: number;
  priceCents: number;
}

interface RecentOrder {
  id: string;
  email: string;
  amountCents: number;
  status: 'PENDING' | 'PAID' | 'FAILED' | 'SHIPPED' | 'REFUNDED';
  createdAt: string;
  items: OrderItem[];
}

interface RecentDonation {
  id: string;
  email: string;
  amountCents: number;
  comment: string;
  eventTitle: string;
  createdAt: string;
}

interface InventoryProduct {
  id: string;
  title: string;
  sku: string;
  type: 'MERCHANDISE' | 'TICKET_DIGITAL' | 'VIP_EXPERIENCE';
  stockQuantity: number;
  priceCents: number;
}

interface ChartDataPoint {
  date: string;
  sales: number;
  donations: number;
}

interface TicketRecord {
  id: string;
  qrCodeHash: string;
  isScanned: boolean;
  scannedAt: string | null;
  eventTitle: string;
  email: string;
}

export default function AdminDashboardClient() {
  const router = useRouter();

  // Navigation & Layout States
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [recentDonations, setRecentDonations] = useState<RecentDonation[]>([]);
  const [inventory, setInventory] = useState<InventoryProduct[]>([]);
  const [tickets, setTickets] = useState<TicketRecord[]>([]);
  const [timeSeries, setTimeSeries] = useState<ChartDataPoint[]>([]);

  const [activeTab, setActiveTab] = useState<
    | 'overview'
    | 'live'
    | 'orders'
    | 'donations'
    | 'inventory'
    | 'tickets'
    | 'events'
    | 'news'
    | 'albums'
    | 'songs'
  >('overview');
  const [searchQuery, setSearchQuery] = useState('');

  // Tour Events & News States
  const [events, setEvents] = useState<any[]>([]);
  const [news, setNews] = useState<any[]>([]);
  const [albums, setAlbums] = useState<any[]>([]);
  const [songs, setSongs] = useState<any[]>([]);

  // Product Modals
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [productForm, setProductForm] = useState({
    title: '',
    sku: '',
    priceCents: 0,
    stockQuantity: 0,
    type: 'MERCHANDISE',
    imageUrl: '',
  });
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingAudio, setUploadingAudio] = useState(false);

  // Event Modals
  const [showEventModal, setShowEventModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<any | null>(null);
  const [eventForm, setEventForm] = useState({
    title: '',
    venueName: '',
    venueAddress: '',
    eventDate: '',
  });

  // News Modals
  const [showNewsModal, setShowNewsModal] = useState(false);
  const [editingNews, setEditingNews] = useState<any | null>(null);
  const [newsForm, setNewsForm] = useState({
    title: '',
    slug: '',
    bodyHtml: '',
    type: 'NEWS',
    publishedAt: '',
  });

  // Album Modals
  const [showAlbumModal, setShowAlbumModal] = useState(false);
  const [editingAlbum, setEditingAlbum] = useState<any | null>(null);
  const [albumForm, setAlbumForm] = useState({
    title: '',
    priceCents: 1999,
    releaseDate: '',
    coverImageUrl: '',
  });

  // Song Modals
  const [showSongModal, setShowSongModal] = useState(false);
  const [editingSong, setEditingSong] = useState<any | null>(null);
  const [songForm, setSongForm] = useState({
    albumId: '',
    title: '',
    trackNumber: 1,
    audioUrl: '',
    durationSeconds: 180,
  });

  // Advanced filters
  const modalRef = useDialog(
    showProductModal || showEventModal || showNewsModal || showAlbumModal || showSongModal,
    () => {
      setShowProductModal(false);
      setShowEventModal(false);
      setShowNewsModal(false);
      setShowAlbumModal(false);
      setShowSongModal(false);
    },
  );

  const [dateRange, setDateRange] = useState<'all' | '30' | '7'>('all');
  const [orderStatusFilter, setOrderStatusFilter] = useState<
    'ALL' | 'PAID' | 'PENDING' | 'FAILED' | 'SHIPPED' | 'REFUNDED'
  >('ALL');

  // Pagination State
  const [ordersPage, setOrdersPage] = useState(1);
  const [donationsPage, setDonationsPage] = useState(1);
  const [ticketsPage, setTicketsPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  // Drawer state
  const [selectedRecord, setSelectedRecord] = useState<{
    type: 'order' | 'donation';
    data: any;
  } | null>(null);
  const [showRawJson, setShowRawJson] = useState(false);

  // Quick Action notification mock
  const [quickActionMsg, setQuickActionMsg] = useState<string | null>(null);

  const triggerQuickAction = (msg: string) => {
    setQuickActionMsg(msg);
    setTimeout(() => setQuickActionMsg(null), 3500);
  };

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (response.ok) {
        router.push('/login');
        router.refresh();
      } else {
        triggerQuickAction('Logout failed. Please try again.');
      }
    } catch (e) {
      console.error(e);
      triggerQuickAction('Network error during logout.');
    } finally {
      setLoggingOut(false);
    }
  };

  const fetchStats = async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const response = await fetch('/api/admin/stats');
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to fetch dashboard data.');
      }

      const data = await response.json();
      setMetrics(data.metrics);
      setRecentOrders(data.recentOrders);
      setRecentDonations(data.recentDonations);
      setInventory(data.inventory);
      setTickets(data.tickets || []);
      setEvents(data.events || []);
      setNews(data.news || []);
      setAlbums(data.albums || []);
      setSongs(data.songs || []);
      setTimeSeries(data.timeSeries || []);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleResetScans = async () => {
    try {
      setRefreshing(true);
      const res = await fetch('/api/admin/tickets/reset-scans', { method: 'POST' });
      if (res.ok) {
        triggerQuickAction('Auditing Utility: All database ticket scans reset to Unverified!');
        await fetchStats(true);
      } else {
        triggerQuickAction('Failed to clear ticket scan logs.');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setRefreshing(false);
    }
  };

  const handleStripeSync = async () => {
    try {
      setRefreshing(true);
      const res = await fetch('/api/admin/stripe-sync', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        triggerQuickAction(data.message || 'Stripe catalog sync successful!');
        await fetchStats(true);
      } else {
        triggerQuickAction(`Sync error: ${data.error || 'Request failed'}`);
      }
    } catch (e) {
      console.error(e);
      triggerQuickAction('Network error trying to sync Stripe catalog.');
    } finally {
      setRefreshing(false);
    }
  };

  const handleToggleTicketScan = async (ticketId: string, currentScanned: boolean) => {
    try {
      setRefreshing(true);
      const res = await fetch('/api/admin/tickets/toggle-scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticketId, isScanned: !currentScanned }),
      });
      if (res.ok) {
        triggerQuickAction(
          !currentScanned
            ? 'Override check-in: Access verified!'
            : 'Override checkout: check-in log cleared.',
        );
        await fetchStats(true);
      } else {
        triggerQuickAction('Override request failed.');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setRefreshing(false);
    }
  };

  const handleMarkShipped = async (orderId: string) => {
    try {
      setRefreshing(true);
      const res = await fetch('/api/admin/orders/ship', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId }),
      });
      if (res.ok) {
        triggerQuickAction('Order marked as shipped successfully!');
        setSelectedRecord(null);
        await fetchStats(true);
      } else {
        const data = await res.json();
        triggerQuickAction(`Shipment error: ${data.error || 'Request failed'}`);
      }
    } catch (err) {
      triggerQuickAction('Network error attempting to ship order.');
    } finally {
      setRefreshing(false);
    }
  };

  const handleRefundOrder = async (orderId: string) => {
    if (
      !confirm(
        'Are you sure you want to refund this order? This will issue a refund on Stripe and void associated tickets.',
      )
    )
      return;
    try {
      setRefreshing(true);
      const res = await fetch('/api/admin/orders/refund', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId }),
      });
      if (res.ok) {
        triggerQuickAction('Order refunded successfully!');
        setSelectedRecord(null);
        await fetchStats(true);
      } else {
        const data = await res.json();
        triggerQuickAction(`Refund error: ${data.error || 'Request failed'}`);
      }
    } catch (err) {
      triggerQuickAction('Network error attempting to refund order.');
    } finally {
      setRefreshing(false);
    }
  };

  const formatCents = (cents: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(cents / 100);
  };

  const getStatusBadge = (status: RecentOrder['status']) => {
    const statusConfig = {
      PAID: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400',
      PENDING: 'border-amber-500/20 bg-amber-500/10 text-amber-400',
      FAILED: 'border-red-500/20 bg-red-500/10 text-red-400',
      SHIPPED: 'border-blue-500/20 bg-blue-500/10 text-blue-400',
      REFUNDED: 'border-zinc-700 bg-zinc-800 text-zinc-400',
    };
    return (
      <span
        className={cn(
          'px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase border tracking-wider',
          statusConfig[status] || statusConfig.PENDING,
        )}
      >
        {status}
      </span>
    );
  };

  const getProductTypeLabel = (type: InventoryProduct['type']) => {
    const labels = {
      MERCHANDISE: 'Merch',
      TICKET_DIGITAL: 'Digital Ticket',
      VIP_EXPERIENCE: 'VIP Access',
    };
    return labels[type] || type;
  };

  // Date threshold helper
  const isWithinDateRange = (dateStr: string) => {
    if (dateRange === 'all') return true;
    const date = new Date(dateStr);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= parseInt(dateRange);
  };

  // Filter lists
  const filteredOrders = recentOrders.filter((o) => {
    const matchesSearch =
      o.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = orderStatusFilter === 'ALL' || o.status === orderStatusFilter;
    const matchesDate = isWithinDateRange(o.createdAt);
    return matchesSearch && matchesStatus && matchesDate;
  });

  const filteredDonations = recentDonations.filter((d) => {
    const matchesSearch =
      d.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.comment.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.eventTitle.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDate = isWithinDateRange(d.createdAt);
    return matchesSearch && matchesDate;
  });

  const filteredInventory = inventory.filter(
    (p) =>
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const filteredTickets = tickets.filter(
    (t) =>
      t.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.qrCodeHash.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.eventTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.id.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const filteredEvents = events.filter(
    (e) =>
      e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.venueName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.venueAddress.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const filteredNews = news.filter(
    (n) =>
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.bodyHtml.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const filteredAlbums = albums.filter(
    (a) =>
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (a.artistName || '').toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const filteredSongs = songs.filter(
    (s) =>
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.albumTitle || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.audioUrl || '').toLowerCase().includes(searchQuery.toLowerCase()),
  );

  // Scan Rate Calculations
  const scanRate =
    metrics && metrics.totalTickets > 0
      ? Math.round((metrics.scannedTickets / metrics.totalTickets) * 100)
      : 0;

  // JSON Export Handler
  const handleExport = () => {
    const activeData = {
      exportedAt: new Date().toISOString(),
      metrics,
      orders: filteredOrders,
      donations: filteredDonations,
      inventory: filteredInventory,
      tickets: filteredTickets,
    };
    const dataStr =
      'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(activeData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute(
      'download',
      `afronile_audit_export_${activeTab}_${Date.now()}.json`,
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    triggerQuickAction('Successfully exported active ledger records to JSON.');
  };

  // SVG Chart path calculators
  const buildSvgPath = (
    points: ChartDataPoint[],
    type: 'sales' | 'donations',
    width: number,
    height: number,
  ) => {
    if (points.length === 0) return { linePath: '', coords: [], maxVal: 0 };
    const maxVal = Math.max(...points.map((p) => (type === 'sales' ? p.sales : p.donations)), 0);
    const chartScale = Math.max(maxVal, 1000);
    const coords = points.map((p, idx) => {
      const val = type === 'sales' ? p.sales : p.donations;
      const x = (idx / (points.length - 1)) * width;
      const y = height - (val / chartScale) * (height - 20) - 10;
      return { x, y };
    });

    // Build path line
    let d = `M ${coords[0].x} ${coords[0].y}`;
    for (let i = 1; i < coords.length; i++) {
      d += ` L ${coords[i].x} ${coords[i].y}`;
    }
    return { linePath: d, coords, maxVal };
  };

  // Product handlers
  const handleOpenProductModal = (product: any | null) => {
    if (product) {
      setEditingProduct(product);
      setProductForm({
        title: product.title,
        sku: product.sku,
        priceCents: product.priceCents,
        stockQuantity: product.stockQuantity,
        type: product.type,
        imageUrl: product.imageUrl || '',
      });
    } else {
      setEditingProduct(null);
      setProductForm({
        title: '',
        sku: `sku_${Date.now()}`,
        priceCents: 1500,
        stockQuantity: 100,
        type: 'MERCHANDISE',
        imageUrl: '',
      });
    }
    setShowProductModal(true);
  };

  const handleProductImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const compressed = await compressImageForUpload(file);
      const formData = new FormData();
      formData.append('file', compressed);
      formData.append('kind', 'image');
      const res = await fetch('/api/admin/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || data.error || 'Upload failed');
      setProductForm((prev) => ({ ...prev, imageUrl: data.url }));
      triggerQuickAction('Product image uploaded.');
    } catch (err: any) {
      alert(err.message || 'Image upload failed.');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const isEditing = !!editingProduct;
      const url = '/api/admin/products';
      const method = isEditing ? 'PUT' : 'POST';
      const body = isEditing ? { id: editingProduct.id, ...productForm } : productForm;

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Request failed.');
      }

      triggerQuickAction(
        isEditing ? 'Product updated successfully!' : 'Product created successfully!',
      );
      setShowProductModal(false);
      await fetchStats(true);
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await fetch(`/api/admin/products?id=${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || data.error || 'Failed to delete.');
      }
      triggerQuickAction('Product deleted successfully.');
      await fetchStats(true);
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };

  // Event handlers
  const handleOpenEventModal = (event: any | null) => {
    if (event) {
      setEditingEvent(event);
      setEventForm({
        title: event.title,
        venueName: event.venueName,
        venueAddress: event.venueAddress,
        eventDate: new Date(event.eventDate).toISOString().slice(0, 16),
      });
    } else {
      setEditingEvent(null);
      setEventForm({
        title: '',
        venueName: '',
        venueAddress: '',
        eventDate: new Date(Date.now() + 86400000 * 7).toISOString().slice(0, 16),
      });
    }
    setShowEventModal(true);
  };

  const handleEventSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const isEditing = !!editingEvent;
      const url = '/api/admin/events';
      const method = isEditing ? 'PUT' : 'POST';
      const body = isEditing ? { id: editingEvent.id, ...eventForm } : eventForm;

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Request failed.');
      }

      const data = await res.json();
      triggerQuickAction(
        isEditing
          ? 'Event updated successfully!'
          : `Event created. Configure ticket price and stock in Products using SKU TICKET_${data.event.id}.`,
      );
      setShowEventModal(false);
      await fetchStats(true);
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleDeleteEvent = async (id: string) => {
    if (!confirm('Are you sure you want to delete this event?')) return;
    try {
      const res = await fetch(`/api/admin/events?id=${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || data.error || 'Failed to delete.');
      }
      triggerQuickAction('Event deleted successfully.');
      await fetchStats(true);
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };

  // News handlers
  const handleOpenNewsModal = (post: any | null) => {
    if (post) {
      setEditingNews(post);
      setNewsForm({
        title: post.title,
        slug: post.slug,
        bodyHtml: post.bodyHtml,
        type: post.type,
        publishedAt: new Date(post.publishedAt).toISOString().slice(0, 16),
      });
    } else {
      setEditingNews(null);
      setNewsForm({
        title: '',
        slug: '',
        bodyHtml: '',
        type: 'NEWS',
        publishedAt: new Date().toISOString().slice(0, 16),
      });
    }
    setShowNewsModal(true);
  };

  const handleNewsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const isEditing = !!editingNews;
      const url = '/api/admin/news';
      const method = isEditing ? 'PUT' : 'POST';
      const body = isEditing ? { id: editingNews.id, ...newsForm } : newsForm;

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Request failed.');
      }

      triggerQuickAction(
        isEditing ? 'News post updated successfully!' : 'News post created successfully!',
      );
      setShowNewsModal(false);
      await fetchStats(true);
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleDeleteNews = async (id: string) => {
    if (!confirm('Are you sure you want to delete this news post?')) return;
    try {
      const res = await fetch(`/api/admin/news?id=${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || data.error || 'Failed to delete.');
      }
      triggerQuickAction('News post deleted successfully.');
      await fetchStats(true);
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleOpenAlbumModal = (album: any | null) => {
    if (album) {
      setEditingAlbum(album);
      setAlbumForm({
        title: album.title,
        priceCents: album.priceCents,
        releaseDate: new Date(album.releaseDate).toISOString().slice(0, 10),
        coverImageUrl: album.coverImageUrl || '',
      });
    } else {
      setEditingAlbum(null);
      setAlbumForm({
        title: '',
        priceCents: 1999,
        releaseDate: new Date().toISOString().slice(0, 10),
        coverImageUrl: '',
      });
    }
    setShowAlbumModal(true);
  };

  const handleAlbumCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const compressed = await compressImageForUpload(file);
      const formData = new FormData();
      formData.append('file', compressed);
      formData.append('kind', 'image');
      const res = await fetch('/api/admin/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || data.error || 'Upload failed');
      setAlbumForm((prev) => ({ ...prev, coverImageUrl: data.url }));
      triggerQuickAction('Album cover uploaded.');
    } catch (err: any) {
      alert(err.message || 'Cover upload failed.');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleAlbumSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const isEditing = !!editingAlbum;
      const res = await fetch('/api/admin/albums', {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(isEditing ? { id: editingAlbum.id, ...albumForm } : albumForm),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || data.error || 'Request failed.');
      }
      triggerQuickAction(isEditing ? 'Album updated successfully!' : 'Album created successfully!');
      setShowAlbumModal(false);
      await fetchStats(true);
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleDeleteAlbum = async (id: string) => {
    if (!confirm('Delete this album and all of its songs?')) return;
    try {
      const res = await fetch(`/api/admin/albums?id=${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || data.error || 'Failed to delete.');
      }
      triggerQuickAction('Album deleted successfully.');
      await fetchStats(true);
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleOpenSongModal = (song: any | null, defaultAlbumId?: string) => {
    if (song) {
      setEditingSong(song);
      setSongForm({
        albumId: song.albumId,
        title: song.title,
        trackNumber: song.trackNumber,
        audioUrl: song.audioUrl,
        durationSeconds: song.durationSeconds,
      });
    } else {
      const fallbackAlbumId = defaultAlbumId || albums[0]?.id || '';
      setEditingSong(null);
      setSongForm({
        albumId: fallbackAlbumId,
        title: '',
        trackNumber: (songs.filter((s) => s.albumId === fallbackAlbumId).length || 0) + 1,
        audioUrl: '',
        durationSeconds: 180,
      });
    }
    setShowSongModal(true);
  };

  const handleSongAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAudio(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('kind', 'audio');
      const res = await fetch('/api/admin/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || data.error || 'Upload failed');
      setSongForm((prev) => ({ ...prev, audioUrl: data.url }));
      triggerQuickAction('Audio file uploaded.');
    } catch (err: any) {
      alert(err.message || 'Audio upload failed.');
    } finally {
      setUploadingAudio(false);
      e.target.value = '';
    }
  };

  const handleSongSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const isEditing = !!editingSong;
      const res = await fetch('/api/admin/songs', {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(isEditing ? { id: editingSong.id, ...songForm } : songForm),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || data.error || 'Request failed.');
      }
      triggerQuickAction(isEditing ? 'Song updated successfully!' : 'Song created successfully!');
      setShowSongModal(false);
      await fetchStats(true);
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleDeleteSong = async (id: string) => {
    if (!confirm('Delete this song?')) return;
    try {
      const res = await fetch(`/api/admin/songs?id=${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || data.error || 'Failed to delete.');
      }
      triggerQuickAction('Song deleted successfully.');
      await fetchStats(true);
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const chartWidth = 600;
  const chartHeight = 220;
  const salesChartInfo = buildSvgPath(timeSeries, 'sales', chartWidth, chartHeight);
  const donationsChartInfo = buildSvgPath(timeSeries, 'donations', chartWidth, chartHeight);

  const sidebarLinks = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'live', label: 'Live Room', icon: HeartHandshake },
    { id: 'orders', label: 'Orders', icon: ShoppingBag, count: filteredOrders.length },
    {
      id: 'donations',
      label: 'Contributions',
      icon: HeartHandshake,
      count: filteredDonations.length,
    },
    { id: 'albums', label: 'Albums', icon: Disc, count: filteredAlbums.length },
    { id: 'songs', label: 'Songs', icon: ListMusic, count: filteredSongs.length },
    { id: 'inventory', label: 'Products', icon: Sliders },
    {
      id: 'tickets',
      label: 'Tickets',
      icon: Ticket,
      count: filteredTickets.filter((t) => !t.isScanned).length,
    },
    { id: 'events', label: 'Events', icon: Calendar },
    { id: 'news', label: 'News', icon: FileCode },
  ] as const;

  const tabTitles: Record<typeof activeTab, string> = {
    overview: 'Overview',
    live: 'Live Room',
    orders: 'Orders',
    donations: 'Contributions',
    albums: 'Albums',
    songs: 'Songs',
    inventory: 'Products',
    tickets: 'Tickets',
    events: 'Events',
    news: 'News',
  };

  if (loading) {
    return (
      <div className="admin-workspace relative flex min-h-screen flex-col items-center justify-center bg-[#0a0908]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(217,95,48,0.08)_0%,_transparent_50%)]" />
        <div className="relative h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-primary" />
        <p className="relative mt-4 text-sm text-zinc-500">Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-workspace relative flex min-h-screen items-center justify-center bg-[#0a0908] p-4">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(217,95,48,0.08)_0%,_transparent_50%)]" />
        <div className="relative w-full max-w-md space-y-5 rounded-2xl border border-white/[0.08] bg-[#141210] p-8 text-center shadow-2xl shadow-black/40">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10 text-red-400">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="space-y-2">
            <h2 className="text-lg font-semibold text-white">Unable to load dashboard</h2>
            <p className="text-sm leading-relaxed text-zinc-400">{error}</p>
          </div>
          <AdminButton variant="primary" onClick={() => fetchStats()} className="w-full">
            Try again
          </AdminButton>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-workspace relative flex min-h-screen bg-[#0a0908] text-zinc-100 antialiased selection:bg-primary/20 selection:text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(217,95,48,0.06)_0%,_transparent_45%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_rgba(243,183,117,0.04)_0%,_transparent_40%)]" />

      {quickActionMsg && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-[#141210] px-4 py-3 text-sm text-white shadow-2xl shadow-black/40 animate-in fade-in slide-in-from-top-2 duration-300">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{quickActionMsg}</span>
        </div>
      )}

      <aside
        className={cn(
          'admin-sidebar relative z-40 flex shrink-0 flex-col border-r border-white/[0.08] bg-[#0f0d0b]/95 backdrop-blur-xl transition-all duration-300',
          sidebarCollapsed ? 'w-[72px]' : 'w-64',
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/[0.06] px-4">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-gradient-to-br from-primary/20 to-primary/5">
              <span className="text-xs font-bold text-primary">AN</span>
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">AFRONILE</p>
                <p className="truncate text-xs text-zinc-500">Backstage workspace</p>
              </div>
            )}
          </div>

          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-zinc-400 transition hover:border-white/[0.08] hover:bg-white/[0.04] hover:text-white"
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {sidebarLinks.map((link) => {
            const Icon = link.icon;
            const isActive = activeTab === link.id;
            return (
              <button
                key={link.id}
                aria-label={link.label}
                aria-current={isActive ? 'page' : undefined}
                title={link.label}
                onClick={() => {
                  setActiveTab(link.id);
                  setSearchQuery('');
                }}
                className={cn(
                  'group flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left transition',
                  isActive
                    ? 'bg-primary/12 text-white ring-1 ring-primary/25 shadow-sm shadow-primary/5'
                    : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200',
                )}
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <Icon
                    className={cn(
                      'h-4 w-4 shrink-0',
                      isActive ? 'text-primary' : 'text-zinc-500 group-hover:text-zinc-300',
                    )}
                  />
                  {!sidebarCollapsed && (
                    <span className="truncate text-sm font-medium">{link.label}</span>
                  )}
                </div>
                {!sidebarCollapsed && 'count' in link && (link.count as number) > 0 && (
                  <span className="rounded-md bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                    {link.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-white/[0.06] p-3">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-zinc-400 transition hover:bg-white/[0.04] hover:text-white',
              sidebarCollapsed && 'justify-center px-0',
            )}
            title="View public site"
          >
            <ExternalLink className="h-4 w-4 shrink-0" />
            {!sidebarCollapsed && <span className="text-sm font-medium">View site</span>}
          </a>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className={cn(
              'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-zinc-400 transition hover:bg-red-500/10 hover:text-red-300 disabled:opacity-50',
              sidebarCollapsed && 'justify-center px-0',
            )}
            title="Sign out"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!sidebarCollapsed && (
              <span className="text-sm font-medium">
                {loggingOut ? 'Signing out...' : 'Sign out'}
              </span>
            )}
          </button>

          <div
            className={cn(
              'flex items-center gap-3 overflow-hidden px-1 pt-1',
              sidebarCollapsed && 'justify-center',
            )}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-[#141210]">
              <Users className="h-4 w-4 text-zinc-400" />
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0 text-left">
                <p className="truncate text-sm font-medium text-white">Administrator</p>
                <p className="truncate text-xs text-zinc-500">Artist management</p>
              </div>
            )}
          </div>
        </div>
      </aside>

      <div className="relative z-10 flex min-w-0 flex-1 flex-col overflow-x-hidden">
        <header className="admin-topbar sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-white/[0.08] bg-[#0a0908]/85 px-4 backdrop-blur-xl sm:px-6">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
              AfroNile / Backstage
            </p>
            <p className="text-lg font-semibold text-white">{tabTitles[activeTab]}</p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="relative hidden sm:block w-56 lg:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                placeholder={`Search ${tabTitles[activeTab].toLowerCase()}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={cn(adminInputClass, 'pl-10')}
              />
            </div>

            <AdminButton
              onClick={() => fetchStats(true)}
              disabled={refreshing}
              title="Refresh dashboard data"
              className="px-3"
            >
              <RefreshCw className={cn('h-4 w-4', refreshing && 'animate-spin')} />
              <span className="hidden md:inline">{refreshing ? 'Refreshing' : 'Refresh'}</span>
            </AdminButton>

            <AdminButton
              onClick={handleExport}
              title="Export current view to JSON"
              className="hidden sm:inline-flex px-3"
            >
              <Download className="h-4 w-4" />
              <span className="hidden md:inline">Export</span>
            </AdminButton>

            <a
              href="/live/screen"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-3 text-sm font-semibold text-white transition hover:bg-primary/90 border border-primary/30 shadow-sm shadow-primary/10"
            >
              <Maximize2 className="h-4 w-4" />
              <span className="hidden md:inline">Live Display</span>
            </a>

            <AdminButton
              onClick={handleLogout}
              disabled={loggingOut}
              variant="ghost"
              title="Sign out"
              className="px-3 text-zinc-400 hover:text-red-300"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden lg:inline">{loggingOut ? 'Signing out...' : 'Sign out'}</span>
            </AdminButton>
          </div>
        </header>

        <main className="admin-content flex-1 space-y-6 p-6">
          <div className="admin-mobile-nav">
            <label htmlFor="admin-section">Workspace section</label>
            <AdminSelect
              id="admin-section"
              value={activeTab}
              onChange={(event) => {
                setActiveTab(event.target.value as typeof activeTab);
                setSearchQuery('');
              }}
            >
              {sidebarLinks.map((link) => (
                <option key={link.id} value={link.id}>
                  {link.label}
                </option>
              ))}
            </AdminSelect>
          </div>
          <section className="admin-intro">
            <div>
              <p className="admin-eyebrow">
                {activeTab === 'overview'
                  ? 'Your artist workspace'
                  : 'Manage / ' + tabTitles[activeTab]}
              </p>
              <h1>{activeTab === 'overview' ? 'Behind the music.' : tabTitles[activeTab]}</h1>
              <p>
                {activeTab === 'overview'
                  ? 'Your music, your audience, and everything that keeps the show moving.'
                  : activeTab === 'live'
                    ? 'Stay close to the room. Fan stories arrive here automatically.'
                    : 'Keep your ' +
                      tabTitles[activeTab].toLowerCase() +
                      ' up to date, all in one place.'}
              </p>
            </div>
            <a className="admin-visit" href="/" target="_blank" rel="noopener noreferrer">
              View website <ExternalLink size={15} />
            </a>
          </section>
          {activeTab === 'overview' && (
            <div className="admin-shortcuts">
              <button
                onClick={() => {
                  setActiveTab('live');
                  setSearchQuery('');
                }}
              >
                <HeartHandshake />
                <span>
                  <strong>Open Live Room</strong>
                  <small>Stories from your audience</small>
                </span>
                <ChevronRight />
              </button>
              <button onClick={() => handleOpenEventModal(null)}>
                <Calendar />
                <span>
                  <strong>Add a show</strong>
                  <small>Bring the next date to life</small>
                </span>
                <Plus />
              </button>
              <button onClick={() => handleOpenAlbumModal(null)}>
                <Disc />
                <span>
                  <strong>New release</strong>
                  <small>Add music to your catalog</small>
                </span>
                <Plus />
              </button>
            </div>
          )}
          {activeTab === 'live' && <LiveStoryMonitor />}
          {activeTab !== 'overview' && activeTab !== 'live' && (
            <div className="admin-mobile-search">
              <label htmlFor="admin-mobile-search">
                Search {tabTitles[activeTab].toLowerCase()}
              </label>
              <input
                id="admin-mobile-search"
                className={adminInputClass}
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Type to filter…"
              />
            </div>
          )}
          {/* Tab 1: Overview Dashboard */}
          {activeTab === 'overview' && metrics && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="flex flex-col gap-3 rounded-xl border border-emerald-500/15 bg-emerald-500/[0.06] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="mt-1 flex h-2.5 w-2.5 items-center justify-center">
                    <span className="absolute inline-flex h-2.5 w-2.5 animate-ping rounded-full bg-emerald-400 opacity-60" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-emerald-300">Workspace snapshot</p>
                    <p className="mt-1 text-sm text-zinc-400">
                      Sales, fan support, and attendance from your latest dashboard data.
                    </p>
                  </div>
                </div>
                <div className="text-sm text-zinc-500">
                  Total revenue{' '}
                  <span className="font-semibold text-white">
                    {formatCents(metrics.totalRevenueCents)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  label="Total sales"
                  value={formatCents(metrics.totalSalesCents)}
                  hint={
                    <span>
                      <span className="font-medium text-zinc-300">{metrics.paidOrders}</span> paid
                      orders
                    </span>
                  }
                  icon={DollarSign}
                />
                <StatCard
                  label="Contributions"
                  value={formatCents(metrics.totalDonationsCents)}
                  hint={
                    <span>
                      <span className="font-medium text-zinc-300">
                        {metrics.totalDonationsCount}
                      </span>{' '}
                      fan contributions
                    </span>
                  }
                  icon={HeartHandshake}
                  accentClass="text-[#f3b775]"
                  iconBgClass="bg-[#f3b775]/10 border-[#f3b775]/20"
                />
                <StatCard
                  label="Registered users"
                  value={metrics.totalUsers}
                  hint="Accounts created on the platform"
                  icon={Users}
                  accentClass="text-[#e28a47]"
                  iconBgClass="bg-[#e28a47]/10 border-[#e28a47]/20"
                />
                <StatCard
                  label="Ticket scan rate"
                  value={`${scanRate}%`}
                  hint={`${metrics.scannedTickets} of ${metrics.totalTickets} tickets scanned`}
                  icon={Ticket}
                />
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <AdminPanel
                  title="Sales trend"
                  description="Daily cleared payments over the last 30 days"
                  action={
                    <span className="rounded-md border border-primary/15 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                      Peak {formatCents(salesChartInfo.maxVal)}
                    </span>
                  }
                >
                  <div className="relative flex h-[220px] w-full items-center justify-center overflow-hidden rounded-lg border border-white/[0.06] bg-black/20 p-2">
                    {timeSeries.length === 0 ? (
                      <AdminEmptyState message="No sales data for the selected period." />
                    ) : (
                      <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="h-full w-full">
                        <defs>
                          <linearGradient id="salesAreaGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#d95f30" stopOpacity="0.15" />
                            <stop offset="100%" stopColor="#d95f30" stopOpacity="0.0" />
                          </linearGradient>
                        </defs>

                        {salesChartInfo.coords.length > 0 && (
                          <path
                            d={`${salesChartInfo.linePath} L ${chartWidth} ${chartHeight} L 0 ${chartHeight} Z`}
                            fill="url(#salesAreaGrad)"
                          />
                        )}

                        <line
                          x1="0"
                          y1={chartHeight / 2}
                          x2={chartWidth}
                          y2={chartHeight / 2}
                          stroke="rgba(255,255,255,0.03)"
                          strokeDasharray="4 4"
                        />
                        <line
                          x1="0"
                          y1={chartHeight - 1}
                          x2={chartWidth}
                          y2={chartHeight - 1}
                          stroke="rgba(255,255,255,0.05)"
                        />

                        <path
                          d={salesChartInfo.linePath}
                          fill="none"
                          stroke="#d95f30"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />

                        {salesChartInfo.coords.map(
                          (c, i) =>
                            (i === 0 || i === salesChartInfo.coords.length - 1 || i % 5 === 0) && (
                              <g key={i}>
                                <circle
                                  cx={c.x}
                                  cy={c.y}
                                  r="3"
                                  fill="#09090b"
                                  stroke="#d95f30"
                                  strokeWidth="1.5"
                                />
                                <text
                                  x={c.x}
                                  y={chartHeight - 8}
                                  fill="rgba(255,255,255,0.2)"
                                  fontSize="8"
                                  textAnchor="middle"
                                  fontFamily="var(--font-sans)"
                                >
                                  {timeSeries[i]?.date}
                                </text>
                              </g>
                            ),
                        )}
                      </svg>
                    )}
                  </div>
                </AdminPanel>

                <AdminPanel
                  title="Contribution trend"
                  description="Daily fan contributions over the last 30 days"
                  action={
                    <span className="rounded-md border border-[#f3b775]/20 bg-[#f3b775]/10 px-2.5 py-1 text-xs font-medium text-[#f3b775]">
                      Peak {formatCents(donationsChartInfo.maxVal)}
                    </span>
                  }
                >
                  <div className="relative flex h-[220px] w-full items-center justify-center overflow-hidden rounded-lg border border-white/[0.06] bg-black/20 p-2">
                    {timeSeries.length === 0 ? (
                      <AdminEmptyState message="No contribution data for the selected period." />
                    ) : (
                      <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="h-full w-full">
                        <defs>
                          <linearGradient id="donationsAreaGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#f3b775" stopOpacity="0.15" />
                            <stop offset="100%" stopColor="#f3b775" stopOpacity="0.0" />
                          </linearGradient>
                        </defs>

                        {donationsChartInfo.coords.length > 0 && (
                          <path
                            d={`${donationsChartInfo.linePath} L ${chartWidth} ${chartHeight} L 0 ${chartHeight} Z`}
                            fill="url(#donationsAreaGrad)"
                          />
                        )}

                        <line
                          x1="0"
                          y1={chartHeight / 2}
                          x2={chartWidth}
                          y2={chartHeight / 2}
                          stroke="rgba(255,255,255,0.03)"
                          strokeDasharray="4 4"
                        />
                        <line
                          x1="0"
                          y1={chartHeight - 1}
                          x2={chartWidth}
                          y2={chartHeight - 1}
                          stroke="rgba(255,255,255,0.05)"
                        />

                        <path
                          d={donationsChartInfo.linePath}
                          fill="none"
                          stroke="#f3b775"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />

                        {donationsChartInfo.coords.map(
                          (c, i) =>
                            (i === 0 ||
                              i === donationsChartInfo.coords.length - 1 ||
                              i % 5 === 0) && (
                              <g key={i}>
                                <circle
                                  cx={c.x}
                                  cy={c.y}
                                  r="3"
                                  fill="#09090b"
                                  stroke="#f3b775"
                                  strokeWidth="1.5"
                                />
                                <text
                                  x={c.x}
                                  y={chartHeight - 8}
                                  fill="rgba(255,255,255,0.2)"
                                  fontSize="8"
                                  textAnchor="middle"
                                  fontFamily="var(--font-sans)"
                                >
                                  {timeSeries[i]?.date}
                                </text>
                              </g>
                            ),
                        )}
                      </svg>
                    )}
                  </div>
                </AdminPanel>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <AdminPanel
                  title="Recent orders"
                  description="Latest store transactions"
                  action={
                    <button
                      onClick={() => setActiveTab('orders')}
                      className="flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                    >
                      View all
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  }
                >
                  {filteredOrders.length === 0 ? (
                    <AdminEmptyState message="No recent orders match your filters." />
                  ) : (
                    <div className="max-h-[280px] divide-y divide-white/[0.06] overflow-y-auto">
                      {filteredOrders.slice(0, 5).map((order) => (
                        <div
                          key={order.id}
                          onClick={() => setSelectedRecord({ type: 'order', data: order })}
                          className="py-2.5 flex items-center justify-between text-xs hover:bg-zinc-950/40 cursor-pointer rounded px-2 transition"
                        >
                          <div className="space-y-0.5">
                            <p className="font-semibold text-white truncate max-w-[200px]">
                              {order.email}
                            </p>
                            <div className="flex items-center gap-1.5 text-[9px] text-zinc-500 font-mono">
                              <span>ID: {order.id.slice(0, 8)}...</span>
                              <span>•</span>
                              <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                          <div className="text-right space-y-1">
                            <p className="font-bold text-white tabular-nums">
                              {formatCents(order.amountCents)}
                            </p>
                            <div className="flex justify-end">{getStatusBadge(order.status)}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </AdminPanel>

                <AdminPanel
                  title="Recent contributions"
                  description="Latest fan support payments"
                  action={
                    <button
                      onClick={() => setActiveTab('donations')}
                      className="flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                    >
                      View all
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  }
                >
                  {filteredDonations.length === 0 ? (
                    <AdminEmptyState message="No recent contributions match your filters." />
                  ) : (
                    <div className="max-h-[280px] divide-y divide-white/[0.06] overflow-y-auto">
                      {filteredDonations.slice(0, 5).map((donation) => (
                        <div
                          key={donation.id}
                          onClick={() => setSelectedRecord({ type: 'donation', data: donation })}
                          className="cursor-pointer space-y-2 px-2 py-3 text-sm transition hover:bg-white/[0.02]"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="truncate font-medium text-white">{donation.email}</p>
                              <p className="truncate text-xs text-zinc-500">
                                {donation.eventTitle}
                              </p>
                            </div>
                            <p className="shrink-0 font-semibold tabular-nums text-[#f3b775]">
                              {formatCents(donation.amountCents)}
                            </p>
                          </div>
                          {donation.comment && (
                            <div className="rounded-lg border border-white/[0.06] bg-black/20 px-3 py-2 text-xs italic text-zinc-400 line-clamp-2">
                              {donation.comment}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </AdminPanel>
              </div>

              {process.env.NODE_ENV !== 'production' && (
                <AdminPanel
                  title="Admin tools"
                  description="Development-only utilities for catalog sync and ticket scan resets."
                >
                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={handleStripeSync}
                      disabled={refreshing}
                      className="h-10 rounded-lg border border-white/[0.08] bg-black/20 px-4 text-sm font-medium text-zinc-200 transition hover:text-white disabled:opacity-40"
                    >
                      Sync Stripe catalog
                    </button>
                    <button
                      onClick={handleResetScans}
                      disabled={refreshing}
                      className="h-10 rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-40"
                    >
                      Reset ticket scans
                    </button>
                  </div>
                </AdminPanel>
              )}
            </div>
          )}

          {activeTab !== 'overview' && activeTab !== 'live' && (
            <AdminFilterBar title={tabTitles[activeTab]}>
              {activeTab !== 'inventory' &&
                activeTab !== 'tickets' &&
                activeTab !== 'albums' &&
                activeTab !== 'songs' && (
                  <div className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-[#0c0a09] px-3">
                    <Calendar className="h-3.5 w-3.5 text-zinc-500" />
                    <AdminSelect
                      value={dateRange}
                      onChange={(e) => setDateRange(e.target.value as 'all' | '30' | '7')}
                      className="h-9 border-0 bg-transparent px-0 text-xs focus:ring-0"
                    >
                      <option value="all" className="bg-[#141210]">
                        All time
                      </option>
                      <option value="30" className="bg-[#141210]">
                        Last 30 days
                      </option>
                      <option value="7" className="bg-[#141210]">
                        Last 7 days
                      </option>
                    </AdminSelect>
                  </div>
                )}

              {activeTab === 'orders' && (
                <div className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-[#0c0a09] px-3">
                  <Tag className="h-3.5 w-3.5 text-zinc-500" />
                  <AdminSelect
                    value={orderStatusFilter}
                    onChange={(e) =>
                      setOrderStatusFilter(e.target.value as typeof orderStatusFilter)
                    }
                    className="h-9 border-0 bg-transparent px-0 text-xs focus:ring-0"
                  >
                    <option value="ALL" className="bg-[#141210]">
                      All statuses
                    </option>
                    <option value="PAID" className="bg-[#141210]">
                      Paid
                    </option>
                    <option value="SHIPPED" className="bg-[#141210]">
                      Shipped
                    </option>
                    <option value="REFUNDED" className="bg-[#141210]">
                      Refunded
                    </option>
                    <option value="PENDING" className="bg-[#141210]">
                      Pending
                    </option>
                    <option value="FAILED" className="bg-[#141210]">
                      Failed
                    </option>
                  </AdminSelect>
                </div>
              )}

              {activeTab === 'inventory' && (
                <AdminButton variant="primary" onClick={() => handleOpenProductModal(null)}>
                  <Plus className="h-4 w-4" />
                  New product
                </AdminButton>
              )}

              {activeTab === 'albums' && (
                <AdminButton variant="primary" onClick={() => handleOpenAlbumModal(null)}>
                  <Plus className="h-4 w-4" />
                  New album
                </AdminButton>
              )}

              {activeTab === 'songs' && (
                <AdminButton
                  variant="primary"
                  onClick={() => handleOpenSongModal(null)}
                  disabled={albums.length === 0}
                >
                  <Plus className="h-4 w-4" />
                  New song
                </AdminButton>
              )}

              {activeTab === 'events' && (
                <AdminButton variant="primary" onClick={() => handleOpenEventModal(null)}>
                  <Plus className="h-4 w-4" />
                  New event
                </AdminButton>
              )}

              {activeTab === 'news' && (
                <AdminButton variant="primary" onClick={() => handleOpenNewsModal(null)}>
                  <Plus className="h-4 w-4" />
                  New post
                </AdminButton>
              )}
            </AdminFilterBar>
          )}

          {/* Ledger Lists Content */}
          <div className="min-h-[300px]">
            {/* Tab 2: Orders Table */}
            {activeTab === 'orders' && (
              <AdminTableShell>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className={adminTableHeadClass}>
                        <th className="px-6 py-4">Order ID</th>
                        <th className="px-6 py-4">Customer Email</th>
                        <th className="px-6 py-4">Order Date</th>
                        <th className="px-6 py-4 text-right">Items</th>
                        <th className="px-6 py-4 text-right">Amount</th>
                        <th className="px-6 py-4 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800 text-xs text-zinc-300">
                      {filteredOrders.length === 0 ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-6 py-12 text-center text-zinc-500 italic font-mono"
                          >
                            No orders found matching filters.
                          </td>
                        </tr>
                      ) : (
                        filteredOrders
                          .slice((ordersPage - 1) * ITEMS_PER_PAGE, ordersPage * ITEMS_PER_PAGE)
                          .map((order) => (
                            <tr
                              key={order.id}
                              onClick={() => setSelectedRecord({ type: 'order', data: order })}
                              className={adminTableRowClass}
                            >
                              <td className="px-6 py-4 font-mono text-[10px] text-zinc-500">
                                {order.id.slice(0, 18)}...
                              </td>
                              <td className="px-6 py-4 font-semibold text-white">{order.email}</td>
                              <td className="px-6 py-4 text-zinc-400">
                                {new Date(order.createdAt).toLocaleDateString()}
                              </td>
                              <td className="px-6 py-4 text-right text-zinc-400">
                                {order.items?.length || 0} items
                              </td>
                              <td className="px-6 py-4 text-right font-bold text-white tabular-nums">
                                {formatCents(order.amountCents)}
                              </td>
                              <td className="px-6 py-4 text-center">
                                {getStatusBadge(order.status)}
                              </td>
                            </tr>
                          ))
                      )}
                    </tbody>
                  </table>
                </div>
                {/* Pagination */}
                <div className={adminTableFooterClass}>
                  <AdminButton
                    disabled={ordersPage === 1}
                    onClick={() => setOrdersPage((prev) => Math.max(prev - 1, 1))}
                    className="h-8 px-3 text-xs"
                  >
                    Previous
                  </AdminButton>
                  <span className="text-xs text-zinc-500">
                    Page {ordersPage} of{' '}
                    {Math.max(1, Math.ceil(filteredOrders.length / ITEMS_PER_PAGE))}
                  </span>
                  <AdminButton
                    disabled={ordersPage >= Math.ceil(filteredOrders.length / ITEMS_PER_PAGE)}
                    onClick={() => setOrdersPage((prev) => prev + 1)}
                    className="h-8 px-3 text-xs"
                  >
                    Next
                  </AdminButton>
                </div>
              </AdminTableShell>
            )}

            {/* Tab 3: Donations Table */}
            {activeTab === 'donations' && (
              <AdminTableShell>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className={adminTableHeadClass}>
                        <th className="px-6 py-4">Contribution ID</th>
                        <th className="px-6 py-4">Fan Email</th>
                        <th className="px-6 py-4">Associated Event</th>
                        <th className="px-6 py-4">Auditing Comment</th>
                        <th className="px-6 py-4">Date</th>
                        <th className="px-6 py-4 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800 text-xs text-zinc-300">
                      {filteredDonations.length === 0 ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-6 py-12 text-center text-zinc-500 italic font-mono"
                          >
                            No matching contributions found.
                          </td>
                        </tr>
                      ) : (
                        filteredDonations
                          .slice(
                            (donationsPage - 1) * ITEMS_PER_PAGE,
                            donationsPage * ITEMS_PER_PAGE,
                          )
                          .map((donation) => (
                            <tr
                              key={donation.id}
                              onClick={() =>
                                setSelectedRecord({ type: 'donation', data: donation })
                              }
                              className={adminTableRowClass}
                            >
                              <td className="px-6 py-4 font-mono text-[10px] text-zinc-500">
                                {donation.id.slice(0, 18)}...
                              </td>
                              <td className="px-6 py-4 font-semibold text-white">
                                {donation.email}
                              </td>
                              <td className="px-6 py-4 text-zinc-400">{donation.eventTitle}</td>
                              <td className="px-6 py-4 text-zinc-400 max-w-[220px] truncate">
                                {donation.comment || '-'}
                              </td>
                              <td className="px-6 py-4 text-zinc-500">
                                {new Date(donation.createdAt).toLocaleDateString()}
                              </td>
                              <td className="px-6 py-4 text-right font-bold text-violet-400 tabular-nums">
                                {formatCents(donation.amountCents)}
                              </td>
                            </tr>
                          ))
                      )}
                    </tbody>
                  </table>
                </div>
                {/* Pagination */}
                <div className={adminTableFooterClass}>
                  <AdminButton
                    disabled={donationsPage === 1}
                    onClick={() => setDonationsPage((prev) => Math.max(prev - 1, 1))}
                    className="h-8 px-3 text-xs"
                  >
                    Previous
                  </AdminButton>
                  <span className="text-xs text-zinc-500">
                    Page {donationsPage} of{' '}
                    {Math.max(1, Math.ceil(filteredDonations.length / ITEMS_PER_PAGE))}
                  </span>
                  <AdminButton
                    disabled={donationsPage >= Math.ceil(filteredDonations.length / ITEMS_PER_PAGE)}
                    onClick={() => setDonationsPage((prev) => prev + 1)}
                    className="h-8 px-3 text-xs"
                  >
                    Next
                  </AdminButton>
                </div>
              </AdminTableShell>
            )}

            {/* Tab 4: Inventory Table */}
            {activeTab === 'inventory' && (
              <AdminTableShell>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className={adminTableHeadClass}>
                        <th className="px-6 py-4">SKU Code</th>
                        <th className="px-6 py-4">Title</th>
                        <th className="px-6 py-4">Type</th>
                        <th className="px-6 py-4 text-right">Price</th>
                        <th className="px-6 py-4 text-right">Stock Level</th>
                        <th className="px-6 py-4 text-center">Controls</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800 text-xs text-zinc-300">
                      {filteredInventory.length === 0 ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-6 py-12 text-center text-zinc-500 italic font-mono"
                          >
                            No products in inventory list.
                          </td>
                        </tr>
                      ) : (
                        filteredInventory.map((product) => {
                          const isLowStock = product.stockQuantity < 10;
                          return (
                            <tr key={product.id} className={adminTableRowClass}>
                              <td className="px-6 py-4 font-mono text-[10px] text-zinc-500">
                                {product.sku}
                              </td>
                              <td className="px-6 py-4 font-semibold text-white">
                                {product.title}
                              </td>
                              <td className="px-6 py-4 text-zinc-400">
                                {getProductTypeLabel(product.type)}
                              </td>
                              <td className="px-6 py-4 text-right font-bold text-white tabular-nums">
                                {formatCents(product.priceCents)}
                              </td>
                              <td className="px-6 py-4 text-right">
                                <span
                                  className={cn(
                                    'font-mono font-bold tabular-nums px-1.5 py-0.5 rounded text-[10px]',
                                    isLowStock
                                      ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                                      : 'text-zinc-400',
                                  )}
                                >
                                  {product.stockQuantity} units
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                <div className="flex items-center justify-center gap-2">
                                  <button
                                    onClick={() => handleOpenProductModal(product)}
                                    className="p-1 hover:bg-zinc-950 rounded text-zinc-400 hover:text-white transition cursor-pointer"
                                    title="Edit Product"
                                  >
                                    <Edit className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteProduct(product.id)}
                                    className="p-1 hover:bg-zinc-950 rounded text-zinc-400 hover:text-red-400 transition cursor-pointer"
                                    title="Delete Product"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </AdminTableShell>
            )}

            {/* Tab 5: Tickets Scanning Table */}
            {activeTab === 'tickets' && (
              <AdminTableShell>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className={adminTableHeadClass}>
                        <th className="px-6 py-4">Ticket ID</th>
                        <th className="px-6 py-4">Event Title</th>
                        <th className="px-6 py-4">Holder Email</th>
                        <th className="px-6 py-4">QR Hash</th>
                        <th className="px-6 py-4 text-center">Scan Status</th>
                        <th className="px-6 py-4 text-center">Gate Controls</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800 text-xs text-zinc-300">
                      {filteredTickets.length === 0 ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-6 py-12 text-center text-zinc-500 italic font-mono"
                          >
                            No tickets in database registry.
                          </td>
                        </tr>
                      ) : (
                        filteredTickets
                          .slice((ticketsPage - 1) * ITEMS_PER_PAGE, ticketsPage * ITEMS_PER_PAGE)
                          .map((ticket) => (
                            <tr key={ticket.id} className={adminTableRowClass}>
                              <td className="px-6 py-4 font-mono text-[10px] text-zinc-500">
                                {ticket.id.slice(0, 18)}...
                              </td>
                              <td className="px-6 py-4 font-semibold text-white">
                                {ticket.eventTitle}
                              </td>
                              <td className="px-6 py-4 text-zinc-400">{ticket.email}</td>
                              <td className="px-6 py-4 font-mono text-[10px] text-zinc-500 truncate max-w-[150px]">
                                {ticket.qrCodeHash}
                              </td>
                              <td className="px-6 py-4">
                                <div className="flex justify-center">
                                  {ticket.isScanned ? (
                                    <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-emerald-500/10 border border-emerald-500/20 text-emerald-450 uppercase font-mono tracking-wider">
                                      Validated
                                    </span>
                                  ) : (
                                    <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-amber-500/10 border border-amber-500/20 text-amber-500 uppercase font-mono tracking-wider">
                                      Unscanned
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <div className="flex justify-center">
                                  <button
                                    onClick={() =>
                                      handleToggleTicketScan(ticket.id, ticket.isScanned)
                                    }
                                    disabled={refreshing}
                                    className={cn(
                                      'px-3 py-1.5 rounded-md text-[10px] font-mono font-bold transition active:scale-95 disabled:opacity-40 select-none cursor-pointer',
                                      ticket.isScanned
                                        ? 'bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white'
                                        : 'bg-primary text-white hover:bg-primary/95',
                                    )}
                                  >
                                    {ticket.isScanned ? 'Reset Scan' : 'Force Check-In'}
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                      )}
                    </tbody>
                  </table>
                </div>
                {/* Pagination */}
                <div className={adminTableFooterClass}>
                  <AdminButton
                    disabled={ticketsPage === 1}
                    onClick={() => setTicketsPage((prev) => Math.max(prev - 1, 1))}
                    className="h-8 px-3 text-xs"
                  >
                    Previous
                  </AdminButton>
                  <span className="text-xs text-zinc-500">
                    Page {ticketsPage} of{' '}
                    {Math.max(1, Math.ceil(filteredTickets.length / ITEMS_PER_PAGE))}
                  </span>
                  <AdminButton
                    disabled={ticketsPage >= Math.ceil(filteredTickets.length / ITEMS_PER_PAGE)}
                    onClick={() => setTicketsPage((prev) => prev + 1)}
                    className="h-8 px-3 text-xs"
                  >
                    Next
                  </AdminButton>
                </div>
              </AdminTableShell>
            )}

            {/* Tab: Albums */}
            {activeTab === 'albums' && (
              <AdminTableShell>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className={adminTableHeadClass}>
                        <th className="px-6 py-4">Cover</th>
                        <th className="px-6 py-4">Title</th>
                        <th className="px-6 py-4">Release</th>
                        <th className="px-6 py-4 text-right">Price</th>
                        <th className="px-6 py-4 text-right">Tracks</th>
                        <th className="px-6 py-4 text-center">Controls</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800 text-xs text-zinc-300">
                      {filteredAlbums.length === 0 ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-6 py-12 text-center text-zinc-500 italic font-mono"
                          >
                            No albums found.
                          </td>
                        </tr>
                      ) : (
                        filteredAlbums.map((album) => (
                          <tr key={album.id} className={adminTableRowClass}>
                            <td className="px-6 py-4">
                              {album.coverImageUrl ? (
                                <Image
                                  width={640}
                                  height={640}
                                  unoptimized={!album.coverImageUrl.startsWith('/')}
                                  src={album.coverImageUrl}
                                  alt=""
                                  className="h-10 w-10 rounded object-cover border border-white/10"
                                />
                              ) : (
                                <div className="h-10 w-10 rounded bg-zinc-900 border border-white/10" />
                              )}
                            </td>
                            <td className="px-6 py-4">
                              <p className="font-semibold text-white">{album.title}</p>
                              <p className="text-[10px] text-zinc-500">{album.artistName}</p>
                            </td>
                            <td className="px-6 py-4 text-zinc-400 font-mono">
                              {new Date(album.releaseDate).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 text-right font-semibold text-white tabular-nums">
                              {formatCents(album.priceCents)}
                            </td>
                            <td className="px-6 py-4 text-right text-zinc-400">
                              {album.songCount}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => handleOpenSongModal(null, album.id)}
                                  className="p-1 hover:bg-zinc-950 rounded text-zinc-400 hover:text-primary transition cursor-pointer"
                                  title="Add song"
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  onClick={() => handleOpenAlbumModal(album)}
                                  className="p-1 hover:bg-zinc-950 rounded text-zinc-400 hover:text-white transition cursor-pointer"
                                >
                                  <Edit className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteAlbum(album.id)}
                                  className="p-1 hover:bg-zinc-950 rounded text-zinc-400 hover:text-red-400 transition cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </AdminTableShell>
            )}

            {/* Tab: Songs */}
            {activeTab === 'songs' && (
              <AdminTableShell>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className={adminTableHeadClass}>
                        <th className="px-6 py-4">#</th>
                        <th className="px-6 py-4">Title</th>
                        <th className="px-6 py-4">Album</th>
                        <th className="px-6 py-4">Audio Path</th>
                        <th className="px-6 py-4 text-right">Duration</th>
                        <th className="px-6 py-4 text-center">Controls</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800 text-xs text-zinc-300">
                      {filteredSongs.length === 0 ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-6 py-12 text-center text-zinc-500 italic font-mono"
                          >
                            {albums.length === 0
                              ? 'Create an album before adding songs.'
                              : 'No songs found.'}
                          </td>
                        </tr>
                      ) : (
                        filteredSongs.map((song) => (
                          <tr key={song.id} className={adminTableRowClass}>
                            <td className="px-6 py-4 font-mono text-zinc-500">
                              {song.trackNumber}
                            </td>
                            <td className="px-6 py-4 font-semibold text-white">{song.title}</td>
                            <td className="px-6 py-4 text-zinc-400">{song.albumTitle}</td>
                            <td className="px-6 py-4 font-mono text-[10px] text-zinc-500 max-w-[220px] truncate">
                              {song.audioUrl}
                            </td>
                            <td className="px-6 py-4 text-right tabular-nums text-zinc-400">
                              {formatDuration(song.durationSeconds)}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => handleOpenSongModal(song)}
                                  className="p-1 hover:bg-zinc-950 rounded text-zinc-400 hover:text-white transition cursor-pointer"
                                >
                                  <Edit className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteSong(song.id)}
                                  className="p-1 hover:bg-zinc-950 rounded text-zinc-400 hover:text-red-400 transition cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </AdminTableShell>
            )}

            {/* Tab 6: Tour Events Table */}
            {activeTab === 'events' && (
              <AdminTableShell>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className={adminTableHeadClass}>
                        <th className="px-6 py-4">Date</th>
                        <th className="px-6 py-4">Event Title</th>
                        <th className="px-6 py-4">Venue</th>
                        <th className="px-6 py-4">Location</th>
                        <th className="px-6 py-4 text-center">Controls</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800 text-xs text-zinc-300">
                      {filteredEvents.length === 0 ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="px-6 py-12 text-center text-zinc-500 italic font-mono"
                          >
                            No tour events scheduled.
                          </td>
                        </tr>
                      ) : (
                        filteredEvents.map((event) => (
                          <tr key={event.id} className={adminTableRowClass}>
                            <td className="px-6 py-4 text-zinc-400 font-mono">
                              {new Date(event.eventDate).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 font-semibold text-white">{event.title}</td>
                            <td className="px-6 py-4 text-zinc-400">{event.venueName}</td>
                            <td className="px-6 py-4 text-zinc-500">{event.venueAddress}</td>
                            <td className="px-6 py-4">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => handleOpenEventModal(event)}
                                  className="p-1 hover:bg-zinc-950 rounded text-zinc-400 hover:text-white transition cursor-pointer"
                                >
                                  <Edit className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteEvent(event.id)}
                                  className="p-1 hover:bg-zinc-950 rounded text-zinc-400 hover:text-red-400 transition cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </AdminTableShell>
            )}

            {/* Tab 7: News and logs Table */}
            {activeTab === 'news' && (
              <AdminTableShell>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className={adminTableHeadClass}>
                        <th className="px-6 py-4">Publish Date</th>
                        <th className="px-6 py-4">Title</th>
                        <th className="px-6 py-4">Slug Identifier</th>
                        <th className="px-6 py-4 text-center">Type</th>
                        <th className="px-6 py-4 text-center">Controls</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800 text-xs text-zinc-300">
                      {filteredNews.length === 0 ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="px-6 py-12 text-center text-zinc-500 italic font-mono"
                          >
                            No news articles found.
                          </td>
                        </tr>
                      ) : (
                        filteredNews.map((post) => (
                          <tr key={post.id} className={adminTableRowClass}>
                            <td className="px-6 py-4 text-zinc-400 font-mono">
                              {new Date(post.publishedAt).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 font-semibold text-white">{post.title}</td>
                            <td className="px-6 py-4 text-zinc-500 font-mono text-[11px]">
                              {post.slug}
                            </td>
                            <td className="px-6 py-4 text-center">
                              <span className="px-1.5 py-0.5 rounded bg-zinc-950 text-[10px] font-mono border border-zinc-800 text-zinc-400">
                                {post.type}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => handleOpenNewsModal(post)}
                                  className="p-1 hover:bg-zinc-950 rounded text-zinc-400 hover:text-white transition cursor-pointer"
                                >
                                  <Edit className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteNews(post.id)}
                                  className="p-1 hover:bg-zinc-950 rounded text-zinc-400 hover:text-red-400 transition cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </AdminTableShell>
            )}
          </div>
        </main>
      </div>

      {/* Record details slide drawer */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
          <div className="flex h-full w-full max-w-lg flex-col border-l border-white/[0.08] bg-[#141210] shadow-2xl animate-in slide-in-from-right duration-300">
            <div className="flex items-start justify-between border-b border-white/[0.06] px-6 py-5">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide text-primary">
                  {selectedRecord.type} details
                </p>
                <h2 className="mt-1 font-mono text-sm text-white select-all">
                  {selectedRecord.data.id}
                </h2>
              </div>
              <button
                onClick={() => {
                  setSelectedRecord(null);
                  setShowRawJson(false);
                }}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white/[0.04] hover:text-white"
                aria-label="Close details"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-1 flex-col justify-between overflow-hidden">
              <div className="space-y-6 overflow-y-auto px-6 py-5">
                {selectedRecord.type === 'order' && (
                  <div className="space-y-5">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <span className="text-[9px] font-bold text-zinc-550 uppercase tracking-wider block font-mono">
                          Order Number
                        </span>
                        <p className="text-xs text-white font-mono select-all">
                          {selectedRecord.data.orderNumber || 'N/A'}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[9px] font-bold text-zinc-550 uppercase tracking-wider block font-mono">
                          Account Holder
                        </span>
                        <p className="text-xs text-white font-semibold">
                          {selectedRecord.data.email}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[9px] font-bold text-zinc-550 uppercase tracking-wider block font-mono">
                          Status
                        </span>
                        <div>{getStatusBadge(selectedRecord.data.status)}</div>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[9px] font-bold text-zinc-550 uppercase tracking-wider block font-mono">
                          Fulfillment Status
                        </span>
                        <p className="text-xs text-zinc-300 font-semibold">
                          {selectedRecord.data.fulfillmentStatus || 'PENDING'}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[9px] font-bold text-zinc-550 uppercase tracking-wider block font-mono">
                          Refund Status
                        </span>
                        <p className="text-xs text-zinc-300 font-semibold">
                          {selectedRecord.data.refundStatus || 'NONE'}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[9px] font-bold text-zinc-550 uppercase tracking-wider block font-mono">
                          Paid Value
                        </span>
                        <p className="text-xs text-white font-bold">
                          {formatCents(selectedRecord.data.amountCents)}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[9px] font-bold text-zinc-550 uppercase tracking-wider block font-mono">
                          Estimated Tax
                        </span>
                        <p className="text-xs text-zinc-300 font-mono">
                          {formatCents(selectedRecord.data.taxCents || 0)}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[9px] font-bold text-zinc-550 uppercase tracking-wider block font-mono">
                          Shipping & Handling
                        </span>
                        <p className="text-xs text-zinc-300 font-mono">
                          {formatCents(selectedRecord.data.shippingCents || 0)}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[9px] font-bold text-zinc-550 uppercase tracking-wider block font-mono">
                          Discounts applied
                        </span>
                        <p className="text-xs text-zinc-300 font-mono">
                          {formatCents(selectedRecord.data.discountCents || 0)}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[9px] font-bold text-zinc-550 uppercase tracking-wider block font-mono">
                          Timestamp
                        </span>
                        <p className="text-xs text-zinc-300 font-mono">
                          {new Date(selectedRecord.data.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <div className="space-y-1 col-span-2">
                        <span className="text-[9px] font-bold text-zinc-550 uppercase tracking-wider block font-mono">
                          Stripe Session ID
                        </span>
                        <p className="text-[10px] text-zinc-400 font-mono select-all truncate">
                          {selectedRecord.data.stripeSessionId || 'N/A'}
                        </p>
                      </div>
                      <div className="space-y-1 col-span-2">
                        <span className="text-[9px] font-bold text-zinc-550 uppercase tracking-wider block font-mono">
                          Stripe Payment Intent ID
                        </span>
                        <p className="text-[10px] text-zinc-400 font-mono select-all truncate">
                          {selectedRecord.data.stripePaymentIntentId || 'N/A'}
                        </p>
                      </div>
                      {selectedRecord.data.receiptUrl && (
                        <div className="space-y-1 col-span-2">
                          <span className="text-[9px] font-bold text-zinc-550 uppercase tracking-wider block font-mono">
                            Official Invoice Receipt
                          </span>
                          <a
                            href={selectedRecord.data.receiptUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-primary font-semibold hover:underline block truncate"
                          >
                            {selectedRecord.data.receiptUrl}
                          </a>
                        </div>
                      )}
                    </div>

                    <div className="space-y-2 border border-zinc-900 bg-zinc-900/10 p-4 rounded-md">
                      <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider font-mono">
                        Basket Items
                      </h4>
                      <div className="border border-zinc-900 rounded-md bg-zinc-950 divide-y divide-zinc-900">
                        {selectedRecord.data.items?.map((item: any, idx: number) => (
                          <div key={idx} className="p-3 flex justify-between items-center text-xs">
                            <div>
                              <p className="font-semibold text-white">{item.productTitle}</p>
                              <p className="text-[9px] text-zinc-500 font-mono mt-0.5">
                                SKU: {item.sku}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-zinc-350">{item.quantity}x</p>
                              <p className="text-[9px] text-zinc-500 font-mono mt-0.5">
                                {formatCents(item.priceCents)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {selectedRecord.type === 'donation' && (
                  <div className="space-y-5">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <span className="text-[9px] font-bold text-zinc-555 uppercase tracking-wider block font-mono">
                          Fan Email
                        </span>
                        <p className="text-xs text-white font-semibold">
                          {selectedRecord.data.email}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[9px] font-bold text-zinc-555 uppercase tracking-wider block font-mono">
                          Value
                        </span>
                        <p className="text-xs text-violet-400 font-bold">
                          {formatCents(selectedRecord.data.amountCents)}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[9px] font-bold text-zinc-555 uppercase tracking-wider block font-mono">
                          Concert Show
                        </span>
                        <p className="text-xs text-zinc-300 font-semibold">
                          {selectedRecord.data.eventTitle}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[9px] font-bold text-zinc-555 uppercase tracking-wider block font-mono">
                          Timestamp
                        </span>
                        <p className="text-xs text-zinc-400 font-mono">
                          {new Date(selectedRecord.data.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <div className="border border-zinc-900 rounded-md bg-zinc-950 p-4 space-y-2 text-xs">
                      <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider font-mono">
                        Fan Message
                      </h4>
                      <p className="text-zinc-300 font-light italic leading-relaxed">
                        &ldquo;{selectedRecord.data.comment || 'No comment provided by donor.'}
                        &rdquo;
                      </p>
                    </div>
                  </div>
                )}

                {/* Raw JSON viewer */}
                {showRawJson && (
                  <div className="space-y-2 animate-in fade-in duration-200">
                    <span className="text-[9px] font-bold text-zinc-555 uppercase tracking-wider block font-mono">
                      Raw data payload
                    </span>
                    <pre className="p-4 rounded-md border border-zinc-900 bg-zinc-950 font-mono text-[9px] text-zinc-450 overflow-x-auto max-h-60 leading-relaxed shadow-inner">
                      {JSON.stringify(selectedRecord.data, null, 2)}
                    </pre>
                  </div>
                )}
              </div>

              {/* Drawer footer buttons */}
              <div className="space-y-2 border-t border-white/[0.06] px-6 py-4">
                {selectedRecord.type === 'order' && (
                  <div className="flex gap-2">
                    {selectedRecord.data.status === 'PAID' && (
                      <button
                        onClick={() => handleMarkShipped(selectedRecord.data.id)}
                        className="h-10 rounded-md bg-blue-600 hover:bg-blue-750 text-xs font-semibold text-white transition flex items-center justify-center gap-1.5 select-none active:scale-95 cursor-pointer flex-1"
                      >
                        Dispatch Shipment
                      </button>
                    )}
                    {(selectedRecord.data.status === 'PAID' ||
                      selectedRecord.data.status === 'SHIPPED') && (
                      <button
                        onClick={() => handleRefundOrder(selectedRecord.data.id)}
                        className="h-10 rounded-md bg-red-600 hover:bg-red-750 text-xs font-semibold text-white transition flex items-center justify-center gap-1.5 select-none active:scale-95 cursor-pointer flex-1"
                      >
                        Refund Order
                      </button>
                    )}
                  </div>
                )}
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowRawJson(!showRawJson)}
                    className="h-10 rounded-md bg-zinc-900 hover:bg-zinc-855 text-xs font-semibold text-zinc-400 hover:text-white border border-zinc-800 transition flex items-center justify-center gap-1.5 select-none active:scale-95 cursor-pointer flex-1"
                  >
                    <span>{showRawJson ? 'Hide Payload' : 'Show Payload'}</span>
                  </button>
                  <button
                    onClick={() => {
                      setSelectedRecord(null);
                      setShowRawJson(false);
                    }}
                    className="h-10 rounded-md text-xs font-semibold border transition flex items-center justify-center gap-1.5 select-none active:scale-95 cursor-pointer flex-1 bg-zinc-900 border-zinc-800 text-zinc-455 hover:bg-zinc-855 hover:text-white"
                  >
                    Close View
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Product Submission Form Modal */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-label="Product editor"
            tabIndex={-1}
            className="admin-editor bg-zinc-950 border border-zinc-900 rounded-lg max-w-md w-full p-6 space-y-4 animate-in zoom-in-95 duration-200 text-left"
          >
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                {editingProduct ? 'Edit Product Item' : 'Create Product Item'}
              </h3>
              <button
                onClick={() => setShowProductModal(false)}
                aria-label="Close product editor"
                className="p-1 hover:bg-zinc-900 border border-transparent hover:border-zinc-800 rounded-md text-zinc-400 hover:text-white transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleProductSubmit} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-[10px] text-zinc-555 uppercase tracking-wider block font-mono font-bold">
                  Product Title
                </label>
                <input
                  type="text"
                  required
                  value={productForm.title}
                  onChange={(e) => setProductForm((prev) => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g. Nile Waves Vinyl Gatefold"
                  className="w-full h-10 px-4 rounded-md bg-zinc-900 border border-zinc-800 focus:border-zinc-700 text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-zinc-555 uppercase tracking-wider block font-mono font-bold">
                    SKU Code
                  </label>
                  <input
                    type="text"
                    required
                    disabled={!!editingProduct}
                    value={productForm.sku}
                    onChange={(e) => setProductForm((prev) => ({ ...prev, sku: e.target.value }))}
                    className="w-full h-10 px-4 rounded-md bg-zinc-900 border border-zinc-800 focus:border-zinc-700 text-white focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] text-zinc-555 uppercase tracking-wider block font-mono font-bold">
                    Price (Cents)
                  </label>
                  <input
                    type="number"
                    required
                    value={productForm.priceCents}
                    onChange={(e) =>
                      setProductForm((prev) => ({
                        ...prev,
                        priceCents: parseInt(e.target.value) || 0,
                      }))
                    }
                    className="w-full h-10 px-3 rounded-md bg-zinc-900 border border-zinc-800 focus:border-zinc-700 text-white focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-zinc-555 uppercase tracking-wider block font-mono font-bold">
                    Stock Quantity
                  </label>
                  <input
                    type="number"
                    required
                    value={productForm.stockQuantity}
                    onChange={(e) =>
                      setProductForm((prev) => ({
                        ...prev,
                        stockQuantity: parseInt(e.target.value) || 0,
                      }))
                    }
                    className="w-full h-10 px-4 rounded-md bg-zinc-900 border border-zinc-800 focus:border-zinc-700 text-white focus:outline-none font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] text-zinc-555 uppercase tracking-wider block font-mono font-bold">
                    Catalog Type
                  </label>
                  <select
                    value={productForm.type}
                    onChange={(e) =>
                      setProductForm((prev) => ({ ...prev, type: e.target.value as any }))
                    }
                    className="w-full h-10 px-4 rounded-md bg-zinc-900 border border-zinc-800 focus:border-zinc-700 text-white focus:outline-none cursor-pointer"
                  >
                    <option value="MERCHANDISE">MERCHANDISE</option>
                    <option value="TICKET_DIGITAL">TICKET_DIGITAL</option>
                    <option value="VIP_EXPERIENCE">VIP_EXPERIENCE</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] text-zinc-555 uppercase tracking-wider block font-mono font-bold">
                  Product Image Link
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={productForm.imageUrl}
                    onChange={(e) =>
                      setProductForm((prev) => ({ ...prev, imageUrl: e.target.value }))
                    }
                    placeholder="https://..."
                    className="flex-1 h-10 px-4 rounded-md bg-zinc-900 border border-zinc-800 focus:border-zinc-700 text-white focus:outline-none"
                  />
                  <label className="h-10 px-4 inline-flex items-center rounded-md bg-zinc-900 border border-zinc-800 text-[10px] font-bold uppercase tracking-wider text-zinc-300 hover:text-white hover:border-zinc-700 transition cursor-pointer select-none">
                    {uploadingImage ? 'Uploading...' : 'Browse'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProductImageUpload}
                      disabled={uploadingImage}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="pt-3">
                <button
                  type="submit"
                  className="w-full h-11 bg-primary hover:bg-primary/95 text-white rounded-md font-bold text-xs transition active:scale-95 cursor-pointer"
                >
                  {editingProduct ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tour Event Form Modal */}
      {showEventModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-label="Event editor"
            tabIndex={-1}
            className="admin-editor bg-zinc-950 border border-zinc-900 rounded-lg max-w-md w-full p-6 space-y-4 animate-in zoom-in-95 duration-200 text-left"
          >
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                {editingEvent ? 'Edit Tour Event' : 'Add Tour Event'}
              </h3>
              <button
                onClick={() => setShowEventModal(false)}
                aria-label="Close event editor"
                className="p-1 hover:bg-zinc-900 border border-transparent hover:border-zinc-800 rounded-md text-zinc-400 hover:text-white transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleEventSubmit} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-[10px] text-zinc-555 uppercase tracking-wider block font-mono font-bold">
                  Event Title
                </label>
                <input
                  type="text"
                  required
                  value={eventForm.title}
                  onChange={(e) => setEventForm((prev) => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g. Nile Waves LIVE"
                  className="w-full h-10 px-4 rounded-md bg-zinc-900 border border-zinc-800 focus:border-zinc-700 text-white focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] text-zinc-555 uppercase tracking-wider block font-mono font-bold">
                  Date & Time
                </label>
                <input
                  type="datetime-local"
                  required
                  value={eventForm.eventDate}
                  onChange={(e) => setEventForm((prev) => ({ ...prev, eventDate: e.target.value }))}
                  className="w-full h-10 px-4 rounded-md bg-zinc-900 border border-zinc-800 focus:border-zinc-700 text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-zinc-555 uppercase tracking-wider block font-mono font-bold">
                    Venue Name
                  </label>
                  <input
                    type="text"
                    required
                    value={eventForm.venueName}
                    onChange={(e) =>
                      setEventForm((prev) => ({ ...prev, venueName: e.target.value }))
                    }
                    placeholder="e.g. The Dome"
                    className="w-full h-10 px-4 rounded-md bg-zinc-900 border border-zinc-800 focus:border-zinc-700 text-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] text-zinc-555 uppercase tracking-wider block font-mono font-bold">
                    Address / City
                  </label>
                  <input
                    type="text"
                    required
                    value={eventForm.venueAddress}
                    onChange={(e) =>
                      setEventForm((prev) => ({ ...prev, venueAddress: e.target.value }))
                    }
                    placeholder="e.g. Nairobi, Kenya"
                    className="w-full h-10 px-4 rounded-md bg-zinc-900 border border-zinc-800 focus:border-zinc-700 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-3">
                <button
                  type="submit"
                  className="w-full h-11 bg-primary hover:bg-primary/95 text-white rounded-md font-bold text-xs transition active:scale-95 cursor-pointer"
                >
                  {editingEvent ? 'Update Concert Event' : 'Create Concert Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* News Article Form Modal */}
      {showNewsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-label="News editor"
            tabIndex={-1}
            className="admin-editor bg-zinc-950 border border-zinc-900 rounded-lg max-w-lg w-full p-6 space-y-4 animate-in zoom-in-95 duration-200 text-left"
          >
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                {editingNews ? 'Edit News Post' : 'Add News Post'}
              </h3>
              <button
                onClick={() => setShowNewsModal(false)}
                aria-label="Close news editor"
                className="p-1 hover:bg-zinc-900 border border-transparent hover:border-zinc-800 rounded-md text-zinc-400 hover:text-white transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleNewsSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-zinc-555 uppercase tracking-wider block font-mono font-bold">
                    Article Title
                  </label>
                  <input
                    type="text"
                    required
                    value={newsForm.title}
                    onChange={(e) => {
                      setNewsForm((prev) => ({
                        ...prev,
                        title: e.target.value,
                        slug: editingNews
                          ? prev.slug
                          : e.target.value
                              .toLowerCase()
                              .replace(/[^a-z0-9]+/g, '-')
                              .replace(/(^-|-$)/g, ''),
                      }));
                    }}
                    placeholder="e.g. Nile Waves Tour Announced"
                    className="w-full h-10 px-4 rounded-md bg-zinc-900 border border-zinc-800 focus:border-zinc-700 text-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] text-zinc-555 uppercase tracking-wider block font-mono font-bold">
                    Slug Identifier
                  </label>
                  <input
                    type="text"
                    required
                    value={newsForm.slug}
                    onChange={(e) =>
                      setNewsForm((prev) => ({
                        ...prev,
                        slug: e.target.value.toLowerCase().replace(/\s+/g, '-'),
                      }))
                    }
                    placeholder="e.g. tour-announced"
                    className="w-full h-10 px-4 rounded-md bg-zinc-900 border border-zinc-800 focus:border-zinc-700 text-white focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-zinc-555 uppercase tracking-wider block font-mono font-bold">
                    Post Type
                  </label>
                  <select
                    value={newsForm.type}
                    onChange={(e) => setNewsForm((prev) => ({ ...prev, type: e.target.value }))}
                    className="w-full h-10 px-3 rounded-md bg-zinc-900 border border-zinc-800 focus:border-zinc-700 text-white focus:outline-none cursor-pointer"
                  >
                    <option value="NEWS">NEWS</option>
                    <option value="DEVLOG">DEVLOG</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] text-zinc-555 uppercase tracking-wider block font-mono font-bold">
                    Publish Timestamp
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={newsForm.publishedAt}
                    onChange={(e) =>
                      setNewsForm((prev) => ({ ...prev, publishedAt: e.target.value }))
                    }
                    className="w-full h-10 px-4 rounded-md bg-zinc-900 border border-zinc-800 focus:border-zinc-700 text-white focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] text-zinc-555 uppercase tracking-wider block font-mono font-bold">
                  HTML Body Content
                </label>
                <textarea
                  value={newsForm.bodyHtml}
                  onChange={(e) => setNewsForm((prev) => ({ ...prev, bodyHtml: e.target.value }))}
                  placeholder="<p>Write news body here...</p>"
                  className="w-full p-4 rounded-md bg-zinc-900 border border-zinc-800 focus:border-zinc-700 text-white focus:outline-none resize-none h-32 font-mono text-[11px]"
                />
              </div>

              <div className="pt-3">
                <button
                  type="submit"
                  className="w-full h-11 bg-primary hover:bg-primary/95 text-white rounded-md font-bold text-xs transition active:scale-95 cursor-pointer"
                >
                  {editingNews ? 'Update News Post' : 'Create News Post'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAlbumModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-label="Album editor"
            tabIndex={-1}
            className="admin-editor w-full max-w-md space-y-4 rounded-xl border border-white/[0.08] bg-[#141210] p-6 shadow-2xl animate-in zoom-in-95 duration-200"
          >
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
              <h3 className="text-sm font-semibold text-white">
                {editingAlbum ? 'Edit album' : 'New album'}
              </h3>
              <button
                onClick={() => setShowAlbumModal(false)}
                aria-label="Close album editor"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white/[0.04] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAlbumSubmit} className="space-y-4 text-sm">
              <div className="space-y-1.5">
                <label className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={albumForm.title}
                  onChange={(e) => setAlbumForm((prev) => ({ ...prev, title: e.target.value }))}
                  className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#0c0a09] px-3 text-white focus:border-primary/40 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
                    Price (cents)
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={albumForm.priceCents}
                    onChange={(e) =>
                      setAlbumForm((prev) => ({
                        ...prev,
                        priceCents: parseInt(e.target.value) || 0,
                      }))
                    }
                    className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#0c0a09] px-3 text-white focus:border-primary/40 focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
                    Release date
                  </label>
                  <input
                    type="date"
                    required
                    value={albumForm.releaseDate}
                    onChange={(e) =>
                      setAlbumForm((prev) => ({ ...prev, releaseDate: e.target.value }))
                    }
                    className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#0c0a09] px-3 text-white focus:border-primary/40 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
                  Cover image
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={albumForm.coverImageUrl}
                    onChange={(e) =>
                      setAlbumForm((prev) => ({ ...prev, coverImageUrl: e.target.value }))
                    }
                    placeholder="/nile_waves_album_art.jpg or https://..."
                    className="h-10 flex-1 rounded-lg border border-white/[0.08] bg-[#0c0a09] px-3 text-white focus:border-primary/40 focus:outline-none"
                  />
                  <label className="inline-flex h-10 cursor-pointer items-center rounded-lg border border-white/[0.08] bg-[#0c0a09] px-3 text-xs font-medium text-zinc-300 transition hover:text-white">
                    {uploadingImage ? '...' : 'Upload'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAlbumCoverUpload}
                      disabled={uploadingImage}
                      className="hidden"
                    />
                  </label>
                </div>
                <p className="text-[11px] text-zinc-500">
                  Prefer a short path or URL. Large pasted images will be rejected (413).
                </p>
              </div>

              <button
                type="submit"
                className="h-11 w-full rounded-lg bg-primary text-sm font-semibold text-white transition hover:bg-primary/90"
              >
                {editingAlbum ? 'Update album' : 'Create album'}
              </button>
            </form>
          </div>
        </div>
      )}

      {showSongModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-label="Song editor"
            tabIndex={-1}
            className="admin-editor w-full max-w-md space-y-4 rounded-xl border border-white/[0.08] bg-[#141210] p-6 shadow-2xl animate-in zoom-in-95 duration-200"
          >
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
              <h3 className="text-sm font-semibold text-white">
                {editingSong ? 'Edit song' : 'New song'}
              </h3>
              <button
                onClick={() => setShowSongModal(false)}
                aria-label="Close song editor"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white/[0.04] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSongSubmit} className="space-y-4 text-sm">
              <div className="space-y-1.5">
                <label className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
                  Album
                </label>
                <select
                  required
                  value={songForm.albumId}
                  onChange={(e) => setSongForm((prev) => ({ ...prev, albumId: e.target.value }))}
                  className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#0c0a09] px-3 text-white focus:border-primary/40 focus:outline-none"
                >
                  <option value="" disabled>
                    Select album
                  </option>
                  {albums.map((album) => (
                    <option key={album.id} value={album.id}>
                      {album.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={songForm.title}
                  onChange={(e) => setSongForm((prev) => ({ ...prev, title: e.target.value }))}
                  className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#0c0a09] px-3 text-white focus:border-primary/40 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
                    Track #
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={songForm.trackNumber}
                    onChange={(e) =>
                      setSongForm((prev) => ({
                        ...prev,
                        trackNumber: parseInt(e.target.value) || 1,
                      }))
                    }
                    className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#0c0a09] px-3 text-white focus:border-primary/40 focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
                    Duration (sec)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={songForm.durationSeconds}
                    onChange={(e) =>
                      setSongForm((prev) => ({
                        ...prev,
                        durationSeconds: parseInt(e.target.value) || 1,
                      }))
                    }
                    className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#0c0a09] px-3 text-white focus:border-primary/40 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
                  Audio file
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={songForm.audioUrl}
                    onChange={(e) => setSongForm((prev) => ({ ...prev, audioUrl: e.target.value }))}
                    placeholder="/audio/track.mp3"
                    className="h-10 flex-1 rounded-lg border border-white/[0.08] bg-[#0c0a09] px-3 font-mono text-xs text-white focus:border-primary/40 focus:outline-none"
                  />
                  <label className="inline-flex h-10 cursor-pointer items-center rounded-lg border border-white/[0.08] bg-[#0c0a09] px-3 text-xs font-medium text-zinc-300 transition hover:text-white">
                    {uploadingAudio ? '...' : 'Upload'}
                    <input
                      type="file"
                      accept="audio/mpeg,audio/mp3,audio/wav,audio/mp4,audio/m4a,.mp3,.wav,.m4a"
                      onChange={handleSongAudioUpload}
                      disabled={uploadingAudio}
                      className="hidden"
                    />
                  </label>
                </div>
                <p className="text-[11px] text-zinc-500">
                  Must be under /audio/ for streaming to work.
                </p>
              </div>

              <button
                type="submit"
                className="h-11 w-full rounded-lg bg-primary text-sm font-semibold text-white transition hover:bg-primary/90"
              >
                {editingSong ? 'Update song' : 'Create song'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
