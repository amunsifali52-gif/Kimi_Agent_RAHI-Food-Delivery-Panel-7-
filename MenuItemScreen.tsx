import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

// This is a placeholder for the detailed menu item screen
// In a full implementation, this would show detailed item info with customization
export default function MenuItemScreen() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen pb-20">
      <header className="sticky top-0 z-50 glass-card border-b-0 rounded-none px-4 py-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold">Item Details</h1>
        </div>
      </header>

      <main className="px-4 py-6">
        <div className="text-center py-12">
          <p className="text-gray-400">Menu item details coming soon</p>
          <Button 
            onClick={() => navigate(-1)} 
            className="mt-4 btn-primary-gradient"
          >
            Go Back
          </Button>
        </div>
      </main>
    </div>
  );
}
