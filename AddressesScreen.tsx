import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Plus, Home, Briefcase, MapPinned, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import type { Address } from '@/types';

const addressLabels = [
  { value: 'Home', icon: Home },
  { value: 'Work', icon: Briefcase },
  { value: 'Other', icon: MapPinned },
];

export default function AddressesScreen() {
  const navigate = useNavigate();
  const { user, addUserAddress, removeUserAddress } = useAuth();
  
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newAddress, setNewAddress] = useState<Partial<Address>>({
    label: 'Home',
    isDefault: false,
  });

  const handleAddAddress = async () => {
    if (!newAddress.address || !newAddress.city || !newAddress.area) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      await addUserAddress(newAddress as Omit<Address, 'id'>);
      toast.success('Address added successfully');
      setShowAddDialog(false);
      setNewAddress({ label: 'Home', isDefault: false });
    } catch (error) {
      toast.error('Failed to add address');
    }
  };

  const handleDeleteAddress = async (addressId: string) => {
    try {
      await removeUserAddress(addressId);
      toast.success('Address removed');
    } catch (error) {
      toast.error('Failed to remove address');
    }
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 glass-card border-b-0 rounded-none px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-bold">My Addresses</h1>
          </div>
          <Button
            onClick={() => setShowAddDialog(true)}
            size="sm"
            className="bg-[#FF6B35] hover:bg-[#E55A2B]"
          >
            <Plus className="w-4 h-4 mr-1" />
            Add
          </Button>
        </div>
      </header>

      <main className="px-4 py-6">
        {user?.addresses?.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-white/5 flex items-center justify-center">
              <MapPin className="w-10 h-10 text-gray-400" />
            </div>
            <p className="text-gray-400">No addresses saved</p>
            <Button
              onClick={() => setShowAddDialog(true)}
              className="mt-4 btn-primary-gradient"
            >
              Add Address
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {user?.addresses?.map((address) => (
              <div key={address.id} className="glass-card p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#FF6B35]/20 flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-5 h-5 text-[#FF6B35]" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{address.label}</span>
                        {address.isDefault && (
                          <Badge className="bg-green-500/20 text-green-400">Default</Badge>
                        )}
                      </div>
                      <p className="text-gray-400 mt-1">{address.address}</p>
                      <p className="text-sm text-gray-500">
                        {address.city}, {address.area}
                      </p>
                      {address.landmark && (
                        <p className="text-sm text-gray-500">
                          Landmark: {address.landmark}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteAddress(address.id)}
                    className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Add Address Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="bg-[#1A1A2E] border-white/10 max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Address</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            {/* Label Selection */}
            <div className="space-y-2">
              <Label>Address Type</Label>
              <div className="flex gap-2">
                {addressLabels.map((label) => {
                  const Icon = label.icon;
                  return (
                    <button
                      key={label.value}
                      onClick={() => setNewAddress({ ...newAddress, label: label.value })}
                      className={`flex-1 flex flex-col items-center gap-1 p-3 rounded-xl transition-colors ${
                        newAddress.label === label.value
                          ? 'bg-[#FF6B35] text-white'
                          : 'bg-white/5 text-gray-400 hover:bg-white/10'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="text-xs">{label.value}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Address */}
            <div className="space-y-2">
              <Label>Complete Address *</Label>
              <textarea
                value={newAddress.address || ''}
                onChange={(e) => setNewAddress({ ...newAddress, address: e.target.value })}
                placeholder="House/Building number, Street, Area"
                className="w-full p-3 rounded-xl bg-white/5 border border-white/10 resize-none h-20"
              />
            </div>

            {/* City & Area */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>City *</Label>
                <Input
                  value={newAddress.city || ''}
                  onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                  placeholder="City"
                  className="bg-white/5 border-white/10"
                />
              </div>
              <div className="space-y-2">
                <Label>Area *</Label>
                <Input
                  value={newAddress.area || ''}
                  onChange={(e) => setNewAddress({ ...newAddress, area: e.target.value })}
                  placeholder="Area"
                  className="bg-white/5 border-white/10"
                />
              </div>
            </div>

            {/* Landmark */}
            <div className="space-y-2">
              <Label>Landmark (Optional)</Label>
              <Input
                value={newAddress.landmark || ''}
                onChange={(e) => setNewAddress({ ...newAddress, landmark: e.target.value })}
                placeholder="Nearby landmark"
                className="bg-white/5 border-white/10"
              />
            </div>

            {/* Default Checkbox */}
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={newAddress.isDefault}
                onChange={(e) => setNewAddress({ ...newAddress, isDefault: e.target.checked })}
                className="w-4 h-4 accent-[#FF6B35]"
              />
              <span className="text-sm">Set as default address</span>
            </label>

            <Button
              onClick={handleAddAddress}
              className="w-full btn-primary-gradient"
            >
              Save Address
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
