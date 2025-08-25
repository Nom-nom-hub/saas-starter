import { Button } from '@/components/ui/button';

export default function TestPage() {
  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-4">Test Page</h1>
        <p className="mb-8">This is a test page to verify styling is working correctly.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 bg-card rounded-lg border">
            <h2 className="text-xl font-semibold mb-2">Card Component</h2>
            <p className="text-muted-foreground mb-4">This is a card component with proper styling.</p>
            <Button>Click Me</Button>
          </div>
          
          <div className="p-6 bg-card rounded-lg border">
            <h2 className="text-xl font-semibold mb-2">Another Card</h2>
            <p className="text-muted-foreground mb-4">Testing the card styling in dark mode.</p>
            <Button variant="secondary">Secondary Button</Button>
          </div>
        </div>
      </div>
    </div>
  );
}