import { useNavigate } from 'react-router-dom';
import { Clock, RotateCcw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { useOrders } from '@/hooks/useOrders';
import { useAuth } from '@/hooks/useAuth';
import type { Order, OrderStatus } from '@/types';

const statusColors: Record<OrderStatus, string> = {
  pending: 'bg-yellow-500/20 text-yellow-400',
  confirmed: 'bg-blue-500/20 text-blue-400',
  preparing: 'bg-orange-500/20 text-orange-400',
  ready: 'bg-purple-500/20 text-purple-400',
  picked_up: 'bg-cyan-500/20 text-cyan-400',
  on_the_way: 'bg-[#2EC4B6]/20 text-[#2EC4B6]',
  nearby: 'bg-green-500/20 text-green-400',
  delivered: 'bg-green-500/20 text-green-400',
  cancelled: 'bg-red-500/20 text-red-400',
};

const statusLabels: Record<OrderStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  preparing: 'Preparing',
  ready: 'Ready',
  picked_up: 'Picked Up',
  on_the_way: 'On the Way',
  nearby: 'Nearby',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export default function OrdersScreen() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { orders, activeOrders, loading, reorder } = useOrders(user?.uid);

  const handleReorder = async (orderId: string) => {
    try {
      await reorder(orderId);
      toast.success('Items added to cart');
      navigate('/cart');
    } catch (error) {
      toast.error('Failed to reorder');
    }
  };

  const OrderCard = ({ order, showReorder = false }: { order: Order; showReorder?: boolean }) => (
    <div 
      onClick={() => navigate(`/order/${order.id}`)}
      className="glass-card p-4 cursor-pointer hover:ring-2 hover:ring-[#FF6B35] transition-all"
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <p className="font-semibold">#{order.orderNumber}</p>
            <Badge className={statusColors[order.status]}>
              {statusLabels[order.status]}
            </Badge>
          </div>
          <p className="text-sm text-gray-400 mt-1">{order.restaurantName}</p>
          <p className="text-sm text-gray-500">
            {new Date(order.createdAt).toLocaleDateString()}
          </p>
        </div>
        <div className="text-right">
          <p className="font-semibold text-[#FF6B35]">PKR {order.total}</p>
          <p className="text-sm text-gray-400">{order.items.length} items</p>
        </div>
      </div>
      
      <div className="flex items-center gap-2 mt-3">
        {order.items.slice(0, 3).map((item, i) => (
          <div key={i} className="flex items-center gap-1 text-sm text-gray-400">
            <span>{item.quantity}x</span>
            <span className="truncate max-w-[100px]">{item.name}</span>
            {i < Math.min(order.items.length, 3) - 1 && <span>,</span>}
          </div>
        ))}
        {order.items.length > 3 && (
          <span className="text-sm text-gray-400">+{order.items.length - 3} more</span>
        )}
      </div>

      {showReorder && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleReorder(order.id);
          }}
          className="mt-3 flex items-center gap-2 text-sm text-[#FF6B35] hover:underline"
        >
          <RotateCcw className="w-4 h-4" />
          Reorder
        </button>
      )}
    </div>
  );

  if (loading === 'loading') {
    return (
      <div className="min-h-screen pb-20">
        <header className="px-4 py-6">
          <h1 className="text-2xl font-bold">My Orders</h1>
        </header>
        <div className="px-4 space-y-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="px-4 py-6">
        <h1 className="text-2xl font-bold">My Orders</h1>
      </header>

      <main className="px-4">
        <Tabs defaultValue="active" className="w-full">
          <TabsList className="w-full grid grid-cols-2 bg-white/5">
            <TabsTrigger value="active">Active ({activeOrders.length})</TabsTrigger>
            <TabsTrigger value="history">History ({orders.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="mt-4 space-y-4">
            {activeOrders.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-white/5 flex items-center justify-center">
                  <Clock className="w-10 h-10 text-gray-400" />
                </div>
                <p className="text-gray-400">No active orders</p>
                <button
                  onClick={() => navigate('/')}
                  className="mt-4 text-[#FF6B35] hover:underline"
                >
                  Order Now
                </button>
              </div>
            ) : (
              activeOrders.map((order) => (
                <OrderCard key={order.id} order={order} />
              ))
            )}
          </TabsContent>

          <TabsContent value="history" className="mt-4 space-y-4">
            {orders.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-400">No order history</p>
              </div>
            ) : (
              orders.map((order) => (
                <OrderCard key={order.id} order={order} showReorder />
              ))
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
