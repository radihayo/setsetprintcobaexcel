import React, { useState, useEffect } from 'react';
import { ActiveTab, Order, UserRole } from './types';
import { RoleSelectScreen } from './components/RoleSelectScreen';
import { MobileCustomerView } from './components/MobileCustomerView';
import { PetugasDashboard } from './components/PetugasDashboard';
import { getOrders, subscribeToOrders, getPendingOrdersCount } from './services/orderService';

export default function App() {
  const [userRole, setUserRole] = useState<UserRole>('CUSTOMER');
  const [activeTab, setActiveTab] = useState<ActiveTab>('BERANDA');
  const [pendingCount, setPendingCount] = useState<number>(0);
  const [newlyCreatedOrder, setNewlyCreatedOrder] = useState<Order | null>(null);
  const [trackingQueueNumber, setTrackingQueueNumber] = useState<string>('');

  // Sync pending count
  useEffect(() => {
    const updateCount = () => {
      setPendingCount(getPendingOrdersCount());
    };
    updateCount();
    const unsubscribe = subscribeToOrders(() => {
      updateCount();
    });
    return () => unsubscribe();
  }, []);

  // Handle successful order creation
  const handleOrderSuccess = (order: Order) => {
    setNewlyCreatedOrder(order);
  };

  const handleTrackFromTicket = (queueNumber: string) => {
    setNewlyCreatedOrder(null);
    setTrackingQueueNumber(queueNumber);
    setActiveTab('CEK_PESANAN');
  };

  const handleGoHomeFromTicket = () => {
    setNewlyCreatedOrder(null);
    setActiveTab('BERANDA');
  };

  const handleTrackFromPetugas = (queueNumber: string) => {
    setTrackingQueueNumber(queueNumber);
    setUserRole('CUSTOMER');
    setActiveTab('CEK_PESANAN');
  };

  // 1. Initial State: Role Selection Screen (Konsumen vs Petugas)
  if (userRole === 'NONE') {
    return (
      <RoleSelectScreen
        onSelectRole={(role) => {
          setUserRole(role);
          setActiveTab(role === 'PETUGAS' ? 'DASHBOARD_PETUGAS' : 'BERANDA');
        }}
        pendingCount={pendingCount}
      />
    );
  }

  // 2. Customer State: Dedicated Mobile Portrait Mode
  if (userRole === 'CUSTOMER') {
    return (
      <MobileCustomerView
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setNewlyCreatedOrder(null);
          setActiveTab(tab);
        }}
        pendingCount={pendingCount}
        newlyCreatedOrder={newlyCreatedOrder}
        trackingQueueNumber={trackingQueueNumber}
        onOrderSuccess={handleOrderSuccess}
        onTrackOrderFromTicket={handleTrackFromTicket}
        onGoHomeFromTicket={handleGoHomeFromTicket}
        onSwitchRole={() => setUserRole('NONE')}
      />
    );
  }

  // 3. Petugas State: Full-Width Management Dashboard
  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans selection:bg-blue-600 selection:text-white">
      <PetugasDashboard
        onTrackOrderInCustomerView={handleTrackFromPetugas}
        onSwitchRole={() => setUserRole('NONE')}
      />
    </div>
  );
}
